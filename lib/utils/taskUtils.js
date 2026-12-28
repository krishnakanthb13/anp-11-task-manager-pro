import { AMPLENOTE_NOTE_BASE_URL } from "../constants/reportConfig.js";
import { formatUnixTimestamp, formatTimestamp } from "./dateUtils.js";

/**
 * Sort comparator for two tasks by a given timestamp key.
 */
export function sortByTimestamp(a, b, key) {
    return (a[key] || 0) - (b[key] || 0);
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
    return tasks.sort((a, b) => {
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
 * Format a task's repeat rule string into a human-readable HTML snippet.
 *
 * @param {string | null | undefined} repeatInfo - Raw iCal-style repeat string.
 * @returns {string} Formatted repeat description or "Not Available".
 */
export function formatTaskRepeat(repeatInfo) {
    if (!repeatInfo || typeof repeatInfo !== "string") {
        return "Not Available";
    }

    const lines = repeatInfo.split("\n").map((line) => line.trim());
    const dtstartLine = lines[0];
    const rruleLine = lines[1];

    if (!dtstartLine?.startsWith("DTSTART:") || !rruleLine?.startsWith("RRULE:FREQ=")) {
        return "Not Available";
    }

    const dtstart = dtstartLine.substring(8);
    if (dtstart.length < 14) {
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

    const rrule = rruleLine.substring(11);
    const repeatFrequency = rrule.toUpperCase();

    return `${repeatFrequency.charAt(0).toUpperCase() + repeatFrequency.slice(1).toLowerCase()} Starts At: ${formattedDate} at ${formattedTime}`;
}

/**
 * Strip markdown links, newlines, and extra spaces from task content for footnote views.
 *
 * @param {string | null | undefined} content - Raw task content.
 * @returns {string} Cleaned single-line content.
 */
export function cleanTaskContentForFootnote(content) {
    return (content ?? "")
        .replace(/\n/g, "")
        .replace(/\[\^?\d*\]:?\s?\[.*?\]\(\)/g, "")
        .replace(/\s+/g, " ");
}

/**
 * Sanitize task content for exported files (removes newlines, bold/strike, HTML comments and tags).
 */
export function sanitizeTaskContent(content) {
    return (content ? content : "No Task Content")
        .replace(/\n/g, " ")
        .replace(/\*\*|~~/g, "")
        .replace(/<!--.*?-->/g, "")
        .replace(/<[^>]+>/g, "");
}

/**
 * Sanitize a note name to retain only ASCII letters, digits, and spaces.
 */
export function sanitizeNoteName(name) {
    return (name ? name : "Untitled Note").replace(/[^a-zA-Z0-9 ]/g, "");
}

/**
 * Format a pending task for the note progress categorized view.
 */
export function formatPendingTask(task) {
    const importantText = task.important ? "Important" : "";
    const urgentText = task.urgent ? "Urgent" : "";
    const startAtText = task.startAt ? formatUnixTimestamp(task.startAt) : "Not Asigned";
    const additionalInfo = [startAtText, importantText, urgentText].filter(Boolean).join(", ");
    return `Task: ${cleanTaskContentForFootnote(task.content)}, Start At: ` + (additionalInfo ? `${additionalInfo}` : "");
}

/**
 * Build a normalized export task record from a task and its parent note handle.
 */
export function buildExportTaskRecord(task, noteHandle, sanitize = true) {
    return {
        content: sanitize ? sanitizeTaskContent(task.content) : task.content,
        notename: sanitize ? sanitizeNoteName(noteHandle.name) : noteHandle.name,
        noteurl: `${AMPLENOTE_NOTE_BASE_URL}${noteHandle.uuid}`,
        tags: `${noteHandle.tags}`,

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
 * Categorize a task array into completed, dismissed, and pending buckets.
 */
export function categorizeTasks(taskAll) {
    const completed = taskAll.filter((task) => task.completedAt);
    const dismissed = taskAll.filter((task) => task.dismissedAt);
    const pending = taskAll.filter((task) => !task.completedAt && !task.dismissedAt);
    return { completed, dismissed, pending };
}

/**
 * Sum task scores rounded to 2 decimal places.
 */
export function calculateTotalScore(taskAll) {
    return parseFloat(taskAll.reduce((sum, task) => sum + (task.score || 0), 0).toFixed(2));
}

/**
 * Classify tasks into the four Eisenhower matrix quadrants.
 */
export function classifyEisenhowerQuadrants(taskAll) {
    const importantAndUrgent = [];
    const importantNotUrgent = [];
    const notImportantButUrgent = [];
    const notImportantNotUrgent = [];

    for (const task of taskAll) {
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
 * @returns {Array<{ tags?: string[], name?: string }>} Sorted note handles.
 */
export function sortNotesByTagsAndName(notes) {
    return notes.sort((a, b) => {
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
    return notes.sort((a, b) => {
        const nameA = (a.name || "").toUpperCase();
        const nameB = (b.name || "").toUpperCase();
        if (nameA < nameB) return -1;
        if (nameA > nameB) return 1;
        return 0;
    });
}
