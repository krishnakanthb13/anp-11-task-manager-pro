import {
    calculateCompletionPercent,
    calculateTotalScore,
    categorizeTasks,
    formatTaskRepeat,
    getTaskStatus,
} from "./taskUtils.js";

/**
 * Build a flat tag-count index from an array of note handles.
 * Stores only tag strings and counts — never note bodies or task text.
 *
 * @param {Array<{ tags?: string[] }>} notes - Note handles from Amplenote.
 * @returns {{ totalNotes: number, untaggedCount: number, tags: Array<{ tag: string, count: number }> }}
 */
export function buildTagIndexFromNotes(notes) {
    const tagCounts = new Map();
    let untaggedCount = 0;
    let totalNotes = 0;

    for (const note of notes || []) {
        if (!note || note.vault === true) continue;
        totalNotes += 1;
        const noteTags = Array.isArray(note?.tags)
            ? [...new Set(note.tags.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()))]
            : [];

        if (noteTags.length === 0) {
            untaggedCount += 1;
            continue;
        }

        for (const tag of noteTags) {
            tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        }
    }

    const tags = Array.from(tagCounts.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => a.tag.localeCompare(b.tag));

    return {
        totalNotes,
        untaggedCount,
        tags,
    };
}

/**
 * Convert a flat array of `{ tag, count }` entries into a nested tree split by `/`.
 *
 * @param {Array<{ tag: string, count: number }>} tagEntries - Flat tag counts.
 * @returns {Array<object>} Sorted root nodes with `name`, `fullPath`, `count`, `totalCount`, and `children`.
 */
export function buildTagTree(tagEntries) {
    const rootMap = new Map();

    for (const entry of tagEntries || []) {
        const fullTag = typeof entry?.tag === "string" ? entry.tag.trim() : "";
        if (!fullTag) continue;

        const parts = fullTag.split("/").filter(Boolean);
        let currentMap = rootMap;
        let pathSoFar = "";

        for (let i = 0; i < parts.length; i += 1) {
            const segment = parts[i];
            pathSoFar = pathSoFar ? `${pathSoFar}/${segment}` : segment;

            if (!currentMap.has(segment)) {
                currentMap.set(segment, {
                    name: segment,
                    fullPath: pathSoFar,
                    count: 0,
                    totalCount: 0,
                    childrenMap: new Map(),
                });
            }

            const node = currentMap.get(segment);
            if (i === parts.length - 1) {
                node.count = Number(entry.count) || 0;
            }
            currentMap = node.childrenMap;
        }
    }

    const finalize = (map) => {
        return Array.from(map.values())
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((node) => {
                const children = finalize(node.childrenMap);
                const childSum = children.reduce((sum, child) => sum + child.totalCount, 0);
                return {
                    name: node.name,
                    fullPath: node.fullPath,
                    count: node.count,
                    totalCount: node.count + childSum,
                    children,
                };
            });
    };

    return finalize(rootMap);
}

/**
 * Classify a single task's Eisenhower quadrant badge metadata.
 *
 * @param {{ important?: boolean, urgent?: boolean }} task - Task record.
 * @returns {{ key: string, label: string }}
 */
export function getEisenhowerBadge(task) {
    const imp = Boolean(task?.important);
    const urg = Boolean(task?.urgent);

    if (imp && urg) return { key: "imp_urg", label: "Imp & Urg" };
    if (imp) return { key: "imp", label: "Important" };
    if (urg) return { key: "urg", label: "Urgent" };
    return { key: "none", label: "None" };
}

/**
 * Normalize a task object into a lightweight, serializable viewer record.
 *
 * @param {object} task - Raw Amplenote task object.
 * @returns {object} Normalized viewer task record.
 */
export function normalizeTaskForViewer(task) {
    const status = getTaskStatus(task);
    const badge = getEisenhowerBadge(task);
    const repeatValue = task?.repeat ? formatTaskRepeat(task.repeat) : "";
    const repeat = repeatValue === "Not Available" ? "" : repeatValue;

    return {
        uuid: task?.uuid || "",
        noteUUID: task?.noteUUID || "",
        content: typeof task?.content === "string" ? task.content : "",
        status,
        score: Number(task?.score) || 0,
        important: Boolean(task?.important),
        urgent: Boolean(task?.urgent),
        eisenhower: badge.key,
        eisenhowerLabel: badge.label,
        startAt: task?.startAt ?? null,
        endAt: task?.endAt ?? null,
        hideUntil: task?.hideUntil ?? null,
        completedAt: task?.completedAt ?? null,
        dismissedAt: task?.dismissedAt ?? null,
        repeat,
    };
}

/**
 * Summarize a note's tasks into a Middle-Pane row with progress metrics.
 * Returns `null` if the note has zero tasks.
 *
 * @param {{ uuid: string, name?: string, tags?: string[] }} note - Note handle.
 * @param {Array<object>} tasks - Tasks belonging to the note.
 * @returns {object | null} Note summary or null when empty.
 */
export function summarizeNoteTasks(note, tasks) {
    const list = Array.isArray(tasks) ? tasks : [];
    if (list.length === 0) {
        return null;
    }

    const { completed, dismissed, pending } = categorizeTasks(list);
    const total = list.length;
    const progressPct = calculateCompletionPercent(list);
    const totalScore = calculateTotalScore(list);

    return {
        uuid: note.uuid,
        name: note.name || "Untitled Note",
        tags: Array.isArray(note.tags) ? note.tags : [],
        total,
        pending: pending.length,
        completed: completed.length,
        dismissed: dismissed.length,
        progressPct,
        totalScore,
        isFinished: pending.length === 0,
        tasks: list.map(normalizeTaskForViewer),
    };
}

/**
 * Sort Middle-Pane note summaries by the requested mode.
 *
 * @param {Array<object>} notes - Note summary records.
 * @param {string} sortMode - One of pending_desc, progress_desc, progress_asc, score_desc, name_asc.
 * @returns {Array<object>} New sorted array.
 */
export function sortNoteSummaries(notes, sortMode = "pending_desc") {
    const copy = [...(notes || [])];
    copy.sort((a, b) => {
        switch (sortMode) {
            case "progress_desc":
                return b.progressPct - a.progressPct || a.name.localeCompare(b.name);
            case "progress_asc":
                return a.progressPct - b.progressPct || a.name.localeCompare(b.name);
            case "score_desc":
                return b.totalScore - a.totalScore || a.name.localeCompare(b.name);
            case "name_asc":
                return a.name.localeCompare(b.name);
            case "pending_desc":
            default:
                return b.pending - a.pending || a.name.localeCompare(b.name);
        }
    });
    return copy;
}

/**
 * Sort Right-Pane viewer tasks by the requested visual sort mode.
 *
 * @param {Array<object>} tasks - Normalized viewer tasks.
 * @param {string} sortMode - One of none, score, startDate, important, urgent.
 * @returns {Array<object>} New sorted array.
 */
export function sortViewerTasks(tasks, sortMode = "none") {
    const copy = [...(tasks || [])];
    if (sortMode === "none") return copy;

    copy.sort((a, b) => {
        switch (sortMode) {
            case "score":
                return (b.score || 0) - (a.score || 0);
            case "startDate":
                if (a.startAt && b.startAt) return a.startAt - b.startAt;
                if (a.startAt) return -1;
                if (b.startAt) return 1;
                return 0;
            case "important":
                return Number(b.important) - Number(a.important) || (b.score || 0) - (a.score || 0);
            case "urgent":
                return Number(b.urgent) - Number(a.urgent) || (b.score || 0) - (a.score || 0);
            default:
                return 0;
        }
    });
    return copy;
}
