import {
    sortByTimestamp,
    getTaskStatus,
    getTaskDate,
    sortTasksByStatus,
    formatTaskRepeat,
    cleanTaskContentForFootnote,
    sanitizeTaskContent,
    sanitizeNoteName,
    formatPendingTask,
    buildExportTaskRecord,
    categorizeTasks,
    calculateCompletionPercent,
    calculateTotalScore,
    classifyEisenhowerQuadrants,
    sortNotesByTagsAndName,
    sortNotesByNameAsc,
} from "../lib/utils/taskUtils.js";

const makeTask = (overrides = {}) => ({
    uuid: "task-1",
    noteUUID: "note-1",
    content: "Write tests",
    startAt: null,
    hideUntil: null,
    endAt: null,
    completedAt: null,
    dismissedAt: null,
    repeat: null,
    important: false,
    urgent: false,
    score: 0,
    ...overrides,
});

describe("taskUtils — Happy Path", () => {
    it("categorizes tasks into exclusive completed, dismissed, and pending", () => {
        const tasks = [
            makeTask({ uuid: "1", completedAt: 100 }),
            makeTask({ uuid: "2", dismissedAt: 200 }),
            makeTask({ uuid: "3" }),
        ];
        const { completed, dismissed, pending } = categorizeTasks(tasks);
        expect(completed.map((t) => t.uuid)).toEqual(["1"]);
        expect(dismissed.map((t) => t.uuid)).toEqual(["2"]);
        expect(pending.map((t) => t.uuid)).toEqual(["3"]);
    });

    it("treats tasks with both timestamps as completed only (no double counting)", () => {
        const tasks = [makeTask({ uuid: "both", completedAt: 100, dismissedAt: 200 })];
        expect(getTaskStatus(tasks[0])).toBe("completed");

        const { completed, dismissed, pending } = categorizeTasks(tasks);
        expect(completed).toHaveLength(1);
        expect(dismissed).toHaveLength(0);
        expect(pending).toHaveLength(0);
        expect(calculateCompletionPercent(tasks)).toBe(100);
    });

    it("calculates completion percentage safely for empty and mixed task lists", () => {
        expect(calculateCompletionPercent([])).toBe(0);
        expect(calculateCompletionPercent(null)).toBe(0);
        expect(
            calculateCompletionPercent([
                makeTask({ uuid: "a" }),
                makeTask({ uuid: "b", completedAt: 1 }),
                makeTask({ uuid: "c", dismissedAt: 2 }),
            ])
        ).toBe(67);
    });

    it("calculates total score rounded to 2 decimal places", () => {
        const tasks = [makeTask({ score: 1.115 }), makeTask({ score: 2.222 }), makeTask({ score: null })];
        expect(calculateTotalScore(tasks)).toBe(3.34);
    });

    it("classifies tasks into Eisenhower matrix quadrants", () => {
        const tasks = [
            makeTask({ uuid: "q1", important: true, urgent: true }),
            makeTask({ uuid: "q2", important: true, urgent: false }),
            makeTask({ uuid: "q3", important: false, urgent: true }),
            makeTask({ uuid: "q4", important: false, urgent: false }),
        ];
        const result = classifyEisenhowerQuadrants(tasks);
        expect(result.importantAndUrgent.map((t) => t.uuid)).toEqual(["q1"]);
        expect(result.importantNotUrgent.map((t) => t.uuid)).toEqual(["q2"]);
        expect(result.notImportantButUrgent.map((t) => t.uuid)).toEqual(["q3"]);
        expect(result.notImportantNotUrgent.map((t) => t.uuid)).toEqual(["q4"]);
    });

    it("sorts tasks by status timestamp ascending with missing dates last without mutating input", () => {
        const tasks = [
            makeTask({ uuid: "none" }),
            makeTask({ uuid: "late", completedAt: 200 }),
            makeTask({ uuid: "early", completedAt: 100 }),
        ];
        const originalOrder = tasks.map((t) => t.uuid);
        expect(sortTasksByStatus(tasks, "completed").map((t) => t.uuid)).toEqual(["early", "late", "none"]);
        expect(tasks.map((t) => t.uuid)).toEqual(originalOrder);
    });

    it("sorts notes by tags then name in a single pass without mutating input", () => {
        const notes = [
            { name: "Beta", tags: ["b"] },
            { name: "Zeta", tags: ["a"] },
            { name: "Alpha", tags: ["a"] },
        ];
        expect(sortNotesByTagsAndName(notes).map((n) => n.name)).toEqual(["Alpha", "Zeta", "Beta"]);
        expect(notes.map((n) => n.name)).toEqual(["Beta", "Zeta", "Alpha"]);
    });

    it("sorts notes case-insensitively by name ascending without mutating input", () => {
        const notes = [{ name: "zebra" }, { name: "Alpha" }, { name: "middle" }];
        expect(sortNotesByNameAsc(notes).map((n) => n.name)).toEqual(["Alpha", "middle", "zebra"]);
        expect(notes.map((n) => n.name)).toEqual(["zebra", "Alpha", "middle"]);
    });

    it("builds export records with sanitization toggled", () => {
        const note = { uuid: "n1", name: "Work: Q4!", tags: ["work"] };
        const task = makeTask({ content: "**Bold** <span>task</span>\nline2" });
        const sanitized = buildExportTaskRecord(task, note, true);
        expect(sanitized.content).toBe("Bold task line2");
        expect(sanitized.notename).toBe("Work Q4");
        expect(sanitized.noteurl).toBe("https://www.amplenote.com/notes/n1");
        expect(sanitized.tags).toBe("work");

        const raw = buildExportTaskRecord(task, note, false);
        expect(raw.content).toBe(task.content);
        expect(raw.notename).toBe(note.name);

        const noTags = buildExportTaskRecord(task, { uuid: "n2", name: null }, true);
        expect(noTags.tags).toBe("");
        expect(noTags.notename).toBe("Untitled Note");
    });

    it("formats pending task with priority labels and corrected assignment text", () => {
        const formatted = formatPendingTask(makeTask({ content: "Ship", important: true, urgent: true }));
        expect(formatted).toBe("Task: Ship, Start At: Not Assigned, Important, Urgent");
    });

    it("maps task statuses with getTaskDate and sorts with sortByTimestamp", () => {
        const task = makeTask({ startAt: 1, hideUntil: 2, endAt: 3, completedAt: 4, dismissedAt: 5 });
        expect(getTaskDate(task, "starts")).toBe(1);
        expect(getTaskDate(task, "hidden")).toBe(2);
        expect(getTaskDate(task, "ends")).toBe(3);
        expect(getTaskDate(task, "completed")).toBe(4);
        expect(getTaskDate(task, "dismissed")).toBe(5);
        expect(getTaskDate(task, "unknown")).toBeNull();
        expect(sortByTimestamp({ startAt: 10 }, { startAt: 20 }, "startAt")).toBeLessThan(0);
    });
});

