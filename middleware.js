export { default } from 'next-auth/middleware';

export const config = {
    matcher: [
        '/api/stats/:path*',
        '/api/problems/:path*',
        '/api/revision/:path*',
        '/api/user/:path*',
    ],
};
