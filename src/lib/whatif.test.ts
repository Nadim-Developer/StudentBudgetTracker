import { describe, expect, it } from "vitest";
import { safeToSpendExtra, simulateExtraSpend } from "./whatif";
import { storySummary } from "./testUtils";

describe("simulateExtraSpend", () => {
  it("says No when the extra spend exceeds the remaining money", () => {
    const result = simulateExtraSpend(storySummary(), 500);
    expect(result.remaining).toBe(-300);
    expect(result.verdict).toBe("No");
    expect(result.savings).toBe(0);
  });

  it("says Careful when the goal would be missed", () => {
    const result = simulateExtraSpend(storySummary(), 100);
    expect(result.remaining).toBe(100);
    expect(result.shortfall).toBe(400);
    expect(result.verdict).toBe("Careful");
  });

  it("says Yes when the goal survives", () => {
    const summary = { ...storySummary(), remaining: 1500 };
    const result = simulateExtraSpend(summary, 200);
    expect(result.verdict).toBe("Yes");
    expect(result.savings).toBe(1300);
  });

  it("treats negative or NaN input as zero", () => {
    expect(simulateExtraSpend(storySummary(), -50).remaining).toBe(200);
    expect(simulateExtraSpend(storySummary(), NaN).remaining).toBe(200);
  });

  it("computes safe extra spending", () => {
    expect(safeToSpendExtra(storySummary())).toBe(0);
    expect(safeToSpendExtra({ ...storySummary(), remaining: 1200 })).toBe(700);
  });
});
