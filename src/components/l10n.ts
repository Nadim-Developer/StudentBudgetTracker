import type { Preferences } from "@/lib/prefs";

/** Shared props for localized components. */
export interface L10nProps {
  prefs: Preferences;
  /** Optional setter so components can toggle preferences themselves. */
  onPrefsChange?: (prefs: Preferences) => void;
}
