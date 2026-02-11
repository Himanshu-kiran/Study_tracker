import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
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
        }

        await connectDB();

        // Simply save the goals array as sent by the client
        // The client handles changes_count, goal_history, etc.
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
