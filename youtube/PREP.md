# YouTube Video Preparation (PREP.md)

This document contains packaging metadata, a Gemini 3.8 Flash TTS Director Prompt, a synchronized user-focused walkthrough script, and an optional maintainer overview for **Task Manager Pro** (`v0.0.25`) in Amplenote.

---

## 1. Packaging Metadata

### Title Options
*   **Option A (Clear & Direct):** How to Use the Task Manager Pro Plugin in Amplenote
*   **Option B (Benefit-driven):** Master All Your Amplenote Tasks with Task Manager Pro (3-Pane Viewer, Reports & Exports)

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (`#1E1E1E`) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (`#007AFF`) or bold accent color, aligned to the center.
  - **TASK MANAGER PRO** should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

✅ COMPLETE GUIDE TO THE TASK MANAGER PRO PLUGIN FOR AMPLENOTE

A straightforward, fact-based walkthrough of Task Manager Pro (v0.0.25) for Amplenote. In this video, we cover every user-facing feature in the plugin—from the interactive full-screen 3-pane Task Explorer and per-note emoji progress bars to portfolio reports (Active Tasks, Finished Tasks, Trend Over Dates, Eisenhower Matrix, Filtered Summary) and filtered task exports to Markdown, CSV, TXT, and JSON.

Whether you want to quickly browse tasks by nested tags, track progress inside a single project note, or export a clean spreadsheet of filtered tasks, Task Manager Pro brings everything into one workflow.

🔗 ESSENTIAL LINKS & RESOURCES
* Install Plugin: https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
* Video Link: https://youtu.be/0SgyPK1JhTI
* GitHub Repo: https://github.com/krishnakanthb13/anp-11-task-manager-pro
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🕒 VIDEO TIMESTAMPS
0:00 - Introduction & Overview
0:31 - Emoji Setting Configuration
1:15 - Per-Note Progress Bars (Note!)
2:10 - Full-Screen 3-Pane Task Explorer (Viewer!)
3:56 - Download Extract Report (MD, CSV, TXT, JSON)
4:33 - Filtered Report Summary (Custom Dates, Status & Priority)
5:19 - Portfolio Reports (Active, Finished, Trend Over Dates & Eisenhower Matrix)
6:12 - Wrap-Up & Links

📋 FEATURE BREAKDOWN

SETTINGS
* Emoji: Choose one of 22 built-in symbol pairs for progress bars (`default`, `stars`, `circles`, `hearts`, `fire`, `custom`, `moons`, `books`, `faces`, `trees`, `fruits`, `paws`, `fish`, `sports`, `flowers`, `diamonds`, `planes`, `clouds`, `arrows`, `clocks`, `notes`, `pencils`). Unrecognized values safely fall back to `default`.

NOTE OPTION
* Note!: Updates a note's `Progress` section (separated with `---`) with an emoji progress bar, percentage, local timestamp, and categorized footnotes for Pending, Completed, and Dismissed tasks. Automatically inserts `## Progress` with two blank lines and `---` if missing, and refuses to overwrite an existing `Progress` heading lacking `---`.

TASK EXPLORER (`Viewer! (Full Screen)`)
* 3-Pane Explorer: Browse `Tags` → `Notes with Tasks` → `Selected Note's Tasks` with a collapsible nested `/` tag tree, `All Notes`, `Untagged`, and live tag search.
* Tag Modes: Switch between `FREE`, `OR`, and true `AND` tag intersection modes. Vault notes are excluded from counts and scans.
* Themes & Display: Cycle through 8 themes (4 light, 4 dark — press `T`), toggle density (`Compact`, `Cozy`, `Spacious`), switch date formats (`YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`), and toggle per-card or global task details.
* Rich Task Cards: Inline image previews with click-to-zoom lightbox, clickable external and internal Amplenote links, bold/italic/code/strikethrough and highlight rendering, Eisenhower badges, score and date chips, and visual sorting.
* Search & Modals: Spyglass search (`/` or `Ctrl+F`), closable Refresh status modal, and scrollable Info & Shortcuts guide (`?`).

