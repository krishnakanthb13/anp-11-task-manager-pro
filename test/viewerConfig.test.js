import {
    VIEWER_CACHE_KEYS,
    VIEWER_SCAN_BATCH_SIZE,
    VIEWER_THEMES,
    DEFAULT_VIEWER_PREFS,
} from "../lib/constants/viewerConfig.js";

describe("viewerConfig", () => {
    it("defines distinct localStorage cache keys for tag index and prefs", () => {
        expect(VIEWER_CACHE_KEYS.TAG_INDEX).toBe("ANP_TaskMgr_TagCache_v1");
        expect(VIEWER_CACHE_KEYS.PREFS).toBe("ANP_TaskMgr_Prefs_v1");
        expect(VIEWER_CACHE_KEYS.TAG_INDEX).not.toBe(VIEWER_CACHE_KEYS.PREFS);
    });

    it("defines 8 unique themes split evenly into 4 light and 4 dark", () => {
        expect(VIEWER_THEMES).toHaveLength(8);
        const ids = VIEWER_THEMES.map((t) => t.id);
        expect(new Set(ids).size).toBe(8);
        expect(VIEWER_THEMES.filter((t) => t.type === "light")).toHaveLength(4);
        expect(VIEWER_THEMES.filter((t) => t.type === "dark")).toHaveLength(4);
    });

    it("uses a positive scan batch size and valid default preferences", () => {
        expect(VIEWER_SCAN_BATCH_SIZE).toBeGreaterThan(0);
        expect(DEFAULT_VIEWER_PREFS.theme).toBe("light");
        expect(DEFAULT_VIEWER_PREFS.density).toBe("cozy");
        expect(DEFAULT_VIEWER_PREFS.tagMode).toBe("free");
        expect(DEFAULT_VIEWER_PREFS.expandCardInfo).toBe(false);
    });
});
