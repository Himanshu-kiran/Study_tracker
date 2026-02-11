import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import DailyStat from '@/models/DailyStat';
import {
    fetchLeetCodeSubmissions,
    fetchCodeforcesSubmissions,
} from '@/lib/externalAPIs';

export async function GET(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        // Get user with platform handles
        const user = await User.findById(session.user.id);

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { leetcode, codeforces } = user.platform_handles;

        if (!leetcode && !codeforces) {
            return NextResponse.json(
                { error: 'No platform handles configured. Please add LeetCode or Codeforces handle.' },
                { status: 400 }
            );
        }

        // Fetch submissions from external platforms
        const leetcodePromise = leetcode ? fetchLeetCodeSubmissions(leetcode) : Promise.resolve([]);
        const codeforcesPromise = codeforces
            ? fetchCodeforcesSubmissions(codeforces)
            : Promise.resolve([]);

        const [leetcodeSubmissions, codeforcesSubmissions] = await Promise.all([
            leetcodePromise,
            codeforcesPromise,
        ]);

        console.log(`Sync: LC count=${leetcodeSubmissions.length}, CF count=${codeforcesSubmissions.length}`);

        // Combine all submissions
        const allSubmissions = [...leetcodeSubmissions, ...codeforcesSubmissions];

        // Group submissions by IST Date (YYYY-MM-DD)
        const submissionsByDate = {};
        const istOffset = 5.5 * 60 * 60 * 1000;

        allSubmissions.forEach((sub) => {
            const date = new Date(sub.timestamp + istOffset);
            const year = date.getUTCFullYear();
            const month = String(date.getUTCMonth() + 1).padStart(2, '0');
            const day = String(date.getUTCDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;

            if (!submissionsByDate[dateStr]) {
                submissionsByDate[dateStr] = [];
            }
            submissionsByDate[dateStr].push(sub);
        });

        // Upsert DailyStat for EACH date found
        const updatePromises = Object.entries(submissionsByDate).map(async ([dateStr, subs]) => {
            const uniqueSubmissions = Array.from(
                new Map(subs.map((item) => [item.external_id, item])).values()
            );

            const solvedProblems = uniqueSubmissions.map((sub) => ({
                external_id: sub.external_id,
                title: sub.title,
                url: sub.url,
                platform: sub.platform,
                difficulty: sub.difficulty,
                is_starred: false,
                solved_at: new Date(sub.timestamp),
            }));

            // Construct the IST start of day for this specific date
            const [year, month, day] = dateStr.split('-').map(Number);
            // Create UTC date that represents IST 00:00:00
            // e.g. 2023-10-10 00:00:00 IST is 2023-10-09 18:30:00 UTC
            const istDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
            const statDate = new Date(istDate.getTime() - istOffset);

            return DailyStat.findOneAndUpdate(
                {
                    userId: user._id,
                    date: statDate,
                },
                {
                    $set: {
                        solved_problems: solvedProblems,
                        is_goal_met: false, // Re-evaluated later if needed
                    },
                },
                {
                    upsert: true,
                    new: true,
                    setDefaultsOnInsert: true,
                }
            );
        });

        const results = await Promise.all(updatePromises);
        const totalSynced = results.reduce((sum, res) => sum + (res?.solved_problems?.length || 0), 0);

        return NextResponse.json({
            success: true,
            message: 'Stats synced successfully',
            data: {
                total_synced: totalSynced,
                days_updated: results.length,
            },
        });
    } catch (error) {
        console.error('Stats sync error:', error);
        return NextResponse.json(
            { error: 'Failed to sync stats', details: error.message },
            { status: 500 }
        );
    }
}
