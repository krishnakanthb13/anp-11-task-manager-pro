import { AMPLENOTE_NOTE_BASE_URL, FINISHED_TASKS_README } from "../constants/reportConfig.js";
import {
    alertUser,
    collectTasksFromNotes,
    createAndOpenReportNote,
    getAllNotes,
    getEmojiSetting,
    setPluginStatus,
} from "../amplenoteApi.js";
import {
    calculateCompletionPercent,
    calculateTotalScore,
    categorizeTasks,
    escapeMarkdownCell,
    getReportTimestamp,
    getTaskProgressBar,
    sortNotesByTagsAndName,
} from "../utils/index.js";

/**
 * Generate a report note listing all notes with zero pending tasks and at least
 * one completed or dismissed task.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleReportFinishedTasks(app) {
    try {
        const notesG = sortNotesByTagsAndName(await getAllNotes(app));
        const selectedSet = getEmojiSetting(app);
        setPluginStatus(app, "Building finished tasks report…");

        const { items, failedCount } = await collectTasksFromNotes(app, notesG, { includeDone: true });
        if (failedCount > 0) {
            console.warn(`Skipped ${failedCount} note(s) whose tasks could not be read.`);
        }

        const notesGroupNames = new Set();

        for (const { note: noteHandleG, tasks: taskAll } of items) {
            const { completed, dismissed, pending } = categorizeTasks(taskAll);
            const totalScore = calculateTotalScore(taskAll);

            if (pending.length === 0 && (completed.length !== 0 || dismissed.length !== 0)) {
                const taskCompletedPercent = calculateCompletionPercent(taskAll);
                const taskProgress = getTaskProgressBar(taskCompletedPercent, selectedSet);

                const safeTags = escapeMarkdownCell(noteHandleG.tags);
                const safeName = escapeMarkdownCell(noteHandleG.name || "Untitled Note")
                    .replaceAll("[", "")
                    .replaceAll("]", "");
                notesGroupNames.add(
                    `| ${safeTags} | [${safeName}](${AMPLENOTE_NOTE_BASE_URL}${noteHandleG.uuid}) | ${taskProgress} | ${pending.length === 0 ? " - " : pending.length} | ${completed.length === 0 ? " - " : completed.length} | ${dismissed.length === 0 ? " - " : dismissed.length} | ${totalScore} | |`
                );
            }
        }

        const results = Array.from(notesGroupNames);
        const resultText =
            `${FINISHED_TASKS_README}\n` +
            "| Tags 🏷️ | Note Link 🔗 | Progress Bar 📊 | ❗ | ✔️ | ✖️ | 🔢 | ✒️ |\n" +
            "|---|---|---|---|---|---|---|---|---|\n" +
            "||| Total |0|=sum(below)|=sum(below)|=sum(below)||\n" +
            results.join("\n") +
            "\n||| Total |0|=sum(above)|=sum(above)|=sum(above)||\n" +
            "| Tags 🏷️ | Note Link 🔗 | Progress Bar 📊 | ❗ | ✔️ | ✖️ | 🔢 | ✒️ |\n";

        const { YYMMDD, HHMMSS } = getReportTimestamp();
        const filename = `TM_Overall_Fin_${YYMMDD}_${HHMMSS}`;

        await createAndOpenReportNote(app, filename, resultText);
    } catch (error) {
        console.error("Failed to generate finished tasks report:", error);
        await alertUser(app, "Failed to generate finished tasks report. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
