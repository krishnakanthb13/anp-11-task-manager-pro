import {
    formatUnixTimestamp,
    formatTimestamp,
    formatDate,
    parseCustomDate,
    startOfDay,
    endOfDay,
    startOfWeek,
    endOfWeek,
    isWithinTimeSpan,
    formatTrendDate,
    getLocalDateKey,
    getReportTimestamp,
} from "../lib/utils/dateUtils.js";

const toUnix = (y, m, d, h = 0, mi = 0, s = 0) =>
    Math.floor(new Date(y, m, d, h, mi, s, 0).getTime() / 1000);

describe("dateUtils — Happy Path", () => {
    it("formats a UNIX timestamp as local ISO-like YYYY-MM-DD HH:MM:SS", () => {
        const ts = toUnix(2025, 0, 15, 9, 5, 3);
        expect(formatUnixTimestamp(ts)).toBe("2025-01-15 09:05:03");
    });

    it("formats a UNIX timestamp into MM/DD/YYYY at HH:MM:SS", () => {
        const ts = toUnix(2025, 0, 15, 9, 5, 3);
        expect(formatTimestamp(ts)).toBe("01/15/2025 at 09:05:03");
    });

    it("formats a Date object as dd-MMM-yyyy", () => {
        expect(formatDate(new Date(2024, 10, 21))).toBe("21-Nov-2024");
    });

    it("parses dd-MMM-yyyy strings, full month names, and case-insensitive months", () => {
        const parsed = parseCustomDate("21-Nov-2024");
        expect(parsed).toBeInstanceOf(Date);
        expect(parsed.getFullYear()).toBe(2024);
        expect(parsed.getMonth()).toBe(10);
        expect(parsed.getDate()).toBe(21);
        expect(parsed.getHours()).toBe(0);

        expect(parseCustomDate(" 21-November-2024 ").getMonth()).toBe(10);
        expect(parseCustomDate("21-nov-2024").getMonth()).toBe(10);
        expect(parseCustomDate("29-Feb-2024").getDate()).toBe(29);
    });

    it("returns YYMMDD and HHMMSS from getReportTimestamp using local time", () => {
        const sample = new Date(2026, 2, 4, 5, 6, 7);
        const { YYMMDD, HHMMSS } = getReportTimestamp(sample);
        expect(YYMMDD).toBe("260304");
        expect(HHMMSS).toBe("050607");
    });

    it("formats a trend date without dots", () => {
        const ts = toUnix(2025, 5, 9, 12, 0, 0);
        expect(formatTrendDate(ts)).toMatch(/09 Jun 2025/);
    });

    it("builds local date keys and day/week boundaries", () => {
        const d = new Date(2026, 11, 30, 15, 30, 0); // Wed 30 Dec 2026
        expect(getLocalDateKey(Math.floor(d.getTime() / 1000))).toBe("2026-12-30");
        expect(startOfDay(d).getHours()).toBe(0);
        expect(endOfDay(d).getHours()).toBe(23);
        expect(startOfWeek(d).getDay()).toBe(0); // Sunday
        expect(endOfWeek(d).getDay()).toBe(6); // Saturday
        expect(getLocalDateKey(null)).toBe("");
    });
});

