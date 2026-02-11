'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, X } from 'lucide-react';

export default function RevisionGoalModal({ isOpen, onClose, onSave, currentGoal }) {
    const [revisionTarget, setRevisionTarget] = useState(currentGoal?.revision_target || 30);
    const [isSaving, setIsSaving] = useState(false);

    // Calculate remaining changes
    const changesCount = currentGoal?.revision_changes_count || 0;
    const remainingChanges = Math.max(0, 2 - changesCount);
    const canChange = remainingChanges > 0 || !currentGoal?.revision_changes_count;

    const handleSave = async () => {
        if (!canChange) {
            alert('You have reached the maximum number of revision goal changes for this month (2).');
            return;
        }

        setIsSaving(true);
        try {
            await onSave({
                revision_target: revisionTarget,
            });
            onClose();
        } catch (error) {
            console.error('Failed to save goal:', error);
            alert('Failed to save goal. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-6 h-6 text-purple-600" />
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">Revision Goal</h2>
                            <p className="text-xs text-gray-500 font-medium">
                                Changes remaining this month: <span className={remainingChanges === 0 ? 'text-red-500' : 'text-green-600'}>{remainingChanges}/2</span>
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                <p className="text-sm text-gray-600 mb-6">
                    Set your monthly revision target
                </p>

                {/* Warning message if low on changes */}
                {remainingChanges <= 1 && (
                    <div className={`mb-4 p-3 rounded-lg text-sm border ${remainingChanges === 0
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                        <strong>Warning:</strong> You can only change this goal <strong>2 times</strong> per month.
                        {remainingChanges === 0 ? ' You have used all your changes.' : ' You have 1 change left.'}
                    </div>
                )}

                {/* Revision Target Input */}
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Problems to Revise This Month
                    </label>
                    <input
                        type="number"
                        value={revisionTarget}


                        onChange={(e) => setRevisionTarget(parseInt(e.target.value) || 0)}
                        min="0"
                        max="100"
                        className="input-field"
                        placeholder="e.g., 10"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                        How many problems do you want to revise this month?
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="btn-secondary flex-1"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="btn-primary flex-1"
                    >
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
