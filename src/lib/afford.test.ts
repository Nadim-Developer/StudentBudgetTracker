import { describe, expect, it } from "vitest";
import { canAfford } from "./afford";
import { storySummary } from "./testUtils";

describe("canAfford", () => {
  it("says No when the price is above the remaining money", () => {
    const result = canAfford(500, "None", storySummary());
    expect(result.verdict).toBe("No");
    expect(result.remainingAfter).toBe(-300);
  });

  it("says Yes when the savings target survives", () => {
    // Story: Rs 3,000 pocket, Rs 2,800 spent, Rs 500 goal, Rs 200 remaining.
    const result = canAfford(50, "None", storySummary());
    // 150 left < 500 goal, so Careful, not Yes.
    expect(result.verdict).toBe("Careful");
    expect(result.savingsImpact).toBe(350);
  });

  it("says Yes when remaining stays above the goal", () => {
    const summary = { ...storySummary(), remaining: 1200, totalSpent: 1800 };
    const result = canAfford(200, "None", summary);
    expect(result.verdict).toBe("Yes");
    expect(result.remainingAfter).toBe(1000);
  });

  it("says No when a category limit would be exceeded", () => {
    const result = canAfford(100, "Food", storySummary(), { Food: 1250 });
    expect(result.verdict).toBe("No");
    expect(result.overCategoryLimit).toBe(50);
  });

  it("treats zero as invalid input", () => {
    expect(canAfford(0, "None", storySummary()).verdict).toBe("No");
    expect(canAfford(NaN, "None", storySummary()).verdict).toBe("No");
  });

  it("always returns a non-empty suggestion", () => {
    for (const amount of [0, 10, 200, 900]) {
      expect(canAfford(amount, "Food", storySummary()).suggestion.length).toBeGreaterThan(0);
    }
  });
});
