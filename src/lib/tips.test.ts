import { describe, expect, it } from "vitest";
import { benchmarkOvershoot, buildTips, largestCategory } from "./tips";
import { summarize } from "./summary";
import { makeData, storySummary, TODAY } from "./testUtils";

describe("largestCategory", () => {
  it("finds the biggest spend in the user story", () => {
    const largest = largestCategory(storySummary());
    expect(largest?.category).toBe("Food");
    expect(largest?.amount).toBe(1200);
  });

  it("returns null with no expenses", () => {
    expect(largestCategory(summarize(makeData({ expenses: [] }), TODAY))).toBeNull();
  });
});

describe("benchmarkOvershoot", () => {
  it("measures how far a category is above its benchmark", () => {
    const summary = storySummary();
    // Food benchmark is 35% of Rs 3,000 = Rs 1,050; spent Rs 1,200.
    expect(benchmarkOvershoot(summary, "Food")).toBe(150);
    // Travel benchmark is Rs 450; spent Rs 500.
    expect(benchmarkOvershoot(summary, "Travel")).toBe(50);
  });

  it("returns 0 when a category is under its benchmark", () => {
    const summary = summarize(makeData({ expenses: [] }), TODAY);
    expect(benchmarkOvershoot(summary, "Food")).toBe(0);
  });
});

describe("buildTips", () => {
  it("returns exactly 3 tips for the user story", () => {
    expect(buildTips(storySummary())).toHaveLength(3);
  });

  it("names the largest category and the shortfall with exact rupees", () => {
    const tips = buildTips(storySummary());
    expect(tips[0].title).toContain("Food");
    expect(tips[1].title).toContain("300"); // Rs 500 goal - Rs 200 left
    expect(tips[1].detail).toContain("500");
  });

  it("includes a benchmark tip for the next over-budget category", () => {
    const tips = buildTips(storySummary());
    expect(tips[2].title).toContain("Entertainment");
  });

  it("celebrates when the goal is already covered", () => {
    const summary = summarize(makeData({ expenses: [] }), TODAY);
    const tips = buildTips(summary);
    expect(tips.some((t) => t.id === "goal-ok")).toBe(true);
  });

  it("asks for setup when pocket money is missing", () => {
    const summary = summarize(makeData({ settings: { pocketMoney: 0, savingsTarget: 0, categoryLimits: {}, weeklyLimits: {}, goals: [] } }), TODAY);
    const tips = buildTips(summary);
    expect(tips).toHaveLength(3);
    expect(tips[0].id).toBe("setup");
  });

  it("never repeats a tip id", () => {
    const ids = buildTips(storySummary()).map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
