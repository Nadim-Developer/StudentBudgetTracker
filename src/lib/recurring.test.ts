import { describe, expect, it } from "vitest";
import { findRecurring, subscriptionAudit, yearlyRecurringCost } from "./recurring";
import { expense } from "./testUtils";

describe("findRecurring", () => {
  const expenses = [
    expense(199, "Subscriptions", "2026-11-05", "n1"),
    expense(199, "Subscriptions", "2026-12-05", "n2"),
    expense(499, "Entertainment", "2026-11-12", "b1"),
    expense(120, "Food", "2026-12-02", "f1"),
  ];

  it("detects items repeated across months", () => {
    const items = findRecurring(expenses);
    expect(items).toHaveLength(1);
    expect(items[0].count).toBe(2);
    expect(items[0].averageAmount).toBe(199);
    expect(items[0].yearlyEstimate).toBe(2388);
  });

  it("ignores single expenses", () => {
    expect(findRecurring([expense(120, "Food", "2026-12-02")])).toHaveLength(0);
  });

  it("audits subscriptions only", () => {
    const mixed = [
      ...expenses,
      expense(300, "Travel", "2026-11-01", "t1"),
      expense(300, "Travel", "2026-12-01", "t2"),
    ];
    const audit = subscriptionAudit(mixed);
    expect(audit).toHaveLength(1);
    expect(audit[0].category).toBe("Subscriptions");
  });

  it("sums the yearly cost", () => {
    expect(yearlyRecurringCost(findRecurring(expenses))).toBe(2388);
  });
});
