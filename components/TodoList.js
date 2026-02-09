'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, Target, TrendingUp } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useMonthlyGoals, useDailyStats } from '@/hooks/useAPI';
import { getCurrentMonthIST, formatDateIST, getISTDate } from '@/lib/dateUtils.client';
import { parseISO, getDaysInMonth, getDate } from 'date-fns';

export default function MonthlyFocus() {
    const { data: session } = useSession();
    const [todos, setTodos] = useState([]);
    const [newTodo, setNewTodo] = useState('');

    // Fetch monthly goals and stats
    const { goals } = useMonthlyGoals();
    const currentMonth = getCurrentMonthIST();

    // Get stats for current month
    const monthStart = useMemo(() => {
        const now = getISTDate();
        return formatDateIST(new Date(now.getFullYear(), now.getMonth(), 1));
    }, []);

    const monthEnd = useMemo(() => formatDateIST(getISTDate()), []);

    const { stats } = useDailyStats(monthStart, monthEnd);

    // Calculate smart target
    const smartTarget = useMemo(() => {
        if (!session?.user || !goals) return null;

        // Find current month's goal
        const currentGoal = goals.find((g) => g.month === currentMonth);
        if (!currentGoal) return null;

        const dailyGoal = currentGoal.daily_solve_target || 0;
        const now = getISTDate();
        const daysInMonth = getDaysInMonth(now);

        // Get user's join date (from session or user creation date)
        // For now, we'll check if user has any stats in previous months
        // If no previous stats, they're a new user this month
        const userJoinDate = session.user.createdAt
            ? parseISO(session.user.createdAt)
            : null;

        let targetDays = daysInMonth;

        if (userJoinDate) {
            const joinYear = userJoinDate.getFullYear();
            const joinMonth = userJoinDate.getMonth();
            const currentYear = now.getFullYear();
            const currentMonthNum = now.getMonth();

            // If user joined in the current month
            if (joinYear === currentYear && joinMonth === currentMonthNum) {
                const joinDay = getDate(userJoinDate);
                targetDays = daysInMonth - joinDay + 1;
            }
        }

        const totalTarget = targetDays * dailyGoal;

        return {
            dailyGoal,
            targetDays,
            totalTarget,
            daysInMonth,
        };
    }, [session, goals, currentMonth]);

    // Calculate problems solved this month
    const problemsSolved = useMemo(() => {
        if (!stats) return 0;
        return stats.reduce((total, stat) => {
            return total + (stat.solved_problems?.length || 0);
        }, 0);
    }, [stats]);

    // Calculate progress percentage
    const progressPercentage = useMemo(() => {
        if (!smartTarget || smartTarget.totalTarget === 0) return 0;
        return Math.min(100, Math.round((problemsSolved / smartTarget.totalTarget) * 100));
    }, [problemsSolved, smartTarget]);

    // Load todos from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('monthlyTodos');
        if (saved) {
            setTodos(JSON.parse(saved));
        }
    }, []);

    // Save todos to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('monthlyTodos', JSON.stringify(todos));
    }, [todos]);

    const addTodo = (e) => {
        e.preventDefault();
        if (newTodo.trim()) {
            setTodos([
                ...todos,
                {
                    id: Date.now(),
                    text: newTodo.trim(),
                    completed: false,
                },
            ]);
            setNewTodo('');
        }
    };

    const toggleTodo = (id) => {
        setTodos(todos.map((todo) =>
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        ));
    };

    const deleteTodo = (id) => {
        setTodos(todos.filter((todo) => todo.id !== id));
    };

    return (
        <div className="glass-card p-6 h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4">
                <Target className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-800">Monthly Focus</h2>
            </div>

            {/* Smart Progress Bar */}
            {smartTarget && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            <span className="font-semibold text-gray-800">Monthly Progress</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600">
                            {problemsSolved} / {smartTarget.totalTarget}
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                        />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center">
                            <div className="text-gray-600">Daily Goal</div>
                            <div className="font-bold text-gray-800">{smartTarget.dailyGoal}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-gray-600">Target Days</div>
                            <div className="font-bold text-gray-800">{smartTarget.targetDays}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-gray-600">Progress</div>
                            <div className="font-bold text-blue-600">{progressPercentage}%</div>
                        </div>
                    </div>

                    {/* Pro-rated message for new users */}
                    {smartTarget.targetDays < smartTarget.daysInMonth && (
                        <div className="mt-3 text-xs text-blue-700 bg-blue-100 px-3 py-2 rounded-lg">
                            ✨ Pro-rated target based on your join date
                        </div>
                    )}
                </motion.div>
            )}

            {/* Add Todo Form */}
            <form onSubmit={addTodo} className="mb-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newTodo}
                        onChange={(e) => setNewTodo(e.target.value)}
                        className="input-field flex-1 text-sm py-2"
                        placeholder="Add a new goal..."
                        maxLength={100}
                    />
                    <button
                        type="submit"
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </form>

            {/* Todo List */}
            <div className="flex-1 overflow-y-auto space-y-2">
                {todos.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p>No goals yet. Add one above!</p>
                    </div>
                ) : (
                    todos.map((todo, index) => (
                        <motion.div
                            key={todo.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center gap-3 p-3 bg-white/50 rounded-lg hover:bg-white/80 transition-colors group"
                        >
                            <button
                                onClick={() => toggleTodo(todo.id)}
                                className="flex-shrink-0"
                            >
                                <div
                                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${todo.completed
                                            ? 'bg-green-500 border-green-500'
                                            : 'border-gray-300 hover:border-green-500'
                                        }`}
                                >
                                    {todo.completed && (
                                        <CheckCircle2 className="w-4 h-4 text-white" />
                                    )}
                                </div>
                            </button>

                            <span
                                className={`flex-1 text-sm ${todo.completed
                                        ? 'line-through text-gray-400'
                                        : 'text-gray-700'
                                    }`}
                            >
                                {todo.text}
                            </span>

                            <button
                                onClick={() => deleteTodo(todo.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-100 rounded text-red-600"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Todo Stats */}
            {todos.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>
                            {todos.filter((t) => t.completed).length} / {todos.length} completed
                        </span>
                        <span>
                            {Math.round((todos.filter((t) => t.completed).length / todos.length) * 100)}%
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
