'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { LogOut, Loader2, Target, BookOpen, ListTodo, User, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import WelcomeWarrior from '@/components/WelcomeWarrior';
import WelcomePopup from '@/components/WelcomePopup';
import StatCard from '@/components/StatCard';
import DailyProblemFeed from '@/components/DailyProblemFeed';
import DailyQsCalendar from '@/components/DailyQsCalendar';
import RevisionCalendarGrid from '@/components/RevisionCalendarGrid';
import PracticeGoalModal from '@/components/PracticeGoalModal';
import RevisionGoalModal from '@/components/RevisionGoalModal';
import MonthlyListScratchpad from '@/components/MonthlyListScratchpad';
import { useDailyStats, useRevisionHistory, useMonthlyGoals, useProfile } from '@/hooks/useAPI';
import { getCurrentMonthIST, formatDateIST, getISTDate } from '@/lib/dateUtils.client';
import { getDaysInMonth, getDate } from 'date-fns';
import axios from 'axios';

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    // Fetch user profile (for createdAt / joining month)
    const { profile } = useProfile();

    // Date range: from start of user's joining month to today
    const dateRange = useMemo(() => {
        const end = new Date();
        let start;
        if (profile?.createdAt) {
            const joined = new Date(profile.createdAt);
            start = new Date(joined.getFullYear(), joined.getMonth(), 1);
        } else {
            // Fallback: start of current month
            const now = new Date();
            start = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        return {
            startDate: formatDateIST(start),
            endDate: formatDateIST(end),
        };
    }, [profile]);

    // Fetch data
    const { stats, isLoading: statsLoading, mutate: mutateStats } = useDailyStats(
        dateRange.startDate,
        dateRange.endDate
    );
    const { revisions, isLoading: revisionsLoading, mutate: mutateRevisions } = useRevisionHistory(
        dateRange.startDate,
        dateRange.endDate
    );
    const { goals, mutate: mutateGoals } = useMonthlyGoals();

    // UI State
    const [isSyncing, setIsSyncing] = useState(false);
    const [isPracticeModalOpen, setIsPracticeModalOpen] = useState(false);
    const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);

    // Show welcome popup when coming from login (check URL parameter)
    useEffect(() => {
        if (session?.user?.name && status === 'authenticated') {
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('welcome') === 'true') {
                setShowWelcomePopup(true);
                // Clean up URL without reload
                window.history.replaceState({}, '', '/dashboard');
            }
        }
    }, [session, status]);

    // Calculate month info (remaining days)
    const monthInfo = useMemo(() => {
        const now = getISTDate();
        const daysInMonth = getDaysInMonth(now);
        const currentDay = getDate(now);
        const remainingDays = daysInMonth - currentDay + 1; // Including today

        return {
            daysInMonth,
            currentDay,
            remainingDays,
        };
    }, []);

    // Check if goal exists for current month
    const currentMonth = getCurrentMonthIST();
    const currentGoal = goals?.find((g) => g.month === currentMonth);
    const hasGoal = !!currentGoal;

    // Calculate smart targets based on REMAINING DAYS
    const targets = useMemo(() => {
        if (!currentGoal || !stats || !revisions) return null;

        const dailyGoal = currentGoal.daily_solve_target || 0;
        const revisionGoal = currentGoal.revision_target || 0;

        // CRITICAL: Calculate based on REMAINING DAYS, not full month
        const practiceTarget = monthInfo.remainingDays * dailyGoal;

        // Calculate problems solved this month
        const now = getISTDate();
        const monthStart = formatDateIST(new Date(now.getFullYear(), now.getMonth(), 1));
        const monthStats = stats.filter((stat) => formatDateIST(stat.date) >= monthStart);
        const problemsSolved = monthStats.reduce((total, stat) => {
            return total + (stat.solved_problems?.length || 0);
        }, 0);

        // Calculate revisions this month
        const monthRevisions = revisions.filter((rev) => formatDateIST(rev.date) >= monthStart);
        const revisionsCompleted = monthRevisions.reduce((total, rev) => {
            return total + (rev.count || 0);
        }, 0);

        return {
            practice: {
                current: problemsSolved,
                target: practiceTarget,
            },
            revision: {
                current: revisionsCompleted,
                target: revisionGoal,
            },
            dailyGoal,
        };
    }, [currentGoal, stats, revisions, monthInfo]);

    // Redirect if not authenticated
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    // Auto-sync stats on load
    useEffect(() => {
        const syncStats = async () => {
            if (status === 'authenticated' && !isSyncing) {
                console.log('Auto-syncing stats...');
                handleSync(true); // true = silent mode
            }
        };

        syncStats();
    }, [status]); // Run when session status changes to authenticated

    // Sync stats from external platforms
    const handleSync = async (silent = false) => {
        setIsSyncing(true);
        try {
            await axios.get('/api/stats/sync');
            mutateStats();
            if (!silent) alert('Stats synced successfully!');
        } catch (error) {
            console.error('Sync failed:', error);
            if (!silent) alert('Failed to sync stats. Please check your platform handles.');
        } finally {
            setIsSyncing(false);
        }
    };

    // Handle logout
    const handleLogout = () => {
        signOut({ callbackUrl: '/login' });
    };

    // Handle practice goal setting
    const handleSetPracticeGoal = async (goalData) => {
        try {
            const updatedGoals = goals ? [...goals] : [];
            const existingIndex = updatedGoals.findIndex(g => g.month === currentMonth);

            const isFirstTime = existingIndex < 0;
            const existingGoal = existingIndex >= 0 ? updatedGoals[existingIndex] : {};

            // Build goal history entry for this change
            const historyEntry = {
                effective_from: new Date().toISOString(),
                daily_solve_target: (goalData.leetcode_target || 0) + (goalData.codeforces_target || 0),
            };

            const newGoal = {
                month: currentMonth,
                ...existingGoal,
                ...goalData,
                // Increment changes_count (but not on first-time setup)
                changes_count: isFirstTime ? 0 : (existingGoal.changes_count || 0) + 1,
                last_changed_at: new Date(),
                // Append to goal history
                goal_history: [
                    ...(existingGoal.goal_history || []),
                    historyEntry,
                ],
            };

            if (existingIndex >= 0) {
                updatedGoals[existingIndex] = newGoal;
            } else {
                updatedGoals.push(newGoal);
            }

            await axios.post('/api/user/goals', {
                monthly_goals: updatedGoals,
            });

            mutateGoals();
        } catch (error) {
            console.error('Failed to save practice goal:', error);
            throw error;
        }
    };

    // Handle revision goal setting
    const handleSetRevisionGoal = async (goalData) => {
        try {
            const updatedGoals = goals ? [...goals] : [];
            const existingIndex = updatedGoals.findIndex(g => g.month === currentMonth);

            const newGoal = {
                month: currentMonth,
                ...(existingIndex >= 0 ? updatedGoals[existingIndex] : {}),
                ...goalData,
            };

            if (existingIndex >= 0) {
                updatedGoals[existingIndex] = newGoal;
            } else {
                updatedGoals.push(newGoal);
            }

            await axios.post('/api/user/goals', {
                monthly_goals: updatedGoals,
            });

            mutateGoals();
        } catch (error) {
            console.error('Failed to save revision goal:', error);
            throw error;
        }
    };

    if (status === 'loading' || statsLoading || revisionsLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return null;
    }

    return (
        <>
            {/* Welcome Popup - Shows on login */}
            {showWelcomePopup && (
                <WelcomePopup
                    userName={session.user.name}
                    onClose={() => setShowWelcomePopup(false)}
                />
            )}

            {/* Welcome Animation */}
            <WelcomeWarrior userName={session.user.name} />

            <div className="min-h-screen p-4 md:p-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                    Welcome back, {session.user.name}!
                                </h1>
                                <p className="text-gray-600 mt-1">Track your coding journey</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={handleSync}
                                    disabled={isSyncing}
                                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                    title="Sync Stats"
                                >
                                    <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
                                </button>

                                <Link
                                    href="/settings"
                                    className="btn-secondary flex items-center gap-2"
                                >
                                    <User className="w-5 h-5" />
                                    Profile
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="btn-secondary flex items-center gap-2"
                                >
                                    <LogOut className="w-5 h-5" />
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main Dashboard Grid - 60/40 Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* LEFT COLUMN - 60% (3/5) */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Row 1: 3 KPI Cards */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-4"
                        >
                            <StatCard
                                title="Practice Goal"
                                current={targets?.practice.current || 0}
                                target={targets?.practice.target || 0}
                                type="practice"
                                icon={Target}
                                hasGoal={hasGoal}
                                onSetGoal={() => setIsPracticeModalOpen(true)}
                                dailyGoal={currentGoal?.daily_solve_target}
                                remainingDays={monthInfo.remainingDays}
                            />
                            <StatCard
                                title="Revision Goal"
                                current={targets?.revision.current || 0}
                                target={targets?.revision.target || 0}
                                type="revision"
                                icon={BookOpen}
                                hasGoal={hasGoal}
                                onSetGoal={() => setIsRevisionModalOpen(true)}
                                dailyGoal={currentGoal?.revision_target}
                                remainingDays={monthInfo.remainingDays}
                            />
                            <MonthlyListScratchpad />
                        </motion.div>

                        {/* Row 2: Daily Problem Feed */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="h-[500px] md:h-[700px]"
                        >
                            <DailyProblemFeed stats={stats} onUpdate={mutateStats} />
                        </motion.div>
                    </div>

                    {/* RIGHT COLUMN - 40% (2/5) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Box 1: Daily Qs Tracker (Green Calendar) */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="h-[350px]"
                        >
                            <DailyQsCalendar stats={stats} dailyGoal={targets?.dailyGoal || 0} goalHistory={currentGoal?.goal_history || []} />
                        </motion.div>

                        {/* Box 2: Revision Tracker (Purple Calendar) */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="h-[350px]"
                        >
                            <RevisionCalendarGrid revisions={revisions} onUpdate={mutateRevisions} />
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Practice Goal Modal */}
            <PracticeGoalModal
                isOpen={isPracticeModalOpen}
                onClose={() => setIsPracticeModalOpen(false)}
                onSave={handleSetPracticeGoal}
                currentGoal={currentGoal}
            />

            {/* Revision Goal Modal */}
            <RevisionGoalModal
                isOpen={isRevisionModalOpen}
                onClose={() => setIsRevisionModalOpen(false)}
                onSave={handleSetRevisionGoal}
                currentGoal={currentGoal}
            />
        </>
    );
}
