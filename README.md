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

Current baseline: **10/10 suites, 88/88 tests passing**.

### Install in Amplenote
1. Copy the compiled contents of `build/task-manager-pro.compiled.js`.
2. In Amplenote, create/edit a plugin note and paste the bundle into the plugin code block.
3. Optionally configure the **Emoji** plugin setting (defaults to `"default"`).

## Features

### Note Option (`noteOption`)
- **Note!** — Updates a note's `### Progress` section (separated with `---`) with an emoji progress bar and a categorized footnote list (`Pending`, `Completed`, `Dismissed`).

### App Options (`appOption`)
- **Viewer! (Full Screen)** — Opens a zero-CDN, responsive 3-pane Task Explorer (`Tags` → `Notes with Tasks` → `Selected Note's Tasks`). Only the tag tree and note counts are cached locally in `localStorage` (`ANP_TaskMgr_TagCache_v1`) for fast startup; selecting tags or notes fetches notes and tasks **live and dynamically** for the session. Includes:
  - Collapsible `/` nested tag tree with `FREE` / `OR` / `AND` modes, `All Notes`, `Untagged`, and live tag filter.
  - 8 cycling themes (`T` — 4 light + 4 dark), density toggle (`Compact` / `Cozy` / `Spacious`), inline Lucide-style SVG icons, shimmer loading skeletons, and responsive mobile drawer/detail views.
  - Rich Kanban-style task cards: lazy-loaded inline images with click-to-zoom lightbox, clickable external & Amplenote internal links, `**bold**` / `*italic*` / `` `code` `` / `~~strike~~` formatting, clean `<mark>` highlight rendering (with `<!-- ... -->` metadata comments stripped), Eisenhower badges, score & date chips with format toggle (`YYYY-MM-DD` / `DD/MM/YYYY` / `MM/DD/YYYY`), visual sorting, and per-card **`ℹ`** details toggles alongside the global **`Details`** toggle.
  - Spyglass search (`/` or `Ctrl+F`), locked **`↻ Refresh`** status modal, **`?`** Info & Shortcuts modal, and standardized timestamps.
- **Download Extract Report! (Recommended)** — Prompts for OR/AND tags and output format (`download_md`, `download_csv`, `download_txt`, `download_json`), then downloads matching tasks across your notes.
- **Filtered Report - Summary! (Recommended)** — Prompts for OR/AND tags, time span (`today`, `yesterday`, `thisweek`, `lastweek`, `thismonth`, `lastmonth`, `all`, or `custom` dates), task status (`completed`, `dismissed`, `hidden`, `starts`, `ends`), priority (`all`, `none`, `imp`, `urg`, `imp_urg`), and output method (new note or downloadable file).
- **Report Active Tasks!** — Creates a new `-reports/-task-manager` note listing every note with at least one pending task, its completion bar, counts, and total score.
- **Report Finished Tasks!** — Creates a new report note listing every note with zero pending tasks and at least one completed or dismissed task.
- **Trend Over Dates!** — Aggregates completed and dismissed task counts and scores grouped by date and status into a pivot-style Markdown table.
- **Eisenhower Matrix!** — Classifies pending tasks across all notes into the four Eisenhower quadrants (Important & Urgent, Important & Not Urgent, Not Important & Urgent, Not Important & Not Urgent).

## Configuration

| Setting | Default | Description |
| :--- | :--- | :--- |
| `Emoji` | `"default"` | Progress bar symbol pair. Supported keys: `default`, `stars`, `circles`, `hearts`, `fire`, `custom`, `moons`, `books`, `faces`, `trees`, `fruits`, `paws`, `fish`, `sports`, `flowers`, `diamonds`, `planes`, `clouds`, `arrows`, `clocks`, `notes`, `pencils`. Unknown values fall back to `default`. |

> **Note:** Generated report notes are automatically tagged with `-reports/-task-manager`.

## Documentation
- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Architecture, module responsibilities, and data flow.
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Design principles and rationale behind recent refactors.
- [SECURITY.md](SECURITY.md) — Security audit history and resolved hardening items.
- [test/task-manager-pro.test.md](test/task-manager-pro.test.md) — Latest Jest test report.

## Contributing & License
Run `npx prettier --write` and `npx jest "anp-11-task-manager-pro/test"` before committing changes. Follow the repository's licensing terms at the root level.
