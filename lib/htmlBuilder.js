import {
    DEFAULT_VIEWER_PREFS,
    VIEWER_CACHE_KEYS,
    VIEWER_THEMES,
} from "./constants/viewerConfig.js";

/**
 * Escape JSON safely for embedding inside an inline `<script>` tag.
 *
 * @param {*} data - Serializable value.
 * @returns {string} Script-safe JSON string.
 */
function safeJsonForScript(data) {
    return JSON.stringify(data)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

/**
 * Escape HTML attribute/text characters.
 *
 * @param {string} value - Raw text.
 * @returns {string} Escaped text.
 */
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Build the standalone, zero-CDN HTML document for the Task Manager Pro 3-Pane Explorer.
 *
 * @param {object} [options={}]
 * @param {string} [options.title] - Document/header title.
 * @param {object | null} [options.initialTagIndex] - Optional pre-scanned tag index.
 * @returns {string} Complete HTML string.
 */
export function buildTaskViewerHtml(options = {}) {
    const title = escapeHtml(options.title || "Task Manager Pro — Explorer");
    const bootstrapData = safeJsonForScript({
        cacheKeys: VIEWER_CACHE_KEYS,
        themes: VIEWER_THEMES,
        defaultPrefs: DEFAULT_VIEWER_PREFS,
        initialTagIndex: options.initialTagIndex || null,
    });

    return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
  :root, [data-theme="light"] {
    --bg: #f8fafc; --surface: #ffffff; --surface-2: #f1f5f9;
    --border: #e2e8f0; --text: #0f172a; --muted: #64748b;
    --accent: #2563eb; --accent-soft: #dbeafe; --accent-text: #1d4ed8;
    --ok: #16a34a; --ok-soft: #dcfce7;
    --warn: #d97706; --warn-soft: #fef3c7;
    --danger: #dc2626; --danger-soft: #fee2e2;
    --shadow: 0 8px 24px rgba(15,23,42,0.12);
    --bar-bg: #e2e8f0; --scroll: #cbd5e1;
  }
  [data-theme="sepia"] {
    --bg: #f4efe6; --surface: #fbf7f0; --surface-2: #ede4d3;
    --border: #d8ccb8; --text: #3b2f24; --muted: #786652;
    --accent: #9a5b13; --accent-soft: #efe1c9; --accent-text: #7c470b;
    --ok: #3f7a38; --ok-soft: #dfebd8; --warn: #b45309; --warn-soft: #f6e3c2;
    --danger: #b42318; --danger-soft: #f3d7d4; --bar-bg: #dfd3be; --scroll: #c5b69e;
  }
  [data-theme="matcha"] {
    --bg: #f2f7f2; --surface: #fafdfa; --surface-2: #e5efe4;
    --border: #c9dcc8; --text: #1f3322; --muted: #567058;
    --accent: #2f7d4d; --accent-soft: #d7ecdc; --accent-text: #1f5c37;
    --ok: #15803d; --ok-soft: #dcfce7; --warn: #b45309; --warn-soft: #fef3c7;
    --danger: #b91c1c; --danger-soft: #fee2e2; --bar-bg: #d4e3d2; --scroll: #a9c2a8;
  }
  [data-theme="nord-light"] {
    --bg: #eceff4; --surface: #f8fafc; --surface-2: #e5e9f0;
    --border: #d8dee9; --text: #2e3440; --muted: #616e88;
    --accent: #5e81ac; --accent-soft: #dce5f0; --accent-text: #3f6089;
    --ok: #4d7c4f; --ok-soft: #dce8dc; --warn: #b4692c; --warn-soft: #f1e3d3;
    --danger: #a54242; --danger-soft: #f0dada; --bar-bg: #d8dee9; --scroll: #b8c2d1;
  }
  [data-theme="midnight"] {
    --bg: #0b1120; --surface: #111827; --surface-2: #1e293b;
    --border: #2a364a; --text: #e2e8f0; --muted: #94a3b8;
    --accent: #60a5fa; --accent-soft: rgba(96,165,250,0.18); --accent-text: #93c5fd;
    --ok: #4ade80; --ok-soft: rgba(74,222,128,0.16); --warn: #fbbf24; --warn-soft: rgba(251,191,36,0.16);
    --danger: #f87171; --danger-soft: rgba(248,113,113,0.16); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #263348; --scroll: #334155;
  }
  [data-theme="nord"] {
    --bg: #242933; --surface: #2e3440; --surface-2: #3b4252;
    --border: #434c5e; --text: #eceff4; --muted: #a8b2c4;
    --accent: #88c0d0; --accent-soft: rgba(136,192,208,0.18); --accent-text: #a3d2df;
    --ok: #a3be8c; --ok-soft: rgba(163,190,140,0.18); --warn: #ebcb8b; --warn-soft: rgba(235,203,139,0.18);
    --danger: #bf616a; --danger-soft: rgba(191,97,106,0.2); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #434c5e; --scroll: #4c566a;
  }
  [data-theme="dracula"] {
    --bg: #1e1f29; --surface: #282a36; --surface-2: #343746;
    --border: #44475a; --text: #f8f8f2; --muted: #a9b1d6;
    --accent: #bd93f9; --accent-soft: rgba(189,147,249,0.2); --accent-text: #d6bcfa;
    --ok: #50fa7b; --ok-soft: rgba(80,250,123,0.16); --warn: #ffb86c; --warn-soft: rgba(255,184,108,0.16);
    --danger: #ff5555; --danger-soft: rgba(255,85,85,0.18); --shadow: 0 10px 30px rgba(0,0,0,0.5);
    --bar-bg: #44475a; --scroll: #565a72;
  }
  [data-theme="emerald"] {
    --bg: #0c1a16; --surface: #122620; --surface-2: #1b352d;
    --border: #26483e; --text: #e6f4ef; --muted: #8fb2a5;
    --accent: #34d399; --accent-soft: rgba(52,211,153,0.18); --accent-text: #6ee7b7;
    --ok: #4ade80; --ok-soft: rgba(74,222,128,0.16); --warn: #fbbf24; --warn-soft: rgba(251,191,36,0.16);
    --danger: #f87171; --danger-soft: rgba(248,113,113,0.18); --shadow: 0 10px 30px rgba(0,0,0,0.45);
    --bar-bg: #234239; --scroll: #2e594c;
  }

  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; height: 100%; overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif;
    background: var(--bg); color: var(--text); font-size: 13px;
    -webkit-font-smoothing: antialiased;
  }
  .tabular { font-variant-numeric: tabular-nums; }
  .shell { display: flex; flex-direction: column; height: 100vh; }

  /* Toolbar */
  .toolbar {
    display: flex; align-items: center; gap: 6px; padding: 8px 14px;
    background: var(--surface); border-bottom: 1px solid var(--border); flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04); z-index: 20;
  }
  .brand {
    font-weight: 700; font-size: 14px; letter-spacing: -0.01em;
    display: flex; align-items: center; gap: 7px; margin-right: 4px;
    white-space: nowrap; min-width: 0; overflow: hidden; text-overflow: ellipsis;
  }
  .brand-badge {
    display: inline-flex; align-items: center; justify-content: center;
    width: 22px; height: 22px; border-radius: 6px;
    background: var(--accent-soft); color: var(--accent-text); flex-shrink: 0;
  }
  .sep { width: 1px; height: 20px; background: var(--border); margin: 0 3px; flex-shrink: 0; }
  .spacer { flex: 1; }
  button, select, input { font: inherit; color: var(--text); }
  .ico { width: 14px; height: 14px; flex-shrink: 0; display: block; }
  .btn {
    display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px;
    border-radius: 7px; border: 1px solid var(--border); background: var(--surface);
    cursor: pointer; white-space: nowrap; font-size: 12px; font-weight: 500;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease, transform 0.08s ease;
  }
  .btn:hover { background: var(--surface-2); border-color: var(--scroll); }
  .btn:active { transform: translateY(0.5px); }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .btn:focus-visible, .icon-btn:focus-visible, .tag-row:focus-visible, .tag-toggle:focus-visible,
  .note-card:focus-visible, .select-sm:focus-visible, .mini-input:focus-visible,
  .search-input:focus-visible, .mode-btn:focus-visible, .link-btn:focus-visible {
    outline: 2px solid var(--accent); outline-offset: 1px;
  }
  .btn.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-text); font-weight: 600; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
  .btn-primary:hover { filter: brightness(1.07); background: var(--accent); border-color: var(--accent); }
  .icon-btn { width: 30px; padding: 0; justify-content: center; }

  /* Search row */
  .search-row {
    display: none; align-items: center; gap: 8px; padding: 7px 14px;
    background: var(--surface-2); border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .search-row.open { display: flex; }
  .search-input {
    flex: 1; height: 30px; padding: 0 11px; border-radius: 7px;
    border: 1px solid var(--border); background: var(--surface);
    transition: border-color 0.14s ease;
  }
  .search-input:focus { border-color: var(--accent); }

  /* Main 3 panes */
  .workspace {
    flex: 1; min-height: 0; display: grid;
    grid-template-columns: 244px 330px 1fr; overflow: hidden;
    position: relative;
  }
  .workspace.sidebar-hidden { grid-template-columns: 0px 330px 1fr; }
  .pane {
    min-height: 0; min-width: 0; display: flex; flex-direction: column; overflow: hidden;
    border-right: 1px solid var(--border); background: var(--surface);
  }
  .pane:last-child { border-right: none; background: var(--bg); }
  .pane-header {
    padding: 9px 11px; border-bottom: 1px solid var(--border); background: var(--surface);
    display: flex; flex-direction: column; gap: 7px; flex-shrink: 0;
  }
  .pane-header-row { display: flex; align-items: center; gap: 6px; justify-content: space-between; min-width: 0; }
  .pane-title {
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.055em;
    color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .pane-scroll {
    flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 9px;
    scrollbar-width: thin; scrollbar-color: var(--scroll) transparent;
  }
  .pane-scroll::-webkit-scrollbar, .modal-body::-webkit-scrollbar { width: 7px; height: 7px; }
  .pane-scroll::-webkit-scrollbar-track, .modal-body::-webkit-scrollbar-track { background: transparent; }
  .pane-scroll::-webkit-scrollbar-thumb, .modal-body::-webkit-scrollbar-thumb { background: var(--scroll); border-radius: 4px; }
  .pane-scroll::-webkit-scrollbar-thumb:hover, .modal-body::-webkit-scrollbar-thumb:hover { background: var(--muted); }
  .modal-body { scrollbar-width: thin; scrollbar-color: var(--scroll) transparent; }

  /* Tag pane */
  .mode-group { display: inline-flex; border: 1px solid var(--border); border-radius: 7px; overflow: hidden; flex-shrink: 0; }
  .mode-btn {
    border: none; background: var(--surface); padding: 3px 7px; font-size: 10px; font-weight: 700;
    letter-spacing: 0.03em; cursor: pointer; color: var(--muted); border-right: 1px solid var(--border);
    transition: background 0.12s ease, color 0.12s ease;
  }
  .mode-btn:last-child { border-right: none; }
  .mode-btn:hover { background: var(--surface-2); color: var(--text); }
  .mode-btn.active { background: var(--accent-soft); color: var(--accent-text); }
  .mini-input {
    width: 100%; height: 28px; padding: 0 9px; border-radius: 7px;
    border: 1px solid var(--border); background: var(--bg); font-size: 12px;
    transition: border-color 0.14s ease;
  }
  .mini-input:focus { border-color: var(--accent); }
  .tag-row {
    display: flex; align-items: center; gap: 6px; width: 100%; text-align: left;
    border: 1px solid transparent; border-left: 2.5px solid transparent;
    background: transparent; padding: 5px 8px; border-radius: 7px; cursor: pointer;
    color: var(--text); font-size: 12px; margin-bottom: 1px;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }
  .tag-row:hover { background: var(--surface-2); }
  .tag-row.active {
    background: var(--accent-soft); border-left-color: var(--accent);
    color: var(--accent-text); font-weight: 600;
  }
  .tag-toggle {
    width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center;
    color: var(--muted); font-size: 10px; flex-shrink: 0; border-radius: 4px;
    border: none; background: transparent; padding: 0; cursor: pointer;
  }
  .tag-toggle:hover { background: rgba(100,116,139,0.16); color: var(--text); }
  .tag-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill {
    font-size: 10px; padding: 1.5px 6.5px; border-radius: 999px;
    background: var(--surface-2); color: var(--muted); font-weight: 600;
  }
  .tag-row.active .pill { background: var(--surface); color: var(--accent-text); }

  /* Note cards (middle pane) */
  .select-sm {
    height: 28px; padding: 0 7px; border-radius: 7px; border: 1px solid var(--border);
    background: var(--bg); font-size: 11px; cursor: pointer;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .select-sm:hover { border-color: var(--scroll); background: var(--surface-2); }
  .note-card {
    display: block; width: 100%; text-align: left; margin-bottom: 7px;
    padding: 10px 11px; border-radius: 9px; border: 1px solid var(--border);
    border-left: 3px solid transparent;
    background: var(--surface); cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.08s ease;
  }
  .note-card:hover {
    border-color: var(--accent); background: var(--surface-2);
    box-shadow: 0 2px 6px rgba(15,23,42,0.06);
  }
  .note-card.active {
    border-color: var(--accent); border-left-color: var(--accent);
    background: var(--accent-soft); box-shadow: 0 2px 8px rgba(37,99,235,0.1);
  }
  .note-title {
    font-weight: 600; font-size: 13px; margin-bottom: 6px; letter-spacing: -0.01em;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .prog-track { height: 6px; border-radius: 999px; background: var(--bar-bg); overflow: hidden; margin-bottom: 6px; }
  .prog-fill {
    height: 100%; border-radius: 999px; background: var(--accent);
    transition: width 0.25s ease;
  }
  .prog-fill.done { background: var(--ok); }
  .note-meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); gap: 6px; }

  /* Skeleton loading */
  @keyframes shimmer {
    0% { opacity: 0.45; }
    50% { opacity: 0.9; }
    100% { opacity: 0.45; }
  }
  .skeleton-card {
    border: 1px solid var(--border); border-radius: 9px; padding: 11px; margin-bottom: 7px;
    background: var(--surface); animation: shimmer 1.2s ease-in-out infinite;
  }
  .skeleton-line { height: 10px; border-radius: 5px; background: var(--bar-bg); margin-bottom: 7px; }
  .skeleton-line.short { width: 55%; height: 8px; margin-bottom: 0; }

  /* Task cards (right pane) */
  .detail-head {
    padding: 14px 16px 12px; background: var(--surface); border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .detail-title-row { display: flex; align-items: center; gap: 10px; justify-content: space-between; margin-bottom: 8px; min-width: 0; }
  .detail-title {
    font-size: 17px; font-weight: 700; letter-spacing: -0.02em; margin: 0; flex: 1; min-width: 0;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .detail-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 9px; }
  .stats-strip {
    display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 9px;
  }
  .stat-chip {
    display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 7px;
    background: var(--surface-2); border: 1px solid var(--border); font-size: 11px; color: var(--muted);
  }
  .stat-chip strong { color: var(--text); font-weight: 700; }
  .tab-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
  .task-list { padding: 14px 16px; }
  .task-card {
    background: var(--surface); border: 1px solid var(--border); border-left: 3px solid var(--border);
    border-radius: 9px; padding: 11px 13px; margin-bottom: 8px;
    transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
  }
  .task-card:hover { border-color: var(--scroll); box-shadow: 0 2px 8px rgba(15,23,42,0.06); }
  .task-card.status-pending { border-left-color: var(--accent); }
  .task-card.status-completed { border-left-color: var(--ok); }
  .task-card.status-dismissed { border-left-color: var(--muted); }
  .density-compact .task-card { padding: 7px 10px; margin-bottom: 5px; }
  .density-spacious .task-card { padding: 15px 17px; margin-bottom: 11px; }
  .task-content { font-size: 13px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
  .task-card.status-completed .task-content { text-decoration: line-through; color: var(--muted); }
  .task-card.status-dismissed .task-content { color: var(--muted); font-style: italic; }
  .task-top-row { display: flex; align-items: flex-start; gap: 8px; justify-content: space-between; }
  .task-top-row .task-content { flex: 1; min-width: 0; }
  .task-info-btn {
    width: 22px; height: 22px; border-radius: 6px; border: 1px solid transparent;
    background: transparent; color: var(--muted); cursor: pointer; flex-shrink: 0;
    display: inline-flex; align-items: center; justify-content: center;
    transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  }
  .task-info-btn:hover, .task-info-btn.active {
    background: var(--accent-soft); color: var(--accent-text); border-color: var(--border);
  }
  .task-link {
    color: var(--accent-text); text-decoration: underline; text-underline-offset: 2px;
    word-break: break-word;
  }
  .task-link:hover { filter: brightness(1.1); }
  .task-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11.5px; padding: 1px 4.5px; border-radius: 4px;
    background: var(--surface-2); border: 1px solid var(--border);
  }
  .task-mark {
    background: var(--warn-soft); color: var(--text);
    padding: 0.5px 5px; border-radius: 4px; font-weight: 500;
  }
  .task-media { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .task-img {
    max-width: 180px; max-height: 130px; width: auto; height: auto;
    border-radius: 7px; border: 1px solid var(--border); object-fit: cover;
    cursor: zoom-in; background: var(--surface-2);
    transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
  }
  .task-img:hover { transform: scale(1.02); border-color: var(--accent); box-shadow: 0 3px 10px rgba(15,23,42,0.12); }
  .task-img-broken {
    display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--muted);
    padding: 4px 8px; border-radius: 6px; border: 1px dashed var(--border); background: var(--surface-2);
  }
  .lightbox-backdrop {
    display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.82);
    align-items: center; justify-content: center; z-index: 80; padding: 24px; cursor: zoom-out;
  }
  .lightbox-backdrop.open { display: flex; }
  .lightbox-img {
    max-width: 92vw; max-height: 88vh; border-radius: 10px; box-shadow: var(--shadow);
    background: var(--surface); cursor: default;
  }
  .lightbox-close {
    position: fixed; top: 16px; right: 16px; width: 34px; height: 34px; border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.3); background: rgba(15,23,42,0.7); color: #fff;
    cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 16px;
  }
  .badges { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
  .badge {
    font-size: 10px; font-weight: 600; padding: 2px 7.5px; border-radius: 999px;
    background: var(--surface-2); color: var(--muted); border: 1px solid transparent;
  }
  .badge.imp_urg { background: var(--danger-soft); color: var(--danger); }
  .badge.imp { background: var(--warn-soft); color: var(--warn); }
  .badge.urg { background: var(--accent-soft); color: var(--accent-text); }
  .badge.score { background: var(--ok-soft); color: var(--ok); }
  .task-extra {
    display: none; margin-top: 8px; padding: 8px 10px; border-radius: 7px;
    background: var(--surface-2); border: 1px solid var(--border);
    font-size: 11px; color: var(--muted); line-height: 1.55;
  }
  .task-extra.open, .expand-info .task-extra:not(.force-closed) { display: block; }
  .task-extra-row { display: flex; flex-wrap: wrap; gap: 4px 12px; }
  .task-extra-row strong { color: var(--text); font-weight: 600; }
  .task-extra hr { border: none; border-top: 1px solid var(--border); margin: 5px 0; }

  .empty-state {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 40px 22px; color: var(--muted); gap: 8px;
  }
  .empty-icon {
    width: 40px; height: 40px; border-radius: 12px; background: var(--surface-2);
    border: 1px solid var(--border); display: inline-flex; align-items: center; justify-content: center;
    color: var(--muted); margin-bottom: 4px;
  }
  .back-btn { display: none; }
  .drawer-scrim {
    display: none; position: fixed; inset: 0; top: 47px; bottom: 29px;
    background: rgba(15,23,42,0.38); z-index: 25;
  }
  .drawer-scrim.open { display: block; }

  /* Footer */
  .footer {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 5px 14px; background: var(--surface); border-top: 1px solid var(--border);
    font-size: 11px; color: var(--muted); flex-shrink: 0; flex-wrap: wrap;
  }
  .footer-group { display: flex; align-items: center; gap: 8px; }
  .link-btn {
    border: none; background: transparent; color: var(--accent-text); cursor: pointer;
    font-size: 11px; padding: 0; text-decoration: underline;
  }

  /* Modal */
  .modal-backdrop {
    display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.52);
    align-items: center; justify-content: center; z-index: 50; padding: 16px;
  }
  .modal-backdrop.open { display: flex; }
  .modal {
    width: 100%; max-width: 470px; max-height: calc(100vh - 32px); display: flex; flex-direction: column;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; box-shadow: var(--shadow); padding: 18px 20px;
  }
  .modal.modal-wide { max-width: 560px; }
  .modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-shrink: 0; }
  .modal-title { font-weight: 700; font-size: 15px; margin: 0; letter-spacing: -0.01em; }
  .modal-body { font-size: 12.5px; line-height: 1.55; color: var(--text); overflow-y: auto; padding-right: 4px; }
  .info-section {
    margin: 10px 0; padding: 9px 11px; border-radius: 8px;
    background: var(--surface-2); border: 1px solid var(--border);
  }
  .info-section-title { font-weight: 700; font-size: 12px; margin: 0 0 5px; color: var(--text); }
  .info-list { margin: 0; padding-left: 17px; }
  .info-list li { margin: 2px 0; }
  .modal-foot { flex-shrink: 0; }
  .modal-body kbd {
    display: inline-block; padding: 1px 5.5px; border-radius: 4px; font-size: 11px;
    border: 1px solid var(--border); background: var(--surface-2); font-family: monospace;
  }
  .modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
  }
  @media (max-width: 960px) {
    .workspace, .workspace.sidebar-hidden { grid-template-columns: 290px 1fr; }
    .tag-pane {
      position: fixed; top: 47px; bottom: 29px; left: 0; width: 256px; z-index: 30;
      box-shadow: var(--shadow); transform: translateX(-105%); transition: transform 0.16s ease;
    }
    .tag-pane.drawer-open { transform: translateX(0); }
  }
  @media (max-width: 640px) {
    .workspace, .workspace.sidebar-hidden { grid-template-columns: 1fr; }
    .workspace.mobile-detail .notes-pane { display: none; }
    .workspace:not(.mobile-detail) .detail-pane { display: none; }
    .back-btn { display: inline-flex; }
    .brand { font-size: 13px; }
  }
