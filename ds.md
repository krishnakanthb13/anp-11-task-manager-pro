# Task Manager Pro (`anp-11-task-manager-pro`) — Interactive Viewer Plan

> **Status:** ✅ Implemented & Verified (2026-12-28) — **9/9 Jest suites (76/76 tests) passing**, bundle built cleanly via `node esbuild.js 11`.

## 1. Goal & Scope
Add a fast, zero-CDN, full-screen **Interactive Task Explorer** (`Viewer! (Full Screen)`) to `anp-11-task-manager-pro` without duplicating `anp-15-kanban`'s drag-and-drop board engine or disrupting the 7 existing batch/export commands.

**Portfolio boundary:**
- **`anp-08-gallery`** → Vault-wide image browser (tag tree → masonry grid)
- **`anp-15-kanban`** → Execution board (columns, drag-and-drop, multi-note mutex writes)
- **`anp-11-task-manager-pro`** → Vault-wide task overview, progress tracking, analytics, triage & exports

---

## 2. Core UX Architecture (3-Pane Layout)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Header: Title | ↻ Refresh | Search (/) | Filters | Theme (T) | ? Info | ✕   │
├─────────────────┬──────────────────────────┬─────────────────────────────────┤
│ LEFT PANE       │ MIDDLE PANE              │ RIGHT PANE                      │
│ Tag Tree        │ Notes with Tasks         │ Selected Note's Tasks           │
│ (cached fast)   │ (live on tag select)     │ (live & dynamic for session)    │
│                 │                          │                                 │
│ • All Notes     │ Active / Finished / All  │ [Note Title]   [Open Note ↗]    │
│ • Untagged      │ Sort: Progress / Pending │ Progress bar + % + Score        │
│ • FREE|OR|AND   │       Score / Name       │ Tabs: Pending|Completed|Dismiss │
│ • Search tags   │                          │                                 │
│                 │ [Note A] ██████░░ 75%    │ • Task item  [!][⚡] [S:2.5]     │
│ ▾ work (14)     │   3 pending · 9 done     │   Due / Start / Repeat chips    │
│   ▸ sprint (5)  │ [Note B] ██░░░░░░ 20%    │ • Task item  ...                │
│ ▸ personal (8)  │   8 pending · 2 done     │                                 │
├─────────────────┴──────────────────────────┴─────────────────────────────────┤
│ Footer: Status pill · Notes/Task counts          Last refreshed · Shortcut   │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Responsive breakpoints (adapted from `anp-08-gallery`):**
- `> 960px`: Full 3-pane layout with independent scrolling (`100vh` flex shell, `overscroll-behavior: contain`).
- `≤ 960px`: Tag Tree collapses into a toggleable slide-over drawer.
- `≤ 640px`: Middle and Right panes switch between list view and detail view with a `← Back to Notes` button.

---

## 3. Caching & Live-Query Strategy (Tag-Cached, Notes/Tasks Live)

**Yes — tag-only local caching with live notes/tasks checks is both possible and ideal.**

| Layer | Where stored | What it stores | When updated |
| :--- | :--- | :--- | :--- |
| **Tag Tree Index** | `localStorage` (`ANP_TaskMgr_TagCache_v1`) | Tag paths, hierarchy, note counts per tag, `lastRefreshedAt` timestamp (**no task text or note bodies**) | On first open (if empty) or manual **↻ Refresh** click |
| **View Preferences** | `localStorage` (`ANP_TaskMgr_Prefs_v1`) | Active theme, density, sidebar visibility, sort mode, show/hide completed/dismissed, tag match mode (`FREE`/`OR`/`AND`) | Immediately on user toggle |
| **Notes & Tasks** | **In-memory session cache only** (cleared on Refresh / close) | For each queried tag selection (`key = mode + sortedTags`), notes containing ≥1 task, task counts, score totals, progress %, and full task list for the selected note | **Live via `onEmbedCall`** when a tag or note is selected |

