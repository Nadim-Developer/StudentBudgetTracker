# Student Budget Coach

A mobile-first web app that helps Indian school and college students track pocket
money and build saving habits. Built with Next.js (App Router), TypeScript,
Tailwind CSS and Recharts.

No login, no database: all data stays in your browser's localStorage.

**Live demo:** https://studentbudgetcoach.netlify.app

## Features

- **Smart insights**: month-end forecast, comparison with last month, a monthly report card (A-D) and a calendar heatmap.
- **Savings goals**: named goals (e.g. "new earphones") with deposits, progress and months-to-go.
- **What-if simulator**: "what if I spend Rs 800 more?" verdict before you actually spend it.
- **Subscription audit**: detects spends that repeat every month and estimates their yearly cost.
- **Starter budget templates**: 3 presets that fill pocket money, target and limits in one tap.
- **Search, edit and undo**: filter your expenses, edit any entry, undo a delete.
- **Quick re-add**: one tap to log a recent expense again.
- **Backup and share**: JSON backup/restore and a shareable month summary.
- **Dark mode**, plus the existing **Hindi / English, large text and high contrast** toggles.
- **Setup card**: monthly pocket money, savings target and optional per-category and weekly limits.
- **Expense tracking**: amount, category (Food, Travel, Entertainment, Subscriptions, Education, Other), note and date, with a deletable list.
- **Smart SMS / UPI paste**: paste a bank message like `Rs 250.00 debited ... to SWIGGY` and the app extracts the amount, merchant and date, suggests a category and lets you confirm. The raw message is never stored.
- **"Can I afford this?" check**: enter a price and get a Yes / Careful / No verdict, the money left afterwards, the impact on your savings target and a one-line suggestion.
- **Dashboard**: total spent, remaining, savings status ("On track" / "Short by Rs X"), days left, budget progress bar (green, amber at 80%, red at 100%).
- **Savings goal and streaks**: safe-to-spend per day, a consecutive-day streak and 3-day / 7-day / goal-reached badges.
- **Charts**: donut of spending by category and bars of spending per week (Recharts).
- **Alerts**: banners when a category or the total passes 80% / 100% of its limit, plus weekly-limit reminders.
- **Coach tips**: a rule-based engine that finds your biggest category, compares it to illustrative benchmarks (food 35%, travel 15%, entertainment 10%, subscriptions 5%) and gives 3 practical tips with exact rupee amounts.
- **"How can I save Rs 500 this month?"**: a step-by-step cut plan computed from your own spending.
- **Ask your coach**: free-text questions ("Can I afford a Rs 500 movie this week?"). Works offline with rule-based answers; uses the AI layer only when an API key is configured.
- **Hindi / English, large text and high contrast** toggles, saved in localStorage.
- **CSV export and import**, installable PWA with an offline page, 3-step onboarding and an About tab.
- **Sample data**: 15 made-up expenses to try everything instantly.
- **Reset all data**: in-page confirmation, no browser `alert()`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

**Windows fallback (blocked native SWC binaries):**

```bash
npm run dev:webpack   # same as: next dev --webpack
```

This uses the webpack bundler and WASM SWC. It only affects local development;
Netlify and other Linux builds keep the default native setup, so do not change
the production build command for a local Windows issue.

## Verify

```bash
npm run typecheck   # tsc --noEmit
npm test            # vitest: 89 tests (parser, tips, plan, afford, streaks, CSV, chat, forecast, insights, recurring, report card, what-if, templates, goals, backup)
npm run build       # production build
```

See [docs/TESTING.md](docs/TESTING.md) for the full test evidence table and
[docs/CHANGELOG.md](docs/CHANGELOG.md) for what changed in each update.

## Screenshots

_Add screenshots here after deploy, e.g. `![Dashboard](./docs/dashboard.png)`._

## Data and privacy

- Expenses, settings and display preferences live only in this browser's localStorage (wrapped in try/catch, with a warning when storage is blocked).
- Pasted SMS text is parsed in the browser and never stored; only the resulting expense is saved.
- The optional AI coach sends aggregate totals only (per-category amounts, goal, days left), never notes, dates or raw SMS.

## Optional AI coach (no key needed)

The app fully works offline with rule-based tips. To enable smart tips:

1. Copy `.env.example` to `.env.local`.
2. Fill `AI_API_KEY`, `AI_BASE_URL` (any OpenAI-compatible endpoint, e.g.
   `https://api.openai.com/v1`) and `AI_MODEL`.
3. Restart the dev server.

These are all optional; leave them empty to stay in offline mode. `POST /api/coach`
sends only aggregate totals (spent per category, goal, days left), never notes,
dates or personal data. On a missing key or any API failure (401/429/5xx/timeout)
it silently falls back to rule-based tips and shows "Smart tips (offline mode)".

## Deploy to Netlify

`netlify.toml` already sets the build command and Node 20. Netlify detects Next.js
and applies its Next.js runtime automatically.

1. Push this repo to GitHub.
2. On app.netlify.com, choose **Add new site** -> **Import an existing project** -> GitHub -> pick the repo.
3. Keep branch `main`, build command `npm run build`, no manual publish directory, then **Deploy**.
4. Optionally add `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` in Site configuration -> Environment variables.

CLI alternative: `npm install -g netlify-cli`, then `netlify login`,
`netlify init` and `netlify deploy --build --prod`.

## Sample data

Use "Load sample data" on the Setup tab to load 15 made-up expenses matching the
demo story: Rs 3,000 pocket money, heavy spending, Rs 500 savings target.

> Demo uses made-up data. Not financial advice.
