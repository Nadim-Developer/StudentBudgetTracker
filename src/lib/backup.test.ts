import { describe, expect, it } from "vitest";
import { exportBackup, importBackup } from "./backup";
import { makeData } from "./testUtils";

describe("backup export/import", () => {
  it("round-trips a full app state", () => {
    const data = makeData();
    const result = importBackup(exportBackup(data));
    expect(result.error).toBeNull();
    expect(result.data?.expenses).toHaveLength(data.expenses.length);
    expect(result.data?.settings.pocketMoney).toBe(3000);
  });

  it("accepts the bare data shape", () => {
    const result = importBackup(JSON.stringify(makeData()));
    expect(result.data?.settings.savingsTarget).toBe(500);
  });

  it("rejects invalid JSON", () => {
    expect(importBackup("{not json").error).toMatch(/JSON/);
  });

  it("rejects junk without expenses or money", () => {
    expect(importBackup(JSON.stringify({ hello: 1 })).data).toBeNull();
  });

  it("sanitizes bad rows instead of crashing", () => {
    const text = JSON.stringify({
      settings: { pocketMoney: -5 },
      expenses: [{ amount: -1, category: "Food", date: "2026-12-01" }, { amount: 10, category: "Nope", date: "2026-12-01" }, { amount: 20, category: "Food", date: "2026-12-02" }],
    });
    const result = importBackup(text);
    expect(result.data?.expenses).toHaveLength(1);
    expect(result.data?.settings.pocketMoney).toBe(0);
  });

  it("keeps goals through a round trip", () => {
    const data = makeData();
    data.settings.goals = [{ id: "g1", name: "Cycle", target: 5000, saved: 1000 }];
    const result = importBackup(exportBackup(data));
    expect(result.data?.settings.goals[0].name).toBe("Cycle");
    expect(result.data?.settings.goals[0].saved).toBe(1000);
  });
});