### Flow on Open & Interaction
1. **Open (`Viewer! (Full Screen)`):** Immediately renders the shell and cached Tag Tree (`0ms` perceived startup). If no tag cache exists yet, triggers an automatic tag-index scan with a status pill/popup.
2. **Select Tag (`FREE` / `OR` / `AND`):** Calls `onEmbedCall("loadNotesForTags", { tags, mode })`:
   - Calls `app.filterNotes` / `getFilteredNotesByTags` for those tags.
   - Checks `app.getNoteTasks({ uuid }, { includeDone: true })` in small batches (e.g., `SCAN_BATCH_SIZE = 10`) to filter down to notes that actually have tasks and compute counts, progress %, and score.
   - Updates the Middle Pane dynamically; cancels/ignores stale responses if the user switches tags quickly (request sequence ID guard).
3. **Select Note:** Calls `onEmbedCall("loadNoteTasks", { noteUUID })` (or reads the fresh task list already fetched in the current session) so the Right Pane always reflects live note task state for the session.
4. **Click `↻ Refresh`:**
   - Rescans the vault tag index and updates `ANP_TaskMgr_TagCache_v1`.
   - Clears the in-memory session cache for notes and tasks.
   - Re-queries the currently active tag selection and selected note live.
   - Shows a progress/status modal during active refresh (locked until complete/error, mirroring `anp-08-gallery`).
5. **Note:** No task mutation writes in v1 (strictly **read-first** — no `withNoteLock` / `withMultiNoteLock` complexity). Clicking **Open Note** jumps straight to the note in Amplenote.

---

## 4. Borrowed Features (High Value, Low Bloat)

### From `anp-08-gallery`
- **8 Cycling Themes (4 Light + 4 Dark)** with `T` shortcut and `localStorage` persistence:
  `light`, `sepia`, `matcha`, `nord-light`, `midnight`, `nord`, `dracula`, `emerald`
- **Hierarchical Collapsible Tag Tree** (`/` nested tags, live tag search, `All Notes`, `Untagged`, `FREE` / `OR` / `AND` toggle with `FREE` as default)
- **Zero-CDN Vanilla HTML/CSS/JS Engine** with inline Lucide-style `currentColor` SVGs
- **On-Demand Spyglass Search (`/` or `Ctrl+F`)** (`Esc` clears, second `Esc` closes)
- **Status Popup on Refresh/Initial Scan** (explains scan speed depends on note count/system speed; closable after completion)
- **Info / About & Shortcuts Modal (`?` or `H`)** documenting keyboard shortcuts, cache behavior (tags cached locally, notes/tasks live per session), and current timestamp
- **Standardized Timestamps** (`DD MMM YYYY - HH:MM:SS AM/PM`) & `tabular-nums` counters
- **Two-Group Footer** (left: status + live filtered counts; right: last-refreshed pill + quick Clear Cache / Reset link)

### From `anp-15-kanban` (lightweight only — no Kanban columns/drag-and-drop)
- **Density Toggle** (`compact` / `cozy` / `spacious`)
- **Eisenhower Matrix Badges** on task cards (`Important`, `Urgent`, `Imp & Urg`)
- **Score & Date Chips** (`Start`, `Deadline`, `Hide Until`, `Repeat`) with selectable date format (`YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`)
- **Visual Task Sorting** (`Default`, `Score`, `Start Date`, `Important`, `Urgent`)
- **Expand/Collapse Card Details** toggle (`expandCardInfo`) for viewing task descriptions/metadata inline

### Explicitly Deferred / Out of Scope for v1
- Drag-and-drop columns or cross-note task moves (keep that in `anp-15-kanban`)
- Multi-tab board wizard
- In-viewer task editing/completion writes (can be considered for v2 if needed)
- Standalone HTML export inside the viewer (existing `Download Extract Report!` already covers MD/CSV/TXT/JSON)

---

## 5. Planned Module Changes

