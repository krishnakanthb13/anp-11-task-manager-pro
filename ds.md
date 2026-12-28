# Audit — `anp-11-task-manager-pro`

**Date:** 2026-12-28
**Scope:** `task-manager-pro.js`, `lib/**`, `test/**`, build output, docs (`README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`)
**Auditor:** Agent
**Method:** full source read + cross-check against `amplenote_references` API contracts + comparison with sibling plugin `anp-08-gallery` + Jest/ESLint runs + targeted Node verification scripts for suspected defects.
**Status:** ✅ **Remediated — 2026-12-28.** All High (11/11), Medium (11/11), and Low (16/16 addressed; some Low items are cosmetic/documentation notes below) findings were fixed, with updated tests, docs, compiled bundle, and refreshed test artifacts. No git commit was created (per request scope).

---

## Post-Fix Verification (2026-12-28)

| Check | Result |
| :--- | :--- |
| Jest (`anp-11-task-manager-pro/test`) | **10/10 suites, 117/117 tests passing** (2 follow-up regression tests added below) |
| ESLint (`task-manager-pro.js`, `lib/`) | **0 errors, 0 warnings** (3 `no-useless-escape` errors fixed) |
| Bundle | Rebuilt with `node esbuild.js 11` after final source changes → `build/task-manager-pro.compiled.js` |
| Runtime smoke checks (jsdom harness) | 0 script errors across: narrow-viewport sidebar pref preservation; fresh `initialTagIndex` preference/save; cache-hit race no-overwrite; live note task sync into middle pane/footer; clear-cache state reset |
| Test artifacts | `test/task-manager-pro.test.log`, `.md`, `.txt` refreshed for 10 suites / 115 tests |
| Docs | `README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md` updated; `reportConfig.js` report legends updated for score semantics |

### Resolution Map — High Findings

| ID | Resolution |
| :--- | :--- |
| H1 | Added `normalizeTagValues()` accepting `string \| string[]` and used it for OR/AND inputs in `getFilteredNotesByTags()` and `fetchNotesWithTasksForTags()`; prompt labels/placeholders updated. Tests cover array prompt values in API + extract flow. |
| H2 | Replaced comma-combined AND query with per-tag `filterNotes({ tag })` intersections; OR + AND now returns `(OR union) ∩ (AND intersection)`. Tests assert per-tag calls and intersections. |
| H3 | Added `startOfDay`/`endOfDay`/`startOfWeek`/`endOfWeek`; spans are local-time inclusive through period end (full current/previous week and month, custom Till through 23:59:59.999). Boundary tests added for Sunday/Monday edges, last month final day, custom Till noon, reversed bounds. |
| H4 | Added exclusive `getTaskStatus()` (`completed > dismissed > pending`) and `calculateCompletionPercent()` (clamped 0–100); `categorizeTasks`, `normalizeTaskForViewer`, `summarizeNoteTasks`, viewer client summary, `noteProgress`, Active/Finished reports, and Trend all use exclusive status. Tests verify double-dated task counts once at 100%, not 200%. |
| H5 | `getTaskProgressBar()` now uses `Object.prototype.hasOwnProperty.call(EMOJI_SETS, selectedSet)` + array validation; `constructor`/`__proto__`/`toString` fall back to default. Tests added. |
| H6 | `loadNotesLive()` increments `state.reqSeq` on cache-hit path too; shared `reconcileSelectedNote()` runs on both paths; stale requests cannot overwrite cached selections. jsdom smoke test verifies no overwrite. |
| H7 | `applySidebarVisibility(visible, { persist })`; narrow boot and mobile drawer actions use `persist: false`; responsive changes sync via `syncSidebarForViewport()` and `resize` listener. jsdom smoke verifies pref preserved. |
| H8 | Added client `buildNoteSummaryFromTasks()` + `syncNoteTasks()`; live `loadNoteTasks` refreshes `state.notes`, session cache entries, search data, middle-pane cards, footer, and detail pane. jsdom smoke verifies middle pane updates. |
| H9 | Chose explicit policy to exclude Vault notes (`vault: true`) everywhere: `getAllNotes`/all filters filter out vault handles, `buildTagIndexFromNotes` ignores them, untagged/all/tag scans share the policy, prompts/docs updated. Tests added. |
| H10 | Client initializes with `sanitizeTagIndex(BOOT.initialTagIndex)` taking precedence over stale `localStorage`, and saves it on boot; verified by jsdom smoke and helper unit tests. |
| H11 | `parseCustomDate` trims parts, accepts abbreviated/full case-insensitive months, requires four-digit year, and validates round-trip (rejects rollover/impossible dates). `handleFilteredReportSummary` alerts on invalid dates and `From > Till` before querying; tests added. |

### Resolution Map — Medium Findings

| ID | Resolution |
| :--- | :--- |
| M1 | All feature handlers wrap in try/catch with contextual logging, awaited `alertUser`, and `setPluginStatus` cleanup; `createAndOpenReportNote` uses documented `app.insertNoteContent` and truncates content at `MAX_REPORT_CONTENT_LENGTH = 100000` with visible notice. Tests added for truncation and handler error alerts. |
| M2 | Unified display timestamps on local time (`formatUnixTimestamp`, `formatTimestamp`, `formatTrendDate`, `getReportTimestamp` local YYMMDD/HHMMSS, `getLocalDateKey`). Tests updated/added. |
| M3 | Added `referrerpolicy="no-referrer"` on inline image/lightbox elements and `img.referrerPolicy`; docs in `SECURITY.md`/`DESIGN_PHILOSOPHY.md`/`README.md` now explicitly document external image loads (no JS fetch/XHR). |
| M4 | `toCSV` normalizes null/undefined to empty, maps rows by header keys, neutralizes formulas on strings only (numeric values stay numeric), optional UTF-8 BOM enabled for downloads; `downloadFile` attaches anchor + defers `revokeObjectURL`; filenames timestamped; `downloadResults` returns boolean and handlers alert on empty/unknown; `escapeMarkdownCell` handles lone CR. Tests added. |
| M5 | `sanitizeNoteName` uses Unicode-aware `\p{L}\p{N}` allowlist and always returns a non-empty fallback; `filteredReportSummary` sanitizes content/names for new-note output (single-line safe); tags formatted as comma-joined string or empty. Tests added. |
| M6 | Fixed viewer clear-cache state reset (clears notes/detail/epoch), load-error state/footer reset, bridge RPC timeouts (30s/120s), resize reconciliation, detail scroll/focus preservation, modal-safe shortcuts, validated persisted prefs/tag cache, unique fallback task keys, focus trap/restore, `aria-live`, closable refresh modal, inert sidebar, keyboard-accessible tag rows with non-nested toggle (`aria-expanded`). Unit + jsdom smoke coverage. |
| M7 | `getEmojiSetting` guards missing `app.settings`; `CODE_DOCUMENTATION.md` now accurately documents data-fetching vs prompt/alert/navigation pass-through and error propagation. Tests added. |
| M8 | `getProgressSection`/`replaceProgressSection` accept explicit `noteUUID` with `app.context.noteUUID` fallback; `handleNoteProgress` passes the hook `noteUUID` consistently and alerts when replacement returns `false`. Tests added. |
| M9 | Trend entries use local numeric date keys (`getLocalDateKey`) with lexical sort, no locale-string re-parsing; `getTaskStatus` ensures double-dated tasks count once; date formatting occurs once per grouped row; empty trend alerts. Tests added. |
| M10 | Added shared batched `collectTasksFromNotes()` (`Promise.allSettled`, `VIEWER_SCAN_BATCH_SIZE`) used by all report/export handlers; progress status set; session note cache capped at 20 entries. Trade-off noted below: viewer RPC still returns task arrays to preserve middle-pane task-content search. |
| M11 | Documented score semantics in report legends/README (Active/Finished = all note tasks; Eisenhower = pending tasks), added empty-result alerts, output-format validation, full-period span behavior documentation, and sanitized new-note output. Tests updated. |

