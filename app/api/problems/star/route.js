import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import DailyStat from '@/models/DailyStat';

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { external_id } = body;

        if (!external_id) {
            return NextResponse.json(
                { error: 'external_id is required' },
                { status: 400 }
            );
        }

        await connectDB();

        // Find the DailyStat that contains this problem for this user
        const dailyStat = await DailyStat.findOne({
            userId: session.user.id,
            'solved_problems.external_id': external_id,
        });

        if (!dailyStat) {
            console.log('STAR API: No DailyStat found containing problem:', external_id);
            return NextResponse.json(
                { error: 'Problem not found in any stats' },
                { status: 404 }
            );
        }

        // Find the problem in solved_problems array
        const problemIndex = dailyStat.solved_problems.findIndex(
            (p) => p.external_id === external_id
        );

        if (problemIndex === -1) {
            return NextResponse.json(
                { error: 'Problem not found' },
                { status: 404 }
            );
        }

        // Toggle is_starred
        dailyStat.solved_problems[problemIndex].is_starred =
            !dailyStat.solved_problems[problemIndex].is_starred;

        await dailyStat.save();

        console.log(`STAR API: Toggled ${external_id} -> is_starred: ${dailyStat.solved_problems[problemIndex].is_starred}`);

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
