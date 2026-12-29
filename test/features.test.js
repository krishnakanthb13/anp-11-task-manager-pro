import { jest } from "@jest/globals";
import {
    handleNoteProgress,
    handleDownloadExtractReport,
    handleFilteredReportSummary,
    handleReportActiveTasks,
    handleReportFinishedTasks,
    handleTrendOverDates,
    handleEisenhowerMatrix,
} from "../lib/features/index.js";

const makeBaseApp = (overrides = {}) => ({
    context: { noteUUID: "note-active" },
    settings: { Emoji: "default" },
    alert: jest.fn().mockResolvedValue(undefined),
    prompt: jest.fn(),
    getNoteSections: jest.fn().mockResolvedValue([{ heading: { text: "Progress" } }]),
    getNoteTasks: jest.fn().mockResolvedValue([]),
    replaceNoteContent: jest.fn().mockResolvedValue(true),
    filterNotes: jest.fn().mockResolvedValue([]),
    createNote: jest.fn().mockResolvedValue("report-uuid"),
    insertNoteContent: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(true),
    ...overrides,
});

describe("features — handleNoteProgress", () => {
    it("auto-inserts Progress section with ---, waits, and updates when missing", async () => {
        jest.useFakeTimers();
        try {
            const getNoteSections = jest
                .fn()
                .mockResolvedValueOnce([])
                .mockResolvedValueOnce([{ heading: { text: "Progress" } }]);
            const app = makeBaseApp({ getNoteSections });
            const promise = handleNoteProgress(app, "note-active");
            await jest.advanceTimersByTimeAsync(2000);
            await promise;

            expect(app.insertNoteContent).toHaveBeenCalledWith(
                { uuid: "note-active" },
                "## Progress\n\n\n---\n"
            );
            expect(getNoteSections).toHaveBeenCalledTimes(2);
            expect(app.replaceNoteContent).toHaveBeenCalledTimes(1);
            expect(app.alert).not.toHaveBeenCalled();
        } finally {
            jest.useRealTimers();
        }
    });

    it("alerts when Progress section is still missing after auto-insert", async () => {
        jest.useFakeTimers();
        try {
            const app = makeBaseApp({ getNoteSections: jest.fn().mockResolvedValue([]) });
            const promise = handleNoteProgress(app, "note-active");
            await jest.advanceTimersByTimeAsync(2000);
            await promise;

            expect(app.insertNoteContent).toHaveBeenCalledWith(
                { uuid: "note-active" },
                "## Progress\n\n\n---\n"
            );
            expect(app.alert).toHaveBeenCalledTimes(1);
            expect(app.replaceNoteContent).not.toHaveBeenCalled();
        } finally {
            jest.useRealTimers();
        }
    });

    it("alerts and refuses to overwrite when existing Progress heading lacks --- divider", async () => {
        const app = makeBaseApp({
            getNoteContent: jest.fn().mockResolvedValue("## Progress\nImportant notes here\n"),
        });
        await handleNoteProgress(app, "note-active");
        expect(app.alert).toHaveBeenCalledTimes(1);
        expect(app.replaceNoteContent).not.toHaveBeenCalled();
    });

    it("proceeds normally when existing Progress heading has --- divider", async () => {
        const app = makeBaseApp({
            getNoteContent: jest.fn().mockResolvedValue("## Progress\n\n---\n\n## Notes\nKeep me"),
        });
        await handleNoteProgress(app, "note-active");
        expect(app.alert).not.toHaveBeenCalled();
        expect(app.replaceNoteContent).toHaveBeenCalledTimes(1);
    });

    it("renders 0% safely when a note has zero tasks and uses the explicit noteUUID", async () => {
        const app = makeBaseApp({ getNoteTasks: jest.fn().mockResolvedValue([]) });
        await handleNoteProgress(app, "note-active");
        expect(app.getNoteSections).toHaveBeenCalledWith({ uuid: "note-active" });
        const [, content] = app.replaceNoteContent.mock.calls[0];
        expect(app.replaceNoteContent.mock.calls[0][0]).toEqual({ uuid: "note-active" });
        expect(content).toContain("0%");
        expect(content).not.toContain("NaN");
        expect(content).toContain("No tasks are pending.");
    });

    it("computes completion percentage and categorized lists with mixed tasks", async () => {
        const app = makeBaseApp({
            getNoteTasks: jest.fn().mockResolvedValue([
                { content: "Done task", completedAt: 1700000000 },
                { content: "Pending task", important: true },
            ]),
        });
        await handleNoteProgress(app, "note-active");
        const [, content] = app.replaceNoteContent.mock.calls[0];
        expect(content).toContain("50%");
        expect(content).toContain("Pending Tasks: #1");
        expect(content).toContain("Completed Tasks: #1");
    });

    it("does not double-count a task with both completedAt and dismissedAt", async () => {
        const app = makeBaseApp({
            getNoteTasks: jest.fn().mockResolvedValue([
                { content: "Both", completedAt: 1700000000, dismissedAt: 1700000001 },
            ]),
        });
        await handleNoteProgress(app, "note-active");
        const [, content] = app.replaceNoteContent.mock.calls[0];
        expect(content).toContain("100%");
        expect(content).toContain("Completed Tasks: #1");
        expect(content).toContain("Dismissed Tasks: #0");
        expect(content).not.toContain("200%");
    });

    it("does not falsely alert when replacement returns false and reports unexpected API failures", async () => {
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const falseApp = makeBaseApp({ replaceNoteContent: jest.fn().mockResolvedValue(false) });
        await handleNoteProgress(falseApp, "note-active");
        expect(falseApp.alert).not.toHaveBeenCalled();
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("replaceNoteContent returned false"));

        const boom = new Error("tasks failed");
        const errorApp = makeBaseApp({ getNoteTasks: jest.fn().mockRejectedValue(boom) });
        await handleNoteProgress(errorApp, "note-active");
        expect(errorApp.alert).toHaveBeenCalledWith(expect.stringContaining("Failed to update note progress"));
        expect(errSpy).toHaveBeenCalled();
        warnSpy.mockRestore();
        errSpy.mockRestore();
    });
});

