'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { formatDateIST, generateHeatmapDates } from '@/lib/dateUtils.client';
import { cn } from '@/lib/utils';

export default function RevisionCalendar({ revisions = [], onDateClick }) {
    const dates = useMemo(() => generateHeatmapDates(90), []);

    // Create a map of date -> revision for quick lookup
    const revisionsMap = useMemo(() => {
        const map = new Map();
        revisions.forEach((revision) => {
            const dateKey = formatDateIST(revision.date);
            map.set(dateKey, revision);
        });
        return map;
    }, [revisions]);

    // Get color intensity based on count
    const getColor = (count) => {
        if (count === 0) return 'bg-gray-200';
        if (count >= 50) return 'bg-purple-700';
        if (count >= 30) return 'bg-purple-500';
        if (count >= 15) return 'bg-purple-400';
        if (count >= 5) return 'bg-purple-300';
        return 'bg-purple-200';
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
                <h2 className="text-2xl font-bold text-gray-800">Revision Activity</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Less</span>
                    <div className="flex gap-1">
                        {[0, 5, 15, 30, 50].map((level, idx) => (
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
                            {week.map((date) => {
                                const revision = revisionsMap.get(date);
                                const count = revision?.count || 0;

                                return (
                                    <motion.button
                                        key={date}
                                        whileHover={{ scale: 1.2 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => onDateClick(date, revision)}
                                        className={cn(
                                            'heatmap-cell',
                                            getColor(count),
                                            'relative group'
                                        )}
                                        title={`${date}: ${count} revision${count !== 1 ? 's' : ''}`}
                                    >
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                            <div className="font-semibold">{date}</div>
                                            <div>{count} revision{count !== 1 ? 's' : ''}</div>
                                            {revision?.note && (
                                                <div className="text-gray-300 mt-1 max-w-xs truncate">
                                                    {revision.note}
                                                </div>
                                            )}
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
                Click on any day to log revisions
            </div>
        </div>
    );
}
