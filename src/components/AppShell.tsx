"use client";

import { useEffect, useState } from "react";
import type { AppData } from "@/lib/types";
import { clearData, loadData, saveData } from "@/lib/storage";
import { applyPreferences, loadPreferences, type Preferences } from "@/lib/prefs";
import { BudgetApp } from "./BudgetApp";

export function AppShell() {
  const [data, setData] = useState<AppData | null>(null);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [storageOk, setStorageOk] = useState(true);

  useEffect(() => {
    setData(loadData());
    const loaded = loadPreferences();
    setPrefs(loaded);
    applyPreferences(loaded);
    // Probe once: Safari private mode throws on write.
    try {
      window.localStorage.setItem("student-budget-coach:probe", "1");
      window.localStorage.removeItem("student-budget-coach:probe");
    } catch {
      setStorageOk(false);
    }
    // Register the offline service worker (PWA) when supported.
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Offline support is optional; the app works without it.
      });
    }
  }, []);

  const handleChange = (next: AppData) => {
    if (!saveData(next)) setStorageOk(false);
  };

  if (!data || !prefs) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10" aria-busy="true">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-32 animate-pulse rounded-2xl bg-slate-200" />
        <div className="mt-3 h-48 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <BudgetApp
      initial={data}
      storageOk={storageOk}
      initialPrefs={prefs}
      onChange={handleChange}
      onReset={clearData}
    />
  );
}