describe("taskUtils — Regression & Edge Cases", () => {
    it("formats valid repeat rules without leading '=' or HTML <b> tags", () => {
        const repeat = "DTSTART:20250115093000\nRRULE:FREQ=DAILY";
        const output = formatTaskRepeat(repeat);
        expect(output).toBe("Daily Starts At: 01/15/2025 at 09:30:00");
        expect(output).not.toContain("=");
        expect(output).not.toContain("<b>");
    });

    it("supports TZID DTSTART, ISO 'T' timestamps, RRULE-before-DTSTART, and BYDAY/INTERVAL", () => {
        expect(
            formatTaskRepeat("DTSTART;TZID=America/New_York:20250115T093000Z\nRRULE:FREQ=WEEKLY;BYDAY=MO;INTERVAL=2")
        ).toBe("Weekly (on MO; every 2) Starts At: 01/15/2025 at 09:30:00");
        expect(formatTaskRepeat("RRULE:FREQ=MONTHLY\nDTSTART:20250203040506")).toBe(
            "Monthly Starts At: 02/03/2025 at 04:05:06"
        );
    });

    it("returns 'Not Available' for missing or malformed repeat rules", () => {
        expect(formatTaskRepeat(null)).toBe("Not Available");
        expect(formatTaskRepeat("INVALID")).toBe("Not Available");
        expect(formatTaskRepeat("DTSTART:202501\nRRULE:FREQ=DAILY")).toBe("Not Available");
        expect(formatTaskRepeat("DTSTART:20250115093000\nOTHER:X")).toBe("Not Available");
        expect(formatTaskRepeat("DTSTART:20250115093000\nRRULE:OTHER=X")).toBe("Not Available");
    });

    it("handles null/undefined content and preserves single-line spacing", () => {
        expect(cleanTaskContentForFootnote(null)).toBe("");
        expect(cleanTaskContentForFootnote("Hello [^1]: [link]()   world\n")).toBe("Hello world");
        expect(cleanTaskContentForFootnote("Line one\nLine two")).toBe("Line one Line two");
        expect(sanitizeTaskContent(null)).toBe("No Task Content");
        expect(sanitizeTaskContent("a < b and c > d")).toBe("a < b and c > d");
        expect(sanitizeTaskContent("<b>bold</b> text")).toBe("bold text");
        expect(sanitizeNoteName(null)).toBe("Untitled Note");
    });

    it("preserves non-ASCII note names and falls back when nothing remains", () => {
        expect(sanitizeNoteName("日本語ノート")).toBe("日本語ノート");
        expect(sanitizeNoteName("Café-Résumé_2026")).toBe("Café-Résumé_2026");
        expect(sanitizeNoteName("!!!")).toBe("Untitled Note");
        expect(sanitizeNoteName("   ")).toBe("Untitled Note");
    });
});
