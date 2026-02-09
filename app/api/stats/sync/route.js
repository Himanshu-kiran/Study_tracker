import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import DailyStat from '@/models/DailyStat';
import {
    fetchLeetCodeSubmissions,
    fetchCodeforcesSubmissions,
    filterSubmissionsByDate,
} from '@/lib/externalAPIs';
import { getISTStartOfDay } from '@/lib/dateUtils';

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

        // Combine all submissions
        const allSubmissions = [...leetcodeSubmissions, ...codeforcesSubmissions];

        // Filter for today's submissions (IST)
        const today = getISTStartOfDay();
        const todaySubmissions = filterSubmissionsByDate(allSubmissions, today);

        // Remove duplicates based on external_id
        const uniqueSubmissions = Array.from(
            new Map(todaySubmissions.map((item) => [item.external_id, item])).values()
        );

        // Prepare problems for upsert
        const solvedProblems = uniqueSubmissions.map((sub) => ({
            external_id: sub.external_id,
            title: sub.title,
            url: sub.url,
            platform: sub.platform,
            difficulty: sub.difficulty,
            is_starred: false, // Default to not starred
            solved_at: new Date(sub.timestamp),
        }));

        // Upsert DailyStat for today
        const dailyStat = await DailyStat.findOneAndUpdate(
            {
                userId: user._id,
                date: today,
            },
            {
                $set: {
                    solved_problems: solvedProblems,
                    is_goal_met: false, // Will be calculated based on monthly goals
                },
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true,
            }
        );

        return NextResponse.json({
            success: true,
            message: 'Stats synced successfully',
            data: {
                total_synced: solvedProblems.length,
                date: today,
                problems: dailyStat.solved_problems,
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
