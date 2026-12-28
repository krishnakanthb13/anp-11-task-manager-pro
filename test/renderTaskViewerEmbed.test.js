import { jest } from "@jest/globals";
import { handleOpenTaskViewer } from "../lib/features/viewerTaskManager.js";
import {
    handleRenderTaskViewerEmbed,
    handleTaskViewerEmbedCall,
} from "../lib/features/renderTaskViewerEmbed.js";
import { buildTaskViewerHtml } from "../lib/htmlBuilder.js";
import { DEFAULT_VIEWER_PREFS, VIEWER_THEMES } from "../lib/constants/viewerConfig.js";
import { buildTagTree } from "../lib/utils/viewerUtils.js";

function createMockApp(overrides = {}) {
    return {
        context: { pluginUUID: "plugin-123", setStatus: jest.fn(), setEmbedHTML: jest.fn() },
        openEmbed: jest.fn().mockResolvedValue(undefined),
        navigate: jest.fn().mockResolvedValue(undefined),
        alert: jest.fn().mockResolvedValue(undefined),
        filterNotes: jest.fn().mockResolvedValue([]),
        getNoteTasks: jest.fn().mockResolvedValue([]),
        ...overrides,
    };
}

describe("Task Explorer Embed & HTML Builder", () => {
    describe("handleOpenTaskViewer", () => {
        test("opens fullscreen embed and navigates to plugin URL", async () => {
            const app = createMockApp();
            await handleOpenTaskViewer(app);
            expect(app.openEmbed).toHaveBeenCalledWith({ view: "fullscreen" });
            expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plugin-123");
            expect(app.context.setStatus).toHaveBeenLastCalledWith("");
        });

        test("alerts user when openEmbed is unavailable", async () => {
            const app = createMockApp({ openEmbed: undefined });
            const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
            await handleOpenTaskViewer(app);
            expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("openEmbed"));
            errSpy.mockRestore();
        });
    });

    describe("handleRenderTaskViewerEmbed", () => {
        test("returns zero-CDN HTML shell immediately without scanning when refresh is false", async () => {
            const app = createMockApp();
            const html = await handleRenderTaskViewerEmbed(app, {});
            expect(html).toContain("<!DOCTYPE html>");
            expect(html).toContain("ANP_TaskMgr_TagCache_v1");
            expect(html).not.toMatch(/https?:\/\/.*(cdn|unpkg|jsdelivr)/i);
            expect(app.filterNotes).not.toHaveBeenCalled();
        });

        test("pre-scans tag index when refresh is true and renders an early loading shell", async () => {
            const app = createMockApp({
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "n1", name: "Note 1", tags: ["work"] },
                ]),
            });
            const html = await handleRenderTaskViewerEmbed(app, { refresh: true });
            expect(app.filterNotes).toHaveBeenCalledTimes(1);
            expect(app.context.setEmbedHTML).toHaveBeenCalledWith(expect.stringContaining("Refreshing"));
            expect(html).toContain('"work"');
        });
    });

    describe("handleTaskViewerEmbedCall", () => {
        test("refreshTags returns metadata-only tag index", async () => {
            const app = createMockApp({
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "n1", name: "A", tags: ["work/dev"] },
                    { uuid: "n2", name: "B", tags: [] },
                ]),
            });
            const res = await handleTaskViewerEmbedCall(app, "refreshTags");
            expect(res.totalNotes).toBe(2);
            expect(res.untaggedCount).toBe(1);
            expect(res.tags).toEqual([{ tag: "work/dev", count: 1 }]);
            expect(typeof res.refreshedAt).toBe("string");
        });

        test("loadNotesForTags filters down to notes with >= 1 task", async () => {
            const app = createMockApp({
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "n1", name: "With Tasks", tags: ["work"] },
                    { uuid: "n2", name: "No Tasks", tags: ["work"] },
                ]),
                getNoteTasks: jest.fn(async ({ uuid }) =>
                    uuid === "n1" ? [{ uuid: "t1", content: "Ship it", score: 3 }] : []
                ),
            });
            const res = await handleTaskViewerEmbedCall(app, "loadNotesForTags", {
                tags: ["work"],
                mode: "free",
            });
            expect(res.scannedCount).toBe(2);
            expect(res.notes).toHaveLength(1);
            expect(res.notes[0].name).toBe("With Tasks");
            expect(res.notes[0].pending).toBe(1);
        });

        test("loadNoteTasks returns normalized tasks for the selected note", async () => {
            const app = createMockApp({
                getNoteTasks: jest.fn().mockResolvedValue([
                    { uuid: "t1", content: "Review PR", important: true, urgent: true, score: 4 },
                ]),
            });
            const res = await handleTaskViewerEmbedCall(app, "loadNoteTasks", { noteUUID: "n1" });
            expect(res.noteUUID).toBe("n1");
            expect(res.tasks[0].eisenhower).toBe("imp_urg");
            expect(res.tasks[0].status).toBe("pending");
        });

        test("openNote navigates to the target note URL and validates empty UUIDs", async () => {
            const app = createMockApp();
            const res = await handleTaskViewerEmbedCall(app, "openNote", { noteUUID: "abc-123" });
            expect(res).toEqual({ ok: true });
            expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/abc-123");

            app.navigate.mockClear();
            const empty = await handleTaskViewerEmbedCall(app, "openNote", { noteUUID: "" });
            expect(empty).toEqual({ ok: false });
            expect(app.navigate).not.toHaveBeenCalled();
        });

        test("throws on unknown action", async () => {
            const app = createMockApp();
            await expect(handleTaskViewerEmbedCall(app, "nope")).rejects.toThrow("Unknown Task Explorer action");
        });
    });

    describe("buildTaskViewerHtml", () => {
        test("escapes untrusted title safely", () => {
            const html = buildTaskViewerHtml({ title: "<script>alert(1)</script>" });
            expect(html).not.toContain("<script>alert(1)</script>");
            expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
        });

        test("includes all 8 curated themes", () => {
            const html = buildTaskViewerHtml();
            ["light", "sepia", "matcha", "nord-light", "midnight", "nord", "dracula", "emerald"].forEach((t) => {
                expect(html).toContain(`data-theme="${t}"`);
            });
        });

        test("includes Kanban-style rich content renderer, per-card info toggle, and lightbox", () => {
            const html = buildTaskViewerHtml();
            expect(html).toContain("renderRichTaskContent");
            expect(html).toContain("isSafeHttpUrl");
            expect(html).toContain("lightboxModal");
            expect(html).toContain("task-info-btn");
            expect(html).toContain("buildTaskDetailsSection");
        });

        test("includes privacy, accessibility, refresh-close, and state-hardening hooks", () => {
            const html = buildTaskViewerHtml();
            expect(html).toContain('referrerpolicy="no-referrer"');
            expect(html).toContain('img.referrerPolicy = "no-referrer"');
            expect(html).toContain('aria-live="polite"');
            expect(html).not.toContain('<button id="btnStatusClose" class="btn btn-primary" disabled');
            expect(html).toContain("sanitizePrefs");
            expect(html).toContain("sanitizeTagIndex");
            expect(html).toContain("cacheSessionNotes");
            expect(html).toContain("syncSidebarForViewport");
            expect(html).toContain("syncNoteTasks");
            expect(html).toContain("getOpenModal");
        });

        test("sanitizes persisted preferences and tag cache data", () => {
            const html = buildTaskViewerHtml();
            const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

            const prefStart = script.indexOf("function sanitizePrefs");
            const prefEnd = script.indexOf("function loadPrefs");
            const prefSource = script.slice(prefStart, prefEnd);
            const sanitizePrefs = new Function(
                "THEMES",
                "DEFAULT_PREFS",
                `${prefSource} return sanitizePrefs;`
            )(VIEWER_THEMES, DEFAULT_VIEWER_PREFS);

            const cleanedPrefs = sanitizePrefs({
                theme: "not-a-theme",
                density: "giant",
                tagMode: "xor",
                noteStatusFilter: "bogus",
                noteSortMode: "bogus",
                taskSortMode: "bogus",
                dateFormat: "bogus",
                expandCardInfo: "yes",
                sidebarVisible: false,
            });
            expect(cleanedPrefs.theme).toBe(DEFAULT_VIEWER_PREFS.theme);
            expect(cleanedPrefs.density).toBe(DEFAULT_VIEWER_PREFS.density);
            expect(cleanedPrefs.tagMode).toBe(DEFAULT_VIEWER_PREFS.tagMode);
            expect(cleanedPrefs.noteStatusFilter).toBe(DEFAULT_VIEWER_PREFS.noteStatusFilter);
            expect(cleanedPrefs.noteSortMode).toBe(DEFAULT_VIEWER_PREFS.noteSortMode);
            expect(cleanedPrefs.taskSortMode).toBe(DEFAULT_VIEWER_PREFS.taskSortMode);
            expect(cleanedPrefs.dateFormat).toBe(DEFAULT_VIEWER_PREFS.dateFormat);
            expect(cleanedPrefs.expandCardInfo).toBe(false);
            expect(cleanedPrefs.sidebarVisible).toBe(false);
            expect(sanitizePrefs(null).theme).toBe(DEFAULT_VIEWER_PREFS.theme);

            const tagStart = script.indexOf("function sanitizeTagIndex");
            const tagEnd = script.indexOf("function loadTagCache");
            const tagSource = script.slice(tagStart, tagEnd);
            const sanitizeTagIndex = new Function(`${tagSource} return sanitizeTagIndex;`)();

            expect(sanitizeTagIndex(null)).toBeNull();
            expect(sanitizeTagIndex({ tags: "bad" })).toBeNull();
            const cleanedIndex = sanitizeTagIndex({
                totalNotes: "4",
                untaggedCount: 2,
                refreshedAt: "2026-12-28T00:00:00.000Z",
                tags: [
                    { tag: " work ", count: "3" },
                    { tag: 5, count: 2 },
                    { tag: "", count: 1 },
                    { tag: "home", count: "NaN" },
                ],
            });
            expect(cleanedIndex).toEqual({
                totalNotes: 4,
                untaggedCount: 2,
                refreshedAt: "2026-12-28T00:00:00.000Z",
                tags: [{ tag: "work", count: 3 }, { tag: "home", count: 0 }],
            });
        });

        test("embedded buildTree matches the shared buildTagTree utility (parity)", () => {
            const html = buildTaskViewerHtml();
            const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
            const start = script.indexOf("function buildTree(entries)");
            const end = script.indexOf("function createTagRow");
            const buildTree = new Function(`${script.slice(start, end)} return buildTree;`)();
            const entries = [
                { tag: "work/sprint", count: 3 },
                { tag: "work/backlog", count: 2 },
                { tag: "work", count: 1 },
                { tag: "personal", count: 4 },
            ];
            expect(JSON.stringify(buildTree(entries))).toBe(JSON.stringify(buildTagTree(entries)));
        });

        test("cleans Amplenote <mark> tags and HTML metadata comments cleanly", () => {
            const html = buildTaskViewerHtml();
            const match = html.match(/<script>([\s\S]*?)<\/script>/);
            expect(match).not.toBeNull();
            expect(() => new Function(match[1])).not.toThrow();

            const fnMatch = match[1].match(/function sanitizeAmplenoteColor[\s\S]*?(?=function appendRichInlineText)/);
            const clean = new Function(`${fnMatch[0]} return cleanAmplenoteMarkup;`)();

            expect(
                clean('<mark style="background-color:undefined;"><< Important >><!-- {"backgroundCycleColor":"58"} --></mark>')
            ).toBe("==<< Important >>==");
            expect(
                clean('<mark style="background-color:#ffeb3b;">Key</mark> <b>Bold</b> <!-- {"uuid":"abc"} -->')
            ).toBe("==[#ffeb3b]Key== **Bold**");
        });

        test("allowlists only http/https URLs and safe CSS highlight colors", () => {
            const html = buildTaskViewerHtml();
            const match = html.match(/<script>([\s\S]*?)<\/script>/);
            const urlFnMatch = match[1].match(/function isSafeHttpUrl[\s\S]*?(?=function extractAmplenoteUuidFromUrl)/);
            const isSafeHttpUrl = new Function(`${urlFnMatch[0]} return isSafeHttpUrl;`)();

            expect(isSafeHttpUrl("https://www.amplenote.com/notes/abc")).toBe(true);
            expect(isSafeHttpUrl("http://example.com")).toBe(true);
            expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
            expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);

            const colorFnMatch = match[1].match(/function sanitizeAmplenoteColor[\s\S]*?(?=function cleanAmplenoteMarkup)/);
            const sanitizeColor = new Function(`${colorFnMatch[0]} return sanitizeAmplenoteColor;`)();

            expect(sanitizeColor("#ffeb3b")).toBe("#ffeb3b");
            expect(sanitizeColor("rgb(255, 0, 0)")).toBe("rgb(255, 0, 0)");
            expect(sanitizeColor("undefined")).toBe("");
            expect(sanitizeColor("url(javascript:alert(1))")).toBe("");
        });
    });
});
