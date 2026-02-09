'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { formatDateIST, generateHeatmapDates } from '@/lib/dateUtils.client';
import { cn } from '@/lib/utils';

export default function ProblemHeatmap({ stats = [], onDateClick }) {
    const dates = useMemo(() => generateHeatmapDates(90), []);

    // Create a map of date -> stat for quick lookup
    const statsMap = useMemo(() => {
        const map = new Map();
        stats.forEach((stat) => {
            const dateKey = formatDateIST(stat.date);
            map.set(dateKey, stat);
        });
        return map;
    }, [stats]);

    // Get intensity level for a date
    const getIntensity = (date) => {
        const stat = statsMap.get(date);
        if (!stat || stat.solved_problems.length === 0) return 0;
        if (stat.is_goal_met) return 4; // Bright green
        if (stat.solved_problems.length >= 3) return 3;
        if (stat.solved_problems.length >= 2) return 2;
        return 1;
    };

    // Get color based on intensity
    const getColor = (intensity) => {
        const colors = {
            0: 'bg-gray-200',
            1: 'bg-green-200',
            2: 'bg-green-300',
            3: 'bg-green-400',
            4: 'bg-green-600',
        };
        return colors[intensity] || colors[0];
    };

    // Group dates by week
    const weeks = useMemo(() => {
        const result = [];
        for (let i = 0; i < dates.length; i += 7) {
            result.push(dates.slice(i, i + 7));
        }
        return result;
    }, [dates]);

    return (
        <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Problem Solving Activity</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Less</span>
                    <div className="flex gap-1">
                        {[0, 1, 2, 3, 4].map((level) => (
                            <div
                                key={level}
                                className={cn('w-3 h-3 rounded-sm', getColor(level))}
                            />
                        ))}
                    </div>
                    <span>More</span>
                </div>
            </div>

            <div className="overflow-x-auto">
                <div className="inline-flex flex-col gap-1">
                    {weeks.map((week, weekIndex) => (
                        <div key={weekIndex} className="flex gap-1">
                            {week.map((date, dayIndex) => {
                                const intensity = getIntensity(date);
                                const stat = statsMap.get(date);
                                const count = stat?.solved_problems?.length || 0;

                                return (
                                    <motion.button
                                        key={date}
                                        whileHover={{ scale: 1.2 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => onDateClick(date, stat)}
                                        className={cn(
                                            'heatmap-cell',
                                            getColor(intensity),
                                            'relative group'
                                        )}
                                        title={`${date}: ${count} problem${count !== 1 ? 's' : ''}`}
                                    >
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                            <div className="font-semibold">{date}</div>
                                            <div>{count} problem{count !== 1 ? 's' : ''} solved</div>
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-4 text-sm text-gray-600">
                Click on any day to view solved problems
            </div>
        </div>
    );
}
