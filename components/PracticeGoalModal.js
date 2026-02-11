'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Target, X } from 'lucide-react';

export default function PracticeGoalModal({ isOpen, onClose, onSave, currentGoal }) {
    const [leetcodeTarget, setLeetcodeTarget] = useState(currentGoal?.leetcode_target || 3);
    const [codeforcesTarget, setCodeforcesTarget] = useState(currentGoal?.codeforces_target || 2);
    const [isSaving, setIsSaving] = useState(false);

    // Update state when currentGoal changes
    useEffect(() => {
        if (isOpen) {
            setLeetcodeTarget(currentGoal?.leetcode_target || 3);
            setCodeforcesTarget(currentGoal?.codeforces_target || 2);
        }
    }, [isOpen, currentGoal]);

    // Calculate remaining changes
    const changesCount = currentGoal?.changes_count || 0;
    const remainingChanges = Math.max(0, 3 - changesCount);
    // Allow first-time setup (when no goal exists) or if changes remaining
    const canChange = remainingChanges > 0 || !currentGoal;

    const handleSave = async () => {
        if (!canChange) {
            alert('You have reached the maximum number of goal changes for this month (3).');
            return;
        }

        setIsSaving(true);
        try {
            const totalDailyTarget = leetcodeTarget + codeforcesTarget;
            await onSave({
                daily_solve_target: totalDailyTarget,
                leetcode_target: leetcodeTarget,
                codeforces_target: codeforcesTarget,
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

    const totalDailyTarget = leetcodeTarget + codeforcesTarget;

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
                        <Target className="w-6 h-6 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-800">Practice Goal</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                <p className="text-sm text-gray-600 mb-6">
                    Set your daily problem-solving targets
                </p>

                {/* Warning message */}
                <div className="mb-4 p-3 rounded-lg text-sm border bg-amber-50 text-amber-700 border-amber-200">
                    <strong>Note:</strong> You can only change practice goals <strong>3 times</strong> per month.
                    <span className="block mt-1 text-xs font-semibold">
                        Changes remaining: {remainingChanges}/3
                    </span>
                </div>

                {/* Platform-Specific Targets */}
                <div className="space-y-4 mb-6">
                    {/* LeetCode Target */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            <span className="text-orange-500">LeetCode</span> Problems/Day
                        </label>
                        <input
                            type="number"
                            value={leetcodeTarget}
                            onChange={(e) => setLeetcodeTarget(parseInt(e.target.value) || 0)}
                            min="0"
                            max="20"
                            className="input-field"
                            placeholder="e.g., 3"
                        />
                    </div>

                    {/* Codeforces Target */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            <span className="text-blue-500">Codeforces</span> Problems/Day
                        </label>
                        <input
                            type="number"
                            value={codeforcesTarget}
                            onChange={(e) => setCodeforcesTarget(parseInt(e.target.value) || 0)}
                            min="0"
                            max="20"
                            className="input-field"
                            placeholder="e.g., 2"
                        />
                    </div>

                    {/* Total */}
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-sm text-gray-700">
                            <strong>Total Daily Target:</strong> {totalDailyTarget} problems/day
                        </p>
                    </div>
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
                        disabled={isSaving || !canChange}
                        className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