EXPORTS & REPORTS (`appOption`)
* Download Extract Report! (Recommended): Filter by OR/AND tags and download matching tasks as Markdown, CSV, TXT, or JSON with timestamped filenames.
* Filtered Report - Summary! (Recommended): Filter by OR/AND tags, time span (`today`, `yesterday`, `thisweek`, `lastweek`, `thismonth`, `lastmonth`, `all`, or validated `custom` `dd-MMM-yyyy` dates), status (`completed`, `dismissed`, `hidden`, `starts`, `ends`), and priority (`all`, `none`, `imp`, `urg`, `imp_urg`), outputting to a new note or downloadable file.
* Report Active Tasks!: Creates a tagged `-reports/-task-manager` note listing non-vault notes with pending tasks, progress bars, exclusive counts, and total score.
* Report Finished Tasks!: Creates a report note listing non-vault notes with zero pending tasks and at least one completed or dismissed task.
* Trend Over Dates!: Groups completed and dismissed task counts and scores by local date into a pivot-style Markdown table.
* Eisenhower Matrix!: Organizes pending tasks across all non-vault notes into the four Eisenhower quadrants with pending-task score totals.

#Amplenote #TaskManagement #PKM #Productivity #EisenhowerMatrix #NoteTaking #OpenSource

---

## 2. Gemini 3.8 Flash TTS Director Prompt

> Paste the **Audio Profile**, **Scene**, and **Director's Notes** into the Google AI Studio Speech workspace director prompt, and paste the **Transcript** below it into the transcript field. (For API pipelines, keep `text` strictly as the verbatim transcript plus `<long pause>` inline tags; configure voice persona via Voice design and set per-turn tone in `speech_metadata.style`.)

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator; clear, neutral American accent; calm, articulate, and engaging cadence.

SCENE:
Setting: Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Keep delivery conversational and factual with no hype.
Pause cleanly between sections where <long pause> appears on its own line.
Enunciate acronyms clearly as separate letters (C-S-V, T-X-T, J-S-O-N, O-R, A-N-D, U-R-L).
Do not read markdown symbols or raw punctuation aloud.

Hello everyone! In this video, we're taking a complete walkthrough of Task Manager Pro, version zero point zero point two five, for Amplenote. If you manage tasks across lots of notes, this plugin gives you a visual Task Explorer, per-note progress bars, portfolio-level reports, and clean file exports, all right inside Amplenote. It is available through the Amplenote Plugin Marketplace, so let's jump straight into settings and every feature you can use.

<long pause>

First, let's look at configuration. Task Manager Pro has ONE plugin setting, called Emoji. It controls the symbol pair used in your progress bars. By default it uses black and green squares, and you can choose from twenty-two built-in sets, including stars, circles, hearts, fire, custom, moons, books, faces, trees, fruits, paws, fish, sports, flowers, diamonds, planes, clouds, arrows, clocks, notes, and pencils. If you enter a name that is not recognized, the plugin safely falls back to the default set. In short: one simple setting gives every progress bar your preferred visual style.

<long pause>

Moving on to the note option, called Note Exclamation Mark. When you run it on a note, it looks for a Progress heading separated by a horizontal rule. If no Progress section exists yet, it automatically adds a new Progress heading with two blank lines and a horizontal rule at the top of the note, waits two seconds, and then fills it in. If a Progress heading already exists without a horizontal rule beneath it, the plugin stops and alerts you so none of your note content gets overwritten. Once ready, it updates the section with an emoji progress bar, a completion percentage, a local timestamp, and a categorized footnote list for Pending, Completed, and Dismissed tasks. If a task has both a completion and dismissal timestamp, it counts ONCE as completed so your progress stays accurate. In short: one click gives any project note a safe, live, accurate task summary.

<long pause>

Now let's look at the centerpiece app option: Viewer, Full Screen. This opens a responsive three-pane Task Explorer directly inside Amplenote. On the left is your collapsible nested tag tree, along with All Notes, Untagged, and a live tag filter. You can switch between FREE, O-R, and true A-N-D tag intersection modes. Vault notes are automatically excluded from counts and scans. The tag tree loads quickly from cache, while selecting tags or notes fetches the latest notes and tasks live for your session.

<long pause>

In the middle pane you see every matching note that contains tasks, complete with status filters and sorting. In the right pane you see rich Kanban-style task cards for the selected note. Cards support inline image previews with a click-to-zoom lightbox, clickable external and internal Amplenote links, bold, italic, code, strikethrough, and clean highlight rendering, plus Eisenhower badges, score chips, and date chips. You can cycle through eight curated themes -- four light and four dark -- by pressing the T key, switch between Compact, Cozy, and Spacious density, change date formats between year-month-day, day-month-year, and month-day-year, and toggle either a single card's details or all details at once. You can also open search with the slash key or Control F, refresh your tag index from a closable status window, and press the question mark key for the built-in info and shortcuts guide. In short: Viewer gives you a fast, themeable, keyboard-friendly hub for exploring every task across your notes.

<long pause>

