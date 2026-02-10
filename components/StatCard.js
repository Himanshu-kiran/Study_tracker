'use client';

import { motion } from 'framer-motion';
import { Target, Edit2 } from 'lucide-react';

export default function StatCard({ title, current, target, type, icon: Icon, onSetGoal, hasGoal, dailyGoal, remainingDays }) {
    const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

    const colorClasses = {
        practice: {
            bg: 'from-blue-50 to-indigo-50',
            text: 'text-blue-600',
            progress: 'from-blue-500 to-indigo-600',
            border: 'border-blue-100',
        },
        revision: {
            bg: 'from-purple-50 to-pink-50',
            text: 'text-purple-600',
            progress: 'from-purple-500 to-pink-600',
            border: 'border-purple-100',
        },
        monthly: {
            bg: 'from-yellow-50 to-orange-50',
            text: 'text-yellow-600',
            progress: 'from-yellow-500 to-orange-600',
            border: 'border-yellow-100',
        },
    };

    const colors = colorClasses[type] || colorClasses.practice;

    // Show "Set Goal" button if no goal is set
    if (!hasGoal && type !== 'monthly') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`glass-card p-4 md:p-6 bg-gradient-to-br ${colors.bg} border ${colors.border}`}
            >
                <div className="flex items-center gap-2 mb-4">
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                    <h3 className="font-semibold text-gray-800">{title}</h3>
                </div>

                <div className="text-center py-6">
                    <Target className={`w-12 h-12 mx-auto mb-3 ${colors.text} opacity-30`} />
                    <button
                        onClick={onSetGoal}
                        className="btn-primary text-sm"
                    >
                        Set Your Goal
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-card p-4 md:p-6 bg-gradient-to-br ${colors.bg} border ${colors.border}`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                    <h3 className="font-semibold text-gray-800">{title}</h3>
                </div>
                {/* Edit button for practice and revision goals */}
                {type !== 'monthly' && hasGoal && (
                    <button
                        onClick={onSetGoal}
                        className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                        title="Edit goal"
                    >
                        <Edit2 className="w-4 h-4 text-gray-600" />
                    </button>
                )}
            </div>

            {/* Progress Numbers */}
            <div className="mb-3">
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-800">{current}</span>
                    <span className="text-gray-500">/</span>
                    <span className="text-xl font-semibold text-gray-600">{target}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors.progress} rounded-full`}
                />
            </div>


            {/* Percentage */}
            <div className="text-right">
                <span className={`text-sm font-semibold ${colors.text}`}>{percentage}%</span>
            </div>
        </motion.div>
    );
}
