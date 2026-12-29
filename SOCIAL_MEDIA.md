# Social Media Drafts — Task Manager Pro (`anp-11-task-manager-pro`)

## Released: Task Manager Pro v0.0.25

### LinkedIn

I just released Task Manager Pro v0.0.25, an open-source Amplenote plugin designed to turn scattered note tasks into a fast, structured workspace.

If you manage tasks across dozens or hundreds of notes in Amplenote, Task Manager Pro brings portfolio-level visibility without leaving your vault:

- Interactive 3-Pane Task Explorer (Viewer! Full Screen): Browse a collapsible nested tag tree with FREE, OR, and true AND tag intersections, view notes that have tasks, and inspect rich Kanban-style task cards with inline image previews, lightbox zoom, Eisenhower badges, score and date chips, and spyglass search.
- 8 Curated Themes and Density Controls: Cycle between 4 light and 4 dark themes, adjust card density (Compact, Cozy, Spacious), and customize date formats with full keyboard shortcuts.
- Per-Note Progress Bars: Run Note! to update (or auto-create with a safe --- divider) any note's Progress section with a customizable emoji bar (22 built-in sets) and categorized footnotes for Pending, Completed, and Dismissed tasks.
- Reports and Exports: Generate Active Tasks, Finished Tasks, Trend Over Dates, Eisenhower Matrix, and Filtered Summary reports directly into tagged Amplenote notes, or export filtered task datasets to Markdown, CSV, TXT, or JSON.

What makes v0.0.25 solid under the hood:
- Zero-CDN embed architecture with no external tracking or network fetches (inline task images use no-referrer).
- Vault notes excluded consistently across tag counts, viewer scans, reports, and exports.
- Batched task scanning, strict custom date validation, safe CSV formula neutralization, and exclusive task status counting.
- 100% clean build and 10/10 Jest test suites (120/120 tests passing).

Install from Amplenote Plugin Marketplace:
https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX

Watch the walkthrough on YouTube:
https://youtu.be/0SgyPK1JhTI

Check out the full source code, release notes, and documentation on GitHub:
https://github.com/krishnakanthb13/anp-11-task-manager-pro

#OpenSource #Amplenote #PKM #Productivity #JavaScript #TaskManagement #Dev #Update

---

### Twitter / X

Task Manager Pro v0.0.25 for Amplenote!
3-pane Task Explorer (8 themes, OR/AND tags), emoji progress bars, reports & MD/CSV/TXT/JSON exports.

Install: https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
Video: https://youtu.be/0SgyPK1JhTI

---

### Bluesky

Task Manager Pro v0.0.25 for Amplenote! Zero-CDN 3-pane Task Explorer (8 themes, AND/OR tags), emoji progress bars, reports & MD/CSV/TXT/JSON exports.

Install: https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
Video: https://youtu.be/0SgyPK1JhTI

#Amplenote #OpenSource

---

### Mastodon

Released Task Manager Pro v0.0.25 for Amplenote!
- Zero-CDN 3-pane Task Explorer (FREE/OR/AND tags, 8 themes, search)
- Per-note emoji progress bars (22 sets)
- Active, Finished, Trend, Eisenhower & Filtered reports
- MD/CSV/TXT/JSON exports + safe escaping
- 120/120 Jest tests passing

Install: https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
Video: https://youtu.be/0SgyPK1JhTI
GitHub: https://github.com/krishnakanthb13/anp-11-task-manager-pro

#OpenSource #Amplenote #PKM #JavaScript

---

### Reddit

**Suggested Subreddits:** `r/Amplenote`, `r/PKM`, `r/NoteTaking`, `r/Productivity`, `r/javascript`, `r/SideProject`

**Suggested Title:** I built Task Manager Pro v0.0.25 for Amplenote — a zero-CDN 3-pane Task Explorer, emoji progress bars, reports, and CSV/JSON/MD exports

**Post Body:**

I've been using Amplenote heavily for note-based task management, and as my note count grew I wanted a faster way to explore tasks across tags, check completion progress at a glance, and pull clean reports without bouncing between lots of notes.

So I put together **Task Manager Pro** (open-source, GPL v3) and just wrapped up **v0.0.25**.

**What it does:**

- **Viewer! (Full Screen):** A responsive 3-pane Task Explorer (`Tags` → `Notes with Tasks` → `Selected Note's Tasks`) running inside an Amplenote embed with zero CDN dependencies.
  - Collapsible `/` nested tag tree with `FREE`, `OR`, and **true `AND` intersection** modes (plus `All Notes`, `Untagged`, and live tag search).
  - 8 themes (4 light, 4 dark — press `T` to cycle), density toggle (`Compact` / `Cozy` / `Spacious`), date format toggle, and keyboard shortcuts (`/` or `Ctrl+F` to search, `?` for the guide).
  - Rich task cards with inline image previews + lightbox zoom (`referrerpolicy="no-referrer"`), clickable external/internal links, `<mark>` highlight cleanup, Eisenhower badges, score/date chips, and per-card or global details toggles.
- **Note! (per-note progress):** Updates a note's `### Progress` section with an emoji progress bar (22 sets configurable via the `Emoji` setting) and footnotes grouped into `Pending`, `Completed`, and `Dismissed`.
- **Portfolio Reports (`-reports/-task-manager` tag):**
  - `Report Active Tasks!` and `Report Finished Tasks!`
  - `Trend Over Dates!` (completed/dismissed counts and scores grouped by local date)
  - `Eisenhower Matrix!` (pending tasks classified across the four quadrants)
  - `Filtered Report - Summary!` (OR/AND tags, local time spans including validated custom `dd-MMM-yyyy` ranges, status, and priority — output to a new note or download)
- **Download Extract Report!:** Export filtered tasks to Markdown, CSV (UTF-8 BOM + numeric-safe formula neutralization), TXT, or JSON with timestamped filenames.

**Some interesting technical hurdles solved in v0.0.25:**

- Amplenote's `app.filterNotes({ tag })` treats comma-separated tags as `OR`, so `AND` mode computes per-tag intersections explicitly (and `OR + AND` computes `OR ∩ AND`).
- Tasks can carry both `completedAt` and `dismissedAt` timestamps; using a single exclusive `getTaskStatus()` rule keeps progress bars clamped at 100% and avoids double-counting trends.
- Vault notes (`vault: true`) are excluded consistently everywhere.
- Large scans run in cooperative `Promise.allSettled` batches (`10` notes per batch) with bounded RPC timeouts in the viewer so one failing note doesn't crash a full report.
- Only the tag tree/counts and UI preferences live in `localStorage` — note contents and tasks stay strictly in memory for the session.
- Bundled cleanly as a single expression-ready IIFE via `esbuild` (~145 KB) and covered by **10/10 Jest suites (120/120 tests passing)**.

- **Install (Amplenote Plugin Marketplace):** https://www.amplenote.com/plugins/H6HbzDxR638mVNduhbXW36kX
- **Video Walkthrough (YouTube):** https://youtu.be/0SgyPK1JhTI
- **Repo & Docs (GitHub):** https://github.com/krishnakanthb13/anp-11-task-manager-pro

Happy to answer any questions or take feedback on features you'd find useful!
