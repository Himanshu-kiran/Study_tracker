import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import RevisionLog from '@/models/RevisionLog';

export async function POST(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { date, count, note } = body;

        if (!date) {
            return NextResponse.json({ error: 'Date is required' }, { status: 400 });
        }

        if (count === undefined || count < 0) {
            return NextResponse.json(
                { error: 'Count must be a non-negative number' },
                { status: 400 }
            );
        }

        await connectDB();

        // Upsert revision log for the given date
        const revisionLog = await RevisionLog.findOneAndUpdate(
            {
                userId: session.user.id,
                date: new Date(date),
            },
            {
                $set: {
                    count,
                    note: note || '',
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
            message: 'Revision log updated successfully',
            data: revisionLog,
        });
    } catch (error) {
        console.error('Revision log error:', error);
        return NextResponse.json(
            { error: 'Failed to update revision log', details: error.message },
            { status: 500 }
        );
    }
}
