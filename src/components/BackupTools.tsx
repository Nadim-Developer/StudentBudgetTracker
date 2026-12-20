"use client";

import { useRef } from "react";
import type { AppData } from "@/lib/types";
import { exportBackup, importBackup } from "@/lib/backup";
import { formatINR } from "@/lib/money";
import type { Summary } from "@/lib/summary";
import { t } from "@/lib/i18n";
import type { L10nProps } from "./l10n";

export function BackupTools({
  data,
  summary,
  prefs,
  onRestore,
  onToast,
}: {
  data: AppData;
  summary: Summary;
  onRestore: (data: AppData) => void;
  onToast: (message: string) => void;
} & L10nProps) {
  const { lang } = prefs;
  const fileRef = useRef<HTMLInputElement>(null);

  const downloadBackup = () => {
    const blob = new Blob([exportBackup(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-budget-coach-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file: File) => {
    const result = importBackup(await file.text());
    if (result.data) {
      onRestore(result.data);
      onToast(t(lang, "backup.restored"));
    } else {
      onToast(result.error ?? t(lang, "backup.error"));
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const shareSummary = async () => {
    const text = t(lang, "backup.shareText", {
      month: new Date().toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { month: "long" }),
      spent: formatINR(summary.totalSpent),
      pocket: formatINR(summary.pocketMoney),
      saved: formatINR(summary.projectedSavings),
      goal: formatINR(summary.savingsTarget),
    });
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        onToast(t(lang, "backup.copied"));
      }
    } catch {
      onToast(t(lang, "backup.error"));
    }
  };

  const buttonClass = "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 font-semibold active:bg-slate-50";

  return (
    <div className="space-y-2">
      <p className="font-semibold">{t(lang, "backup.title")}</p>
      <button type="button" onClick={downloadBackup} className={buttonClass}>
        {t(lang, "backup.export")}
      </button>
      <label className="block">
        <span className="sr-only">{t(lang, "backup.import")}</span>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void restore(file);
          }}
          className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-3 text-base file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:font-semibold file:text-white"
        />
      </label>
      <button type="button" onClick={shareSummary} className={buttonClass}>
        {t(lang, "backup.share")}
      </button>
    </div>
  );
}
