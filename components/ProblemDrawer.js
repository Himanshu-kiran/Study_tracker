'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Star, Code2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';

export default function ProblemDrawer({ isOpen, onClose, date, problems = [], onUpdate }) {
    const [starringId, setStarringId] = useState(null);

    const handleStar = async (externalId) => {
        setStarringId(externalId);

        try {
            await axios.post('/api/problems/star', {
                date,
                external_id: externalId,
            });

            // Optimistic update
            onUpdate();
        } catch (error) {
            console.error('Failed to star problem:', error);
        } finally {
            setStarringId(null);
        }
    };

    const getPlatformIcon = (platform) => {
        return <Code2 className="w-5 h-5" />;
    };

    const getDifficultyClass = (difficulty) => {
        const lower = difficulty?.toLowerCase() || '';
        if (lower.includes('easy')) return 'difficulty-easy';
        if (lower.includes('medium')) return 'difficulty-medium';
        if (lower.includes('hard')) return 'difficulty-hard';
        return 'text-gray-600 bg-gray-50 px-2 py-1 rounded-md text-xs font-semibold';
    };

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">Problems Solved</h2>
                                <p className="text-gray-600 mt-1">{date}</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {problems.length === 0 ? (
                                <div className="text-center py-12">
                                    <Code2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 text-lg">No problems solved on this day</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {problems.map((problem, index) => (
                                        <motion.div
                                            key={problem.external_id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="glass-card p-4 hover:shadow-lg transition-shadow"
                                        >
                                            <div className="flex items-start gap-4">
                                                {/* Platform Icon */}
                                                <div className={cn(
                                                    'p-2 rounded-lg',
                                                    problem.platform === 'leetcode' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'
                                                )}>
                                                    {getPlatformIcon(problem.platform)}
                                                </div>

                                                {/* Problem Details */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <a
                                                            href={problem.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-semibold text-gray-800 hover:text-blue-600 transition-colors flex items-center gap-2 group"
                                                        >
                                                            <span className="truncate">{problem.title}</span>
                                                            <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                                                        </a>
                                                    </div>

                                                    <div className="flex items-center gap-3 mt-2">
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
                                                    onClick={() => handleStar(problem.external_id)}
                                                    disabled={starringId === problem.external_id}
                                                    className={cn(
                                                        'p-2 rounded-lg transition-all',
                                                        problem.is_starred
                                                            ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                                                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-yellow-600'
                                                    )}
                                                >
                                                    <Star
                                                        className={cn(
                                                            'w-5 h-5',
                                                            problem.is_starred && 'fill-current'
                                                        )}
                                                    />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
