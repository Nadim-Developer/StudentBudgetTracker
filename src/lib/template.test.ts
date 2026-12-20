import { describe, expect, it } from "vitest";
import { TEMPLATES, templateSettings } from "./template";

describe("templateSettings", () => {
  it("converts shares into whole-rupee limits", () => {
    const balanced = TEMPLATES.find((t) => t.id === "balanced")!;
    const settings = templateSettings(balanced);
    expect(settings.pocketMoney).toBe(3000);
    expect(settings.savingsTarget).toBe(500);
    expect(settings.categoryLimits.Food).toBe(1050);
    expect(settings.categoryLimits.Subscriptions).toBe(150);
  });

  it("keeps every limit an integer", () => {
    for (const template of TEMPLATES) {
      for (const value of Object.values(templateSettings(template).categoryLimits)) {
        expect(Number.isInteger(value)).toBe(true);
      }
    }
  });

  it("never exceeds pocket money in total", () => {
    for (const template of TEMPLATES) {
      const settings = templateSettings(template);
      const total = Object.values(settings.categoryLimits).reduce((sum, v) => sum + (v ?? 0), 0);
      expect(total).toBeLessThanOrEqual(settings.pocketMoney);
    }
  });

  it("offers at least 3 templates", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(3);
  });
});
