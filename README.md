# Nexus Analytics

A modern, production-grade SaaS Business Intelligence & Data Management platform built with React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, TanStack Table, Recharts, and Mock Service Worker (MSW).

> **Live Demo:** [https://dennew052.github.io/nexus-analytics/](https://dennew052.github.io/nexus-analytics/)

---

## Screenshots

<table>
  <tr>
    <td align="center"><strong>Overview Dashboard (Light)</strong></td>
    <td align="center"><strong>Analytics & Cohorts (Dark)</strong></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/74b60233-1f3f-4b50-b2d2-cf8748477ebe" width="100%"></td>
    <td><img src="https://github.com/user-attachments/assets/472978e7-cf66-41e7-876a-78cc6dabf105" width="100%"></td>
  </tr>
</table>

---

## Features

- **Overview Dashboard**
  - Interactive Date Range Picker (`7d`, `30d`, `90d`, `12m`, and custom date range) with automatic period-over-period KPI recalculation
  - 4 KPI cards with Recharts sparklines (`Total Revenue`, `Total Users`, `Conversion Rate`, `Average Order Value`)
  - Interactive Revenue Chart with Daily / Weekly / Monthly granularity and previous-period comparison toggle
  - Revenue by Category donut chart, Top Products list, Recent Transactions table, and live Activity Feed
  - One-click CSV report export
- **Analytics**
  - 6 interactive Recharts visualizations: Revenue & Orders Trend, User Growth, Traffic Sources, Conversion Funnel, Geographic Distribution, and Top Product Performance
  - Category and period filters + CSV export
- **Users Management**
  - Powered by TanStack Table with server-side pagination, sorting, debounced search, role/status filtering, and multi-row selection
  - Full CRUD (Create, Edit, Delete, Bulk Delete) with React Hook Form + Zod validation
  - Dedicated User Details page with activity metrics and transaction history
  - CSV export for filtered user lists
- **Transactions**
  - Full transactions ledger with search, status filter, date range filter, min/max amount filter, sorting, and CSV export
  - Transaction Details page with itemized order breakdown, status history timeline, and status/refund actions
- **Settings**
  - 4 tabs: Profile, Appearance, Notifications, and Preferences
  - Persisted Light / Dark / System theme switching without page reload
  - Persisted localization (`English` and `Русский`) via `i18next`
  - Default currency, date format, and dashboard period preferences
- **Client-Side Mock API**
  - Deterministic Faker.js seed (`120` users, `320` transactions, `24` products, activity feed) served via Mock Service Worker (MSW) — zero backend or API keys required

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Core | React 19, TypeScript (strict mode), Vite |
| Routing | React Router v7 (`HashRouter` for GitHub Pages) |
| Styling | Tailwind CSS v4, CSS Variables Design System, Lucide React |
| State Management | Zustand (persisted UI & user settings), TanStack Query v5 |
| Tables & Forms | TanStack Table v8, React Hook Form, Zod |
| Charts | Recharts v3 |
| Mock API & Data | Mock Service Worker (MSW v2), Faker.js |
| Internationalization | i18next, react-i18next (`en`, `ru`) |
| Testing | Vitest, React Testing Library, Playwright |
| Code Quality | ESLint v9, Prettier |

---

## Architecture

The codebase follows a **feature-based architecture** with clear separation of concerns:

```text
src/
├── app/            # Application shell, layouts (Sidebar, Header), providers, router
├── entities/       # Domain models & TypeScript types (user, product, transaction)
├── features/       # Business features (dashboard, analytics, users, transactions, settings, theme)
├── i18n/           # i18next config and EN/RU locale dictionaries
├── mocks/          # Deterministic Faker.js seed data and MSW request handlers
├── pages/          # Route-level page components (lazy-loaded)
├── shared/         # Reusable UI kit, API client, hooks, and utilities
├── styles/         # Global styles and CSS variable tokens (light/dark)
└── test/           # Unit, component, and integration tests (Vitest + RTL)
e2e/                # End-to-end Playwright specs
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit, component, and integration tests |
| `npm run test:coverage` | Run Vitest with V8 coverage report |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run format` | Format source files with Prettier |

---

## Deployment to GitHub Pages

The repository includes a pre-configured GitHub Actions workflow at `.github/workflows/deploy.yml`:

1. Push the repository to GitHub (`main` branch).
2. Go to **Settings -> Pages -> Build and deployment** and select **GitHub Actions** as the source.
3. Every push to `main` automatically runs `lint`, `typecheck`, `test`, `build`, and deploys `dist/` to GitHub Pages.

`vite.config.ts` uses `base: './'` and `AppRouter.tsx` uses `HashRouter`, ensuring all routes and `public/mockServiceWorker.js` work out of the box on any GitHub Pages subpath.

---

## Technical Decisions

- **HashRouter + Relative Base (`./`)**: Guarantees zero-configuration routing and asset loading on GitHub Pages subpaths without server-side rewrite rules.
- **MSW in Production Demo Mode**: Service Worker intercepts `/api/*` requests directly in the browser so network calls, loading states, mutations, and error handling behave like a real SaaS backend.
- **CSS Variables Theme System**: Semantic tokens (`--bg-surface`, `--text-primary`, `--color-primary`, etc.) power both Tailwind utilities and Recharts SVG styling cleanly across Light, Dark, and System themes.

## Known Limitations

- Data is stored in-memory within the MSW worker and resets to the deterministic seed on full page reload.
- Authentication is simulated as a demo workspace profile (no external auth provider).
