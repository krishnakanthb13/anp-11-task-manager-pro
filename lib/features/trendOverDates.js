import { TREND_OVER_DATES_README } from "../constants/reportConfig.js";
import {
    createAndOpenReportNote,
    getAllNotes,
    getNoteTasks,
} from "../amplenoteApi.js";
import {
    categorizeTasks,
    formatTrendDate,
    getReportTimestamp,
} from "../utils/index.js";

/**
 * Aggregate completed and dismissed tasks by date and status across all notes
 * and open a new trend report note.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleTrendOverDates(app) {
    const entries = [];
    const notesG = await getAllNotes(app);

    for (const noteHandleG of notesG) {
        const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
        const { completed, dismissed } = categorizeTasks(taskAll);

        if (completed.length !== 0 || dismissed.length !== 0) {
            for (const task of taskAll) {
                const score = Number.isFinite(task.score) ? task.score : (parseFloat(task.score) || 0);
                if (task.completedAt) {
                    entries.push({ date: formatTrendDate(task.completedAt), score, status: "Completed" });
                }
                if (task.dismissedAt) {
                    entries.push({ date: formatTrendDate(task.dismissedAt), score, status: "Dismissed" });
                }
            }
        }
    }

    entries.sort((a, b) => new Date(a.date) - new Date(b.date));

    const notesGroupMap = new Map();

    for (const { date, score, status } of entries) {
        const key = `${date}\u0000${status}`;

        if (notesGroupMap.has(key)) {
            const existingEntry = notesGroupMap.get(key);
            existingEntry.count += 1;
            existingEntry.totalScore += score;
        } else {
            notesGroupMap.set(key, { date, status, count: 1, totalScore: score });
        }
    }

    const results = Array.from(
        notesGroupMap.values(),
        ({ date, count, totalScore, status }) => `|${date}|${count}|${totalScore.toFixed(2)}|${status}| |`
    );

    const resultText =
        `${TREND_OVER_DATES_README}\n` +
        "| Date 📅 | Task Count 🔢 | Total Score 🔢 | Status ✔️✖️ | ✒️ |\n" +
        "|---|---|---|---|---|\n" +
        "| Total |=sum(below)|=sum(below)|||\n" +
        results.join("\n") +
        "\n| Total |=sum(above)|=sum(above)|||\n" +
        "| Date 📅 | Task Count 🔢 | Total Score 🔢 | Status ✔️✖️ | ✒️ |\n";

    const { YYMMDD, HHMMSS } = getReportTimestamp();
    const filename = `TM_Overall_Trend_${YYMMDD}_${HHMMSS}`;

    await createAndOpenReportNote(app, filename, resultText);
}