</style>
</head>
<body class="density-cozy">
<div class="shell">
  <header class="toolbar">
    <button id="btnSidebar" class="btn icon-btn" title="Toggle Tag Sidebar" aria-label="Toggle Tag Sidebar">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
    <div class="brand">
      <span class="brand-badge" aria-hidden="true">
        <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      </span>
      <span>${title}</span>
    </div>
    <div class="sep"></div>
    <button id="btnRefresh" class="btn" title="Refresh tag index and clear live session cache">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
      <span>Refresh</span>
    </button>
    <button id="btnSearch" class="btn icon-btn" title="Search notes & tasks (/)" aria-label="Search">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    </button>
    <div class="spacer"></div>
    <select id="selDensity" class="select-sm" title="Card density" aria-label="Card density">
      <option value="compact">Compact</option>
      <option value="cozy" selected>Cozy</option>
      <option value="spacious">Spacious</option>
    </select>
    <button id="btnExpand" class="btn" title="Toggle extra task details">Details</button>
    <div class="sep"></div>
    <button id="btnTheme" class="btn" title="Cycle theme (T)">☀ Theme</button>
    <button id="btnInfo" class="btn icon-btn" title="About & Shortcuts (?)" aria-label="About and shortcuts">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
    </button>
  </header>

  <div id="searchRow" class="search-row">
    <input id="searchInput" class="search-input" type="text" placeholder="Filter notes or tasks… (Esc to clear)" />
    <button id="btnSearchClose" class="btn">Close</button>
  </div>

  <main id="workspace" class="workspace">
    <div id="drawerScrim" class="drawer-scrim" aria-hidden="true"></div>
    <aside id="tagPane" class="pane tag-pane">
      <div class="pane-header">
        <div class="pane-header-row">
          <span class="pane-title">Tags (Cached)</span>
          <div class="mode-group" role="group" aria-label="Tag match mode">
            <button class="mode-btn" data-mode="free">FREE</button>
            <button class="mode-btn" data-mode="or">OR</button>
            <button class="mode-btn" data-mode="and">AND</button>
          </div>
        </div>
        <input id="tagSearch" class="mini-input" type="text" placeholder="Filter tags…" />
      </div>
      <div id="tagList" class="pane-scroll"></div>
    </aside>

    <section id="notesPane" class="pane notes-pane">
      <div class="pane-header">
        <div class="pane-header-row">
          <span id="notesPaneTitle" class="pane-title">Notes with Tasks</span>
          <span id="notesCountPill" class="pill tabular">0</span>
        </div>
        <div class="pane-header-row">
          <select id="selNoteStatus" class="select-sm" style="flex:1" aria-label="Filter note status">
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="finished">Finished Only</option>
          </select>
          <select id="selNoteSort" class="select-sm" style="flex:1" aria-label="Sort notes">
            <option value="pending_desc">Most Pending</option>
            <option value="progress_desc">Highest %</option>
            <option value="progress_asc">Lowest %</option>
            <option value="score_desc">Highest Score</option>
            <option value="name_asc">Name A–Z</option>
          </select>
        </div>
      </div>
      <div id="notesList" class="pane-scroll"></div>
    </section>

    <section id="detailPane" class="pane detail-pane">
      <div id="detailContent" style="display:flex;flex-direction:column;height:100%;min-height:0;">
        <div class="empty-state" style="margin:auto;">
          <strong>Select a note to inspect its tasks</strong>
          <span>Tags load fast from local cache. Notes and tasks are queried live for the current session.</span>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer-group">
      <span id="statusText" aria-live="polite">Ready</span>
      <span id="footerCounts" class="pill tabular" aria-live="polite">0 notes · 0 tasks</span>
    </div>
    <div class="footer-group">
      <span id="lastRefreshedPill" class="pill tabular">Tag cache: —</span>
      <button id="btnClearCache" class="link-btn" type="button">Clear Tag Cache</button>
    </div>
  </footer>
