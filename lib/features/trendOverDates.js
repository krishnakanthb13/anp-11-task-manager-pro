import { TREND_OVER_DATES_README } from "../constants/reportConfig.js";
import {
    alertUser,
    collectTasksFromNotes,
    createAndOpenReportNote,
    getAllNotes,
    setPluginStatus,
} from "../amplenoteApi.js";
import {
    formatTrendDate,
    getLocalDateKey,
    getReportTimestamp,
    getTaskStatus,
} from "../utils/index.js";

/**
 * Aggregate completed and dismissed tasks by date and status across all notes
 * and open a new trend report note.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleTrendOverDates(app) {
    try {
        const notesG = await getAllNotes(app);
        setPluginStatus(app, "Building task trend report…");

        const { items, failedCount } = await collectTasksFromNotes(app, notesG, { includeDone: true });
        if (failedCount > 0) {
            console.warn(`Skipped ${failedCount} note(s) whose tasks could not be read.`);
        }

        const entries = [];
        for (const { tasks } of items) {
            for (const task of tasks) {
                const status = getTaskStatus(task);
                if (status === "pending") continue;
                const rawDate = status === "completed" ? task.completedAt : task.dismissedAt;
                if (!rawDate) continue;

                const score = Number.isFinite(task.score) ? task.score : (parseFloat(task.score) || 0);
                entries.push({
                    dayKey: getLocalDateKey(rawDate),
                    timestamp: rawDate,
                    score,
                    status: status === "completed" ? "Completed" : "Dismissed",
                });
            }
        }

        if (entries.length === 0) {
            await alertUser(app, "No completed or dismissed tasks found for the trend report.");
            return;
        }

        entries.sort((a, b) => (a.dayKey < b.dayKey ? -1 : a.dayKey > b.dayKey ? 1 : 0));

        const notesGroupMap = new Map();

        for (const { dayKey, timestamp, score, status } of entries) {
            const key = `${dayKey}\u0000${status}`;

            if (notesGroupMap.has(key)) {
                const existingEntry = notesGroupMap.get(key);
                existingEntry.count += 1;
                existingEntry.totalScore += score;
            } else {
                notesGroupMap.set(key, {
                    date: formatTrendDate(timestamp),
                    status,
                    count: 1,
                    totalScore: score,
                });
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
    } catch (error) {
        console.error("Failed to generate task trend report:", error);
        await alertUser(app, "Failed to generate task trend report. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
