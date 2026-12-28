import { CANCELLED_MESSAGE } from "../constants/reportConfig.js";
import {
    alertUser,
    getFilteredNotesByTags,
    getNoteTasks,
    promptExtractReport,
} from "../amplenoteApi.js";
import { buildExportTaskRecord, downloadResults } from "../utils/index.js";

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
            alertUser(app, CANCELLED_MESSAGE);
            return;
        }

        const [tagNamesOr, tagNamesAnd, dwFormat] = result;

        if (!dwFormat) {
            alertUser(app, "Note: Select any one of the Download Format.");
            return;
        }

        const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
        const allTasks = [];

        for (const noteHandleG of notesG) {
            const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
            for (const task of taskAll) {
                allTasks.push(buildExportTaskRecord(task, noteHandleG, true));
            }
        }

        downloadResults(allTasks, dwFormat);
    } catch (error) {
        console.error("Failed to generate extract report:", error);
        alertUser(app, "Failed to generate extract report. Check the console for details.");
    }
}
