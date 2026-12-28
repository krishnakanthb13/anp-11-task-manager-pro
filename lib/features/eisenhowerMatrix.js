import { AMPLENOTE_NOTE_BASE_URL, EISENHOWER_MATRIX_README } from "../constants/reportConfig.js";
import {
    alertUser,
    collectTasksFromNotes,
    createAndOpenReportNote,
    getAllNotes,
    setPluginStatus,
} from "../amplenoteApi.js";
import {
    calculateTotalScore,
    categorizeTasks,
    classifyEisenhowerQuadrants,
    escapeMarkdownCell,
    getReportTimestamp,
    sortNotesByTagsAndName,
} from "../utils/index.js";

/**
 * Generate a report note categorizing pending tasks across all notes into the
 * four Eisenhower Matrix quadrants.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleEisenhowerMatrix(app) {
    try {
        const notesG = sortNotesByTagsAndName(await getAllNotes(app));
        setPluginStatus(app, "Building Eisenhower Matrix report…");

        const { items, failedCount } = await collectTasksFromNotes(
            app,
            notesG,
            { includeDone: false }
        );
        if (failedCount > 0) {
            console.warn(`Skipped ${failedCount} note(s) whose tasks could not be read.`);
        }

        const notesGroupNames = new Set();

        for (const { note: noteHandleG, tasks: taskAll } of items) {
            const { pending } = categorizeTasks(taskAll);
            const totalScore = calculateTotalScore(pending);

            const {
                importantAndUrgent,
                importantNotUrgent,
                notImportantButUrgent,
                notImportantNotUrgent,
            } = classifyEisenhowerQuadrants(pending);

            if (
                importantAndUrgent.length ||
                importantNotUrgent.length ||
                notImportantButUrgent.length ||
                notImportantNotUrgent.length
            ) {
                const safeTags = escapeMarkdownCell(noteHandleG.tags);
                const safeName = escapeMarkdownCell(noteHandleG.name || "Untitled Note")
                    .replaceAll("[", "")
                    .replaceAll("]", "");
                notesGroupNames.add(
                    `| ${safeTags} | [${safeName}](${AMPLENOTE_NOTE_BASE_URL}${noteHandleG.uuid}) | ${importantAndUrgent.length === 0 ? " - " : importantAndUrgent.length} | ${importantNotUrgent.length === 0 ? " - " : importantNotUrgent.length} | ${notImportantButUrgent.length === 0 ? " - " : notImportantButUrgent.length} | ${notImportantNotUrgent.length === 0 ? " - " : notImportantNotUrgent.length} | ${totalScore} | |`
                );
            }
        }

        const results = Array.from(notesGroupNames);
        const resultText =
            `${EISENHOWER_MATRIX_README}\n` +
            "| Tags 🏷️ | Note Link 🔗 | 🔥 | ⚡ | ⚾ | 🗑️ | 🔢 | ✒️ |\n" +
            "|---|---|---|---|---|---|---|---|---|\n" +
            "|| Total |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)||\n" +
            results.join("\n") +
            "\n|| Total |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)||\n" +
            "| Tags 🏷️ | Note Link 🔗 | 🔥 | ⚡ | ⚾ | 🗑️ | 🔢 | ✒️ |\n";

        const { YYMMDD, HHMMSS } = getReportTimestamp();
        const filename = `TM_Overall_E_M_${YYMMDD}_${HHMMSS}`;

        await createAndOpenReportNote(app, filename, resultText);
    } catch (error) {
        console.error("Failed to generate Eisenhower Matrix report:", error);
        await alertUser(app, "Failed to generate Eisenhower Matrix report. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
