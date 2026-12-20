import { describe, expect, it } from "vitest";
import { forecastMonth } from "./forecast";
import { storySummary, TODAY } from "./testUtils";

describe("forecastMonth", () => {
  it("projects the month from the daily pace", () => {
    // 15 Dec: 2800 spent in 15 days -> 186.67/day -> ~5787 for 31 days.
    const forecast = forecastMonth(storySummary(), TODAY);
    expect(forecast.daysElapsed).toBe(15);
    expect(forecast.projectedSpend).toBe(5787);
    expect(forecast.projectedRemaining).toBe(-2787);
    expect(forecast.missesGoal).toBe(true);
    expect(forecast.shortfall).toBe(500);
    expect(forecast.dailyPace).toBe(187);
  });

  it("projects the goal as met when spending is low", () => {
    const forecast = forecastMonth({ ...storySummary(), totalSpent: 300, remaining: 2700 }, TODAY);
    expect(forecast.missesGoal).toBe(false);
    expect(forecast.projectedSavings).toBeGreaterThanOrEqual(500);
  });

  it("handles zero spending", () => {
    const forecast = forecastMonth({ ...storySummary(), totalSpent: 0, remaining: 3000 }, TODAY);
    expect(forecast.projectedSpend).toBe(0);
    expect(forecast.missesGoal).toBe(false);
  });
});