### Resolution Map — Low Findings

| ID | Resolution |
| :--- | :--- |
| L1 | Fixed 3 `no-useless-escape` ESLint errors via `replaceAll("[", "").replaceAll("]", "")`; ESLint now 0 errors. |
| L2 | `sortTasksByStatus`, `sortNotesByTagsAndName`, `sortNotesByNameAsc` now return sorted copies; tests assert non-mutation. |
| L3 | Fixed `"Not Assigned"`, `"No tasks are pending."`, prompt placeholders/labels; tests updated. |
| L4 | `cleanTaskContentForFootnote` converts newlines to spaces before collapsing; test added. |
| L5 | `sanitizeTaskContent` strips only actual HTML tags (`<\/?[a-zA-Z][^>]*>`) preserving comparisons like `a < b > c`; test added. |
| L6 | `formatTaskRepeat` supports TZID, ISO `T`, either DTSTART/RRULE order, BYDAY/INTERVAL, and plain text; tests added. |
| L7 | Added parity test between embedded `buildTree` and shared `buildTagTree`; `CODE_DOCUMENTATION.md` documents intentionally mirrored helpers. |
| L8 | Report notes now use documented `app.insertNoteContent` (alias `insertContent` removed); tests updated. |
| L9 | Download filenames include `_YYMMDD_HHMMSS`; test asserts pattern. |
| L10 | `escapeMarkdownCell` collapses lone `\r` as well as `\r?\n`; test added. |
| L11 | All `alertUser` calls awaited; scan verified. |
| L12 | `formatUnixTimestamp` guards invalid/NaN input with `"Not Set!"`; test added. |
| L13 | `normalizeTaskForViewer` clears repeat when malformed (`"Not Available"` → `""`) so no Repeat badge appears; test added. |
| L14 | Emoji prototype-key fallback fixed; `paws` multi-glyph filled slot retained as intentional cosmetic styling (no functional impact). |
| L15 | `getTaskDate`/sort semantics unchanged for zero timestamps (real task timestamps are positive Unix seconds); no functional change required. |
| L16 | `buildExportTaskRecord` retains raw + human-readable fields by design; both are documented in `CODE_DOCUMENTATION.md`. |

### Residual Notes / Trade-offs
- **Viewer RPC payload:** `loadNotesForTags` still includes normalized task arrays for each note summary to preserve client-side search across task content; session cache is capped at 20 selections, scans are batched, and full tasks are refetched on note select. If vault scale makes the RPC payload a problem, add a summaries-only mode and lazy task search.
- **External task images:** still fetched from their `http(s)` source when the viewer renders task images; mitigated with `referrerPolicy="no-referrer"` and documented. Optional click-to-load/opt-in image loading was not added.
- **Root `devDependencies` audit warning:** unchanged (shared monorepo dev tooling, not bundled into plugin; zero runtime dependencies).
- **Test artifacts:** `test/task-manager-pro.test.md/.txt/.log` regenerated for the new 115-test baseline.

### Follow-Up Verification Fixes (2026-12-28)
- **`filteredReportSummary.js`:** Now uses exclusive `getTaskStatus(task)` for `completed` / `dismissed` filtering so double-dated tasks do not appear under `dismissed`, and rejects empty/missing `dwFormat` before scanning the vault.
- **`htmlBuilder.js`:** Guarded `selectNote` `catch` status updates with `seq !== state.taskReqSeq || state.selectedNoteUUID !== note.uuid`, and added a `refreshSeq` epoch so clicking **Clear Cache** invalidates any in-flight `refreshTags` response.
- **`amplenoteApi.js` / `renderTaskViewerEmbed.js`:** Moved the `app.context.setEmbedHTML` loading shell helper into `amplenoteApi.js` so `lib/features/*.js` has zero direct `app.*` accesses.
- **Tests & UI polish:** Added 2 regression tests in `test/features.test.js` (missing `dwFormat` before scan; exclusive `dismissed` filter), expanded the `#infoModal` popup with guides for reading numbers across Tags/Notes/Tasks/Footer panes, and matched `.modal-body` scrollbar styling to the active theme (`var(--scroll)` + `scrollbar-width`/`scrollbar-color`).

---

## Verification Baseline (Pre-Fix Audit Snapshot)

| Check | Result |
| :--- | :--- |
| Jest (`anp-11-task-manager-pro/test`) | **10/10 suites, 88/88 tests passing** (5.57 s) |
| ESLint (`task-manager-pro.js`, `lib/`) | **3 errors** (`no-useless-escape` in `eisenhowerMatrix.js:44`, `reportActiveTasks.js:39`, `reportFinishedTasks.js:40`) |
| Bundle freshness | `build/task-manager-pro.compiled.js` mtime (20:17) is newer than all `lib/` sources; no stale build detected |
| Working tree | Uncommitted changes: `build/task-manager-pro.compiled.js`, `lib/constants/reportConfig.js` |
| Test suite health caveat | Several tests encode **incorrect** behavior (notably the AND-tag mode test), so green tests do not imply correct behavior for those paths |

### Empirically verified defects (from Node scripts run during this audit)

```text
array tagNamesOr throws: tagNamesOr.split is not a function
AND mode filterNotes calls: [{"tag":"alpha,beta"}]
thisweek Sunday 08:00 included? false   (now = Wednesday 15:00)
lastweek Saturday 17:00 included? false
lastmonth includes Nov 30 10:00? false  (30 Nov is the last day of the month)
custom 01-Mar..31-Mar includes 31-Mar 12:00? false
parseCustomDate('31-Feb-2024') => Sat Mar 02 2024
categorize both: completed=1 dismissed=1 pending=0
summary progressPct for double-dated task: 200
emoji constructor throws: function is not iterable
emoji __proto__ throws: object is not iterable
toCSV null row => "startAt","important" / "null","null"
```

### Severity Summary

| Severity | Count | Examples |
| :--- | :--- | :--- |
| 🔴 High | 11 | AND-tag filter is OR, `tags` prompt array crash, time-span boundary bugs, progress > 100%, viewer race/sidebar/live-reconcile cache bugs |
| 🟠 Medium | 11 | custom-date validation/rollover, timezone mismatch, report error handling & 100k limit, export null/alignment/BOM, external image requests, viewer robustness/perf |
| 🟡 Low / Polish | 12 | ESLint errors, input mutation, typos, dead duplicated utilities, a11y, legacy API alias, docs drift |

---

# 🔴 High-Severity Findings

## H1. `type: "tags"` prompt values are not normalized — array input crashes both tag-based report commands

**Location:** `lib/amplenoteApi.js:112-116` (`.split(",")`), consumed by `lib/features/downloadExtractReport.js:19-33`, `lib/features/filteredReportSummary.js:29-33`

**Problem:** `app.prompt` inputs of `type: "tags"` can resolve to an **array** or a comma-separated string (`Promise<string | Array | null>` per Amplenote prompt docs). `getFilteredNotesByTags()` assumes the OR tag value is always a string and calls `tagNamesOr.split(",")`. If the user selects one or more tags and Amplenote returns an array, this throws `TypeError: tagNamesOr.split is not a function`.

**Evidence:**
- Verified: `getFilteredNotesByTags(fakeApp, ["work","home"], "")` throws `tagNamesOr.split is not a function`.
- Sibling plugin `anp-08-gallery/lib/api.js:230-246` explicitly has `normalizeTagValues()` because the same API response shape varies.
- The `AND` tag value is also passed straight through without normalization (`getFilteredNotesByTags` accepts only a string for `tagNamesAnd`).

**Impact:** "Download Extract Report!" and "Filtered Report - Summary!" fail completely (caught and shown as generic "Failed to generate …") whenever tag pickers return arrays. Core feature-blocking defect.

**Suggested fix:** Add a shared `normalizeTagValues(value)` that accepts `string | string[] | null` and splits on commas, trims, removes empties and dedupes. Normalize both `tagNamesOr` and `tagNamesAnd` in `getFilteredNotesByTags` and in `fetchNotesWithTasksForTags`.

