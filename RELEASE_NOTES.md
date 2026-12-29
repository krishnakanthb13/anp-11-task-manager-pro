# Release Notes — Task Manager Pro (`anp-11-task-manager-pro`)

## v0.0.25 (2026-12-28)

- **Install (Amplenote Plugins):** https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
- **Video Walkthrough (YouTube):** https://youtu.be/0SgyPK1JhTI
- **Source & Docs (GitHub):** https://github.com/krishnakanthb13/anp-11-task-manager-pro

### 🚀 New Features
- **Interactive 3-Pane Task Explorer (`Viewer! (Full Screen)`):** Zero-CDN responsive embed (`Tags` → `Notes with Tasks` → `Selected Note's Tasks`) with collapsible nested tag tree, `FREE`/`OR`/`AND` modes, `All Notes`, `Untagged`, and live tag filtering.
- **8 Curated Themes & Layout Controls:** Cycle through 4 light and 4 dark themes (`T`), toggle card density (`Compact` / `Cozy` / `Spacious`), date formats (`YYYY-MM-DD` / `DD/MM/YYYY` / `MM/DD/YYYY`), and per-card or global task details.
- **Rich Task Cards & Navigation:** Inline image previews with click-to-zoom lightbox (`no-referrer`), clickable external and internal Amplenote links, bold/italic/code/strikethrough and clean `<mark>` highlight rendering, Eisenhower badges, score/date chips, spyglass search (`/` or `Ctrl+F`), closable Refresh modal, and scrollable Info & Shortcuts guide (`?`).
- **Portfolio Reports & Exports:**
  - `Note!` (`noteOption`) auto-creates a `## Progress` section (two blank lines + `---`) when missing, waits 2 seconds for indexing, guards existing headings lacking a `---` divider, and updates the section with an emoji progress bar and categorized footnotes (`Pending`, `Completed`, `Dismissed`).
  - `Download Extract Report! (Recommended)` exports filtered tasks to Markdown, CSV, TXT, or JSON.
  - `Filtered Report - Summary! (Recommended)` filters by OR/AND tags, time spans (including validated `custom` `dd-MMM-yyyy` ranges), status, and priority, outputting to a new note or downloadable file.
  - `Report Active Tasks!`, `Report Finished Tasks!`, `Trend Over Dates!`, and `Eisenhower Matrix!` generate `-reports/-task-manager` report notes.

### ⚡ Improvements
- **Cooperative Batched Scanning:** Vault-wide scans use `Promise.allSettled` batches (`VIEWER_SCAN_BATCH_SIZE = 10`) with partial-failure logging and clear user alerts.
- **Consistent Vault & Tag Policy:** Vault notes (`vault: true`) are excluded across tag counts, viewer scans, exports, and reports. `AND` tag mode performs true per-tag intersections (and `OR + AND` computes `OR ∩ AND`).
- **Viewer State & Accessibility Hardening:** Sanitized persisted preferences and tag cache (`ANP_TaskMgr_Prefs_v1`, `ANP_TaskMgr_TagCache_v1`), race-safe request epoch checks, focus trap/restore for modals, `aria-live` status announcements, theme-matched scrollbars, and preserved desktop sidebar preferences on narrow viewports.
- **CSV & Report Safety:** UTF-8 BOM on CSV exports, numeric-safe formula neutralization, empty cells for `null`/`undefined`, timestamped download filenames, and Amplenote's 100,000-character `insertNoteContent` cap with an explicit truncation notice.

### 🐛 Bug Fixes
- Fixed false-positive `"Failed to update the Progress section."` alert when Amplenote's `app.replaceNoteContent` returns `false` after updating footnotes/`<mark>` content (now logs a warning instead; thrown API errors still alert).
- Fixed missing `Progress` section handling in `Note!` to auto-insert `## Progress\n\n\n---\n`, wait 2 s, and refuse to overwrite an existing `Progress` heading lacking a `---` divider.
- Fixed exclusive task status counting so tasks with both `completedAt` and `dismissedAt` count once as completed (preventing 200% progress and double-counted trends).
- Fixed local date/week/month boundaries, inclusive custom `Till` dates through `23:59:59.999`, and strict rejection of impossible dates (`31-Feb-2024`, `29-Feb-2023`).
- Fixed unknown or prototype-key `Emoji` settings (`constructor`, `__proto__`, `toString`) to safely fall back to `default`.
- Fixed prompt cancellation checks before destructuring and validated export/report formats prior to scanning.
- Fixed malformed repeat-rule badges, unsafe `javascript:`/`data:` URLs, and unsafe CSS color values in rendered `<mark>` tags.

### 📚 Documentation
- Added file-header JSDoc to `task-manager-pro.js` and verified JSDoc coverage across all exported functions in `lib/`.
- Updated `README.md` with the Amplenote plugin-note metadata table (`name`, `description`, `icon`, `setting`: `Emoji`), step-by-step installation guide, and `lib/` + `esbuild` technical overview.
- Synced `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`, and `ds.md`.

### 🏗️ Infrastructure & Maintenance
- Rebuilt compiled IIFE bundle `build/task-manager-pro.compiled.js` via `node esbuild.js 11` with no module exports or trailing semicolon.
- Added GPL v3 `LICENSE` (`Copyright (C) 2026 Krishna Kanth B`).
- Verified Jest test suite: **10/10 suites, 120/120 tests passing**.