describe("features — handleDownloadExtractReport", () => {
    it("alerts and exits cleanly when user cancels prompt (regression)", async () => {
        const app = makeBaseApp({ prompt: jest.fn().mockResolvedValue(null) });
        await handleDownloadExtractReport(app);
        expect(app.alert).toHaveBeenCalledWith("Operation has been cancelled. Tata! Bye Bye! Cya!");
    });

    it("alerts when download format is not chosen or invalid", async () => {
        const app = makeBaseApp({ prompt: jest.fn().mockResolvedValue(["", "", ""]) });
        await handleDownloadExtractReport(app);
        expect(app.alert).toHaveBeenCalledWith("Note: Select any one of the Download Format.");

        const bad = makeBaseApp({ prompt: jest.fn().mockResolvedValue(["", "", "download_xml"]) });
        await handleDownloadExtractReport(bad);
        expect(bad.alert).toHaveBeenCalledWith("Unknown download format selected.");
        expect(bad.filterNotes).not.toHaveBeenCalled();
    });

    it("accepts array tag prompt values and alerts when no tasks match export", async () => {
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue([["work", "home"], ["urgent"], "download_csv"]),
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Empty", tags: ["work"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([]),
        });
        await handleDownloadExtractReport(app);
        expect(app.filterNotes).toHaveBeenCalledWith({ tag: "work" });
        expect(app.filterNotes).toHaveBeenCalledWith({ tag: "home" });
        expect(app.filterNotes).toHaveBeenCalledWith({ tag: "urgent" });
        expect(app.alert).toHaveBeenCalledWith("No tasks matched the selected filters to export.");
        warnSpy.mockRestore();
    });
});

describe("features — handleFilteredReportSummary", () => {
    it("handles cancelled main prompt and cancelled custom date prompt (regression)", async () => {
        const app1 = makeBaseApp({ prompt: jest.fn().mockResolvedValue(null) });
        await handleFilteredReportSummary(app1);
        expect(app1.alert).toHaveBeenCalledWith("Operation has been cancelled. Tata! Bye Bye! Cya!");

        const app2 = makeBaseApp({
            prompt: jest
                .fn()
                .mockResolvedValueOnce(["", "", "custom", "completed", "all", "new"])
                .mockResolvedValueOnce(null),
        });
        await handleFilteredReportSummary(app2);
        expect(app2.alert).toHaveBeenCalledWith("Operation has been cancelled. Tata! Bye Bye! Cya!");
    });

    it("validates invalid custom dates and reversed custom date ranges before querying", async () => {
        const invalidApp = makeBaseApp({
            prompt: jest
                .fn()
                .mockResolvedValueOnce(["", "", "custom", "completed", "all", "new"])
                .mockResolvedValueOnce(["31-Feb-2024", "31-Mar-2025"]),
        });
        await handleFilteredReportSummary(invalidApp);
        expect(invalidApp.alert).toHaveBeenCalledWith(expect.stringContaining("Invalid date format"));
        expect(invalidApp.filterNotes).not.toHaveBeenCalled();

        const reversedApp = makeBaseApp({
            prompt: jest
                .fn()
                .mockResolvedValueOnce(["", "", "custom", "completed", "all", "new"])
                .mockResolvedValueOnce(["31-Mar-2025", "01-Mar-2025"]),
        });
        await handleFilteredReportSummary(reversedApp);
        expect(reversedApp.alert).toHaveBeenCalledWith("The From Date must be on or before the Till Date.");
        expect(reversedApp.filterNotes).not.toHaveBeenCalled();
    });

    it("alerts when no tasks match the selected filters", async () => {
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue(["", "", "all", "completed", "all", "new"]),
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Tasks", tags: [] }]),
            getNoteTasks: jest.fn().mockResolvedValue([]),
        });
        await handleFilteredReportSummary(app);
        expect(app.alert).toHaveBeenCalledWith("No tasks matched the selected filters.");
        expect(app.createNote).not.toHaveBeenCalled();
    });

    it("alerts when output format is missing before scanning notes", async () => {
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue(["", "", "all", "completed", "all", ""]),
        });
        await handleFilteredReportSummary(app);
        expect(app.alert).toHaveBeenCalledWith("Note: Select any one of the Download/Output Formats.");
        expect(app.filterNotes).not.toHaveBeenCalled();
    });

    it("excludes double-dated tasks from the dismissed filter (exclusive status)", async () => {
        const nowSec = Math.floor(Date.now() / 1000);
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue(["", "", "all", "dismissed", "all", "new"]),
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Tasks", tags: [] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { content: "Completed wins", completedAt: nowSec, dismissedAt: nowSec + 1 },
            ]),
        });
        await handleFilteredReportSummary(app);
        expect(app.alert).toHaveBeenCalledWith("No tasks matched the selected filters.");
        expect(app.createNote).not.toHaveBeenCalled();
    });

    it("creates a report note when output format is 'new' and sanitizes content", async () => {
        const nowSec = Math.floor(Date.now() / 1000);
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue(["", "", "all", "completed", "all", "new"]),
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Tasks", tags: ["work"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { content: "Shipped\nline two", completedAt: nowSec, important: true, urgent: false },
            ]),
        });
        await handleFilteredReportSummary(app);
        expect(app.createNote).toHaveBeenCalledTimes(1);
        const body = app.insertNoteContent.mock.calls[0][1];
        expect(body).toContain("Shipped line two");
        expect(body).not.toContain("Shipped\nline two");
    });
});