---

## H2. "Tags AND" mode actually performs OR matching; combining OR + AND unions instead of intersecting

**Location:** `lib/amplenoteApi.js:127-135` (OR + AND handling), `lib/amplenoteApi.js:395-397` (viewer AND mode), tests `test/amplenoteApi.test.js` (AND-mode expectation)

**Problem:**
1. The AND mode calls `app.filterNotes({ tag: tags.join(",") })`. Per the Amplenote API reference (`amplenote_references/app-interface/filterNotes.md`), a comma-separated tag filter is an **OR-style** match across tags, not an AND intersection. The sibling plugin `anp-08-gallery/lib/api.js:258-302` explicitly documents this and computes AND by intersecting per-tag result sets.
2. When both OR tags and AND tags are supplied, `getFilteredNotesByTags` simply adds both result sets into the same `Map` (`addNotes` calls at lines 129 and 133). That computes **union**, not `(OR set) ∩ (AND set)`.

**Evidence:**
- Verified: `getFilteredNotesByTags(app, "", "alpha,beta")` calls `filterNotes({ tag: "alpha,beta" })`.
- Verified: `getFilteredNotesByTags(app, "a", "b")` calls `filterNotes({ tag: "a" })` and `filterNotes({ tag: "b" })` and unions their notes.
- The existing test `"fetchNotesWithTasksForTags supports untagged, AND mode, and partial task failures"` asserts `filterNotes` is called with `{ tag: "a,b" }`, which locks in the wrong semantics.

**Impact:** Users selecting multiple "Tags [AND]" get notes matching *any* tag, not *all* tags. Reports/exports silently contain the wrong note set. The viewer's AND mode returns wrong results as well. Data-integrity failure.

**Suggested fix:** For each AND tag, fetch notes via `filterNotes({ tag })`, then intersect result UUID sets (keeping first-seen note handle). If both OR and AND inputs are present, compute the OR union, compute the AND intersection, then return their intersection. Update the test to assert per-tag calls + set intersection. Also update prompt label "Combined tag is searched" to reflect the implemented semantics.

---

## H3. Time-span boundaries drop valid tasks (time-of-day retained / midnight cutoffs)

**Location:** `lib/utils/dateUtils.js:94-118`

**Problem:** Several span cases build boundaries by mutating a copy of `now` (retaining current time-of-day) or use midnight as an inclusive end:

- **`thisweek` (94-97):** `startOfWeek.setDate(now.getDate() - now.getDay())` keeps `now`'s hours/minutes. Any task earlier on the same Sunday than the current time is treated as last week.
- **`lastweek` (99-104):** Both `lastWeekStart` and `lastWeekEnd` retain `now`'s time-of-day. Tasks on the boundary Sunday before the current time or on the boundary Saturday after the current time are excluded.
- **`lastmonth` (110-113):** `lastMonthEnd = new Date(year, month, 0)` is **00:00:00** of the last day of the previous month. Tasks on that last day after midnight (virtually all of them) are excluded.
- **`custom` (115-118):** `parseCustomDate(tillDate)` is also midnight, so the entire "Till Date" day after 00:00:00 is excluded. Verified: `01-Mar-2025 .. 31-Mar-2025` excludes a task at `31-Mar 12:00`.

**Evidence:** script output above (`thisweek` false for Sunday 08:00 with now Wednesday 15:00; `lastweek` false for Saturday 17:00; `lastmonth` false for Nov 30 10:00; custom till-day false).

**Impact:** Filtered reports and exports silently omit tasks; boundary-day behavior is unpredictable and time-sensitive. A task completed on the last day of last month/range is nearly never included.

**Suggested fix:** Introduce explicit helpers: `startOfDay(date)`, `endOfDay(date)` (23:59:59.999), `startOfWeek(now)` (Sunday/Monday documented), `endOfWeek`. Use `endOfDay(tillDate)` for inclusive custom range and `lastMonthEnd = endOfDay(new Date(y, m, 0))`. Also decide and document whether `thisweek`/`thismonth` should include future task dates up to end-of-period instead of `<= now` (currently future dates in the period are excluded).

---

## H4. A task with both `completedAt` and `dismissedAt` is double-counted → progress can exceed 100%

**Location:** `lib/utils/taskUtils.js:172-176` (`categorizeTasks`), `lib/utils/viewerUtils.js:155-178` (`summarizeNoteTasks`), `lib/features/reportActiveTasks.js:33-35`, `lib/features/reportFinishedTasks.js:34-36`, `lib/features/noteProgress.js:56-58`

**Problem:** `categorizeTasks` uses independent filters:
- `completed = tasks.filter(t => t.completedAt)`
- `dismissed = tasks.filter(t => t.dismissedAt)`
- `pending = tasks.filter(t => !completedAt && !dismissedAt)`

A task with both timestamps lands in both `completed` and `dismissed`. `summarizeNoteTasks` computes `finished = completed.length + dismissed.length` and `progressPct = finished / total * 100`. For a single double-timestamped task this yields **200%** (verified). The client viewer uses an exclusive `status` (`completed` wins over `dismissed`, `htmlBuilder.js:1403-1407`), so the middle-pane summary and right-pane stats can disagree for the same note. `reportActiveTasks`/`reportFinishedTasks` have the same `pending + completed + dismissed` total bug, producing wrong percentages and counts.

**Impact:** Progress bars can show >100% (server summary), counts are inflated, cross-view numbers disagree. `normalizeTaskForViewer` already chooses exclusive status, so the data model is inconsistent internally.

**Suggested fix:** Create one exclusive classifier, e.g. `getTaskStatus(task)` returning `"completed" | "dismissed" | "pending"` (with a documented tie-break), and derive `categorizeTasks`/`summarizeNoteTasks` from it. Clamp progress to `0..100` defensively. Add regression test with both timestamps.

---

## H5. Prototype-key emoji setting crashes progress rendering (`EMOJI_SETS[selectedSet]`)

**Location:** `lib/utils/progressBar.js:12-13`, called from `noteProgress.js:60-61`, `reportActiveTasks.js:26/37`, `reportFinishedTasks.js:27/38`

**Problem:** `const [emptySymbol, filledSymbol] = EMOJI_SETS[selectedSet] ?? EMOJI_SETS.default;` uses a bare property lookup. Setting the plugin's `Emoji` setting to `"constructor"`, `"__proto__"`, `"toString"`, etc. resolves to non-iterable inherited values and throws `TypeError: … is not iterable` (verified for `constructor` and `__proto__`), instead of falling back to `default`. The parameter is also any user-configurable string.

**Impact:** "Note!", "Report Active Tasks!" and "Report Finished Tasks!" crash for a malformed/edge setting; violates the documented "unknown values fall back to default" contract.

**Suggested fix:** Use an own-property check, e.g.
```js
const set = Object.prototype.hasOwnProperty.call(EMOJI_SETS, selectedSet)
    ? EMOJI_SETS[selectedSet]
    : EMOJI_SETS.default;
```
(or `Object.hasOwn`). Also validate `app.settings` existence in `getEmojiSetting` (`lib/amplenoteApi.js:31-33` currently throws if `app.settings` is undefined).

---

## H6. Viewer stale-request race: cache-hit path does not advance `reqSeq`, allowing an older in-flight request to overwrite the current selection

**Location:** `lib/htmlBuilder.js:1188-1255`, specifically `1197-1204` (early cache return), `1206` (`const seq = ++state.reqSeq`), `1229` (stale guard)

**Problem:** `loadNotesLive()` checks `state.sessionNotesCache.has(key)` and returns **before** incrementing `state.reqSeq`. Scenario:
1. User selects uncached tag A → request `seq = 1` is in flight (skeleton shown).
2. User quickly selects tag B, which is already session-cached → cache branch sets `state.notes = B`, returns immediately; `state.reqSeq` remains `1`.
3. Request A resolves: `if (seq !== state.reqSeq)` is `1 !== 1` → false, so A overwrites `state.notes` and re-renders the notes list with **A's notes** while the header/tag selection still says B.

