import type { AppData } from "./types";
import { sanitizeData } from "./storage";

/**
 * Full backup as JSON text. Includes settings (limits, goals) and expenses.
 * The raw SMS text is never part of the data, so it can never leak here.
 */
export function exportBackup(data: AppData): string {
  return JSON.stringify(
    { app: "student-budget-coach", version: 1, exportedAt: new Date().toISOString(), data },
    null,
    2,
  );
}

export interface RestoreResult {
  data: AppData | null;
  error: string | null;
}

/** Validates and restores a backup. Accepts the wrapped or the bare data shape. */
export function importBackup(text: string): RestoreResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { data: null, error: "That file is not valid JSON." };
  }
  const raw =
    typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) && "data" in parsed
      ? (parsed as { data: unknown }).data
      : parsed;
  const data = sanitizeData(raw);
  if (data.expenses.length === 0 && data.settings.pocketMoney === 0) {
    return { data: null, error: "No usable expenses or settings found in that backup." };
  }
  return { data, error: null };
}
