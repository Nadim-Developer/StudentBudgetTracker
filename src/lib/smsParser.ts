import type { Category } from "./types";

export interface ParsedSms {
  amount: number;
  merchant: string;
  /** ISO date (yyyy-mm-dd). Falls back to the day the message was parsed. */
  date: string;
  suggestedCategory: Category;
}

/** Keyword -> category map for common Indian merchants. Case-insensitive. */
const MERCHANT_KEYWORDS: { pattern: RegExp; category: Category }[] = [
  { pattern: /\b(swiggy|zomato|dominos|pizza|kfc|mcdonald|burger|cafe|restaurant|hotel|bakery|canteen|eatsure|blinkit|zepto|bigbasket|dmart)\b/i, category: "Food" },
  { pattern: /\b(uber|ola|rapido|metro|irctc|redbus|bus|train|petrol|fuel|diesel|parking|toll|flipkart|amazon|myntra|ajio|nykaa)\b/i, category: "Travel" },
  { pattern: /\b(netflix|spotify|prime|hotstar|disney|youtube|sonyliv|zee5|gaana|apple|google\s?one|icloud|jio|airtel|vi|vodafone)\b/i, category: "Subscriptions" },
  { pattern: /\b(bookmyshow|pvr|inox|cinepolis|steam|playstation|xbox|gaming|game|dream11)\b/i, category: "Entertainment" },
  { pattern: /\b(byju|unacademy|coursera|udemy|school|college|tuition|coaching|exam|books?|stationery|library)\b/i, category: "Education" },
];

function suggestCategory(text: string): Category {
  for (const entry of MERCHANT_KEYWORDS) {
    if (entry.pattern.test(text)) return entry.category;
  }
  return "Other";
}

/** Amount like "Rs 250.00", "Rs.250", "INR 499", "₹ 120". */
const AMOUNT_PATTERNS = [
  /(?:^|\s)(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹)(?=\s|$|[.,;!])/i,
];

function extractAmount(text: string): number | null {
  for (const pattern of AMOUNT_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const value = Number(match[1].replace(/,/g, ""));
    if (Number.isFinite(value) && value > 0) return value;
  }
  return null;
}

/** Where the merchant name stops: filler words, punctuation or a date. */
const MERCHANT_STOP = /\s+(?:via|on|using|from|for|ref|upi|debit|credit|dated|txn|transaction|balance|avl)\b|[.,;!]|@|\s+\d{1,2}[-/ ]/i;

function extractMerchant(text: string): string | null {
  const match = /\b(?:paid to|towards|to|at)\s+(.+)$/i.exec(text);
  if (!match) return null;
  let rest = match[1];
  const stop = MERCHANT_STOP.exec(rest);
  if (stop && stop.index > 0) rest = rest.slice(0, stop.index);
  const merchant = rest.trim().replace(/\s+/g, " ");
  if (merchant.length < 2 || /^(?:upi|bank|card|account|a\/c|\d+)$/i.test(merchant)) return null;
  return merchant;
}

/** dd-mm-yyyy, dd/mm/yyyy, dd Mon yyyy, yyyy-mm-dd or Mon dd. */
const DATE_PATTERNS: { pattern: RegExp; build: (m: RegExpMatchArray) => string | null }[] = [
  { pattern: /\b(\d{4})-(\d{2})-(\d{2})\b/, build: (m) => iso(Number(m[1]), Number(m[2]), Number(m[3])) },
  { pattern: /\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/, build: (m) => iso(Number(m[3]), Number(m[2]), Number(m[1])) },
  { pattern: /\b(\d{1,2})[-/](\d{1,2})[-/](\d{2})\b/, build: (m) => iso(2000 + Number(m[3]), Number(m[2]), Number(m[1])) },
];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function iso(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

function extractDate(text: string, today: string): string {
  for (const entry of DATE_PATTERNS) {
    const match = entry.pattern.exec(text);
    if (!match) continue;
    const value = entry.build(match);
    if (value) return value;
  }
  const named = /\b(\d{1,2})[ -](jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[ -]?(\d{2,4})?\b/i.exec(text);
  if (named) {
    const day = Number(named[1]);
    const month = MONTHS.indexOf(named[2].slice(0, 3).toLowerCase()) + 1;
    const year = named[3] ? (named[3].length === 2 ? 2000 + Number(named[3]) : Number(named[3])) : Number(today.slice(0, 4));
    const value = iso(year, month, day);
    if (value) return value;
  }
  return today;
}

/**
 * Parses a bank / UPI SMS. Returns null when no rupee amount can be found or
 * the message looks like a credit or OTP rather than a spend.
 * Pure code: no network, and the raw message is never stored.
 */
export function parseSms(message: string, today: string): ParsedSms | null {
  if (typeof message !== "string") return null;
  const text = message.trim();
  if (text.length < 6 || text.length > 500) return null;

  const amount = extractAmount(text);
  if (amount === null || amount > 1_000_000) return null;

  if (/\b(?:credited|received|refund(?:ed)?|cashback|otp|one[-\s]?time password|password)\b/i.test(text) &&
      !/\b(?:debited|spent|paid|sent|purchase[d]?)\b/i.test(text)) {
    return null;
  }

  const merchant = extractMerchant(text) ?? "Unknown merchant";
  return {
    amount,
    merchant,
    date: extractDate(text, today),
    suggestedCategory: suggestCategory(`${merchant} ${text}`),
  };
}

/** 3 made-up messages for the demo buttons. */
export const SAMPLE_SMS: { label: string; message: string }[] = [
  {
    label: "Swiggy order",
    message: "Rs 250.00 debited from A/c XX1234 on 12-12-2026 to SWIGGY via UPI.",
  },
  {
    label: "Uber ride",
    message: "Paid Rs 120 to Uber via UPI on 14/12/2026. Ref 8832019.",
  },
  {
    label: "Netflix plan",
    message: "INR 499 spent at NETFLIX on 15 Dec 2026 using card ending 4421.",
  },
];