**Additional cache-path gap:** `loadNotesLive` only reconciles `selectedNoteUUID` against the new note list in the live branch (`1237-1241`). On a cache-hit scope change, the detail pane can keep showing a note that is not in the newly selected scope (and `renderNotesList` shows no active card), leaving a cross-pane inconsistency.

**Impact:** Wrong notes displayed for the current tag selection; stale detail pane; confusing UI state under normal quick clicking / filtering.

**Suggested fix:**
- Always bump/advance an epoch at the start of `loadNotesLive` (including cache-hit path), and check the epoch before applying any state.
- Re-use a single `applyNotesResult(notes)` path for both cached and live results, including selected-note reconciliation.
- Optionally cancel/ignore cache application if a newer request started while awaiting.

---

## H7. Responsive boot overwrites persisted desktop sidebar preference

**Location:** `lib/htmlBuilder.js:1019-1030` (`applySidebarVisibility` saves prefs), `1773` (`applySidebarVisibility(window.innerWidth > 960 ? state.prefs.sidebarVisible : false)`)

**Problem:** On boot in a narrow embed (`innerWidth <= 960`), the code calls `applySidebarVisibility(false)`. That function sets `state.prefs.sidebarVisible = Boolean(visible)` and calls `savePrefs()`. Opening the viewer once on a narrow screen permanently writes `sidebarVisible: false` to `localStorage`, so the next desktop open has the tag sidebar collapsed even though the user never chose that.

**Impact:** Persistent preference corruption across sessions/responsive devices (Amplenote desktop vs mobile embed widths). Not catastrophic to data, but clear state-integrity/user-facing defect.

**Suggested fix:** Do not persist a viewport-derived default. Either add a `persist` argument to `applySidebarVisibility(false, { persist: false })`, or distinguish visual state from saved preference (e.g., mobile drawer open state separate from `prefs.sidebarVisible`).

---

## H8. Right-pane live task refresh is never reconciled into the middle-pane summary, session cache, search index, or footer

**Location:** `lib/htmlBuilder.js:1326-1345` (`selectNote`), `1334-1341` (live `loadNoteTasks`), `1231` (`sessionNotesCache` storage), `1279-1324` (`renderNotesList`), `1036-1041` (`updateFooter`)

**Problem:** Selecting a note immediately uses the session snapshot (`note.tasks`) and then asynchronously fetches live tasks via `loadNoteTasks`. When the response arrives, only `state.selectedNoteTasks` is replaced and the detail pane re-rendered. The corresponding entry in `state.notes` (which drives middle-pane progress %, pending/completed/dismissed counts, total score, note-card text, search-by-task-content, footer "tasks" count, and `state.sessionNotesCache`) is **not** updated.

**Impact:** Right pane can show more/fewer or newer tasks than the middle pane and cached note summary; searching notes by task content uses stale data; footer totals remain old. Data visibility inconsistency between panes for the whole session until full refresh.

**Suggested fix:** On successful `loadNoteTasks`, recalculate the note summary from `res.tasks` (reuse a shared summary function or mirror of `summarizeNoteTasks`) and update the matching `state.notes` entry plus `state.sessionNotesCache` entry (or invalidate that cache key), then call `renderNotesList()`/`updateFooter()`. Consider only fetching/refreshing tasks when the note is selected, and derive middle-pane counts from the returned tasks.

---

## H9. Vault-note policy is inconsistent: tag index and Untagged include vault notes, "All Notes" scan excludes them

**Location:** `lib/amplenoteApi.js:394-400` (`includeUntagged` uses `getAllNotes`; "all" uses `getFilteredNotesByTags` fallback), `lib/amplenoteApi.js:136` (`filterNotes({ group: "^vault" })`), `lib/amplenoteApi.js:96` (`getAllNotes` = `filterNotes({})`), `lib/utils/viewerUtils.js:12` (`buildTagIndexFromNotes` counts all notes)

**Problem:**
- `buildTagIndex()` calls `getAllNotes()` → `filterNotes({})`, which includes **all** notes (including E2E Vault notes).
- Viewer "Untagged" uses `getAllNotes(app).filter(no tags)` → includes vault notes.
- Viewer "All Notes" (no tags selected) calls `getFilteredNotesByTags(app, "", "")`, whose fallback is `filterNotes({ group: "^vault" })` → **excludes** vault notes.
- Tag-specific queries use `filterNotes({ tag })` (vault visibility depends on Amplenote behavior).

**Impact:** Tag tree "All Notes" count and Untagged counts can exceed what the middle pane actually loads; notes can silently disappear when moving between scopes; counts/reports disagree about vault content. Also `getAllNotes` is used by report handlers (includes vault), while extract/filtered default with no tags excludes vault.

**Suggested fix:** Decide an explicit vault policy for each surface and document it. Add a single helper (e.g., `getNotesForScope(app, { includeVault })`) and use it consistently in `buildTagIndex`, `fetchNotesWithTasksForTags`, `getFilteredNotesByTags`, and reports. If vault notes should be excluded, use `filterNotes({})` + filter by `note.vault === true` only if documented; if included, replace `group: "^vault"` fallback.

---

## H10. Freshly scanned `initialTagIndex` is ignored whenever a stale localStorage cache exists, and is never persisted

**Location:** `lib/htmlBuilder.js:630` (`tagIndex: loadTagCache() || BOOT.initialTagIndex || null`), `lib/htmlBuilder.js:707-719` (`loadTagCache`/`saveTagCache`), `lib/features/renderTaskViewerEmbed.js:20-36` (passes `initialTagIndex` when `args.refresh`)

**Problem:** `state.tagIndex` prefers `loadTagCache()` (old localStorage) over `BOOT.initialTagIndex` (fresh scan done during `renderEmbed` when `args.refresh` is true). The fresh index is therefore ignored on every subsequent embed render while a cache exists. Additionally, `saveTagCache()` is only called in the viewer's manual `refreshTags()`, never for `BOOT.initialTagIndex`, so the fresh scan is not persisted either.

**Impact:** A explicitly requested refresh in `renderEmbed` (or another caller passing a rebuilt index) has no effect on the UI `Tag cache` pill or tree; stale tag counts can persist indefinitely. Undermines the hybrid cache freshness story.

**Suggested fix:** Prefer the fresh `BOOT.initialTagIndex` when present and immediately persist it (`saveTagCache` equivalent); only fall back to localStorage when `BOOT.initialTagIndex` is null. Or remove the unused `args.refresh` path if not needed (it is currently never passed by `handleOpenTaskViewer`).

---

## H11. Invalid custom dates are not validated; parser silently rolls over bad dates and reports silently become empty

**Location:** `lib/utils/dateUtils.js:46-56` (`parseCustomDate`), `lib/utils/dateUtils.js:115-118` (`isWithinTimeSpan` custom branch), `lib/features/filteredReportSummary.js:42-60, 90`

**Problem:**
- `parseCustomDate` accepts impossible calendar dates because `new Date(year, month, day)` rolls over: verified `"31-Feb-2024"` → **Sat Mar 02 2024** instead of null. Day `0`/negative also rolls back. Parts are not trimmed; month names are case-sensitive; two-digit years map oddly (verified `"01-Jan-99"` → 1999).
- `filteredReportSummary` parses `fromDate`/`tillDate` at `57-61` and passes possibly `null` bounds; `isWithinTimeSpan` then returns `false` for every task. No alert tells the user the date format was invalid; a report note is created empty (or download silently warns in console).
- `tillDate` midnight cutoff also applies (see H3).

**Impact:** Typo in a custom date silently produces an empty report that looks successful. Users cannot tell whether there were no tasks or the filter failed.

**Suggested fix:** Validate round-trip components after constructing the Date (`d.getFullYear() === year && d.getMonth() === month && d.getDate() === day`), trim parts, support case-insensitive abbreviations/full month names, and reject invalid ranges/`from > till`. In `handleFilteredReportSummary`, alert the user with a clear validation message when parse fails before running the query. Add tests for rollover dates.

