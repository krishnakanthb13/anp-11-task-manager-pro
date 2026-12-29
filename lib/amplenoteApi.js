import {
    AMPLENOTE_NOTE_BASE_URL,
    MAX_REPORT_CONTENT_LENGTH,
    PROGRESS_SECTION_HEADING,
    PROGRESS_SECTION_TEMPLATE,
    REPORT_TAG,
    REPORT_TRUNCATION_NOTICE,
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
 * @returns {Promise<*|null>}
 */
export function alertUser(app, message) {
    if (typeof app?.alert !== "function") {
        return Promise.resolve(null);
    }
    return app.alert(message);
}

/**
 * Read the user's configured Emoji progress bar set.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {string} Selected emoji set key.
 */
export function getEmojiSetting(app) {
    const value = app?.settings?.["Emoji"];
    return typeof value === "string" && value ? value : "default";
}

/**
 * Locate the "Progress" section in a note (defaults to the active note).
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} [noteUUID] - Optional target note UUID.
 * @returns {Promise<object | undefined>} Matching section object, or undefined.
 */
export async function getProgressSection(app, noteUUID) {
    try {
        const targetUUID = noteUUID || app?.context?.noteUUID;
        const sections = await app.getNoteSections({ uuid: targetUUID });
        return Array.isArray(sections)
            ? sections.find((section) => section.heading?.text === PROGRESS_SECTION_HEADING)
            : undefined;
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
 * Insert a default Progress section heading and horizontal divider at the top
 * of a note so subsequent section replacements cannot overwrite note content.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} [noteUUID] - Optional target note UUID.
 * @returns {Promise<void>}
 */
export async function insertProgressSection(app, noteUUID) {
    try {
        const targetUUID = noteUUID || app?.context?.noteUUID;
        await app.insertNoteContent({ uuid: targetUUID }, PROGRESS_SECTION_TEMPLATE);
    } catch (error) {
        console.error("Failed to insert Progress section:", error);
        throw error;
    }
}

/**
 * Verify that an existing "Progress" heading is followed by a horizontal rule (`---`)
 * before the next heading so replacing the section cannot erase note content.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} [noteUUID] - Optional target note UUID.
 * @returns {Promise<boolean>} True if a `---` divider is present (or content API unavailable).
 */
export async function hasProgressSectionDivider(app, noteUUID) {
    if (typeof app?.getNoteContent !== "function") {
        return true;
    }
    const targetUUID = noteUUID || app?.context?.noteUUID;
    const markdown = await app.getNoteContent({ uuid: targetUUID });
    if (typeof markdown !== "string") {
        return false;
    }
    const headingMatch = markdown.match(/^#{1,6}\s+Progress\s*$/m);
    if (!headingMatch || headingMatch.index === undefined) {
        return false;
    }
    const afterHeading = markdown.slice(headingMatch.index + headingMatch[0].length);
    const nextHeadingMatch = afterHeading.match(/^#{1,6}\s+/m);
    const sectionBody = nextHeadingMatch
        ? afterHeading.slice(0, nextHeadingMatch.index)
        : afterHeading;
    return /^-{3,}\s*$/m.test(sectionBody);
}

/**
 * Replace the contents of a section in a note (defaults to the active note).
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} content - New markdown content.
 * @param {object} section - Target section handle.
 * @param {string} [noteUUID] - Optional target note UUID.
 * @returns {Promise<boolean | void>} Result from replaceNoteContent.
 */
export async function replaceProgressSection(app, content, section, noteUUID) {
    try {
        const targetUUID = noteUUID || app?.context?.noteUUID;
        return await app.replaceNoteContent({ uuid: targetUUID }, content, { section });
    } catch (error) {
        console.error("Failed to replace Progress section content:", error);
        throw error;
    }
}

/**
 * Run a tag filter query and exclude Vault (end-to-end encrypted) notes.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {object} filterParams - Parameters passed to app.filterNotes.
 * @returns {Promise<Array<object>>} Matching non-vault note handles with UUIDs.
 */
async function queryNonVaultNotes(app, filterParams) {
    const notes = await app.filterNotes(filterParams);
    return (Array.isArray(notes) ? notes : []).filter(
        (note) => note?.uuid && note.vault !== true
    );
}

/**
 * Retrieve all non-vault notes visible to the plugin.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<Array<object>>} List of note handles.
 */
export async function getAllNotes(app) {
    try {
        return await queryNonVaultNotes(app, {});
    } catch (error) {
        console.error("Failed to retrieve notes:", error);
        throw error;
    }
}

/**
 * Normalize a `type: "tags"` prompt value (array or comma-separated string)
 * into a deduplicated list of trimmed tag strings.
 *
 * @param {string | string[] | null | undefined} value - Prompt tag value.
 * @returns {string[]} Normalized tag names.
 */
export function normalizeTagValues(value) {
    const raw = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
    const tags = [];
    for (const item of raw) {
        if (typeof item !== "string") continue;
        for (const tag of item.split(",").map((part) => part.trim()).filter(Boolean)) {
            if (!tags.includes(tag)) tags.push(tag);
        }
    }
    return tags;
}

/**
 * Filter notes by OR tags and/or AND tags, deduplicating by note UUID.
 * OR tags are unioned; AND tags are intersected tag-by-tag; when both are
 * supplied the AND intersection is applied to the OR union. Vault notes are
 * excluded consistently with getAllNotes(). Falls back to all non-vault notes
 * when no tags are provided.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string | string[]} [tagNamesOr] - Tags matched with OR.
 * @param {string | string[]} [tagNamesAnd] - Tags that must all match (AND).
 * @returns {Promise<Array<object>>} Deduplicated, name-sorted note handles.
 */
export async function getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd) {
    const tagsOr = normalizeTagValues(tagNamesOr);
    const tagsAnd = normalizeTagValues(tagNamesAnd);
    const notesByUuid = new Map();

    try {
        if (tagsOr.length === 0 && tagsAnd.length === 0) {
            for (const note of await queryNonVaultNotes(app, {})) {
                notesByUuid.set(note.uuid, note);
            }
        } else {
            let orMap = null;
            if (tagsOr.length > 0) {
                orMap = new Map();
                for (const tag of tagsOr) {
                    const notes = await queryNonVaultNotes(app, { tag });
                    for (const note of notes) {
                        if (!orMap.has(note.uuid)) orMap.set(note.uuid, note);
                    }
                }
            }

            let andMap = null;
            if (tagsAnd.length > 0) {
                for (const tag of tagsAnd) {
                    const current = new Map();
                    const notes = await queryNonVaultNotes(app, { tag });
                    for (const note of notes) {
                        current.set(note.uuid, note);
                    }
                    if (andMap === null) {
                        andMap = current;
                    } else {
                        const intersected = new Map();
                        for (const [uuid, note] of andMap) {
                            if (current.has(uuid)) intersected.set(uuid, note);
                        }
                        andMap = intersected;
                    }
                }
            }

            if (orMap !== null && andMap !== null) {
                for (const [uuid, note] of orMap) {
                    if (andMap.has(uuid)) notesByUuid.set(uuid, note);
                }
            } else if (orMap !== null) {
                for (const [uuid, note] of orMap) notesByUuid.set(uuid, note);
            } else if (andMap !== null) {
                for (const [uuid, note] of andMap) notesByUuid.set(uuid, note);
            }
        }
    } catch (error) {
        console.error("Failed to filter notes by tags:", error);
        throw error;
    }

    return sortNotesByNameAsc(Array.from(notesByUuid.values()));
}

/**
 * Create a new report note tagged with REPORT_TAG, insert content, and navigate to it.
 * Content is safely capped at Amplenote's documented 100,000-character note content limit.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} filename - Title of the report note.
 * @param {string} content - Markdown body to insert.
 * @returns {Promise<string>} UUID of the newly created note.
 */
export async function createAndOpenReportNote(app, filename, content) {
    try {
        const noteUUIDNew = await app.createNote(`${filename}`, [REPORT_TAG]);

        let safeContent = typeof content === "string" ? content : "";
        if (safeContent.length > MAX_REPORT_CONTENT_LENGTH) {
            const available = Math.max(0, MAX_REPORT_CONTENT_LENGTH - REPORT_TRUNCATION_NOTICE.length);
            safeContent = `${safeContent.slice(0, available)}${REPORT_TRUNCATION_NOTICE}`;
            console.warn(
                `Report content for "${filename}" exceeded ${MAX_REPORT_CONTENT_LENGTH} characters and was truncated.`
            );
        }

        await app.insertNoteContent({ uuid: noteUUIDNew }, safeContent);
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
                    label: "Select Tags [OR] (Each selected tag is searched separately)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag(s) (max 10)",
                },
                {
                    label: "Select Tags [AND] (Notes must have every selected tag)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag(s) (max 10)",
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
        "Select Details on which you want a Filtered Report - Summary Extract Report on. Note: If Tag selection is not made, all non-vault Notes will be considered.",
        {
            inputs: [
                {
                    label: "Select Tags [OR] (Each selected tag is searched separately)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag(s) (max 10)",
                },
                {
                    label: "Select Tags [AND] (Notes must have every selected tag)",
                    type: "tags",
                    limit: 10,
                    placeholder: "Enter tag(s) (max 10)",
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
                { label: "From Date (dd-MMM-yyyy, e.g. 21-Nov-2024)", value: defaultDateStr, type: "string" },
                { label: "Till Date (dd-MMM-yyyy, e.g. 21-Nov-2024)", value: defaultDateStr, type: "string" },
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
 * Replace the active embed HTML shell when `app.context.setEmbedHTML` is available.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} html - Temporary HTML shell to render.
 * @returns {boolean} True when the host accepted the update.
 */
export function setEmbedHTML(app, html) {
    if (typeof app?.context?.setEmbedHTML !== "function") {
        return false;
    }
    try {
        app.context.setEmbedHTML(html);
        return true;
    } catch (err) {
        console.warn("Optional setEmbedHTML loading shell failed:", err);
        return false;
    }
}

/**
 * Navigate directly to an Amplenote note by UUID.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - Target note UUID.
 * @returns {Promise<boolean>} True when navigation succeeded.
 */
export async function navigateToNote(app, noteUUID) {
    if (!noteUUID || typeof noteUUID !== "string") {
        return false;
    }
    try {
        const navigated = await app.navigate(`${AMPLENOTE_NOTE_BASE_URL}${noteUUID}`);
        return navigated !== false;
    } catch (error) {
        console.error(`Failed to navigate to note ${noteUUID}:`, error);
        throw error;
    }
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
 * Build a metadata-only tag index (tag names + note counts) from all non-vault notes.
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
 * Fetch tasks for a batch of note handles with partial-failure tolerance.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {Array<object>} noteHandles - Note handles to scan.
 * @param {object} [options={ includeDone: true }] - Options for getNoteTasks.
 * @param {number} [batchSize] - Cooperative batch size.
 * @returns {Promise<{ items: Array<{ note: object, tasks: Array<object> }>, failedCount: number }>}
 */
export async function collectTasksFromNotes(
    app,
    noteHandles,
    options = { includeDone: true },
    batchSize = VIEWER_SCAN_BATCH_SIZE
) {
    const notes = Array.isArray(noteHandles) ? noteHandles : [];
    const size = Number.isInteger(batchSize) && batchSize > 0 ? batchSize : VIEWER_SCAN_BATCH_SIZE;
    const items = [];
    let failedCount = 0;

    for (let i = 0; i < notes.length; i += size) {
        const batch = notes.slice(i, i + size);
        const results = await Promise.allSettled(
            batch.map(async (note) => {
                const tasks = await getNoteTasks(app, note.uuid, options);
                return { note, tasks: Array.isArray(tasks) ? tasks : [] };
            })
        );

        for (const result of results) {
            if (result.status === "fulfilled") {
                items.push(result.value);
            } else {
                failedCount += 1;
            }
        }
    }

    return { items, failedCount };
}

/**
 * Live-query notes matching a tag selection and return summaries for notes with >= 1 task.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {{ tags?: string[] | string, mode?: string, includeUntagged?: boolean }} [params={}]
 * @returns {Promise<{ notes: Array<object>, scannedCount: number, failedCount: number }>}
 */
export async function fetchNotesWithTasksForTags(app, params = {}) {
    const tags = normalizeTagValues(params?.tags);
    const mode = params?.mode === "and" ? "and" : params?.mode === "or" ? "or" : "free";
    const includeUntagged = Boolean(params?.includeUntagged);

    let candidateNotes = [];
    if (includeUntagged) {
        const allNotes = await getAllNotes(app);
        candidateNotes = allNotes.filter((n) => !Array.isArray(n?.tags) || n.tags.length === 0);
    } else if (tags.length === 0) {
        candidateNotes = await getFilteredNotesByTags(app, [], []);
    } else if (mode === "and") {
        candidateNotes = await getFilteredNotesByTags(app, [], tags);
    } else {
        candidateNotes = await getFilteredNotesByTags(app, tags, []);
    }

    const { items, failedCount } = await collectTasksFromNotes(
        app,
        candidateNotes,
        { includeDone: true }
    );

    const notesWithTasks = [];
    for (const { note, tasks } of items) {
        const summary = summarizeNoteTasks(note, tasks);
        if (summary) notesWithTasks.push(summary);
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
