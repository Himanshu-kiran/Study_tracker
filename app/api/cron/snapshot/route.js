import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import DailyStat from '@/models/DailyStat';
import {
    fetchLeetCodeSubmissions,
    fetchCodeforcesSubmissions,
    filterSubmissionsByDate,
} from '@/lib/externalAPIs';
import { getISTStartOfDay } from '@/lib/dateUtils';

/**
 * Cron job to snapshot all users' daily stats at 23:59
 * This ensures data is saved even if users don't visit the site
 */
export async function GET(request) {
    try {
        // Verify the request is from Vercel Cron
        const authHeader = request.headers.get('authorization');

        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        // Get all users with platform handles
        const users = await User.find({
            $or: [
                { 'platform_handles.leetcode': { $ne: '' } },
                { 'platform_handles.codeforces': { $ne: '' } },
            ],
        });

        console.log(`📸 Snapshot job started for ${users.length} users`);

        const today = getISTStartOfDay();
        const results = {
            success: 0,
            failed: 0,
            errors: [],
        };

        // Process each user
        for (const user of users) {
            try {
                const { leetcode, codeforces } = user.platform_handles;

                // Fetch submissions from external platforms
                const leetcodePromise = leetcode
                    ? fetchLeetCodeSubmissions(leetcode)
                    : Promise.resolve([]);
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
                    is_starred: false,
                    solved_at: new Date(sub.timestamp),
                }));

                // Upsert DailyStat for today
                await DailyStat.findOneAndUpdate(
                    {
                        userId: user._id,
                        date: today,
                    },
                    {
                        $set: {
                            solved_problems: solvedProblems,
                        },
                    },
                    {
                        upsert: true,
                        setDefaultsOnInsert: true,
                    }
                );

                results.success++;
                console.log(`✅ Snapshot saved for user: ${user.email} (${solvedProblems.length} problems)`);
            } catch (error) {
                results.failed++;
                results.errors.push({
                    userId: user._id,
                    email: user.email,
                    error: error.message,
                });
                console.error(`❌ Failed to snapshot user ${user.email}:`, error.message);
            }
        }

        console.log(`📸 Snapshot job completed: ${results.success} success, ${results.failed} failed`);

        return NextResponse.json({
            success: true,
            message: 'Snapshot job completed',
            results,
        });
    } catch (error) {
        console.error('Snapshot cron error:', error);
        return NextResponse.json(
            { error: 'Snapshot job failed', details: error.message },
            { status: 500 }
        );
    }
}