---

# 🟠 Medium-Severity Findings

## M1. Unhandled errors in legacy report handlers + 100k content limit will fail entire commands

**Location:** `lib/features/eisenhowerMatrix.js:22-65`, `lib/features/reportActiveTasks.js:23-60`, `lib/features/reportFinishedTasks.js:24-61`, `lib/features/trendOverDates.js:20-76`, `lib/features/noteProgress.js:26-68`, `lib/amplenoteApi.js:154-162`

**Problem:**
- `handleDownloadExtractReport` and `handleFilteredReportSummary` wrap execution in `try/catch` and alert the user; the four other report handlers and `handleNoteProgress` do **not**. Any failed API call (e.g., one note task fetch failure) aborts with an unhandled rejection and no user feedback.
- `createAndOpenReportNote` inserts generated markdown into a newly created note. Amplenote documents `insertNoteContent` throws when content exceeds **100,000 characters**. With large vaults (thousands of notes/tasks), report tables/trend rows/filtered summary text can exceed this threshold, throwing mid-run after the note was already created/named. No chunking/truncation guard exists.
- `alertUser` returns a promise but is called un-awaited in most handlers (`downloadExtractReport`, `filteredReportSummary`, `noteProgress`, etc.) — floating rejections possible.

**Impact:** Silent/unhelpful command failures; duplicate partial report notes left behind; large vaults cannot complete reports.

**Suggested fix:** Wrap every handler with a shared `runFeature(app, label, fn)` that sets/un-sets `setPluginStatus`, catches, logs and awaits `alertUser`. Check content length before `insertContent`/`insertNoteContent`; if over limit, split into multiple notes or truncate with an explicit notice. Await `alertUser` calls.

---

## M2. Timezone inconsistency: UTC vs local timestamps and report filenames

**Location:** `lib/utils/dateUtils.js:6-9` (`formatUnixTimestamp` uses `toISOString()` = UTC), `13-28` (`formatTimestamp` uses local getters), `137-140` (`getReportTimestamp`: `YYMMDD` from UTC `toISOString()`, `HHMMSS` from local `toTimeString()`)

**Problem:**
- Note progress footnotes and pending task "Start At" use `formatUnixTimestamp` (UTC string like `2026-12-28 22:00:00`), while exports/`*z` columns use `formatTimestamp` (local `MM/DD/YYYY at HH:MM:SS`). For a user in a non-UTC timezone the same task shows different wall-clock values in note progress vs CSV/MD report.
- `getReportTimestamp()` mixes a UTC date with a local time-of-day in report filenames; near local midnight the date portion can be one day off from the local date and inconsistent with the displayed "Generated At" `YYMMDD_HHMMSS`.

**Impact:** Misleading timestamps; hard-to-correlate reports; filename collisions/ordering oddities around midnight. Data integrity/presentation defect.

**Suggested fix:** Pick one display timezone (local is expected by Amplenote users) and use it everywhere (`formatUnixTimestamp`, `formatTimestamp`, `formatTrendDate`, `getReportTimestamp`). Build `YYMMDD` and `HHMMSS` from the same `Date` with local getters, or explicitly label UTC timestamps in output text (`UTC` suffix) and document it. Add tests with `TZ` set to non-UTC zones.

---

## M3. Viewer loads arbitrary external images from task content (privacy / contradicts "no external requests" documentation)

**Location:** `lib/htmlBuilder.js:897-930` (`renderRichTaskContent`), `909-928` (`img.src` from task markdown), `lib/constants/reportConfig.js` docs, `SECURITY.md`, `DESIGN_PHILOSOPHY.md`

**Problem:** Task markdown images matching `![alt](http...)` are rendered as `<img src="...">` in the embed. That causes the user's Amplenote client to make **external network requests** to whatever host appears in task content (including shared/public/untrusted note content). `SECURITY.md` and `DESIGN_PHILOSOPHY.md` claim "No external network requests (`fetch()`, `XMLHttpRequest`, `WebSocket`) — all data stays within Amplenote"; while technically true for JS fetch APIs, `<img>` loads are network requests and can leak IP, timing, and Referer (viewer URL) to third-party hosts.

**Impact:** Privacy/tracking vector for untrusted/shared note content; documentation security claim is inaccurate. Amplenote's embed CSP may block some images (fallback exists), but no guarantee.

**Suggested fix:** Record the nuance in `SECURITY.md`. Add `img.referrerPolicy = "no-referrer"`; consider an opt-in setting or click-to-load for external images (show a placeholder/URL chip until clicked), and/or restrict to Amplenote's image domains if known. At minimum set `crossOrigin`? (not needed) — focus on referrer policy + opt-in.

---

## M4. Export integrity gaps: null cells, row alignment, numeric formula neutralization, BOM/filenames/empty feedback

**Location:** `lib/utils/exportUtils.js:10-13` (`neutralizeCsvFormula`), `21-25` (`escapeMarkdownCell`), `33-46` (`toCSV`), `55-62` (`downloadFile`), `70-88` (`downloadResults`), `lib/utils/taskUtils.js:136-167` (`buildExportTaskRecord`)

**Problems:**
1. **Null inconsistency:** `buildExportTaskRecord` emits explicit `null` for unset raw fields (`startAt`, `completeAt`, `important`, etc. — `taskUtils.js:152-166`). `toCSV` uses `String(value)` → literal `"null"` cells (verified). Markdown export uses `escapeMarkdownCell` with `value ?? ""` → empty cells. The same data exports differently depending on format.
2. **Row/header alignment:** `toCSV` derives headers from `Object.keys(data[0])` and writes each row with `Object.values(obj)` (`exportUtils.js:36-42`). If a row has keys in a different order or missing/extra keys, columns misalign. All current callers use one builder so this is latent, but the utility is generic and exposed in `utils/index.js`.
3. **Numeric formula neutralization:** `neutralizeCsvFormula` prefixes any value starting with `-`/`+` with `'`. That protects formulas but turns legitimate negative numeric values (e.g., a negative task score) into text in Excel. Consider only neutralizing string cells (numbers serialized as numbers are not formulas in standard CSV).
4. **CSV Unicode:** No UTF-8 BOM (`\uFEFF`). Excel on Windows may mis-decode emoji/CJK tags/notes. Add BOM for CSV downloads (or document).
5. **Download mechanics/UX:** `downloadFile` creates an anchor but does not append it to the DOM and immediately revokes the object URL after `.click()` (`58-61`); some browsers/webviews require the element be attached and revoke be deferred. Downloads always use `DEFAULT_EXPORT_FILENAME` (no timestamp), so repeated exports collide/overwrite in the Downloads folder. Empty results only `console.warn` (`72`), leaving the user with no visible feedback.
6. `buildExportTaskRecord` `tags: `${noteHandle.tags}`` (`taskUtils.js:141`) produces `"undefined"` when tags are absent and raw comma-joined tags (not escaped/trimmed). Consider `Array.isArray(...) ? join(", ") : ""`.

**Suggested fix:** Normalize record values (convert `null`/`undefined` to `""`) before export; map rows by header keys; only neutralize string-like cells for formula prefixes; add BOM for CSV; append/remove anchor + deferred `revokeObjectURL`; timestamp download filenames; alert user when no tasks match; sanitize/format tags.

---

## M5. Export sanitization strips all non-ASCII note names; raw "new note" report content can break list formatting

**Location:** `lib/utils/taskUtils.js:118-120` (`sanitizeNoteName`), `139-141` (`buildExportTaskRecord`), `lib/features/filteredReportSummary.js:103-132` (`resultText` for `dwFormat === "new"`)

