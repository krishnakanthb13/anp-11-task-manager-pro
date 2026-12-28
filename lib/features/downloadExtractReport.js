import { CANCELLED_MESSAGE } from "../constants/reportConfig.js";
import {
    alertUser,
    collectTasksFromNotes,
    getFilteredNotesByTags,
    promptExtractReport,
    setPluginStatus,
} from "../amplenoteApi.js";
import { buildExportTaskRecord, downloadResults } from "../utils/index.js";

const ALLOWED_EXPORT_FORMATS = ["download_md", "download_csv", "download_txt", "download_json"];

/**
 * Prompt for tags and export format, collect tasks across matching notes,
 * and trigger a file download.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleDownloadExtractReport(app) {
    try {
        const result = await promptExtractReport(app);

        if (!result) {
            await alertUser(app, CANCELLED_MESSAGE);
            return;
        }

        const [tagNamesOr, tagNamesAnd, dwFormat] = result;

        if (!dwFormat) {
            await alertUser(app, "Note: Select any one of the Download Format.");
            return;
        }
        if (!ALLOWED_EXPORT_FORMATS.includes(dwFormat)) {
            await alertUser(app, "Unknown download format selected.");
            return;
        }

        setPluginStatus(app, "Collecting tasks for export…");
        const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
        const { items, failedCount } = await collectTasksFromNotes(app, notesG, { includeDone: true });
        if (failedCount > 0) {
            console.warn(`Skipped ${failedCount} note(s) whose tasks could not be read.`);
        }

        const allTasks = [];
        for (const { note, tasks } of items) {
            for (const task of tasks) {
                allTasks.push(buildExportTaskRecord(task, note, true));
            }
        }

        const downloaded = downloadResults(allTasks, dwFormat);
        if (!downloaded) {
            await alertUser(app, "No tasks matched the selected filters to export.");
        }
    } catch (error) {
        console.error("Failed to generate extract report:", error);
        await alertUser(app, "Failed to generate extract report. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
