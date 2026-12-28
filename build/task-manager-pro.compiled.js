(() => {
// anp-11-task-manager-pro/lib/constants/reportConfig.js
var REPORT_TAG = "-reports/-task-manager";
var AMPLENOTE_NOTE_BASE_URL = "https://www.amplenote.com/notes/";
var PROGRESS_SECTION_HEADING = "Progress";
var DEFAULT_EXPORT_FILENAME = "Task Manager Pro - Export";
var CANCELLED_MESSAGE = "Operation has been cancelled. Tata! Bye Bye! Cya!";
var MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
var MISSING_PROGRESS_SECTION_ALERT = `Please create a 'Progress' section.
      """"""
      ### Progress
      ---
      """"""
      - Separate it with a triple line break '---'
      (Or else anything under the heading will be erased!)`;
var HORIZONTAL_LINE = `

---

`;
var ACTIVE_TASKS_README = `
# Readme! - <mark>Task Manager - Active Tasks!</mark> <!-- {"collapsed":true} -->
- Below are list of Notes with respective Details, having at least one Pending or Un-completed Task in the Note.
- By clicking on the Note Link, the Pop-down window opens up displaying the Note content.
	- (You can add the \`Task Manager: Note\` into those pages too to get a detailed \`Categorized Task: List View!\`)
- You can add your Comments to this page for your reference!
- <mark>Tip:</mark> You can generate, \`Task Manager Pro: R-Active!\` once in a week/month and organize your Task respectively.
- <mark>Legends:</mark> \`\u2757 (Pending Tasks), \u2714\uFE0F (Completed Tasks), \u2716\uFE0F (Dismissed Tasks), \u{1F522} (Total Task Score), \u2712\uFE0F (Add your Comments).\`
${HORIZONTAL_LINE}
`;
var FINISHED_TASKS_README = `
# Readme! - <mark>Task Manager - Finished Tasks!</mark> <!-- {"collapsed":true} -->
- Below are list of Notes with respective Details, having no Pending or Un-completed Task, but has at least one Completed or Dismissed Task in the Note.
- By clicking on the Note Link, the Pop-down window opens up displaying the Note content.
	- (You can add the \`Task Manager: Note\` into those pages too to get a detailed \`Categorized Task: List View!\`)
- You can add your Comments to this page for your reference!
- <mark>Tip:</mark> You can generate, \`Task Manager Pro: R-Finished!\` once in a week/month and organize your Task respectively.
- <mark>Legends:</mark> \`\u2757 (Pending Tasks), \u2714\uFE0F (Completed Tasks), \u2716\uFE0F (Dismissed Tasks), \u{1F522} (Total Task Score), \u2712\uFE0F (Add your Comments).\`
${HORIZONTAL_LINE}
`;
var TREND_OVER_DATES_README = `
# Readme! - <mark>Task Manager - Tasks Trend!</mark> <!-- {"collapsed":true} -->
- Below are list of Task Metrics based on Date, having at least one Completed or Dismissed Task in the Note. Sorted and Pivoted by Date + Status.
- You can add your Comments to this page for your reference!
- <mark>Tip:</mark> You can generate, \`Task Manager Pro: Trend!\` once in a week/month and organize your Task respectively.
- <mark>Visualization:</mark> Using my [Graph Utility Plugin](https://www.amplenote.com/plugins/sDBcbBrdEhAuerZ5HzLyaTn5) - **Viewer!** Option, You can Visualize the Trend over the period of time, for task count and task score gained on a particular day.
${HORIZONTAL_LINE}
`;
var EISENHOWER_MATRIX_README = `
# Readme! - <mark>Task Manager - Eisenhower Matrix!</mark> <!-- {"collapsed":true} -->
- Below are list of Notes with respective Details, having at least one Pending or Un-completed Task in the Note, w/ tasks Important OR Urgent Options are selected.
- By clicking on the Note Link, the Pop-down window opens up displaying the Note content.
	- (You can add the \`Task Manager: Note\` into those pages too to get a detailed \`Categorized Task: List View!\`)
- You can add your Comments to this page for your reference!
- <mark>Tip:</mark> You can generate, \`Task Manager Pro: E.M.!\` once in a week/month and organize your Task respectively.
- <mark>Legends:</mark> \`\u{1F525} (Important and urgent), \u26A1 (Important but not urgent), \u26BE (Not important but urgent), \u{1F5D1}\uFE0F (Not important and not urgent), \u{1F522} (Total Task Score), \u2712\uFE0F (Add your Comments).\`
	- Learn more on [Eisenhower Method](https://public.amplenote.com/Eu8Azcoih6NaU2r4pebHHaP3).
${HORIZONTAL_LINE}
`;

// anp-11-task-manager-pro/lib/constants/viewerConfig.js
var VIEWER_CACHE_KEYS = {
  TAG_INDEX: "ANP_TaskMgr_TagCache_v1",
  PREFS: "ANP_TaskMgr_Prefs_v1"
};
var VIEWER_SCAN_BATCH_SIZE = 10;
var VIEWER_THEMES = [
  { id: "light", name: "Clean Daylight", icon: "\u2600\uFE0F", type: "light" },
  { id: "sepia", name: "Sepia Parchment", icon: "\u{1F4DC}", type: "light" },
  { id: "matcha", name: "Matcha Latte", icon: "\u{1F375}", type: "light" },
  { id: "nord-light", name: "Nord Frost", icon: "\u{1F9CA}", type: "light" },
  { id: "midnight", name: "Midnight Slate", icon: "\u{1F30C}", type: "dark" },
  { id: "nord", name: "Nord Arctic", icon: "\u2744\uFE0F", type: "dark" },
  { id: "dracula", name: "Dracula Neo", icon: "\u{1F9DB}", type: "dark" },
  { id: "emerald", name: "Emerald Forest", icon: "\u{1F332}", type: "dark" }
];
var DEFAULT_VIEWER_PREFS = {
  theme: "light",
  density: "cozy",
  tagMode: "free",
  noteStatusFilter: "all",
  noteSortMode: "pending_desc",
  taskSortMode: "none",
  dateFormat: "YYYY-MM-DD",
  expandCardInfo: false,
  sidebarVisible: true
};

// anp-11-task-manager-pro/lib/utils/dateUtils.js
function formatUnixTimestamp(unixTimestamp) {
  const date = new Date(unixTimestamp * 1e3);
  return date.toISOString().slice(0, 19).replace("T", " ");
}
function formatTimestamp(timestamp) {
  if (!timestamp) {
    return "Not Set!";
  }
  const date = new Date(timestamp * 1e3);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${month}/${day}/${year} at ${hours}:${minutes}:${seconds}`;
}
function formatDate(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}
function parseCustomDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const [day, monthStr, year] = parts;
  const month = MONTH_NAMES.indexOf(monthStr);
  if (month === -1) return null;
  const parsed = new Date(Number(year), month, Number(day));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
function isWithinTimeSpan(taskDate, timeSpan, fromDate, tillDate, precomputed = {}) {
  if (!taskDate) return false;
  const taskTime = new Date(taskDate * 1e3);
  const now = precomputed.now ?? /* @__PURE__ */ new Date();
  const fromParsedDate = precomputed.fromParsedDate !== void 0 ? precomputed.fromParsedDate : timeSpan === "custom" ? parseCustomDate(fromDate) : null;
  const tillParsedDate = precomputed.tillParsedDate !== void 0 ? precomputed.tillParsedDate : timeSpan === "custom" ? parseCustomDate(tillDate) : null;
  switch (timeSpan) {
    case "today":
      return taskTime.toDateString() === now.toDateString();
    case "yesterday": {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      return taskTime.toDateString() === yesterday.toDateString();
    }
    case "thisweek": {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      return taskTime >= startOfWeek && taskTime <= now;
    }
    case "lastweek": {
      const lastWeekStart = new Date(now);
      lastWeekStart.setDate(now.getDate() - now.getDay() - 7);
      const lastWeekEnd = new Date(lastWeekStart);
      lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
      return taskTime >= lastWeekStart && taskTime <= lastWeekEnd;
    }
    case "thismonth": {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return taskTime >= startOfMonth && taskTime <= now;
    }
    case "lastmonth": {
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      return taskTime >= lastMonthStart && taskTime <= lastMonthEnd;
    }
    case "custom":
      if (!fromParsedDate || !tillParsedDate) return false;
      return taskTime >= fromParsedDate && taskTime <= tillParsedDate;
    case "all":
      return true;
    default:
      return false;
  }
}
function formatTrendDate(unixTimestamp) {
  return new Date(unixTimestamp * 1e3).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "");
}
function getReportTimestamp(date = /* @__PURE__ */ new Date()) {
  const YYMMDD = date.toISOString().slice(2, 10).replace(/-/g, "");
  const HHMMSS = date.toTimeString().slice(0, 8).replace(/:/g, "");
  return { YYMMDD, HHMMSS };
}

// anp-11-task-manager-pro/lib/utils/taskUtils.js
function sortByTimestamp(a, b, key) {
  return (a[key] || 0) - (b[key] || 0);
}
function getTaskDate(task, status) {
  switch (status) {
    case "completed":
      return task.completedAt;
    case "dismissed":
      return task.dismissedAt;
    case "hidden":
      return task.hideUntil;
    case "starts":
      return task.startAt;
    case "ends":
      return task.endAt;
    default:
      return null;
  }
}
function sortTasksByStatus(tasks, taskStatus) {
  return tasks.sort((a, b) => {
    const taskDateA = getTaskDate(a, taskStatus);
    const taskDateB = getTaskDate(b, taskStatus);
    if (taskDateA && taskDateB) {
      return taskDateA - taskDateB;
    } else if (taskDateA) {
      return -1;
    } else if (taskDateB) {
      return 1;
    }
    return 0;
  });
}
function formatTaskRepeat(repeatInfo) {
  if (!repeatInfo || typeof repeatInfo !== "string") {
    return "Not Available";
  }
  const lines = repeatInfo.split("\n").map((line) => line.trim());
  const dtstartLine = lines[0];
  const rruleLine = lines[1];
  if (!dtstartLine?.startsWith("DTSTART:") || !rruleLine?.startsWith("RRULE:FREQ=")) {
    return "Not Available";
  }
  const dtstart = dtstartLine.substring(8);
  if (dtstart.length < 14) {
    return "Not Available";
  }
  const year = dtstart.substring(0, 4);
  const month = dtstart.substring(4, 6);
  const day = dtstart.substring(6, 8);
  const hours = dtstart.substring(8, 10);
  const minutes = dtstart.substring(10, 12);
  const seconds = dtstart.substring(12, 14);
  const formattedDate = `${month}/${day}/${year}`;
  const formattedTime = `${hours}:${minutes}:${seconds}`;
  const rrule = rruleLine.substring(11);
  const repeatFrequency = rrule.toUpperCase();
  return `${repeatFrequency.charAt(0).toUpperCase() + repeatFrequency.slice(1).toLowerCase()} Starts At: ${formattedDate} at ${formattedTime}`;
}
function cleanTaskContentForFootnote(content) {
  return (content ?? "").replace(/\n/g, "").replace(/\[\^?\d*\]:?\s?\[.*?\]\(\)/g, "").replace(/\s+/g, " ");
}
function sanitizeTaskContent(content) {
  return (content ? content : "No Task Content").replace(/\n/g, " ").replace(/\*\*|~~/g, "").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "");
}
function sanitizeNoteName(name) {
  return (name ? name : "Untitled Note").replace(/[^a-zA-Z0-9 ]/g, "");
}
function formatPendingTask(task) {
  const importantText = task.important ? "Important" : "";
  const urgentText = task.urgent ? "Urgent" : "";
  const startAtText = task.startAt ? formatUnixTimestamp(task.startAt) : "Not Asigned";
  const additionalInfo = [startAtText, importantText, urgentText].filter(Boolean).join(", ");
  return `Task: ${cleanTaskContentForFootnote(task.content)}, Start At: ` + (additionalInfo ? `${additionalInfo}` : "");
}
function buildExportTaskRecord(task, noteHandle, sanitize = true) {
  return {
    content: sanitize ? sanitizeTaskContent(task.content) : task.content,
    notename: sanitize ? sanitizeNoteName(noteHandle.name) : noteHandle.name,
    noteurl: `${AMPLENOTE_NOTE_BASE_URL}${noteHandle.uuid}`,
    tags: `${noteHandle.tags}`,
    startAtz: `${formatTimestamp(task.startAt)}`,
    hideUntilz: `${formatTimestamp(task.hideUntil)}`,
    endAtz: `${formatTimestamp(task.endAt)}`,
    completedAtz: `${formatTimestamp(task.completedAt)}`,
    dismissedAtz: `${formatTimestamp(task.dismissedAt)}`,
    repeatz: `${formatTaskRepeat(task.repeat)}`,
    startAt: task.startAt ?? null,
    hideUntil: task.hideUntil ?? null,
    endAt: task.endAt ?? null,
    completedAt: task.completedAt ?? null,
    dismissedAt: task.dismissedAt ?? null,
    repeat: task.repeat ?? null,
    important: task.important ?? null,
    urgent: task.urgent ?? null,
    score: task.score ?? null,
    uuid: task.uuid ?? null,
    noteUUID: task.noteUUID ?? null
  };
}
function categorizeTasks(taskAll) {
  const completed = taskAll.filter((task) => task.completedAt);
  const dismissed = taskAll.filter((task) => task.dismissedAt);
  const pending = taskAll.filter((task) => !task.completedAt && !task.dismissedAt);
  return { completed, dismissed, pending };
}
function calculateTotalScore(taskAll) {
  return parseFloat(taskAll.reduce((sum, task) => sum + (task.score || 0), 0).toFixed(2));
}
function classifyEisenhowerQuadrants(taskAll) {
  const importantAndUrgent = [];
  const importantNotUrgent = [];
  const notImportantButUrgent = [];
  const notImportantNotUrgent = [];
  for (const task of taskAll) {
    if (task.important && task.urgent) {
      importantAndUrgent.push(task);
    } else if (task.important && !task.urgent) {
      importantNotUrgent.push(task);
    } else if (!task.important && task.urgent) {
      notImportantButUrgent.push(task);
    } else if (!task.important && !task.urgent) {
      notImportantNotUrgent.push(task);
    }
  }
  return {
    importantAndUrgent,
    importantNotUrgent,
    notImportantButUrgent,
    notImportantNotUrgent
  };
}
function sortNotesByTagsAndName(notes) {
  return notes.sort((a, b) => {
    const tagsA = (a.tags ?? []).join(", ");
    const tagsB = (b.tags ?? []).join(", ");
    const tagCompare = tagsA.localeCompare(tagsB);
    if (tagCompare !== 0) return tagCompare;
    const nameA = a.name || "";
    const nameB = b.name || "";
    return nameA.localeCompare(nameB);
  });
}
function sortNotesByNameAsc(notes) {
  return notes.sort((a, b) => {
    const nameA = (a.name || "").toUpperCase();
    const nameB = (b.name || "").toUpperCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });
}

// anp-11-task-manager-pro/lib/utils/viewerUtils.js
function buildTagIndexFromNotes(notes) {
  const tagCounts = /* @__PURE__ */ new Map();
  let untaggedCount = 0;
  for (const note of notes || []) {
    const noteTags = Array.isArray(note?.tags) ? [...new Set(note.tags.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()))] : [];
    if (noteTags.length === 0) {
      untaggedCount += 1;
      continue;
    }
    for (const tag of noteTags) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }
  const tags = Array.from(tagCounts.entries()).map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag));
  return {
    totalNotes: Array.isArray(notes) ? notes.length : 0,
    untaggedCount,
    tags
  };
}
function getEisenhowerBadge(task) {
  const imp = Boolean(task?.important);
  const urg = Boolean(task?.urgent);
  if (imp && urg) return { key: "imp_urg", label: "Imp & Urg" };
  if (imp) return { key: "imp", label: "Important" };
  if (urg) return { key: "urg", label: "Urgent" };
  return { key: "none", label: "None" };
}
function normalizeTaskForViewer(task) {
  const status = task?.completedAt ? "completed" : task?.dismissedAt ? "dismissed" : "pending";
  const badge = getEisenhowerBadge(task);
  return {
    uuid: task?.uuid || "",
    noteUUID: task?.noteUUID || "",
    content: typeof task?.content === "string" ? task.content : "",
    status,
    score: Number(task?.score) || 0,
    important: Boolean(task?.important),
    urgent: Boolean(task?.urgent),
    eisenhower: badge.key,
    eisenhowerLabel: badge.label,
    startAt: task?.startAt ?? null,
    endAt: task?.endAt ?? null,
    hideUntil: task?.hideUntil ?? null,
    completedAt: task?.completedAt ?? null,
    dismissedAt: task?.dismissedAt ?? null,
    repeat: task?.repeat ? formatTaskRepeat(task.repeat) : ""
  };
}
function summarizeNoteTasks(note, tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  if (list.length === 0) {
    return null;
  }
  const { completed, dismissed, pending } = categorizeTasks(list);
  const total = list.length;
  const finished = completed.length + dismissed.length;
  const progressPct = total > 0 ? Math.round(finished / total * 100) : 0;
  const totalScore = calculateTotalScore(list);
  return {
    uuid: note.uuid,
    name: note.name || "Untitled Note",
    tags: Array.isArray(note.tags) ? note.tags : [],
    total,
    pending: pending.length,
    completed: completed.length,
    dismissed: dismissed.length,
    progressPct,
    totalScore,
    isFinished: pending.length === 0,
    tasks: list.map(normalizeTaskForViewer)
  };
}

// anp-11-task-manager-pro/lib/amplenoteApi.js
function alertUser(app, message) {
  return app.alert(message);
}
function getEmojiSetting(app) {
  return app.settings["Emoji"] || "default";
}
async function getProgressSection(app) {
  try {
    const sections = await app.getNoteSections({ uuid: app.context.noteUUID });
    return sections.find((section) => section.heading?.text === PROGRESS_SECTION_HEADING);
  } catch (error) {
    console.error("Failed to fetch note sections:", error);
    throw error;
  }
}
async function getNoteTasks(app, noteUUID, options) {
  try {
    if (options) {
      return await app.getNoteTasks({ uuid: noteUUID }, options);
    }
    return await app.getNoteTasks({ uuid: noteUUID });
  } catch (error) {
    console.error(`Failed to fetch tasks for note ${noteUUID}:`, error);
    throw error;
  }
}
async function replaceProgressSection(app, content, section) {
  try {
    return await app.replaceNoteContent({ uuid: app.context.noteUUID }, content, { section });
  } catch (error) {
    console.error("Failed to replace Progress section content:", error);
    throw error;
  }
}
async function getAllNotes(app) {
  try {
    return await app.filterNotes({});
  } catch (error) {
    console.error("Failed to retrieve notes:", error);
    throw error;
  }
}
async function getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd) {
  const tagsArray = tagNamesOr ? tagNamesOr.split(",").map((tag) => tag.trim()).filter(Boolean) : [];
  const notesByUuid = /* @__PURE__ */ new Map();
  const addNotes = (notes) => {
    for (const note of notes) {
      if (note?.uuid && !notesByUuid.has(note.uuid)) {
        notesByUuid.set(note.uuid, note);
      }
    }
  };
  try {
    if (tagsArray.length > 0 || tagNamesAnd) {
      for (const tag of tagsArray) {
        addNotes(await app.filterNotes({ tag }));
      }
      if (tagNamesAnd) {
        addNotes(await app.filterNotes({ tag: tagNamesAnd }));
      }
    } else {
      addNotes(await app.filterNotes({ group: "^vault" }));
    }
  } catch (error) {
    console.error("Failed to filter notes by tags:", error);
    throw error;
  }
  return sortNotesByNameAsc(Array.from(notesByUuid.values()));
}
async function createAndOpenReportNote(app, filename, content) {
  try {
    const noteUUIDNew = await app.createNote(`${filename}`, [REPORT_TAG]);
    await app.insertContent({ uuid: noteUUIDNew }, content);
    await app.navigate(`${AMPLENOTE_NOTE_BASE_URL}${noteUUIDNew}`);
    return noteUUIDNew;
  } catch (error) {
    console.error(`Failed to create report note "${filename}":`, error);
    throw error;
  }
}
function promptExtractReport(app) {
  return app.prompt(
    "Select Details on which you want to Download Extract Report on.",
    {
      inputs: [
        {
          label: "Select Tags [OR] (Each tag is searched separately)",
          type: "tags",
          limit: 10,
          placeholder: "Enter tag/'s' (Max 10)"
        },
        {
          label: "Select Tags [AND] (Combined tag is searched)",
          type: "tags",
          limit: 10,
          placeholder: "Enter tag/'s' (Max 10)"
        },
        {
          label: "Select the Download Format",
          type: "radio",
          options: [
            { label: "Download as markdown Table", value: "download_md" },
            { label: "Download as CSV (Recommended)", value: "download_csv" },
            { label: "Download as TXT", value: "download_txt" },
            { label: "Download as JSON", value: "download_json" }
          ]
        }
      ]
    }
  );
}
function promptFilteredReport(app) {
  return app.prompt(
    "Select Details on which you want a Filtered Report - Summary Extract Report on. Note: If Tag selection is not made, all the Notes will be considered.",
    {
      inputs: [
        {
          label: "Select Tags [OR] (Each tag is searched separately)",
          type: "tags",
          limit: 10,
          placeholder: "Enter tag/'s' (Max 10)"
        },
        {
          label: "Select Tags [AND] (Combined tag is searched)",
          type: "tags",
          limit: 10,
          placeholder: "Enter tag/'s' (Max 10)"
        },
        {
          label: "Select the Time Duration",
          type: "select",
          options: [
            { label: "Today", value: "today" },
            { label: "Yesterday", value: "yesterday" },
            { label: "This Week", value: "thisweek" },
            { label: "Last Week", value: "lastweek" },
            { label: "This Month", value: "thismonth" },
            { label: "Last Month", value: "lastmonth" },
            { label: "ALL", value: "all" },
            { label: "Custom Dates", value: "custom" }
          ],
          value: "today"
        },
        {
          label: "Select the Task Status",
          type: "select",
          options: [
            { label: "Completed", value: "completed" },
            { label: "Dismissed", value: "dismissed" },
            { label: "Hidden", value: "hidden" },
            { label: "Starts", value: "starts" },
            { label: "Ends", value: "ends" }
          ],
          value: "completed"
        },
        {
          label: "Select the Priority",
          type: "select",
          options: [
            { label: "All", value: "all" },
            { label: "None", value: "none" },
            { label: "Important", value: "imp" },
            { label: "Urgent", value: "urg" },
            { label: "Important & Urgent", value: "imp_urg" }
          ],
          value: "all"
        },
        {
          label: "Select the Download/Output Method",
          type: "select",
          options: [
            { label: "Insert into New Note", value: "new" },
            { label: "Download as markdown Table", value: "download_md" },
            { label: "Download as CSV (Recommended)", value: "download_csv" },
            { label: "Download as TXT", value: "download_txt" },
            { label: "Download as JSON", value: "download_json" }
          ],
          value: "new"
        }
      ]
    }
  );
}
function promptCustomDates(app, defaultDateStr) {
  return app.prompt(
    "Select Time Span on which you want a Filtered Report - Summary Extract Report on.",
    {
      inputs: [
        { label: "From Date (Edit the Month/Date/Year)", value: defaultDateStr, type: "string" },
        { label: "Till Date (Edit the Month/Date/Year)", value: defaultDateStr, type: "string" }
      ]
    }
  );
}
function setPluginStatus(app, message) {
  if (typeof app?.context?.setStatus === "function") {
    app.context.setStatus(message);
  }
}
function getPluginUuid(app) {
  return typeof app?.context?.pluginUUID === "string" ? app.context.pluginUUID : "";
}
async function navigateToNote(app, noteUUID) {
  if (!noteUUID || typeof noteUUID !== "string") {
    return;
  }
  await app.navigate(`${AMPLENOTE_NOTE_BASE_URL}${noteUUID}`);
}
async function openTaskViewerEmbed(app, initialArgs = {}) {
  if (typeof app?.openEmbed !== "function") {
    throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
  }
  await app.openEmbed({ view: "fullscreen", ...initialArgs });
  const pluginUUID = getPluginUuid(app);
  if (pluginUUID && typeof app.navigate === "function") {
    try {
      await app.navigate(`https://www.amplenote.com/notes/plugins/${pluginUUID}`);
    } catch (err) {
      console.warn("Optional navigate after openEmbed failed:", err);
    }
  }
}
async function buildTagIndex(app) {
  const notes = await getAllNotes(app);
  const index = buildTagIndexFromNotes(notes);
  return {
    ...index,
    refreshedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function fetchNotesWithTasksForTags(app, params = {}) {
  const tags = Array.isArray(params?.tags) ? params.tags.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim()) : [];
  const mode = params?.mode === "and" ? "and" : params?.mode === "or" ? "or" : "free";
  const includeUntagged = Boolean(params?.includeUntagged);
  let candidateNotes = [];
  if (includeUntagged) {
    const allNotes = await getAllNotes(app);
    candidateNotes = (allNotes || []).filter((n) => !Array.isArray(n?.tags) || n.tags.length === 0);
  } else if (tags.length === 0) {
    candidateNotes = await getFilteredNotesByTags(app, "", "");
  } else if (mode === "and") {
    const combinedTag = tags.join(",");
    candidateNotes = await getFilteredNotesByTags(app, "", combinedTag);
  } else {
    candidateNotes = await getFilteredNotesByTags(app, tags.join(","), "");
  }
  const notesWithTasks = [];
  let failedCount = 0;
  for (let i = 0; i < candidateNotes.length; i += VIEWER_SCAN_BATCH_SIZE) {
    const batch = candidateNotes.slice(i, i + VIEWER_SCAN_BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(async (note) => {
        const tasks = await getNoteTasks(app, note.uuid, { includeDone: true });
        return summarizeNoteTasks(note, tasks);
      })
    );
    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        notesWithTasks.push(result.value);
      } else if (result.status === "rejected") {
        failedCount += 1;
      }
    }
  }
  return {
    notes: sortNotesByNameAsc(notesWithTasks),
    scannedCount: candidateNotes.length,
    failedCount
  };
}
async function fetchTasksForNote(app, noteUUID) {
  if (!noteUUID || typeof noteUUID !== "string") {
    return [];
  }
  const tasks = await getNoteTasks(app, noteUUID, { includeDone: true });
  return (Array.isArray(tasks) ? tasks : []).map(normalizeTaskForViewer);
}