**Problems:**
- `sanitizeNoteName` (`/[^a-zA-Z0-9 ]/g`) removes all non-ASCII characters, so notes named `日本語`, `Café`, `Résumé`, emoji-only, etc. export with an empty name (it only checks `name ? name : "Untitled Note"` before stripping; empty after stripping is not caught). It also removes hyphens/underscores/apostrophes from normal English names.
- In `filteredReportSummary`'s "Insert into New Note" output (`dwFormat === "new"`), `buildExportTaskRecord(task, noteHandleG, dwFormat !== "new")` uses `sanitize = false`, and the markdown list uses raw `task.content` and raw `task.notename` (`103-112`). Newlines in a note name or task content break the single-line `- [time] (note) ... content` list; raw markdown/HTML from tasks can corrupt the generated note layout (not XSS in Amplenote, but markdown integrity). File exports sanitize; new-note output does not.
- `downloadExtractReport` always passes `sanitize=true` (fine for files), but CSV consumers lose non-Latin names.

**Suggested fix:** Use Unicode-aware allowlist (e.g., `/[^\p{L}\p{N} _-]/gu`) and fall back to `"Untitled Note"` if the result is empty; preserve punctuation or replace with space. For markdown note output, collapse/escape newlines and pipes in names/content while keeping human-readable formatting; sanitize note titles for the list syntax (`(...)` needs escaping/removal of parentheses or use a safer format).

---

## M6. Viewer robustness & state consistency gaps

**Location:** `lib/htmlBuilder.js` multiple

**Findings:**
1. **Clear Tag Cache leaves stale notes/detail** (`1720-1727`): clears localStorage + `state.tagIndex`/session cache and re-renders tag tree ("Click Refresh to cache tags."), but `state.notes`, middle-pane DOM, `selectedNoteUUID`, detail pane and footer counts remain populated; also does not bump `reqSeq` so an in-flight `loadNotesLive` can repopulate session cache after clear.
2. **Load error leaves stale footer** (`1243-1250` + `1251-1254`): on `loadNotesForTags` failure, notes list DOM is replaced by an error state but `state.notes` still holds the previous scope's notes, so `updateFooter()` continues showing old note/task counts; detail pane also still shows old selected note.
3. **No timeout for embed bridge** (`983-988` `callPlugin`): if `window.callAmplenotePlugin` promise never resolves (host busy/crashed), skeleton loaders or refresh modal remain forever with no way to recover besides closing/reopening. Add `Promise.race` timeout and user-visible retry.
4. **No resize listener** (`1019-1030`, `1773`; media queries `457-471`): crossing the 960px breakpoint after load leaves `workspace.sidebar-hidden`/drawer classes and `prefs.sidebarVisible` out of sync with the new layout. Also on desktop, if `sidebarVisible` is false and the user opens in a narrow window, classes differ; add `matchMedia`/`resize` handler and reconcile classes.
5. **Scroll/focus reset** (`1603-1609`, `1452-1455`, `1478-1482`, `1494-1498`, `1689-1693`): clicking a task `ℹ` or changing task sort/date/tab calls `renderDetailPane()` which rebuilds the whole pane and resets scroll to top, losing scroll position. Search input is outside the pane, so typing is okay, but the list jumps. Preserve scrollTop and focus after re-render, or update only the affected card.
6. **Floating shortcuts while modal open** (`1729-1765`): `t` cycles theme even when info/status/lightbox modal is open; `?`/`h` reopens info; `Ctrl+F` opens search behind modal. Guard shortcuts when a modal is open or focus is trapped.
7. **Unvalidated persisted prefs/tag cache** (`696-716`, `707-716`, `1139-1142`): `JSON.parse` result is merged without type checks. Corrupt/tampered localStorage (`tags` entries non-string, invalid `density`/`tagMode`/`noteStyleFilter`) can crash `t.tag.toLowerCase()` in `renderTagTree` or produce invalid CSS classes/no active mode buttons. Validate keys against defaults (`THEMES`, allowed enums) and treat tag entries defensively.
8. **`loadNotesLive` error path doesn't clear `state.notes`**, and cache-hit branch doesn't reset `state.loadingNotes`; minor state flag drift.
9. **`state.openInfoCards` fallback key collision** (`1545`): tasks without UUIDs keyed by first 24 chars of content can collide for duplicate task texts; prefer index+uuid or content hash when uuid missing.
10. **Accessibility**: modals lack focus trap / initial focus / focus restore; dynamic status (`statusText`) lacks `aria-live`; tag toggle `<span>` is inside `<button>` (nested interactive semantics); sidebar-hidden pane remains in tab order at 0px width; refresh modal "Close" stays disabled for the entire note scan (no cancel). Add focus management, aria-live, and a cancellable/closeable refresh progress.

---

## M7. `getEmojiSetting` / app API guards & documentation accuracy

**Location:** `lib/amplenoteApi.js:31-33` (`app.settings["Emoji"]`), `41-49`, `79-87`, `198-234`, `254-275`; `CODE_DOCUMENTATION.md` "All async calls wrap app.* in try/catch"

**Problem:** `getEmojiSetting` dereferences `app.settings` without a guard (throws if undefined). `promptExtractReport`, `promptFilteredReport`, `promptCustomDates`, `alertUser`, `navigateToNote`, `setPluginStatus`, `getPluginUuid` are not wrapped in the consistent try/catch/log/rethrow pattern that the documentation claims. `navigateToNote` returns silently for invalid UUID, and its callers ignore failures; `openNote` RPC returns `{ ok: true }` even for an empty UUID.

**Suggested fix:** Guard `app?.settings?.["Emoji"]`; wrap prompt/navigate helpers consistently (or update docs if intentionally passthrough); have `openTaskViewerEmbed`/RPC decide success based on validation; document that prompt cancellation is expected (`null`) and shouldn't be logged as an error.

---

## M8. `noteProgress` mixes `noteUUID` argument and `app.context.noteUUID`

**Location:** `lib/features/noteProgress.js:26-34` (uses `noteUUID` param for `getNoteTasks`), `lib/amplenoteApi.js:41-49`, `79-87` (`getProgressSection`/`replaceProgressSection` use `app.context.noteUUID`)

**Problem:** `handleNoteProgress(app, noteUUID)` reads tasks from the passed `noteUUID` but locates/replaces the Progress section in `app.context.noteUUID`. If the hook arguments ever differ (e.g., invocation from a task context or future Amplenote change), it could fetch tasks from one note and overwrite another note's Progress section. Also `replaceProgressSection` returns `undefined` while `replaceNoteContent` returns a boolean; failure `false` is not treated as an error.

**Suggested fix:** Pass `noteUUID` to `getProgressSection(app, noteUUID)` and `replaceProgressSection(app, content, section, noteUUID)` (falling back to context only if absent); check boolean result and alert if replacement did not occur.

---

## M9. `Trend Over Dates`: fragile locale-date sorting + double counting + repeated formatting

**Location:** `lib/features/trendOverDates.js:24-41` (`entries.sort((a,b) => new Date(a.date) - new Date(b.date))`, lines 31 & 34 independent `if`s)

**Problem:**
- Dates are pre-formatted with `toLocaleDateString("en-GB", …)` and then re-parsed with `new Date(string)`, relying on implementation-defined parsing of `"09 Jun 2025"`. This works in V8/Node but is not guaranteed across all JavaScript engines; months/format locale changes could break sorting.
- Tasks with both `completedAt` and `dismissedAt` are pushed into both statuses (independent `if`s at 31 and 34) — same overlap as H4 — inflating counts/scores in trend output.
- `formatTrendDate` is called per task inside the loop, constructing an `Intl` formatter per call — slow on large histories; grouping could define sort keys first.

**Suggested fix:** Group by a UTC/local day key derived from the timestamp (e.g., `YYYY-MM-DD` via local getters), sort by numeric day key, then format for display once per group. Classify status exclusively (use shared `getTaskStatus`). Cache formatted dates if keeping strings.

---

## M10. Performance & payload concerns: full task arrays in notes summaries, sequential vault scans, unbounded session cache

