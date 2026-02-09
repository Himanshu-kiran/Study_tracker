'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, User, GraduationCap, Calendar, Code2, Loader2, Check } from 'lucide-react';
import axios from 'axios';
import { INDIAN_COLLEGES } from '@/lib/colleges';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        college: '',
        batch: '',
        leetcode: '',
        codeforces: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);
    const [collegeSearch, setCollegeSearch] = useState('');
    const dropdownRef = useRef(null);

    // Filter colleges based on search
    const filteredColleges = useMemo(() => {
        if (!collegeSearch) {
            // Show a diverse selection: some IITs, NITs, IIITs, and other colleges
            return [
                ...INDIAN_COLLEGES.slice(0, 3),  // First 3 IITs
                ...INDIAN_COLLEGES.slice(27, 30), // First 3 NITs
                ...INDIAN_COLLEGES.slice(58, 60), // First 2 IIITs
                ...INDIAN_COLLEGES.slice(70, 72), // First 2 other colleges
            ];
        }
        return INDIAN_COLLEGES.filter((college) =>
            college.toLowerCase().includes(collegeSearch.toLowerCase())
        ).slice(0, 10);
    }, [collegeSearch]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowCollegeDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await axios.post('/api/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                college: formData.college || '',
                batch: formData.batch || '',
                platform_handles: {
                    leetcode: formData.leetcode || '',
                    codeforces: formData.codeforces || '',
                },
            });

            if (response.data.success) {
                // Redirect to login
                router.push('/login?registered=true');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleCollegeSelect = (college) => {
        setFormData({ ...formData, college });
        setCollegeSearch(college);
        setShowCollegeDropdown(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-2xl"
            >
                <div className="glass-card p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                            className="inline-block p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-4"
                        >
                            <UserPlus className="w-8 h-8 text-white" />
                        </motion.div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Join StudyTracker
                        </h1>
                        <p className="text-gray-600 mt-2">Start tracking your coding journey today</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Required Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="input-field pl-11"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="input-field pl-11"
                                        placeholder="your.email@example.com"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input-field pl-11"
                                    placeholder="Minimum 6 characters"
                                    minLength={6}
                                    required
                                />
                            </div>
                        </div>

                        {/* Optional Fields */}
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Additional Information (Optional)
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* College Autocomplete */}
                                <div className="relative" ref={dropdownRef}>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        College
                                    </label>
                                    <div className="relative">
                                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
                                        <input
                                            type="text"
                                            value={collegeSearch}
                                            onChange={(e) => {
                                                setCollegeSearch(e.target.value);
                                                setFormData({ ...formData, college: e.target.value });
                                                setShowCollegeDropdown(true);
                                            }}
                                            onFocus={() => setShowCollegeDropdown(true)}
                                            className="input-field pl-11"
                                            placeholder="Search or type college name"
                                        />
                                    </div>

                                    {/* Dropdown */}
                                    {showCollegeDropdown && filteredColleges.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="absolute z-20 w-full mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto"
                                        >
                                            {filteredColleges.map((college, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    onClick={() => handleCollegeSelect(college)}
                                                    className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center gap-2"
                                                >
                                                    <Check className="w-4 h-4 text-blue-600" />
                                                    <span className="text-sm">{college}</span>
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Batch
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="batch"
                                            value={formData.batch}
                                            onChange={handleChange}
                                            className="input-field pl-11"
                                            placeholder="2024"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        LeetCode Handle
                                    </label>
                                    <div className="relative">
                                        <Code2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="leetcode"
                                            value={formData.leetcode}
                                            onChange={handleChange}
                                            className="input-field pl-11"
                                            placeholder="username"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Codeforces Handle
                                    </label>
                                    <div className="relative">
                                        <Code2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="codeforces"
                                            value={formData.codeforces}
                                            onChange={handleChange}
                                            className="input-field pl-11"
                                            placeholder="username"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="w-5 h-5" />
                                    Create Account
                                </>
                            )}
                        </button>
                    </form>

                    {/* Login Link */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                            >
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
