'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords } from 'lucide-react';

export default function WelcomePopup({ userName, onClose }) {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        // Auto-dismiss after 1.5 seconds
        const timer = setTimeout(() => {
            setIsVisible(false);
            // Call onClose after animation completes
            setTimeout(() => {
                if (onClose) onClose();
            }, 300); // Match exit animation duration
        }, 1500);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <AnimatePresence>
            {isVisible && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white px-12 py-8 rounded-3xl shadow-2xl pointer-events-auto"
                    >
                        <div className="flex flex-col items-center gap-4">
                            <motion.div
                                initial={{ rotate: -180, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ delay: 0.1, duration: 0.4, ease: 'easeOut' }}
                            >
                                <Swords className="w-16 h-16 text-yellow-300" />
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2, duration: 0.3 }}
                                className="text-center"
                            >
                                <h1 className="text-3xl font-bold mb-2">
                                    Welcome Warrior!
                                </h1>
                                <p className="text-xl text-blue-100">
                                    {userName}
                                </p>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
