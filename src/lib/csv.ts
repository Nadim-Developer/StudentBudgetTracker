import type { Expense } from "./types";
import { CATEGORIES, type Category } from "./types";
import { isValidISODate } from "./dates";
import { makeId } from "./storage";

const HEADER = "date,category,amount,note";

function escapeCsv(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Expenses -> CSV text (date,category,amount,note). */
export function expensesToCsv(expenses: Expense[]): string {
  const rows = expenses.map((e) =>
    [e.date, escapeCsv(e.category), String(e.amount), escapeCsv(e.note)].join(","),
  );
  return [HEADER, ...rows].join("\r\n");
}

/** Minimal CSV line splitter with quoted-field support. */
function splitLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      fields.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

export interface CsvImportResult {
  expenses: Expense[];
  errors: string[];
  skipped: number;
}

/**
 * Validates and converts CSV rows into expenses.
 * Columns: date,category,amount,note (header optional, column order fixed).
 */
export function csvToExpenses(text: string): CsvImportResult {
  const errors: string[] = [];
  const expenses: Expense[] = [];
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  let skipped = 0;

  lines.forEach((line, index) => {
    const rowNumber = index + 1;
    if (index === 0 && line.trim().toLowerCase().startsWith("date,")) return;

    const fields = splitLine(line);
    if (fields.length < 3) {
      errors.push(`Row ${rowNumber}: expected at least date, category, amount.`);
      skipped++;
      return;
    }
    const [dateRaw, categoryRaw, amountRaw, ...noteParts] = fields;
    const date = dateRaw.trim();
    const category = CATEGORIES.find((c) => c.toLowerCase() === categoryRaw.trim().toLowerCase()) as Category | undefined;
    const amount = Number(amountRaw.trim());
    const note = noteParts.join(",").trim().slice(0, 120);

    if (!isValidISODate(date)) {
      errors.push(`Row ${rowNumber}: invalid date "${date}" (use yyyy-mm-dd).`);
      skipped++;
    } else if (!category) {
      errors.push(`Row ${rowNumber}: unknown category "${categoryRaw.trim()}".`);
      skipped++;
    } else if (!Number.isFinite(amount) || amount <= 0) {
      errors.push(`Row ${rowNumber}: amount must be a positive number.`);
      skipped++;
    } else {
      expenses.push({ id: makeId(), amount, category, note, date });
    }
  });

  return { expenses, errors, skipped };
}
