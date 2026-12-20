import { describe, expect, it } from "vitest";
import { compareMonths, dailySpend } from "./insights";
import { expense, TODAY } from "./testUtils";

describe("compareMonths", () => {
  it("compares against last month and lists risers", () => {
    const expenses = [
      expense(1000, "Food", "2026-11-10"),
      expense(200, "Travel", "2026-11-12"),
      expense(1300, "Food", "2026-12-05"),
      expense(150, "Travel", "2026-12-06"),
    ];
    const compare = compareMonths(expenses, TODAY);
    expect(compare.previousTotal).toBe(1200);
    expect(compare.currentTotal).toBe(1450);
    expect(compare.delta).toBe(250);
    expect(compare.percentChange).toBe(21);
    expect(compare.risers[0]).toEqual({ category: "Food", delta: 300 });
  });

  it("returns a null percent change with no previous spending", () => {
    const compare = compareMonths([expense(100, "Food", "2026-12-01")], TODAY);
    expect(compare.percentChange).toBeNull();
    expect(compare.previousTotal).toBe(0);
  });
});

describe("dailySpend", () => {
  it("returns one entry per day of the month", () => {
    const days = dailySpend([expense(50, "Food", "2026-12-03")], TODAY);
    expect(days).toHaveLength(31);
    expect(days[2].amount).toBe(50);
    expect(days[0].amount).toBe(0);
  });

  it("ignores other months", () => {
    const days = dailySpend([expense(50, "Food", "2026-11-03")], TODAY);
    expect(days.every((d) => d.amount === 0)).toBe(true);
  });
});
