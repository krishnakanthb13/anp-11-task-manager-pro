import { alertUser, openTaskViewerEmbed, setPluginStatus } from "../amplenoteApi.js";

/**
 * Open the interactive full-screen Task Explorer embed viewer.
 *
 * @param {object} app - Amplenote plugin API object.
 * @returns {Promise<void>}
 */
export async function handleOpenTaskViewer(app) {
    setPluginStatus(
        app,
        "Opening Task Explorer… Tag tree loads from cache; notes & tasks load live on tag selection."
    );
    try {
        await openTaskViewerEmbed(app);
    } catch (err) {
        console.error("Failed to open Task Explorer viewer:", err);
        await alertUser(app, `Failed to open Task Explorer: ${err?.message || err}`);
    } finally {
        setPluginStatus(app, "");
    }
}
