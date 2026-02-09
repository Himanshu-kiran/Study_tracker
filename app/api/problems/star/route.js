import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import DailyStat from '@/models/DailyStat';

export async function POST(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { date, external_id } = body;

        if (!date || !external_id) {
            return NextResponse.json(
                { error: 'Date and external_id are required' },
                { status: 400 }
            );
        }

        await connectDB();

        // Find the DailyStat for the given date
        const dailyStat = await DailyStat.findOne({
            userId: session.user.id,
            date: new Date(date),
        });

        if (!dailyStat) {
            return NextResponse.json(
                { error: 'No stats found for this date' },
                { status: 404 }
            );
        }

        // Find the problem in solved_problems array
        const problemIndex = dailyStat.solved_problems.findIndex(
            (p) => p.external_id === external_id
        );

        if (problemIndex === -1) {
            return NextResponse.json(
                { error: 'Problem not found in this day\'s stats' },
                { status: 404 }
            );
        }

        // Toggle is_starred
        dailyStat.solved_problems[problemIndex].is_starred =
            !dailyStat.solved_problems[problemIndex].is_starred;

        await dailyStat.save();

        return NextResponse.json({
            success: true,
            message: 'Problem starred status updated',
            data: {
                external_id,
                is_starred: dailyStat.solved_problems[problemIndex].is_starred,
            },
        });
    } catch (error) {
        console.error('Star problem error:', error);
        return NextResponse.json(
            { error: 'Failed to update starred status', details: error.message },
            { status: 500 }
        );
    }
}
