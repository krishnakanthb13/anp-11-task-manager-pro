import { AMPLENOTE_NOTE_BASE_URL, FINISHED_TASKS_README } from "../constants/reportConfig.js";
import {
    createAndOpenReportNote,
    getAllNotes,
    getEmojiSetting,
    getNoteTasks,
} from "../amplenoteApi.js";
import {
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
    const notesGroupNames = new Set();
    const notesG = sortNotesByTagsAndName(await getAllNotes(app));
    const selectedSet = getEmojiSetting(app);

    for (const noteHandleG of notesG) {
        const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
        const { completed, dismissed, pending } = categorizeTasks(taskAll);
        const totalScore = calculateTotalScore(taskAll);

        if (pending.length === 0 && (completed.length !== 0 || dismissed.length !== 0)) {
            const totalTasks = pending.length + completed.length + dismissed.length;
            const taskCompletedPercent = totalTasks > 0 ? Math.round((1 - pending.length / totalTasks) * 100) : 0;
            const taskProgress = getTaskProgressBar(taskCompletedPercent, selectedSet);

            const safeTags = escapeMarkdownCell(noteHandleG.tags);
            const safeName = escapeMarkdownCell(noteHandleG.name || "Untitled Note").replace(/[\[\]]/g, "");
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
}
