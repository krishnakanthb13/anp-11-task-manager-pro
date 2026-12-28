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
    alert: jest.fn(),
    prompt: jest.fn(),
    getNoteSections: jest.fn().mockResolvedValue([{ heading: { text: "Progress" } }]),
    getNoteTasks: jest.fn().mockResolvedValue([]),
    replaceNoteContent: jest.fn().mockResolvedValue(undefined),
    filterNotes: jest.fn().mockResolvedValue([]),
    createNote: jest.fn().mockResolvedValue("report-uuid"),
    insertContent: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(undefined),
    ...overrides,
});

describe("features — handleNoteProgress", () => {
    it("alerts when Progress section is missing", async () => {
        const app = makeBaseApp({ getNoteSections: jest.fn().mockResolvedValue([]) });
        await handleNoteProgress(app, "note-active");
        expect(app.alert).toHaveBeenCalledTimes(1);
        expect(app.replaceNoteContent).not.toHaveBeenCalled();
    });

    it("renders 0% safely when a note has zero tasks (regression)", async () => {
        const app = makeBaseApp({ getNoteTasks: jest.fn().mockResolvedValue([]) });
        await handleNoteProgress(app, "note-active");
        const [, content] = app.replaceNoteContent.mock.calls[0];
        expect(content).toContain("0%");
        expect(content).not.toContain("NaN");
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
});

describe("features — handleDownloadExtractReport", () => {
    it("alerts and exits cleanly when user cancels prompt (regression)", async () => {
        const app = makeBaseApp({ prompt: jest.fn().mockResolvedValue(null) });
        await handleDownloadExtractReport(app);
        expect(app.alert).toHaveBeenCalledWith("Operation has been cancelled. Tata! Bye Bye! Cya!");
    });

    it("alerts when download format is not chosen", async () => {
        const app = makeBaseApp({ prompt: jest.fn().mockResolvedValue(["", "", ""]) });
        await handleDownloadExtractReport(app);
        expect(app.alert).toHaveBeenCalledWith("Note: Select any one of the Download Format.");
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

    it("creates a report note when output format is 'new'", async () => {
        const nowSec = Math.floor(Date.now() / 1000);
        const app = makeBaseApp({
            prompt: jest.fn().mockResolvedValue(["", "", "all", "completed", "all", "new"]),
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Tasks", tags: ["work"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { content: "Shipped", completedAt: nowSec, important: true, urgent: false },
            ]),
        });
        await handleFilteredReportSummary(app);
        expect(app.createNote).toHaveBeenCalledTimes(1);
        expect(app.insertContent.mock.calls[0][1]).toContain("Shipped");
    });
});

describe("features — overall report handlers", () => {
    it("handleReportActiveTasks escapes '|' and brackets in note titles", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Plan | [Q4]", tags: ["a|b"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([{ content: "Todo", score: 2 }]),
        });
        await handleReportActiveTasks(app);
        const body = app.insertContent.mock.calls[0][1];
        expect(body).toContain("a\\|b");
        expect(body).toContain("[Plan \\| Q4](https://www.amplenote.com/notes/n1)");
    });

    it("handleReportFinishedTasks includes notes with zero pending and done tasks", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Closed", tags: ["done"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([{ content: "Done", completedAt: 1700000000, score: 3 }]),
        });
        await handleReportFinishedTasks(app);
        const body = app.insertContent.mock.calls[0][1];
        expect(body).toContain("100% ‼");
        expect(body).toContain("Closed");
    });

    it("handleTrendOverDates handles null/undefined task scores without NaN (regression)", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Notes", tags: [] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { completedAt: 1700000000, score: null },
                { completedAt: 1700000000, score: 2.5 },
            ]),
        });
        await handleTrendOverDates(app);
        const body = app.insertContent.mock.calls[0][1];
        expect(body).not.toContain("NaN");
        expect(body).toContain("|2|2.50|Completed| |");
    });

    it("handleEisenhowerMatrix classifies quadrants across pending tasks", async () => {
        const app = makeBaseApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Matrix", tags: ["focus"] }]),
            getNoteTasks: jest.fn().mockResolvedValue([
                { important: true, urgent: true, score: 4 },
                { important: true, urgent: false, score: 2 },
            ]),
        });
        await handleEisenhowerMatrix(app);
        const body = app.insertContent.mock.calls[0][1];
        expect(body).toContain("| focus | [Matrix](https://www.amplenote.com/notes/n1) | 1 | 1 |  -  |  -  | 6 | |");
    });
});
