import { getTaskProgressBar } from "../lib/utils/progressBar.js";

describe("progressBar — Happy Path", () => {
    it("renders 0%, 50%, and 100% progress bars with default emoji set", () => {
        expect(getTaskProgressBar(0)).toBe("[⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛] 0%");
        expect(getTaskProgressBar(50)).toBe("[🟩🟩🟩🟩🟩⬛⬛⬛⬛⬛] 50%");
        expect(getTaskProgressBar(100)).toBe("[🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩] 100% ‼");
    });

    it("uses a custom emoji set when valid", () => {
        expect(getTaskProgressBar(30, "stars")).toBe("[★★★☆☆☆☆☆☆☆] 30%");
    });
});

describe("progressBar — Edge Cases & Regression", () => {
    it("falls back to default emoji set when selectedSet is unknown or a prototype key", () => {
        expect(getTaskProgressBar(20, "nonexistent_set")).toBe("[🟩🟩⬛⬛⬛⬛⬛⬛⬛⬛] 20%");
        expect(getTaskProgressBar(50, "constructor")).toBe("[🟩🟩🟩🟩🟩⬛⬛⬛⬛⬛] 50%");
        expect(getTaskProgressBar(50, "__proto__")).toBe("[🟩🟩🟩🟩🟩⬛⬛⬛⬛⬛] 50%");
        expect(getTaskProgressBar(50, "toString")).toBe("[🟩🟩🟩🟩🟩⬛⬛⬛⬛⬛] 50%");
    });

    it("clamps percentages below 0, above 100, and handles NaN", () => {
        expect(getTaskProgressBar(-25)).toBe("[⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛] 0%");
        expect(getTaskProgressBar(150)).toBe("[🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩] 100% ‼");
        expect(getTaskProgressBar(Number.NaN)).toBe("[⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛] 0%");
    });
});