Next is Download Extract Report, Recommended. When you select it, a prompt asks for optional O-R tags, optional A-N-D tags, and a download format: Markdown, C-S-V, T-X-T, or J-S-O-N. It validates your format choice before scanning, collects matching tasks across non-vault notes, and downloads a timestamped file. If you cancel the prompt or no tasks match, the plugin displays a clear alert. In short: pull a clean, portable backup or spreadsheet of any filtered set of tasks in seconds.

<long pause>

Moving on to Filtered Report Summary, Recommended. This lets you filter tasks by O-R tags, A-N-D tags, a time span -- today, yesterday, this week, last week, this month, last month, all time, or custom dates -- plus task status like completed, dismissed, hidden, starts, or ends, and priority levels covering all, none, important, urgent, or both important and urgent. For custom dates, you enter day, three-letter month, and four-digit year, and the plugin checks for valid dates and confirms your start date is not after your end date. You can save the summary directly into a new tagged note or download it as a file. In short: build laser-focused task reports for any date window and priority slice.

<long pause>

Finally, let's cover the four one-click portfolio report options. Every generated report is automatically tagged under dash reports, slash, dash task manager. Report Active Tasks creates a note listing every non-vault note with at least one pending task, along with its progress bar, exclusive counts, and total score. Report Finished Tasks lists every note with zero pending tasks and at least one completed or dismissed task. Trend Over Dates groups your completed and dismissed task counts and scores by local date into a pivot-style Markdown table, counting each task only once. And Eisenhower Matrix sorts all pending tasks across your non-vault notes into the four Eisenhower quadrants with pending score totals. In short: four instant snapshots of what is active, what is done, how you are trending, and what deserves focus next.

<long pause>

That covers every setting and feature in Task Manager Pro version zero point zero point two five. Check out the links in the description for the GitHub repository, documentation, and more Amplenote plugins. Thanks for watching, and happy organizing!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### Introduction & Overview
Hello everyone! In this video, we're taking a complete walkthrough of **Task Manager Pro (`v0.0.25`)** for Amplenote. If you manage tasks across lots of notes, this plugin gives you a visual Task Explorer, per-note progress bars, portfolio-level reports, and clean file exports—all inside Amplenote. It is available through the Amplenote Plugin Marketplace, so let's jump straight into settings and features.

### Settings & Configuration (`Emoji`)
Task Manager Pro has one configurable setting: **`Emoji`**.
- **Default:** `default` (`⬛` / `🟩`)
- **22 Built-in Sets:** `default`, `stars`, `circles`, `hearts`, `fire`, `custom`, `moons`, `books`, `faces`, `trees`, `fruits`, `paws`, `fish`, `sports`, `flowers`, `diamonds`, `planes`, `clouds`, `arrows`, `clocks`, `notes`, `pencils`.
- **Fallback:** Unknown names safely fall back to `default`.

**TL;DR:** One simple setting gives every progress bar your preferred visual style.

### Per-Note Progress Bars (`Note!`)
- Run **`Note!`** from the note menu on any note.
- If no `Progress` section exists, automatically inserts `## Progress` with two blank lines and `---` at the top, waits 2 seconds, and then populates it.
- If a `Progress` heading already exists without a `---` divider before the next heading, alerts and refuses to overwrite to protect your content.
- Updates the section with an emoji progress bar, percentage, local timestamp, and categorized footnote list (`Pending`, `Completed`, `Dismissed`).
- Tasks with both completion and dismissal timestamps count once as completed.

**TL;DR:** One click gives any project note a live, accurate task summary.

### Full-Screen 3-Pane Task Explorer (`Viewer! (Full Screen)`)
- Opens a responsive 3-pane explorer inside Amplenote: **Tags** → **Notes with Tasks** → **Selected Note's Tasks**.
- **Left Pane (Tags):** Collapsible nested `/` tag tree, `All Notes`, `Untagged`, and live tag filter. Switch between `FREE`, `OR`, and true `AND` intersection modes. Vault notes are excluded. Tag tree loads fast from cache; selecting tags or notes fetches live data for the session.
- **Middle Pane (Notes):** Lists matching notes containing tasks with status filters and sorting.
- **Right Pane (Tasks):** Rich Kanban-style task cards with:
  - Inline image previews and click-to-zoom lightbox
  - Clickable external and internal Amplenote links
  - `**bold**`, `*italic*`, `` `code` ``, `~~strikethrough~~`, and clean `<mark>` highlight rendering
  - Eisenhower badges, score chips, and date chips
  - Per-card `ℹ` details toggle and global `Details` toggle
