'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getDaysInMonth, getDate } from 'date-fns';
import { getISTDate, formatDateIST } from '@/lib/dateUtils.client';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

export default function DailyQsCalendar({ stats, dailyGoal, goalHistory = [], allGoals = [] }) {
    const now = getISTDate();
    const todayMonth = now.getMonth();
    const todayYear = now.getFullYear();
    const todayDay = getDate(now);

    // Navigation state: start on current month
    const [viewMonth, setViewMonth] = useState(todayMonth);
    const [viewYear, setViewYear] = useState(todayYear);
    const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

    const isCurrentMonth = viewMonth === todayMonth && viewYear === todayYear;

    const goToPrev = () => {
        setDirection(-1);
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear(y => y - 1);
        } else {
            setViewMonth(m => m - 1);
        }
    };

    const goToNext = () => {
        setDirection(1);
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear(y => y + 1);
        } else {
            setViewMonth(m => m + 1);
        }
    };

    // Helper: find the active goal for a given date across all months
    const getGoalForDate = (date) => {
        // Build a unified history from allGoals (all months)
        const allHistory = allGoals.flatMap(g => g.goal_history || []);

        if (allHistory.length === 0) return dailyGoal || 0;

        const sorted = [...allHistory]
            .map(h => ({ ...h, effective_from: new Date(h.effective_from) }))
            .sort((a, b) => b.effective_from - a.effective_from);

        const applicable = sorted.find(h => h.effective_from <= date);
        return applicable ? applicable.daily_solve_target : 0;
    };

    const daysInViewMonth = getDaysInMonth(new Date(viewYear, viewMonth, 1));
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

    const days = useMemo(() => {
        const result = [];
        for (let day = 1; day <= daysInViewMonth; day++) {
            const date = new Date(viewYear, viewMonth, day);
            const dateStr = formatDateIST(date);

            const dayStat = stats?.find(s => formatDateIST(s.date) === dateStr);
            const problemCount = dayStat?.solved_problems?.length || 0;

            const activeGoal = getGoalForDate(date);
            const goalMet = activeGoal > 0 && problemCount >= activeGoal;

            const isToday = isCurrentMonth && day === todayDay;
            const isFuture = isCurrentMonth
                ? day > todayDay
                : viewYear > todayYear || (viewYear === todayYear && viewMonth > todayMonth);

            result.push({ day, date: dateStr, goalMet, problemCount, activeGoal, isToday, isFuture });
        }
        return result;
    }, [stats, daysInViewMonth, viewMonth, viewYear, dailyGoal, allGoals, isCurrentMonth, todayDay]);

    const variants = {
        enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
    };

    return (
        <div className="glass-card p-4 h-full flex flex-col">
            {/* Header */}
            <div className="flex flex-col items-center mb-3">
                <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <h2 className="text-lg font-bold text-gray-800">Daily Qs Tracker</h2>
                </div>
                <p className="text-xs text-gray-600">
                    Goal: {dailyGoal || 0} problems/day
                </p>
            </div>

            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-3 px-1">
                <button
                    onClick={goToPrev}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-800"
                    title="Previous month"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                <AnimatePresence mode="wait" custom={direction}>
                    <motion.span
                        key={`${viewYear}-${viewMonth}`}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.2 }}
                        className="text-sm font-semibold text-gray-700 w-32 text-center"
                    >
                        {MONTH_NAMES[viewMonth]} {viewYear}
                    </motion.span>
                </AnimatePresence>

                <button
                    onClick={goToNext}
                    disabled={isCurrentMonth}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Next month"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>

            {/* Calendar Grid */}
            <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                    key={`${viewYear}-${viewMonth}`}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-7 gap-2 flex-1 overflow-auto"
                >
                    {/* Day labels */}
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, i) => (
                        <div key={i} className="text-center text-xs font-semibold text-gray-500 pb-1">
                            {label}
                        </div>
                    ))}

                    {/* Empty offset cells */}
                    {Array.from({ length: firstDayOfWeek }).map((_, i) => (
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
                            <span className="text-[10px] text-gray-400 font-medium">
                                {dayData.day}
                            </span>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatePresence>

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