describe("features — overall report handlers", () => {
    it("handleReportActiveTasks escapes '|' and brackets in note titles", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Plan | [Q4]", tags: ["a|b"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([{ content: "Todo", score: 2 }]),
        });
        await handleReportActiveTasks(app);
        const body = app.insertNoteContent.mock.calls[0][1];
        expect(body).toContain("a\\|b");
        expect(body).toContain("[Plan \\| Q4](https://www.amplenote.com/notes/n1)");
    });

    it("handleReportFinishedTasks includes notes with zero pending and done tasks at 100%", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Closed", tags: ["done"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([{ content: "Done", completedAt: 1700000000, score: 3 }]),
        });
        await handleReportFinishedTasks(app);
        const body = app.insertNoteContent.mock.calls[0][1];
        expect(body).toContain("100% ‼");
        expect(body).toContain("Closed");
    });

    it("handleTrendOverDates handles null/undefined scores and counts double-dated tasks once", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Notes", tags: [] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { completedAt: 1700000000, score: null },
                { completedAt: 1700000000, score: 2.5 },
                { completedAt: 1700000000, dismissedAt: 1700000001, score: 1 },
            ]),
        });
        await handleTrendOverDates(app);
        const body = app.insertNoteContent.mock.calls[0][1];
        expect(body).not.toContain("NaN");
        expect(body).toContain("|3|3.50|Completed| |");
        expect(body).not.toContain("Dismissed|");
    });

    it("handleTrendOverDates alerts when no completed or dismissed tasks exist", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Open", tags: [] }]),
            getNoteTasks: jest.fn().mockResolvedValue([{ content: "Pending" }]),
        });
        await handleTrendOverDates(app);
        expect(app.alert).toHaveBeenCalledWith("No completed or dismissed tasks found for the trend report.");
        expect(app.createNote).not.toHaveBeenCalled();
    });

    it("handleEisenhowerMatrix classifies only pending tasks and sums pending scores", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Matrix", tags: ["focus"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { important: true, urgent: true, score: 4 },
                { important: true, urgent: false, score: 2 },
                { important: true, urgent: true, score: 100, completedAt: 1700000000 },
            ]),
        });
        await handleEisenhowerMatrix(app);
        const body = app.insertNoteContent.mock.calls[0][1];
        expect(body).toContain("| focus | [Matrix](https://www.amplenote.com/notes/n1) | 1 | 1 |  -  |  -  | 6 | |");
    });

    it("report handlers alert and log instead of throwing on API failures", async () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const boom = new Error("API down");
        const app = makeBaseApp({ filterNotes: jest.fn().mockRejectedValue(boom) });

        await handleReportActiveTasks(app);
        expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("Failed to generate active tasks report"));

        const app2 = makeBaseApp({ filterNotes: jest.fn().mockRejectedValue(boom) });
        await handleEisenhowerMatrix(app2);
        expect(app2.alert).toHaveBeenCalledWith(expect.stringContaining("Failed to generate Eisenhower Matrix report"));

        expect(errSpy).toHaveBeenCalled();
        errSpy.mockRestore();
    });
});
