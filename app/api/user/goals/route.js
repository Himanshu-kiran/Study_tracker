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

        // Update user's monthly goals
        const user = await User.findByIdAndUpdate(
            session.user.id,
            {
                $set: { monthly_goals },
            },
            { new: true }
        );

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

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
