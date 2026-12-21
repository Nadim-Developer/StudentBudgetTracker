# UI/UX Audit and Redesign: Student Budget Coach

Date: 2026-12-20 / 2026-12-21 · Baseline: commit `f717d47` (branch `main`, clean tree)
Stack at baseline: Next.js 16.5.3 (App Router, Turbopack), TypeScript, Tailwind CSS 4, Recharts 3.
Baseline checks before any change: `tsc --noEmit` clean, 89 tests passing (15 files), production build OK.

## Method

I inspected the whole `src/` tree (app, components, lib), the deployed site
https://studentsbudgetcoach.netlify.app, the Tailwind theme in `globals.css`, and
the component-level class strings for buttons, cards and inputs. The app has no
authentication and no server database (localStorage only), so login/signup
screens were out of scope. The uploaded logo image could not be inspected by me
(images are not readable in this session), so logo work is limited to
integration plumbing; see "Logo integration".

## 1. Findings

| Area | Finding | Severity |
| --- | --- | --- |
| Branding | Header was text-only; PWA icons are generic `₹` SVGs; no logo anywhere | High |
| Visual hierarchy | Home showed 11 equally-weighted cards in one scroll: status, insights and tools all looked the same | High |
| Navigation | Tab icons were text glyphs (`⌂`, `₹`, `⚙`, `?`) with no real iconography | Medium |
| Consistency | Button/card/input classes were re-declared inline in every component; `rounded-xl` vs `rounded-2xl` mixed ad hoc | Medium |
| Typography | Ad-hoc `text-[15px]`, `text-lg`, `text-xl` mixes; no defined scale for display/stat text | Medium |
| Color system | Raw emerald/amber/red/violet classes scattered across ~10 components; no tokens | Medium |
| Crowding | Long single column on mobile; important numbers not visible above the fold | High |
| Dark mode | Text on toned surfaces could disappear (fixed in `61b02b4`); still class-override based, not token based | Medium |
| Toggles | ON/OFF was a text button, ambiguous on small screens (fixed in `61b02b4`, now a real switch) | Low |
| Empty states | Present on Home; Expenses had no guidance when filtered to nothing | Low |
| Accessibility | Inputs labelled, focus-visible ring present; but icon glyphs had no semantics and chart areas had only `aria-label` | Medium |
| Responsive | Desktop had bottom-nav-turned-top-bar and a 2-column layout, but each card kept mobile-sized internals | Low |
| Loading | Skeleton existed, but was single-column regardless of viewport | Low |

### Strengths kept on purpose

- 48px minimum tap targets and a 17px base font.
- Hindi/English dictionary, large-text and high-contrast toggles.
- No `alert()`/`confirm()`: in-page dialogs only.
- All budgeting logic is pure code with 89 unit tests.
- Works fully without an API key.

## 2. Changes implemented

### Design system (new)

- **Tokens** in `globals.css` (`@theme`): one accent (`--color-accent: #047857`),
  accent-soft/strong, surface/canvas/ink colors, `--radius-control`,
  `--radius-card`, `--shadow-card`, `--shadow-float`, `--text-display`,
  `--text-stat`.
- **`src/components/ui.ts`**: the only place button, input, label and card
  classes are defined (`BUTTON.primary/secondary/danger/ghost/icon/chip`,
  `INPUT`, `LABEL`, `CARD`).
- **`src/components/Icon.tsx`**: dependency-free inline SVG icon set (20 icons:
  home, wallet, settings, info, trash, pencil, plus, check, alert, chart, target,
  calendar, flame, download, upload, share, sparkle, message, sun, moon).
- **`src/components/Section.tsx`**: `Section` (consistent titled card with
  optional icon and header action) and `StatTile` (key number tile).
- **`src/components/Logo.tsx`**: renders the official logo from
  `/assets/logo.png` when it exists, with a built-in rupee mark fallback.

### Applied

- Header: `Logo` with subtitle (pocket money + days left), tagline, and a
  calendar-icon date chip on desktop.
- Navigation: real SVG icons in the mobile tab bar and the desktop pill bar.
- Dashboard: `DashboardCards` rebuilt on `StatTile`: four key numbers (spent,
  remaining, savings status, days left) then the budget progress bar.
- Home order now follows hierarchy: alerts → key numbers → insights → streak →
  charts → coach → plan → goals → afford check → what-if → ask coach →
  subscription audit.
- `StreakCard` and `CoachTips` migrated to `Section` (with icons and the shared
  button styles); expense edit/delete now use pencil/trash icons.

## 3. Before / after

| Aspect | Before | After |
| --- | --- | --- |
| Brand mark | Text-only "Student Budget Coach" | Logo component (official asset when added) + subtitle |
| Icons | Text glyphs | 20-icon SVG set |
| Key numbers | Mixed sizes inside one card | Uniform `StatTile` grid with tones and icons |
| Button styles | Inline per file | `BUTTON` tokens in `ui.ts` |
| Card headers | Ad hoc `<h2>` per card | `Section` primitive |
| Home order | Status and tools interleaved | Status → insights → tools → secondary |
| Colors | Raw Tailwind classes | Token layer + intentional tone classes |

Screenshots: not included, because I cannot view or capture rendered images
in this session. The live site can be compared visually:
https://studentsbudgetcoach.netlify.app

## 4. Logo integration

The uploaded logo image could not be read in this session, so I could not
extract or recreate it (and I must not recreate it). The integration is ready:

1. Save the official file as `public/assets/logo.png` (keep its proportions and
   transparency).
2. It appears automatically in the header and anywhere `<Logo />` is used.
3. For the PWA icon, update `src/app/manifest.ts` to point at the same file.

No emoji or generic icon was substituted for the official logo: until the file
exists, the fallback rupee mark is shown.

## 5. Responsive design

- Mobile: single column, bottom tab bar, 48px targets.
- Tablet/desktop (`md+`): top pill tab bar, `max-w-6xl` container, header with date.
- Desktop (`lg`): masonry-style 2-column card flow (`columns-2`) that packs cards
  with a uniform gap and no holes under short cards.
- Charts use `ResponsiveContainer`, so they resize with the card.
- No horizontal overflow: every container is `w-full` inside `max-w-6xl` with
  `px-4`/`md:px-8`.

## 6. Functionality preservation

| Feature | Verified how | Result |
| --- | --- | --- |
| Expense add/edit/delete/undo | typecheck + build + existing logic untouched | OK |
| Budget calculations | 89 unit tests (tips, plan, afford, streaks, forecast, report card...) | 89 passed |
| Charts | Recharts components unchanged apart from wrapper | OK |
| Persistence | `storage.ts` unchanged in this pass | OK |
| AI coach | `/api/coach` route untouched | OK |
| Language/dark/contrast toggles | `DisplaySettings` reworked, same `Preferences` API | OK |

No existing feature was removed.

## 7. Tests and production build

Real results on 2026-12-21 after the changes:

| Command | Result |
| --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | exit 0, no errors |
| `npm test` (vitest) | 15 files, 89 tests, all passed |
| `npm run build` (`next build`) | exit 0, compiled successfully, TypeScript finished |

## 8. Remaining issues

- Dark mode is still implemented with CSS overrides rather than token-based
  surfaces; new components with unusual colors need a dark-mode check.
- The official logo is not yet in the repo (manual step above).
- Hindi coverage: UI labels are translated; generated tip/alert sentences are
  English-only.
- No screenshots could be produced in this session.

## 9. Deployment

Nothing was pushed (the request required approval first). To deploy after review:

```powershell
git add .
git commit -m "UI redesign: design tokens, icon set, primitives"
git push origin main   # Netlify auto-deploys
```
