import {
    AMPLENOTE_NOTE_BASE_URL,
    PROGRESS_SECTION_HEADING,
    REPORT_TAG,
} from "./constants/reportConfig.js";
import { VIEWER_SCAN_BATCH_SIZE } from "./constants/viewerConfig.js";
import { sortNotesByNameAsc } from "./utils/taskUtils.js";
import {
    buildTagIndexFromNotes,
    normalizeTaskForViewer,
    summarizeNoteTasks,
} from "./utils/viewerUtils.js";

/**
 * Display an alert dialog to the user.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} message - Alert message text.
 * @returns {Promise<void>}
 */
export function alertUser(app, message) {
    return app.alert(message);
}

/**
 * Read the user's configured Emoji progress bar set.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {string} Selected emoji set key.
 */
export function getEmojiSetting(app) {
    return app.settings["Emoji"] || "default";
}

/**
 * Locate the "Progress" section in the current note.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<object | undefined>} Matching section object, or undefined.
 */
export async function getProgressSection(app) {
    try {
        const sections = await app.getNoteSections({ uuid: app.context.noteUUID });
        return sections.find((section) => section.heading?.text === PROGRESS_SECTION_HEADING);
    } catch (error) {
        console.error("Failed to fetch note sections:", error);
        throw error;
    }
}

/**
 * Fetch tasks for a given note UUID.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - Target note UUID.
 * @param {object} [options] - Optional query options (e.g. { includeDone: true }).
 * @returns {Promise<Array<object>>} List of tasks.
 */
export async function getNoteTasks(app, noteUUID, options) {
    try {
        if (options) {
            return await app.getNoteTasks({ uuid: noteUUID }, options);
        }
        return await app.getNoteTasks({ uuid: noteUUID });
    } catch (error) {
        console.error(`Failed to fetch tasks for note ${noteUUID}:`, error);
        throw error;
    }
}

/**
 * Replace the contents of a section in the current note.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} content - New markdown content.
 * @param {object} section - Target section handle.
 * @returns {Promise<void>}
 */
export async function replaceProgressSection(app, content, section) {
    try {
        return await app.replaceNoteContent({ uuid: app.context.noteUUID }, content, { section });
    } catch (error) {
        console.error("Failed to replace Progress section content:", error);
        throw error;
    }
}

/**
 * Retrieve all notes visible to the plugin.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<Array<object>>} List of note handles.
 */
export async function getAllNotes(app) {
    try {
        return await app.filterNotes({});
    } catch (error) {
        console.error("Failed to retrieve notes:", error);
        throw error;
    }
}

/**
 * Filter notes by OR tags and/or AND tags, deduplicating by note UUID.
 * Falls back to the "^vault" group when no tags are provided.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} [tagNamesOr] - Comma-separated tags matched with OR.
 * @param {string} [tagNamesAnd] - Combined tag string matched with AND.
 * @returns {Promise<Array<object>>} Deduplicated, name-sorted note handles.
 */
export async function getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd) {
    const tagsArray = tagNamesOr
        ? tagNamesOr.split(",").map((tag) => tag.trim()).filter(Boolean)
        : [];
    const notesByUuid = new Map();

    const addNotes = (notes) => {
        for (const note of notes) {
            if (note?.uuid && !notesByUuid.has(note.uuid)) {
                notesByUuid.set(note.uuid, note);
            }
        }
    };

    try {
        if (tagsArray.length > 0 || tagNamesAnd) {
            for (const tag of tagsArray) {
                addNotes(await app.filterNotes({ tag }));
            }

            if (tagNamesAnd) {
                addNotes(await app.filterNotes({ tag: tagNamesAnd }));
            }
        } else {
            addNotes(await app.filterNotes({ group: "^vault" }));
        }
    } catch (error) {
        console.error("Failed to filter notes by tags:", error);
        throw error;
    }

    return sortNotesByNameAsc(Array.from(notesByUuid.values()));
}

/**
 * Create a new report note tagged with REPORT_TAG, insert content, and navigate to it.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} filename - Title of the report note.
 * @param {string} content - Markdown body to insert.
 * @returns {Promise<string>} UUID of the newly created note.
 */
