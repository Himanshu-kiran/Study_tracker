import mongoose from 'mongoose';

const RevisionLogSchema = new mongoose.Schema(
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
        count: {
            type: Number,
            default: 0,
            min: 0,
        },
        note: {
            type: String,
            default: '',
            maxlength: 500,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index on userId and date for fast lookups and upserts
RevisionLogSchema.index({ userId: 1, date: 1 }, { unique: true });

// Index for querying by date range
RevisionLogSchema.index({ date: 1 });

export default mongoose.models.RevisionLog || mongoose.model('RevisionLog', RevisionLogSchema);
