'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, X, AlertTriangle } from 'lucide-react';

export default function SetGoalModal({ isOpen, onClose, onSave, currentGoal, monthInfo, isEditing }) {
    const [leetcodeTarget, setLeetcodeTarget] = useState(currentGoal?.leetcode_target || 3);
    const [codeforcesTarget, setCodeforcesTarget] = useState(currentGoal?.codeforces_target || 2);
    const [revisionTarget, setRevisionTarget] = useState(currentGoal?.revision_target || 10);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const totalDailyTarget = leetcodeTarget + codeforcesTarget;
            await onSave({
                daily_solve_target: totalDailyTarget,
                leetcode_target: leetcodeTarget,
                codeforces_target: codeforcesTarget,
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

    const totalDailyTarget = leetcodeTarget + codeforcesTarget;
    const calculatedTarget = monthInfo ? monthInfo.remainingDays * totalDailyTarget : 0;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <Target className="w-6 h-6 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-800">
                            {isEditing ? 'Edit Your Goals' : 'Set Your Goals'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                {/* Warning - only show when setting for first time */}
                {!isEditing && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-700">
                            <strong>Warning:</strong> Choose carefully! You can edit these later, but your target calculation is based on remaining days.
                        </p>
                    </div>
                )}

                {/* Platform-Specific Targets */}
                <div className="mb-6 space-y-4">
                    <h3 className="font-semibold text-gray-800 mb-3">Daily Problem Targets</h3>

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

                {/* Monthly Focus Goals Input */}
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Monthly Focus Goals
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

                {/* Calculated Preview */}
                {monthInfo && (
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <h3 className="font-semibold text-gray-800 mb-2">Smart Calculation</h3>
                        <div className="space-y-1 text-sm text-gray-700">
                            <p>• Remaining days in month: <span className="font-bold">{monthInfo.remainingDays} days</span></p>
                            <p>• Daily target: <span className="font-bold">{totalDailyTarget} problems/day</span></p>
                            <p>• Total target: <span className="font-bold text-blue-600">{calculatedTarget} problems</span></p>
                        </div>
                    </div>
                )}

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
                        {isSaving ? 'Saving...' : 'Save Goals'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
