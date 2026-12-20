import { describe, expect, it } from "vitest";
import { addToGoal, createGoal, goalProgress } from "./goals";

describe("goals", () => {
  it("creates a goal with valid input", () => {
    const goal = createGoal("  Earphones ", 1500);
    expect(goal?.name).toBe("Earphones");
    expect(goal?.target).toBe(1500);
    expect(goal?.saved).toBe(0);
  });

  it("rejects an empty name or zero target", () => {
    expect(createGoal("", 100)).toBeNull();
    expect(createGoal("x", 0)).toBeNull();
    expect(createGoal("x", NaN)).toBeNull();
  });

  it("adds money without passing the target", () => {
    const goal = createGoal("Trip", 1000)!;
    expect(addToGoal(goal, 300).saved).toBe(300);
    expect(addToGoal(goal, 5000).saved).toBe(1000);
    expect(addToGoal(goal, -10).saved).toBe(0);
  });

  it("computes progress and months to go", () => {
    const goal = { ...createGoal("Laptop", 12000)!, saved: 3000 };
    const progress = goalProgress(goal, 500);
    expect(progress.percent).toBe(25);
    expect(progress.left).toBe(9000);
    expect(progress.monthsToGo).toBe(18);
    expect(progress.reached).toBe(false);
  });

  it("marks a goal reached", () => {
    const goal = { ...createGoal("Book", 200)!, saved: 200 };
    expect(goalProgress(goal).reached).toBe(true);
  });
});
