import { AMPLENOTE_NOTE_BASE_URL, EISENHOWER_MATRIX_README } from "../constants/reportConfig.js";
import {
    createAndOpenReportNote,
    getAllNotes,
    getNoteTasks,
} from "../amplenoteApi.js";
import {
    calculateTotalScore,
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
    const notesGroupNames = new Set();
    const notesG = sortNotesByTagsAndName(await getAllNotes(app));

    for (const noteHandleG of notesG) {
        const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: false });
        const totalScore = calculateTotalScore(taskAll);

        const {
            importantAndUrgent,
            importantNotUrgent,
            notImportantButUrgent,
            notImportantNotUrgent,
        } = classifyEisenhowerQuadrants(taskAll);

        if (
            importantAndUrgent.length ||
            importantNotUrgent.length ||
            notImportantButUrgent.length ||
            notImportantNotUrgent.length
        ) {
            const safeTags = escapeMarkdownCell(noteHandleG.tags);
            const safeName = escapeMarkdownCell(noteHandleG.name || "Untitled Note").replace(/[\[\]]/g, "");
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
}
