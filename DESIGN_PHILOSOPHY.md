# Design Philosophy — `anp-11-task-manager-pro`

## Core Mission
Task Manager Pro gives Amplenote users visibility across their entire task vault — from a single note's progress bar to cross-vault trends, Eisenhower prioritization, and portable exports — without ever sending data off-device.

## Guiding Principles

### 1. Local-First & Zero External Dependencies
- Every calculation runs locally inside Amplenote using native JavaScript APIs.
- No external network calls, no third-party runtime packages, and no hardcoded credentials.
- Reports are persisted as native Amplenote Markdown notes tagged `-reports/-task-manager`, so users keep full ownership and can annotate results directly.

### 2. Strict Boundary Between Side Effects and Pure Logic
The original 1,738-line monolith was modularized into a thin entry point, a single `app.*` boundary (`lib/amplenoteApi.js`), static configuration (`lib/constants/`), pure utilities (`lib/utils/`), and focused feature handlers (`lib/features/`):
- **Pure utilities** contain no `app.*` calls, making them predictable and trivial to unit test.
- **API isolation** ensures every platform call lives in one place with consistent error logging and propagation.

### 3. Fail Gracefully, Never Corrupt Output
Refactors prioritized real user failure modes over cosmetic cleverness:
- **Cancellable prompts:** Always validate prompt return values before destructuring.
- **Empty & malformed data:** Zero-task notes render `0%` instead of `NaN`; missing scores default to `0`; unknown emoji settings fall back to `default`; malformed repeat rules return `"Not Available"`.
- **Safe exports:** Neutralize spreadsheet formula prefixes in CSV cells, escape Markdown table delimiters, and emit plain text instead of inline HTML in exported fields.

### 4. Consistency Without Over-Engineering
- Shared helpers (`categorizeTasks`, `buildExportTaskRecord`, `getTaskProgressBar`, `downloadResults`) eliminated copy-pasted logic across the 7 handlers while preserving each command's user-facing behavior.
- Automated formatting (`Prettier`), linting (`ESLint`), security audits (`SECURITY.md`), and Jest regression tests (`test/`) keep future changes safe and fast to verify.
