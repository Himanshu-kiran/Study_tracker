'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ExternalLink, Star, Code2, Filter } from 'lucide-react';
import { formatDisplayDate, formatDateIST } from '@/lib/dateUtils.client';
import { cn } from '@/lib/utils';
import axios from 'axios';

export default function ChronologicalList({ stats = [], onUpdate }) {
    const [filter, setFilter] = useState('all'); // 'all' or 'starred'
    const [starringId, setStarringId] = useState(null);

    // Group problems by date (most recent first)
    const groupedByDate = useMemo(() => {
        const groups = {};

        stats.forEach((stat) => {
            const dateKey = formatDateIST(stat.date);
            const displayDate = formatDisplayDate(stat.date);

            if (!groups[dateKey]) {
                groups[dateKey] = {
                    date: dateKey,
                    displayDate,
                    problems: [],
                };
            }

            groups[dateKey].problems.push(...(stat.solved_problems || []));
        });

        // Convert to array and sort by date (newest first)
        return Object.values(groups).sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
    }, [stats]);

    // Filter problems based on starred status
    const filteredGroups = useMemo(() => {
        if (filter === 'all') return groupedByDate;

        return groupedByDate
            .map((group) => ({
                ...group,
                problems: group.problems.filter((p) => p.is_starred),
            }))
            .filter((group) => group.problems.length > 0);
    }, [groupedByDate, filter]);

    const handleStar = async (date, externalId) => {
        setStarringId(externalId);

        try {
            await axios.post('/api/problems/star', {
                date,
                external_id: externalId,
            });

            onUpdate();
        } catch (error) {
            console.error('Failed to star problem:', error);
        } finally {
            setStarringId(null);
        }
    };

    const getPlatformColor = (platform) => {
        return platform === 'leetcode'
            ? 'bg-yellow-100 text-yellow-700'
            : 'bg-blue-100 text-blue-700';
    };

    const getDifficultyClass = (difficulty) => {
        const lower = difficulty?.toLowerCase() || '';
        if (lower.includes('easy')) return 'difficulty-easy';
        if (lower.includes('medium')) return 'difficulty-medium';
        if (lower.includes('hard')) return 'difficulty-hard';
        return 'text-gray-600 bg-gray-50 px-2 py-1 rounded-md text-xs font-semibold';
    };

    return (
        <div className="glass-card p-6 h-full flex flex-col">
            {/* Header with Filter */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Problem Timeline</h2>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                            filter === 'all'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        )}
                    >
                        All Problems
                    </button>
                    <button
                        onClick={() => setFilter('starred')}
                        className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1',
                            filter === 'starred'
                                ? 'bg-yellow-500 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        )}
                    >
                        <Star className="w-4 h-4" />
                        Starred
                    </button>
                </div>
            </div>

            {/* Chronological List */}
            <div className="flex-1 overflow-y-auto space-y-4">
                {filteredGroups.length === 0 ? (
                    <div className="text-center py-12">
                        <Code2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">
                            {filter === 'starred'
                                ? 'No starred problems yet'
                                : 'No problems solved yet'}
                        </p>
                    </div>
                ) : (
                    filteredGroups.map((group, groupIndex) => (
                        <motion.div
                            key={group.date}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: groupIndex * 0.05 }}
                            className="space-y-2"
                        >
                            {/* Date Header */}
                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 sticky top-0 bg-white/80 backdrop-blur-sm py-2 z-10">
                                <Calendar className="w-4 h-4 text-blue-600" />
                                <span>{group.displayDate}</span>
                                <span className="text-gray-400">({group.problems.length})</span>
                            </div>

                            {/* Problems for this date */}
                            <div className="space-y-2 pl-6">
                                {group.problems.map((problem, problemIndex) => (
                                    <motion.div
                                        key={problem.external_id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: problemIndex * 0.03 }}
                                        className="bg-white/60 hover:bg-white/90 p-3 rounded-lg border border-gray-200 hover:border-blue-300 transition-all group"
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Platform Icon */}
                                            <div className={cn(
                                                'p-2 rounded-lg flex-shrink-0',
                                                getPlatformColor(problem.platform)
                                            )}>
                                                <Code2 className="w-4 h-4" />
                                            </div>

                                            {/* Problem Details */}
                                            <div className="flex-1 min-w-0">
                                                <a
                                                    href={problem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="font-medium text-gray-800 hover:text-blue-600 transition-colors flex items-center gap-2 group/link"
                                                >
                                                    <span className="truncate">{problem.title}</span>
                                                    <ExternalLink className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity flex-shrink-0" />
                                                </a>

                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={getDifficultyClass(problem.difficulty)}>
                                                        {problem.difficulty}
                                                    </span>
                                                    <span className="text-xs text-gray-500 capitalize">
                                                        {problem.platform}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Star Button */}
                                            <button
                                                onClick={() => handleStar(group.date, problem.external_id)}
                                                disabled={starringId === problem.external_id}
                                                className={cn(
                                                    'p-2 rounded-lg transition-all flex-shrink-0',
                                                    problem.is_starred
                                                        ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-yellow-600'
                                                )}
                                            >
                                                <Star
                                                    className={cn(
                                                        'w-4 h-4',
                                                        problem.is_starred && 'fill-current'
                                                    )}
                                                />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