**Location:** `lib/amplenoteApi.js:382-430` (`fetchNotesWithTasksForTags` calls `summarizeNoteTasks` for each note, includes `tasks: list.map(normalizeTaskForViewer)` via `lib/utils/viewerUtils.js:178`), `lib/htmlBuilder.js:634` (`sessionNotesCache` map unbounded per selection), `lib/features/reportActiveTasks.js:28-29`, `reportFinishedTasks.js:29-30`, `eisenhowerMatrix.js:26-27`, `trendOverDates.js:24-25`, `downloadExtractReport.js:36-41` (all sequential per-note `getNoteTasks`)

**Problem:**
- `loadNotesForTags` returns **all normalized tasks for every note** with ≥1 task across the selected scope. For a large vault/All Notes this creates a large `onEmbedCall` JSON payload, serialization cost, and duplicate memory in the viewer's session cache keyed by tag selection (cache is never evicted). The viewer uses these task arrays for search and initial detail rendering, but the middle pane only needs summary counts.
- The legacy report/export handlers iterate notes and `await app.getNoteTasks()` one by one. On hundreds/thousands of notes this is slow with no status feedback; the viewer already batches with `Promise.allSettled` + `VIEWER_SCAN_BATCH_SIZE`.

**Suggested fix:** Return lightweight summaries for `loadNotesForTags` (omit `tasks` or cap), fetch full tasks only on `loadNoteTasks`, and adjust search to either search note names/tags first or fetch on demand. Cap/LRU `sessionNotesCache` (e.g., 20 selections) or clear on scope change. Add a shared `scanNotesInBatches(app, notes, batchSize, worker)` using `Promise.allSettled` and use it in reports/exports with a `setPluginStatus` progress indicator and partial-failure reporting.

---

## M11. Report semantics & UX ambiguities

**Location:** `lib/features/reportActiveTasks.js:31-35`, `lib/features/reportFinishedTasks.js:32-36`, `lib/features/filteredReportSummary.js:90-135`, `lib/features/eisenhowerMatrix.js:28`, `lib/features/noteProgress.js:56-58`

**Problems / clarifications to decide:**
- `calculateTotalScore(taskAll)` in "Report Active Tasks" includes scores of **completed and dismissed** tasks as well as pending, while the report is framed as "Active Tasks". Users may expect pending-only score (or separate earned/pending columns). Document/rename or split.
- `isWithinTimeSpan` with status filters `hidden`/`starts`/`ends` compares `hideUntil`/`startAt`/`endAt` against spans that are `<= now` for thisweek/thismonth; future-dated start/end/hide tasks are excluded from "This Week/Month", which may or may not be intended. Document and/or use full-period end-of-period bounds (see H3).
- `filteredReportSummary` with a file download format and zero results calls `downloadResults` → only `console.warn`, no user alert; with "new" format it creates a Readme-only note. Alert "No tasks matched the selected filters" before creating/downloading.
- `downloadExtractReport`/`filteredReportSummary` `dwFormat` from prompt is trusted; unknown value only logs console error. Validate against allowlist and alert.

**Suggested fix:** Decide and document score semantics; add explicit empty-result alerts; validate prompt outputs; consider including pending/total score columns separately.

---

# 🟡 Low-Severity Findings & Polish

1. **ESLint `no-useless-escape` (3 errors):** `eisenhowerMatrix.js:44`, `reportActiveTasks.js:39`, `reportFinishedTasks.js:40` use `.replace(/[\[\]]/g, "")`; the `\[` escape is unnecessary inside a character class. Use `/[[\]]/g` (or a helper) to get ESLint to 0 errors. CI/readme claims lint clean but currently fails.
2. **Sort helpers mutate caller arrays:** `sortTasksByStatus` (`taskUtils.js:34`), `sortNotesByTagsAndName` (`221`), `sortNotesByNameAsc` (`237`) call `.sort()` in place. Current callers mostly pass fresh arrays, but exported utilities are surprising and can corrupt caller state (e.g., `sortNotesByTagsAndName(await getAllNotes(app))` mutates the result; safe today only because `getAllNotes` returns a new array). Return `[...tasks].sort(...)` or document clearly.
3. **Copy/typos:** `formatPendingTask` outputs `"Not Asigned"` (`taskUtils.js:129`); `noteProgress` `"No tasks is pending."` (`noteProgress.js:51`); prompt placeholder `"Enter tag/'s' (Max 10)"` and "Combined tag is searched" label (`amplenoteApi.js:219-220, 231-232, 267-268`) are awkward/misleading after H2 fix. Fix copy and update tests if they assert typo strings (currently `taskUtils.test.js` asserts `"Not Asigned"`).
4. **`cleanTaskContentForFootnote` removes newlines without a space** (`taskUtils.js:97-103`): `.replace(/\n/g, "")` concatenates adjacent words (`"Line one\nLine two"` → `"Line oneLine two"`). Use `" "`.
5. **`sanitizeTaskContent` over-strips comparisons** (`taskUtils.js:107-114`): `.replace(/<[^>]+>/g, "")` removes any text between `<` and `>` even when not an HTML tag (e.g., `"if a < b and c > d"` → `"if a  d"`). Acceptable trade-off for HTML stripping, but note/document; could narrow to known tag patterns or `<[a-zA-Z/][^>]*>`.
6. **`formatTaskRepeat` strictness** (`taskUtils.js:57-86`): requires DTSTART first and RRULE second and exact `DTSTART:`/`RRULE:FREQ=` prefixes, `dtstart.length >= 14`. `DTSTART;TZID=…`, blank extra lines, or RRULE-only strings yield "Not Available". Outputting `Freq=weekly;byday=mo` uppercased is clumsy. Consider parsing RRULE parts (FREQ/BYDAY/INTERVAL) and supporting TZID/variants; display raw-elegant description.
7. **Dead/duplicated utilities:** `viewerUtils.js` exports `buildTagTree`, `sortNoteSummaries`, `sortViewerTasks` that are only exercised by tests (grep shows no production import of these in app code); the embedded client re-implements `buildTree` (`htmlBuilder.js:1043-1073`), note sorting (`1257-1277`), and task sorting (`1514-1526`). Drift risk: fixes to utils won't affect the viewer. Add parity tests or generate the embedded helpers from shared serialized code.
8. **Legacy API alias:** `createAndOpenReportNote` calls `app.insertContent` (`amplenoteApi.js:157`), documented as an alias of `app.insertNoteContent` kept since Apr 2023. Use the documented name (`insertNoteContent`) to reduce future-break risk; consider `{ atEnd: false }` explicit.
9. **`downloadExtractReport`/report export filenames** lack timestamp (`DEFAULT_EXPORT_FILENAME` = `"Task Manager Pro - Export"`), whereas report notes are timestamped. Add `_YYMMDD_HHMMSS` to downloads for predictability/sorting.
10. **`escapeMarkdownCell` lone `\r`** (`exportUtils.js:21-25`): collapses `\r?\n` but a lone `\r` survives and can break tables; normalize `\r` too.
11. **`alertUser` unawaited calls** across handlers (floating promise); `await` for deterministic ordering/error visibility.
12. **Minor `formatUnixTimestamp` invalid input:** returns `"Invalid Date"` for NaN/undefined if called on malformed timestamps; noteProgress only calls when timestamp truthy, but utility is exported. Guard with `Number.isFinite` and fallback `"Not Set!"`/`"—"`.
13. **`formatTaskRepeat`/`normalizeTaskForViewer` repeat badge:** `normalizeTaskForViewer` sets `repeat: task.repeat ? formatTaskRepeat(task.repeat) : ""`; a malformed repeat becomes `"Not Available"` (truthy) so the viewer shows a "↻ Repeat" badge even though no valid repeat rule exists (`htmlBuilder.js:1587-1592`). Treat `"Not Available"` as empty for the badge.
14. **`getEmojiSetting` / `EMOJI_SETS` keys:** verified `Object.hasOwn` needed (H5); also `EMOJI_SETS.paws` has a two-emoji filled symbol which changes bar width vs other sets (`emojiSets.js` `paws: ["🐾","🐾🐾"]`) — cosmetic, intentional? Document or use single glyph.
15. **`getTaskDate` `hidden`/`starts`/`ends` semantics** rely on nullable fields; `sortTasksByStatus` treats timestamp `0` as missing. Not a practical issue for real dates but inconsistent with `??`.
16. **`buildExportTaskRecord` duplicate fields** (`startAt` + `startAtz`, etc.) inflate CSV/MD columns; intentional for raw+human formats, but document columns in README/CODE_DOCUMENTATION or add an export schema note.

