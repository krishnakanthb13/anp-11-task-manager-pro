# Task Manager Pro (`anp-11-task-manager-pro`)

An Amplenote plugin for tracking per-note task progress, generating portfolio-level task reports (Active, Finished, Trend Over Dates, Eisenhower Matrix), and exporting filtered task datasets to Markdown, CSV, TXT, or JSON.

## Quick Start

### Build the Plugin Bundle
From the repository root:

```powershell
node esbuild.js 11
```

This compiles `anp-11-task-manager-pro/task-manager-pro.js` into `anp-11-task-manager-pro/build/task-manager-pro.compiled.js`.

### Run the Test Suite
```powershell
$env:NODE_OPTIONS="--experimental-vm-modules"
npx jest "anp-11-task-manager-pro/test" --verbose
```

Current baseline: **10/10 suites, 117/117 tests passing**; ESLint clean (0 errors).

```powershell
npx eslint "anp-11-task-manager-pro/task-manager-pro.js" "anp-11-task-manager-pro/lib/"
```

### Install in Amplenote
1. Copy the compiled contents of `build/task-manager-pro.compiled.js`.
2. In Amplenote, create/edit a plugin note and paste the bundle into the plugin code block.
3. Optionally configure the **Emoji** plugin setting (defaults to `"default"`).

## Data Policy

- **Vault notes are excluded consistently** from tag counts, viewer scans, exports, and report notes: note handles with `vault: true` are skipped by every query.
- **Tag filters:** OR tags are unioned; AND tags are intersected tag-by-tag (`app.filterNotes({ tag })` matches multiple comma-separated tags as OR, so AND is computed via per-tag intersections). When both are supplied, the AND intersection is applied to the OR union.
- **Local cache:** only tag names/counts (`ANP_TaskMgr_TagCache_v1`) and viewer preferences (`ANP_TaskMgr_Prefs_v1`) are stored in `localStorage`; note bodies and tasks stay in memory for the session (session cache capped at 20 selections).
- **External images:** image links inside task markdown are loaded directly from their `http(s)` host for inline previews/lightbox with `referrerpolicy="no-referrer"` (no `fetch`/XHR/WebSocket calls are made by the plugin). Images from untrusted/shared notes may still contact their host.
- **Timestamps:** all displayed timestamps (`Note!`, exports, reports, trend dates, report filenames) use local time; task timestamps remain UTC seconds from Amplenote's task API.

## Features

### Note Option (`noteOption`)
- **Note!** — Updates the note's `### Progress` section (separated with `---`) with an emoji progress bar and a categorized footnote list (`Pending`, `Completed`, `Dismissed`). Uses the explicit `noteUUID` hook argument (falling back to `app.context.noteUUID`), uses exclusive task statuses (a task with both completion and dismissal timestamps counts once as completed), displays local timestamps, and alerts on missing sections or API errors.

### App Options (`appOption`)
- **Viewer! (Full Screen)** — Opens a zero-CDN, responsive 3-pane Task Explorer (`Tags` → `Notes with Tasks` → `Selected Note's Tasks`). Only the tag tree and note counts are cached locally in `localStorage` (`ANP_TaskMgr_TagCache_v1`) for fast startup; selecting tags or notes fetches notes and tasks **live and dynamically** for the session. Includes:
  - Collapsible `/` nested tag tree with `FREE` / `OR` / `AND` modes (real per-tag AND intersection), `All Notes`, `Untagged`, and live tag filter. Vault notes are excluded.
  - 8 cycling themes (`T` — 4 light + 4 dark), density toggle (`Compact` / `Cozy` / `Spacious`), inline Lucide-style SVG icons, shimmer loading skeletons, and responsive mobile drawer/detail views. The desktop sidebar preference is preserved when opened on narrow viewports, and viewport changes reconcile layout classes.
  - Rich Kanban-style task cards: lazy-loaded inline images with click-to-zoom lightbox and `no-referrer`, clickable external & Amplenote internal links, `**bold**` / `*italic*` / `` `code` `` / `~~strike~~` formatting, clean `<mark>` highlight rendering (with `<!-- ... -->` metadata comments stripped), Eisenhower badges, score & date chips with format toggle (`YYYY-MM-DD` / `DD/MM/YYYY` / `MM/DD/YYYY`), visual sorting, and per-card **`ℹ`** details toggles alongside the global **`Details`** toggle.
  - Live right-pane task refresh is reconciled back into the middle-pane note cards, search index, session cache, and footer counts. Stale in-flight requests are ignored even when a cached scope is selected quickly.
  - Persisted preferences and tag cache are validated/sanitized; a freshly scanned `renderEmbed` tag index takes precedence and is saved; stale localStorage tag data cannot crash rendering.
  - Spyglass search (`/` or `Ctrl+F`), closable **`↻ Refresh`** status modal with bounded RPC timeouts, scrollable **`?`** Info & Shortcuts modal (with theme-matched scrollbar and guides for reading numbers across the Tags, Notes, Tasks, and Footer panes), standardized timestamps, focus trap/restore for modals, `aria-live` status announcements, and keyboard-accessible tag rows.
