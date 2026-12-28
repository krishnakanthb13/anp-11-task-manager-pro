// Browser localStorage keys for the Interactive Task Explorer
export const VIEWER_CACHE_KEYS = {
    TAG_INDEX: "ANP_TaskMgr_TagCache_v1",
    PREFS: "ANP_TaskMgr_Prefs_v1",
};

// Cooperative batching size for live note-task scanning
export const VIEWER_SCAN_BATCH_SIZE = 10;

// 8 curated themes (4 light + 4 dark), matching anp-08-gallery
export const VIEWER_THEMES = [
    { id: "light", name: "Clean Daylight", icon: "☀️", type: "light" },
    { id: "sepia", name: "Sepia Parchment", icon: "📜", type: "light" },
    { id: "matcha", name: "Matcha Latte", icon: "🍵", type: "light" },
    { id: "nord-light", name: "Nord Frost", icon: "🧊", type: "light" },
    { id: "midnight", name: "Midnight Slate", icon: "🌌", type: "dark" },
    { id: "nord", name: "Nord Arctic", icon: "❄️", type: "dark" },
    { id: "dracula", name: "Dracula Neo", icon: "🧛", type: "dark" },
    { id: "emerald", name: "Emerald Forest", icon: "🌲", type: "dark" },
];

// Default persisted viewer preferences
export const DEFAULT_VIEWER_PREFS = {
    theme: "light",
    density: "cozy",
    tagMode: "free",
    noteStatusFilter: "all",
    noteSortMode: "pending_desc",
    taskSortMode: "none",
    dateFormat: "YYYY-MM-DD",
    expandCardInfo: false,
    sidebarVisible: true,
};
