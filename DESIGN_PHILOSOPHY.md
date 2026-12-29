# Design Philosophy — `anp-11-task-manager-pro`

## Core Mission
Task Manager Pro gives Amplenote users visibility across their entire task vault — from a single note's progress bar to cross-vault trends, Eisenhower prioritization, and portable exports — without sending task data to third-party services.

## Guiding Principles

### 1. Local-First, Zero External Dependencies, Explicit Data Boundaries
- Every calculation runs locally inside Amplenote using native JavaScript APIs.
- No third-party runtime packages, no JS network calls (`fetch`/XHR/WebSocket), and no hardcoded credentials.
- **Data boundary:** Vault notes (`vault: true`) are excluded consistently from every scan, tag count, export, and report. Only `http(s)` links are allowed for anchors and images; inline task images/lightbox set `referrerpolicy="no-referrer"` so viewing shared/untrusted note content does not leak the viewer URL/referrer to external hosts.
- Reports are persisted as native Amplenote Markdown notes tagged `-reports/-task-manager`, so users keep full ownership and can annotate results directly. Generated note content is capped at Amplenote's documented 100,000-character limit with an explicit truncation notice.

### 2. Strict Boundary Between Side Effects and Pure Logic
The codebase keeps a thin entry point, a single `app.*` boundary (`lib/amplenoteApi.js`), static configuration (`lib/constants/`), pure utilities (`lib/utils/`), and focused feature handlers (`lib/features/`):
- **Pure utilities** contain no `app.*` calls, making them predictable and trivial to unit test.
- **API isolation** ensures every platform call lives in one place. Data-fetching calls wrap errors with contextual logging and rethrow; prompt/alert/navigation helpers stay transparent so feature handlers can manage cancellation and user messaging.
- **One source of truth for semantics:** `getTaskStatus` (completed > dismissed > pending) drives categorization, viewer summaries, progress bars, and report counts; `normalizeTagValues` + AND intersections drive all tag filtering; local time formatting and day/week/month boundary helpers drive all date logic.

### 3. Fail Gracefully, Never Corrupt Output
Refactors prioritize real user failure modes over cosmetic cleverness:
- **Cancellable prompts & validation:** Always validate prompt values before destructuring; normalize `type: "tags"` array or string values; validate custom date syntax/impossible dates/range order and alert with clear messages.
- **Empty & malformed data:** Zero-task notes render `0%` instead of `NaN`; missing scores default to `0`; unknown/prototype-key emoji settings fall back to `default`; malformed repeat rules return `"Not Available"` and are hidden as badges; empty result sets alert instead of silently producing empty exports/notes.
- **Safe exports & notes:** CSV cells normalize `null` to empty, align rows by header keys, preserve numeric values while neutralizing string formula prefixes, include a UTF-8 BOM for Excel, and use timestamped filenames. Markdown cells escape `|`/CR/LF; new-note summaries sanitize note names/content to single-line safe text. Note names preserve Unicode and fall back to `"Untitled Note"` when empty.
- **Boundary correctness:** Date spans are local-time, inclusive through end-of-day/end-of-period; `lastmonth` includes its final day; custom `Till` dates include the whole day; report filenames use local date+time consistently.
- **Data-loss-safe `Note!` updates:** `handleNoteProgress` auto-inserts `## Progress` with two blank lines and `---` (waiting 2 s for indexing) when missing, and refuses to overwrite an existing `Progress` heading lacking a `---` divider before the next heading. When Amplenote's `replaceNoteContent` returns `false` despite performing the update (e.g., footnotes/`<mark>` normalization), it logs a warning instead of showing a false-positive failure alert.
- **No unhandled failures:** Every feature handler catches, logs, awaits `alertUser`, and clears plugin status. Vault-wide scans batch `Promise.allSettled` work and report partial failures.

### 4. Consistency Without Over-Engineering
- Shared helpers (`collectTasksFromNotes`, `categorizeTasks`, `calculateCompletionPercent`, `buildExportTaskRecord`, `getTaskProgressBar`, `downloadResults`) eliminate copy-pasted logic across the report/export handlers while preserving each command's user-facing behavior.
- Sorts return copies; `sanitizeTaskContent` only strips actual HTML tags (preserving comparisons such as `a < b`); report legends clarify what `Total Score` sums (all tasks for Active/Finished; pending tasks for Eisenhower).
- Automated formatting (`Prettier`), linting (`ESLint` — 0 errors), security audits (`SECURITY.md`), and Jest regression tests (`test/`) keep future changes safe and fast to verify.

### 5. Complementary Portfolio Design & Hybrid Freshness
- **Clear plugin boundaries:** Rather than duplicating `anp-15-kanban`'s drag-and-drop columns and multi-note mutex writes, the Interactive Task Explorer focuses on **vault-wide task overview, progress, triage, and rich read-first inspection**.
- **Fast startup, fresh data:** Caching only the lightweight tag tree in `localStorage` gives instant opens without stale task snapshots; a freshly scanned tag index takes precedence and is saved; notes and tasks are always queried live for the active session (session cache capped at 20 selections, stale request epochs ignored).
- **Live consistency:** Right-pane task refreshes update the middle-pane summaries, search data, session cache, and footer; responsive sidebar choices never overwrite the persisted desktop preference.
- **Zero-trust DOM rendering:** Because Amplenote task content mixes Markdown with raw HTML (`<mark>`, metadata comments, external links, images), every element is built via DOM APIs (`createElement` + `textContent`) with explicit `http:`/`https:` URL and CSS color allowlists — zero `innerHTML`, zero CDN, `no-referrer` external image loads, and accessible modal focus management.
