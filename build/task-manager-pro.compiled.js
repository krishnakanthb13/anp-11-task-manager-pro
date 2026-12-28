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

// anp-11-task-manager-pro/task-manager-pro.js
var plugin = {
  noteOption: {
    "Note!": handleNoteProgress
  },
  appOption: {
    "Download Extract Report! (Recommended)": handleDownloadExtractReport,
    "Filtered Report - Summary! (Recommended)": handleFilteredReportSummary,
    "Report Active Tasks!": handleReportActiveTasks,
    "Report Finished Tasks!": handleReportFinishedTasks,
    "Trend Over Dates!": handleTrendOverDates,
    "Eisenhower Matrix!": handleEisenhowerMatrix
  }
};
var task_manager_pro_default = plugin;


return task_manager_pro_default;
})()