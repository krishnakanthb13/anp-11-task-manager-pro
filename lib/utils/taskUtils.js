import { AMPLENOTE_NOTE_BASE_URL } from "../constants/reportConfig.js";
import { formatUnixTimestamp, formatTimestamp } from "./dateUtils.js";

/**
 * Sort comparator for two tasks by a given timestamp key.
 */
export function sortByTimestamp(a, b, key) {
    return (a[key] || 0) - (b[key] || 0);
}

/**
 * Return the single exclusive status for a task ("completed" wins over "dismissed").
 * This mirrors normalizeTaskForViewer and prevents double-counting tasks that
 * happen to carry both timestamps.
 *
 * @param {object} task - Amplenote task record.
 * @returns {"completed" | "dismissed" | "pending"} Task status.
 */
export function getTaskStatus(task) {
    if (task?.completedAt) return "completed";
    if (task?.dismissedAt) return "dismissed";
    return "pending";
}

/**
 * Retrieve the timestamp field associated with a task status filter.
 */
export function getTaskDate(task, status) {
    switch (status) {
        case "completed":
            return task.completedAt;
        case "dismissed":
            return task.dismissedAt;
        case "hidden":
            return task.hideUntil;
        case "starts":
            return task.startAt;
        case "ends":
            return task.endAt;
        default:
            return null;
    }
}

/**
 * Sort tasks ascending by the timestamp matching taskStatus.
 */
export function sortTasksByStatus(tasks, taskStatus) {
    return [...(tasks || [])].sort((a, b) => {
        const taskDateA = getTaskDate(a, taskStatus);
        const taskDateB = getTaskDate(b, taskStatus);

        if (taskDateA && taskDateB) {
            return taskDateA - taskDateB;
        } else if (taskDateA) {
            return -1;
        } else if (taskDateB) {
            return 1;
        }

        return 0;
    });
}

/**
 * Format a task's repeat rule string into a human-readable snippet.
 *
 * Accepts RRULE strings with DTSTART before/after RRULE, optional TZID, and
 * either `YYYYMMDDHHMMSS` or `YYYYMMDDTHHMMSS` DTSTART formats.
 *
 * @param {string | null | undefined} repeatInfo - Raw iCal-style repeat string.
 * @returns {string} Formatted repeat description or "Not Available".
 */
export function formatTaskRepeat(repeatInfo) {
    if (!repeatInfo || typeof repeatInfo !== "string") {
        return "Not Available";
    }

    const lines = repeatInfo
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    const dtstartLine = lines.find((line) => /^DTSTART(?:;[^:]*)?:/i.test(line));
    const rruleLine = lines.find((line) => /^RRULE:/i.test(line));
    if (!dtstartLine || !rruleLine) {
        return "Not Available";
    }

    const dtstartMatch = /^DTSTART(?:;[^:]*)?:(\d{8}T?\d{6})Z?/i.exec(dtstartLine);
    if (!dtstartMatch) {
        return "Not Available";
    }

    const dtstart = dtstartMatch[1].replace("T", "");
    if (dtstart.length !== 14) {
        return "Not Available";
    }

    const year = dtstart.substring(0, 4);
    const month = dtstart.substring(4, 6);
    const day = dtstart.substring(6, 8);
    const hours = dtstart.substring(8, 10);
    const minutes = dtstart.substring(10, 12);
    const seconds = dtstart.substring(12, 14);

    const formattedDate = `${month}/${day}/${year}`;
    const formattedTime = `${hours}:${minutes}:${seconds}`;

    const rrule = rruleLine.slice(rruleLine.indexOf(":") + 1);
    const freqMatch = /(?:^|;)FREQ=([^;]+)/i.exec(rrule);
    if (!freqMatch) {
        return "Not Available";
    }

    const frequency = freqMatch[1];
    const bydayMatch = /(?:^|;)BYDAY=([^;]+)/i.exec(rrule);
    const intervalMatch = /(?:^|;)INTERVAL=([^;]+)/i.exec(rrule);
    const extras = [];
    if (bydayMatch) extras.push(`on ${bydayMatch[1].toUpperCase()}`);
    if (intervalMatch && Number(intervalMatch[1]) > 1) extras.push(`every ${intervalMatch[1]}`);

    const frequencyLabel = frequency.charAt(0).toUpperCase() + frequency.slice(1).toLowerCase();
    const extrasText = extras.length ? ` (${extras.join("; ")})` : "";

    return `${frequencyLabel}${extrasText} Starts At: ${formattedDate} at ${formattedTime}`;
}

/**
 * Strip markdown links, newlines, and extra spaces from task content for footnote views.
 *
 * @param {string | null | undefined} content - Raw task content.
 * @returns {string} Cleaned single-line content.
 */
