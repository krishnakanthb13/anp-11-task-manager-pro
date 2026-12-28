import { EMOJI_SETS } from "../constants/emojiSets.js";

/**
 * Build a 10-slot emoji progress bar string for a completion percentage.
 * Falls back to the "default" emoji set if selectedSet is unknown, and clamps
 * taskCompletedPercent to [0, 100].
 *
 * @param {number} taskCompletedPercent - Completion percentage (0-100).
 * @param {string} [selectedSet="default"] - Key in EMOJI_SETS.
 * @returns {string} Formatted progress bar string.
 */
export function getTaskProgressBar(taskCompletedPercent, selectedSet = "default") {
    const hasSelectedSet = typeof selectedSet === "string"
        && Object.prototype.hasOwnProperty.call(EMOJI_SETS, selectedSet);
    const selected = hasSelectedSet ? EMOJI_SETS[selectedSet] : EMOJI_SETS.default;
    const [emptySymbol, filledSymbol] = Array.isArray(selected) && selected.length >= 2
        ? selected
        : EMOJI_SETS.default;
    const safePercent = Number.isFinite(taskCompletedPercent)
        ? Math.min(100, Math.max(0, taskCompletedPercent))
        : 0;
    const filledCount = Math.floor(safePercent / 10);
    const emptyCount = 10 - filledCount;

    let taskProgress = `[${filledSymbol.repeat(filledCount)}${emptySymbol.repeat(emptyCount)}] ${safePercent}%`;

    if (safePercent === 100) {
        taskProgress += " ‼";
    }

    return taskProgress;
}
