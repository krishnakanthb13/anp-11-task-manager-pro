import plugin from "../task-manager-pro.js";

describe("task-manager-pro entry point", () => {
    it("exports expected noteOption handler", () => {
        expect(typeof plugin.noteOption["Note!"]).toBe("function");
    });

    it("exports all expected appOption handlers", () => {
        const expectedOptions = [
            "Download Extract Report! (Recommended)",
            "Filtered Report - Summary! (Recommended)",
            "Report Active Tasks!",
            "Report Finished Tasks!",
            "Trend Over Dates!",
            "Eisenhower Matrix!",
        ];
        for (const name of expectedOptions) {
            expect(typeof plugin.appOption[name]).toBe("function");
        }
    });
});
