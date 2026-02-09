import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url) => axios.get(url).then((res) => res.data);

/**
 * Hook to fetch user profile
 */
export function useProfile() {
    const { data, error, mutate } = useSWR('/api/user/profile', fetcher);

    return {
        profile: data?.data,
        isLoading: !error && !data,
        isError: error,
        mutate,
    };
}

/**
 * Hook to fetch daily stats
 */
export function useDailyStats(startDate, endDate) {
    const url = startDate && endDate
        ? `/api/stats/daily?startDate=${startDate}&endDate=${endDate}`
        : null;

    const { data, error, mutate } = useSWR(url, fetcher);

    return {
        stats: data?.data || [],
        isLoading: !error && !data && url,
        isError: error,
        mutate,
    };
}

/**
 * Hook to fetch revision history
 */
export function useRevisionHistory(startDate, endDate) {
    const url = startDate && endDate
        ? `/api/revision/history?startDate=${startDate}&endDate=${endDate}`
        : null;

    const { data, error, mutate } = useSWR(url, fetcher);

    return {
        revisions: data?.data || [],
        isLoading: !error && !data && url,
        isError: error,
        mutate,
    };
}

/**
 * Hook to fetch monthly goals
 */
export function useMonthlyGoals() {
    const { data, error, mutate } = useSWR('/api/user/goals', fetcher);

    return {
        goals: data?.data?.monthly_goals || [],
        isLoading: !error && !data,
        isError: error,
        mutate,
    };
}

/**
 * Hook to sync stats from external platforms
 */
export function useSyncStats() {
    const { data, error, mutate } = useSWR('/api/stats/sync', fetcher, {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
    });

    return {
        syncData: data?.data,
        isLoading: !error && !data,
        isError: error,
        sync: mutate,
    };
}