- **Themes & Controls:**
  - Press **`T`** to cycle **8 curated themes** (4 light: Clean Daylight, Sepia Parchment, Matcha Latte, Nord Frost; 4 dark: Midnight Slate, Nord Arctic, Dracula Neo, Emerald Forest).
  - Density toggle: `Compact` / `Cozy` / `Spacious`.
  - Date format toggle: `YYYY-MM-DD` / `DD/MM/YYYY` / `MM/DD/YYYY`.
  - Search with **`/`** or **`Ctrl+F`**, closable **`↻ Refresh`** status modal, and scrollable **`?`** Info & Shortcuts guide.

**TL;DR:** A fast, themeable, keyboard-friendly hub for exploring every task across your notes.

### Download Extract Report (`Download Extract Report! (Recommended)`)
- Prompts for optional `OR` tags, optional `AND` tags, and download format (`Markdown`, `CSV`, `TXT`, or `JSON`).
- Validates the format before scanning, collects matching tasks across non-vault notes, and downloads a timestamped file.
- Alerts clearly on cancellation or when no tasks match.

**TL;DR:** Pull a clean, portable backup or spreadsheet of any filtered set of tasks in seconds.

### Filtered Report Summary (`Filtered Report - Summary! (Recommended)`)
- Prompts for:
  - `OR` tags and `AND` tags
  - Time span: `today`, `yesterday`, `thisweek`, `lastweek`, `thismonth`, `lastmonth`, `all`, or `custom` (`dd-MMM-yyyy` dates validated for real calendar dates and `From <= Till`)
  - Status: `completed`, `dismissed`, `hidden`, `starts`, `ends`
  - Priority: `all`, `none`, `imp`, `urg`, `imp_urg`
  - Output method: new note or downloadable file

**TL;DR:** Build laser-focused task reports for any date window and priority slice.

### One-Click Portfolio Reports
All generated report notes are automatically tagged with `-reports/-task-manager`:
- **`Report Active Tasks!`** — Non-vault notes with at least one pending task, progress bar, exclusive counts, and total score.
- **`Report Finished Tasks!`** — Non-vault notes with zero pending tasks and at least one completed or dismissed task.
- **`Trend Over Dates!`** — Completed and dismissed task counts and scores grouped by local date in a pivot-style Markdown table (each task counted once).
- **`Eisenhower Matrix!`** — Classifies pending tasks across all non-vault notes into the four Eisenhower quadrants with pending-task score totals.

**TL;DR:** Four instant snapshots of what is active, what is done, how you are trending, and what deserves focus next.

### Wrap-Up
That covers every setting and feature in **Task Manager Pro `v0.0.25`**. Visit the GitHub repo, documentation, and plugin directory linked in the description. Thanks for watching, and happy organizing!

---

## 4. Optional: Maintainer Code Walkthrough (Separate Developer Video)

For contributors maintaining `anp-11-task-manager-pro`:
- **Entry Point (`task-manager-pro.js`):** Slim wiring module exporting `noteOption`, `appOption`, `renderEmbed`, and `onEmbedCall`.
- **API Layer (`lib/amplenoteApi.js`):** Encapsulates `app.*` calls, `normalizeTagValues()`, per-tag `AND` intersection + `OR ∩ AND` logic, vault note exclusion (`vault: true`), cooperative `Promise.allSettled` batching (`VIEWER_SCAN_BATCH_SIZE = 10`), and Amplenote's 100,000-character `insertNoteContent` cap.
- **Embed Engine (`lib/htmlBuilder.js` + `lib/features/renderTaskViewerEmbed.js`):** Zero-CDN HTML/CSS/JS shell, `onEmbedCall` RPC bridge, sanitized `localStorage` caches (`ANP_TaskMgr_TagCache_v1`, `ANP_TaskMgr_Prefs_v1`), request-epoch race guards, `no-referrer` image previews, and strict URL/color allowlists.
- **Pure Utilities (`lib/utils/`):** `dateUtils.js` (local boundaries & strict custom date parsing), `taskUtils.js` (exclusive `getTaskStatus()`, scoring, repeat-rule formatting), `progressBar.js` (safe emoji lookup), `exportUtils.js` (UTF-8 BOM CSV, numeric-safe formula neutralization, deferred URL revoke), and `viewerUtils.js` (nested tag tree, note summaries, sorting).
- **Build & Verification:** `node esbuild.js 11` bundles into `build/task-manager-pro.compiled.js` (IIFE). Tests run with `node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-11-task-manager-pro/test" --runInBand` (**10/10 suites, 120/120 tests passing**).
