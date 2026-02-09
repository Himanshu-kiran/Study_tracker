import './globals.css';
import AuthProvider from '@/components/AuthProvider';

export const metadata = {
    title: 'StudyTracker - Track Your Coding Journey',
    description: 'Track your daily coding practice across LeetCode and Codeforces with beautiful analytics',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <AuthProvider>{children}</AuthProvider>
            </body>
        </html>
    );
}
