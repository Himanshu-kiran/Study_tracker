/**
 * Get the start of today in Indian Standard Time (IST)
 * @returns {Date} Start of today (00:00:00) in IST
 */
export function getISTStartOfDay(date = new Date()) {
    // Convert to IST (UTC+5:30)
    const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
    const istDate = new Date(date.getTime() + istOffset);

    // Set to start of day
    istDate.setUTCHours(0, 0, 0, 0);

    // Convert back to UTC for storage
    return new Date(istDate.getTime() - istOffset);
}

/**
 * Get the end of today in Indian Standard Time (IST)
 * @returns {Date} End of today (23:59:59.999) in IST
 */
export function getISTEndOfDay(date = new Date()) {
    // Convert to IST (UTC+5:30)
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(date.getTime() + istOffset);

    // Set to end of day
    istDate.setUTCHours(23, 59, 59, 999);

    // Convert back to UTC for storage
    return new Date(istDate.getTime() - istOffset);
}

/**
 * Format date to YYYY-MM-DD in IST
 * @param {Date} date 
 * @returns {string} Formatted date string
 */
export function formatDateIST(date = new Date()) {
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(date.getTime() + istOffset);

    const year = istDate.getUTCFullYear();
    const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');
    const day = String(istDate.getUTCDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

/**
 * Get current month in YYYY-MM format (IST)
 * @returns {string} Current month
 */
export function getCurrentMonthIST() {
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(Date.now() + istOffset);

    const year = istDate.getUTCFullYear();
    const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');

    return `${year}-${month}`;
}
