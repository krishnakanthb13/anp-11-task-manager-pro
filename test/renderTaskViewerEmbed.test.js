import { jest } from "@jest/globals";
import { handleOpenTaskViewer } from "../lib/features/viewerTaskManager.js";
import {
    handleRenderTaskViewerEmbed,
    handleTaskViewerEmbedCall,
} from "../lib/features/renderTaskViewerEmbed.js";
import { buildTaskViewerHtml } from "../lib/htmlBuilder.js";

function createMockApp(overrides = {}) {
    return {
        context: { pluginUUID: "plugin-123", setStatus: jest.fn() },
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

        test("pre-scans tag index when refresh is true", async () => {
            const app = createMockApp({
                filterNotes: jest.fn().mockResolvedValue([
                    { uuid: "n1", name: "Note 1", tags: ["work"] },
                ]),
            });
            const html = await handleRenderTaskViewerEmbed(app, { refresh: true });
            expect(app.filterNotes).toHaveBeenCalledTimes(1);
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

        test("openNote navigates to the target note URL", async () => {
            const app = createMockApp();
            const res = await handleTaskViewerEmbedCall(app, "openNote", { noteUUID: "abc-123" });
            expect(res).toEqual({ ok: true });
            expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/abc-123");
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
