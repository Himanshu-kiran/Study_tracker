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
        // Use String() for comparison to handle potential number/string mismatches
        const problemIndex = dailyStat.solved_problems.findIndex(
            (p) => String(p.external_id) === String(external_id)
        );

        if (problemIndex === -1) {
            return NextResponse.json(
                { error: 'Problem not found in solved_problems array' },
                { status: 404 }
            );
        }

        // Toggle is_starred
        const currentStatus = dailyStat.solved_problems[problemIndex].is_starred;
        dailyStat.solved_problems[problemIndex].is_starred = !currentStatus;

        // Mark the array as modified to ensure Mongoose saves the change
        dailyStat.markModified('solved_problems');
        await dailyStat.save();

        console.log(`STAR API: Toggled ${external_id} -> is_starred: ${!currentStatus}`);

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
