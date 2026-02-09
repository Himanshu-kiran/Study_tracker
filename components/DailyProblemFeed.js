'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Code2, ExternalLink, Star } from 'lucide-react';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import axios from 'axios';

export default function DailyProblemFeed({ stats, onUpdate }) {
    // Group problems by date
    const groupedByDate = useMemo(() => {
        if (!stats || stats.length === 0) return [];

        const groups = {};

        stats.forEach(stat => {
            if (stat.solved_problems && stat.solved_problems.length > 0) {
                const dateStr = stat.date;
                if (!groups[dateStr]) {
                    groups[dateStr] = {
                        date: dateStr,
                        problems: [],
                    };
                }
                groups[dateStr].problems.push(...stat.solved_problems);
            }
        });

        // Convert to array and sort by date (newest first)
        return Object.values(groups).sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
    }, [stats]);

    const formatDateLabel = (dateStr) => {
        const date = parseISO(dateStr);
        if (isToday(date)) return 'Today';
        if (isYesterday(date)) return 'Yesterday';
        return format(date, 'MMM d, yyyy');
    };

    const handleStarToggle = async (date, external_id) => {
        try {
            await axios.post('/api/problems/star', {
                date,
                external_id,
            });
            onUpdate();
        } catch (error) {
            console.error('Failed to toggle star:', error);
        }
    };

    const getPlatformIcon = (platform) => {
        if (platform === 'leetcode') {
            return <span className="text-orange-500 font-bold text-xs">LC</span>;
        } else if (platform === 'codeforces') {
            return <span className="text-blue-500 font-bold text-xs">CF</span>;
        }
        return <Code2 className="w-4 h-4 text-gray-500" />;
    };

    const getDifficultyBadge = (difficulty) => {
        const classes = {
            Easy: 'difficulty-easy',
            Medium: 'difficulty-medium',
            Hard: 'difficulty-hard',
        };
        return <span className={classes[difficulty] || 'text-gray-600 text-xs'}>{difficulty}</span>;
    };

    if (groupedByDate.length === 0) {
        return (
            <div className="glass-card p-6 h-full flex items-center justify-center">
                <div className="text-center text-gray-500">
                    <Code2 className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">No problems solved yet</p>
                    <p className="text-sm mt-2">Start solving problems to see them here!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6 h-full overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Problem Timeline</h2>

            <div className="space-y-6">
                {groupedByDate.map((group, groupIndex) => (
                    <motion.div
                        key={group.date}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: groupIndex * 0.05 }}
                    >
                        {/* Date Header */}
                        <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2 rounded-lg mb-3 z-10">
                            <h3 className="font-semibold text-gray-800">
                                {formatDateLabel(group.date)}
                                <span className="ml-2 text-sm text-gray-600">
                                    ({group.problems.length} {group.problems.length === 1 ? 'problem' : 'problems'})
                                </span>
                            </h3>
                        </div>

                        {/* Problems Table */}
                        <div className="space-y-2">
                            {group.problems.map((problem, problemIndex) => (
                                <motion.div
                                    key={`${problem.id}-${problemIndex}`}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: (groupIndex * 0.05) + (problemIndex * 0.02) }}
                                    className="flex items-center gap-3 p-3 bg-white/50 rounded-lg hover:bg-white/80 transition-colors group"
                                >
                                    {/* Platform Icon */}
                                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-100 rounded">
                                        {getPlatformIcon(problem.platform)}
                                    </div>

                                    {/* Problem Title */}
                                    <div className="flex-1 min-w-0">
                                        <a
                                            href={problem.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-gray-800 hover:text-blue-600 flex items-center gap-1 group/link"
                                        >
                                            <span className="truncate">{problem.title}</span>
                                            <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity flex-shrink-0" />
                                        </a>
                                        {problem.difficulty && (
                                            <div className="mt-1">
                                                {getDifficultyBadge(problem.difficulty)}
                                            </div>
                                        )}
                                    </div>

                                    {/* Star Button */}
                                    <button
                                        onClick={() => handleStarToggle(group.date, problem.external_id)}
                                        className="flex-shrink-0 p-2 hover:bg-yellow-50 rounded transition-colors"
                                    >
                                        <Star
                                            className={`w-5 h-5 ${problem.is_starred
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300 hover:text-yellow-400'
                                                }`}
                                        />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