describe("dateUtils — Edge Cases & Error Handling", () => {
    it("returns 'Not Set!' when formatTimestamp/formatUnixTimestamp receive invalid values", () => {
        expect(formatTimestamp(null)).toBe("Not Set!");
        expect(formatTimestamp(undefined)).toBe("Not Set!");
        expect(formatTimestamp(0)).toBe("Not Set!");
        expect(formatUnixTimestamp(undefined)).toBe("Not Set!");
        expect(formatUnixTimestamp(Number.NaN)).toBe("Not Set!");
    });

    it("returns null for invalid or impossible parseCustomDate inputs (no rollover)", () => {
        expect(parseCustomDate(null)).toBeNull();
        expect(parseCustomDate("2024-11-21")).toBeNull();
        expect(parseCustomDate("21-NotAMonth-2024")).toBeNull();
        expect(parseCustomDate("bad")).toBeNull();
        expect(parseCustomDate("31-Feb-2024")).toBeNull();
        expect(parseCustomDate("29-Feb-2023")).toBeNull();
        expect(parseCustomDate("00-Jan-2024")).toBeNull();
        expect(parseCustomDate("01-Jan-99")).toBeNull();
        expect(parseCustomDate("  ")).toBeNull();
    });

    it("returns false in isWithinTimeSpan when taskDate is missing or unknown span", () => {
        expect(isWithinTimeSpan(null, "today")).toBe(false);
        expect(isWithinTimeSpan(1700000000, "unknown_span")).toBe(false);
    });

    it("returns true for timeSpan 'all' when taskDate is present", () => {
        expect(isWithinTimeSpan(1700000000, "all")).toBe(true);
    });

    it("supports today/yesterday comparisons", () => {
        const now = new Date(2026, 11, 30, 15, 0, 0);
        expect(isWithinTimeSpan(toUnix(2026, 11, 30, 1, 0), "today", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 11, 29, 23, 59), "yesterday", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 11, 28, 12, 0), "yesterday", undefined, undefined, { now })).toBe(false);
    });

    it("includes early and late boundaries for thisweek and lastweek (regression)", () => {
        const now = new Date(2026, 11, 30, 15, 0, 0); // Wed 30 Dec 2026

        expect(isWithinTimeSpan(toUnix(2026, 11, 27, 0, 0), "thisweek", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 11, 27, 8, 0), "thisweek", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2027, 0, 2, 23, 59), "thisweek", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2027, 0, 3, 0, 0), "thisweek", undefined, undefined, { now })).toBe(false);

        expect(isWithinTimeSpan(toUnix(2026, 11, 20, 0, 0), "lastweek", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 11, 26, 23, 59), "lastweek", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 11, 19, 23, 59), "lastweek", undefined, undefined, { now })).toBe(false);
        expect(isWithinTimeSpan(toUnix(2026, 11, 27, 0, 0), "lastweek", undefined, undefined, { now })).toBe(false);
    });

    it("includes the final day of lastmonth and the full current month (regression)", () => {
        const now = new Date(2026, 11, 28, 15, 0, 0); // Dec 2026
        expect(isWithinTimeSpan(toUnix(2026, 10, 1, 0, 0), "lastmonth", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 10, 30, 10, 0), "lastmonth", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2026, 9, 31, 23, 59), "lastmonth", undefined, undefined, { now })).toBe(false);
        expect(isWithinTimeSpan(toUnix(2026, 11, 1, 0, 0), "lastmonth", undefined, undefined, { now })).toBe(false);

        expect(isWithinTimeSpan(toUnix(2026, 11, 31, 23, 59), "thismonth", undefined, undefined, { now })).toBe(true);
        expect(isWithinTimeSpan(toUnix(2027, 0, 1, 0, 0), "thismonth", undefined, undefined, { now })).toBe(false);
    });

    it("supports custom ranges inclusively through end-of-day and rejects invalid/empty bounds", () => {
        const inRange = toUnix(2025, 2, 10, 12, 0, 0);
        const lastDayNoon = toUnix(2025, 2, 31, 12, 0, 0);
        const outRange = toUnix(2025, 5, 10, 12, 0, 0);
        const precomputed = {
            now: new Date(2025, 2, 15),
            fromParsedDate: new Date(2025, 2, 1),
            tillParsedDate: new Date(2025, 2, 31),
        };
        expect(isWithinTimeSpan(inRange, "custom", undefined, undefined, precomputed)).toBe(true);
        expect(isWithinTimeSpan(lastDayNoon, "custom", undefined, undefined, precomputed)).toBe(true);
        expect(isWithinTimeSpan(outRange, "custom", undefined, undefined, precomputed)).toBe(false);

        expect(isWithinTimeSpan(lastDayNoon, "custom", "01-Mar-2025", "31-Mar-2025")).toBe(true);
        expect(isWithinTimeSpan(toUnix(2025, 2, 1, 0, 0), "custom", "01-Mar-2025", "31-Mar-2025")).toBe(true);
        expect(isWithinTimeSpan(toUnix(2025, 1, 28, 23, 59), "custom", "01-Mar-2025", "31-Mar-2025")).toBe(false);
        expect(isWithinTimeSpan(toUnix(2025, 3, 1, 0, 0), "custom", "01-Mar-2025", "31-Mar-2025")).toBe(false);

        expect(isWithinTimeSpan(inRange, "custom", "31-Mar-2025", "01-Mar-2025")).toBe(false);
    });

    it("returns false for custom range when bounds are invalid", () => {
        const ts = toUnix(2025, 2, 10);
        expect(isWithinTimeSpan(ts, "custom", "bad", "date")).toBe(false);
        expect(isWithinTimeSpan(ts, "custom", "31-Feb-2024", "31-Mar-2025")).toBe(false);
    });
});
