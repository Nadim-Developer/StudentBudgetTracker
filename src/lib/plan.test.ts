import { describe, expect, it } from "vitest";
import { buildSavingsPlan } from "./plan";
import { summarize } from "./summary";
import { makeData, storySummary, TODAY } from "./testUtils";

describe("buildSavingsPlan", () => {
  it("plans exact cuts that close the gap in the user story", () => {
    const plan = buildSavingsPlan(storySummary(), 500);
    // Rs 200 left over, so Rs 300 must be cut.
    expect(plan.alreadySafe).toBe(200);
    expect(plan.gap).toBe(300);
    expect(plan.covered).toBeGreaterThanOrEqual(300);
    expect(plan.feasible).toBe(true);
    expect(plan.steps[0].category).toBe("Entertainment");
    expect(plan.steps[0].cut).toBe(300);
  });

  it("cuts the most over-benchmark category first", () => {
    const plan = buildSavingsPlan(storySummary(), 500);
    expect(plan.steps.map((s) => s.category)).toEqual(["Entertainment"]);
  });

  it("needs no cuts when the target is already met", () => {
    const summary = summarize(makeData({ expenses: [] }), TODAY);
    const plan = buildSavingsPlan(summary, 500);
    expect(plan.gap).toBe(0);
    expect(plan.steps).toHaveLength(0);
    expect(plan.feasible).toBe(true);
  });

  it("keeps steps inside the available spending", () => {
    const plan = buildSavingsPlan(storySummary(), 2500);
    for (const step of plan.steps) {
      expect(step.cut).toBeGreaterThan(0);
      expect(step.after).toBeGreaterThanOrEqual(0);
    }
  });

  it("reports an unreachable goal instead of pretending", () => {
    const plan = buildSavingsPlan(storySummary(), 99999);
    expect(plan.feasible).toBe(false);
    expect(plan.impossibleBy).toBeGreaterThan(0);
  });

  it("handles an empty month", () => {
    const summary = summarize(makeData({ expenses: [], settings: { pocketMoney: 0, savingsTarget: 0, categoryLimits: {}, weeklyLimits: {}, goals: [] } }), TODAY);
    const plan = buildSavingsPlan(summary, 500);
    expect(plan.steps).toHaveLength(0);
    expect(plan.feasible).toBe(false);
  });

  it("rounds cuts to whole rupees", () => {
    const plan = buildSavingsPlan(storySummary(), 500);
    for (const step of plan.steps) {
      expect(Number.isInteger(step.cut)).toBe(true);
      expect(Number.isInteger(step.after)).toBe(true);
    }
  });
});
