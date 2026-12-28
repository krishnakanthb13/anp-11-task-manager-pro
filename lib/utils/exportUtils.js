import { DEFAULT_EXPORT_FILENAME } from "../constants/reportConfig.js";
import { getReportTimestamp } from "./dateUtils.js";

/**
 * Neutralize spreadsheet formula injection by prefixing risky leading
 * characters (`=`, `+`, `-`, `@`, tab, CR) with a single quote.
 * Numeric/boolean values are emitted verbatim so negative numbers stay numeric.
 *
 * @param {unknown} value - Cell value.
 * @returns {string} Safe string value for CSV export.
 */
function neutralizeCsvFormula(value) {
    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }
    const str = String(value ?? "");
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
        .replace(/\r?\n|\r/g, " ")
        .replace(/\|/g, "\\|");
}

/**
 * Convert an array of flat objects into a properly escaped CSV string.
 *
 * @param {Array<Record<string, unknown>>} data - Export rows.
 * @param {{ bom?: boolean }} [options] - Optional CSV options.
 * @returns {string} CSV text.
 */
export function toCSV(data, options = {}) {
    if (!Array.isArray(data) || data.length === 0) return "";

    const headers = Object.keys(data[0] || {});
    const formatCell = (value) => {
        if (value === null || value === undefined) return "";
        return neutralizeCsvFormula(value);
    };

    const headerLine = headers
        .map((field) => `"${neutralizeCsvFormula(field).replace(/"/g, '""')}"`)
        .join(",");
    const rows = data.map((obj) =>
        headers
            .map((header) => `"${formatCell(obj?.[header]).replace(/"/g, '""')}"`)
            .join(",")
    );

    const prefix = options?.bom ? "\uFEFF" : "";
    return `${prefix}${[headerLine, ...rows].join("\n")}`;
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
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    link.rel = "noopener";

    const parent = (typeof document !== "undefined" && (document.body || document.documentElement)) || null;
    if (parent && typeof parent.appendChild === "function") {
        parent.appendChild(link);
    }
    link.click();
    if (link.parentNode && typeof link.parentNode.removeChild === "function") {
        link.parentNode.removeChild(link);
    }

    if (typeof setTimeout === "function") {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
    } else {
        URL.revokeObjectURL(objectUrl);
    }
}

/**
 * Serialize task results into the requested format and trigger a file download.
 *
 * @param {Array<Record<string, unknown>>} results - Export rows.
 * @param {string} dwFormat - One of "download_md", "download_csv", "download_txt", "download_json".
 * @returns {boolean} True when a download was triggered.
 */
export function downloadResults(results, dwFormat) {
    if (!Array.isArray(results) || results.length === 0) {
        console.warn("No tasks available to export.");
        return false;
    }

    let content = "";
    const { YYMMDD, HHMMSS } = getReportTimestamp();
    let filename = `${DEFAULT_EXPORT_FILENAME}_${YYMMDD}_${HHMMSS}`;
    let contentType = "text/plain";

    switch (dwFormat) {
        case "download_md": {
            const keys = Object.keys(results[0] || {});
            const rows = results
                .map((task) => `| ${keys.map((key) => escapeMarkdownCell(task?.[key])).join(" | ")} |`)
                .join("\n");
            const headers = `| ${keys.map(escapeMarkdownCell).join(" | ")} |`;
            const divider = `| ${keys.map(() => "---").join(" | ")} |`;
            content = `${headers}\n${divider}\n${rows}`;
            filename += ".md";
            contentType = "text/markdown";
            break;
        }
        case "download_csv":
            content = toCSV(results, { bom: true });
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
            return false;
    }

    downloadFile(filename, content, contentType);
    return true;
}
