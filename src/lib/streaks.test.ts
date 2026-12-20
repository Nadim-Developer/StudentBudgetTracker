import { describe, expect, it } from "vitest";
import { computeStreak } from "./streaks";
import { expense } from "./testUtils";

const TODAY = "2026-12-20";

describe("computeStreak", () => {
  it("counts consecutive safe days ending today", () => {
    // Pocket 3000, target 500, 31 days -> daily safe = round(2500/31) = 81.
    const expenses = [
      expense(50, "Food", "2026-12-18"),
      expense(70, "Food", "2026-12-19"),
      expense(60, "Food", "2026-12-20"),
    ];
    const result = computeStreak(expenses, 3000, 500, 2500, TODAY);
    expect(result.dailySafe).toBe(81);
    // Every day 1-20 is at or under the safe amount (empty days count as safe).
    expect(result.streak).toBe(20);
    expect(result.badges.find((b) => b.id === "three-day")?.earned).toBe(true);
    expect(result.badges.find((b) => b.id === "seven-day")?.earned).toBe(true);
  });

  it("breaks the streak on a day over the safe amount", () => {
    const expenses = [expense(500, "Food", "2026-12-19"), expense(10, "Food", "2026-12-20")];
    expect(computeStreak(expenses, 3000, 500, 2500, TODAY).streak).toBe(1);
  });

  it("earns the goal badge when the target is in hand", () => {
    const result = computeStreak([], 3000, 500, 600, TODAY);
    expect(result.badges.find((b) => b.id === "goal-reached")?.earned).toBe(true);
  });

  it("ignores expenses from other months", () => {
    const result = computeStreak([expense(9999, "Food", "2026-11-20")], 3000, 500, 2500, TODAY);
    expect(result.streak).toBe(20);
  });

  it("is empty without pocket money", () => {
    const result = computeStreak([], 0, 0, 0, TODAY);
    expect(result.streak).toBe(0);
    expect(result.dailySafe).toBe(0);
  });

  it("counts an empty month as safe every day so far", () => {
    expect(computeStreak([], 3000, 500, 3000, TODAY).streak).toBe(20);
  });
});
