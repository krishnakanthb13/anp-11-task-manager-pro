# Test Report — `task-manager-pro` (`anp-11-task-manager-pro`)

**Date:** 2026-12-28  
**Command:** `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-11-task-manager-pro/test" --verbose --no-colors`  
**Duration:** 6.474 s

| Metric | Result |
| :--- | :--- |
| Total test suites | 7 ✅ |
| Total tests | 55 |
| Passed | 55 ✅ |
| Failed | 0 ❌ |
| Skipped | 0 ⚠️ |
| Confidence Score | 9/10 |
| Regression Coverage | Yes |

## Suite Breakdown

| Suite | Tests | Status | Focus |
| :--- | :---: | :---: | :--- |
| [dateUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/dateUtils.test.js) | 12 | ✅ | Formatting, parsing, invalid inputs, precomputed time-span bounds |
| [taskUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/taskUtils.test.js) | 12 | ✅ | Categorization, scoring, Eisenhower quadrants, sorting, repeat rule regression |
| [progressBar.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/progressBar.test.js) | 4 | ✅ | Rendering, custom emoji sets, unknown-set fallback, clamping |
| [exportUtils.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/exportUtils.test.js) | 7 | ✅ | CSV escaping, formula neutralization, Markdown escaping, empty/unknown format guards |
| [amplenoteApi.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/amplenoteApi.test.js) | 7 | ✅ | `app.*` wrappers, UUID dedup regression, `^vault` fallback, error propagation |
| [features.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/features.test.js) | 11 | ✅ | All 7 feature handlers, cancel-check regressions, 0-task guard, `NaN` score guard |
| [task-manager-pro.test.js](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.js) | 2 | ✅ | Entry point `noteOption` / `appOption` contract |

## Regression Verification Notes
- Prompt cancellation checked **before** destructuring in `handleDownloadExtractReport` and `handleFilteredReportSummary` (main and custom date prompts).
- Zero-task notes render `0%` without `NaN` in `handleNoteProgress`.
- Unknown `Emoji` settings fall back to `EMOJI_SETS.default`, and percentages clamp to `[0, 100]`.
- `getFilteredNotesByTags` deduplicates overlapping OR/AND query results by `note.uuid`.
- `formatTaskRepeat` strips `RRULE:FREQ=` cleanly (no leading `=`) and outputs plain text (no `<b>` tags).
- `toCSV` neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` formula prefixes, and `escapeMarkdownCell` escapes `|` and collapses newlines.
- `handleTrendOverDates` handles `null`/`undefined` scores without producing `NaN`.

## Raw Log
See [task-manager-pro.test.log](file:///c:/Users/ADMIN/OneDrive/Documents/GitHub/amplenote_stg_plugins/anp-11-task-manager-pro/test/task-manager-pro.test.log).
