import { jest } from "@jest/globals";
import { toCSV, escapeMarkdownCell, downloadResults } from "../lib/utils/exportUtils.js";

describe("exportUtils — Happy Path & Regression", () => {
    beforeEach(() => {
        global.URL.createObjectURL = jest.fn(() => "blob:mock-url");
        global.URL.revokeObjectURL = jest.fn();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("converts objects to properly quoted CSV", () => {
        const csv = toCSV([{ name: 'Task "A"', score: 5 }]);
        expect(csv).toBe('"name","score"\n"Task ""A""","5"');
    });

    it("neutralizes formula characters in string cells but keeps numeric values numeric", () => {
        const csv = toCSV([
            {
                eq: "=SUM(A1:A2)",
                plus: "+123",
                minus: "-456",
                num: -456,
                at: "@cmd",
                safe: "hello",
            },
        ]);
        const [, row] = csv.split("\n");
        expect(row).toBe('"\'=SUM(A1:A2)","\'+123","\'-456","-456","\'@cmd","hello"');
    });

    it("writes empty cells for null/undefined and aligns rows by header keys", () => {
        const csv = toCSV([
            { a: 1, b: null, c: "first" },
            { c: "second", a: 3, b: undefined },
        ]);
        expect(csv).toBe('"a","b","c"\n"1","","first"\n"3","","second"');
    });

    it("supports an optional UTF-8 BOM for Excel-friendly CSV", () => {
        expect(toCSV([{ a: 1 }], { bom: true })).toBe('\uFEFF"a"\n"1"');
        expect(toCSV([{ a: 1 }])).not.toMatch(/^\uFEFF/);
    });

    it("escapes Markdown pipe delimiters and collapses newlines including lone CR", () => {
        expect(escapeMarkdownCell("a | b\nc")).toBe("a \\| b c");
        expect(escapeMarkdownCell("a\rb")).toBe("a b");
        expect(escapeMarkdownCell(null)).toBe("");
    });

    it("returns empty string for empty or invalid toCSV inputs", () => {
        expect(toCSV([])).toBe("");
        expect(toCSV(null)).toBe("");
    });

    it("skips download safely when results array is empty", () => {
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        expect(downloadResults([], "download_md")).toBe(false);
        expect(warnSpy).toHaveBeenCalledWith("No tasks available to export.");
        expect(global.URL.createObjectURL).not.toHaveBeenCalled();
    });

    it("triggers timestamped file downloads for md, csv, txt, and json formats and revokes URLs", async () => {
        const clickSpy = jest.fn();
        const links = [];
        const originalDocument = global.document;
        global.document = {
            createElement: jest.fn(() => {
                const link = { click: clickSpy, href: "", download: "", rel: "" };
                links.push(link);
                return link;
            }),
        };
        const rows = [{ title: "A | B", score: 1 }];

        try {
            expect(downloadResults(rows, "download_md")).toBe(true);
            expect(downloadResults(rows, "download_csv")).toBe(true);
            expect(downloadResults(rows, "download_txt")).toBe(true);
            expect(downloadResults(rows, "download_json")).toBe(true);
        } finally {
            global.document = originalDocument;
        }

        expect(clickSpy).toHaveBeenCalledTimes(4);
        expect(global.URL.createObjectURL).toHaveBeenCalledTimes(4);
        expect(links.map((link) => link.download)).toEqual([
            expect.stringMatching(/Task Manager Pro - Export_\d{6}_\d{6}\.md$/),
            expect.stringMatching(/Task Manager Pro - Export_\d{6}_\d{6}\.csv$/),
            expect.stringMatching(/Task Manager Pro - Export_\d{6}_\d{6}\.txt$/),
            expect.stringMatching(/Task Manager Pro - Export_\d{6}_\d{6}\.json$/),
        ]);
        expect(links.map((link) => link.rel)).toEqual(["noopener", "noopener", "noopener", "noopener"]);

        await new Promise((resolve) => setTimeout(resolve, 10));
        expect(global.URL.revokeObjectURL).toHaveBeenCalledTimes(4);
    });

    it("logs error on unknown export format without crashing and returns false", () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(downloadResults([{ a: 1 }], "download_xml")).toBe(false);
        expect(errSpy).toHaveBeenCalledWith("Unknown format selected:", "download_xml");
    });
});
