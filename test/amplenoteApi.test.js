import { jest } from "@jest/globals";
import {
    alertUser,
    getEmojiSetting,
    getProgressSection,
    getNoteTasks,
    replaceProgressSection,
    getAllNotes,
    getFilteredNotesByTags,
    normalizeTagValues,
    createAndOpenReportNote,
    setPluginStatus,
    getPluginUuid,
    navigateToNote,
    openTaskViewerEmbed,
    buildTagIndex,
    collectTasksFromNotes,
    fetchNotesWithTasksForTags,
    fetchTasksForNote,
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
    insertNoteContent: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(undefined),
    ...overrides,
});

describe("amplenoteApi — Happy Path & Regression", () => {
    it("reads emoji setting and defaults when missing or settings are absent", () => {
        expect(getEmojiSetting(makeApp())).toBe("stars");
        expect(getEmojiSetting(makeApp({ settings: {} }))).toBe("default");
        expect(getEmojiSetting(makeApp({ settings: undefined }))).toBe("default");
        expect(getEmojiSetting({})).toBe("default");
    });

    it("finds the Progress section and replaces its content (explicit noteUUID or context)", async () => {
        const app = makeApp();
        const section = await getProgressSection(app);
        expect(section.heading.text).toBe("Progress");
        expect(app.getNoteSections).toHaveBeenCalledWith({ uuid: "active-note" });

        await replaceProgressSection(app, "updated", section);
        expect(app.replaceNoteContent).toHaveBeenCalledWith(
            { uuid: "active-note" },
            "updated",
            { section }
        );

        await getProgressSection(app, "other-note");
        expect(app.getNoteSections).toHaveBeenLastCalledWith({ uuid: "other-note" });
        await replaceProgressSection(app, "updated-2", section, "other-note");
        expect(app.replaceNoteContent).toHaveBeenLastCalledWith(
            { uuid: "other-note" },
            "updated-2",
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

    it("normalizes string or array tag prompt values into unique trimmed tags", () => {
        expect(normalizeTagValues(null)).toEqual([]);
        expect(normalizeTagValues(["work", "work", " home "])).toEqual(["work", "home"]);
        expect(normalizeTagValues("a, b ,, a")).toEqual(["a", "b"]);
        expect(normalizeTagValues("work,alpha")).toEqual(["work", "alpha"]);
    });

    it("supports array tag values from type:tags prompts without crashing (regression)", async () => {
        const app = makeApp({
            filterNotes: jest.fn().mockResolvedValue([{ uuid: "n1", name: "Note", tags: ["work"] }]),
        });
        await expect(getFilteredNotesByTags(app, ["work", "home"], ["urgent"])).resolves.toHaveLength(1);
        expect(app.filterNotes).toHaveBeenCalledWith({ tag: "work" });
    });

    it("intersects AND tags per-tag and intersects OR with AND (regression)", async () => {
        const notesByTag = {
            a: [{ uuid: "n1", name: "One", tags: ["a"] }, { uuid: "n2", name: "Two", tags: ["a", "b", "c"] }],
            b: [{ uuid: "n2", name: "Two", tags: ["a", "b", "c"] }, { uuid: "n3", name: "Three", tags: ["b"] }],
            c: [{ uuid: "n1", name: "One", tags: ["a"] }, { uuid: "n2", name: "Two", tags: ["a", "b", "c"] }],
        };
        const calls = [];
        const app = makeApp({
            filterNotes: jest.fn(async (params) => {
                calls.push(params);
                return notesByTag[params.tag] || [];
            }),
        });

        const andOnly = await getFilteredNotesByTags(app, [], ["b", "c"]);
        expect(calls).toEqual([{ tag: "b" }, { tag: "c" }]);
        expect(andOnly.map((n) => n.uuid)).toEqual(["n2"]);

        calls.length = 0;
        const combined = await getFilteredNotesByTags(app, "a", ["b", "c"]);
        expect(calls).toEqual([{ tag: "a" }, { tag: "b" }, { tag: "c" }]);
        expect(combined.map((n) => n.uuid)).toEqual(["n2"]);
    });

    it("falls back to all non-vault notes when no tags are provided and excludes vault notes", async () => {
        const app = makeApp({
            filterNotes: jest.fn().mockResolvedValue([
                { uuid: "v1", name: "Vault Note", vault: true, tags: ["secret"] },
                { uuid: "n1", name: "Normal Note", tags: ["work"] },
            ]),
        });
        const result = await getFilteredNotesByTags(app, "", "");
        expect(app.filterNotes).toHaveBeenCalledWith({});
        expect(result.map((n) => n.uuid)).toEqual(["n1"]);

        const all = await getAllNotes(app);
        expect(all.map((n) => n.uuid)).toEqual(["n1"]);
    });

    it("creates, populates, and navigates to a report note using insertNoteContent", async () => {
        const app = makeApp();
        const uuid = await createAndOpenReportNote(app, "Report", "body");
        expect(uuid).toBe("new-note-uuid");
        expect(app.createNote).toHaveBeenCalledWith("Report", ["-reports/-task-manager"]);
        expect(app.insertNoteContent).toHaveBeenCalledWith({ uuid: "new-note-uuid" }, "body");
        expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/new-note-uuid");
    });

    it("truncates report note content above Amplenote's 100k character limit", async () => {
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        const app = makeApp();
        const huge = "x".repeat(150000);
        await createAndOpenReportNote(app, "Huge Report", huge);
        const [, inserted] = app.insertNoteContent.mock.calls[0];
        expect(inserted.length).toBeLessThanOrEqual(100000);
        expect(inserted).toContain("Report truncated");
        expect(warnSpy).toHaveBeenCalled();
        warnSpy.mockRestore();
    });

    it("delegates alertUser, getAllNotes, and getNoteTasks", async () => {
        const app = makeApp();
        await alertUser(app, "hi");
        await getAllNotes(app);
        await getNoteTasks(app, "n1", { includeDone: true });
        expect(app.alert).toHaveBeenCalledWith("hi");
        expect(app.filterNotes).toHaveBeenCalledWith({});
        expect(app.getNoteTasks).toHaveBeenCalledWith({ uuid: "n1" }, { includeDone: true });
        await expect(alertUser({}, "noop")).resolves.toBeNull();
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

describe("amplenoteApi — Task Explorer Viewer Helpers", () => {
    it("safely updates status and reads pluginUUID when supported", () => {
        const setStatus = jest.fn();
        const app = makeApp({ context: { pluginUUID: "plg-1", setStatus } });
        setPluginStatus(app, "Loading…");
        expect(setStatus).toHaveBeenCalledWith("Loading…");
        expect(getPluginUuid(app)).toBe("plg-1");

        expect(() => setPluginStatus({}, "noop")).not.toThrow();
        expect(getPluginUuid({})).toBe("");
    });

    it("navigates to note URL, reports success, and ignores empty UUIDs", async () => {
        const app = makeApp({ navigate: jest.fn().mockResolvedValue(true) });
        await expect(navigateToNote(app, "")).resolves.toBe(false);
        expect(app.navigate).not.toHaveBeenCalled();
        await expect(navigateToNote(app, "note-xyz")).resolves.toBe(true);
        expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/note-xyz");

        const blockedApp = makeApp({ navigate: jest.fn().mockResolvedValue(false) });
        await expect(navigateToNote(blockedApp, "note-xyz")).resolves.toBe(false);
    });

    it("opens fullscreen embed and throws when app.openEmbed is unavailable", async () => {
        const app = makeApp({
            context: { pluginUUID: "plg-9" },
            openEmbed: jest.fn().mockResolvedValue(undefined),
        });
        await openTaskViewerEmbed(app, { refresh: false });
        expect(app.openEmbed).toHaveBeenCalledWith({ view: "fullscreen", refresh: false });
        expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plg-9");

        await expect(openTaskViewerEmbed(makeApp({ openEmbed: undefined }))).rejects.toThrow(
            "app.openEmbed"
        );
    });

    it("buildTagIndex returns metadata-only counts for non-vault notes and refreshedAt timestamp", async () => {
        const app = makeApp({
            filterNotes: jest.fn().mockResolvedValue([
                { uuid: "1", name: "A", tags: ["work", "dev"] },
                { uuid: "2", name: "B", tags: [] },
                { uuid: "3", name: "Vault", tags: ["secret"], vault: true },
            ]),
        });
        const idx = await buildTagIndex(app);
        expect(idx.totalNotes).toBe(2);
        expect(idx.untaggedCount).toBe(1);
        expect(idx.tags).toEqual([
            { tag: "dev", count: 1 },
            { tag: "work", count: 1 },
        ]);
        expect(typeof idx.refreshedAt).toBe("string");
    });

    it("collectTasksFromNotes batches results and reports partial failures", async () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const app = makeApp({
            getNoteTasks: jest.fn(async ({ uuid }) => {
                if (uuid === "u2") throw new Error("Task fetch failed");
                return [{ uuid: "t1", content: "Do it" }];
            }),
        });
        const result = await collectTasksFromNotes(
            app,
            [{ uuid: "u1" }, { uuid: "u2" }],
            { includeDone: true },
            10
        );
        expect(result.items).toHaveLength(1);
        expect(result.items[0].note.uuid).toBe("u1");
        expect(result.failedCount).toBe(1);
        errSpy.mockRestore();
    });

    it("fetchNotesWithTasksForTags supports untagged, AND mode, array tags, and partial task failures", async () => {
        const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const app = makeApp({
            filterNotes: jest.fn().mockResolvedValue([
                { uuid: "u1", name: "Good", tags: [] },
                { uuid: "u2", name: "Boom", tags: [] },
                { uuid: "u3", name: "Tagged", tags: ["work"] },
            ]),
            getNoteTasks: jest.fn(async ({ uuid }) => {
                if (uuid === "u2") throw new Error("Task fetch failed");
                return [{ uuid: "t1", content: "Do it", score: 2 }];
            }),
        });

        const untaggedRes = await fetchNotesWithTasksForTags(app, { includeUntagged: true });
        expect(untaggedRes.scannedCount).toBe(2);
        expect(untaggedRes.failedCount).toBe(1);
        expect(untaggedRes.notes).toHaveLength(1);
        expect(untaggedRes.notes[0].name).toBe("Good");

        app.filterNotes.mockClear();
        await fetchNotesWithTasksForTags(app, { tags: ["a", "b"], mode: "and" });
        expect(app.filterNotes.mock.calls.map((call) => call[0])).toEqual([
            { tag: "a" },
            { tag: "b" },
        ]);

        app.filterNotes.mockClear();
        await fetchNotesWithTasksForTags(app, { tags: "a", mode: "or" });
        expect(app.filterNotes).toHaveBeenCalledWith({ tag: "a" });
        errSpy.mockRestore();
    });

    it("fetchTasksForNote normalizes tasks and returns [] for empty UUID", async () => {
        const app = makeApp({
            getNoteTasks: jest.fn().mockResolvedValue([
                { uuid: "t1", content: "Task", completedAt: 1700000000, score: 3 },
            ]),
        });
        expect(await fetchTasksForNote(app, "")).toEqual([]);
        const tasks = await fetchTasksForNote(app, "n1");
        expect(tasks).toHaveLength(1);
        expect(tasks[0].status).toBe("completed");
    });
});
