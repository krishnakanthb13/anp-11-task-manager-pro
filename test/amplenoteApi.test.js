import { jest } from "@jest/globals";
import {
    alertUser,
    getEmojiSetting,
    getProgressSection,
    getNoteTasks,
    replaceProgressSection,
    getAllNotes,
    getFilteredNotesByTags,
    createAndOpenReportNote,
} from "../lib/amplenoteApi.js";

const makeApp = (overrides = {}) => ({
    context: { noteUUID: "active-note" },
    settings: { Emoji: "stars" },
    alert: jest.fn(),
    getNoteSections: jest.fn().mockResolvedValue([{ heading: { text: "Progress" } }]),
    getNoteTasks: jest.fn().mockResolvedValue([]),
    replaceNoteContent: jest.fn().mockResolvedValue(undefined),
    filterNotes: jest.fn().mockResolvedValue([]),
    createNote: jest.fn().mockResolvedValue("new-note-uuid"),
    insertContent: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(undefined),
    ...overrides,
});

describe("amplenoteApi — Happy Path & Regression", () => {
    it("reads emoji setting and defaults when missing", () => {
        expect(getEmojiSetting(makeApp())).toBe("stars");
        expect(getEmojiSetting(makeApp({ settings: {} }))).toBe("default");
    });

    it("finds the Progress section and replaces its content", async () => {
        const app = makeApp();
        const section = await getProgressSection(app);
        expect(section.heading.text).toBe("Progress");

        await replaceProgressSection(app, "updated", section);
        expect(app.replaceNoteContent).toHaveBeenCalledWith(
            { uuid: "active-note" },
            "updated",
            { section }
        );
    });

    it("deduplicates notes returned by multiple tag queries by UUID (regression)", async () => {
        const noteCopyA = { uuid: "u1", name: "Beta", tags: ["t1", "t2"] };
        const noteCopyB = { uuid: "u1", name: "Beta", tags: ["t1", "t2"] };
        const noteC = { uuid: "u2", name: "Alpha", tags: ["t1"] };

        const app = makeApp({
            filterNotes: jest
                .fn()
                .mockResolvedValueOnce([noteCopyA, noteC])
                .mockResolvedValueOnce([noteCopyB]),
        });

        const result = await getFilteredNotesByTags(app, "t1, t2", "");
        expect(result.map((n) => n.uuid)).toEqual(["u2", "u1"]);
    });

    it("falls back to ^vault group when no tags are provided", async () => {
        const app = makeApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "v1", name: "Vault Note" }]),
        });
        const result = await getFilteredNotesByTags(app, "", "");
        expect(app.filterNotes).toHaveBeenCalledWith({ group: "^vault" });
        expect(result).toHaveLength(1);
    });

    it("creates, populates, and navigates to a report note", async () => {
        const app = makeApp();
        const uuid = await createAndOpenReportNote(app, "Report", "body");
        expect(uuid).toBe("new-note-uuid");
        expect(app.createNote).toHaveBeenCalledWith("Report", ["-reports/-task-manager"]);
        expect(app.insertContent).toHaveBeenCalledWith({ uuid: "new-note-uuid" }, "body");
        expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/new-note-uuid");
    });

    it("delegates alertUser, getAllNotes, and getNoteTasks", async () => {
        const app = makeApp();
        await alertUser(app, "hi");
        await getAllNotes(app);
        await getNoteTasks(app, "n1", { includeDone: true });
        expect(app.alert).toHaveBeenCalledWith("hi");
        expect(app.filterNotes).toHaveBeenCalledWith({});
        expect(app.getNoteTasks).toHaveBeenCalledWith({ uuid: "n1" }, { includeDone: true });
    });
});

describe("amplenoteApi — Error Handling", () => {
    it("logs and rethrows errors from getProgressSection and getAllNotes", async () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const boom = new Error("API down");
        const app = makeApp({
            getNoteSections: jest.fn().mockRejectedValue(boom),
            filterNotes: jest.fn().mockRejectedValue(boom),
        });

        await expect(getProgressSection(app)).rejects.toThrow("API down");
        await expect(getAllNotes(app)).rejects.toThrow("API down");
        expect(errSpy).toHaveBeenCalled();
        errSpy.mockRestore();
    });
});