// anp-11-task-manager-pro/lib/constants/emojiSets.js
var EMOJI_SETS = {
  default: ["\u2B1B", "\u{1F7E9}"],
  stars: ["\u2606", "\u2605"],
  circles: ["\u26AA", "\u{1F535}"],
  hearts: ["\u{1F5A4}", "\u2764\uFE0F"],
  fire: ["\u{1F525}", "\u{1F4A5}"],
  custom: ["\u{1F36B}", "\u{1F36C}"],
  moons: ["\u{1F311}", "\u{1F315}"],
  books: ["\u{1F4D6}", "\u{1F4DA}"],
  faces: ["\u{1F610}", "\u{1F601}"],
  trees: ["\u{1F331}", "\u{1F333}"],
  fruits: ["\u{1F34F}", "\u{1F34E}"],
  paws: ["\u{1F43E}", "\u{1F43E}\u{1F43E}"],
  fish: ["\u{1F41F}", "\u{1F420}"],
  sports: ["\u26BD", "\u{1F3C6}"],
  flowers: ["\u{1F338}", "\u{1F339}"],
  diamonds: ["\u{1F48E}", "\u{1F537}"],
  planes: ["\u{1F6EB}", "\u{1F6EC}"],
  clouds: ["\u{1F325}\uFE0F", "\u26C5"],
  arrows: ["\u27A1\uFE0F", "\u2B05\uFE0F"],
  clocks: ["\u{1F570}\uFE0F", "\u23F0"],
  notes: ["\u{1F3B5}", "\u{1F3B6}"],
  pencils: ["\u270F\uFE0F", "\u{1F58A}\uFE0F"]
};

