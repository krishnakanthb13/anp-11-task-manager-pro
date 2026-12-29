import {
    MISSING_PROGRESS_SECTION_ALERT,
    PROGRESS_SECTION_WAIT_MS,
} from "../constants/reportConfig.js";
import {
    alertUser,
    getEmojiSetting,
    getNoteTasks,
    getProgressSection,
    hasProgressSectionDivider,
    insertProgressSection,
    replaceProgressSection,
    setPluginStatus,
} from "../amplenoteApi.js";
import {
    calculateCompletionPercent,
    categorizeTasks,
    cleanTaskContentForFootnote,
    formatPendingTask,
    formatUnixTimestamp,
    getTaskProgressBar,
    sortByTimestamp,
} from "../utils/index.js";

/**
 * Update the current note's "Progress" section with a completion bar and
 * categorized footnote list of pending, completed, and dismissed tasks.
 * If no "Progress" section exists, inserts `## Progress` with two blank lines
 * and `---`, waits briefly for Amplenote to index the section, and then updates it.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - UUID of the active note.
 * @returns {Promise<void>}
 */
export async function handleNoteProgress(app, noteUUID) {
    try {
        const targetUUID = noteUUID || app?.context?.noteUUID;
        let section = await getProgressSection(app, targetUUID);

        if (section === undefined) {
            setPluginStatus(app, "Creating Progress section…");
            await insertProgressSection(app, targetUUID);
            await new Promise((resolve) => setTimeout(resolve, PROGRESS_SECTION_WAIT_MS));
            section = await getProgressSection(app, targetUUID);
            if (section === undefined) {
                await alertUser(app, MISSING_PROGRESS_SECTION_ALERT);
                return;
            }
        } else {
            const hasDivider = await hasProgressSectionDivider(app, targetUUID);
            if (!hasDivider) {
                await alertUser(app, MISSING_PROGRESS_SECTION_ALERT);
                return;
            }
        }

        const taskAll = await getNoteTasks(app, targetUUID, { includeDone: true });
        const { completed, dismissed, pending } = categorizeTasks(taskAll);

        const Completed = [...completed]
            .sort((a, b) => sortByTimestamp(a, b, "completedAt"))
            .map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Completed At: ${formatUnixTimestamp(task.completedAt)}`);

        const Dismissed = [...dismissed]
            .sort((a, b) => sortByTimestamp(a, b, "dismissedAt"))
            .map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Dismissed At: ${formatUnixTimestamp(task.dismissedAt)}`);

        const Pending = [...pending]
            .sort((a, b) => sortByTimestamp(a, b, "startAt"))
            .map(formatPendingTask);

        const CompletedTasksDisplay = Completed.length > 0 ? Completed.join("\n") : "No tasks have been completed yet.";
        const DismissedTasksDisplay = Dismissed.length > 0 ? Dismissed.join("\n") : "No tasks have been dismissed yet.";
        const PendingTasksDisplay = Pending.length > 0 ? Pending.join("\n") : "No tasks are pending.";

        const allTaskCategorized = `<mark>Task Summary:</mark>\n*<mark>Pending Tasks: #${Pending.length}</mark>*\n${PendingTasksDisplay}\n*<mark>Completed Tasks: #${Completed.length}</mark>*\n${CompletedTasksDisplay}\n*<mark>Dismissed Tasks: #${Dismissed.length}</mark>*\n${DismissedTasksDisplay}`.trim();

        const taskCompletedPercent = calculateCompletionPercent(taskAll);
        const selectedSet = getEmojiSetting(app);
        const taskProgress = getTaskProgressBar(taskCompletedPercent, selectedSet);

        const allTaskCategorizedz = `
[Categorized Task: List View!][^CTLV]
[^CTLV]: []()${allTaskCategorized}
`;

        const replaced = await replaceProgressSection(
            app,
            `${taskProgress}\n${allTaskCategorizedz}`,
            section,
            targetUUID
        );
        if (replaced === false) {
            console.warn(
                "app.replaceNoteContent returned false for the Progress section; content may still have been updated."
            );
        }
    } catch (error) {
        console.error("Failed to update note progress:", error);
        await alertUser(app, "Failed to update note progress. Check the console for details.");
    } finally {
        setPluginStatus(app, "");
    }
}
