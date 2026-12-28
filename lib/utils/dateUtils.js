import { MONTH_NAMES } from "../constants/reportConfig.js";

/**
 * Convert a UNIX timestamp (seconds) to 'YYYY-MM-DD HH:MM:SS'.
 */
export function formatUnixTimestamp(unixTimestamp) {
    const date = new Date(unixTimestamp * 1000);
    return date.toISOString().slice(0, 19).replace("T", " ");
}

/**
 * Format a UNIX timestamp (seconds) into 'MM/DD/YYYY at HH:MM:SS' or 'Not Set!'.
 */
export function formatTimestamp(timestamp) {
    if (!timestamp) {
        return "Not Set!";
    }

    const date = new Date(timestamp * 1000);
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
 * Parse a date string in 'dd-MMM-yyyy' format to a Date object.
 *
 * @param {string} dateStr - Date string like "21-Nov-2024".
 * @returns {Date | null} Parsed Date or null if invalid.
 */
export function parseCustomDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const parts = dateStr.split("-");
    if (parts.length !== 3) return null;

    const [day, monthStr, year] = parts;
    const month = MONTH_NAMES.indexOf(monthStr);
    if (month === -1) return null;

    const parsed = new Date(Number(year), month, Number(day));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Check whether a UNIX timestamp (seconds) falls within the specified time span.
 * Optional precomputed `referenceNow`, `fromParsed`, and `tillParsed` avoid
 * repeated Date construction inside tight loops.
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
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay());
            return taskTime >= startOfWeek && taskTime <= now;
        }
        case "lastweek": {
            const lastWeekStart = new Date(now);
            lastWeekStart.setDate(now.getDate() - now.getDay() - 7);
            const lastWeekEnd = new Date(lastWeekStart);
            lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
            return taskTime >= lastWeekStart && taskTime <= lastWeekEnd;
        }
        case "thismonth": {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            return taskTime >= startOfMonth && taskTime <= now;
        }
        case "lastmonth": {
            const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
            return taskTime >= lastMonthStart && taskTime <= lastMonthEnd;
        }
        case "custom":
            if (!fromParsedDate || !tillParsedDate) return false;
            return taskTime >= fromParsedDate && taskTime <= tillParsedDate;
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
 * Build YYMMDD and HHMMSS strings for report note filenames.
 */
export function getReportTimestamp(date = new Date()) {
    const YYMMDD = date.toISOString().slice(2, 10).replace(/-/g, "");
    const HHMMSS = date.toTimeString().slice(0, 8).replace(/:/g, "");
    return { YYMMDD, HHMMSS };
}
