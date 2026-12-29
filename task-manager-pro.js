/**
 * Task Manager Pro — Amplenote Plugin
 *
 * Tracks per-note task progress (`noteOption`), opens an interactive 3-pane
 * Task Explorer embed (`appOption` + `renderEmbed` / `onEmbedCall`), generates
 * portfolio-level task reports (Active, Finished, Trend Over Dates, Eisenhower
 * Matrix, Filtered Summary), and exports filtered task datasets (Markdown, CSV,
 * TXT, JSON).
 *
 * Bundled to `build/task-manager-pro.compiled.js` via `node esbuild.js 11`.
 */

import {
    handleNoteProgress,
    handleDownloadExtractReport,
    handleFilteredReportSummary,
    handleReportActiveTasks,
    handleReportFinishedTasks,
    handleTrendOverDates,
    handleEisenhowerMatrix,
    handleOpenTaskViewer,
    handleRenderTaskViewerEmbed,
    handleTaskViewerEmbedCall,
} from "./lib/features/index.js";

const plugin = {
    noteOption: {
        "Note!": handleNoteProgress,
    },
    appOption: {
        "Viewer! (Full Screen)": handleOpenTaskViewer,
        "Download Extract Report! (Recommended)": handleDownloadExtractReport,
        "Filtered Report - Summary! (Recommended)": handleFilteredReportSummary,
        "Report Active Tasks!": handleReportActiveTasks,
        "Report Finished Tasks!": handleReportFinishedTasks,
        "Trend Over Dates!": handleTrendOverDates,
        "Eisenhower Matrix!": handleEisenhowerMatrix,
    },
    renderEmbed: handleRenderTaskViewerEmbed,
    onEmbedCall: handleTaskViewerEmbedCall,
};

export default plugin;
