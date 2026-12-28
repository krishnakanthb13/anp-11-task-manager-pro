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

    it("neutralizes spreadsheet formula injection characters in CSV cells", () => {
        const csv = toCSV([
            {
                eq: "=SUM(A1:A2)",
                plus: "+123",
                minus: "-456",
                at: "@cmd",
                safe: "hello",
            },
        ]);
        const [, row] = csv.split("\n");
        expect(row).toBe('"\'=SUM(A1:A2)","\'+123","\'-456","\'@cmd","hello"');
    });

    it("escapes Markdown pipe delimiters and collapses newlines", () => {
        expect(escapeMarkdownCell("a | b\nc")).toBe("a \\| b c");
        expect(escapeMarkdownCell(null)).toBe("");
    });

    it("returns empty string for empty or invalid toCSV inputs", () => {
        expect(toCSV([])).toBe("");
        expect(toCSV(null)).toBe("");
    });

    it("skips download safely when results array is empty", () => {
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        downloadResults([], "download_md");
        expect(warnSpy).toHaveBeenCalledWith("No tasks available to export.");
        expect(global.URL.createObjectURL).not.toHaveBeenCalled();
    });

    it("triggers file download for md, csv, txt, and json formats", () => {
        const clickSpy = jest.fn();
        const originalDocument = global.document;
        global.document = {
            createElement: jest.fn(() => ({ click: clickSpy, href: "", download: "" })),
        };
        const rows = [{ title: "A | B", score: 1 }];

        try {
            for (const fmt of ["download_md", "download_csv", "download_txt", "download_json"]) {
                downloadResults(rows, fmt);
            }
        } finally {
            global.document = originalDocument;
        }

        expect(clickSpy).toHaveBeenCalledTimes(4);
        expect(global.URL.createObjectURL).toHaveBeenCalledTimes(4);
        expect(global.URL.revokeObjectURL).toHaveBeenCalledTimes(4);
    });

    it("logs error on unknown export format without crashing", () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        downloadResults([{ a: 1 }], "download_xml");
        expect(errSpy).toHaveBeenCalledWith("Unknown format selected:", "download_xml");
    });
});
