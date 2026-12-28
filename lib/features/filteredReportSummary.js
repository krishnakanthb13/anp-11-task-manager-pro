import { CANCELLED_MESSAGE } from "../constants/reportConfig.js";
import {
    alertUser,
    createAndOpenReportNote,
    getFilteredNotesByTags,
    getNoteTasks,
    promptCustomDates,
    promptFilteredReport,
} from "../amplenoteApi.js";
import {
    buildExportTaskRecord,
    downloadResults,
    formatDate,
    getReportTimestamp,
    getTaskDate,
    isWithinTimeSpan,
    parseCustomDate,
    sortTasksByStatus,
} from "../utils/index.js";

/**
 * Prompt for tag, time span, status, priority, and output method; generate
 * either a new summary note or a downloaded export file.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleFilteredReportSummary(app) {
    try {
        const result = await promptFilteredReport(app);

        if (!result) {
            alertUser(app, CANCELLED_MESSAGE);
            return;
        }

        const [tagNamesOr, tagNamesAnd, timeSpan, taskStatus, taskPriority, dwFormat] = result;
        const today = new Date();
        let fromDate, tillDate;

        if (timeSpan === "custom") {
            const resultDate = await promptCustomDates(app, formatDate(today));

            if (!resultDate) {
                alertUser(app, CANCELLED_MESSAGE);
                return;
            }

            [fromDate, tillDate] = resultDate;

            if (!fromDate || !tillDate) {
                alertUser(app, "Note: Select both the Date conditions.");
                return;
            }
        }

        const precomputedDates = {
            now: today,
            fromParsedDate: timeSpan === "custom" ? parseCustomDate(fromDate) : null,
            tillParsedDate: timeSpan === "custom" ? parseCustomDate(tillDate) : null,
        };

        const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
        const allTasks = [];

        for (const noteHandleG of notesG) {
            const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });

            for (const task of taskAll) {
                if (
                    (taskStatus === "completed" && !task.completedAt) ||
                    (taskStatus === "dismissed" && !task.dismissedAt) ||
                    (taskStatus === "hidden" && !task.hideUntil) ||
                    (taskStatus === "starts" && !task.startAt) ||
                    (taskStatus === "ends" && !task.endAt)
                ) {
                    continue;
                }

                if (
                    (taskPriority === "imp" && !task.important) ||
                    (taskPriority === "urg" && !task.urgent) ||
                    (taskPriority === "imp_urg" && (!task.important || !task.urgent)) ||
                    (taskPriority === "none" && (task.important || task.urgent))
                ) {
                    continue;
                }

                const taskDate = getTaskDate(task, taskStatus);
                if (!isWithinTimeSpan(taskDate, timeSpan, fromDate, tillDate, precomputedDates)) {
                    continue;
                }

                allTasks.push(buildExportTaskRecord(task, noteHandleG, dwFormat !== "new"));
            }
        }

        const results = sortTasksByStatus(allTasks, taskStatus);
        const { YYMMDD, HHMMSS } = getReportTimestamp();
        const filename = `TM_Filter_Report_${YYMMDD}_${HHMMSS}`;

        if (dwFormat === "new") {
            let resultText = results
                .map((task) => {
                    const statusField = taskStatus === "completed" ? task.completedAtz :
                        taskStatus === "dismissed" ? task.dismissedAtz :
                            taskStatus === "hidden" ? task.hideUntilz :
                                taskStatus === "starts" ? task.startAtz :
                                    taskStatus === "ends" ? task.endAtz : null;

                    const emojis = `${task.important ? "⭐" : ""} ${task.urgent ? "⚠️" : ""}`.trim();
                    return `- [${statusField}] (${task.notename}) ${emojis} ${task.content}`;
                })
                .join("\n");

            resultText += `\n>**Decode:** [Time], (Note), Priority Icon, Task Content`;
            resultText += `\n>**Priority Icon:** ⭐ - Important. ⚠️ - Urgent\n`;
            resultText += `
### Readme! - <mark>Task Manager - Filter Report - Summary!</mark> <!-- {"collapsed":true} -->
> **Tag/s OR:** ${tagNamesOr}
> **Tag/s AND:** ${tagNamesAnd}
> **Time Span:** ${timeSpan}
> **Custom Time Span:** ${fromDate} - **Time Span:** ${tillDate}
> **Time Status:** ${taskStatus}
> **Time Priority:** ${taskPriority}
> **Download/Output Format:** ${dwFormat}
> **Generated At:** ${YYMMDD}_${HHMMSS}

---
`;

            await createAndOpenReportNote(app, filename, resultText);
        } else {
            downloadResults(results, dwFormat);
        }
    } catch (error) {
        console.error("Failed to generate filtered summary report:", error);
        alertUser(app, "Failed to generate filtered summary report. Check the console for details.");
    }
}
