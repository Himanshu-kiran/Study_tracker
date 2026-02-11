'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { getDaysInMonth, getDate } from 'date-fns';
import { getISTDate, formatDateIST } from '@/lib/dateUtils.client';

export default function DailyQsCalendar({ stats, dailyGoal, goalHistory = [] }) {
    const now = getISTDate();
    const daysInMonth = getDaysInMonth(now);
    const currentDay = getDate(now);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Helper: find the active goal for a given date
    const getGoalForDate = (date) => {
        if (!goalHistory || goalHistory.length === 0) return dailyGoal || 0;

        // Sort history by effective_from descending
        const sorted = [...goalHistory]
            .map(h => ({ ...h, effective_from: new Date(h.effective_from) }))
            .sort((a, b) => b.effective_from - a.effective_from);

        // Find the most recent entry that is on or before this date
        const applicable = sorted.find(h => h.effective_from <= date);
        return applicable ? applicable.daily_solve_target : 0;
    };

    // Create array of days in current month
    const days = useMemo(() => {
        const result = [];
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentYear, currentMonth, day);
            const dateStr = formatDateIST(date);

            // Find stat for this day
            const dayStat = stats?.find(s => formatDateIST(s.date) === dateStr);
            const problemCount = dayStat?.solved_problems?.length || 0;

            // Use the goal that was active on THIS specific day
            const activeGoal = getGoalForDate(date);
            const goalMet = activeGoal > 0 && problemCount >= activeGoal;

            result.push({
                day,
                date: dateStr,
                goalMet,
                problemCount,
                activeGoal,
                isToday: day === currentDay,
                isFuture: day > currentDay,
            });
        }
        return result;
    }, [stats, daysInMonth, currentDay, currentMonth, currentYear, dailyGoal, goalHistory]);

    return (
        <div className="glass-card p-4 h-full flex flex-col">
            {/* Centered Header */}
            <div className="flex flex-col items-center mb-3">
                <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <h2 className="text-lg font-bold text-gray-800">Daily Qs Tracker</h2>
                </div>
                <p className="text-xs text-gray-600">
                    Goal: {dailyGoal || 0} problems/day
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
                            className={`
                                w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                                transition-all duration-200
                                ${dayData.isFuture
                                    ? 'bg-gray-100 text-gray-300'
                                    : dayData.goalMet
                                        ? 'bg-green-500 text-white shadow-md'
                                        : 'bg-gray-200 text-gray-500'
                                }
                                ${dayData.isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
                            `}
                            title={`${dayData.day}: ${dayData.problemCount} problems (goal: ${dayData.activeGoal})`}
                        >
                            {dayData.problemCount}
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
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>Goal Met</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-gray-200" />
                    <span>Incomplete</span>
                </div>
            </div>
        </div>
    );
}
