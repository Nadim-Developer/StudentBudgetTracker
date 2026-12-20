# Student Budget Coach

A mobile-first web app that helps Indian school and college students track pocket
money and build saving habits. Built with Next.js (App Router), TypeScript,
Tailwind CSS and Recharts.

No login, no database: all data stays in your browser's localStorage.

**Live demo:** https://YOUR-DEMO-URL.example _(update after deploy)_

## Features

- **Setup card**: monthly pocket money, savings target and optional per-category limits.
- **Expense tracking**: amount, category (Food, Travel, Entertainment, Subscriptions, Education, Other), note and date, with a deletable list.
- **Dashboard**: total spent, remaining, savings status ("On track" / "Short by Rs X"), days left, budget progress bar (green, amber at 80%, red at 100%).
- **Charts**: donut of spending by category and bars of spending per week (Recharts).
- **Alerts**: banners when a category or the total passes 80% / 100% of its limit.
- **Coach tips**: a rule-based engine that finds your biggest category, compares it to benchmarks (food 35%, travel 15%, entertainment 10%, subscriptions 5%) and gives 3 practical tips with exact rupee amounts.
- **"How can I save Rs 500 this month?"**: a step-by-step cut plan computed from your own spending.
- **Sample data**: 15 made-up expenses to try everything instantly.
- **Reset all data**: in-page confirmation, no browser `alert()`.
- **Optional AI coach**: free-text questions like "Can I afford a Rs 500 movie this week?" when an API key is configured; otherwise rule-based tips.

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
npm test            # vitest: tips engine + savings plan (17 tests)
npm run build       # production build
```

## Screenshots

_Add screenshots here after deploy, e.g. `![Dashboard](./docs/dashboard.png)`._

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
