import {
    buildTagIndexFromNotes,
    buildTagTree,
    getEisenhowerBadge,
    normalizeTaskForViewer,
    summarizeNoteTasks,
    sortNoteSummaries,
    sortViewerTasks,
} from "../lib/utils/viewerUtils.js";

describe("viewerUtils", () => {
    describe("buildTagIndexFromNotes", () => {
        test("counts unique tags per note and untagged notes without storing bodies", () => {
            const notes = [
                { uuid: "n1", name: "Note 1", tags: ["work/sprint", "work/sprint", "urgent"], body: "secret" },
                { uuid: "n2", name: "Note 2", tags: ["work/sprint"] },
                { uuid: "n3", name: "Untagged", tags: [] },
                { uuid: "n4", name: "No tags field" },
            ];
            const index = buildTagIndexFromNotes(notes);
            expect(index.totalNotes).toBe(4);
            expect(index.untaggedCount).toBe(2);
            expect(index.tags).toEqual([
                { tag: "urgent", count: 1 },
                { tag: "work/sprint", count: 2 },
            ]);
            expect(JSON.stringify(index)).not.toContain("secret");
        });

        test("excludes vault notes from counts and tags", () => {
            const index = buildTagIndexFromNotes([
                { uuid: "n1", name: "Normal", tags: ["work"] },
                { uuid: "v1", name: "Vault", tags: ["secret"], vault: true },
            ]);
            expect(index.totalNotes).toBe(1);
            expect(index.untaggedCount).toBe(0);
            expect(index.tags).toEqual([{ tag: "work", count: 1 }]);
            expect(JSON.stringify(index)).not.toContain("secret");
        });

        test("handles empty or null input safely", () => {
            expect(buildTagIndexFromNotes([])).toEqual({
                totalNotes: 0,
                untaggedCount: 0,
                tags: [],
            });
            expect(buildTagIndexFromNotes(null)).toEqual({
                totalNotes: 0,
                untaggedCount: 0,
                tags: [],
            });
        });
    });

    describe("buildTagTree", () => {
        test("builds nested hierarchy split by '/' with rolled-up counts", () => {
            const tree = buildTagTree([
                { tag: "work/sprint", count: 3 },
                { tag: "work/backlog", count: 2 },
                { tag: "work", count: 1 },
                { tag: "personal", count: 4 },
            ]);
            expect(tree).toHaveLength(2);
            expect(tree[0].name).toBe("personal");
            expect(tree[0].totalCount).toBe(4);
            expect(tree[1].name).toBe("work");
            expect(tree[1].count).toBe(1);
            expect(tree[1].totalCount).toBe(6);
            expect(tree[1].children.map((c) => c.fullPath)).toEqual(["work/backlog", "work/sprint"]);
        });
    });

    describe("getEisenhowerBadge & normalizeTaskForViewer", () => {
        test("classifies all four Eisenhower quadrants", () => {
            expect(getEisenhowerBadge({ important: true, urgent: true }).key).toBe("imp_urg");
            expect(getEisenhowerBadge({ important: true, urgent: false }).key).toBe("imp");
            expect(getEisenhowerBadge({ important: false, urgent: true }).key).toBe("urg");
            expect(getEisenhowerBadge({ important: false, urgent: false }).key).toBe("none");
        });

        test("normalizes task status, score, and metadata", () => {
            const pending = normalizeTaskForViewer({ uuid: "t1", content: "Do X", score: 2.5, important: true });
            expect(pending.status).toBe("pending");
            expect(pending.eisenhower).toBe("imp");
            expect(pending.score).toBe(2.5);

            const done = normalizeTaskForViewer({ uuid: "t2", content: "Done", completedAt: 1700000000 });
            expect(done.status).toBe("completed");

            const dis = normalizeTaskForViewer({ uuid: "t3", content: "Skip", dismissedAt: 1700000001 });
            expect(dis.status).toBe("dismissed");

            const both = normalizeTaskForViewer({
                uuid: "t4",
                content: "Both",
                completedAt: 1,
                dismissedAt: 2,
                repeat: "INVALID",
            });
            expect(both.status).toBe("completed");
            expect(both.repeat).toBe("");
        });
    });

    describe("summarizeNoteTasks", () => {
        test("returns null when a note has zero tasks", () => {
            expect(summarizeNoteTasks({ uuid: "n1", name: "Empty" }, [])).toBeNull();
        });

        test("computes counts, progress %, score, and finished flag", () => {
            const summary = summarizeNoteTasks(
                { uuid: "n1", name: "Sprint", tags: ["work"] },
                [
                    { uuid: "t1", content: "A", score: 1.5 },
                    { uuid: "t2", content: "B", score: 2.0, completedAt: 100 },
                    { uuid: "t3", content: "C", score: 0.5, dismissedAt: 200 },
                ]
            );
            expect(summary.total).toBe(3);
            expect(summary.pending).toBe(1);
            expect(summary.completed).toBe(1);
            expect(summary.dismissed).toBe(1);
            expect(summary.progressPct).toBe(67);
            expect(summary.totalScore).toBe(4);
            expect(summary.isFinished).toBe(false);
        });

        test("clamps progress to 100% when a task has both completion and dismissal timestamps", () => {
            const summary = summarizeNoteTasks(
                { uuid: "n2", name: "Edge", tags: [] },
                [{ uuid: "t1", content: "Both", completedAt: 100, dismissedAt: 200 }]
            );
            expect(summary.total).toBe(1);
            expect(summary.completed).toBe(1);
            expect(summary.dismissed).toBe(0);
            expect(summary.pending).toBe(0);
            expect(summary.progressPct).toBe(100);
            expect(summary.isFinished).toBe(true);
            expect(summary.tasks[0].status).toBe("completed");
        });
    });

    describe("sorting helpers", () => {
        test("sorts note summaries across modes", () => {
            const notes = [
                { name: "Beta", pending: 2, progressPct: 50, totalScore: 10 },
                { name: "Alpha", pending: 5, progressPct: 20, totalScore: 3 },
                { name: "Gamma", pending: 0, progressPct: 100, totalScore: 7 },
            ];
            expect(sortNoteSummaries(notes, "pending_desc").map((n) => n.name)).toEqual(["Alpha", "Beta", "Gamma"]);
            expect(sortNoteSummaries(notes, "progress_desc").map((n) => n.name)).toEqual(["Gamma", "Beta", "Alpha"]);
            expect(sortNoteSummaries(notes, "progress_asc").map((n) => n.name)).toEqual(["Alpha", "Beta", "Gamma"]);
            expect(sortNoteSummaries(notes, "score_desc").map((n) => n.name)).toEqual(["Beta", "Gamma", "Alpha"]);
            expect(sortNoteSummaries(notes, "name_asc").map((n) => n.name)).toEqual(["Alpha", "Beta", "Gamma"]);
        });

        test("sorts viewer tasks by score, startDate, important, and urgent", () => {
            const tasks = [
                { uuid: "a", score: 1, startAt: 200, important: false, urgent: true },
                { uuid: "b", score: 5, startAt: null, important: true, urgent: false },
                { uuid: "c", score: 3, startAt: 100, important: true, urgent: true },
            ];
            expect(sortViewerTasks(tasks, "score").map((t) => t.uuid)).toEqual(["b", "c", "a"]);
            expect(sortViewerTasks(tasks, "startDate").map((t) => t.uuid)).toEqual(["c", "a", "b"]);
            expect(sortViewerTasks(tasks, "important").map((t) => t.uuid)).toEqual(["b", "c", "a"]);
            expect(sortViewerTasks(tasks, "urgent").map((t) => t.uuid)).toEqual(["c", "a", "b"]);
        });
    });
});
