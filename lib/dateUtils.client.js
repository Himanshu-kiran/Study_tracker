import { format, parseISO, startOfDay, endOfDay } from 'date-fns';
import { utcToZonedTime, zonedTimeToUtc } from 'date-fns-tz';

const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Get current date in IST timezone
 */
export function getISTDate() {
    return utcToZonedTime(new Date(), IST_TIMEZONE);
}

/**
 * Format date to YYYY-MM-DD in IST
 */
export function formatDateIST(date) {
    const istDate = typeof date === 'string' ? parseISO(date) : date;
    const zonedDate = utcToZonedTime(istDate, IST_TIMEZONE);
    return format(zonedDate, 'yyyy-MM-dd');
}

/**
 * Format date for display (e.g., "Feb 8, 2026")
 */
export function formatDisplayDate(date) {
    const istDate = typeof date === 'string' ? parseISO(date) : date;
    const zonedDate = utcToZonedTime(istDate, IST_TIMEZONE);
    return format(zonedDate, 'MMM d, yyyy');
}

/**
 * Get start of day in IST
 */
export function getISTStartOfDay(date = new Date()) {
    const istDate = utcToZonedTime(date, IST_TIMEZONE);
    const startOfDayIST = startOfDay(istDate);
    return zonedTimeToUtc(startOfDayIST, IST_TIMEZONE);
}

/**
 * Get end of day in IST
 */
export function getISTEndOfDay(date = new Date()) {
    const istDate = utcToZonedTime(date, IST_TIMEZONE);
    const endOfDayIST = endOfDay(istDate);
    return zonedTimeToUtc(endOfDayIST, IST_TIMEZONE);
}

/**
 * Parse date string to Date object (handles IST timezone)
 */
export function parseISTDate(dateString) {
    return parseISO(dateString);
}

/**
 * Get current month in YYYY-MM format (IST)
 */
export function getCurrentMonthIST() {
    const istDate = getISTDate();
    return format(istDate, 'yyyy-MM');
}

/**
 * Generate array of dates for heatmap (last N days)
 */
export function generateHeatmapDates(days = 90) {
    const dates = [];
    const today = getISTDate();

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        dates.push(formatDateIST(date));
    }

    return dates;
}
