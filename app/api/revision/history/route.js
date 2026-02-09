import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import RevisionLog from '@/models/RevisionLog';
import { getISTStartOfDay, getISTEndOfDay } from '@/lib/dateUtils';

/**
 * Get revision logs for a date range
 * Query params: startDate, endDate (optional, defaults to current month)
 */
export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');

        // Default to current month if no dates provided
        const now = new Date();
        const startDate = startDateParam
            ? new Date(startDateParam)
            : new Date(now.getFullYear(), now.getMonth(), 1);
        const endDate = endDateParam ? new Date(endDateParam) : getISTEndOfDay();

        await connectDB();

        const logs = await RevisionLog.find({
            userId: session.user.id,
            date: {
                $gte: startDate,
                $lte: endDate,
            },
        }).sort({ date: -1 });

        return NextResponse.json({
            success: true,
            data: logs,
        });
    } catch (error) {
        console.error('Get revision logs error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch revision logs', details: error.message },
            { status: 500 }
        );
    }
}