// anp-11-task-manager-pro/lib/utils/progressBar.js
function getTaskProgressBar(taskCompletedPercent, selectedSet = "default") {
  const [emptySymbol, filledSymbol] = EMOJI_SETS[selectedSet] ?? EMOJI_SETS.default;
  const safePercent = Number.isFinite(taskCompletedPercent) ? Math.min(100, Math.max(0, taskCompletedPercent)) : 0;
  const filledCount = Math.floor(safePercent / 10);
  const emptyCount = 10 - filledCount;
  let taskProgress = `[${filledSymbol.repeat(filledCount)}${emptySymbol.repeat(emptyCount)}] ${safePercent}%`;
  if (safePercent === 100) {
    taskProgress += " \u203C";
  }
  return taskProgress;
}

// anp-11-task-manager-pro/lib/utils/exportUtils.js
function neutralizeCsvFormula(value) {
  const str = String(value);
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}
function escapeMarkdownCell(value) {
  return String(value ?? "").replace(/\r?\n/g, " ").replace(/\|/g, "\\|");
}
function toCSV(data) {
  if (!Array.isArray(data) || data.length === 0) return "";
  const headers = Object.keys(data[0]).map((field) => `"${neutralizeCsvFormula(field).replace(/"/g, '""')}"`).join(",");
  const rows = data.map(
    (obj) => Object.values(obj).map((value) => `"${neutralizeCsvFormula(value).replace(/"/g, '""')}"`).join(",")
  );
  return [headers, ...rows].join("\n");
}
function downloadFile(filename, content, contentType) {
  const blob = new Blob([content], { type: contentType });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
function downloadResults(results, dwFormat) {
  if (!Array.isArray(results) || results.length === 0) {
    console.warn("No tasks available to export.");
    return;
  }
  let content = "";
  let filename = DEFAULT_EXPORT_FILENAME;
  let contentType = "text/plain";
  switch (dwFormat) {
    case "download_md": {
      const keys = Object.keys(results[0]);
      const rows = results.map((task) => `| ${Object.values(task).map(escapeMarkdownCell).join(" | ")} |`).join("\n");
      const headers = `| ${keys.map(escapeMarkdownCell).join(" | ")} |`;
      const divider = `| ${keys.map(() => "---").join(" | ")} |`;
      content = `${headers}
${divider}
${rows}`;
      filename += ".md";
      contentType = "text/markdown";
      break;
    }
    case "download_csv":
      content = toCSV(results);
      filename += ".csv";
      contentType = "text/csv";
      break;
    case "download_txt":
      content = results.map((task) => JSON.stringify(task, null, 2)).join("\n\n");
      filename += ".txt";
      break;
    case "download_json":
      content = JSON.stringify(results, null, 2);
      filename += ".json";
      contentType = "application/json";
      break;
    default:
      console.error("Unknown format selected:", dwFormat);
      return;
  }
  downloadFile(filename, content, contentType);
}

// anp-11-task-manager-pro/lib/features/noteProgress.js
async function handleNoteProgress(app, noteUUID) {
  const section = await getProgressSection(app);
  if (section === void 0) {
    alertUser(app, MISSING_PROGRESS_SECTION_ALERT);
    return;
  }
  const taskAll = await getNoteTasks(app, noteUUID, { includeDone: true });
  const { completed, dismissed, pending } = categorizeTasks(taskAll);
  const Completed = completed.sort((a, b) => sortByTimestamp(a, b, "completedAt")).map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Completed At: ${formatUnixTimestamp(task.completedAt)}`);
  const Dismissed = dismissed.sort((a, b) => sortByTimestamp(a, b, "dismissedAt")).map((task) => `Task: ${cleanTaskContentForFootnote(task.content)}, Dismissed At: ${formatUnixTimestamp(task.dismissedAt)}`);
  const Pending = pending.sort((a, b) => sortByTimestamp(a, b, "startAt")).map(formatPendingTask);
  const CompletedTasksDisplay = Completed.length > 0 ? Completed.join("\n") : "No tasks have been completed yet.";
  const DismissedTasksDisplay = Dismissed.length > 0 ? Dismissed.join("\n") : "No tasks have been dismissed yet.";
  const PendingTasksDisplay = Pending.length > 0 ? Pending.join("\n") : "No tasks is pending.";
  const allTaskCategorized = `<mark>Task Summary:</mark>
*<mark>Pending Tasks: #${Pending.length}</mark>*
${PendingTasksDisplay}
*<mark>Completed Tasks: #${Completed.length}</mark>*
${CompletedTasksDisplay}
*<mark>Dismissed Tasks: #${Dismissed.length}</mark>*
${DismissedTasksDisplay}`.trim();
  const taskAllN = taskAll.length;
  const taskCompletedPercent = taskAllN > 0 ? Math.round((1 - pending.length / taskAllN) * 100) : 0;
  const selectedSet = getEmojiSetting(app);
  const taskProgress = getTaskProgressBar(taskCompletedPercent, selectedSet);
  const allTaskCategorizedz = `
[Categorized Task: List View!][^CTLV]
[^CTLV]: []()${allTaskCategorized}
`;
  return replaceProgressSection(app, `${taskProgress}
${allTaskCategorizedz}`, section);
}

// anp-11-task-manager-pro/lib/features/downloadExtractReport.js
async function handleDownloadExtractReport(app) {
  try {
    const result = await promptExtractReport(app);
    if (!result) {
      alertUser(app, CANCELLED_MESSAGE);
      return;
    }
    const [tagNamesOr, tagNamesAnd, dwFormat] = result;
    if (!dwFormat) {
      alertUser(app, "Note: Select any one of the Download Format.");
      return;
    }
    const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
    const allTasks = [];
    for (const noteHandleG of notesG) {
      const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
      for (const task of taskAll) {
        allTasks.push(buildExportTaskRecord(task, noteHandleG, true));
      }
    }
    downloadResults(allTasks, dwFormat);
  } catch (error) {
    console.error("Failed to generate extract report:", error);
    alertUser(app, "Failed to generate extract report. Check the console for details.");
  }
}

// anp-11-task-manager-pro/lib/features/filteredReportSummary.js
async function handleFilteredReportSummary(app) {
  try {
    const result = await promptFilteredReport(app);
    if (!result) {
      alertUser(app, CANCELLED_MESSAGE);
      return;
    }
    const [tagNamesOr, tagNamesAnd, timeSpan, taskStatus, taskPriority, dwFormat] = result;
    const today = /* @__PURE__ */ new Date();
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
      tillParsedDate: timeSpan === "custom" ? parseCustomDate(tillDate) : null
    };
    const notesG = await getFilteredNotesByTags(app, tagNamesOr, tagNamesAnd);
    const allTasks = [];
    for (const noteHandleG of notesG) {
      const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
      for (const task of taskAll) {
        if (taskStatus === "completed" && !task.completedAt || taskStatus === "dismissed" && !task.dismissedAt || taskStatus === "hidden" && !task.hideUntil || taskStatus === "starts" && !task.startAt || taskStatus === "ends" && !task.endAt) {
          continue;
        }
        if (taskPriority === "imp" && !task.important || taskPriority === "urg" && !task.urgent || taskPriority === "imp_urg" && (!task.important || !task.urgent) || taskPriority === "none" && (task.important || task.urgent)) {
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
      let resultText = results.map((task) => {
        const statusField = taskStatus === "completed" ? task.completedAtz : taskStatus === "dismissed" ? task.dismissedAtz : taskStatus === "hidden" ? task.hideUntilz : taskStatus === "starts" ? task.startAtz : taskStatus === "ends" ? task.endAtz : null;
        const emojis = `${task.important ? "\u2B50" : ""} ${task.urgent ? "\u26A0\uFE0F" : ""}`.trim();
        return `- [${statusField}] (${task.notename}) ${emojis} ${task.content}`;
      }).join("\n");
      resultText += `
>**Decode:** [Time], (Note), Priority Icon, Task Content`;
      resultText += `
>**Priority Icon:** \u2B50 - Important. \u26A0\uFE0F - Urgent
`;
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

// anp-11-task-manager-pro/lib/features/reportActiveTasks.js
async function handleReportActiveTasks(app) {
  const notesGroupNames = /* @__PURE__ */ new Set();
  const notesG = sortNotesByTagsAndName(await getAllNotes(app));
  const selectedSet = getEmojiSetting(app);
  for (const noteHandleG of notesG) {
    const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
    const { completed, dismissed, pending } = categorizeTasks(taskAll);
    const totalScore = calculateTotalScore(taskAll);
    if (pending.length !== 0) {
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
  const resultText = `${ACTIVE_TASKS_README}
| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | Progress Bar \u{1F4CA} | \u2757 | \u2714\uFE0F | \u2716\uFE0F | \u{1F522} | \u2712\uFE0F |
|---|---|---|---|---|---|---|---|---|
||| Total |=sum(below)|=sum(below)|=sum(below)|=sum(below)||
` + results.join("\n") + "\n||| Total |=sum(above)|=sum(above)|=sum(above)|=sum(above)||\n| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | Progress Bar \u{1F4CA} | \u2757 | \u2714\uFE0F | \u2716\uFE0F | \u{1F522} | \u2712\uFE0F |\n";
  const { YYMMDD, HHMMSS } = getReportTimestamp();
  const filename = `TM_Overall_Act_${YYMMDD}_${HHMMSS}`;
  await createAndOpenReportNote(app, filename, resultText);
}

// anp-11-task-manager-pro/lib/features/reportFinishedTasks.js
async function handleReportFinishedTasks(app) {
  const notesGroupNames = /* @__PURE__ */ new Set();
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
  const resultText = `${FINISHED_TASKS_README}
| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | Progress Bar \u{1F4CA} | \u2757 | \u2714\uFE0F | \u2716\uFE0F | \u{1F522} | \u2712\uFE0F |
|---|---|---|---|---|---|---|---|---|
||| Total |0|=sum(below)|=sum(below)|=sum(below)||
` + results.join("\n") + "\n||| Total |0|=sum(above)|=sum(above)|=sum(above)||\n| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | Progress Bar \u{1F4CA} | \u2757 | \u2714\uFE0F | \u2716\uFE0F | \u{1F522} | \u2712\uFE0F |\n";
  const { YYMMDD, HHMMSS } = getReportTimestamp();
  const filename = `TM_Overall_Fin_${YYMMDD}_${HHMMSS}`;
  await createAndOpenReportNote(app, filename, resultText);
}

// anp-11-task-manager-pro/lib/features/trendOverDates.js
async function handleTrendOverDates(app) {
  const entries = [];
  const notesG = await getAllNotes(app);
  for (const noteHandleG of notesG) {
    const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: true });
    const { completed, dismissed } = categorizeTasks(taskAll);
    if (completed.length !== 0 || dismissed.length !== 0) {
      for (const task of taskAll) {
        const score = Number.isFinite(task.score) ? task.score : parseFloat(task.score) || 0;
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
  const notesGroupMap = /* @__PURE__ */ new Map();
  for (const { date, score, status } of entries) {
    const key = `${date}\0${status}`;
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
  const resultText = `${TREND_OVER_DATES_README}
| Date \u{1F4C5} | Task Count \u{1F522} | Total Score \u{1F522} | Status \u2714\uFE0F\u2716\uFE0F | \u2712\uFE0F |
|---|---|---|---|---|
| Total |=sum(below)|=sum(below)|||
` + results.join("\n") + "\n| Total |=sum(above)|=sum(above)|||\n| Date \u{1F4C5} | Task Count \u{1F522} | Total Score \u{1F522} | Status \u2714\uFE0F\u2716\uFE0F | \u2712\uFE0F |\n";
  const { YYMMDD, HHMMSS } = getReportTimestamp();
  const filename = `TM_Overall_Trend_${YYMMDD}_${HHMMSS}`;
  await createAndOpenReportNote(app, filename, resultText);
}

// anp-11-task-manager-pro/lib/features/eisenhowerMatrix.js
async function handleEisenhowerMatrix(app) {
  const notesGroupNames = /* @__PURE__ */ new Set();
  const notesG = sortNotesByTagsAndName(await getAllNotes(app));
  for (const noteHandleG of notesG) {
    const taskAll = await getNoteTasks(app, noteHandleG.uuid, { includeDone: false });
    const totalScore = calculateTotalScore(taskAll);
    const {
      importantAndUrgent,
      importantNotUrgent,
      notImportantButUrgent,
      notImportantNotUrgent
    } = classifyEisenhowerQuadrants(taskAll);
    if (importantAndUrgent.length || importantNotUrgent.length || notImportantButUrgent.length || notImportantNotUrgent.length) {
      const safeTags = escapeMarkdownCell(noteHandleG.tags);
      const safeName = escapeMarkdownCell(noteHandleG.name || "Untitled Note").replace(/[\[\]]/g, "");
      notesGroupNames.add(
        `| ${safeTags} | [${safeName}](${AMPLENOTE_NOTE_BASE_URL}${noteHandleG.uuid}) | ${importantAndUrgent.length === 0 ? " - " : importantAndUrgent.length} | ${importantNotUrgent.length === 0 ? " - " : importantNotUrgent.length} | ${notImportantButUrgent.length === 0 ? " - " : notImportantButUrgent.length} | ${notImportantNotUrgent.length === 0 ? " - " : notImportantNotUrgent.length} | ${totalScore} | |`
      );
    }
  }
  const results = Array.from(notesGroupNames);
  const resultText = `${EISENHOWER_MATRIX_README}
| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | \u{1F525} | \u26A1 | \u26BE | \u{1F5D1}\uFE0F | \u{1F522} | \u2712\uFE0F |
|---|---|---|---|---|---|---|---|---|
|| Total |=sum(below)|=sum(below)|=sum(below)|=sum(below)|=sum(below)||
` + results.join("\n") + "\n|| Total |=sum(above)|=sum(above)|=sum(above)|=sum(above)|=sum(above)||\n| Tags \u{1F3F7}\uFE0F | Note Link \u{1F517} | \u{1F525} | \u26A1 | \u26BE | \u{1F5D1}\uFE0F | \u{1F522} | \u2712\uFE0F |\n";
  const { YYMMDD, HHMMSS } = getReportTimestamp();
  const filename = `TM_Overall_E_M_${YYMMDD}_${HHMMSS}`;
  await createAndOpenReportNote(app, filename, resultText);
}

// anp-11-task-manager-pro/lib/features/viewerTaskManager.js
async function handleOpenTaskViewer(app) {
  setPluginStatus(
    app,
    "Opening Task Explorer\u2026 Tag tree loads from cache; notes & tasks load live on tag selection."
  );
  try {
    await openTaskViewerEmbed(app);
  } catch (err) {
    console.error("Failed to open Task Explorer viewer:", err);
    await alertUser(app, `Failed to open Task Explorer: ${err?.message || err}`);
  } finally {
    setPluginStatus(app, "");
  }
}

// anp-11-task-manager-pro/lib/htmlBuilder.js
function safeJsonForScript(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function buildTaskViewerHtml(options = {}) {
  const title = escapeHtml(options.title || "Task Manager Pro \u2014 Explorer");
  const bootstrapData = safeJsonForScript({
    cacheKeys: VIEWER_CACHE_KEYS,
    themes: VIEWER_THEMES,
    defaultPrefs: DEFAULT_VIEWER_PREFS,
    initialTagIndex: options.initialTagIndex || null
  });
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  :root, [data-theme="light"] {
    --bg: #f8fafc; --surface: #ffffff; --surface-2: #f1f5f9;
    --border: #e2e8f0; --text: #0f172a; --muted: #64748b;
    --accent: #2563eb; --accent-soft: #dbeafe; --accent-text: #1d4ed8;
    --ok: #16a34a; --ok-soft: #dcfce7;
    --warn: #d97706; --warn-soft: #fef3c7;
    --danger: #dc2626; --danger-soft: #fee2e2;
    --shadow: 0 8px 24px rgba(15,23,42,0.12);
    --bar-bg: #e2e8f0; --scroll: #cbd5e1;
  }
  [data-theme="sepia"] {
    --bg: #f4efe6; --surface: #fbf7f0; --surface-2: #ede4d3;
    --border: #d8ccb8; --text: #3b2f24; --muted: #786652;
    --accent: #9a5b13; --accent-soft: #efe1c9; --accent-text: #7c470b;
    --ok: #3f7a38; --ok-soft: #dfebd8; --warn: #b45309; --warn-soft: #f6e3c2;
    --danger: #b42318; --danger-soft: #f3d7d4; --bar-bg: #dfd3be; --scroll: #c5b69e;
  }
  [data-theme="matcha"] {
    --bg: #f2f7f2; --surface: #fafdfa; --surface-2: #e5efe4;
    --border: #c9dcc8; --text: #1f3322; --muted: #567058;
    --accent: #2f7d4d; --accent-soft: #d7ecdc; --accent-text: #1f5c37;
    --ok: #15803d; --ok-soft: #dcfce7; --warn: #b45309; --warn-soft: #fef3c7;
    --danger: #b91c1c; --danger-soft: #fee2e2; --bar-bg: #d4e3d2; --scroll: #a9c2a8;
  }
  [data-theme="nord-light"] {
    --bg: #eceff4; --surface: #f8fafc; --surface-2: #e5e9f0;
    --border: #d8dee9; --text: #2e3440; --muted: #616e88;
    --accent: #5e81ac; --accent-soft: #dce5f0; --accent-text: #3f6089;
    --ok: #4d7c4f; --ok-soft: #dce8dc; --warn: #b4692c; --warn-soft: #f1e3d3;
    --danger: #a54242; --danger-soft: #f0dada; --bar-bg: #d8dee9; --scroll: #b8c2d1;
  }
  [data-theme="midnight"] {
    --bg: #0b1120; --surface: #111827; --surface-2: #1e293b;
    --border: #2a364a; --text: #e2e8f0; --muted: #94a3b8;
    --accent: #60a5fa; --accent-soft: rgba(96,165,250,0.18); --accent-text: #93c5fd;
    --ok: #4ade80; --ok-soft: rgba(74,222,128,0.16); --warn: #fbbf24; --warn-soft: rgba(251,191,36,0.16);
    --danger: #f87171; --danger-soft: rgba(248,113,113,0.16); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #263348; --scroll: #334155;
  }
  [data-theme="nord"] {
    --bg: #242933; --surface: #2e3440; --surface-2: #3b4252;
    --border: #434c5e; --text: #eceff4; --muted: #a8b2c4;
    --accent: #88c0d0; --accent-soft: rgba(136,192,208,0.18); --accent-text: #a3d2df;
    --ok: #a3be8c; --ok-soft: rgba(163,190,140,0.18); --warn: #ebcb8b; --warn-soft: rgba(235,203,139,0.18);
    --danger: #bf616a; --danger-soft: rgba(191,97,106,0.2); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #434c5e; --scroll: #4c566a;
  }
  [data-theme="dracula"] {
    --bg: #1e1f29; --surface: #282a36; --surface-2: #343746;
    --border: #44475a; --text: #f8f8f2; --muted: #a9b1d6;
    --accent: #bd93f9; --accent-soft: rgba(189,147,249,0.2); --accent-text: #d6bcfa;
    --ok: #50fa7b; --ok-soft: rgba(80,250,123,0.16); --warn: #ffb86c; --warn-soft: rgba(255,184,108,0.16);
    --danger: #ff5555; --danger-soft: rgba(255,85,85,0.18); --shadow: 0 10px 30px rgba(0,0,0,0.5);
    --bar-bg: #44475a; --scroll: #565a72;
  }
  [data-theme="emerald"] {
    --bg: #0c1a16; --surface: #122620; --surface-2: #1b352d;
    --border: #26483e; --text: #e6f4ef; --muted: #8fb2a5;
    --accent: #34d399; --accent-soft: rgba(52,211,153,0.18); --accent-text: #6ee7b7;
    --ok: #4ade80; --ok-soft: rgba(74,222,128,0.16); --warn: #fbbf24; --warn-soft: rgba(251,191,36,0.16);
    --danger: #f87171; --danger-soft: rgba(248,113,113,0.18); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #234239; --scroll: #2e594c;
  }

  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; height: 100%; overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif;
    background: var(--bg); color: var(--text); font-size: 13px;
    -webkit-font-smoothing: antialiased;
  }
  .tabular { font-variant-numeric: tabular-nums; }
  .shell { display: flex; flex-direction: column; height: 100vh; }

  /* Toolbar */
  .toolbar {
    display: flex; align-items: center; gap: 6px; padding: 8px 14px;
    background: var(--surface); border-bottom: 1px solid var(--border); flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04); z-index: 20;
  }
  .brand {
    font-weight: 700; font-size: 14px; letter-spacing: -0.01em;
    display: flex; align-items: center; gap: 7px; margin-right: 4px;
    white-space: nowrap; min-width: 0; overflow: hidden; text-overflow: ellipsis;
  }
  .brand-badge {
    display: inline-flex; align-items: center; justify-content: center;
    width: 22px; height: 22px; border-radius: 6px;
    background: var(--accent-soft); color: var(--accent-text); flex-shrink: 0;
  }
  .sep { width: 1px; height: 20px; background: var(--border); margin: 0 3px; flex-shrink: 0; }
  .spacer { flex: 1; }
  button, select, input { font: inherit; color: var(--text); }
  .ico { width: 14px; height: 14px; flex-shrink: 0; display: block; }
  .btn {
    display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px;
    border-radius: 7px; border: 1px solid var(--border); background: var(--surface);
    cursor: pointer; white-space: nowrap; font-size: 12px; font-weight: 500;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease, transform 0.08s ease;
  }
  .btn:hover { background: var(--surface-2); border-color: var(--scroll); }
  .btn:active { transform: translateY(0.5px); }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .btn:focus-visible, .icon-btn:focus-visible, .tag-row:focus-visible,
  .note-card:focus-visible, .select-sm:focus-visible, .mini-input:focus-visible,
  .search-input:focus-visible, .mode-btn:focus-visible, .link-btn:focus-visible {
    outline: 2px solid var(--accent); outline-offset: 1px;
  }
  .btn.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-text); font-weight: 600; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
  .btn-primary:hover { filter: brightness(1.07); background: var(--accent); border-color: var(--accent); }
  .icon-btn { width: 30px; padding: 0; justify-content: center; }

  /* Search row */
  .search-row {
    display: none; align-items: center; gap: 8px; padding: 7px 14px;
    background: var(--surface-2); border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .search-row.open { display: flex; }
  .search-input {
    flex: 1; height: 30px; padding: 0 11px; border-radius: 7px;
    border: 1px solid var(--border); background: var(--surface);
    transition: border-color 0.14s ease;
  }
  .search-input:focus { border-color: var(--accent); }

  /* Main 3 panes */
  .workspace {
    flex: 1; min-height: 0; display: grid;
    grid-template-columns: 244px 330px 1fr; overflow: hidden;
    position: relative;
  }
  .workspace.sidebar-hidden { grid-template-columns: 0px 330px 1fr; }
  .pane {
    min-height: 0; min-width: 0; display: flex; flex-direction: column; overflow: hidden;
    border-right: 1px solid var(--border); background: var(--surface);
  }
  .pane:last-child { border-right: none; background: var(--bg); }
  .pane-header {
    padding: 9px 11px; border-bottom: 1px solid var(--border); background: var(--surface);
    display: flex; flex-direction: column; gap: 7px; flex-shrink: 0;
  }
  .pane-header-row { display: flex; align-items: center; gap: 6px; justify-content: space-between; min-width: 0; }
  .pane-title {
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.055em;
    color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .pane-scroll {
    flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 9px;
  }
  .pane-scroll::-webkit-scrollbar { width: 7px; height: 7px; }
  .pane-scroll::-webkit-scrollbar-track { background: transparent; }
  .pane-scroll::-webkit-scrollbar-thumb { background: var(--scroll); border-radius: 4px; }
  .pane-scroll::-webkit-scrollbar-thumb:hover { background: var(--muted); }

  /* Tag pane */
  .mode-group { display: inline-flex; border: 1px solid var(--border); border-radius: 7px; overflow: hidden; flex-shrink: 0; }
  .mode-btn {
    border: none; background: var(--surface); padding: 3px 7px; font-size: 10px; font-weight: 700;
    letter-spacing: 0.03em; cursor: pointer; color: var(--muted); border-right: 1px solid var(--border);
    transition: background 0.12s ease, color 0.12s ease;
  }
  .mode-btn:last-child { border-right: none; }
  .mode-btn:hover { background: var(--surface-2); color: var(--text); }
  .mode-btn.active { background: var(--accent-soft); color: var(--accent-text); }
  .mini-input {
    width: 100%; height: 28px; padding: 0 9px; border-radius: 7px;
    border: 1px solid var(--border); background: var(--bg); font-size: 12px;
    transition: border-color 0.14s ease;
  }
  .mini-input:focus { border-color: var(--accent); }
  .tag-row {
    display: flex; align-items: center; gap: 6px; width: 100%; text-align: left;
    border: 1px solid transparent; border-left: 2.5px solid transparent;
    background: transparent; padding: 5px 8px; border-radius: 7px; cursor: pointer;
    color: var(--text); font-size: 12px; margin-bottom: 1px;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }
  .tag-row:hover { background: var(--surface-2); }
  .tag-row.active {
    background: var(--accent-soft); border-left-color: var(--accent);
    color: var(--accent-text); font-weight: 600;
  }
  .tag-toggle {
    width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center;
    color: var(--muted); font-size: 10px; flex-shrink: 0; border-radius: 4px;
  }
  .tag-toggle:hover { background: rgba(100,116,139,0.16); color: var(--text); }
  .tag-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill {
    font-size: 10px; padding: 1.5px 6.5px; border-radius: 999px;
    background: var(--surface-2); color: var(--muted); font-weight: 600;
  }
  .tag-row.active .pill { background: var(--surface); color: var(--accent-text); }

  /* Note cards (middle pane) */
  .select-sm {
    height: 28px; padding: 0 7px; border-radius: 7px; border: 1px solid var(--border);
    background: var(--bg); font-size: 11px; cursor: pointer;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .select-sm:hover { border-color: var(--scroll); background: var(--surface-2); }
  .note-card {
    display: block; width: 100%; text-align: left; margin-bottom: 7px;
    padding: 10px 11px; border-radius: 9px; border: 1px solid var(--border);
    border-left: 3px solid transparent;
    background: var(--surface); cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.08s ease;
  }
  .note-card:hover {
    border-color: var(--accent); background: var(--surface-2);
    box-shadow: 0 2px 6px rgba(15,23,42,0.06);
  }
  .note-card.active {
    border-color: var(--accent); border-left-color: var(--accent);
    background: var(--accent-soft); box-shadow: 0 2px 8px rgba(37,99,235,0.1);
  }
  .note-title {
    font-weight: 600; font-size: 13px; margin-bottom: 6px; letter-spacing: -0.01em;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .prog-track { height: 6px; border-radius: 999px; background: var(--bar-bg); overflow: hidden; margin-bottom: 6px; }
  .prog-fill {
    height: 100%; border-radius: 999px; background: var(--accent);
    transition: width 0.25s ease;
  }
  .prog-fill.done { background: var(--ok); }
  .note-meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); gap: 6px; }

  /* Skeleton loading */
  @keyframes shimmer {
    0% { opacity: 0.45; }
    50% { opacity: 0.9; }
    100% { opacity: 0.45; }
  }
  .skeleton-card {
    border: 1px solid var(--border); border-radius: 9px; padding: 11px; margin-bottom: 7px;
    background: var(--surface); animation: shimmer 1.2s ease-in-out infinite;
  }
  .skeleton-line { height: 10px; border-radius: 5px; background: var(--bar-bg); margin-bottom: 7px; }
  .skeleton-line.short { width: 55%; height: 8px; margin-bottom: 0; }

  /* Task cards (right pane) */
  .detail-head {
    padding: 14px 16px 12px; background: var(--surface); border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .detail-title-row { display: flex; align-items: center; gap: 10px; justify-content: space-between; margin-bottom: 8px; min-width: 0; }
  .detail-title {
    font-size: 17px; font-weight: 700; letter-spacing: -0.02em; margin: 0; flex: 1; min-width: 0;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .detail-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 9px; }
  .stats-strip {
    display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 9px;
  }
  .stat-chip {
    display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 7px;
    background: var(--surface-2); border: 1px solid var(--border); font-size: 11px; color: var(--muted);
  }
  .stat-chip strong { color: var(--text); font-weight: 700; }
  .tab-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
  .task-list { padding: 14px 16px; }
  .task-card {
    background: var(--surface); border: 1px solid var(--border); border-left: 3px solid var(--border);
    border-radius: 9px; padding: 11px 13px; margin-bottom: 8px;
    transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
  }
  .task-card:hover { border-color: var(--scroll); box-shadow: 0 2px 8px rgba(15,23,42,0.06); }
  .task-card.status-pending { border-left-color: var(--accent); }
  .task-card.status-completed { border-left-color: var(--ok); }
  .task-card.status-dismissed { border-left-color: var(--muted); }
  .density-compact .task-card { padding: 7px 10px; margin-bottom: 5px; }
  .density-spacious .task-card { padding: 15px 17px; margin-bottom: 11px; }
  .task-content { font-size: 13px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
  .task-card.status-completed .task-content { text-decoration: line-through; color: var(--muted); }
  .task-card.status-dismissed .task-content { color: var(--muted); font-style: italic; }
  .task-top-row { display: flex; align-items: flex-start; gap: 8px; justify-content: space-between; }
  .task-top-row .task-content { flex: 1; min-width: 0; }
  .task-info-btn {
    width: 22px; height: 22px; border-radius: 6px; border: 1px solid transparent;
    background: transparent; color: var(--muted); cursor: pointer; flex-shrink: 0;
    display: inline-flex; align-items: center; justify-content: center;
    transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  }
  .task-info-btn:hover, .task-info-btn.active {
    background: var(--accent-soft); color: var(--accent-text); border-color: var(--border);
  }
  .task-link {
    color: var(--accent-text); text-decoration: underline; text-underline-offset: 2px;
    word-break: break-word;
  }
  .task-link:hover { filter: brightness(1.1); }
  .task-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11.5px; padding: 1px 4.5px; border-radius: 4px;
    background: var(--surface-2); border: 1px solid var(--border);
  }
  .task-mark {
    background: var(--warn-soft); color: var(--text);
    padding: 0.5px 5px; border-radius: 4px; font-weight: 500;
  }
  .task-media { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .task-img {
    max-width: 180px; max-height: 130px; width: auto; height: auto;
    border-radius: 7px; border: 1px solid var(--border); object-fit: cover;
    cursor: zoom-in; background: var(--surface-2);
    transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
  }
  .task-img:hover { transform: scale(1.02); border-color: var(--accent); box-shadow: 0 3px 10px rgba(15,23,42,0.12); }
  .task-img-broken {
    display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--muted);
    padding: 4px 8px; border-radius: 6px; border: 1px dashed var(--border); background: var(--surface-2);
  }
  .lightbox-backdrop {
    display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.82);
    align-items: center; justify-content: center; z-index: 80; padding: 24px; cursor: zoom-out;
  }
  .lightbox-backdrop.open { display: flex; }
  .lightbox-img {
    max-width: 92vw; max-height: 88vh; border-radius: 10px; box-shadow: var(--shadow);
    background: var(--surface); cursor: default;
  }
  .lightbox-close {
    position: fixed; top: 16px; right: 16px; width: 34px; height: 34px; border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.3); background: rgba(15,23,42,0.7); color: #fff;
    cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 16px;
  }
  .badges { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
  .badge {
    font-size: 10px; font-weight: 600; padding: 2px 7.5px; border-radius: 999px;
    background: var(--surface-2); color: var(--muted); border: 1px solid transparent;
  }
  .badge.imp_urg { background: var(--danger-soft); color: var(--danger); }
  .badge.imp { background: var(--warn-soft); color: var(--warn); }
  .badge.urg { background: var(--accent-soft); color: var(--accent-text); }
  .badge.score { background: var(--ok-soft); color: var(--ok); }
  .task-extra {
    display: none; margin-top: 8px; padding: 8px 10px; border-radius: 7px;
    background: var(--surface-2); border: 1px solid var(--border);
    font-size: 11px; color: var(--muted); line-height: 1.55;
  }
  .task-extra.open, .expand-info .task-extra:not(.force-closed) { display: block; }
  .task-extra-row { display: flex; flex-wrap: wrap; gap: 4px 12px; }
  .task-extra-row strong { color: var(--text); font-weight: 600; }
  .task-extra hr { border: none; border-top: 1px solid var(--border); margin: 5px 0; }

  .empty-state {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 40px 22px; color: var(--muted); gap: 8px;
  }
  .empty-icon {
    width: 40px; height: 40px; border-radius: 12px; background: var(--surface-2);
    border: 1px solid var(--border); display: inline-flex; align-items: center; justify-content: center;
    color: var(--muted); margin-bottom: 4px;
  }
  .back-btn { display: none; }
  .drawer-scrim {
    display: none; position: fixed; inset: 0; top: 47px; bottom: 29px;
    background: rgba(15,23,42,0.38); z-index: 25;
  }
  .drawer-scrim.open { display: block; }

  /* Footer */
  .footer {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 5px 14px; background: var(--surface); border-top: 1px solid var(--border);
    font-size: 11px; color: var(--muted); flex-shrink: 0; flex-wrap: wrap;
  }
  .footer-group { display: flex; align-items: center; gap: 8px; }
  .link-btn {
    border: none; background: transparent; color: var(--accent-text); cursor: pointer;
    font-size: 11px; padding: 0; text-decoration: underline;
  }

  /* Modal */
  .modal-backdrop {
    display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.52);
    align-items: center; justify-content: center; z-index: 50; padding: 16px;
  }
  .modal-backdrop.open { display: flex; }
  .modal {
    width: 100%; max-width: 470px; background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; box-shadow: var(--shadow); padding: 18px 20px;
  }
  .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
  .modal-title { font-weight: 700; font-size: 15px; margin: 0; letter-spacing: -0.01em; }
  .modal-body { font-size: 12.5px; line-height: 1.55; color: var(--text); }
  .modal-body kbd {
    display: inline-block; padding: 1px 5.5px; border-radius: 4px; font-size: 11px;
    border: 1px solid var(--border); background: var(--surface-2); font-family: monospace;
  }
  .modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
  }
  @media (max-width: 960px) {
    .workspace, .workspace.sidebar-hidden { grid-template-columns: 290px 1fr; }
    .tag-pane {
      position: fixed; top: 47px; bottom: 29px; left: 0; width: 256px; z-index: 30;
      box-shadow: var(--shadow); transform: translateX(-105%); transition: transform 0.16s ease;
    }
    .tag-pane.drawer-open { transform: translateX(0); }
  }
  @media (max-width: 640px) {
    .workspace, .workspace.sidebar-hidden { grid-template-columns: 1fr; }
    .workspace.mobile-detail .notes-pane { display: none; }
    .workspace:not(.mobile-detail) .detail-pane { display: none; }
    .back-btn { display: inline-flex; }
    .brand { font-size: 13px; }
  }
</style>
</head>
<body class="density-cozy">
<div class="shell">
  <header class="toolbar">
    <button id="btnSidebar" class="btn icon-btn" title="Toggle Tag Sidebar" aria-label="Toggle Tag Sidebar">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
    <div class="brand">
      <span class="brand-badge" aria-hidden="true">
        <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      </span>
      <span>${title}</span>
    </div>
    <div class="sep"></div>
    <button id="btnRefresh" class="btn" title="Refresh tag index and clear live session cache">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
      <span>Refresh</span>
    </button>
    <button id="btnSearch" class="btn icon-btn" title="Search notes & tasks (/)" aria-label="Search">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    </button>
    <div class="spacer"></div>
    <select id="selDensity" class="select-sm" title="Card density" aria-label="Card density">
      <option value="compact">Compact</option>
      <option value="cozy" selected>Cozy</option>
      <option value="spacious">Spacious</option>
    </select>
    <button id="btnExpand" class="btn" title="Toggle extra task details">Details</button>
    <div class="sep"></div>
    <button id="btnTheme" class="btn" title="Cycle theme (T)">\u2600 Theme</button>
    <button id="btnInfo" class="btn icon-btn" title="About & Shortcuts (?)" aria-label="About and shortcuts">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    </button>
  </header>

  <div id="searchRow" class="search-row">
    <input id="searchInput" class="search-input" type="text" placeholder="Filter notes or tasks\u2026 (Esc to clear)" />
    <button id="btnSearchClose" class="btn">Close</button>
  </div>

  <main id="workspace" class="workspace">
    <div id="drawerScrim" class="drawer-scrim" aria-hidden="true"></div>
    <aside id="tagPane" class="pane tag-pane">
      <div class="pane-header">
        <div class="pane-header-row">
          <span class="pane-title">Tags (Cached)</span>
          <div class="mode-group" role="group" aria-label="Tag match mode">
            <button class="mode-btn" data-mode="free">FREE</button>
            <button class="mode-btn" data-mode="or">OR</button>
            <button class="mode-btn" data-mode="and">AND</button>
          </div>
        </div>
        <input id="tagSearch" class="mini-input" type="text" placeholder="Filter tags\u2026" />
      </div>
      <div id="tagList" class="pane-scroll"></div>
    </aside>

    <section id="notesPane" class="pane notes-pane">
      <div class="pane-header">
        <div class="pane-header-row">
          <span id="notesPaneTitle" class="pane-title">Notes with Tasks</span>
          <span id="notesCountPill" class="pill tabular">0</span>
        </div>
        <div class="pane-header-row">
          <select id="selNoteStatus" class="select-sm" style="flex:1" aria-label="Filter note status">
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="finished">Finished Only</option>
          </select>
          <select id="selNoteSort" class="select-sm" style="flex:1" aria-label="Sort notes">
            <option value="pending_desc">Most Pending</option>
            <option value="progress_desc">Highest %</option>
            <option value="progress_asc">Lowest %</option>
            <option value="score_desc">Highest Score</option>
            <option value="name_asc">Name A\u2013Z</option>
          </select>
        </div>
      </div>
      <div id="notesList" class="pane-scroll"></div>
    </section>

    <section id="detailPane" class="pane detail-pane">
      <div id="detailContent" style="display:flex;flex-direction:column;height:100%;min-height:0;">
        <div class="empty-state" style="margin:auto;">
          <strong>Select a note to inspect its tasks</strong>
          <span>Tags load fast from local cache. Notes and tasks are queried live for the current session.</span>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer-group">
      <span id="statusText">Ready</span>
      <span id="footerCounts" class="pill tabular">0 notes \xB7 0 tasks</span>
    </div>
    <div class="footer-group">
      <span id="lastRefreshedPill" class="pill tabular">Tag cache: \u2014</span>
      <button id="btnClearCache" class="link-btn" type="button">Clear Tag Cache</button>
    </div>
  </footer>
</div>

<div id="statusModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="statusModalTitle">
  <div class="modal">
    <div class="modal-head">
      <h2 id="statusModalTitle" class="modal-title">Refreshing Tag Index\u2026</h2>
    </div>
    <div id="statusModalBody" class="modal-body">
      Scanning note tags only (not task text). Speed depends on your system and total number of notes in Amplenote.
    </div>
    <div class="modal-foot">
      <button id="btnStatusClose" class="btn btn-primary" disabled>Close</button>
    </div>
  </div>
</div>

<div id="infoModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="infoModalTitle">
  <div class="modal">
    <div class="modal-head">
      <h2 id="infoModalTitle" class="modal-title">About Task Explorer</h2>
      <button id="btnInfoX" class="btn icon-btn" aria-label="Close">\u2715</button>
    </div>
    <div class="modal-body">
      <p style="margin-top:0;">
        <strong>Hybrid Cache Architecture:</strong> Only the tag tree and note counts are stored locally in browser
        <code>localStorage</code> for instant startup. When you select tags or a note, notes and tasks are fetched
        <strong>live and dynamically</strong> for the current session.
      </p>
      <p><strong>Keyboard Shortcuts:</strong></p>
      <ul style="margin:6px 0;padding-left:18px;">
        <li><kbd>/</kbd> or <kbd>Ctrl+F</kbd> \u2014 Open search bar (<kbd>Esc</kbd> clears/closes)</li>
        <li><kbd>T</kbd> \u2014 Cycle across 8 themes (4 light + 4 dark)</li>
        <li><kbd>?</kbd> or <kbd>H</kbd> \u2014 Open this Info &amp; Shortcuts modal</li>
      </ul>
      <p id="infoMeta" style="margin-bottom:0;color:var(--muted);"></p>
    </div>
    <div class="modal-foot">
      <button id="btnInfoClose" class="btn btn-primary">Done</button>
    </div>
  </div>
</div>

<div id="lightboxModal" class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Image preview">
  <button id="btnLightboxClose" class="lightbox-close" aria-label="Close image preview">\u2715</button>
  <img id="lightboxImg" class="lightbox-img" alt="Enlarged task image" />
</div>

<script>
(function() {
  const BOOT = ${bootstrapData};
  const CACHE_KEYS = BOOT.cacheKeys;
  const THEMES = BOOT.themes;
  const DEFAULT_PREFS = BOOT.defaultPrefs;

  const state = {
    prefs: loadPrefs(),
    tagIndex: loadTagCache() || BOOT.initialTagIndex || null,
    selectedScope: "all", // "all" | "untagged" | "tags"
    selectedTags: [],
    collapsedPaths: new Set(),
    sessionNotesCache: new Map(), // key -> { notes, scannedCount, failedCount }
    notes: [],
    selectedNoteUUID: "",
    selectedNoteTasks: [],
    openInfoCards: new Map(), // taskUUID -> boolean override
    taskTab: "pending", // "pending" | "completed" | "dismissed" | "all"
    searchQuery: "",
    tagSearchQuery: "",
    reqSeq: 0,
    taskReqSeq: 0,
    refreshing: false,
    loadingNotes: false,
  };

  const els = {
    workspace: document.getElementById("workspace"),
    drawerScrim: document.getElementById("drawerScrim"),
    tagPane: document.getElementById("tagPane"),
    tagList: document.getElementById("tagList"),
    tagSearch: document.getElementById("tagSearch"),
    notesList: document.getElementById("notesList"),
    notesPaneTitle: document.getElementById("notesPaneTitle"),
    notesCountPill: document.getElementById("notesCountPill"),
    detailContent: document.getElementById("detailContent"),
    searchRow: document.getElementById("searchRow"),
    searchInput: document.getElementById("searchInput"),
    statusText: document.getElementById("statusText"),
    footerCounts: document.getElementById("footerCounts"),
    lastRefreshedPill: document.getElementById("lastRefreshedPill"),
    selDensity: document.getElementById("selDensity"),
    selNoteStatus: document.getElementById("selNoteStatus"),
    selNoteSort: document.getElementById("selNoteSort"),
    btnSidebar: document.getElementById("btnSidebar"),
    btnRefresh: document.getElementById("btnRefresh"),
    btnSearch: document.getElementById("btnSearch"),
    btnSearchClose: document.getElementById("btnSearchClose"),
    btnExpand: document.getElementById("btnExpand"),
    btnTheme: document.getElementById("btnTheme"),
    btnInfo: document.getElementById("btnInfo"),
    btnClearCache: document.getElementById("btnClearCache"),
    statusModal: document.getElementById("statusModal"),
    statusModalTitle: document.getElementById("statusModalTitle"),
    statusModalBody: document.getElementById("statusModalBody"),
    btnStatusClose: document.getElementById("btnStatusClose"),
    infoModal: document.getElementById("infoModal"),
    infoMeta: document.getElementById("infoMeta"),
    btnInfoX: document.getElementById("btnInfoX"),
    btnInfoClose: document.getElementById("btnInfoClose"),
    lightboxModal: document.getElementById("lightboxModal"),
    lightboxImg: document.getElementById("lightboxImg"),
    btnLightboxClose: document.getElementById("btnLightboxClose"),
  };

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeStorageSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) {}
  }
  function safeStorageRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }
  function loadPrefs() {
    try {
      const raw = safeStorageGet(CACHE_KEYS.PREFS);
      return Object.assign({}, DEFAULT_PREFS, raw ? JSON.parse(raw) : {});
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }
  function savePrefs() {
    safeStorageSet(CACHE_KEYS.PREFS, JSON.stringify(state.prefs));
  }
  function loadTagCache() {
    try {
      const raw = safeStorageGet(CACHE_KEYS.TAG_INDEX);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.tags) ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  function saveTagCache(idx) {
    if (idx) safeStorageSet(CACHE_KEYS.TAG_INDEX, JSON.stringify(idx));
  }

  function formatStdTimestamp(iso) {
    if (!iso) return "\u2014";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "\u2014";
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const dd = String(d.getDate()).padStart(2, "0");
    const mmm = months[d.getMonth()];
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    const hh = String(h).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return dd + " " + mmm + " " + yyyy + " - " + hh + ":" + mm + ":" + ss + " " + ampm;
  }

  function formatShortDate(unixSec) {
    if (!unixSec) return "";
    const d = new Date(unixSec * 1000);
    if (isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    if (state.prefs.dateFormat === "DD/MM/YYYY") return dd + "/" + mm + "/" + yyyy;
    if (state.prefs.dateFormat === "MM/DD/YYYY") return mm + "/" + dd + "/" + yyyy;
    return yyyy + "-" + mm + "-" + dd;
  }

  function isSafeHttpUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch (e) {
      return false;
    }
  }

  function extractAmplenoteUuidFromUrl(url) {
    const m = /^https:\\/\\/www\\.amplenote\\.com\\/notes\\/([a-zA-Z0-9-]+)/i.exec(String(url || ""));
    return m ? m[1] : "";
  }

  function openLightbox(src, alt) {
    if (!isSafeHttpUrl(src)) return;
    els.lightboxImg.src = src;
    els.lightboxImg.alt = alt || "Task image preview";
    els.lightboxModal.classList.add("open");
  }

  function closeLightbox() {
    els.lightboxModal.classList.remove("open");
    els.lightboxImg.removeAttribute("src");
  }

  function sanitizeAmplenoteColor(raw) {
    const val = String(raw || "").trim().toLowerCase();
    if (!val || val === "undefined" || val === "null" || val === "none" || val === "transparent") return "";
    if (/^#[0-9a-f]{3,8}$/i.test(val)) return val;
    if (/^rgba?\\([0-9.,\\s%]+\\)$/i.test(val)) return val;
    if (/^[a-z]{3,20}$/i.test(val)) return val;
    return "";
  }

  function cleanAmplenoteMarkup(rawText) {
    return String(rawText || "")
      .replace(/<!--[\\s\\S]*?-->/g, "")
      .replace(/<br\\s*\\/?>/gi, "\\n")
      .replace(/<mark(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/mark>/gi, (full, inner) => {
        const styleMatch = /style=["'][^"']*background-color\\s*:\\s*([^;"']+)/i.exec(full);
        const color = styleMatch ? sanitizeAmplenoteColor(styleMatch[1]) : "";
        return color ? ("==[" + color + "]" + inner + "==") : ("==" + inner + "==");
      })
      .replace(/<\\/?(?:strong|b)>/gi, "**")
      .replace(/<\\/?(?:em|i)>/gi, "*")
      .replace(/<\\/?(?:s|del)>/gi, "~~")
      .replace(/<\\/?u>/gi, "")
      .replace(/<\\/?(?:span|div|p|font)(?:\\s+[^>]*)?>/gi, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, "&")
      .replace(/[ \\t]{2,}/g, " ")
      .trim();
  }

  function appendRichInlineText(target, text) {
    const tokenRe = /\\[([^\\]]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)|==(?:\\[([^\\]]+)\\])?([\\s\\S]+?)==|\\*\\*([^*]+)\\*\\*|~~([^~]+)~~|\\x60([^\\x60]+)\\x60|\\*([^*]+)\\*|(https?:\\/\\/[^\\s<>()]+)/g;
    let last = 0;
    let match;
    while ((match = tokenRe.exec(text)) !== null) {
      if (match.index > last) {
        target.appendChild(document.createTextNode(text.slice(last, match.index)));
      }
      if (match[1] !== undefined && match[2] !== undefined) {
        const href = match[2];
        if (isSafeHttpUrl(href)) {
          const a = document.createElement("a");
          a.className = "task-link";
          a.href = href;
          a.textContent = match[1];
          const noteUuid = extractAmplenoteUuidFromUrl(href);
          if (noteUuid) {
            a.title = "Open Amplenote note";
            a.addEventListener("click", (e) => {
              e.preventDefault();
              callPlugin("openNote", { noteUUID: noteUuid }).catch(() => {});
            });
          } else {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          target.appendChild(a);
        } else {
          target.appendChild(document.createTextNode(match[0]));
        }
      } else if (match[4] !== undefined) {
        const mk = document.createElement("mark");
        mk.className = "task-mark";
        const safeColor = match[3] ? sanitizeAmplenoteColor(match[3]) : "";
        if (safeColor) {
          mk.style.backgroundColor = safeColor;
          mk.style.color = "#111827";
        }
        mk.textContent = match[4];
        target.appendChild(mk);
      } else if (match[5] !== undefined) {
        const b = document.createElement("strong");
        b.textContent = match[5];
        target.appendChild(b);
      } else if (match[6] !== undefined) {
        const s = document.createElement("s");
        s.textContent = match[6];
        target.appendChild(s);
      } else if (match[7] !== undefined) {
        const c = document.createElement("code");
        c.className = "task-code";
        c.textContent = match[7];
        target.appendChild(c);
      } else if (match[8] !== undefined) {
        const em = document.createElement("em");
        em.textContent = match[8];
        target.appendChild(em);
      } else if (match[9] !== undefined) {
        const href = match[9].replace(/[.,;:!?]+$/, "");
        const tail = match[9].slice(href.length);
        if (isSafeHttpUrl(href)) {
          const a = document.createElement("a");
          a.className = "task-link";
          a.href = href;
          a.textContent = href;
          const noteUuid = extractAmplenoteUuidFromUrl(href);
          if (noteUuid) {
            a.addEventListener("click", (e) => {
              e.preventDefault();
              callPlugin("openNote", { noteUUID: noteUuid }).catch(() => {});
            });
          } else {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          target.appendChild(a);
          if (tail) target.appendChild(document.createTextNode(tail));
        } else {
          target.appendChild(document.createTextNode(match[0]));
        }
      }
      last = match.index + match[0].length;
    }
    if (last < text.length) {
      target.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  function renderRichTaskContent(cardEl, contentEl, rawContent) {
    const text = String(rawContent || "(Empty task)");
    const imgRe = /!\\[([^\\]]*)\\]\\((https?:\\/\\/[^\\s)]+)\\)/g;
    const images = [];
    const withoutImages = text.replace(imgRe, (_, alt, url) => {
      if (isSafeHttpUrl(url)) images.push({ alt: alt || "", url });
      return "";
    });
    const cleaned = cleanAmplenoteMarkup(withoutImages);

    appendRichInlineText(contentEl, cleaned || (images.length ? "" : "(Empty task)"));

    if (images.length > 0) {
      const media = document.createElement("div");
      media.className = "task-media";
      for (const item of images) {
        const img = document.createElement("img");
        img.className = "task-img";
        img.loading = "lazy";
        img.src = item.url;
        img.alt = item.alt || "Task image";
        img.title = item.alt || "Click to enlarge";
        img.addEventListener("click", () => openLightbox(item.url, item.alt));
        img.addEventListener("error", () => {
          const fallback = document.createElement("span");
          fallback.className = "task-img-broken";
          fallback.textContent = "Image unavailable" + (item.alt ? ": " + item.alt : "");
          if (img.parentNode) img.parentNode.replaceChild(fallback, img);
        });
        media.appendChild(img);
      }
      cardEl.appendChild(media);
    }
  }

  function buildTaskDetailsSection(task, noteName) {
    const wrap = document.createElement("div");
    const addRow = (pairs) => {
      const valid = pairs.filter((p) => p && p[1]);
      if (!valid.length) return false;
      const row = document.createElement("div");
      row.className = "task-extra-row";
      valid.forEach(([k, v]) => {
        const item = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = k + ": ";
        item.appendChild(strong);
        item.appendChild(document.createTextNode(v));
        row.appendChild(item);
      });
      wrap.appendChild(row);
      return true;
    };

    const sections = [
      [
        ["Status", task.status],
        ["Important", task.important ? "Yes" : ""],
        ["Urgent", task.urgent ? "Yes" : ""],
        ["Score", task.score !== undefined && task.score !== null ? Number(task.score).toFixed(2) : ""],
      ],
      [
        ["Start", task.startAt ? formatShortDate(task.startAt) : ""],
        ["Due", task.endAt ? formatShortDate(task.endAt) : ""],
        ["Hide until", task.hideUntil ? formatShortDate(task.hideUntil) : ""],
      ],
      [
        ["Repeat", task.repeat || ""],
      ],
      [
        ["Completed", task.completedAt ? formatShortDate(task.completedAt) : ""],
        ["Dismissed", task.dismissedAt ? formatShortDate(task.dismissedAt) : ""],
        ["Note", noteName || ""],
      ],
    ];

    let rendered = 0;
    for (const pairs of sections) {
      if (pairs.some((p) => p && p[1])) {
        if (rendered > 0) wrap.appendChild(document.createElement("hr"));
        if (addRow(pairs)) rendered++;
      }
    }
    return wrap;
  }

  function callPlugin(action, payload) {
    if (typeof window.callAmplenotePlugin !== "function") {
      return Promise.reject(new Error("Amplenote embed bridge unavailable."));
    }
    return window.callAmplenotePlugin(action, payload || {});
  }

  function applyTheme(themeId) {
    const valid = THEMES.find((t) => t.id === themeId) || THEMES[0];
    state.prefs.theme = valid.id;
    document.documentElement.setAttribute("data-theme", valid.id);
    els.btnTheme.textContent = valid.icon + " " + valid.name.split(" ")[0];
    savePrefs();
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === state.prefs.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    applyTheme(next.id);
  }

  function applyDensity(density) {
    state.prefs.density = density;
    document.body.classList.remove("density-compact", "density-cozy", "density-spacious");
    document.body.classList.add("density-" + density);
    els.selDensity.value = density;
    savePrefs();
  }

  function applyExpandInfo(val) {
    state.prefs.expandCardInfo = Boolean(val);
    document.body.classList.toggle("expand-info", state.prefs.expandCardInfo);
    els.btnExpand.classList.toggle("active", state.prefs.expandCardInfo);
    savePrefs();
  }

  function applySidebarVisibility(visible) {
    state.prefs.sidebarVisible = Boolean(visible);
    if (window.innerWidth <= 960) {
      els.tagPane.classList.toggle("drawer-open", state.prefs.sidebarVisible);
      els.drawerScrim.classList.toggle("open", state.prefs.sidebarVisible);
    } else {
      els.workspace.classList.toggle("sidebar-hidden", !state.prefs.sidebarVisible);
      els.drawerScrim.classList.remove("open");
    }
    els.btnSidebar.classList.toggle("active", state.prefs.sidebarVisible);
    savePrefs();
  }

  function setStatus(msg) {
    els.statusText.textContent = msg;
  }

  function updateFooter() {
    const filteredNotes = getFilteredNotes();
    const totalTasks = filteredNotes.reduce((sum, n) => sum + (n.total || 0), 0);
    els.footerCounts.textContent = filteredNotes.length + " notes \xB7 " + totalTasks + " tasks";
    els.lastRefreshedPill.textContent = "Tag cache: " + (state.tagIndex ? formatStdTimestamp(state.tagIndex.refreshedAt) : "Not cached");
  }

  function buildTree(entries) {
    const root = new Map();
    for (const entry of entries || []) {
      const full = String(entry.tag || "").trim();
      if (!full) continue;
      const parts = full.split("/").filter(Boolean);
      let map = root;
      let path = "";
      for (let i = 0; i < parts.length; i++) {
        const seg = parts[i];
        path = path ? path + "/" + seg : seg;
        if (!map.has(seg)) {
          map.set(seg, { name: seg, fullPath: path, count: 0, totalCount: 0, childrenMap: new Map() });
        }
        const node = map.get(seg);
        if (i === parts.length - 1) node.count = Number(entry.count) || 0;
        map = node.childrenMap;
      }
    }
    const finalize = (m) => Array.from(m.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((n) => {
        const children = finalize(n.childrenMap);
        return {
          name: n.name, fullPath: n.fullPath, count: n.count,
          totalCount: n.count + children.reduce((s, c) => s + c.totalCount, 0),
          children,
        };
      });
    return finalize(root);
  }

  function createTagRow(label, count, isActive, onClick, depth, hasChildren, fullPath) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "tag-row" + (isActive ? " active" : "");
    row.style.paddingLeft = (7 + depth * 12) + "px";

    const toggle = document.createElement("span");
    toggle.className = "tag-toggle";
    if (hasChildren) {
      toggle.textContent = state.collapsedPaths.has(fullPath) ? "\u25B8" : "\u25BE";
      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.collapsedPaths.has(fullPath)) state.collapsedPaths.delete(fullPath);
        else state.collapsedPaths.add(fullPath);
        renderTagTree();
      });
    }
    row.appendChild(toggle);

    const name = document.createElement("span");
    name.className = "tag-name";
    name.textContent = label;
    row.appendChild(name);

    const pill = document.createElement("span");
    pill.className = "pill tabular";
    pill.textContent = String(count);
    row.appendChild(pill);

    row.addEventListener("click", onClick);
    return row;
  }

  function renderTagTree() {
    els.tagList.textContent = "";
    const modeBtns = document.querySelectorAll(".mode-btn");
    modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === state.prefs.tagMode));

    const totalNotes = state.tagIndex ? state.tagIndex.totalNotes : 0;
    const untagged = state.tagIndex ? state.tagIndex.untaggedCount : 0;

    els.tagList.appendChild(createTagRow("All Notes", totalNotes, state.selectedScope === "all", () => {
      state.selectedScope = "all";
      state.selectedTags = [];
      renderTagTree();
      loadNotesLive();
    }, 0, false, ""));

    els.tagList.appendChild(createTagRow("Untagged", untagged, state.selectedScope === "untagged", () => {
      state.selectedScope = "untagged";
      state.selectedTags = [];
      renderTagTree();
      loadNotesLive();
    }, 0, false, ""));

    if (!state.tagIndex || !state.tagIndex.tags || state.tagIndex.tags.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.padding = "20px 8px";
      empty.textContent = state.tagIndex ? "No tags found." : "Click Refresh to cache tags.";
      els.tagList.appendChild(empty);
      return;
    }

    const filter = state.tagSearchQuery.trim().toLowerCase();
    const entries = filter
      ? state.tagIndex.tags.filter((t) => t.tag.toLowerCase().includes(filter))
      : state.tagIndex.tags;
    const tree = buildTree(entries);

    const renderNodes = (nodes, depth) => {
      for (const node of nodes) {
        const isActive = state.selectedScope === "tags" && state.selectedTags.includes(node.fullPath);
        els.tagList.appendChild(createTagRow(
          node.name,
          node.totalCount,
          isActive,
          () => onTagClick(node.fullPath),
          depth,
          node.children.length > 0,
          node.fullPath
        ));
        if (node.children.length > 0 && !state.collapsedPaths.has(node.fullPath)) {
          renderNodes(node.children, depth + 1);
        }
      }
    };
    renderNodes(tree, 0);
  }

  function onTagClick(tagPath) {
    state.selectedScope = "tags";
    if (state.prefs.tagMode === "free") {
      state.selectedTags = [tagPath];
    } else {
      const idx = state.selectedTags.indexOf(tagPath);
      if (idx >= 0) state.selectedTags.splice(idx, 1);
      else state.selectedTags.push(tagPath);
      if (state.selectedTags.length === 0) state.selectedScope = "all";
    }
    if (window.innerWidth <= 960 && state.prefs.tagMode === "free") {
      applySidebarVisibility(false);
    }
    renderTagTree();
    loadNotesLive();
  }

  function getSelectionCacheKey() {
    if (state.selectedScope === "untagged") return "untagged";
    if (state.selectedScope === "all" || state.selectedTags.length === 0) return "all";
    return state.prefs.tagMode + ":" + [...state.selectedTags].sort().join("|");
  }

  async function loadNotesLive(force) {
    const key = getSelectionCacheKey();
    const label = state.selectedScope === "untagged"
      ? "Untagged"
      : state.selectedScope === "tags" && state.selectedTags.length
        ? state.selectedTags.join(state.prefs.tagMode === "and" ? " & " : " | ")
        : "All Notes";
    els.notesPaneTitle.textContent = label;

    if (!force && state.sessionNotesCache.has(key)) {
      const cached = state.sessionNotesCache.get(key);
      state.notes = cached.notes;
      renderNotesList();
      setStatus("Loaded " + state.notes.length + " notes with tasks (session cache)");
      updateFooter();
      return;
    }

    const seq = ++state.reqSeq;
    state.loadingNotes = true;
    setStatus("Checking notes & tasks live\u2026");
    els.notesList.textContent = "";
    for (let i = 0; i < 4; i++) {
      const sk = document.createElement("div");
      sk.className = "skeleton-card";
      sk.setAttribute("aria-hidden", "true");
      const l1 = document.createElement("div");
      l1.className = "skeleton-line";
      const l2 = document.createElement("div");
      l2.className = "skeleton-line short";
      sk.appendChild(l1);
      sk.appendChild(l2);
      els.notesList.appendChild(sk);
    }

    try {
      const res = await callPlugin("loadNotesForTags", {
        tags: state.selectedScope === "tags" ? state.selectedTags : [],
        mode: state.prefs.tagMode,
        includeUntagged: state.selectedScope === "untagged",
      });
      if (seq !== state.reqSeq) return;
      const notes = Array.isArray(res && res.notes) ? res.notes : [];
      state.sessionNotesCache.set(key, res || { notes });
      state.notes = notes;
      setStatus(
        "Live check done \xB7 " + notes.length + " notes with tasks" +
        (res && res.failedCount ? " (" + res.failedCount + " failed)" : "")
      );
      if (state.selectedNoteUUID && !notes.some((n) => n.uuid === state.selectedNoteUUID)) {
        state.selectedNoteUUID = "";
        state.selectedNoteTasks = [];
        renderDetailPane();
      }
      renderNotesList();
    } catch (err) {
      if (seq !== state.reqSeq) return;
      els.notesList.textContent = "";
      const errEl = document.createElement("div");
      errEl.className = "empty-state";
      errEl.textContent = "Failed to load notes: " + (err && err.message ? err.message : err);
      els.notesList.appendChild(errEl);
      setStatus("Error loading live notes");
    } finally {
      if (seq === state.reqSeq) state.loadingNotes = false;
      updateFooter();
    }
  }

  function getFilteredNotes() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = state.notes.filter((n) => {
      if (state.prefs.noteStatusFilter === "active" && n.isFinished) return false;
      if (state.prefs.noteStatusFilter === "finished" && !n.isFinished) return false;
      if (!q) return true;
      if (String(n.name || "").toLowerCase().includes(q)) return true;
      if ((n.tags || []).some((t) => t.toLowerCase().includes(q))) return true;
      return (n.tasks || []).some((t) => String(t.content || "").toLowerCase().includes(q));
    });

    const sort = state.prefs.noteSortMode;
    list = [...list].sort((a, b) => {
      if (sort === "progress_desc") return b.progressPct - a.progressPct || a.name.localeCompare(b.name);
      if (sort === "progress_asc") return a.progressPct - b.progressPct || a.name.localeCompare(b.name);
      if (sort === "score_desc") return b.totalScore - a.totalScore || a.name.localeCompare(b.name);
      if (sort === "name_asc") return a.name.localeCompare(b.name);
      return b.pending - a.pending || a.name.localeCompare(b.name);
    });
    return list;
  }

  function renderNotesList() {
    const list = getFilteredNotes();
    els.notesCountPill.textContent = String(list.length);
    els.notesList.textContent = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No notes with tasks match this filter.";
      els.notesList.appendChild(empty);
      return;
    }

    for (const note of list) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "note-card" + (note.uuid === state.selectedNoteUUID ? " active" : "");

      const title = document.createElement("div");
      title.className = "note-title";
      title.textContent = note.name;
      card.appendChild(title);

      const track = document.createElement("div");
      track.className = "prog-track";
      const fill = document.createElement("div");
      fill.className = "prog-fill" + (note.isFinished ? " done" : "");
      fill.style.width = note.progressPct + "%";
      track.appendChild(fill);
      card.appendChild(track);

      const meta = document.createElement("div");
      meta.className = "note-meta tabular";
      const left = document.createElement("span");
      left.textContent = note.pending + " pending \xB7 " + note.completed + " done \xB7 " + note.dismissed + " dis";
      const right = document.createElement("span");
      right.textContent = note.progressPct + "% \xB7 \u2605" + note.totalScore;
      meta.appendChild(left);
      meta.appendChild(right);
      card.appendChild(meta);

      card.addEventListener("click", () => selectNote(note));
      els.notesList.appendChild(card);
    }
    updateFooter();
  }

  async function selectNote(note) {
    state.selectedNoteUUID = note.uuid;
    state.selectedNoteTasks = Array.isArray(note.tasks) ? note.tasks : [];
    els.workspace.classList.add("mobile-detail");
    renderNotesList();
    renderDetailPane();

    // Dynamic live check for the selected note
    const seq = ++state.taskReqSeq;
    try {
      const res = await callPlugin("loadNoteTasks", { noteUUID: note.uuid });
      if (seq !== state.taskReqSeq || state.selectedNoteUUID !== note.uuid) return;
      if (res && Array.isArray(res.tasks)) {
        state.selectedNoteTasks = res.tasks;
        renderDetailPane();
      }
    } catch (e) {
      // Keep session-loaded snapshot if live single-note refresh fails
    }
  }

  function renderDetailPane() {
    const note = state.notes.find((n) => n.uuid === state.selectedNoteUUID);
    els.detailContent.textContent = "";

    if (!note) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.margin = "auto";
      const strong = document.createElement("strong");
      strong.textContent = "Select a note to inspect its tasks";
      const span = document.createElement("span");
      span.textContent = "Tags load fast from local cache. Notes and tasks are queried live for the current session.";
      empty.appendChild(strong);
      empty.appendChild(span);
      els.detailContent.appendChild(empty);
      return;
    }

    const head = document.createElement("div");
    head.className = "detail-head";

    const titleRow = document.createElement("div");
    titleRow.className = "detail-title-row";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "btn back-btn";
    backBtn.textContent = "\u2190 Notes";
    backBtn.addEventListener("click", () => els.workspace.classList.remove("mobile-detail"));
    titleRow.appendChild(backBtn);

    const h2 = document.createElement("h2");
    h2.className = "detail-title";
    h2.textContent = note.name;
    titleRow.appendChild(h2);

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn-primary";
    openBtn.textContent = "Open Note \u2197";
    openBtn.addEventListener("click", () => callPlugin("openNote", { noteUUID: note.uuid }).catch(() => {}));
    titleRow.appendChild(openBtn);
    head.appendChild(titleRow);

    if (note.tags && note.tags.length) {
      const tagWrap = document.createElement("div");
      tagWrap.className = "detail-tags";
      for (const t of note.tags) {
        const chip = document.createElement("span");
        chip.className = "pill";
        chip.textContent = "#" + t;
        tagWrap.appendChild(chip);
      }
      head.appendChild(tagWrap);
    }

    const tasks = state.selectedNoteTasks;
    const pendingCount = tasks.filter((t) => t.status === "pending").length;
    const completedCount = tasks.filter((t) => t.status === "completed").length;
    const dismissedCount = tasks.filter((t) => t.status === "dismissed").length;
    const pct = tasks.length ? Math.round(((completedCount + dismissedCount) / tasks.length) * 100) : 0;
    const totalScore = Math.round(tasks.reduce((s, t) => s + (Number(t.score) || 0), 0) * 100) / 100;

    const statsStrip = document.createElement("div");
    statsStrip.className = "stats-strip tabular";
    [
      ["Progress", pct + "%"],
      ["Pending", String(pendingCount)],
      ["Done", String(completedCount)],
      ["Dismissed", String(dismissedCount)],
      ["Score", "\u2605 " + totalScore],
    ].forEach(([lbl, val]) => {
      const chip = document.createElement("span");
      chip.className = "stat-chip";
      const k = document.createElement("span");
      k.textContent = lbl;
      const v = document.createElement("strong");
      v.textContent = val;
      chip.appendChild(k);
      chip.appendChild(v);
      statsStrip.appendChild(chip);
    });
    head.appendChild(statsStrip);

    const track = document.createElement("div");
    track.className = "prog-track";
    const fill = document.createElement("div");
    fill.className = "prog-fill" + (pendingCount === 0 && tasks.length > 0 ? " done" : "");
    fill.style.width = pct + "%";
    track.appendChild(fill);
    head.appendChild(track);

    const tabBar = document.createElement("div");
    tabBar.className = "tab-bar";
    const tabs = [
      { id: "pending", label: "Pending (" + pendingCount + ")" },
      { id: "completed", label: "Completed (" + completedCount + ")" },
      { id: "dismissed", label: "Dismissed (" + dismissedCount + ")" },
      { id: "all", label: "All (" + tasks.length + ")" },
    ];
    for (const tab of tabs) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn" + (state.taskTab === tab.id ? " active" : "");
      b.textContent = tab.label;
      b.addEventListener("click", () => {
        state.taskTab = tab.id;
        renderDetailPane();
      });
      tabBar.appendChild(b);
    }

    const sp = document.createElement("div");
    sp.className = "spacer";
    tabBar.appendChild(sp);

    const sortSel = document.createElement("select");
    sortSel.className = "select-sm";
    sortSel.setAttribute("aria-label", "Sort tasks");
    [
      ["none", "Default order"],
      ["score", "Sort: Score"],
      ["startDate", "Sort: Start Date"],
      ["important", "Sort: Important"],
      ["urgent", "Sort: Urgent"],
    ].forEach(([val, lbl]) => {
      const opt = document.createElement("option");
      opt.value = val; opt.textContent = lbl;
      if (state.prefs.taskSortMode === val) opt.selected = true;
      sortSel.appendChild(opt);
    });
    sortSel.addEventListener("change", () => {
      state.prefs.taskSortMode = sortSel.value;
      savePrefs();
      renderDetailPane();
    });
    tabBar.appendChild(sortSel);

    const dateSel = document.createElement("select");
    dateSel.className = "select-sm";
    dateSel.setAttribute("aria-label", "Date format");
    ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"].forEach((fmt) => {
      const opt = document.createElement("option");
      opt.value = fmt; opt.textContent = fmt;
      if (state.prefs.dateFormat === fmt) opt.selected = true;
      dateSel.appendChild(opt);
    });
    dateSel.addEventListener("change", () => {
      state.prefs.dateFormat = dateSel.value;
      savePrefs();
      renderDetailPane();
    });
    tabBar.appendChild(dateSel);

    head.appendChild(tabBar);
    els.detailContent.appendChild(head);

    const scroll = document.createElement("div");
    scroll.className = "pane-scroll task-list";

    const q = state.searchQuery.trim().toLowerCase();
    let visible = tasks.filter((t) => {
      if (state.taskTab !== "all" && t.status !== state.taskTab) return false;
      if (q && !String(t.content || "").toLowerCase().includes(q)) return false;
      return true;
    });

    const sortMode = state.prefs.taskSortMode;
    if (sortMode !== "none") {
      visible = [...visible].sort((a, b) => {
        if (sortMode === "score") return (b.score || 0) - (a.score || 0);
        if (sortMode === "startDate") {
          if (a.startAt && b.startAt) return a.startAt - b.startAt;
          return a.startAt ? -1 : b.startAt ? 1 : 0;
        }
        if (sortMode === "important") return Number(b.important) - Number(a.important) || (b.score || 0) - (a.score || 0);
        if (sortMode === "urgent") return Number(b.urgent) - Number(a.urgent) || (b.score || 0) - (a.score || 0);
        return 0;
      });
    }

    if (visible.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No tasks in this view.";
      scroll.appendChild(empty);
    } else {
      for (const task of visible) {
        const card = document.createElement("div");
        card.className = "task-card status-" + task.status;

        const topRow = document.createElement("div");
        topRow.className = "task-top-row";

        const content = document.createElement("div");
        content.className = "task-content";
        topRow.appendChild(content);

        const taskKey = task.uuid || (note.uuid + ":" + (task.content || "").slice(0, 24));
        const hasOverride = state.openInfoCards.has(taskKey);
        const isOpen = hasOverride ? state.openInfoCards.get(taskKey) : state.prefs.expandCardInfo;

        const infoBtn = document.createElement("button");
        infoBtn.type = "button";
        infoBtn.className = "task-info-btn" + (isOpen ? " active" : "");
        infoBtn.title = isOpen ? "Hide task details" : "Show task details";
        infoBtn.setAttribute("aria-label", infoBtn.title);
        infoBtn.textContent = "\u2139";
        topRow.appendChild(infoBtn);

        card.appendChild(topRow);
        renderRichTaskContent(card, content, task.content);

        const badges = document.createElement("div");
        badges.className = "badges tabular";

        if (task.eisenhower && task.eisenhower !== "none") {
          const b = document.createElement("span");
          b.className = "badge " + task.eisenhower;
          b.textContent = task.eisenhowerLabel;
          badges.appendChild(b);
        }
        if (task.score) {
          const b = document.createElement("span");
          b.className = "badge score";
          b.textContent = "Score " + Number(task.score).toFixed(2).replace(/\\.00$/, "");
          badges.appendChild(b);
        }
        if (task.startAt) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "Start: " + formatShortDate(task.startAt);
          badges.appendChild(b);
        }
        if (task.endAt) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "Due: " + formatShortDate(task.endAt);
          badges.appendChild(b);
        }
        if (task.repeat) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "\u21BB Repeat";
          badges.appendChild(b);
        }
        if (badges.children.length > 0) card.appendChild(badges);

        const extra = document.createElement("div");
        extra.className = "task-extra tabular";
        if (hasOverride) {
          extra.classList.add(isOpen ? "open" : "force-closed");
        }
        extra.appendChild(buildTaskDetailsSection(task, note.name));
        card.appendChild(extra);

        infoBtn.addEventListener("click", () => {
          const current = state.openInfoCards.has(taskKey)
            ? state.openInfoCards.get(taskKey)
            : state.prefs.expandCardInfo;
          state.openInfoCards.set(taskKey, !current);
          renderDetailPane();
        });

        scroll.appendChild(card);
      }
    }

    els.detailContent.appendChild(scroll);
  }

  async function refreshTags(autoTriggered) {
    if (state.refreshing) return;
    state.refreshing = true;
    els.btnStatusClose.disabled = true;
    els.statusModalTitle.textContent = autoTriggered ? "Building Initial Tag Cache\u2026" : "Refreshing Tag Index\u2026";
    els.statusModalBody.textContent = "Scanning note tags only (not task text). Speed depends on your system and total number of notes in Amplenote.";
    els.statusModal.classList.add("open");

    try {
      const idx = await callPlugin("refreshTags");
      state.tagIndex = idx;
      saveTagCache(idx);
      state.sessionNotesCache.clear();
      renderTagTree();
      els.statusModalTitle.textContent = "Tag Index Updated";
      els.statusModalBody.textContent =
        "Cached " + idx.tags.length + " tags across " + idx.totalNotes + " notes at " +
        formatStdTimestamp(idx.refreshedAt) + ". Session note/task cache cleared.";
      await loadNotesLive(true);
    } catch (err) {
      els.statusModalTitle.textContent = "Refresh Failed";
      els.statusModalBody.textContent = "Could not refresh tags: " + (err && err.message ? err.message : err);
    } finally {
      state.refreshing = false;
      els.btnStatusClose.disabled = false;
      updateFooter();
    }
  }

  function openSearch() {
    els.searchRow.classList.add("open");
    els.searchInput.focus();
  }

  function openInfo() {
    els.infoMeta.textContent =
      "Tag cache: " + (state.tagIndex ? formatStdTimestamp(state.tagIndex.refreshedAt) : "Empty") +
      " \xB7 Session entries cached: " + state.sessionNotesCache.size;
    els.infoModal.classList.add("open");
  }

  // Bind events
  els.btnSidebar.addEventListener("click", () => applySidebarVisibility(!state.prefs.sidebarVisible));
  els.drawerScrim.addEventListener("click", () => applySidebarVisibility(false));
  els.btnRefresh.addEventListener("click", () => refreshTags(false));
  els.btnTheme.addEventListener("click", cycleTheme);
  els.btnExpand.addEventListener("click", () => applyExpandInfo(!state.prefs.expandCardInfo));
  els.btnInfo.addEventListener("click", openInfo);
  els.btnInfoX.addEventListener("click", () => els.infoModal.classList.remove("open"));
  els.btnInfoClose.addEventListener("click", () => els.infoModal.classList.remove("open"));
  els.infoModal.addEventListener("click", (e) => {
    if (e.target === els.infoModal) els.infoModal.classList.remove("open");
  });
  els.btnLightboxClose.addEventListener("click", closeLightbox);
  els.lightboxModal.addEventListener("click", (e) => {
    if (e.target === els.lightboxModal) closeLightbox();
  });
  els.btnStatusClose.addEventListener("click", () => {
    if (!state.refreshing) els.statusModal.classList.remove("open");
  });
  els.statusModal.addEventListener("click", (e) => {
    if (e.target === els.statusModal && !state.refreshing) els.statusModal.classList.remove("open");
  });
  els.btnSearch.addEventListener("click", openSearch);
  els.btnSearchClose.addEventListener("click", () => {
    state.searchQuery = "";
    els.searchInput.value = "";
    els.searchRow.classList.remove("open");
    renderNotesList();
    renderDetailPane();
  });
  els.searchInput.addEventListener("input", () => {
    state.searchQuery = els.searchInput.value;
    renderNotesList();
    renderDetailPane();
  });
  els.tagSearch.addEventListener("input", () => {
    state.tagSearchQuery = els.tagSearch.value;
    renderTagTree();
  });
  els.selDensity.addEventListener("change", () => applyDensity(els.selDensity.value));
  els.selNoteStatus.addEventListener("change", () => {
    state.prefs.noteStatusFilter = els.selNoteStatus.value;
    savePrefs();
    renderNotesList();
  });
  els.selNoteSort.addEventListener("change", () => {
    state.prefs.noteSortMode = els.selNoteSort.value;
    savePrefs();
    renderNotesList();
  });
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.prefs.tagMode = btn.dataset.mode;
      if (state.prefs.tagMode === "free" && state.selectedTags.length > 1) {
        state.selectedTags = [state.selectedTags[0]];
      }
      savePrefs();
      renderTagTree();
      loadNotesLive();
    });
  });
  els.btnClearCache.addEventListener("click", () => {
    safeStorageRemove(CACHE_KEYS.TAG_INDEX);
    state.tagIndex = null;
    state.sessionNotesCache.clear();
    renderTagTree();
    updateFooter();
    setStatus("Tag cache cleared. Click Refresh to rescan.");
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "Escape") {
      if (els.lightboxModal.classList.contains("open")) {
        closeLightbox();
      } else if (els.infoModal.classList.contains("open")) {
        els.infoModal.classList.remove("open");
      } else if (els.statusModal.classList.contains("open") && !state.refreshing) {
        els.statusModal.classList.remove("open");
      } else if (els.searchRow.classList.contains("open")) {
        if (els.searchInput.value) {
          els.searchInput.value = "";
          state.searchQuery = "";
          renderNotesList();
          renderDetailPane();
        } else {
          els.searchRow.classList.remove("open");
        }
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openSearch();
      return;
    }
    if (inInput) return;
    if (e.key === "/") {
      e.preventDefault();
      openSearch();
    } else if (e.key.toLowerCase() === "t") {
      cycleTheme();
    } else if (e.key === "?" || e.key.toLowerCase() === "h") {
      openInfo();
    }
  });

  // Boot
  applyTheme(state.prefs.theme);
  applyDensity(state.prefs.density);
  applyExpandInfo(state.prefs.expandCardInfo);
  els.selNoteStatus.value = state.prefs.noteStatusFilter;
  els.selNoteSort.value = state.prefs.noteSortMode;
  applySidebarVisibility(window.innerWidth > 960 ? state.prefs.sidebarVisible : false);

  renderTagTree();
  updateFooter();

  if (!state.tagIndex) {
    refreshTags(true);
  } else {
    loadNotesLive();
  }
})();
</script>
</body>
</html>`;
}

// anp-11-task-manager-pro/lib/features/renderTaskViewerEmbed.js
async function handleRenderTaskViewerEmbed(app, args = {}) {
  let initialTagIndex = null;
  if (args?.refresh) {
    setPluginStatus(app, "Refreshing Task Explorer tag index\u2026");
    try {
      initialTagIndex = await buildTagIndex(app);
    } catch (err) {
      console.error("Failed to refresh tag index during renderEmbed:", err);
    } finally {
      setPluginStatus(app, "");
    }
  }
  return buildTaskViewerHtml({
    title: "Task Manager Pro \u2014 Explorer",
    initialTagIndex
  });
}
async function handleTaskViewerEmbedCall(app, action, payload = {}) {
  switch (action) {
    case "refreshTags": {
      setPluginStatus(app, "Refreshing tag index\u2026");
      try {
        return await buildTagIndex(app);
      } finally {
        setPluginStatus(app, "");
      }
    }
    case "loadNotesForTags": {
      const tags = Array.isArray(payload?.tags) ? payload.tags : [];
      const mode = typeof payload?.mode === "string" ? payload.mode : "free";
      const includeUntagged = Boolean(payload?.includeUntagged);
      return await fetchNotesWithTasksForTags(app, { tags, mode, includeUntagged });
    }
    case "loadNoteTasks": {
      const noteUUID = typeof payload?.noteUUID === "string" ? payload.noteUUID : "";
      const tasks = await fetchTasksForNote(app, noteUUID);
      return { noteUUID, tasks };
    }
    case "openNote": {
      const noteUUID = typeof payload?.noteUUID === "string" ? payload.noteUUID : "";
      await navigateToNote(app, noteUUID);
      return { ok: true };
    }
    default:
      throw new Error(`Unknown Task Explorer action: ${action}`);
  }
}

// anp-11-task-manager-pro/task-manager-pro.js
var plugin = {
  noteOption: {
    "Note!": handleNoteProgress
  },
  appOption: {
    "Viewer! (Full Screen)": handleOpenTaskViewer,
    "Download Extract Report! (Recommended)": handleDownloadExtractReport,
    "Filtered Report - Summary! (Recommended)": handleFilteredReportSummary,
    "Report Active Tasks!": handleReportActiveTasks,
    "Report Finished Tasks!": handleReportFinishedTasks,
    "Trend Over Dates!": handleTrendOverDates,
    "Eisenhower Matrix!": handleEisenhowerMatrix
  },
  renderEmbed: handleRenderTaskViewerEmbed,
  onEmbedCall: handleTaskViewerEmbedCall
};
var task_manager_pro_default = plugin;


return task_manager_pro_default;
})()