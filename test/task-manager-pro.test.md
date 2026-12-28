# Test Report — `task-manager-pro` (`anp-11-task-manager-pro`)

**Date:** 2026-12-28  
**Command:** `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-11-task-manager-pro/test" --verbose --no-colors`  
**Duration:** 4.386 s

| Metric | Result |
| :--- | :--- |
| Total test suites | 10 ✅ |
| Total tests | 88 |
| Passed | 88 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 10/10 |
| Regression Coverage | Yes |

## Suite Breakdown

| Suite | Tests | Status | Focus |
| :--- | :---: | :---: | :--- |
| [dateUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/dateUtils.test.js) | 12 | ✅ | Formatting, parsing, invalid inputs, precomputed time-span bounds |
| [taskUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/taskUtils.test.js) | 12 | ✅ | Categorization, scoring, Eisenhower quadrants, sorting, repeat rule regression |
| [progressBar.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/progressBar.test.js) | 4 | ✅ | Rendering, custom emoji sets, unknown-set fallback, clamping |
| [exportUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/exportUtils.test.js) | 7 | ✅ | CSV escaping, formula neutralization, Markdown escaping, empty/unknown format guards |
| [amplenoteApi.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/amplenoteApi.test.js) | 13 | ✅ | `app.*` wrappers, UUID dedup, `^vault` fallback, viewer helpers (`buildTagIndex`, `fetchNotesWithTasksForTags`, partial batch failure, `fetchTasksForNote`, `openTaskViewerEmbed`, `navigateToNote`, `setPluginStatus`) |
| [features.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/features.test.js) | 11 | ✅ | All 7 legacy feature handlers, cancel-check regressions, 0-task guard, `NaN` score guard |
| [task-manager-pro.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.js) | 3 | ✅ | Entry point `noteOption`, `appOption`, `renderEmbed`, `onEmbedCall` contract |
| [viewerConfig.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/viewerConfig.test.js) | 3 | ✅ | Distinct cache keys, 8 unique themes (4 light + 4 dark), batch size & default prefs |
| [viewerUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/viewerUtils.test.js) | 9 | ✅ | Tag index/tree roll-ups, Eisenhower badges, note summaries, sorting modes |
| [renderTaskViewerEmbed.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/renderTaskViewerEmbed.test.js) | 14 | ✅ | Embed open, zero-CDN shell, `onEmbedCall` RPCs, XSS escaping, 8 themes, rich content/lightbox, Amplenote `<mark>` & comment cleanup, `isSafeHttpUrl` & `sanitizeAmplenoteColor` security checks |

## Regression & Security Verification Notes
- Prompt cancellation checked **before** destructuring in `handleDownloadExtractReport` and `handleFilteredReportSummary` (main and custom date prompts).
- Zero-task notes render `0%` without `NaN` in `handleNoteProgress`.
- Unknown `Emoji` settings fall back to `EMOJI_SETS.default`, and percentages clamp to `[0, 100]`.
- `getFilteredNotesByTags` deduplicates overlapping OR/AND query results by `note.uuid`.
- `formatTaskRepeat` strips `RRULE:FREQ=` cleanly and outputs plain text (no `<b>` tags).
- `toCSV` neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` formula prefixes, and `escapeMarkdownCell` escapes `|` and collapses newlines.
- `handleTrendOverDates` handles `null`/`undefined` scores without producing `NaN`.
- Emitted viewer `<script>` parses cleanly via `new Function()`, handles `<mark style="background-color:undefined;"><< Important >><!-- {"backgroundCycleColor":"58"} --></mark>`, blocks `javascript:`/`data:` URLs, and rejects unsafe CSS colors like `url(...)`.
- `fetchNotesWithTasksForTags` isolates individual note task-fetch failures via `Promise.allSettled` and reports `failedCount`.

## Raw Log
See [task-manager-pro.test.log](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.log).
