# Test Report — `task-manager-pro` (`anp-11-task-manager-pro`)

**Date:** 2026-12-28  
**Command:** `node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-11-task-manager-pro/test" --runInBand --verbose --no-colors`  
**Duration:** 5.262 s

| Metric | Result |
| :--- | :--- |
| Total test suites | 10 ✅ |
| Total tests | 115 |
| Passed | 115 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes |
| ESLint | 0 errors |

## Suite Breakdown

| Suite | Tests | Status | Focus |
| :--- | :---: | :---: | :--- |
| [dateUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/dateUtils.test.js) | 16 | ✅ | Local timestamp formatting, strict custom-date parsing (rollover rejection, full/abbrev/case-insensitive months), day/week/month boundaries, inclusive end-of-day spans, local date keys |
| [taskUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/taskUtils.test.js) | 16 | ✅ | Exclusive task status, completion percent, scoring, Eisenhower quadrants, non-mutating sorts, repeat rule variants (TZID/ISO/RRULE order/BYDAY/INTERVAL), Unicode note sanitization, HTML-safe content cleanup |
| [progressBar.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/progressBar.test.js) | 4 | ✅ | Rendering, custom emoji sets, unknown/prototype-key fallback (`constructor`/`__proto__`/`toString`), clamping |
| [exportUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/exportUtils.test.js) | 9 | ✅ | CSV escaping, numeric-safe formula neutralization, null/undefined cells, header-aligned rows, UTF-8 BOM, Markdown escaping (CR/LF/pipes), timestamped downloads, deferred URL revoke, empty/unknown format guards |
| [amplenoteApi.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/amplenoteApi.test.js) | 18 | ✅ | `app.*` wrappers, tag normalization (string/array prompts), real AND intersection and OR+AND intersection, vault exclusion, dedup, `insertNoteContent` + 100k truncation, batched task collection with partial failures, viewer helpers, validated navigation |
| [features.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/features.test.js) | 18 | ✅ | All 7 legacy feature handlers, cancellation/validation regressions, explicit `noteUUID`, exclusive double-status counts, invalid/reversed custom dates, empty-result alerts, batched report scanning, pending-only Eisenhower, double-dated trend single-count, error alerting |
| [task-manager-pro.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.js) | 3 | ✅ | Entry point `noteOption`, `appOption`, `renderEmbed`, `onEmbedCall` contract |
| [viewerConfig.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/viewerConfig.test.js) | 3 | ✅ | Distinct cache keys, 8 unique themes (4 light + 4 dark), batch size & default prefs |
| [viewerUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/viewerUtils.test.js) | 11 | ✅ | Tag index/tree roll-ups, vault exclusion, Eisenhower badges, exclusive note summaries and 100% clamp, malformed repeat badge cleanup, sorting modes |
| [renderTaskViewerEmbed.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/renderTaskViewerEmbed.test.js) | 17 | ✅ | Embed open, zero-CDN shell, `onEmbedCall` RPCs (including empty-UUID `openNote` rejection), XSS escaping, 8 themes, rich content/lightbox, privacy/a11y/state-hardening hooks (`no-referrer`, `aria-live`, closeable refresh), sanitized prefs/tag cache, `buildTree` parity with shared utility, `<mark>`/comment cleanup, URL/color allowlists |

## Regression & Security Verification Notes
- Prompt cancellation checked **before** destructuring in `handleDownloadExtractReport` and `handleFilteredReportSummary` (main and custom date prompts); prompt `type: "tags"` arrays and strings are normalized before filtering.
- Tag AND mode now performs true per-tag intersection (verified calls `{ tag: "a" }`, `{ tag: "b" }`); OR + AND returns `OR ∩ AND`; comma-separated `filterNotes` OR semantics are no longer misused.
- Vault notes (`vault: true`) are excluded consistently from tag index counts, tag queries, `All Notes`/Untagged scans, reports, and exports.
- Zero-task notes render `0%` without `NaN`; tasks with both `completedAt` and `dismissedAt` count once as completed (no 200% progress).
- Time spans: `thisweek`/`lastweek` include full boundary days, `lastmonth` includes its final day, and custom ranges include the full Till day through 23:59:59.999; impossible dates (`31-Feb-2024`, `29-Feb-2023`) are rejected and alert the user.
- Unknown/prototype-key `Emoji` settings fall back to `EMOJI_SETS.default`; missing `app.settings` is safe; percentages clamp to `[0, 100]`.
- `formatTaskRepeat` handles DTSTART ordering, TZID, ISO `T` timestamps, and BYDAY/INTERVAL while outputting plain text (no `<b>` tags).
- `toCSV` neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` on strings only (numeric `-456` remains numeric), writes empty cells for null/undefined, aligns rows by headers, and supports UTF-8 BOM; timestamps are added to download filenames; URLs are revoked after the click.
- Report note content is truncated safely at Amplenote's documented 100,000-character `insertNoteContent` limit with a visible notice; all handlers catch/log/alert instead of unhandled rejections.
- `handleTrendOverDates` uses local day keys (no locale-string re-parsing), counts double-dated tasks once, handles `null`/`undefined` scores without `NaN`, and alerts when no completed/dismissed tasks exist.
- Emitted viewer `<script>` parses cleanly via `new Function()`, handles `<mark style="background-color:undefined;"><< Important >><!-- {"backgroundCycleColor":"58"} --></mark>`, blocks `javascript:`/`data:` URLs, and rejects unsafe CSS colors like `url(...)`.
- Viewer state hardening: fresh `initialTagIndex` takes precedence and is saved; persisted prefs/tag index sanitized; cache-hit requests advance the epoch and cannot be overwritten by stale responses; narrow boot does not overwrite `sidebarVisible`; live note task refresh updates middle-pane summary/cache/footer; clear-cache resets notes/detail; modal focus trap/restore + `aria-live`; external images/lightbox set `no-referrer`.
- `fetchNotesWithTasksForTags` and `collectTasksFromNotes` isolate individual note task-fetch failures via `Promise.allSettled` and report `failedCount`.

## Raw Log
See [task-manager-pro.test.log](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.log).
