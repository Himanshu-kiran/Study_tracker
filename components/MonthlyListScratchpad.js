'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StickyNote, Plus, X } from 'lucide-react';
import axios from 'axios';

export default function MonthlyListScratchpad() {
    const [topics, setTopics] = useState([]);
    const [newTopic, setNewTopic] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Load from database on mount
    useEffect(() => {
        const loadFocusList = async () => {
            try {
                const response = await axios.get('/api/focus-list');
                if (response.data.success) {
                    setTopics(response.data.data || []);
                }
            } catch (error) {
                console.error('Failed to load focus list:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadFocusList();
    }, []);

    // Save to database whenever topics change
    const saveFocusList = async (updatedTopics) => {
        try {
            await axios.put('/api/focus-list', {
                focusList: updatedTopics,
            });
        } catch (error) {
            console.error('Failed to save focus list:', error);
        }
    };

    const addTopic = (e) => {
        e.preventDefault();
        if (newTopic.trim()) {
            const updatedTopics = [...topics, { text: newTopic.trim(), completed: false }];
            setTopics(updatedTopics);
            saveFocusList(updatedTopics);
            setNewTopic('');
        }
    };

    const toggleTopic = (index) => {
        const updated = [...topics];
        updated[index].completed = !updated[index].completed;
        setTopics(updated);
        saveFocusList(updated);
    };

    const deleteTopic = (index) => {
        const updated = topics.filter((_, i) => i !== index);
        setTopics(updated);
        saveFocusList(updated);
    };

    return (
        <>
            {/* Card showing list preview - Click to open modal */}
            <div
                onClick={() => setIsModalOpen(true)}
                className="glass-card p-4 bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100 flex flex-col h-full cursor-pointer hover:shadow-lg transition-shadow"
            >
                <div className="flex items-center gap-2 mb-3">
                    <StickyNote className="w-4 h-4 text-yellow-600" />
                    <h3 className="text-sm font-bold text-gray-800">Monthly Focus</h3>
                </div>

                {/* Show list preview */}
                <div className="flex-1 space-y-2 overflow-hidden">
                    {topics.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-4">Click to add topics</p>
                    ) : (
                        topics.slice(0, 3).map((topic, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs">
                                <div className={`w-3 h-3 rounded border-2 flex-shrink-0 ${topic.completed ? 'bg-yellow-500 border-yellow-500' : 'border-gray-300'}`} />
                                <span className={`truncate ${topic.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                    {topic.text}
                                </span>
                            </div>
                        ))
                    )}
                    {topics.length > 3 && (
                        <p className="text-xs text-gray-400 text-center">+{topics.length - 3} more...</p>
                    )}
                </div>

                {/* Progress */}
                {topics.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-yellow-200 text-xs text-gray-600 text-center">
                        {topics.filter(t => t.completed).length} / {topics.length} completed
                    </div>
                )}
            </div>

            {/* Modal Popup */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <StickyNote className="w-6 h-6 text-yellow-600" />
                                    <h2 className="text-2xl font-bold text-gray-800">Monthly Focus</h2>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 hover:bg-yellow-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>

                            <p className="text-sm text-gray-600 mb-4">
                                Track topics you want to focus on this month
                            </p>

                            {/* Add Topic Form */}
                            <form onSubmit={addTopic} className="mb-4">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newTopic}
                                        onChange={(e) => setNewTopic(e.target.value)}
                                        className="input-field flex-1"
                                        placeholder="e.g., String, Array, DP..."
                                        maxLength={50}
                                    />
                                    <button
                                        type="submit"
                                        className="p-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex-shrink-0"
                                    >
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>

                            {/* Topics List - All visible */}
                            <div className="space-y-2">
                                {topics.length === 0 ? (
                                    <div className="text-center py-8 text-gray-400">
                                        <StickyNote className="w-16 h-16 mx-auto mb-3 opacity-30" />
                                        <p>No topics yet. Add one above!</p>
                                    </div>
                                ) : (
                                    topics.map((topic, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex items-center gap-3 p-3 bg-white rounded-lg hover:bg-yellow-50 transition-colors group"
                                        >
                                            {/* Checkbox */}
                                            <input
                                                type="checkbox"
                                                checked={topic.completed}
                                                onChange={() => toggleTopic(index)}
                                                className="w-5 h-5 text-yellow-600 rounded focus:ring-yellow-500 cursor-pointer flex-shrink-0"
                                            />

                                            {/* Topic Text */}
                                            <span className={`flex-1 text-sm ${topic.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                                {topic.text}
                                            </span>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => deleteTopic(index)}
                                                className="p-1.5 hover:bg-red-100 rounded-lg text-red-600 transition-colors flex-shrink-0"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </motion.div>
                                    ))
                                )}
                            </div>

                            {/* Summary */}
                            {topics.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-yellow-200 text-center">
                                    <p className="text-sm text-gray-600">
                                        <span className="font-bold text-yellow-600">
                                            {topics.filter(t => t.completed).length}
                                        </span>
                                        {' '}of{' '}
                                        <span className="font-bold text-yellow-600">
                                            {topics.length}
                                        </span>
                                        {' '}topics completed
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