- **Download Extract Report! (Recommended)** — Prompts for OR/AND tags (accepts array or comma-separated tag values), validates the download format, collects tasks in batches, and downloads matching tasks across notes as Markdown/CSV/TXT/JSON. Exports have timestamped filenames, CSV has a UTF-8 BOM, null cells are empty, formula neutralization applies to strings while numeric values stay numeric, and empty matches show an alert instead of failing silently.
- **Filtered Report - Summary! (Recommended)** — Prompts for OR/AND tags, time span (`today`, `yesterday`, `thisweek`, `lastweek`, `thismonth`, `lastmonth`, `all`, or `custom` dates), task status (`completed`, `dismissed`, `hidden`, `starts`, `ends`), priority (`all`, `none`, `imp`, `urg`, `imp_urg`), and output method (new note or downloadable file).
  - Time spans are inclusive of full local periods (full current/previous week and month) and custom `dd-MMM-yyyy` dates run through 23:59:59.999 of the Till date.
  - Invalid custom dates (including impossible dates like `31-Feb-2024`), `From > Till`, missing/unknown output formats (checked before scanning), and empty matches are validated with clear alerts. Status filtering for `completed`/`dismissed` uses the exclusive `getTaskStatus()` rule.
  - "Insert into New Note" sanitizes note names/task content to single-line safe text.
- **Report Active Tasks!** — Creates a new `-reports/-task-manager` note listing every non-vault note with at least one pending task, its completion bar, exclusive counts, and total score (sum across all tasks in the note).
- **Report Finished Tasks!** — Creates a new report note listing every non-vault note with zero pending tasks and at least one completed or dismissed task.
- **Trend Over Dates!** — Aggregates completed and dismissed task counts and scores grouped by local date and status into a pivot-style Markdown table. A task with both timestamps is counted once (as completed). Alerts when no completed/dismissed tasks exist.
- **Eisenhower Matrix!** — Classifies only pending tasks across all non-vault notes into the four Eisenhower quadrants and sums pending-task scores.

All vault-wide report/export handlers scan notes in cooperative batches (`Promise.allSettled` with `VIEWER_SCAN_BATCH_SIZE`), report partial failures in the console, alert/log instead of throwing unhandled errors, and cap generated note content at Amplenote's documented **100,000-character** limit with an explicit truncation notice.

Generated report notes are automatically tagged with `-reports/-task-manager`.

## Configuration

| Setting | Default | Description |
| :--- | :--- | :--- |
| `Emoji` | `"default"` | Progress bar symbol pair. Supported keys: `default`, `stars`, `circles`, `hearts`, `fire`, `custom`, `moons`, `books`, `faces`, `trees`, `fruits`, `paws`, `fish`, `sports`, `flowers`, `diamonds`, `planes`, `clouds`, `arrows`, `clocks`, `notes`, `pencils`. Unknown values (and prototype keys such as `constructor`/`__proto__`) safely fall back to `default`. |

## Documentation
- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Architecture, module responsibilities, and data flow.
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Design principles and rationale behind recent refactors.
- [SECURITY.md](SECURITY.md) — Security audit history and resolved hardening items.
- [ds.md](ds.md) — Audit findings and remediation status.
- [test/task-manager-pro.test.md](test/task-manager-pro.test.md) — Latest Jest test report.

## Contributing & License
Run `npx prettier --write` and `npx jest "anp-11-task-manager-pro/test"` before committing changes. Follow the repository's licensing terms at the root level.