Keep `anp-11-task-manager-pro`'s strict separation (thin entry point, single `app.*` boundary, pure utilities, focused feature handlers):

- **`task-manager-pro.js`**
  - Register `appOption["Viewer! (Full Screen)"]`
  - Wire `renderEmbed` and `onEmbedCall`
- **`lib/constants/viewerConfig.js`** *(new)*
  - `CACHE_KEYS` (`ANP_TaskMgr_TagCache_v1`, `ANP_TaskMgr_Prefs_v1`)
  - `THEMES` (8 themes matching `anp-08-gallery`)
  - `SCAN_BATCH_SIZE = 10`
  - Default preferences (`density`, `sortMode`, `dateFormat`, `tagMode`, `expandCardInfo`)
- **`lib/amplenoteApi.js`** *(extend)*
  - `buildTagIndex(app)` — collects unique tags + note counts (metadata only)
  - `fetchNotesWithTasksForTags(app, tags, mode)` — batched live `filterNotes` + `getNoteTasks({ includeDone: true })` returning summary rows (UUID, name, tags, progress %, pending/completed/dismissed counts, total score)
  - `fetchTasksForNote(app, noteUUID)` — live task list for the selected note
  - `navigateToNote(app, noteUUID)` — `app.navigate(...)` helper
- **`lib/features/viewerTaskManager.js`** *(new)*
  - Launches full-screen embed via `app.openEmbed`
- **`lib/features/renderTaskViewerEmbed.js`** *(new)*
  - Handles `renderEmbed` (serves initial HTML shell) and `onEmbedCall` RPC actions:
    - `refreshTags`
    - `loadNotesForTags`
    - `loadNoteTasks`
    - `openNote`
    - `exportCurrentView` *(optional hook into existing export utils)*
- **`lib/htmlBuilder.js`** *(new)*
  - Zero-CDN HTML/CSS/JS template for the 3-pane viewer, themes, tag tree, progress bars (reusing emoji/percentage conventions), task inspector, search bar, `?` info modal, and refresh status popup.
- **`lib/utils/viewerUtils.js`** *(new)*
  - Pure helpers: tag tree builder from flat tag counts, note summary calculator (reusing `categorizeTasks`), task sorter, Eisenhower badge classifier.

---

## 6. Phased Delivery & Verification

1. [x] **Phase 1 — Constants, Pure Utils & API Boundary:**
   - Added `lib/constants/viewerConfig.js`, `lib/utils/viewerUtils.js`, and live RPC helpers in `lib/amplenoteApi.js`.
   - Unit tested tag tree building, summary calculation, sorting, and request batching in `test/viewerUtils.test.js` (9 tests).
2. [x] **Phase 2 — Zero-CDN Viewer UI (`htmlBuilder.js`) & Embed Wiring:**
   - Built 3-pane layout, tag-only `localStorage` cache, live `onEmbedCall` loading, 8 themes, density toggle, `/` search, `?` info modal, and `↻ Refresh` popup.
   - Wired `Viewer! (Full Screen)`, `renderEmbed`, and `onEmbedCall` into `task-manager-pro.js` and `lib/features/index.js`; all 7 legacy commands remain unaffected.
3. [x] **Phase 3 — Polish & Verification:**
   - Added `test/renderTaskViewerEmbed.test.js` (11 tests) and updated `test/task-manager-pro.test.js` (3 tests).
   - Ran Jest: **9/9 suites, 76/76 tests passed** (5.781 s).
   - Ran ESLint: 0 errors in all new/modified files (3 pre-existing `no-useless-escape` errors remain in untouched legacy files: `eisenhowerMatrix.js:44`, `reportActiveTasks.js:39`, `reportFinishedTasks.js:40`).
   - Rebuilt bundle: `node esbuild.js 11` → `build/task-manager-pro.compiled.js`.
   - Updated `README.md`, `CODE_DOCUMENTATION.md`, and `test/task-manager-pro.test.md`.
