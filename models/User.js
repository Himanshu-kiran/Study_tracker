import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
        },
        college: {
            type: String,
            default: '',
            trim: true,
        },
        batch: {
            type: String,
            default: '',
            trim: true,
        },
        platform_handles: {
            leetcode: {
                type: String,
                default: '',
                trim: true,
            },
            codeforces: {
                type: String,
                default: '',
                trim: true,
            },
        },
        monthly_goals: [
            {
                month: {
                    type: String, // Format: 'YYYY-MM' (e.g., '2026-02')
                    required: true,
                },
                daily_solve_target: {
                    type: Number,
                    default: 4,
                    min: 0,
                },
                leetcode_target: {
                    type: Number,
                    default: 3,
                    min: 0,
                },
                codeforces_target: {
                    type: Number,
                    default: 2,
                    min: 0,
                },
                revision_target: {
                    type: Number,
                    default: 30,
                    min: 0,
                },
                changes_count: {
                    type: Number,
                    default: 0,
                    min: 0,
                },
                last_changed_at: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        monthly_focus_list: [
            {
                text: {
                    type: String,
                    required: true,
                    trim: true,
                },
                completed: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Index for faster email lookups
UserSchema.index({ email: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
