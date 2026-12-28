import {
    formatUnixTimestamp,
    formatTimestamp,
    formatDate,
    parseCustomDate,
    isWithinTimeSpan,
    formatTrendDate,
    getReportTimestamp,
} from "../lib/utils/dateUtils.js";

describe("dateUtils — Happy Path", () => {
    it("formats a UNIX timestamp as ISO-like YYYY-MM-DD HH:MM:SS", () => {
        expect(formatUnixTimestamp(0)).toBe("1970-01-01 00:00:00");
    });

    it("formats a UNIX timestamp into MM/DD/YYYY at HH:MM:SS", () => {
        const ts = Math.floor(new Date(2025, 0, 15, 9, 5, 3).getTime() / 1000);
        expect(formatTimestamp(ts)).toBe("01/15/2025 at 09:05:03");
    });

    it("formats a Date object as dd-MMM-yyyy", () => {
        expect(formatDate(new Date(2024, 10, 21))).toBe("21-Nov-2024");
    });

    it("parses a dd-MMM-yyyy string into a valid Date", () => {
        const parsed = parseCustomDate("21-Nov-2024");
        expect(parsed).toBeInstanceOf(Date);
        expect(parsed.getFullYear()).toBe(2024);
        expect(parsed.getMonth()).toBe(10);
        expect(parsed.getDate()).toBe(21);
    });

    it("returns YYMMDD and HHMMSS from getReportTimestamp", () => {
        const sample = new Date("2026-03-04T05:06:07.000Z");
        const { YYMMDD, HHMMSS } = getReportTimestamp(sample);
        expect(YYMMDD).toBe("260304");
        expect(HHMMSS).toMatch(/^\d{6}$/);
    });

    it("formats a trend date without dots", () => {
        const ts = Math.floor(new Date(2025, 5, 9, 12, 0, 0).getTime() / 1000);
        expect(formatTrendDate(ts)).toMatch(/09 Jun 2025/);
    });
});

describe("dateUtils — Edge Cases & Error Handling", () => {
    it("returns 'Not Set!' when formatTimestamp receives falsy values", () => {
        expect(formatTimestamp(null)).toBe("Not Set!");
        expect(formatTimestamp(undefined)).toBe("Not Set!");
        expect(formatTimestamp(0)).toBe("Not Set!");
    });

    it("returns null for invalid parseCustomDate inputs", () => {
        expect(parseCustomDate(null)).toBeNull();
        expect(parseCustomDate("2024-11-21")).toBeNull();
        expect(parseCustomDate("21-NotAMonth-2024")).toBeNull();
        expect(parseCustomDate("bad")).toBeNull();
    });

    it("returns false in isWithinTimeSpan when taskDate is missing or unknown span", () => {
        expect(isWithinTimeSpan(null, "today")).toBe(false);
        expect(isWithinTimeSpan(1700000000, "unknown_span")).toBe(false);
    });

    it("returns true for timeSpan 'all' when taskDate is present", () => {
        expect(isWithinTimeSpan(1700000000, "all")).toBe(true);
    });

    it("supports custom ranges using precomputed date bounds", () => {
        const inRange = Math.floor(new Date(2025, 2, 10, 12, 0, 0).getTime() / 1000);
        const outRange = Math.floor(new Date(2025, 5, 10, 12, 0, 0).getTime() / 1000);
        const precomputed = {
            now: new Date(2025, 2, 15),
            fromParsedDate: new Date(2025, 2, 1),
            tillParsedDate: new Date(2025, 2, 31),
        };
        expect(isWithinTimeSpan(inRange, "custom", undefined, undefined, precomputed)).toBe(true);
        expect(isWithinTimeSpan(outRange, "custom", undefined, undefined, precomputed)).toBe(false);
    });

    it("returns false for custom range when bounds are invalid", () => {
        const ts = Math.floor(new Date(2025, 2, 10).getTime() / 1000);
        expect(isWithinTimeSpan(ts, "custom", "bad", "date")).toBe(false);
    });
});
