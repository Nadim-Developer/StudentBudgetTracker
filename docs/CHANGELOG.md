# Changelog

## 2026-12-20 (later): Smart budget tracker update

14 new features, all local and pure code, no API key needed:

1. **Month-end forecast** (`src/lib/forecast.ts`): projects spend, savings and shortfall from your daily pace.
2. **Month-over-month comparison** (`src/lib/insights.ts`): rupee and percent change vs last month, plus the categories that rose most.
3. **Monthly report card** (`src/lib/reportCard.ts`): 0-100 score and an A-D grade with reasons.
4. **Calendar heatmap**: day-by-day spending grid for the month.
5. **Recurring spend detector** (`src/lib/recurring.ts`): finds merchants repeating across months.
6. **Subscription audit**: yearly cost estimate for repeating subscriptions.
7. **What-if simulator** (`src/lib/whatif.ts`): "what if I spend Rs 800 more?" verdict, remaining money and savings shortfall, plus the safe extra amount.
8. **Savings goals tracker** (`src/lib/goals.ts`): named goals with target, deposits and months-to-go.
9. **Starter budget templates** (`src/lib/template.ts`): 3 presets that fill pocket money, target and limits.
10. **Search and filter expenses**: by note or category, with a category filter.
11. **Edit expense**: tap the pencil, the form switches to update mode.
12. **Undo delete**: deleting shows an undo bar instead of losing the expense.
13. **Quick re-add chips**: one tap to log a recent expense again, dated today.
14. **JSON backup and restore** (`src/lib/backup.ts`) plus **share this month's summary** via the Web Share API or clipboard.
15. **Dark mode** toggle alongside large-text and high-contrast.

### Tests
- New test files: forecast (3), insights (4), recurring (4), report card (3), what-if (5), template (4), goals (5), backup (6).
- Total: 89 tests in 15 files, all passing. `tsc --noEmit` clean. Production build succeeds.

## 2026-12-20: Publishing and feature update

### Deployment
- Initialized git, committed and pushed to GitHub (`Nadim-Developer/StudentBudgetTracker`).
- Deployed on Netlify: https://studentbudgetcoach.netlify.app
- Added `netlify.toml` (build command, Node 20, no publish directory).
- Hardened `.gitignore` (`.env`, `.env.local`, `.env*.local`, `.netlify`, `.vercel`, `*.log`).

### New features
1. **Smart SMS / UPI paste** (`src/lib/smsParser.ts`, `src/components/SmsPaste.tsx`):
   pure-code parser for amount, merchant and date; keyword-based category
   suggestion you can edit; 3 sample SMS buttons; the raw message is never stored.
2. **"Can I afford this?" check** (`src/lib/afford.ts`, `src/components/AffordCheck.tsx`):
   Yes / Careful / No verdict, remaining money, savings-target impact and a one-line suggestion.
3. **Savings goals and streaks** (`src/lib/streaks.ts`, `src/components/StreakCard.tsx`):
   safe-to-spend per day, consecutive-day streak and 3-day / 7-day / goal-reached badges.
4. **Weekly limit reminders** (`src/lib/weeklyAlerts.ts`): optional weekly limit per
   category with an in-app reminder at 80%.
5. **AI coach chat** (`src/components/AiCoach.tsx`, `src/app/api/coach/route.ts`):
   free-text "Ask your coach" box with an AI / offline label. Offline answers cover
   save goal, afford check and biggest category. Silent fallback on 401/429/5xx/timeout.
6. **Language and accessibility** (`src/lib/i18n.ts`, `src/lib/prefs.ts`,
   `src/components/DisplaySettings.tsx`): Hindi / English toggle for labels, alerts
   and tips (saved in localStorage), large-text and high-contrast toggles, visible
   focus states, labelled inputs and `aria-live` regions.
7. **Data control and polish** (`src/lib/csv.ts`, `src/components/CsvTools.tsx`):
   CSV export and validated CSV import, PWA manifest with icons, offline page and
   service worker, 3-step first-time onboarding, and an About / How it works tab
   that documents data sources and the "not financial advice" note.
8. **Evidence for judges**: this changelog and `docs/TESTING.md` with real results.

### Tests
- Added: SMS parser (16), affordability (6), streaks (6), CSV (5), offline chat (5).
- Total: 55 tests in 7 files, all passing. `tsc --noEmit` clean. Production build succeeds.
