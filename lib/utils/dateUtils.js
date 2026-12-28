import { MONTH_NAMES } from "../constants/reportConfig.js";

const FULL_MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

/**
 * Return a new Date positioned at 00:00:00.000 local time on the same day.
 *
 * @param {Date} date - Source date.
 * @returns {Date} Start-of-day copy.
 */
export function startOfDay(date) {
    const resolved = date instanceof Date ? date : new Date(date);
    const result = new Date(resolved.getTime());
    result.setHours(0, 0, 0, 0);
    return result;
}

/**
 * Return a new Date positioned at 23:59:59.999 local time on the same day.
 *
 * @param {Date} date - Source date.
 * @returns {Date} End-of-day copy.
 */
export function endOfDay(date) {
    const resolved = date instanceof Date ? date : new Date(date);
    const result = new Date(resolved.getTime());
    result.setHours(23, 59, 59, 999);
    return result;
}

/**
 * Convert a UNIX timestamp (seconds) to local 'YYYY-MM-DD HH:MM:SS'.
 */
export function formatUnixTimestamp(unixTimestamp) {
    const numeric = Number(unixTimestamp);
    if (!Number.isFinite(numeric)) return "Not Set!";

    const date = new Date(numeric * 1000);
    if (Number.isNaN(date.getTime())) return "Not Set!";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Format a UNIX timestamp (seconds) into local 'MM/DD/YYYY at HH:MM:SS' or 'Not Set!'.
 */
export function formatTimestamp(timestamp) {
    if (!timestamp) {
        return "Not Set!";
    }

    const date = new Date(timestamp * 1000);
    if (Number.isNaN(date.getTime())) {
        return "Not Set!";
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${month}/${day}/${year} at ${hours}:${minutes}:${seconds}`;
}

/**
 * Format a Date object as 'dd-MMM-yyyy'.
 */
export function formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = MONTH_NAMES[date.getMonth()];
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

/**
 * Parse a date string in 'dd-MMM-yyyy' (or full month name) format to a Date.
 * Rejects impossible calendar dates instead of rolling them over.
 *
 * @param {string} dateStr - Date string like "21-Nov-2024".
 * @returns {Date | null} Parsed local-midnight Date or null if invalid.
 */
export function parseCustomDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const parts = dateStr.split("-").map((part) => part.trim());
    if (parts.length !== 3 || parts.some((part) => !part)) return null;

    const [dayStr, monthStr, yearStr] = parts;
    if (!/^\d{1,2}$/.test(dayStr) || !/^\d{4}$/.test(yearStr)) return null;

    const day = Number(dayStr);
    const year = Number(yearStr);
    if (!Number.isInteger(day) || !Number.isInteger(year) || year < 1 || year > 9999) return null;

    const monthKey = monthStr.toLowerCase();
    let month = MONTH_NAMES.findIndex((name) => name.toLowerCase() === monthKey);
    if (month === -1) {
        month = FULL_MONTH_NAMES.findIndex((name) => name.toLowerCase() === monthKey);
    }
    if (month === -1) return null;

    // Start from a leap year to let JS validate month/day lengths, then apply the real year.
    const parsed = new Date(2000, month, day, 0, 0, 0, 0);
    parsed.setFullYear(year);
    if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month ||
        parsed.getDate() !== day ||
        parsed.getHours() !== 0 ||
        parsed.getMinutes() !== 0 ||
        parsed.getSeconds() !== 0
    ) {
        return null;
    }
    return parsed;
}

/**
 * Return the local midnight start of the week containing `date` (weeks start Sunday).
 *
 * @param {Date} date - Reference date.
 * @returns {Date} Start-of-week at 00:00:00.000 local time.
 */
export function startOfWeek(date) {
    const resolved = startOfDay(date);
    resolved.setDate(resolved.getDate() - resolved.getDay());
    return resolved;
}

/**
 * Return the local end of the week containing `date` (Saturday 23:59:59.999).
 *
 * @param {Date} date - Reference date.
 * @returns {Date} End-of-week copy.
 */
export function endOfWeek(date) {
    const start = startOfWeek(date);
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 6);
    return endOfDay(end);
}

/**
 * Check whether a UNIX timestamp (seconds) falls within the specified time span.
 * Optional precomputed `referenceNow`, `fromParsed`, and `tillParsed` avoid
 * repeated Date construction inside tight loops.
 *
 * Boundaries are local-time and inclusive end-of-day so tasks on the final day
 * of a week/month/custom range are included.
 *
 * @param {number | null | undefined} taskDate - UNIX timestamp in seconds.
 * @param {string} timeSpan - Duration keyword (e.g. "today", "custom", "all").
 * @param {string} [fromDate] - Start date string for "custom" range.
 * @param {string} [tillDate] - End date string for "custom" range.
 * @param {object} [precomputed] - Optional precomputed date bounds.
 * @param {Date} [precomputed.now] - Reference current Date.
 * @param {Date | null} [precomputed.fromParsedDate] - Pre-parsed start Date.
 * @param {Date | null} [precomputed.tillParsedDate] - Pre-parsed end Date.
 * @returns {boolean} True when taskDate is inside the requested span.
 */
export function isWithinTimeSpan(taskDate, timeSpan, fromDate, tillDate, precomputed = {}) {
    if (!taskDate) return false;
    const taskTime = new Date(taskDate * 1000);
    if (Number.isNaN(taskTime.getTime())) return false;
    const now = precomputed.now ?? new Date();

    const fromParsedDate = precomputed.fromParsedDate !== undefined
        ? precomputed.fromParsedDate
        : (timeSpan === "custom" ? parseCustomDate(fromDate) : null);
    const tillParsedDate = precomputed.tillParsedDate !== undefined
        ? precomputed.tillParsedDate
        : (timeSpan === "custom" ? parseCustomDate(tillDate) : null);

    switch (timeSpan) {
        case "today":
            return taskTime.toDateString() === now.toDateString();
        case "yesterday": {
            const yesterday = new Date(now);
            yesterday.setDate(now.getDate() - 1);
            return taskTime.toDateString() === yesterday.toDateString();
        }
        case "thisweek": {
            const start = startOfWeek(now);
            const end = endOfWeek(now);
            return taskTime >= start && taskTime <= end;
        }
        case "lastweek": {
            const lastWeekStart = startOfWeek(now);
            lastWeekStart.setDate(lastWeekStart.getDate() - 7);
            const lastWeekEnd = new Date(lastWeekStart.getTime());
            lastWeekEnd.setDate(lastWeekEnd.getDate() + 6);
            lastWeekEnd.setHours(23, 59, 59, 999);
            return taskTime >= lastWeekStart && taskTime <= lastWeekEnd;
        }
        case "thismonth": {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            return taskTime >= startOfMonth && taskTime <= endOfMonth;
        }
        case "lastmonth": {
            const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
            const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
            return taskTime >= lastMonthStart && taskTime <= lastMonthEnd;
        }
        case "custom":
            if (!fromParsedDate || !tillParsedDate) return false;
            if (fromParsedDate.getTime() > tillParsedDate.getTime()) return false;
            return taskTime >= startOfDay(fromParsedDate) && taskTime <= endOfDay(tillParsedDate);
        case "all":
            return true;
        default:
            return false;
    }
}

/**
 * Format a UNIX timestamp (seconds) as 'dd MMM yyyy' (en-GB locale without dots).
 */
export function formatTrendDate(unixTimestamp) {
    return new Date(unixTimestamp * 1000)
        .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        .replace(/\./g, "");
}

/**
 * Return a sortable local date key ('YYYY-MM-DD') for a UNIX timestamp.
 *
 * @param {number} unixTimestamp - UNIX timestamp in seconds.
 * @returns {string} Local date key, or "" for invalid input.
 */
export function getLocalDateKey(unixTimestamp) {
    if (unixTimestamp === null || unixTimestamp === undefined || unixTimestamp === "") return "";
    const numeric = Number(unixTimestamp);
    if (!Number.isFinite(numeric)) return "";
    const date = new Date(numeric * 1000);
    if (Number.isNaN(date.getTime())) return "";
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * Build YYMMDD and HHMMSS strings (local time) for report note filenames.
 */
export function getReportTimestamp(date = new Date()) {
    const YYMMDD = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
    const HHMMSS = `${String(date.getHours()).padStart(2, "0")}${String(date.getMinutes()).padStart(2, "0")}${String(date.getSeconds()).padStart(2, "0")}`;
    return { YYMMDD, HHMMSS };
}
