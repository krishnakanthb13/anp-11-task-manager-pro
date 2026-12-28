# Security Audit — anp-11-task-manager-pro

## Latest Review — 2026-12-28 (Audit Remediation)
**Auditor**: Agent
**Scope**: Full source (`task-manager-pro.js`, `lib/**`), tests, docs, compiled bundle; cross-checked against `amplenote_references` and `amplenote_help_docs`.

### Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed / Resolved | 12 |

### Findings

#### 🔴 Critical
- None found.

#### 🟡 Warning
- **Root `devDependencies` Advisories (`npm audit`)**: The shared workspace root still carries previously reported advisories in `jsdom`/`parse5` (jest-environment-jsdom) and `semver` (Jest/ts-jest). They affect root `package.json`/`package-lock.json` across the monorepo and are not bundled into `build/task-manager-pro.compiled.js` (the plugin has zero runtime dependencies). No dependency files were changed in this remediation.

#### 🟢 Passed / Resolved
- **External image privacy clarified and mitigated**: Task markdown images and lightbox images are loaded from their `http(s)` host with `referrerpolicy="no-referrer"` (attribute + DOM property), preventing Referer leakage. `SECURITY.md`/`DESIGN_PHILOSOPHY.md`/`README.md` now document that external image loads are network requests even though the plugin makes no `fetch`/XHR/WebSocket calls; untrusted/shared note images may still contact their host. All image/anchor URLs pass `isSafeHttpUrl()` (`http:`/`https:` only); external links use `rel="noopener noreferrer"`.
- **Zero dangerous DOM sinks (re-scan)**: Source scan found no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, or `dangerouslySetInnerHTML` in plugin source. All note/task/user strings are rendered with DOM `createElement` + `textContent`; bootstrap JSON remains `safeJsonForScript()`-escaped; title uses `escapeHtml()`; highlight colors stay allowlisted via `sanitizeAmplenoteColor()`.
- **CSV / export hardening improved**: `toCSV` normalizes `null`/`undefined` to empty cells, aligns rows by header keys, neutralizes formula prefixes only on string cells so numeric values stay numeric, and supports a UTF-8 BOM; `escapeMarkdownCell` escapes `|` and CR/LF; download filenames are timestamped; anchor is attached/detached around `.click()` and `revokeObjectURL` is deferred. Empty/unknown exports return `false` and handlers alert the user.
- **No local data leakage into cache**: Tag cache stores only tag strings/counts; Vault notes (`vault: true`) are excluded from tag index, viewer scans, exports, and report notes. Preferences/tag cache loaded from `localStorage` are validated/sanitized against allowlists and shapes before use.
- **Prompt/tag integrity**: `type: "tags"` array and string values are normalized (no `.split` crash); AND tag filtering performs real per-tag intersection; OR + AND applies intersection over the OR union, matching documented `app.filterNotes` comma-OR semantics. Prompt labels describe the actual behavior.
- **No hardcoded secrets**: Scan found no API keys, passwords, tokens, or auth credentials in source/tests/docs.
- **No external JS network requests**: No `fetch()`, `XMLHttpRequest`, or `WebSocket` calls in source. External `<img>` loads are governed by the `http(s)` allowlist and `no-referrer` policy noted above.
- **Safe report writes**: Report notes use documented `app.insertNoteContent` after `app.createNote`; content is capped at Amplenote's 100,000-character limit with an explicit truncation notice; note names/task content are sanitized for Markdown/CSV/markdown-note list output.
- **Error handling**: All feature handlers catch failures, log context, await `alertUser`, and clear plugin status; unknown RPC actions reject; `openNote` validates UUIDs; embed bridge calls have bounded timeouts; batched scans tolerate partial failures via `Promise.allSettled` and report counts.
- **Timestamp/date integrity**: Time-span bounds are local-time inclusive end-of-day/end-of-period; strict custom date parsing rejects impossible dates (`31-Feb-2024`, `29-Feb-2023`) and reversed ranges; timezone display is consistent (local) across progress footnotes, exports, reports, trend dates, and report filenames.
- **Task integrity**: Exclusive `getTaskStatus()` prevents a task with both `completedAt`/`dismissedAt` from being double-counted or producing >100% progress; percentages are clamped.
- **Emoji/settings robustness**: `Object.prototype.hasOwnProperty` guard blocks prototype keys (`constructor`, `__proto__`, `toString`) from crashing progress bars; missing `app.settings` falls back safely to `default`.
- **Viewer hardening**: request-epoch guards prevent stale in-flight notes overwriting cached-scope selections; fresh `renderEmbed` tag index takes precedence and is persisted; live right-pane task fetches reconcile into middle-pane summaries/cache/footer; desktop sidebar preference is no longer clobbered by narrow boot; modal focus is trapped/restored; `aria-live` announcements added; refresh modal can be dismissed while continuing; tag rows support keyboard activation and a non-nested toggle button.
- **Verification**: 10/10 Jest suites, 117/117 tests passing; ESLint 0 errors; bundle rebuilt (`node esbuild.js 11`); all `app.*` access (including `setEmbedHTML`) is isolated in `lib/amplenoteApi.js`. jsdom runtime smoke checks for narrow-pref boot, fresh-index precedence, cache-hit race, live note sync, and clear-cache state passed with 0 script errors.

---

## Previous Audit — 2026-12-28 (Interactive Task Explorer Re-Audit)
**Auditor**: Agent

### Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 11 |

### Findings
- **🟡 Warning:** Root `devDependencies` advisories (`jsdom`/`parse5` via `jest-environment-jsdom`, `semver` via Jest/ts-jest) in the shared workspace; not bundled; `npm audit --omit=dev` reports 0 runtime vulnerabilities.
- **🟢 Passed:** Zero `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`/`eval()`/`new Function()` in plugin source; safe title/bootstrap escaping; URL/color allowlists; markup cleanup; metadata-only local cache; no external JS network calls (image-load nuance now documented above); safe Blob download with revoked URL; all `app.*` access isolated in `lib/amplenoteApi.js`; CSV formula/Markdown escaping baseline; no hardcoded secrets.

---

## Previous Audit — 2026-12-28 (Post-Fix Re-Audit)
**Auditor**: Agent

### Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 8 |

- **🟡 Warning:** Root `devDependencies` advisories as above.
- **🟢 Passed:** CSV/Markdown formula/table escaping added; inline HTML removed from `formatTaskRepeat`; no secrets/eval/dangerous sinks/external JS requests; `ObjectURL` revoked (now deferred); `app.*` isolated; prompt cancellation checked.

---

## Previous Audit — 2026-12-28 (Initial)
**Auditor**: Agent

### Summary
| Severity | Count |
| --- | --- |
| 🔴 Critical | 0 |
| 🟡 Warning | 3 |
| 🟢 Passed | 6 |

- **🟡 Warning:** CSV/Markdown formula injection; inline `<b>` in repeat output; root devDependencies advisories.
- **🟢 Passed:** No secrets; no dangerous DOM sinks; no external JS requests; safe Blob download; `app.*` isolation; prompt cancellation checks.
