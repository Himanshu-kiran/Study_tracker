import mongoose from 'mongoose';

const DailyStatSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        is_goal_met: {
            type: Boolean,
            default: false,
        },
        solved_problems: [
            {
                external_id: {
                    type: String,
                    required: true,
                },
                title: {
                    type: String,
                    required: true,
                },
                url: {
                    type: String,
                    required: true,
                },
                platform: {
                    type: String,
                    enum: ['leetcode', 'codeforces', 'manual'],
                    required: true,
                },
                difficulty: {
                    type: String,
                    // enum: ['Easy', 'Medium', 'Hard', 'Div1', 'Div2', 'Div3', 'Div4', 'Unknown'],
                    default: 'Unknown',
                },
                is_starred: {
                    type: Boolean,
                    default: false,
                },
                solved_at: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Compound index on userId and date for fast lookups
DailyStatSchema.index({ userId: 1, date: 1 }, { unique: true });

// Index for querying by date range
DailyStatSchema.index({ date: 1 });

// Virtual field to get total count
DailyStatSchema.virtual('total_solved').get(function () {
    return this.solved_problems.length;
});

// Ensure virtuals are included in JSON
DailyStatSchema.set('toJSON', { virtuals: true });
DailyStatSchema.set('toObject', { virtuals: true });

export default mongoose.models.DailyStat || mongoose.model('DailyStat', DailyStatSchema);
