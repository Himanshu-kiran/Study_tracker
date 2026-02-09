'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, X } from 'lucide-react';
import { getDaysInMonth, getDate } from 'date-fns';
import { getISTDate, formatDateIST } from '@/lib/dateUtils.client';
import axios from 'axios';

export default function RevisionCalendarGrid({ revisions, onUpdate }) {
    const now = getISTDate();
    const daysInMonth = getDaysInMonth(now);
    const currentDay = getDate(now);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState(null);
    const [revisionCount, setRevisionCount] = useState(0);
    const [isSaving, setIsSaving] = useState(false);

    // Create array of days in current month
    const days = useMemo(() => {
        const result = [];
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentYear, currentMonth, day);
            const dateStr = formatDateIST(date);

            // Find revision for this day
            const dayRevision = revisions?.find(r => formatDateIST(r.date) === dateStr);
            const revisionCount = dayRevision?.count || 0;
            const hasRevision = revisionCount > 0;

            // Can edit today or yesterday
            const canEdit = day === currentDay || day === currentDay - 1;

            result.push({
                day,
                date: dateStr,
                hasRevision,
                revisionCount,
                isToday: day === currentDay,
                isFuture: day > currentDay,
                canEdit,
            });
        }
        return result;
    }, [revisions, daysInMonth, currentDay, currentMonth, currentYear]);

    const handleDayClick = (dayData) => {
        if (!dayData.canEdit) return;

        setSelectedDay(dayData);
        setRevisionCount(dayData.revisionCount);
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!selectedDay) return;

        setIsSaving(true);
        try {
            await axios.post('/api/revision/log', {
                date: selectedDay.date,
                count: revisionCount,
            });

            // Refresh data
            if (onUpdate) {
                await onUpdate();
            }

            setIsModalOpen(false);
        } catch (error) {
            console.error('Failed to save revision:', error);
            alert('Failed to save revision. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <div className="glass-card p-4 h-full flex flex-col">
                {/* Centered Header */}
                <div className="flex flex-col items-center mb-3">
                    <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <h2 className="text-lg font-bold text-gray-800">Revision Tracker</h2>
                    </div>
                    <p className="text-xs text-gray-600">
                        Click today/yesterday to edit
                    </p>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-2 flex-1 overflow-auto">
                    {/* Day labels */}
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, i) => (
                        <div key={i} className="text-center text-xs font-semibold text-gray-500 pb-1">
                            {label}
                        </div>
                    ))}

                    {/* Empty cells for offset */}
                    {Array.from({ length: new Date(currentYear, currentMonth, 1).getDay() }).map((_, i) => (
                        <div key={`empty-${i}`} />
                    ))}

                    {/* Day cells */}
                    {days.map((dayData) => (
                        <motion.div
                            key={dayData.day}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: dayData.day * 0.01 }}
                            className="flex flex-col items-center gap-1"
                        >
                            {/* Circle with count inside */}
                            <div
                                onClick={() => handleDayClick(dayData)}
                                className={`
                                    w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                                    transition-all duration-200
                                    ${dayData.isFuture
                                        ? 'bg-gray-100 text-gray-300'
                                        : dayData.hasRevision
                                            ? 'bg-purple-500 text-white shadow-md'
                                            : 'bg-gray-200 text-gray-500'
                                    }
                                    ${dayData.isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
                                    ${dayData.canEdit ? 'cursor-pointer hover:ring-2 hover:ring-purple-300' : ''}
                                `}
                                title={dayData.canEdit
                                    ? `${dayData.day}: Click to edit (${dayData.revisionCount} revisions)`
                                    : `${dayData.day}: ${dayData.revisionCount} revisions`
                                }
                            >
                                {dayData.revisionCount}
                            </div>

                            {/* Date number below */}
                            <span className="text-[10px] text-gray-400 font-medium">
                                {dayData.day}
                            </span>
                        </motion.div>
                    ))}
                </div>

                {/* Legend */}
                <div className="mt-2 flex items-center justify-center gap-3 text-[10px] text-gray-600">
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                        <span>Revised</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-gray-200" />
                        <span>No Revision</span>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {isModalOpen && selectedDay && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-gray-800">
                                    Set Revisions
                                </h3>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>

                            <p className="text-sm text-gray-600 mb-4">
                                {selectedDay.isToday ? 'Today' : 'Yesterday'} - {selectedDay.date}
                            </p>

                            {/* Input */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Number of Problems Revised
                                </label>
                                <input
                                    type="number"
                                    value={revisionCount}
                                    onChange={(e) => setRevisionCount(parseInt(e.target.value) || 0)}
                                    min="0"
                                    max="50"
                                    className="input-field text-center text-2xl font-bold"
                                    autoFocus
                                />
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="btn-primary flex-1"
                                >
                                    {isSaving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
