export const REPORT_TAG = "-reports/-task-manager";
export const AMPLENOTE_NOTE_BASE_URL = "https://www.amplenote.com/notes/";
export const PROGRESS_SECTION_HEADING = "Progress";
export const PROGRESS_SECTION_TEMPLATE = "## Progress\n\n\n---\n";
export const PROGRESS_SECTION_WAIT_MS = 2000;
export const DEFAULT_EXPORT_FILENAME = "Task Manager Pro - Export";
export const CANCELLED_MESSAGE = "Operation has been cancelled. Tata! Bye Bye! Cya!";
export const MAX_REPORT_CONTENT_LENGTH = 100000;
export const REPORT_TRUNCATION_NOTICE = `\n\n> **Report truncated:** Generated content exceeded Amplenote's 100,000-character note content limit. Narrow the filters or run the report on a smaller scope for complete results.\n`;

export const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const MISSING_PROGRESS_SECTION_ALERT = `Please create a 'Progress' section.
      """"""
      ### Progress
      ---
      """"""
      - Separate it with a triple line break '---'
      (Or else anything under the heading will be erased!)`;

export const HORIZONTAL_LINE = `

---

`;

export const ACTIVE_TASKS_README = `
# Readme! - <mark>Task Manager — Active Tasks</mark> <!-- {"collapsed":true} -->
- Notes with **at least one pending (uncompleted) task**. Click any note link to preview/open it (run \`Note!\` inside a note for a detailed categorized progress view).
- **Legend:** \`❗ Pending\` · \`✔️ Completed\` · \`✖️ Dismissed\` · \`🔢 Total Score\` (sum across all tasks in the note) · \`✒️ Add your comments\`
- **Tip:** Run \`Report Active Tasks!\` weekly/monthly for snapshots, or use \`Viewer! (Full Screen)\` for live browsing.
${HORIZONTAL_LINE}
`;

export const FINISHED_TASKS_README = `
# Readme! - <mark>Task Manager — Finished Tasks</mark> <!-- {"collapsed":true} -->
- Notes with **zero pending tasks** and **at least one completed or dismissed task**. Click any note link to preview/open it (run \`Note!\` inside a note for a detailed categorized progress view).
- **Legend:** \`❗ Pending\` · \`✔️ Completed\` · \`✖️ Dismissed\` · \`🔢 Total Score\` (sum across all tasks in the note) · \`✒️ Add your comments\`
- **Tip:** Run \`Report Finished Tasks!\` weekly/monthly to review completed work, or use \`Viewer! (Full Screen)\` for live browsing.
${HORIZONTAL_LINE}
`;

export const TREND_OVER_DATES_README = `
# Readme! - <mark>Task Manager — Tasks Trend</mark> <!-- {"collapsed":true} -->
- Daily task metrics for notes with at least one completed or dismissed task, sorted and pivoted by **date + status**. Add your own comments here for reference.
- **Tip:** Run \`Trend Over Dates!\` weekly/monthly to track progress over time, or use \`Viewer! (Full Screen)\` for live task inspection.
- **Visualization:** Use my [Graph Utility Plugin](https://www.amplenote.com/plugins/sDBcbBrdEhAuerZ5HzLyaTn5) (**Viewer!** option) to chart daily task counts and scores over time.
${HORIZONTAL_LINE}
`;

export const EISENHOWER_MATRIX_README = `
# Readme! - <mark>Task Manager — Eisenhower Matrix</mark> <!-- {"collapsed":true} -->
- Pending tasks across your notes grouped into all four Eisenhower quadrants. Click any note link to preview/open it (run \`Note!\` inside a note for a detailed categorized progress view).
- **Legend:** \`🔥 Important & Urgent\` · \`⚡ Important, Not Urgent\` · \`⚾ Not Important, Urgent\` · \`🗑️ Not Important & Not Urgent\` · \`🔢 Total Score\` (pending tasks) · \`✒️ Add your comments\`
- **Tip:** Run \`Eisenhower Matrix!\` weekly/monthly to prioritize, or use \`Viewer! (Full Screen)\` for live filtering. Learn more about the [Eisenhower Method](https://public.amplenote.com/Eu8Azcoih6NaU2r4pebHHaP3).
${HORIZONTAL_LINE}
`;
