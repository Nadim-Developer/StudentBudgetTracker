import { describe, expect, it } from "vitest";
import { parseSms } from "./smsParser";

const TODAY = "2026-12-20";

describe("parseSms", () => {
  it("parses a Swiggy debit SMS", () => {
    const result = parseSms("Rs 250.00 debited from A/c XX1234 on 12-12-2026 to SWIGGY via UPI.", TODAY);
    expect(result).not.toBeNull();
    expect(result?.amount).toBe(250);
    expect(result?.merchant).toBe("SWIGGY");
    expect(result?.date).toBe("2026-12-12");
    expect(result?.suggestedCategory).toBe("Food");
  });

  it("parses a UPI payment to Uber", () => {
    const result = parseSms("Paid Rs 120 to Uber via UPI on 14/12/2026. Ref 8832019.", TODAY);
    expect(result?.amount).toBe(120);
    expect(result?.merchant).toBe("Uber");
    expect(result?.date).toBe("2026-12-14");
    expect(result?.suggestedCategory).toBe("Travel");
  });

  it("parses INR amounts for subscriptions", () => {
    const result = parseSms("INR 499 spent at NETFLIX on 15 Dec 2026 using card ending 4421.", TODAY);
    expect(result?.amount).toBe(499);
    expect(result?.merchant).toBe("NETFLIX");
    expect(result?.date).toBe("2026-12-15");
    expect(result?.suggestedCategory).toBe("Subscriptions");
  });

  it("handles rupee sign and comma grouping", () => {
    const result = parseSms("₹1,250.50 debited to DOMINOS PIZZA on 01-12-2026", TODAY);
    expect(result?.amount).toBe(1250.5);
    expect(result?.suggestedCategory).toBe("Food");
  });

  it("maps BookMyShow to Entertainment", () => {
    const result = parseSms("Rs 300 paid to BookMyShow via UPI", TODAY);
    expect(result?.suggestedCategory).toBe("Entertainment");
  });

  it("maps IRCTC to Travel", () => {
    const result = parseSms("Rs 450 debited to IRCTC on 05/12/2026", TODAY);
    expect(result?.suggestedCategory).toBe("Travel");
  });

  it("maps tuition to Education", () => {
    const result = parseSms("Rs 1500 paid to Vedantu tuition on 08-12-2026", TODAY);
    expect(result?.suggestedCategory).toBe("Education");
  });

  it("falls back to Other for unknown merchants", () => {
    const result = parseSms("Rs 75 debited to Corner Shop on 09-12-2026", TODAY);
    expect(result?.suggestedCategory).toBe("Other");
  });

  it("uses today when the SMS has no date", () => {
    expect(parseSms("Rs 60 debited to Metro", TODAY)?.date).toBe(TODAY);
  });

  it("rejects a credit message", () => {
    expect(parseSms("Rs 500 credited to your account from Dad on 12-12-2026", TODAY)).toBeNull();
  });

  it("rejects an OTP message", () => {
    expect(parseSms("123456 is your OTP for a transaction of Rs 999. Do not share.", TODAY)).toBeNull();
  });

  it("rejects text with no amount", () => {
    expect(parseSms("Your account was debited today at the market.", TODAY)).toBeNull();
  });

  it("rejects empty and tiny messages", () => {
    expect(parseSms("", TODAY)).toBeNull();
    expect(parseSms("   ", TODAY)).toBeNull();
    expect(parseSms("Rs 5", TODAY)).toBeNull();
  });

  it("rejects absurd amounts", () => {
    expect(parseSms("Rs 99,99,99,999 debited to Bank", TODAY)).toBeNull();
  });

  it("rejects a non-date like 31-02-2026 gracefully", () => {
    const result = parseSms("Rs 100 debited to Cafe on 31-02-2026", TODAY);
    expect(result?.date).toBe(TODAY);
  });

  it("never throws on garbage input", () => {
    expect(() => parseSms("!!!###", TODAY)).not.toThrow();
    expect(() => parseSms("Rs ... debited", TODAY)).not.toThrow();
  });
});
