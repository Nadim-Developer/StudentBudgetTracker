import { describe, expect, it } from "vitest";
import { answerQuestion } from "./chat";
import { storySummary } from "./testUtils";

describe("answerQuestion (offline)", () => {
  it("answers an afford question with amount", () => {
    const answer = answerQuestion("Can I afford a Rs 500 movie this week?", storySummary());
    expect(answer.title).toContain("No");
    expect(answer.detail).toContain("₹");
  });

  it("asks for an amount when missing", () => {
    const answer = answerQuestion("Can I afford a movie?", storySummary());
    expect(answer.title).toMatch(/amount/i);
  });

  it("answers a save goal question with a concrete cut", () => {
    const answer = answerQuestion("How can I save Rs 500 this month?", storySummary());
    expect(answer.title).toContain("₹500");
    expect(answer.title).toContain("Entertainment");
  });

  it("answers a biggest category question", () => {
    const answer = answerQuestion("Where is my money going?", storySummary());
    expect(answer.title).toContain("Food");
  });

  it("falls back to a helpful prompt for anything else", () => {
    const answer = answerQuestion("hello", storySummary());
    expect(answer.detail.length).toBeGreaterThan(10);
  });
});
