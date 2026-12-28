import {
    AMPLENOTE_NOTE_BASE_URL,
    PROGRESS_SECTION_HEADING,
    REPORT_TAG,
} from "./constants/reportConfig.js";
import { sortNotesByNameAsc } from "./utils/taskUtils.js";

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