---

# 📚 Documentation & Artifact Drift

- **`ds.md`** previously contained an outdated plan ("9/9 suites, 76/76 tests") — replaced by this audit. `README.md` correctly states 10/10 suites / 88/88 tests.
- **`CODE_DOCUMENTATION.md`** claims "All async calls wrap `app.*` in `try/catch`" — not true for prompt helpers, `alertUser`, `navigateToNote`, `getEmojiSetting`, `setPluginStatus`/`getPluginUuid`; and `getEmojiSetting` is not guarded. Update or fix code.
- **`SECURITY.md` / `DESIGN_PHILOSOPHY.md`** claim "No external network requests" — true for XHR/fetch/WebSocket, but viewer `<img>` loads external URLs (M3). Update wording + mitigation.
- **`SECURITY.md`** says "All user-cancellable `app.prompt()` calls check for `null`/`undefined` before destructuring" — true for main prompts checked (`downloadExtractReport.js:21`, `filteredReportSummary.js:31`, custom date 44), but `getFilteredNotesByTags` lacks tag-value normalization (H1) and prompt values can be arrays. Add note.
- **`CODE_DOCUMENTATION.md` directory tree** omits `ds.md`/`SECURITY.md` references (cosmetic); test artifacts `test/task-manager-pro.test.log/.txt/.md` are generated reports and should either be regenerated after fixes or ignored/removed from the tracked tree to avoid stale claims.

---

# ✅ Positive Controls Verified

- **Modular architecture is intact:** `task-manager-pro.js` is a thin entry point; all `app.*` access is confined to `lib/amplenoteApi.js` (features call API wrappers; no direct `app.` usage found by scan in `lib/features/*` or entry).
- **Zero dangerous DOM sinks in source:** grep of `task-manager-pro.js` + `lib/**` found no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function(`, or `dangerouslySetInnerHTML`. Viewer renders via `createElement` + `textContent`; rich text/links/images are built as DOM nodes.
- **URL/color/model safety in viewer:** `isSafeHttpUrl` restricts anchors/lightbox/images to `http:`/`https:`; external anchors set `rel="noopener noreferrer"`; highlight colors are restricted by `sanitizeAmplenoteColor`; bootstrap JSON uses `safeJsonForScript`; title uses `escapeHtml`.
- **CSV formula/table escaping baseline exists:** `neutralizeCsvFormula` and `escapeMarkdownCell` are in place and covered by tests; note link text strips `[`/`]`; Markdown table cells escape `|` and newlines.
- **Prompt cancellation handling:** main prompt cancellation (`null`) is checked before destructuring in extract/filtered handlers; custom date prompt cancellation handled.
- **Hybrid cache stores metadata only:** `ANP_TaskMgr_TagCache_v1` holds tag strings/counts, never note bodies or task text; notes/tasks are session-only.
- **Build and test baseline:** 10 suites / 88 tests pass; esbuild bundle present and newer than sources; no hardcoded secrets/API keys/tokens found in source scan.

---

# 🛠️ Recommended Quality & Solid Improvements (prioritized)

1. **Fix tag handling once, centrally:**
   - Add `normalizeTagValues(value)` handling `string | string[]`; normalize OR/AND in all entry points.
   - Implement real AND intersection and `(OR ∪?) ∩ AND` semantics; add/repair tests (current AND test must change).
   - Consider sharing this helper contract with `anp-08-gallery` (same API semantics) to prevent divergence.

2. **Fix time/date correctness with explicit boundary helpers:**
   - `startOfDay`, `endOfDay`, `startOfWeek`, `endOfWeek`, `startOfMonth`, `endOfMonth`; inclusive ranges use end-of-day.
   - Validate `parseCustomDate` round-trip; case-insensitive month parsing; alert user on invalid custom dates; define week start (Sun/Mon) and future-date behavior.
   - Unify timezone display (`formatUnixTimestamp` local or explicitly UTC) and `getReportTimestamp` local date+time; add TZ-sensitive tests.
   - Add regression tests for every boundary case from H3/H11.

3. **Unify task status model:**
   - Add `getTaskStatus(task)` exclusive classifier; use everywhere (`categorizeTasks`, `summarizeNoteTasks`, `reportActive`, `reportFinished`, `trendOverDates`, `noteProgress`, `filteredReportSummary`).
   - Clamp progress percentages; decide/document total score semantics (pending vs all tasks).

4. **Harden viewer state management:**
   - Bump request epoch before cache lookup; single result-application path; reconcile selected note on every note-list update.
   - Recompute/update middle-pane summary and session cache after live note task fetch; update footer/search.
   - Separate persisted preferences from responsive view state (don't save `sidebarVisible=false` from narrow boot); add resize/matchMedia handler.
   - Validate loaded prefs/tag cache; preserve scroll/focus; guard shortcuts while modals open; add request timeout + user-visible retry.
   - Persist/prefer fresh `initialTagIndex`.

5. **Make error handling and reports robust:**
   - Shared `runFeature` wrapper (try/catch + `setPluginStatus` + awaited `alertUser`) for all appOption/noteOption handlers.
   - Handle `insertNoteContent` 100k limit (split/truncate/notify); validate prompt outputs; alert on empty results.
   - Use batched `Promise.allSettled` scans for reports/exports; report partial failures/progress.

6. **Fix export integrity:**
   - Normalize `null` to empty consistently across CSV/MD/TXT; map rows by header keys; numeric-safe formula neutralization; UTF-8 BOM for CSV; timestamped download filenames; delayed `revokeObjectURL` after DOM attach; alert when empty.
   - Unicode-aware `sanitizeNoteName` with fallback; sanitize/escape newlines for new-note markdown lists; normalize tags field.

7. **Security & docs:**
   - Set `referrerPolicy="no-referrer"` on task images; consider opt-in external image loading; update `SECURITY.md` statement about external requests.
   - Update `CODE_DOCUMENTATION.md` error-handling claims; fix 3 ESLint errors; remove/refresh stale test artifacts and plan docs.

8. **Dead code / duplication:**
   - Reuse or parity-test `viewerUtils.sortViewerTasks`/`sortNoteSummaries`/`buildTagTree` against embedded JS; either delete unused exports or use them to generate embedded helpers.
   - Use `app.insertNoteContent` instead of alias; make sort utilities pure (copy arrays); remove redundant `categorizeTasks` work in `trendOverDates`.

9. **Add tests for every fixed defect (suggested regression list):**
   - `getFilteredNotesByTags` with `string[]` tags; AND intersection; OR+AND intersection; prompt-array shaped values.
   - Date spans: `thisweek` early-Sunday, `lastweek` edges, `lastmonth` last-day post-midnight, custom till-day noon, invalid custom dates, rollover dates, non-UTC TZ.
   - `summarizeNoteTasks`/`categorizeTasks` with both timestamps → ≤100% and exclusive counts; `trendOverDates` double-date not double-counted.
   - `getTaskProgressBar` with `"constructor"`, `"__proto__"`, `"toString"` → default fallback.
   - Viewer HTML boot: cache-hit epoch race (could test extracted logic with jsdom), sidebar pref not clobbered on narrow boot, live task refresh updates middle summary, clear-cache state.
   - Export null cells, row alignment, CSV BOM, no external image referrer (if implemented).
   - `formatTaskRepeat` TZID/variant input; Unicode note name sanitization with fallback.

10. **Accessibility/UX improvements:** focus trap/restore for modals, `aria-live` for status/footer announcements, keyboard shortcut suppression inside modals, cancellable/closeable refresh modal, preserve detail scroll/focus on card info toggle, and mobile drawer behavior when resizing.