export async function createAndOpenReportNote(app, filename, content) {
    try {
        const noteUUIDNew = await app.createNote(`${filename}`, [REPORT_TAG]);
        await app.insertContent({ uuid: noteUUIDNew }, content);
        await app.navigate(`${AMPLENOTE_NOTE_BASE_URL}${noteUUIDNew}`);
        return noteUUIDNew;
    } catch (error) {
        console.error(`Failed to create report note "${filename}":`, error);
        throw error;
    }
}

/**
 * Prompt the user for tags and download format for an extract report.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<Array<string> | null>} Prompt values or null if cancelled.
 */
export function promptExtractReport(app) {
    return app.prompt(
        "Select Details on which you want to Download Extract Report on.",
        {
            inputs: [
                {
                    label: "Select Tags [OR] (Each tag is searched separately)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag/'s' (Max 10)",
                },
                {
                    label: "Select Tags [AND] (Combined tag is searched)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag/'s' (Max 10)",
                },
                {
                    label: "Select the Download Format",
                    type: "radio",
                    options: [
                        { label: "Download as markdown Table", value: "download_md" },
                        { label: "Download as CSV (Recommended)", value: "download_csv" },
                        { label: "Download as TXT", value: "download_txt" },
                        { label: "Download as JSON", value: "download_json" },
                    ],
                },
            ],
        }
    );
}

/**
 * Prompt the user for filter criteria and output format for a summary report.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<Array<string> | null>} Prompt values or null if cancelled.
 */
export function promptFilteredReport(app) {
    return app.prompt(
        "Select Details on which you want a Filtered Report - Summary Extract Report on. Note: If Tag selection is not made, all the Notes will be considered.",
        {
            inputs: [
                {
                    label: "Select Tags [OR] (Each tag is searched separately)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag/'s' (Max 10)",
                },
                {
                    label: "Select Tags [AND] (Combined tag is searched)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag/'s' (Max 10)",
                },
                {
                    label: "Select the Time Duration",
                    type: "select",
                    options: [
                        { label: "Today", value: "today" },
                        { label: "Yesterday", value: "yesterday" },
                        { label: "This Week", value: "thisweek" },
                        { label: "Last Week", value: "lastweek" },
                        { label: "This Month", value: "thismonth" },
                        { label: "Last Month", value: "lastmonth" },
                        { label: "ALL", value: "all" },
                        { label: "Custom Dates", value: "custom" },
                    ],
                    value: "today",
                },
                {
                    label: "Select the Task Status",
                    type: "select",
                    options: [
                        { label: "Completed", value: "completed" },
                        { label: "Dismissed", value: "dismissed" },
                        { label: "Hidden", value: "hidden" },
                        { label: "Starts", value: "starts" },
                        { label: "Ends", value: "ends" },
                    ],
                    value: "completed",
                },
                {
                    label: "Select the Priority",
                    type: "select",
                    options: [
                        { label: "All", value: "all" },
                        { label: "None", value: "none" },
                        { label: "Important", value: "imp" },
                        { label: "Urgent", value: "urg" },
                        { label: "Important & Urgent", value: "imp_urg" },
                    ],
                    value: "all",
                },
                {
                    label: "Select the Download/Output Method",
                    type: "select",
                    options: [
                        { label: "Insert into New Note", value: "new" },
                        { label: "Download as markdown Table", value: "download_md" },
                        { label: "Download as CSV (Recommended)", value: "download_csv" },
                        { label: "Download as TXT", value: "download_txt" },
                        { label: "Download as JSON", value: "download_json" },
                    ],
                    value: "new",
                },
            ],
        }
    );
}

/**
 * Prompt the user for custom from/till date bounds.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} defaultDateStr - Default date string in dd-MMM-yyyy format.
 * @returns {Promise<Array<string> | null>} [fromDate, tillDate] or null if cancelled.
 */
export function promptCustomDates(app, defaultDateStr) {
    return app.prompt(
        "Select Time Span on which you want a Filtered Report - Summary Extract Report on.",
        {
            inputs: [
                { label: "From Date (Edit the Month/Date/Year)", value: defaultDateStr, type: "string" },
                { label: "Till Date (Edit the Month/Date/Year)", value: defaultDateStr, type: "string" },
            ],
        }
    );
}

/**
 * Update Amplenote's running-plugin status indicator when supported.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} message - Status text (empty string clears it).
 */
export function setPluginStatus(app, message) {
    if (typeof app?.context?.setStatus === "function") {
        app.context.setStatus(message);
    }
}

