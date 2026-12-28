import {
    buildTagIndex,
    fetchNotesWithTasksForTags,
    fetchTasksForNote,
    navigateToNote,
    setEmbedHTML,
    setPluginStatus,
} from "../amplenoteApi.js";
import { buildTaskViewerHtml } from "../htmlBuilder.js";

/**
 * Render handler for `renderEmbed`.
 * Serves the lightweight zero-CDN shell immediately; the client loads cached tags
 * from browser localStorage first and calls `onEmbedCall` for live notes/tasks.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {object} [args={}] - Optional embed launch arguments.
 * @returns {Promise<string>} Standalone HTML string for the embed viewer.
 */
export async function handleRenderTaskViewerEmbed(app, args = {}) {
    let initialTagIndex = null;

    if (args?.refresh) {
        setEmbedHTML(
            app,
            '<div style="padding:16px;font-family:sans-serif;">Refreshing Task Explorer tag index…</div>'
        );
        setPluginStatus(app, "Refreshing Task Explorer tag index…");
        try {
            initialTagIndex = await buildTagIndex(app);
        } catch (err) {
            console.error("Failed to refresh tag index during renderEmbed:", err);
        } finally {
            setPluginStatus(app, "");
        }
    }

    return buildTaskViewerHtml({
        title: "Task Manager Pro — Explorer",
        initialTagIndex,
    });
}

/**
 * RPC bridge handler for `onEmbedCall` invoked by the Task Explorer UI.
 *
 * Supported actions:
 * - `refreshTags`: rescans vault tag names and counts (metadata only).
 * - `loadNotesForTags`: live-queries notes matching tag selection and returns notes with tasks.
 * - `loadNoteTasks`: live-fetches normalized tasks for a single note UUID.
 * - `openNote`: navigates Amplenote to the requested note UUID.
 *
 * @param {object} app - Amplenote plugin API object.
 * @param {string} action - RPC action identifier.
 * @param {object} [payload={}] - Action payload.
 * @returns {Promise<*>} RPC response payload.
 */
export async function handleTaskViewerEmbedCall(app, action, payload = {}) {
    switch (action) {
        case "refreshTags": {
            setPluginStatus(app, "Refreshing tag index…");
            try {
                return await buildTagIndex(app);
            } finally {
                setPluginStatus(app, "");
            }
        }
        case "loadNotesForTags": {
            const tags = Array.isArray(payload?.tags) ? payload.tags : [];
            const mode = typeof payload?.mode === "string" ? payload.mode : "free";
            const includeUntagged = Boolean(payload?.includeUntagged);
            return await fetchNotesWithTasksForTags(app, { tags, mode, includeUntagged });
        }
        case "loadNoteTasks": {
            const noteUUID = typeof payload?.noteUUID === "string" ? payload.noteUUID : "";
            const tasks = await fetchTasksForNote(app, noteUUID);
            return { noteUUID, tasks };
        }
        case "openNote": {
            const noteUUID = typeof payload?.noteUUID === "string" ? payload.noteUUID : "";
            if (!noteUUID) {
                return { ok: false };
            }
            const navigated = await navigateToNote(app, noteUUID);
            return { ok: navigated };
        }
        default:
            throw new Error(`Unknown Task Explorer action: ${action}`);
    }
}
