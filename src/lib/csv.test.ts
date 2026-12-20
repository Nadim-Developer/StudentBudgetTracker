import { describe, expect, it } from "vitest";
import { csvToExpenses, expensesToCsv } from "./csv";

describe("csv export/import", () => {
  it("round-trips expenses", () => {
    const csv = ["date,category,amount,note", "2026-12-01,Food,150,Chai and samosa", "2026-12-02,Travel,80,Metro"].join("\n");
    const { expenses, errors } = csvToExpenses(csv);
    expect(errors).toHaveLength(0);
    expect(expenses).toHaveLength(2);
    const again = csvToExpenses(expensesToCsv(expenses));
    expect(again.expenses.map((e) => [e.date, e.category, e.amount, e.note])).toEqual(
      expenses.map((e) => [e.date, e.category, e.amount, e.note]),
    );
  });

  it("escapes commas and quotes in notes", () => {
    const csv = "2026-12-01,Food,10,\"Chips, \"\"large\"\"\"";
    const { expenses } = csvToExpenses(csv);
    expect(expenses[0].note).toBe('Chips, "large"');
  });

  it("rejects bad rows and keeps the good ones", () => {
    const csv = [
      "date,category,amount,note",
      "2026-12-01,Food,100,ok",
      "not-a-date,Food,100,bad date",
      "2026-12-02,Pets,100,bad category",
      "2026-12-03,Food,-5,negative",
      "2026-12-04,Food,abc,NaN",
      "2026-12-05,Food",
    ].join("\n");
    const { expenses, errors, skipped } = csvToExpenses(csv);
    expect(expenses).toHaveLength(1);
    expect(errors).toHaveLength(5);
    expect(skipped).toBe(5);
  });

  it("accepts lowercase categories and missing header", () => {
    const { expenses, errors } = csvToExpenses("2026-12-01,food,99,x");
    expect(errors).toHaveLength(0);
    expect(expenses[0].category).toBe("Food");
  });

  it("handles empty input", () => {
    expect(csvToExpenses("").expenses).toHaveLength(0);
  });
});
