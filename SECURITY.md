# Security Audit — anp-11-task-manager-pro
**Date**: 2026-12-28 (Interactive Task Explorer Re-Audit)
**Auditor**: Agent

## Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 11 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Root `devDependencies` Advisories (`npm audit`)**: 5 vulnerabilities remain in the shared workspace root (**4 high** via `jsdom`/`parse5` → `jest-environment-jsdom`; **1 moderate** via `semver` → Jest/ts-jest). `npm audit --omit=dev` reports **0 vulnerabilities**. Not modified automatically because they affect root `package.json` / `package-lock.json` across the entire monorepo; none are bundled into `build/task-manager-pro.compiled.js` (zero runtime dependencies).

### 🟢 Passed
- **Safe Interactive Viewer (`lib/htmlBuilder.js`)**: Zero `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval()`, or `new Function()` usage. All user/note/task text is rendered via DOM `createElement` + `textContent`.
- **Safe Template & JSON Injection Guards (`lib/htmlBuilder.js`)**: `${title}` uses `escapeHtml()`; `${bootstrapData}` uses `safeJsonForScript()` (escapes `<`, `>`, `&`, `\u2028`, `\u2029`).
- **Safe URL & Color Validation (`lib/htmlBuilder.js`)**: All `a.href`, `img.src`, and lightbox `src` assignments are allowlisted to `http:` / `https:` via `isSafeHttpUrl()` (blocks `javascript:` / `data:`), external links set `rel="noopener noreferrer"`, and `<mark>` background colors are validated by `sanitizeAmplenoteColor()`.
- **Safe Amplenote Markup Cleanup (`lib/htmlBuilder.js`)**: `cleanAmplenoteMarkup()` strips HTML metadata comments (`<!-- ... -->`) and raw layout tags before safe token-based DOM rendering.
- **Metadata-Only Local Cache**: `ANP_TaskMgr_TagCache_v1` stores only tag strings and note counts (never note bodies or task text); notes and tasks remain session-only in memory.
- **Production Dependencies (`npm audit --omit=dev`)**: 0 vulnerabilities found.
- No hardcoded secrets, API keys, passwords, or auth tokens detected.
- No external network requests (`fetch()`, `XMLHttpRequest`, `WebSocket`) — all data stays within Amplenote.
- `document.createElement("a")` + `URL.createObjectURL(blob)` in `lib/utils/exportUtils.js` uses locally generated `Blob` data and immediately revokes the object URL.
- All `app.*` API calls remain isolated in `lib/amplenoteApi.js` with `try/catch` error handling and `onEmbedCall` rejects unknown actions.
- CSV formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) and Markdown table delimiter (`|`) escaping remain in place.

---

## Previous Audit — 2026-12-28 (Post-Fix Re-Audit)
**Auditor**: Agent

## Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 8 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Root `devDependencies` Advisories (`npm audit`)**: 5 vulnerabilities remain in the shared workspace root (**4 high** via `parse5` 7.0.0–8.1.0 → `jsdom` / `jest-environment-jsdom`; **1 moderate** via `semver` → Jest/ts-jest). Not modified automatically because they affect root `package.json` / `package-lock.json` across the entire monorepo. None of these packages are bundled into `build/task-manager-pro.compiled.js` (zero runtime dependencies).

### 🟢 Passed (Resolved Warnings Included)
- **Fixed — CSV / Markdown Formula & Table Injection**: Added `neutralizeCsvFormula()` (prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'`) in `lib/utils/exportUtils.js` (`toCSV()`). Added `escapeMarkdownCell()` (escapes `|` and collapses newlines) and applied it to `download_md` exports and report tables (`reportActiveTasks.js`, `reportFinishedTasks.js`, `eisenhowerMatrix.js`), and stripped `[`/`]` from note link text.
- **Fixed — Inline HTML in `formatTaskRepeat()`**: Replaced `<b>Starts At:</b>` with plain text `Starts At:` in `lib/utils/taskUtils.js` (re-scan confirmed 0 matches for `<b>`/`</b>`).
- No hardcoded secrets, API keys, passwords, or auth tokens detected.
- No `eval()`, `new Function()`, `document.write()`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `dangerouslySetInnerHTML` usage.
- No external network requests (`fetch()`, `XMLHttpRequest`).
- `document.createElement("a")` + `URL.createObjectURL(blob)` uses locally generated `Blob` data and immediately revokes the object URL.
- All `app.*` calls isolated in `lib/amplenoteApi.js` with `try/catch` error handling.
- All user-cancellable `app.prompt()` calls check for `null`/`undefined` before destructuring.

---

## Previous Audit — 2026-12-28 (Initial)
**Auditor**: Agent

## Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 3 |
| 🟢 Passed | 6 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **CSV / Markdown Formula & Table Injection Risk** (`lib/utils/exportUtils.js`, `lib/utils/taskUtils.js`, `lib/features/reportActiveTasks.js`, `lib/features/reportFinishedTasks.js`, `lib/features/eisenhowerMatrix.js`): Note titles, tags, and task content are interpolated directly into CSV cells and Markdown tables without neutralizing spreadsheet formula prefixes (`=`, `+`, `-`, `@`) or escaping `|` characters. Amplenote sanitizes rendered note content, so XSS risk inside Amplenote is mitigated, but exported `.csv` files opened in Excel/Sheets could trigger formula evaluation if a task starts with a formula character.
- **Inline HTML in Exported Repeat Field** (`lib/utils/taskUtils.js:88`): `formatTaskRepeat()` emits static `<b>Starts At:</b>` markup alongside parsed `RRULE` frequency text. Consider switching to plain text or Markdown formatting if exporting to CSV/TXT/JSON.
- **Root `devDependencies` Advisories (`npm audit`)**: 5 vulnerabilities found in the shared workspace root (**4 high** via `parse5` 7.0.0–8.1.0 → `jsdom` / `jest-environment-jsdom`; **1 moderate** via `semver` → Jest/ts-jest). None of these packages are bundled into `build/task-manager-pro.compiled.js` (the plugin has zero runtime external dependencies). Run `npm audit fix` (for `semver`) and consider upgrading `jest-environment-jsdom` at the repo root when ready.

### 🟢 Passed
- No hardcoded secrets, API keys, passwords, or auth tokens detected (`api_key`, `secret`, `password`, `token`, `auth` and 20+ char string literal scans returned 0 matches).
- No `eval()`, `new Function()`, `document.write()`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `dangerouslySetInnerHTML` usage.
- No external network requests (`fetch()`, `XMLHttpRequest`) — all data stays within Amplenote.
- `document.createElement("a")` + `URL.createObjectURL(blob)` in `lib/utils/exportUtils.js` uses locally generated `Blob` data only and immediately calls `URL.revokeObjectURL(link.href)`.
- All `app.*` API calls are isolated in `lib/amplenoteApi.js` with `try/catch` error handling.
- All user-cancellable `app.prompt()` calls check for `null`/`undefined` before destructuring.
