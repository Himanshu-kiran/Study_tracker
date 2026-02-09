import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

// GET - Fetch user's monthly focus list
export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return Response.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await connectDB();

        const user = await User.findOne({ email: session.user.email }).select('monthly_focus_list');

        if (!user) {
            return Response.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return Response.json({
            success: true,
            data: user.monthly_focus_list || [],
        });
    } catch (error) {
        console.error('Error fetching focus list:', error);
        return Response.json(
            { error: 'Failed to fetch focus list' },
            { status: 500 }
        );
    }
}

// PUT - Update user's monthly focus list
export async function PUT(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return Response.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { focusList } = body;

        if (!Array.isArray(focusList)) {
            return Response.json(
                { error: 'Focus list must be an array' },
                { status: 400 }
            );
        }

        await connectDB();

        const user = await User.findOneAndUpdate(
            { email: session.user.email },
            { $set: { monthly_focus_list: focusList } },
            { new: true }
        ).select('monthly_focus_list');

        if (!user) {
            return Response.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return Response.json({
            success: true,
            message: 'Focus list updated successfully',
            data: user.monthly_focus_list,
        });
    } catch (error) {
        console.error('Error updating focus list:', error);
        return Response.json(
            { error: 'Failed to update focus list' },
            { status: 500 }
        );
    }
}
