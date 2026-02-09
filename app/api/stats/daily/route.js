import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import DailyStat from '@/models/DailyStat';
import { getISTStartOfDay, getISTEndOfDay } from '@/lib/dateUtils';

/**
 * Get daily stats for a date range
 * Query params: startDate, endDate (optional, defaults to today)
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

        const startDate = startDateParam ? new Date(startDateParam) : getISTStartOfDay();
        const endDate = endDateParam ? new Date(endDateParam) : getISTEndOfDay();

        await connectDB();

        const stats = await DailyStat.find({
            userId: session.user.id,
            date: {
                $gte: startDate,
                $lte: endDate,
            },
        }).sort({ date: -1 });

        return NextResponse.json({
            success: true,
            data: stats,
        });
    } catch (error) {
        console.error('Get stats error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stats', details: error.message },
            { status: 500 }
        );
    }
}