</div>

<div id="statusModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="statusModalTitle">
  <div class="modal">
    <div class="modal-head">
      <h2 id="statusModalTitle" class="modal-title">Refreshing Tag Index…</h2>
    </div>
    <div id="statusModalBody" class="modal-body">
      Scanning note tags only (not task text). Speed depends on your system and total number of notes in Amplenote.
    </div>
    <div class="modal-foot">
      <button id="btnStatusClose" class="btn btn-primary">Close</button>
    </div>
  </div>
</div>

<div id="infoModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="infoModalTitle">
  <div class="modal modal-wide">
    <div class="modal-head">
      <h2 id="infoModalTitle" class="modal-title">About Task Explorer</h2>
      <button id="btnInfoX" class="btn icon-btn" aria-label="Close">✕</button>
    </div>
    <div class="modal-body">
      <p style="margin-top:0;">
        <strong>Hybrid Cache Architecture:</strong> Only the tag tree and note counts are stored locally in browser
        <code>localStorage</code> for instant startup. When you select tags or a note, notes and tasks are fetched
        <strong>live and dynamically</strong> for the current session. Vault (end-to-end encrypted) notes are excluded.
      </p>

      <div class="info-section">
        <p class="info-section-title">How to Read Numbers — Tags Pane</p>
        <ul class="info-list">
          <li><strong>All Notes / Untagged counts:</strong> Total non-vault notes in the cached tag index (includes notes with zero tasks).</li>
          <li><strong>Tag pill number:</strong> Non-vault notes with that tag. Parent tags include notes in nested child tags.</li>
          <li><strong>Free / OR / AND modes:</strong> <em>Free</em> selects one tag; <em>OR</em> matches notes with any selected tag; <em>AND</em> matches notes with every selected tag.</li>
        </ul>
      </div>

      <div class="info-section">
        <p class="info-section-title">How to Read Numbers — Notes Pane</p>
        <ul class="info-list">
          <li><strong>Header count pill:</strong> Notes with ≥1 task matching the current tag selection, status filter, and search query.</li>
          <li><strong><code>pending · done · dis</code>:</strong> Exclusive task counts for that note (if a task has both completion and dismissal timestamps, it counts once as <em>completed</em>).</li>
          <li><strong>Progress bar &amp; <code>%</code>:</strong> <code>(completed + dismissed) / total × 100</code>, rounded and clamped to <code>0–100%</code>. Turns green when <code>pending = 0</code>.</li>
          <li><strong><code>★</code> score:</strong> Sum of task scores across <strong>all</strong> tasks in the note (pending + completed + dismissed), rounded to 2 decimal places.</li>
        </ul>
      </div>

      <div class="info-section">
        <p class="info-section-title">How to Read Numbers — Tasks Pane (Detail View)</p>
        <ul class="info-list">
          <li><strong>Stats strip (<code>Progress</code>, <code>Pending</code>, <code>Done</code>, <code>Dismissed</code>, <code>Score</code>):</strong> Live totals for the selected note, refreshed when you open it and synced back to the Notes pane and footer.</li>
          <li><strong>Tab counts (<code>Pending</code>, <code>Completed</code>, <code>Dismissed</code>, <code>All</code>):</strong> Exclusive task counts inside each status tab.</li>
          <li><strong>Task badges:</strong> Eisenhower priority quadrant, individual <code>★</code> score, relevant dates, and <code>↻ Repeat</code> (shown only for valid repeat rules).</li>
        </ul>
      </div>

      <div class="info-section">
        <p class="info-section-title">How to Read Numbers — Footer / Display View</p>
        <ul class="info-list">
          <li><strong><code>X notes · Y tasks</code>:</strong> Total notes and tasks currently loaded for the active tag selection.</li>
          <li><strong><code>Tag cache</code> timestamp:</strong> When the metadata-only tag index was last scanned and saved to <code>localStorage</code>.</li>
        </ul>
      </div>

      <p style="margin-bottom:4px;"><strong>Keyboard Shortcuts:</strong></p>
      <ul style="margin:4px 0 6px;padding-left:18px;">
        <li><kbd>/</kbd> or <kbd>Ctrl+F</kbd> — Open search bar (<kbd>Esc</kbd> clears/closes)</li>
        <li><kbd>T</kbd> — Cycle across 8 themes (4 light + 4 dark)</li>
        <li><kbd>?</kbd> or <kbd>H</kbd> — Open this Info &amp; Shortcuts modal</li>
      </ul>
      <p id="infoMeta" style="margin-bottom:0;color:var(--muted);"></p>
    </div>
    <div class="modal-foot">
      <button id="btnInfoClose" class="btn btn-primary">Done</button>
    </div>
  </div>
