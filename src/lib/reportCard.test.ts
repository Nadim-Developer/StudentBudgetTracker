import { describe, expect, it } from "vitest";
import { buildReportCard } from "./reportCard";
import { forecastMonth } from "./forecast";
import { storySummary, TODAY } from "./testUtils";

describe("buildReportCard", () => {
  it("grades the user story as weak", () => {
    const summary = storySummary();
    const report = buildReportCard(summary, forecastMonth(summary, TODAY));
    expect(["C", "D"]).toContain(report.letter);
    expect(report.score).toBeLessThan(65);
    expect(report.lines.length).toBeGreaterThan(0);
  });

  it("grades a healthy month higher", () => {
    const summary = { ...storySummary(), totalSpent: 200, remaining: 2800, onTrack: true, budgetUsedPercent: 7 };
    const report = buildReportCard(summary, forecastMonth(summary, TODAY));
    expect(report.score).toBeGreaterThan(65);
    expect(["A", "B"]).toContain(report.letter);
  });

  it("stays inside 0..100", () => {
    const summary = { ...storySummary(), totalSpent: 99999, budgetUsedPercent: 300 };
    const report = buildReportCard(summary, forecastMonth(summary, TODAY));
    expect(report.score).toBeGreaterThanOrEqual(0);
    expect(report.score).toBeLessThanOrEqual(100);
  });
});
