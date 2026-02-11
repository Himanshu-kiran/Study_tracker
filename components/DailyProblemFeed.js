'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, ExternalLink, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import axios from 'axios';

const DAYS_PER_PAGE = 7;

export default function DailyProblemFeed({ stats, onUpdate }) {
    const [filter, setFilter] = useState('all'); // 'all' or 'starred'
    const [currentPage, setCurrentPage] = useState(1);

    // Group problems by date
    const groupedByDate = useMemo(() => {
        if (!stats || stats.length === 0) return [];

        const groups = {};

        stats.forEach(stat => {
            if (stat.solved_problems && stat.solved_problems.length > 0) {
                // Filter problems if needed
                const problems = filter === 'starred'
                    ? stat.solved_problems.filter(p => p.is_starred)
                    : stat.solved_problems;

                if (problems.length > 0) {
                    const dateStr = stat.date;
                    if (!groups[dateStr]) {
                        groups[dateStr] = {
                            date: dateStr,
                            statId: stat._id,
                            problems: [],
                        };
                    }
                    groups[dateStr].problems.push(...problems);
                }
            }
        });

        // Convert to array and sort by date (newest first)
        return Object.values(groups).sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
    }, [stats, filter]);

    // Pagination
    const totalPages = Math.max(1, Math.ceil(groupedByDate.length / DAYS_PER_PAGE));
    const paginatedGroups = useMemo(() => {
        const start = (currentPage - 1) * DAYS_PER_PAGE;
        return groupedByDate.slice(start, start + DAYS_PER_PAGE);
    }, [groupedByDate, currentPage]);

    // Reset page when filter changes
    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
        setCurrentPage(1);
    };

    const formatDateLabel = (dateStr) => {
        const date = parseISO(dateStr);
        if (isToday(date)) return 'Today';
        if (isYesterday(date)) return 'Yesterday';
        return format(date, 'MMM d, yyyy');
    };

    const handleStarToggle = async (external_id) => {
        try {
            const res = await axios.post('/api/problems/star', { external_id });
            console.log('Star toggle response:', res.data);
            onUpdate();
        } catch (error) {
            const serverMsg = error.response?.data?.error || error.response?.data?.details || error.message;
            console.error('Failed to toggle star:', serverMsg, error);
            alert(`Star error: ${serverMsg}`);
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

    // Generate page numbers to show (max 5 pages visible at a time)
    const getPageNumbers = () => {
        const pages = [];
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, startPage + 4);
        startPage = Math.max(1, endPage - 4);

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        return pages;
    };

    if (groupedByDate.length === 0 && filter === 'all') {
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
        <div className="glass-card p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Problem Timeline</h2>

                {/* Filter Toggle */}
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => handleFilterChange('all')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filter === 'all'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => handleFilterChange('starred')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filter === 'starred'
                            ? 'bg-white text-yellow-500 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-current" />
                            Starred
                        </div>
                    </button>
                </div>
            </div>

            {groupedByDate.length === 0 && filter === 'starred' && (
                <div className="text-center text-gray-500 py-10">
                    <Star className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No starred problems yet</p>
                </div>
            )}

            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto space-y-6">
                {paginatedGroups.map((group, groupIndex) => (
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
                                        onClick={() => handleStarToggle(problem.external_id)}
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

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1 pt-4 mt-4 border-t border-gray-200">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>

                    {getPageNumbers().map(page => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 text-sm font-medium rounded-lg transition-all ${currentPage === page
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                </div>
            )}
        </div>
    );
}
