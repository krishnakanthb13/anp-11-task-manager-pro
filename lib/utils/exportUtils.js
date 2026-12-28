import { DEFAULT_EXPORT_FILENAME } from "../constants/reportConfig.js";

/**
 * Neutralize spreadsheet formula injection by prefixing risky leading
 * characters (`=`, `+`, `-`, `@`, tab, CR) with a single quote.
 *
 * @param {unknown} value - Cell value.
 * @returns {string} Safe string value for CSV export.
 */
function neutralizeCsvFormula(value) {
    const str = String(value);
    return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

/**
 * Escape Markdown table cell delimiters and collapse newlines.
 *
 * @param {unknown} value - Cell value.
 * @returns {string} Safe Markdown table cell text.
 */
export function escapeMarkdownCell(value) {
    return String(value ?? "")
        .replace(/\r?\n/g, " ")
        .replace(/\|/g, "\\|");
}

/**
 * Convert an array of flat objects into a properly escaped CSV string.
 *
 * @param {Array<Record<string, unknown>>} data - Export rows.
 * @returns {string} CSV text.
 */
export function toCSV(data) {
    if (!Array.isArray(data) || data.length === 0) return "";

    const headers = Object.keys(data[0])
        .map((field) => `"${neutralizeCsvFormula(field).replace(/"/g, '""')}"`)
        .join(",");
    const rows = data.map((obj) =>
        Object.values(obj)
            .map((value) => `"${neutralizeCsvFormula(value).replace(/"/g, '""')}"`)
            .join(",")
    );

    return [headers, ...rows].join("\n");
}

/**
 * Trigger a browser file download for the given string content.
 *
 * @param {string} filename - Output filename.
 * @param {string} content - File body content.
 * @param {string} contentType - MIME type for the Blob.
 */
export function downloadFile(filename, content, contentType) {
    const blob = new Blob([content], { type: contentType });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

/**
 * Serialize task results into the requested format and trigger a file download.
 *
 * @param {Array<Record<string, unknown>>} results - Export rows.
 * @param {string} dwFormat - One of "download_md", "download_csv", "download_txt", "download_json".
 */
export function downloadResults(results, dwFormat) {
    if (!Array.isArray(results) || results.length === 0) {
        console.warn("No tasks available to export.");
        return;
    }

    let content = "";
    let filename = DEFAULT_EXPORT_FILENAME;
    let contentType = "text/plain";

    switch (dwFormat) {
        case "download_md": {
            const keys = Object.keys(results[0]);
            const rows = results
                .map((task) => `| ${Object.values(task).map(escapeMarkdownCell).join(" | ")} |`)
                .join("\n");
            const headers = `| ${keys.map(escapeMarkdownCell).join(" | ")} |`;
            const divider = `| ${keys.map(() => "---").join(" | ")} |`;
            content = `${headers}\n${divider}\n${rows}`;
            filename += ".md";
            contentType = "text/markdown";
            break;
        }
        case "download_csv":
            content = toCSV(results);
            filename += ".csv";
            contentType = "text/csv";
            break;
        case "download_txt":
            content = results
                .map((task) => JSON.stringify(task, null, 2))
                .join("\n\n");
            filename += ".txt";
            break;
        case "download_json":
            content = JSON.stringify(results, null, 2);
            filename += ".json";
            contentType = "application/json";
            break;
        default:
            console.error("Unknown format selected:", dwFormat);
            return;
    }

    downloadFile(filename, content, contentType);
}