export function cleanTaskContentForFootnote(content) {
    return (content ?? "")
        .replace(/\r?\n/g, " ")
        .replace(/\[\^?\d*\]:?\s?\[.*?\]\(\)/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Sanitize task content for exported files (removes newlines, bold/strike, HTML comments and tags).
 */
export function sanitizeTaskContent(content) {
    return (content ? content : "No Task Content")
        .replace(/\r?\n/g, " ")
        .replace(/\*\*|~~/g, "")
        .replace(/<!--.*?-->/g, "")
        .replace(/<\/?[a-zA-Z][^>]*>/g, "");
}

/**
 * Sanitize a note name to letters, digits, spaces, underscores, hyphens, and dots.
 * Preserves non-ASCII letters/digits and always returns a non-empty fallback.
 *
 * @param {string | null | undefined} name - Raw note name.
 * @returns {string} Sanitized note name.
 */
export function sanitizeNoteName(name) {
    const cleaned = String(name ?? "")
        .replace(/[^\p{L}\p{N} _.-]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
    return cleaned || "Untitled Note";
}

/**
 * Format a pending task for the note progress categorized view.
 */
export function formatPendingTask(task) {
    const importantText = task.important ? "Important" : "";
    const urgentText = task.urgent ? "Urgent" : "";
    const startAtText = task.startAt ? formatUnixTimestamp(task.startAt) : "Not Assigned";
    const additionalInfo = [startAtText, importantText, urgentText].filter(Boolean).join(", ");
    return `Task: ${cleanTaskContentForFootnote(task.content)}, Start At: ` + (additionalInfo ? `${additionalInfo}` : "");
}

/**
 * Build a normalized export task record from a task and its parent note handle.
 */
export function buildExportTaskRecord(task, noteHandle, sanitize = true) {
    const rawTags = noteHandle?.tags;
    const tagsText = Array.isArray(rawTags)
        ? rawTags.filter((tag) => typeof tag === "string").join(", ")
        : (rawTags ? String(rawTags) : "");

    return {
        content: sanitize ? sanitizeTaskContent(task.content) : task.content,
        notename: sanitize ? sanitizeNoteName(noteHandle?.name) : (noteHandle?.name ?? ""),
        noteurl: `${AMPLENOTE_NOTE_BASE_URL}${noteHandle?.uuid ?? ""}`,
        tags: tagsText,

        startAtz: `${formatTimestamp(task.startAt)}`,
        hideUntilz: `${formatTimestamp(task.hideUntil)}`,
        endAtz: `${formatTimestamp(task.endAt)}`,

        completedAtz: `${formatTimestamp(task.completedAt)}`,
        dismissedAtz: `${formatTimestamp(task.dismissedAt)}`,

        repeatz: `${formatTaskRepeat(task.repeat)}`,

        startAt: task.startAt ?? null,
        hideUntil: task.hideUntil ?? null,
        endAt: task.endAt ?? null,

        completedAt: task.completedAt ?? null,
        dismissedAt: task.dismissedAt ?? null,
        repeat: task.repeat ?? null,

        important: task.important ?? null,
        urgent: task.urgent ?? null,
        score: task.score ?? null,

        uuid: task.uuid ?? null,
        noteUUID: task.noteUUID ?? null,
    };
}

/**
 * Categorize a task array into exclusive completed, dismissed, and pending buckets.
 */
export function categorizeTasks(taskAll) {
    const completed = [];
    const dismissed = [];
    const pending = [];

    for (const task of Array.isArray(taskAll) ? taskAll : []) {
        const status = getTaskStatus(task);
        if (status === "completed") completed.push(task);
        else if (status === "dismissed") dismissed.push(task);
        else pending.push(task);
    }

    return { completed, dismissed, pending };
}

/**
 * Calculate rounded completion percentage for a task list in [0, 100].
 *
 * @param {Array<object>} taskAll - Task records.
 * @returns {number} Integer percentage.
 */
export function calculateCompletionPercent(taskAll) {
    const list = Array.isArray(taskAll) ? taskAll : [];
    if (list.length === 0) return 0;
    const finished = list.filter((task) => getTaskStatus(task) !== "pending").length;
    return Math.min(100, Math.max(0, Math.round((finished / list.length) * 100)));
}

/**
 * Sum task scores rounded to 2 decimal places.
 */
export function calculateTotalScore(taskAll) {
    const list = Array.isArray(taskAll) ? taskAll : [];
    return parseFloat(list.reduce((sum, task) => sum + (Number(task?.score) || 0), 0).toFixed(2));
}

/**
 * Classify tasks into the four Eisenhower matrix quadrants.
 */
export function classifyEisenhowerQuadrants(taskAll) {
    const importantAndUrgent = [];
    const importantNotUrgent = [];
    const notImportantButUrgent = [];
    const notImportantNotUrgent = [];

    for (const task of Array.isArray(taskAll) ? taskAll : []) {
        if (task.important && task.urgent) {
            importantAndUrgent.push(task);
        } else if (task.important && !task.urgent) {
            importantNotUrgent.push(task);
        } else if (!task.important && task.urgent) {
            notImportantButUrgent.push(task);
        } else if (!task.important && !task.urgent) {
            notImportantNotUrgent.push(task);
        }
    }

    return {
        importantAndUrgent,
        importantNotUrgent,
        notImportantButUrgent,
        notImportantNotUrgent,
    };
}

/**
 * Sort notes by joined tags first, then alphabetically by name (single pass).
 *
 * @param {Array<{ tags?: string[], name?: string }>} notes - Note handles.
 * @returns {Array<{ tags?: string[], name?: string }>} New sorted array.
 */
export function sortNotesByTagsAndName(notes) {
    return [...(notes || [])].sort((a, b) => {
        const tagsA = (a.tags ?? []).join(", ");
        const tagsB = (b.tags ?? []).join(", ");
        const tagCompare = tagsA.localeCompare(tagsB);
        if (tagCompare !== 0) return tagCompare;

        const nameA = a.name || "";
        const nameB = b.name || "";
        return nameA.localeCompare(nameB);
    });
}

/**
 * Sort notes case-insensitively by name ascending.
 */
export function sortNotesByNameAsc(notes) {
    return [...(notes || [])].sort((a, b) => {
        const nameA = (a.name || "").toUpperCase();
        const nameB = (b.name || "").toUpperCase();
        if (nameA < nameB) return -1;
        if (nameA > nameB) return 1;
        return 0;
    });
}
