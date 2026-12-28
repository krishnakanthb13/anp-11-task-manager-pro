import { MISSING_PROGRESS_SECTION_ALERT } from "../constants/reportConfig.js";
import {
    alertUser,
    getEmojiSetting,
    getNoteTasks,
    getProgressSection,
    replaceProgressSection,
} from "../amplenoteApi.js";
import {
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
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} noteUUID - UUID of the active note.
 * @returns {Promise<void>}
 */
export async function handleNoteProgress(app, noteUUID) {
    const section = await getProgressSection(app);

    if (section === undefined) {
        alertUser(app, MISSING_PROGRESS_SECTION_ALERT);
        return;
    }

    const taskAll = await getNoteTasks(app, noteUUID, { includeDone: true });
    const { completed, dismissed, pending } = categorizeTasks(taskAll);

    const Completed = completed
        .sort((a, b) => sortByTimestamp(a, b, "completedAt"))
        .map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Completed At: ${formatUnixTimestamp(task.completedAt)}`);

    const Dismissed = dismissed
        .sort((a, b) => sortByTimestamp(a, b, "dismissedAt"))
        .map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Dismissed At: ${formatUnixTimestamp(task.dismissedAt)}`);

    const Pending = pending
        .sort((a, b) => sortByTimestamp(a, b, "startAt"))
        .map(formatPendingTask);

    const CompletedTasksDisplay = Completed.length > 0 ? Completed.join("\n") : "No tasks have been completed yet.";
    const DismissedTasksDisplay = Dismissed.length > 0 ? Dismissed.join("\n") : "No tasks have been dismissed yet.";
    const PendingTasksDisplay = Pending.length > 0 ? Pending.join("\n") : "No tasks is pending.";

    const allTaskCategorized = `<mark>Task Summary:</mark>\n*<mark>Pending Tasks: #${Pending.length}</mark>*\n${PendingTasksDisplay}\n*<mark>Completed Tasks: #${Completed.length}</mark>*\n${CompletedTasksDisplay}\n*<mark>Dismissed Tasks: #${Dismissed.length}</mark>*\n${DismissedTasksDisplay}`.trim();

    const taskAllN = taskAll.length;
    const taskCompletedPercent = taskAllN > 0
        ? Math.round((1 - pending.length / taskAllN) * 100)
        : 0;

    const selectedSet = getEmojiSetting(app);
    const taskProgress = getTaskProgressBar(taskCompletedPercent, selectedSet);

    const allTaskCategorizedz = `
[Categorized Task: List View!][^CTLV]
[^CTLV]: []()${allTaskCategorized}
`;

    return replaceProgressSection(app, `${taskProgress}\n${allTaskCategorizedz}`, section);
}
