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
