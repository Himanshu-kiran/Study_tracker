'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Loader2, Code2, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';

export default function SettingsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [leetcodeHandle, setLeetcodeHandle] = useState('');
    const [codeforcesHandle, setCodeforcesHandle] = useState('');
    const [college, setCollege] = useState('');
    const [batch, setBatch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Load user data
    useEffect(() => {
        const loadUserData = async () => {
            if (session?.user?.email) {
                try {
                    const response = await axios.get('/api/user/profile');
                    if (response.data.success && response.data.data) {
                        const userData = response.data.data;
                        setLeetcodeHandle(userData.platform_handles?.leetcode || '');
                        setCodeforcesHandle(userData.platform_handles?.codeforces || '');
                        setCollege(userData.college || '');
                        setBatch(userData.batch || '');
                    }
                } catch (error) {
                    console.error('Failed to load user data:', error);
                }
            }
        };

        loadUserData();
    }, [session]);

    // Redirect if not authenticated
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');

        try {
            await axios.put('/api/user/profile', {
                platform_handles: {
                    leetcode: leetcodeHandle.trim(),
                    codeforces: codeforcesHandle.trim(),
                },
                college: college.trim(),
                batch: batch.trim(),
            });

            setMessage('Settings saved successfully!');

            setTimeout(() => {
                router.push('/dashboard');
            }, 1000);
        } catch (error) {
            console.error('Save error:', error);
            setMessage('Failed to save settings. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!session) {
        return null;
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <Link href="/dashboard" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
                        <ArrowLeft className="w-5 h-5" />
                        Back to Dashboard
                    </Link>

                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Settings
                    </h1>
                    <p className="text-gray-600 mt-2">Manage your profile and platform connections</p>
                </motion.div>

                {/* Settings Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-8"
                >
                    {message && (
                        <div className={`mb-6 p-4 rounded-lg ${message.includes('success')
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                            {message}
                        </div>
                    )}

                    <div className="space-y-8">
                        {/* Platform Handles Section */}
                        <div className="pb-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Code2 className="w-6 h-6 text-blue-600" />
                                Platform Handles
                            </h2>
                            <p className="text-sm text-gray-600 mb-4">
                                Add your usernames to automatically sync your solved problems
                            </p>

                            <div className="space-y-4">
                                {/* LeetCode Handle */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        <span className="text-orange-500">LeetCode</span> Username
                                    </label>
                                    <input
                                        type="text"
                                        value={leetcodeHandle}
                                        onChange={(e) => setLeetcodeHandle(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g., john_doe"
                                    />
                                </div>

                                {/* Codeforces Handle */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        <span className="text-blue-500">Codeforces</span> Username
                                    </label>
                                    <input
                                        type="text"
                                        value={codeforcesHandle}
                                        onChange={(e) => setCodeforcesHandle(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g., johndoe123"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* College Details Section */}
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <GraduationCap className="w-6 h-6 text-purple-600" />
                                College Details
                            </h2>

                            <div className="space-y-4">
                                {/* College */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        College Name
                                    </label>
                                    <input
                                        type="text"
                                        value={college}
                                        onChange={(e) => setCollege(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g., IIT Delhi"
                                    />
                                </div>

                                {/* Batch */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Batch Year
                                    </label>
                                    <input
                                        type="text"
                                        value={batch}
                                        onChange={(e) => setBatch(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g., 2024"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Settings
                                </>
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
