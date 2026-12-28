import { CANCELLED_MESSAGE } from "../constants/reportConfig.js";
import {
    alertUser,
    collectTasksFromNotes,
    createAndOpenReportNote,
    getFilteredNotesByTags,
    promptCustomDates,
    promptFilteredReport,
    setPluginStatus,
} from "../amplenoteApi.js";
import {
    buildExportTaskRecord,
    downloadResults,
    formatDate,
    getReportTimestamp,
    getTaskDate,
    getTaskStatus,
    isWithinTimeSpan,
    parseCustomDate,
    sortTasksByStatus,
} from "../utils/index.js";

const ALLOWED_OUTPUT_FORMATS = ["new", "download_md", "download_csv", "download_txt", "download_json"];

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
            await alertUser(app, CANCELLED_MESSAGE);
            return;
        }

        const [tagNamesOr, tagNamesAnd, timeSpan, taskStatus, taskPriority, dwFormat] = result;
        const today = new Date();
        let fromDate, tillDate;
        let fromParsedDate = null;
        let tillParsedDate = null;

        if (!dwFormat) {
            await alertUser(app, "Note: Select any one of the Download/Output Formats.");
            return;
        }
        if (!ALLOWED_OUTPUT_FORMATS.includes(dwFormat)) {
            await alertUser(app, "Unknown output method selected.");
            return;
        }

        if (timeSpan === "custom") {
            const resultDate = await promptCustomDates(app, formatDate(today));

            if (!resultDate) {
                await alertUser(app, CANCELLED_MESSAGE);
                return;
            }

            [fromDate, tillDate] = resultDate;

            if (!fromDate || !tillDate) {
                await alertUser(app, "Note: Select both the Date conditions.");
                return;
            }

            fromDate = String(fromDate).trim();
            tillDate = String(tillDate).trim();
            fromParsedDate = parseCustomDate(fromDate);
            tillParsedDate = parseCustomDate(tillDate);

            if (!fromParsedDate || !tillParsedDate) {
                await alertUser(
                    app,
                    "Invalid date format. Use dd-MMM-yyyy (for example, 21-Nov-2024) for both the From and Till dates."
                );
                return;
            }
            if (fromParsedDate.getTime() > tillParsedDate.getTime()) {
                await alertUser(app, "The From Date must be on or before the Till Date.");
                return;
            }
        }

        const precomputedDates = {
            now: today,
            fromParsedDate,
            tillParsedDate,
        };

        setPluginStatus(app, "Collecting filtered tasks…");
        const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
        const { items, failedCount } = await collectTasksFromNotes(app, notesG, { includeDone: true });
        if (failedCount > 0) {
            console.warn(`Skipped ${failedCount} note(s) whose tasks could not be read.`);
        }

        const allTasks = [];
        for (const { note, tasks } of items) {
            for (const task of tasks) {
                const status = getTaskStatus(task);
                if (
                    (taskStatus === "completed" && status !== "completed") ||
                    (taskStatus === "dismissed" && status !== "dismissed") ||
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

                allTasks.push(buildExportTaskRecord(task, note, true));
            }
        }

        const results = sortTasksByStatus(allTasks, taskStatus);
        if (results.length === 0) {
            await alertUser(app, "No tasks matched the selected filters.");
            return;
        }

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
> **Custom Time Span:** ${fromDate} - **Till Date:** ${tillDate}
> **Time Status:** ${taskStatus}
> **Task Priority:** ${taskPriority}
> **Download/Output Format:** ${dwFormat}
> **Generated At:** ${YYMMDD}_${HHMMSS}

---
`;

            await createAndOpenReportNote(app, filename, resultText);
        } else {
            const downloaded = downloadResults(results, dwFormat);
            if (!downloaded) {
                await alertUser(app, "Could not generate the filtered report export.");
            }
        }
    } catch (error) {
        console.error("Failed to generate filtered summary report:", error);
        await alertUser(app, "Failed to generate filtered summary report. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
