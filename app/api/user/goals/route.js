import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);
        console.log('GOALS API: Session:', session?.user?.email, 'ID:', session?.user?.id);

        if (!session || !session.user) {
            console.log('GOALS API: No session');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { monthly_goals } = body;

        if (!monthly_goals || !Array.isArray(monthly_goals)) {
            return NextResponse.json(
                { error: 'monthly_goals must be an array' },
                { status: 400 }
            );
        }

        // Validate each goal
        for (const goal of monthly_goals) {
            if (!goal.month || !/^\d{4}-\d{2}$/.test(goal.month)) {
                return NextResponse.json(
                    { error: 'Each goal must have a valid month in YYYY-MM format' },
                    { status: 400 }
                );
            }

            // Validate daily_solve_target if provided
            if (goal.daily_solve_target !== undefined && goal.daily_solve_target < 0) {
                return NextResponse.json(
                    { error: 'daily_solve_target must be a non-negative number' },
                    { status: 400 }
                );
            }

            // Validate revision_target if provided
            if (goal.revision_target !== undefined && goal.revision_target < 0) {
                return NextResponse.json(
                    { error: 'revision_target must be a non-negative number' },
                    { status: 400 }
                );
            }

            // Validate leetcode_target if provided
            if (goal.leetcode_target !== undefined && goal.leetcode_target < 0) {
                return NextResponse.json(
                    { error: 'leetcode_target must be a non-negative number' },
                    { status: 400 }
                );
            }

            // Validate codeforces_target if provided
            if (goal.codeforces_target !== undefined && goal.codeforces_target < 0) {
                return NextResponse.json(
                    { error: 'codeforces_target must be a non-negative number' },
                    { status: 400 }
                );
            }

            // Validate changes_count if provided
            if (goal.changes_count !== undefined && goal.changes_count < 0) {
                return NextResponse.json(
                    { error: 'changes_count must be a non-negative number' },
                    { status: 400 }
                );
            }
        }

        await connectDB();

        const user = await User.findById(session.user.id);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const today = new Date();
        const currentMonthStr = today.toISOString().slice(0, 7); // YYYY-MM
        const goalIndex = user.monthly_goals.findIndex((g) => g.month === currentMonthStr);

        let goal;
        if (goalIndex === -1) {
            // Create new goal if not exists
            const newGoal = {
                month: currentMonthStr,
                // Default values will be used from schema
                ...monthly_goals[0] // Use provided values
            };
            user.monthly_goals.push(newGoal);
            goal = user.monthly_goals[user.monthly_goals.length - 1];
        } else {
            goal = user.monthly_goals[goalIndex];

            // Handle PRACTICE goal updates (daily_solve_target, leetcode, codeforces)
            const isPracticeUpdate =
                monthly_goals[0].daily_solve_target !== undefined ||
                monthly_goals[0].leetcode_target !== undefined ||
                monthly_goals[0].codeforces_target !== undefined;

            if (isPracticeUpdate) {
                // Check limit (3 changes)
                // First change (when changes_count is 0) doesn't technically count against limit if we consider it "initial setup",
                // but user wants "limit 3 changes". Let's say 3 changes allowed AFTER initial.
                // Or total 3 changes. The previous implementation used total 3.

                if (goal.changes_count >= 3) {
                    return NextResponse.json(
                        { error: 'Practice goal change limit reached (3 per month)' },
                        { status: 403 }
                    );
                }

                // Update practice fields
                if (monthly_goals[0].daily_solve_target !== undefined) goal.daily_solve_target = monthly_goals[0].daily_solve_target;
                if (monthly_goals[0].leetcode_target !== undefined) goal.leetcode_target = monthly_goals[0].leetcode_target;
                if (monthly_goals[0].codeforces_target !== undefined) goal.codeforces_target = monthly_goals[0].codeforces_target;

                goal.changes_count += 1;
                goal.last_changed_at = new Date();
            }

            // Handle REVISION goal updates
            const isRevisionUpdate = monthly_goals[0].revision_target !== undefined;

            if (isRevisionUpdate) {
                // Check limit (2 changes)
                if (goal.revision_changes_count && goal.revision_changes_count >= 2) {
                    return NextResponse.json(
                        { error: 'Revision goal change limit reached (2 per month)' },
                        { status: 403 }
                    );
                }

                // Update revision field
                goal.revision_target = monthly_goals[0].revision_target;

                // Increment count
                goal.revision_changes_count = (goal.revision_changes_count || 0) + 1;
                goal.revision_last_changed_at = new Date();
            }
        }

        await user.save();

        return NextResponse.json({
            success: true,
            message: 'Monthly goals updated successfully',
            data: {
                monthly_goals: user.monthly_goals,
            },
        });
    } catch (error) {
        console.error('Update goals error:', error);
        return NextResponse.json(
            { error: 'Failed to update goals', details: error.message },
            { status: 500 }
        );
    }
}

export async function GET(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const user = await User.findById(session.user.id);

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: {
                monthly_goals: user.monthly_goals,
            },
        });
    } catch (error) {
        console.error('Get goals error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch goals', details: error.message },
            { status: 500 }
        );
    }
}