</div>

<div id="lightboxModal" class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Image preview">
  <button id="btnLightboxClose" class="lightbox-close" aria-label="Close image preview">✕</button>
  <img id="lightboxImg" class="lightbox-img" alt="Enlarged task image" referrerpolicy="no-referrer" />
</div>

<script>
(function() {
  const BOOT = ${bootstrapData};
  const CACHE_KEYS = BOOT.cacheKeys;
  const THEMES = BOOT.themes;
  const DEFAULT_PREFS = BOOT.defaultPrefs;
  const freshTagIndex = sanitizeTagIndex(BOOT.initialTagIndex);

  const state = {
    prefs: loadPrefs(),
    tagIndex: freshTagIndex || loadTagCache() || null,
    selectedScope: "all", // "all" | "untagged" | "tags"
    selectedTags: [],
    collapsedPaths: new Set(),
    sessionNotesCache: new Map(), // key -> { notes, scannedCount, failedCount }
    notes: [],
    selectedNoteUUID: "",
    selectedNoteTasks: [],
    renderedDetailNoteUUID: "",
    openInfoCards: new Map(), // taskUUID -> boolean override
    taskTab: "pending", // "pending" | "completed" | "dismissed" | "all"
    searchQuery: "",
    tagSearchQuery: "",
    reqSeq: 0,
    taskReqSeq: 0,
    refreshSeq: 0,
    refreshing: false,
    loadingNotes: false,
  };

  let lastFocusedBeforeModal = null;
  let lastNarrowViewport = null;

  const els = {
    workspace: document.getElementById("workspace"),
    drawerScrim: document.getElementById("drawerScrim"),
    tagPane: document.getElementById("tagPane"),
    tagList: document.getElementById("tagList"),
    tagSearch: document.getElementById("tagSearch"),
    notesList: document.getElementById("notesList"),
    notesPaneTitle: document.getElementById("notesPaneTitle"),
    notesCountPill: document.getElementById("notesCountPill"),
    detailContent: document.getElementById("detailContent"),
    searchRow: document.getElementById("searchRow"),
    searchInput: document.getElementById("searchInput"),
    statusText: document.getElementById("statusText"),
    footerCounts: document.getElementById("footerCounts"),
    lastRefreshedPill: document.getElementById("lastRefreshedPill"),
    selDensity: document.getElementById("selDensity"),
    selNoteStatus: document.getElementById("selNoteStatus"),
    selNoteSort: document.getElementById("selNoteSort"),
    btnSidebar: document.getElementById("btnSidebar"),
    btnRefresh: document.getElementById("btnRefresh"),
    btnSearch: document.getElementById("btnSearch"),
    btnSearchClose: document.getElementById("btnSearchClose"),
    btnExpand: document.getElementById("btnExpand"),
    btnTheme: document.getElementById("btnTheme"),
    btnInfo: document.getElementById("btnInfo"),
    btnClearCache: document.getElementById("btnClearCache"),
    statusModal: document.getElementById("statusModal"),
    statusModalTitle: document.getElementById("statusModalTitle"),
    statusModalBody: document.getElementById("statusModalBody"),
    btnStatusClose: document.getElementById("btnStatusClose"),
    infoModal: document.getElementById("infoModal"),
    infoMeta: document.getElementById("infoMeta"),
    btnInfoX: document.getElementById("btnInfoX"),
    btnInfoClose: document.getElementById("btnInfoClose"),
    lightboxModal: document.getElementById("lightboxModal"),
    lightboxImg: document.getElementById("lightboxImg"),
    btnLightboxClose: document.getElementById("btnLightboxClose"),
  };

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeStorageSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) {}
  }
  function safeStorageRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
  }
  function sanitizePrefs(raw) {
    const safe = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const prefs = Object.assign({}, DEFAULT_PREFS);
    if (THEMES.some((t) => t.id === safe.theme)) prefs.theme = safe.theme;
    if (["compact", "cozy", "spacious"].includes(safe.density)) prefs.density = safe.density;
    if (["free", "or", "and"].includes(safe.tagMode)) prefs.tagMode = safe.tagMode;
    if (["all", "active", "finished"].includes(safe.noteStatusFilter)) prefs.noteStatusFilter = safe.noteStatusFilter;
    if (["pending_desc", "progress_desc", "progress_asc", "score_desc", "name_asc"].includes(safe.noteSortMode)) prefs.noteSortMode = safe.noteSortMode;
    if (["none", "score", "startDate", "important", "urgent"].includes(safe.taskSortMode)) prefs.taskSortMode = safe.taskSortMode;
    if (["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"].includes(safe.dateFormat)) prefs.dateFormat = safe.dateFormat;
    if (typeof safe.expandCardInfo === "boolean") prefs.expandCardInfo = safe.expandCardInfo;
    if (typeof safe.sidebarVisible === "boolean") prefs.sidebarVisible = safe.sidebarVisible;
    return prefs;
  }
  function loadPrefs() {
    try {
      const raw = safeStorageGet(CACHE_KEYS.PREFS);
      return sanitizePrefs(raw ? JSON.parse(raw) : {});
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }
  function savePrefs() {
    safeStorageSet(CACHE_KEYS.PREFS, JSON.stringify(state.prefs));
  }
  function sanitizeTagIndex(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.tags)) return null;
    const tags = [];
    for (const entry of raw.tags) {
      if (!entry || typeof entry.tag !== "string") continue;
      const tag = entry.tag.trim();
      if (!tag) continue;
      const count = Number(entry.count);
      tags.push({ tag, count: Number.isFinite(count) ? count : 0 });
    }
    const totalNotes = Number(raw.totalNotes);
    const untaggedCount = Number(raw.untaggedCount);
    return {
      totalNotes: Number.isFinite(totalNotes) ? totalNotes : 0,
      untaggedCount: Number.isFinite(untaggedCount) ? untaggedCount : 0,
      tags,
      refreshedAt: typeof raw.refreshedAt === "string" ? raw.refreshedAt : new Date().toISOString(),
    };
  }
  function loadTagCache() {
    try {
      const raw = safeStorageGet(CACHE_KEYS.TAG_INDEX);
      if (!raw) return null;
      return sanitizeTagIndex(JSON.parse(raw));
    } catch (e) {
      return null;
    }
  }
  function saveTagCache(idx) {
    if (idx) safeStorageSet(CACHE_KEYS.TAG_INDEX, JSON.stringify(idx));
  }
  function cacheSessionNotes(key, value) {
    state.sessionNotesCache.set(key, value);
    while (state.sessionNotesCache.size > 20) {
      const oldestKey = state.sessionNotesCache.keys().next().value;
      state.sessionNotesCache.delete(oldestKey);
    }
  }

  function formatStdTimestamp(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const dd = String(d.getDate()).padStart(2, "0");
    const mmm = months[d.getMonth()];
    const yyyy = d.getFullYear();
    let h = d.getHours();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    const hh = String(h).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return dd + " " + mmm + " " + yyyy + " - " + hh + ":" + mm + ":" + ss + " " + ampm;
  }

  function formatShortDate(unixSec) {
    if (!unixSec) return "";
    const d = new Date(unixSec * 1000);
    if (isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    if (state.prefs.dateFormat === "DD/MM/YYYY") return dd + "/" + mm + "/" + yyyy;
    if (state.prefs.dateFormat === "MM/DD/YYYY") return mm + "/" + dd + "/" + yyyy;
    return yyyy + "-" + mm + "-" + dd;
  }

  function isSafeHttpUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch (e) {
      return false;
    }
  }

  function extractAmplenoteUuidFromUrl(url) {
    const m = /^https:\\/\\/www\\.amplenote\\.com\\/notes\\/([a-zA-Z0-9-]+)/i.exec(String(url || ""));
    return m ? m[1] : "";
  }

  function openLightbox(src, alt) {
    if (!isSafeHttpUrl(src)) return;
    rememberFocus();
    els.lightboxImg.src = src;
    els.lightboxImg.alt = alt || "Task image preview";
    els.lightboxModal.classList.add("open");
    els.btnLightboxClose.focus();
  }

  function closeLightbox() {
    els.lightboxModal.classList.remove("open");
    els.lightboxImg.removeAttribute("src");
    restoreFocus();
  }

  function sanitizeAmplenoteColor(raw) {
    const val = String(raw || "").trim().toLowerCase();
    if (!val || val === "undefined" || val === "null" || val === "none" || val === "transparent") return "";
    if (/^#[0-9a-f]{3,8}$/i.test(val)) return val;
    if (/^rgba?\\([0-9.,\\s%]+\\)$/i.test(val)) return val;
    if (/^[a-z]{3,20}$/i.test(val)) return val;
    return "";
  }

  function cleanAmplenoteMarkup(rawText) {
    return String(rawText || "")
      .replace(/<!--[\\s\\S]*?-->/g, "")
      .replace(/<br\\s*\\/?>/gi, "\\n")
      .replace(/<mark(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/mark>/gi, (full, inner) => {
        const styleMatch = /style=["'][^"']*background-color\\s*:\\s*([^;"']+)/i.exec(full);
        const color = styleMatch ? sanitizeAmplenoteColor(styleMatch[1]) : "";
        return color ? ("==[" + color + "]" + inner + "==") : ("==" + inner + "==");
      })
      .replace(/<\\/?(?:strong|b)>/gi, "**")
      .replace(/<\\/?(?:em|i)>/gi, "*")
      .replace(/<\\/?(?:s|del)>/gi, "~~")
      .replace(/<\\/?u>/gi, "")
      .replace(/<\\/?(?:span|div|p|font)(?:\\s+[^>]*)?>/gi, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, "&")
      .replace(/[ \\t]{2,}/g, " ")
      .trim();
  }

  function appendRichInlineText(target, text) {
    const tokenRe = /\\[([^\\]]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)|==(?:\\[([^\\]]+)\\])?([\\s\\S]+?)==|\\*\\*([^*]+)\\*\\*|~~([^~]+)~~|\\x60([^\\x60]+)\\x60|\\*([^*]+)\\*|(https?:\\/\\/[^\\s<>()]+)/g;
    let last = 0;
    let match;
    while ((match = tokenRe.exec(text)) !== null) {
      if (match.index > last) {
        target.appendChild(document.createTextNode(text.slice(last, match.index)));
      }
      if (match[1] !== undefined && match[2] !== undefined) {
        const href = match[2];
        if (isSafeHttpUrl(href)) {
          const a = document.createElement("a");
          a.className = "task-link";
          a.href = href;
          a.textContent = match[1];
          const noteUuid = extractAmplenoteUuidFromUrl(href);
          if (noteUuid) {
            a.title = "Open Amplenote note";
            a.addEventListener("click", (e) => {
              e.preventDefault();
              callPlugin("openNote", { noteUUID: noteUuid }).catch(() => {});
            });
          } else {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          target.appendChild(a);
        } else {
          target.appendChild(document.createTextNode(match[0]));
        }
      } else if (match[4] !== undefined) {
        const mk = document.createElement("mark");
        mk.className = "task-mark";
        const safeColor = match[3] ? sanitizeAmplenoteColor(match[3]) : "";
        if (safeColor) {
          mk.style.backgroundColor = safeColor;
          mk.style.color = "#111827";
        }
        mk.textContent = match[4];
        target.appendChild(mk);
      } else if (match[5] !== undefined) {
        const b = document.createElement("strong");
        b.textContent = match[5];
        target.appendChild(b);
      } else if (match[6] !== undefined) {
        const s = document.createElement("s");
        s.textContent = match[6];
        target.appendChild(s);
      } else if (match[7] !== undefined) {
        const c = document.createElement("code");
        c.className = "task-code";
        c.textContent = match[7];
        target.appendChild(c);
      } else if (match[8] !== undefined) {
        const em = document.createElement("em");
        em.textContent = match[8];
        target.appendChild(em);
      } else if (match[9] !== undefined) {
        const href = match[9].replace(/[.,;:!?]+$/, "");
        const tail = match[9].slice(href.length);
        if (isSafeHttpUrl(href)) {
          const a = document.createElement("a");
          a.className = "task-link";
          a.href = href;
          a.textContent = href;
          const noteUuid = extractAmplenoteUuidFromUrl(href);
          if (noteUuid) {
            a.addEventListener("click", (e) => {
              e.preventDefault();
              callPlugin("openNote", { noteUUID: noteUuid }).catch(() => {});
            });
          } else {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          target.appendChild(a);
          if (tail) target.appendChild(document.createTextNode(tail));
        } else {
          target.appendChild(document.createTextNode(match[0]));
        }
      }
      last = match.index + match[0].length;
    }
    if (last < text.length) {
      target.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  function renderRichTaskContent(cardEl, contentEl, rawContent) {
    const text = String(rawContent || "(Empty task)");
    const imgRe = /!\\[([^\\]]*)\\]\\((https?:\\/\\/[^\\s)]+)\\)/g;
    const images = [];
    const withoutImages = text.replace(imgRe, (_, alt, url) => {
      if (isSafeHttpUrl(url)) images.push({ alt: alt || "", url });
      return "";
    });
    const cleaned = cleanAmplenoteMarkup(withoutImages);

    appendRichInlineText(contentEl, cleaned || (images.length ? "" : "(Empty task)"));

    if (images.length > 0) {
      const media = document.createElement("div");
      media.className = "task-media";
      for (const item of images) {
        const img = document.createElement("img");
        img.className = "task-img";
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.src = item.url;
        img.alt = item.alt || "Task image";
        img.title = item.alt || "Click to enlarge";
        img.addEventListener("click", () => openLightbox(item.url, item.alt));
        img.addEventListener("error", () => {
          const fallback = document.createElement("span");
          fallback.className = "task-img-broken";
          fallback.textContent = "Image unavailable" + (item.alt ? ": " + item.alt : "");
          if (img.parentNode) img.parentNode.replaceChild(fallback, img);
        });
        media.appendChild(img);
      }
      cardEl.appendChild(media);
    }
  }

  function buildTaskDetailsSection(task, noteName) {
    const wrap = document.createElement("div");
    const addRow = (pairs) => {
      const valid = pairs.filter((p) => p && p[1]);
      if (!valid.length) return false;
      const row = document.createElement("div");
      row.className = "task-extra-row";
      valid.forEach(([k, v]) => {
        const item = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = k + ": ";
        item.appendChild(strong);
        item.appendChild(document.createTextNode(v));
        row.appendChild(item);
      });
      wrap.appendChild(row);
      return true;
    };

    const sections = [
      [
        ["Status", task.status],
        ["Important", task.important ? "Yes" : ""],
        ["Urgent", task.urgent ? "Yes" : ""],
        ["Score", task.score !== undefined && task.score !== null ? Number(task.score).toFixed(2) : ""],
      ],
      [
        ["Start", task.startAt ? formatShortDate(task.startAt) : ""],
        ["Due", task.endAt ? formatShortDate(task.endAt) : ""],
        ["Hide until", task.hideUntil ? formatShortDate(task.hideUntil) : ""],
      ],
      [
        ["Repeat", task.repeat || ""],
      ],
      [
        ["Completed", task.completedAt ? formatShortDate(task.completedAt) : ""],
        ["Dismissed", task.dismissedAt ? formatShortDate(task.dismissedAt) : ""],
        ["Note", noteName || ""],
      ],
    ];

    let rendered = 0;
    for (const pairs of sections) {
      if (pairs.some((p) => p && p[1])) {
        if (rendered > 0) wrap.appendChild(document.createElement("hr"));
        if (addRow(pairs)) rendered++;
      }
    }
    return wrap;
  }

  function callPlugin(action, payload) {
    if (typeof window.callAmplenotePlugin !== "function") {
      return Promise.reject(new Error("Amplenote embed bridge unavailable."));
    }
    const timeoutMs = action === "refreshTags" || action === "loadNotesForTags" ? 120000 : 30000;
    let timerId = null;
    const timeout = new Promise((_, reject) => {
      timerId = setTimeout(() => reject(new Error("Amplenote embed bridge timed out.")), timeoutMs);
    });
    return Promise.race([
      Promise.resolve(window.callAmplenotePlugin(action, payload || {})),
      timeout,
    ]).finally(() => {
      if (timerId !== null) clearTimeout(timerId);
    });
  }

  function applyTheme(themeId) {
    const valid = THEMES.find((t) => t.id === themeId) || THEMES[0];
    state.prefs.theme = valid.id;
    document.documentElement.setAttribute("data-theme", valid.id);
    els.btnTheme.textContent = valid.icon + " " + valid.name.split(" ")[0];
    savePrefs();
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === state.prefs.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    applyTheme(next.id);
  }

  function applyDensity(density) {
    const safeDensity = ["compact", "cozy", "spacious"].includes(density) ? density : "cozy";
    state.prefs.density = safeDensity;
    document.body.classList.remove("density-compact", "density-cozy", "density-spacious");
    document.body.classList.add("density-" + safeDensity);
    els.selDensity.value = safeDensity;
    savePrefs();
  }

  function applyExpandInfo(val) {
    state.prefs.expandCardInfo = Boolean(val);
    document.body.classList.toggle("expand-info", state.prefs.expandCardInfo);
    els.btnExpand.classList.toggle("active", state.prefs.expandCardInfo);
    savePrefs();
  }

  function isNarrowViewport() {
    return window.innerWidth <= 960;
  }

  function applySidebarVisibility(visible, options) {
    const persist = !options || options.persist !== false;
    const next = Boolean(visible);
    if (persist) {
      state.prefs.sidebarVisible = next;
      savePrefs();
    }
    if (isNarrowViewport()) {
      els.workspace.classList.remove("sidebar-hidden");
      els.tagPane.classList.toggle("drawer-open", next);
      els.drawerScrim.classList.toggle("open", next);
    } else {
      els.tagPane.classList.remove("drawer-open");
      els.drawerScrim.classList.remove("open");
      els.workspace.classList.toggle("sidebar-hidden", !next);
    }
    els.btnSidebar.classList.toggle("active", next);
    if ("inert" in els.tagPane) els.tagPane.inert = !next;
  }

  function syncSidebarForViewport() {
    const narrow = isNarrowViewport();
    if (narrow === lastNarrowViewport) return;
    lastNarrowViewport = narrow;
    applySidebarVisibility(narrow ? false : state.prefs.sidebarVisible, { persist: false });
  }

  function setStatus(msg) {
    els.statusText.textContent = msg;
  }

  function updateFooter() {
    const filteredNotes = getFilteredNotes();
    const totalTasks = filteredNotes.reduce((sum, n) => sum + (n.total || 0), 0);
    els.footerCounts.textContent = filteredNotes.length + " notes · " + totalTasks + " tasks";
    els.lastRefreshedPill.textContent = "Tag cache: " + (state.tagIndex ? formatStdTimestamp(state.tagIndex.refreshedAt) : "Not cached");
  }

  function buildTree(entries) {
    const root = new Map();
    for (const entry of entries || []) {
      const full = String(entry.tag || "").trim();
      if (!full) continue;
      const parts = full.split("/").filter(Boolean);
      let map = root;
      let path = "";
      for (let i = 0; i < parts.length; i++) {
        const seg = parts[i];
        path = path ? path + "/" + seg : seg;
        if (!map.has(seg)) {
          map.set(seg, { name: seg, fullPath: path, count: 0, totalCount: 0, childrenMap: new Map() });
        }
        const node = map.get(seg);
        if (i === parts.length - 1) node.count = Number(entry.count) || 0;
        map = node.childrenMap;
      }
    }
    const finalize = (m) => Array.from(m.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((n) => {
        const children = finalize(n.childrenMap);
        return {
          name: n.name, fullPath: n.fullPath, count: n.count,
          totalCount: n.count + children.reduce((s, c) => s + c.totalCount, 0),
          children,
        };
      });
    return finalize(root);
  }

  function createTagRow(label, count, isActive, onClick, depth, hasChildren, fullPath) {
    const row = document.createElement("div");
    row.className = "tag-row" + (isActive ? " active" : "");
    row.setAttribute("role", "button");
    row.tabIndex = 0;
    row.style.paddingLeft = (7 + depth * 12) + "px";

    let toggle = document.createElement("span");
    toggle.className = "tag-toggle";
    if (hasChildren) {
      const collapsed = state.collapsedPaths.has(fullPath);
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "tag-toggle";
      toggle.setAttribute("aria-label", (collapsed ? "Expand " : "Collapse ") + label);
      toggle.setAttribute("aria-expanded", String(!collapsed));
      toggle.textContent = collapsed ? "▸" : "▾";
      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.collapsedPaths.has(fullPath)) state.collapsedPaths.delete(fullPath);
        else state.collapsedPaths.add(fullPath);
        renderTagTree();
      });
    } else {
      toggle.setAttribute("aria-hidden", "true");
    }
    row.appendChild(toggle);

    const name = document.createElement("span");
    name.className = "tag-name";
    name.textContent = label;
    row.appendChild(name);

    const pill = document.createElement("span");
    pill.className = "pill tabular";
    pill.textContent = String(count);
    row.appendChild(pill);

    row.addEventListener("click", onClick);
    row.addEventListener("keydown", (e) => {
      if (e.target !== row) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick(e);
      }
    });
    return row;
  }

  function renderTagTree() {
    els.tagList.textContent = "";
    const modeBtns = document.querySelectorAll(".mode-btn");
    modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === state.prefs.tagMode));

    const totalNotes = state.tagIndex ? state.tagIndex.totalNotes : 0;
    const untagged = state.tagIndex ? state.tagIndex.untaggedCount : 0;

    els.tagList.appendChild(createTagRow("All Notes", totalNotes, state.selectedScope === "all", () => {
      state.selectedScope = "all";
      state.selectedTags = [];
      renderTagTree();
      loadNotesLive();
    }, 0, false, ""));

    els.tagList.appendChild(createTagRow("Untagged", untagged, state.selectedScope === "untagged", () => {
      state.selectedScope = "untagged";
      state.selectedTags = [];
      renderTagTree();
      loadNotesLive();
    }, 0, false, ""));

    if (!state.tagIndex || !state.tagIndex.tags || state.tagIndex.tags.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.padding = "20px 8px";
      empty.textContent = state.tagIndex ? "No tags found." : "Click Refresh to cache tags.";
      els.tagList.appendChild(empty);
      return;
    }

    const filter = state.tagSearchQuery.trim().toLowerCase();
    const entries = filter
      ? state.tagIndex.tags.filter((t) => typeof t?.tag === "string" && t.tag.toLowerCase().includes(filter))
      : state.tagIndex.tags;
    const tree = buildTree(entries);

    const renderNodes = (nodes, depth) => {
      for (const node of nodes) {
        const isActive = state.selectedScope === "tags" && state.selectedTags.includes(node.fullPath);
        els.tagList.appendChild(createTagRow(
          node.name,
          node.totalCount,
          isActive,
          () => onTagClick(node.fullPath),
          depth,
          node.children.length > 0,
          node.fullPath
        ));
        if (node.children.length > 0 && !state.collapsedPaths.has(node.fullPath)) {
          renderNodes(node.children, depth + 1);
        }
      }
    };
    renderNodes(tree, 0);
  }

  function onTagClick(tagPath) {
    state.selectedScope = "tags";
    if (state.prefs.tagMode === "free") {
      state.selectedTags = [tagPath];
    } else {
      const idx = state.selectedTags.indexOf(tagPath);
      if (idx >= 0) state.selectedTags.splice(idx, 1);
      else state.selectedTags.push(tagPath);
      if (state.selectedTags.length === 0) state.selectedScope = "all";
    }
    if (isNarrowViewport() && state.prefs.tagMode === "free") {
      applySidebarVisibility(false, { persist: false });
    }
    renderTagTree();
    loadNotesLive();
  }

  function getSelectionCacheKey() {
    if (state.selectedScope === "untagged") return "untagged";
    if (state.selectedScope === "all" || state.selectedTags.length === 0) return "all";
    return state.prefs.tagMode + ":" + [...state.selectedTags].sort().join("|");
  }

  function reconcileSelectedNote(notes) {
    if (state.selectedNoteUUID && !notes.some((n) => n.uuid === state.selectedNoteUUID)) {
      state.selectedNoteUUID = "";
      state.selectedNoteTasks = [];
      renderDetailPane();
    }
  }

  async function loadNotesLive(force) {
    const key = getSelectionCacheKey();
    const label = state.selectedScope === "untagged"
      ? "Untagged"
      : state.selectedScope === "tags" && state.selectedTags.length
        ? state.selectedTags.join(state.prefs.tagMode === "and" ? " & " : " | ")
        : "All Notes";
    els.notesPaneTitle.textContent = label;

    if (!force && state.sessionNotesCache.has(key)) {
      const cached = state.sessionNotesCache.get(key);
      ++state.reqSeq;
      state.loadingNotes = false;
      state.notes = Array.isArray(cached && cached.notes) ? cached.notes : [];
      reconcileSelectedNote(state.notes);
      els.notesList.textContent = "";
      renderNotesList();
      setStatus("Loaded " + state.notes.length + " notes with tasks (session cache)");
      updateFooter();
      return;
    }

    const seq = ++state.reqSeq;
    state.loadingNotes = true;
    setStatus("Checking notes & tasks live…");
    els.notesList.textContent = "";
    for (let i = 0; i < 4; i++) {
      const sk = document.createElement("div");
      sk.className = "skeleton-card";
      sk.setAttribute("aria-hidden", "true");
      const l1 = document.createElement("div");
      l1.className = "skeleton-line";
      const l2 = document.createElement("div");
      l2.className = "skeleton-line short";
      sk.appendChild(l1);
      sk.appendChild(l2);
      els.notesList.appendChild(sk);
    }

    try {
      const res = await callPlugin("loadNotesForTags", {
        tags: state.selectedScope === "tags" ? state.selectedTags : [],
        mode: state.prefs.tagMode,
        includeUntagged: state.selectedScope === "untagged",
      });
      if (seq !== state.reqSeq) return;
      const notes = Array.isArray(res && res.notes) ? res.notes : [];
      cacheSessionNotes(key, res || { notes });
      state.notes = notes;
      reconcileSelectedNote(notes);
      setStatus(
        "Live check done · " + notes.length + " notes with tasks" +
        (res && res.failedCount ? " (" + res.failedCount + " failed)" : "")
      );
      renderNotesList();
    } catch (err) {
      if (seq !== state.reqSeq) return;
      state.notes = [];
      state.selectedNoteUUID = "";
      state.selectedNoteTasks = [];
      renderDetailPane();
      els.notesList.textContent = "";
      const errEl = document.createElement("div");
      errEl.className = "empty-state";
      errEl.textContent = "Failed to load notes: " + (err && err.message ? err.message : err);
      els.notesList.appendChild(errEl);
      els.notesCountPill.textContent = "0";
      setStatus("Error loading live notes");
    } finally {
      if (seq === state.reqSeq) {
        state.loadingNotes = false;
        updateFooter();
      }
    }
  }

  function getFilteredNotes() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = state.notes.filter((n) => {
      if (state.prefs.noteStatusFilter === "active" && n.isFinished) return false;
      if (state.prefs.noteStatusFilter === "finished" && !n.isFinished) return false;
      if (!q) return true;
      if (String(n.name || "").toLowerCase().includes(q)) return true;
      if ((n.tags || []).some((t) => t.toLowerCase().includes(q))) return true;
      return (n.tasks || []).some((t) => String(t.content || "").toLowerCase().includes(q));
    });

    const sort = state.prefs.noteSortMode;
    list = [...list].sort((a, b) => {
      if (sort === "progress_desc") return b.progressPct - a.progressPct || a.name.localeCompare(b.name);
      if (sort === "progress_asc") return a.progressPct - b.progressPct || a.name.localeCompare(b.name);
      if (sort === "score_desc") return b.totalScore - a.totalScore || a.name.localeCompare(b.name);
      if (sort === "name_asc") return a.name.localeCompare(b.name);
      return b.pending - a.pending || a.name.localeCompare(b.name);
    });
    return list;
  }

  function renderNotesList() {
    const list = getFilteredNotes();
    els.notesCountPill.textContent = String(list.length);
    els.notesList.textContent = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No notes with tasks match this filter.";
      els.notesList.appendChild(empty);
      return;
    }

    for (const note of list) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "note-card" + (note.uuid === state.selectedNoteUUID ? " active" : "");

      const title = document.createElement("div");
      title.className = "note-title";
      title.textContent = note.name;
      card.appendChild(title);

      const track = document.createElement("div");
      track.className = "prog-track";
      const fill = document.createElement("div");
      fill.className = "prog-fill" + (note.isFinished ? " done" : "");
      fill.style.width = note.progressPct + "%";
      track.appendChild(fill);
      card.appendChild(track);

      const meta = document.createElement("div");
      meta.className = "note-meta tabular";
      const left = document.createElement("span");
      left.textContent = note.pending + " pending · " + note.completed + " done · " + note.dismissed + " dis";
      const right = document.createElement("span");
      right.textContent = note.progressPct + "% · ★" + note.totalScore;
      meta.appendChild(left);
      meta.appendChild(right);
      card.appendChild(meta);

      card.addEventListener("click", () => selectNote(note));
      els.notesList.appendChild(card);
    }
    updateFooter();
  }

  function buildNoteSummaryFromTasks(note, tasks) {
    const list = Array.isArray(tasks) ? tasks : [];
    let pending = 0;
    let completed = 0;
    let dismissed = 0;
    for (const task of list) {
      if (task.status === "completed") completed += 1;
      else if (task.status === "dismissed") dismissed += 1;
      else pending += 1;
    }
    const total = list.length;
    const progressPct = total > 0
      ? Math.min(100, Math.max(0, Math.round(((completed + dismissed) / total) * 100)))
      : 0;
    const totalScore = Math.round(list.reduce((sum, task) => sum + (Number(task.score) || 0), 0) * 100) / 100;
    return {
      uuid: note.uuid,
      name: note.name || "Untitled Note",
      tags: Array.isArray(note.tags) ? note.tags : [],
      total,
      pending,
      completed,
      dismissed,
      progressPct,
      totalScore,
      isFinished: pending === 0,
      tasks: list,
    };
  }

  function syncNoteTasks(noteUUID, tasks) {
    const current = state.notes.find((n) => n.uuid === noteUUID);
    if (!current) return;
    const summary = buildNoteSummaryFromTasks(current, tasks);
    Object.assign(current, summary);
    for (const cached of state.sessionNotesCache.values()) {
      const cachedNotes = cached && Array.isArray(cached.notes) ? cached.notes : [];
      const match = cachedNotes.find((n) => n.uuid === noteUUID);
      if (match) Object.assign(match, summary);
    }
  }

  async function selectNote(note) {
    state.selectedNoteUUID = note.uuid;
    state.selectedNoteTasks = Array.isArray(note.tasks) ? note.tasks : [];
    els.workspace.classList.add("mobile-detail");
    renderNotesList();
    renderDetailPane();

    // Dynamic live check for the selected note
    const seq = ++state.taskReqSeq;
    try {
      const res = await callPlugin("loadNoteTasks", { noteUUID: note.uuid });
      if (seq !== state.taskReqSeq || state.selectedNoteUUID !== note.uuid) return;
      if (res && Array.isArray(res.tasks)) {
        state.selectedNoteTasks = res.tasks;
        syncNoteTasks(note.uuid, res.tasks);
        renderNotesList();
        renderDetailPane();
        updateFooter();
      }
    } catch (e) {
      if (seq !== state.taskReqSeq || state.selectedNoteUUID !== note.uuid) return;
      setStatus("Could not refresh tasks live for this note; showing session snapshot.");
    }
  }

  function renderDetailPane() {
    const prevNoteUUID = state.renderedDetailNoteUUID || "";
    const prevScrollEl = els.detailContent.querySelector(".task-list");
    const sameNote = prevNoteUUID === state.selectedNoteUUID;
    const prevScrollTop = sameNote && prevScrollEl ? prevScrollEl.scrollTop : 0;
    const activeEl = document.activeElement;
    const activeTaskKey = activeEl && activeEl.classList && activeEl.classList.contains("task-info-btn")
      ? (activeEl.dataset.taskKey || "")
      : "";
    const note = state.notes.find((n) => n.uuid === state.selectedNoteUUID);
    els.detailContent.textContent = "";

    if (!note) {
      state.renderedDetailNoteUUID = "";
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.margin = "auto";
      const strong = document.createElement("strong");
      strong.textContent = "Select a note to inspect its tasks";
      const span = document.createElement("span");
      span.textContent = "Tags load fast from local cache. Notes and tasks are queried live for the current session.";
      empty.appendChild(strong);
      empty.appendChild(span);
      els.detailContent.appendChild(empty);
      return;
    }

    const head = document.createElement("div");
    head.className = "detail-head";

    const titleRow = document.createElement("div");
    titleRow.className = "detail-title-row";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "btn back-btn";
    backBtn.textContent = "← Notes";
    backBtn.addEventListener("click", () => els.workspace.classList.remove("mobile-detail"));
    titleRow.appendChild(backBtn);

    const h2 = document.createElement("h2");
    h2.className = "detail-title";
    h2.textContent = note.name;
    titleRow.appendChild(h2);

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn-primary";
    openBtn.textContent = "Open Note ↗";
    openBtn.addEventListener("click", () => callPlugin("openNote", { noteUUID: note.uuid }).catch(() => {}));
    titleRow.appendChild(openBtn);
    head.appendChild(titleRow);

    if (note.tags && note.tags.length) {
      const tagWrap = document.createElement("div");
      tagWrap.className = "detail-tags";
      for (const t of note.tags) {
        const chip = document.createElement("span");
        chip.className = "pill";
        chip.textContent = "#" + t;
        tagWrap.appendChild(chip);
      }
      head.appendChild(tagWrap);
    }

    const tasks = state.selectedNoteTasks;
    const pendingCount = tasks.filter((t) => t.status === "pending").length;
    const completedCount = tasks.filter((t) => t.status === "completed").length;
    const dismissedCount = tasks.filter((t) => t.status === "dismissed").length;
    const pct = tasks.length
      ? Math.min(100, Math.max(0, Math.round(((completedCount + dismissedCount) / tasks.length) * 100)))
      : 0;
    const totalScore = Math.round(tasks.reduce((s, t) => s + (Number(t.score) || 0), 0) * 100) / 100;

    const statsStrip = document.createElement("div");
    statsStrip.className = "stats-strip tabular";
    [
      ["Progress", pct + "%"],
      ["Pending", String(pendingCount)],
      ["Done", String(completedCount)],
      ["Dismissed", String(dismissedCount)],
      ["Score", "★ " + totalScore],
    ].forEach(([lbl, val]) => {
      const chip = document.createElement("span");
      chip.className = "stat-chip";
      const k = document.createElement("span");
      k.textContent = lbl;
      const v = document.createElement("strong");
      v.textContent = val;
      chip.appendChild(k);
      chip.appendChild(v);
      statsStrip.appendChild(chip);
    });
    head.appendChild(statsStrip);

    const track = document.createElement("div");
    track.className = "prog-track";
    const fill = document.createElement("div");
    fill.className = "prog-fill" + (pendingCount === 0 && tasks.length > 0 ? " done" : "");
    fill.style.width = pct + "%";
    track.appendChild(fill);
    head.appendChild(track);

    const tabBar = document.createElement("div");
    tabBar.className = "tab-bar";
    const tabs = [
      { id: "pending", label: "Pending (" + pendingCount + ")" },
      { id: "completed", label: "Completed (" + completedCount + ")" },
      { id: "dismissed", label: "Dismissed (" + dismissedCount + ")" },
      { id: "all", label: "All (" + tasks.length + ")" },
    ];
    for (const tab of tabs) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn" + (state.taskTab === tab.id ? " active" : "");
      b.textContent = tab.label;
      b.addEventListener("click", () => {
        state.taskTab = tab.id;
        renderDetailPane();
      });
      tabBar.appendChild(b);
    }

    const sp = document.createElement("div");
    sp.className = "spacer";
    tabBar.appendChild(sp);

    const sortSel = document.createElement("select");
    sortSel.className = "select-sm";
    sortSel.setAttribute("aria-label", "Sort tasks");
    [
      ["none", "Default order"],
      ["score", "Sort: Score"],
      ["startDate", "Sort: Start Date"],
      ["important", "Sort: Important"],
      ["urgent", "Sort: Urgent"],
    ].forEach(([val, lbl]) => {
      const opt = document.createElement("option");
      opt.value = val; opt.textContent = lbl;
      if (state.prefs.taskSortMode === val) opt.selected = true;
      sortSel.appendChild(opt);
    });
    sortSel.addEventListener("change", () => {
      state.prefs.taskSortMode = sortSel.value;
      savePrefs();
      renderDetailPane();
    });
    tabBar.appendChild(sortSel);

    const dateSel = document.createElement("select");
    dateSel.className = "select-sm";
    dateSel.setAttribute("aria-label", "Date format");
    ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"].forEach((fmt) => {
      const opt = document.createElement("option");
      opt.value = fmt; opt.textContent = fmt;
      if (state.prefs.dateFormat === fmt) opt.selected = true;
      dateSel.appendChild(opt);
    });
    dateSel.addEventListener("change", () => {
      state.prefs.dateFormat = dateSel.value;
      savePrefs();
      renderDetailPane();
    });
    tabBar.appendChild(dateSel);

    head.appendChild(tabBar);
    els.detailContent.appendChild(head);

    const scroll = document.createElement("div");
    scroll.className = "pane-scroll task-list";

    const q = state.searchQuery.trim().toLowerCase();
    let visible = tasks.filter((t) => {
      if (state.taskTab !== "all" && t.status !== state.taskTab) return false;
      if (q && !String(t.content || "").toLowerCase().includes(q)) return false;
      return true;
    });

    const sortMode = state.prefs.taskSortMode;
    if (sortMode !== "none") {
      visible = [...visible].sort((a, b) => {
        if (sortMode === "score") return (b.score || 0) - (a.score || 0);
        if (sortMode === "startDate") {
          if (a.startAt && b.startAt) return a.startAt - b.startAt;
          return a.startAt ? -1 : b.startAt ? 1 : 0;
        }
        if (sortMode === "important") return Number(b.important) - Number(a.important) || (b.score || 0) - (a.score || 0);
        if (sortMode === "urgent") return Number(b.urgent) - Number(a.urgent) || (b.score || 0) - (a.score || 0);
        return 0;
      });
    }

    if (visible.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No tasks in this view.";
      scroll.appendChild(empty);
    } else {
      for (let viewIndex = 0; viewIndex < visible.length; viewIndex += 1) {
        const task = visible[viewIndex];
        const card = document.createElement("div");
        card.className = "task-card status-" + task.status;

        const topRow = document.createElement("div");
        topRow.className = "task-top-row";

        const content = document.createElement("div");
        content.className = "task-content";
        topRow.appendChild(content);

        const taskKey = task.uuid || (note.uuid + ":" + viewIndex + ":" + (task.content || "").slice(0, 24));
        const hasOverride = state.openInfoCards.has(taskKey);
        const isOpen = hasOverride ? state.openInfoCards.get(taskKey) : state.prefs.expandCardInfo;

        const infoBtn = document.createElement("button");
        infoBtn.type = "button";
        infoBtn.className = "task-info-btn" + (isOpen ? " active" : "");
        infoBtn.title = isOpen ? "Hide task details" : "Show task details";
        infoBtn.setAttribute("aria-label", infoBtn.title);
        infoBtn.dataset.taskKey = taskKey;
        infoBtn.textContent = "ℹ";
        topRow.appendChild(infoBtn);

        card.appendChild(topRow);
        renderRichTaskContent(card, content, task.content);

        const badges = document.createElement("div");
        badges.className = "badges tabular";

        if (task.eisenhower && task.eisenhower !== "none") {
          const b = document.createElement("span");
          b.className = "badge " + task.eisenhower;
          b.textContent = task.eisenhowerLabel;
          badges.appendChild(b);
        }
        if (task.score) {
          const b = document.createElement("span");
          b.className = "badge score";
          b.textContent = "Score " + Number(task.score).toFixed(2).replace(/\\.00$/, "");
          badges.appendChild(b);
        }
        if (task.startAt) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "Start: " + formatShortDate(task.startAt);
          badges.appendChild(b);
        }
        if (task.endAt) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "Due: " + formatShortDate(task.endAt);
          badges.appendChild(b);
        }
        if (task.repeat) {
          const b = document.createElement("span");
          b.className = "badge";
          b.textContent = "↻ Repeat";
          badges.appendChild(b);
        }
        if (badges.children.length > 0) card.appendChild(badges);

        const extra = document.createElement("div");
        extra.className = "task-extra tabular";
        if (hasOverride) {
          extra.classList.add(isOpen ? "open" : "force-closed");
        }
        extra.appendChild(buildTaskDetailsSection(task, note.name));
        card.appendChild(extra);

        infoBtn.addEventListener("click", () => {
          const current = state.openInfoCards.has(taskKey)
            ? state.openInfoCards.get(taskKey)
            : state.prefs.expandCardInfo;
          state.openInfoCards.set(taskKey, !current);
          renderDetailPane();
        });

        scroll.appendChild(card);
      }
    }

    els.detailContent.appendChild(scroll);
    state.renderedDetailNoteUUID = state.selectedNoteUUID;
    if (sameNote) scroll.scrollTop = prevScrollTop;
    if (activeTaskKey) {
      const buttons = els.detailContent.querySelectorAll(".task-info-btn");
      for (const button of buttons) {
        if (button.dataset.taskKey === activeTaskKey) {
          button.focus();
          break;
        }
      }
    }
  }

  async function refreshTags(autoTriggered) {
    if (state.refreshing) return;
    state.refreshing = true;
    const seq = ++state.refreshSeq;
    rememberFocus();
    els.statusModalTitle.textContent = autoTriggered ? "Building Initial Tag Cache…" : "Refreshing Tag Index…";
    els.statusModalBody.textContent = "Scanning note tags only (not task text). Speed depends on your system and total number of notes in Amplenote.";
    els.statusModal.classList.add("open");
    els.btnStatusClose.focus();

    try {
      const idx = sanitizeTagIndex(await callPlugin("refreshTags"));
      if (seq !== state.refreshSeq) return;
      if (!idx) throw new Error("Invalid tag index response.");
      state.tagIndex = idx;
      saveTagCache(idx);
      state.sessionNotesCache.clear();
      renderTagTree();
      els.statusModalTitle.textContent = "Tag Index Updated";
      els.statusModalBody.textContent =
        "Cached " + idx.tags.length + " tags across " + idx.totalNotes + " notes at " +
        formatStdTimestamp(idx.refreshedAt) + ". Session note/task cache cleared.";
      await loadNotesLive(true);
    } catch (err) {
      if (seq !== state.refreshSeq) return;
      els.statusModalTitle.textContent = "Refresh Failed";
      els.statusModalBody.textContent = "Could not refresh tags: " + (err && err.message ? err.message : err);
    } finally {
      if (seq === state.refreshSeq) state.refreshing = false;
      updateFooter();
    }
  }

  function openSearch() {
    els.searchRow.classList.add("open");
    els.searchInput.focus();
  }

  function getOpenModal() {
    if (els.lightboxModal.classList.contains("open")) return els.lightboxModal;
    if (els.infoModal.classList.contains("open")) return els.infoModal;
    if (els.statusModal.classList.contains("open")) return els.statusModal;
    return null;
  }

  function rememberFocus() {
    if (!getOpenModal()) lastFocusedBeforeModal = document.activeElement;
  }

  function restoreFocus() {
    const target = lastFocusedBeforeModal;
    lastFocusedBeforeModal = null;
    if (target && typeof target.focus === "function") {
      try { target.focus(); } catch (e) {}
    }
  }

  function closeInfoModal() {
    els.infoModal.classList.remove("open");
    restoreFocus();
  }

  function closeStatusModal() {
    els.statusModal.classList.remove("open");
    restoreFocus();
  }

  function openInfo() {
    rememberFocus();
    els.infoMeta.textContent =
      "Tag cache: " + (state.tagIndex ? formatStdTimestamp(state.tagIndex.refreshedAt) : "Empty") +
      " · Session entries cached: " + state.sessionNotesCache.size;
    els.infoModal.classList.add("open");
    els.btnInfoClose.focus();
  }

  // Bind events
  els.btnSidebar.addEventListener("click", () => {
    if (isNarrowViewport()) {
      applySidebarVisibility(!els.tagPane.classList.contains("drawer-open"), { persist: false });
    } else {
      applySidebarVisibility(!state.prefs.sidebarVisible);
    }
  });
  els.drawerScrim.addEventListener("click", () => applySidebarVisibility(false, { persist: false }));
  els.btnRefresh.addEventListener("click", () => refreshTags(false));
  els.btnTheme.addEventListener("click", cycleTheme);
  els.btnExpand.addEventListener("click", () => applyExpandInfo(!state.prefs.expandCardInfo));
  els.btnInfo.addEventListener("click", openInfo);
  els.btnInfoX.addEventListener("click", closeInfoModal);
  els.btnInfoClose.addEventListener("click", closeInfoModal);
  els.infoModal.addEventListener("click", (e) => {
    if (e.target === els.infoModal) closeInfoModal();
  });
  els.btnLightboxClose.addEventListener("click", closeLightbox);
  els.lightboxModal.addEventListener("click", (e) => {
    if (e.target === els.lightboxModal) closeLightbox();
  });
  els.btnStatusClose.addEventListener("click", closeStatusModal);
  els.statusModal.addEventListener("click", (e) => {
    if (e.target === els.statusModal) closeStatusModal();
  });
  window.addEventListener("resize", syncSidebarForViewport);
  els.btnSearch.addEventListener("click", openSearch);
  els.btnSearchClose.addEventListener("click", () => {
    state.searchQuery = "";
    els.searchInput.value = "";
    els.searchRow.classList.remove("open");
    renderNotesList();
    renderDetailPane();
  });
  els.searchInput.addEventListener("input", () => {
    state.searchQuery = els.searchInput.value;
    renderNotesList();
    renderDetailPane();
  });
  els.tagSearch.addEventListener("input", () => {
    state.tagSearchQuery = els.tagSearch.value;
    renderTagTree();
  });
  els.selDensity.addEventListener("change", () => applyDensity(els.selDensity.value));
  els.selNoteStatus.addEventListener("change", () => {
    state.prefs.noteStatusFilter = els.selNoteStatus.value;
    savePrefs();
    renderNotesList();
  });
  els.selNoteSort.addEventListener("change", () => {
    state.prefs.noteSortMode = els.selNoteSort.value;
    savePrefs();
    renderNotesList();
  });
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.prefs.tagMode = btn.dataset.mode;
      if (state.prefs.tagMode === "free" && state.selectedTags.length > 1) {
        state.selectedTags = [state.selectedTags[0]];
      }
      savePrefs();
      renderTagTree();
      loadNotesLive();
    });
  });
  els.btnClearCache.addEventListener("click", () => {
    safeStorageRemove(CACHE_KEYS.TAG_INDEX);
    ++state.reqSeq;
    ++state.refreshSeq;
    state.refreshing = false;
    state.loadingNotes = false;
    state.tagIndex = null;
    state.sessionNotesCache.clear();
    state.notes = [];
    state.selectedNoteUUID = "";
    state.selectedNoteTasks = [];
    renderTagTree();
    renderNotesList();
    renderDetailPane();
    updateFooter();
    setStatus("Tag cache cleared. Click Refresh to rescan.");
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (e.key === "Escape") {
      if (els.lightboxModal.classList.contains("open")) {
        closeLightbox();
      } else if (els.infoModal.classList.contains("open")) {
        closeInfoModal();
      } else if (els.statusModal.classList.contains("open")) {
        closeStatusModal();
      } else if (els.searchRow.classList.contains("open")) {
        if (els.searchInput.value) {
          els.searchInput.value = "";
          state.searchQuery = "";
          renderNotesList();
          renderDetailPane();
        } else {
          els.searchRow.classList.remove("open");
        }
      }
      return;
    }

    if (e.key === "Tab") {
      const modal = getOpenModal();
      if (!modal) return;
      const focusables = Array.from(modal.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !modal.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !modal.contains(active)) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    if (getOpenModal()) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openSearch();
      return;
    }
    if (inInput) return;
    if (e.key === "/") {
      e.preventDefault();
      openSearch();
    } else if (e.key.toLowerCase() === "t") {
      cycleTheme();
    } else if (e.key === "?" || e.key.toLowerCase() === "h") {
      openInfo();
    }
  });

  // Boot
  applyTheme(state.prefs.theme);
  applyDensity(state.prefs.density);
  applyExpandInfo(state.prefs.expandCardInfo);
  els.selNoteStatus.value = state.prefs.noteStatusFilter;
  els.selNoteSort.value = state.prefs.noteSortMode;
  lastNarrowViewport = isNarrowViewport();
  applySidebarVisibility(lastNarrowViewport ? false : state.prefs.sidebarVisible, { persist: false });
  if (freshTagIndex) saveTagCache(freshTagIndex);

  renderTagTree();
  updateFooter();

  if (!state.tagIndex) {
    refreshTags(true);
  } else {
    loadNotesLive();
  }
})();
</script>
</body>
</html>`;
}