/**
 * Retrieve the active plugin UUID when exposed by Amplenote.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {string} Plugin UUID or empty string.
 */
export function getPluginUuid(app) {
    return typeof app?.context?.pluginUUID === "string" ? app.context.pluginUUID : "";
}

/**
 * Navigate directly to an Amplenote note by UUID.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - Target note UUID.
 * @returns {Promise<void>}
 */
export async function navigateToNote(app, noteUUID) {
    if (!noteUUID || typeof noteUUID !== "string") {
        return;
    }
    await app.navigate(`${AMPLENOTE_NOTE_BASE_URL}${noteUUID}`);
}

/**
 * Open the full-screen Task Explorer embed viewer.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {object} [initialArgs={}] - Optional arguments passed to renderEmbed.
 * @returns {Promise<void>}
 */
export async function openTaskViewerEmbed(app, initialArgs = {}) {
    if (typeof app?.openEmbed !== "function") {
        throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
    }
    await app.openEmbed({ view: "fullscreen", ...initialArgs });
    const pluginUUID = getPluginUuid(app);
    if (pluginUUID && typeof app.navigate === "function") {
        try {
            await app.navigate(`https://www.amplenote.com/notes/plugins/${pluginUUID}`);
        } catch (err) {
            console.warn("Optional navigate after openEmbed failed:", err);
        }
    }
}

/**
 * Build a metadata-only tag index (tag names + note counts) from all vault notes.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<{ totalNotes: number, untaggedCount: number, tags: Array<{ tag: string, count: number }>, refreshedAt: string }>}
 */
export async function buildTagIndex(app) {
    const notes = await getAllNotes(app);
    const index = buildTagIndexFromNotes(notes);
    return {
        ...index,
        refreshedAt: new Date().toISOString(),
    };
}

/**
 * Live-query notes matching a tag selection and return summaries for notes with >= 1 task.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {{ tags?: string[], mode?: string, includeUntagged?: boolean }} [params={}]
 * @returns {Promise<{ notes: Array<object>, scannedCount: number, failedCount: number }>}
 */
export async function fetchNotesWithTasksForTags(app, params = {}) {
    const tags = Array.isArray(params?.tags)
        ? params.tags.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim())
        : [];
    const mode = params?.mode === "and" ? "and" : params?.mode === "or" ? "or" : "free";
    const includeUntagged = Boolean(params?.includeUntagged);

    let candidateNotes = [];
    if (includeUntagged) {
        const allNotes = await getAllNotes(app);
        candidateNotes = (allNotes || []).filter((n) => !Array.isArray(n?.tags) || n.tags.length === 0);
    } else if (tags.length === 0) {
        candidateNotes = await getFilteredNotesByTags(app, "", "");
    } else if (mode === "and") {
        const combinedTag = tags.join(",");
        candidateNotes = await getFilteredNotesByTags(app, "", combinedTag);
    } else {
        candidateNotes = await getFilteredNotesByTags(app, tags.join(","), "");
    }

    const notesWithTasks = [];
    let failedCount = 0;

    for (let i = 0; i < candidateNotes.length; i += VIEWER_SCAN_BATCH_SIZE) {
        const batch = candidateNotes.slice(i, i + VIEWER_SCAN_BATCH_SIZE);
        const results = await Promise.allSettled(
            batch.map(async (note) => {
                const tasks = await getNoteTasks(app, note.uuid, { includeDone: true });
                return summarizeNoteTasks(note, tasks);
            })
        );

        for (const result of results) {
            if (result.status === "fulfilled" && result.value) {
                notesWithTasks.push(result.value);
            } else if (result.status === "rejected") {
                failedCount += 1;
            }
        }
    }

    return {
        notes: sortNotesByNameAsc(notesWithTasks),
        scannedCount: candidateNotes.length,
        failedCount,
    };
}

/**
 * Live-fetch normalized tasks for a single note UUID.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - Target note UUID.
 * @returns {Promise<Array<object>>} Normalized task records.
 */
export async function fetchTasksForNote(app, noteUUID) {
    if (!noteUUID || typeof noteUUID !== "string") {
        return [];
    }
    const tasks = await getNoteTasks(app, noteUUID, { includeDone: true });
    return (Array.isArray(tasks) ? tasks : []).map(normalizeTaskForViewer);
}
