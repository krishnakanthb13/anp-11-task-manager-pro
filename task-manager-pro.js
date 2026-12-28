import {
    handleNoteProgress,
    handleDownloadExtractReport,
    handleFilteredReportSummary,
    handleReportActiveTasks,
    handleReportFinishedTasks,
    handleTrendOverDates,
    handleEisenhowerMatrix,
} from "./lib/features/index.js";

const plugin = {
    noteOption: {
        "Note!": handleNoteProgress,
    },
    appOption: {
        "Download Extract Report! (Recommended)": handleDownloadExtractReport,
        "Filtered Report - Summary! (Recommended)": handleFilteredReportSummary,
        "Report Active Tasks!": handleReportActiveTasks,
        "Report Finished Tasks!": handleReportFinishedTasks,
        "Trend Over Dates!": handleTrendOverDates,
        "Eisenhower Matrix!": handleEisenhowerMatrix,
    },
};

export default plugin;
