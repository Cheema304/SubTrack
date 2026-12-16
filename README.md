# SubTrack — Subscription & Recurring Expense Manager

A frontend web application that helps individuals organise recurring subscriptions, monitor estimated recurring expenditure, track upcoming renewal dates and understand spending patterns.

---

## Assessment information

| Field | Detail |
|---|---|
| Unit | ICT930 — Advanced Web Application Development |
| Course | Master of Information Technology |
| Semester | Semester 2, 2026 |
| Assessment | Assignment 2 — Frontend Design Overview |
| Weighting | 35% |
| Deadline | Friday, 18 December 2026, 11:59 PM |

---

## Team members

| Name | Student ID | Role |
|---|---|---|
| Muhammad Abdullah | CIHE250327 | Frontend Architect & Dashboard Developer |
| Manu | CIHE250963 | Subscription Management & Functionality Developer |
| Sonam Tobgay | CIHE251096 | Renewal Management, Preferences & Deployment Developer |

---

## Technology stack

- **React 18** with functional components and hooks
- **Vite 6** — development server and production build
- **React Router 6** — client-side routing
- **React Context API + useReducer** — shared state management
- **Recharts** — dashboard and analytics visualisations
- **Lucide React** — icon set
- **CSS custom properties** — design token system
- **LocalStorage** — client-side persistence
- **Vitest + React Testing Library** — automated tests
- **ESLint + Prettier** — code quality tooling

---

## Prerequisites

- Node.js 18+
- npm 9+

## Installation

```bash
npm install
```

## Commands

```bash
npm run dev          # start development server
npm run build        # production build
npm run preview      # preview production build
npm run test         # run all tests (single pass)
npm run test:watch   # tests in watch mode
npm run lint         # run ESLint
npm run lint:fix     # auto-fix lint issues
npm run format       # apply Prettier formatting
npm run format:check # check formatting only
```

---

## Application features

### Shared foundation (Muhammad Abdullah)
- Design token system, global styles and reusable UI component library (Button, form fields, SummaryCard, PageHeader, ConfirmationDialog, feedback states)
- Application shell with desktop sidebar and responsive mobile navigation
- Client-side routing for all pages, including a Not Found page
- Subscription seed data (15 illustrative records) loaded asynchronously via the Fetch API
- Shared subscription state (`useSubscriptions()`) and preferences state (`usePreferences()`) with LocalStorage persistence
- Calculation, date and currency utilities for recurring expenditure

### Dashboard (Muhammad Abdullah) — `/`
- Monthly/annual spend estimates, active subscription count and upcoming renewal count
- Spending-by-category bar chart with textual alternative
- Upcoming renewals preview and recently added subscriptions table

### Spending Analytics (Muhammad Abdullah) — `/analytics`
- Monthly/annual view toggle, category bar chart, expenditure distribution donut chart
- Subscriptions ranked by monthly equivalent cost
- Category breakdown table with clickable filtering

### Subscription management (Manu) — `/subscriptions`
- Subscription list with summary counts (total, active, paused, cancelled)
- Instant search plus category, status and billing-frequency filters, seven sort modes, and a clear-filters action
- Add (`/subscriptions/new`), edit (`/subscriptions/:id/edit`) and details (`/subscriptions/:id`) pages sharing one reusable form component with inline validation and a live cost preview
- Pause, reactivate and cancel actions, and deletion with confirmation — all persisted through shared state

### Renewals (Sonam Tobgay) — `/renewals`
- Renewal summaries: overdue, due today, next 7 days and next 30 days
- Search, timeframe and category filters with sorting and grouped display by urgency
- Mark-as-renewed action that advances the renewal date by one billing cycle, with confirmation and feedback

### Settings (Sonam Tobgay) — `/settings`
- Default sorting and renewal reminder window preferences, saved through shared preferences state
- JSON export of current subscriptions and preferences
- Restore demo data and restore default preferences, each behind confirmation

---

## Route ownership

| Route | Page | Owner |
|---|---|---|
| `/` | Dashboard | Muhammad Abdullah |
| `/analytics` | Spending Analytics | Muhammad Abdullah |
| `*` | Not Found | Muhammad Abdullah |
| `/subscriptions` | My Subscriptions | Manu |
| `/subscriptions/new` | Add Subscription | Manu |
| `/subscriptions/:id` | Subscription Details | Manu |
| `/subscriptions/:id/edit` | Edit Subscription | Manu |
| `/renewals` | Upcoming Renewals | Sonam Tobgay |
| `/settings` | Settings | Sonam Tobgay |

All routes are implemented.

---

## Project structure

```
subtrack/
├── public/
│   ├── data/subscriptions.json   # 15 illustrative seed records
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/                   # shared UI primitives
│   │   ├── layout/               # AppLayout, Sidebar, MobileNavigation
│   │   └── feedback/             # loading, error, empty, toast states
│   ├── context/                  # Subscription and Preferences contexts
│   ├── features/
│   │   ├── dashboard/           # dashboard charts and previews
│   │   ├── analytics/            # analytics charts and tables
│   │   ├── subscriptions/        # form, validation, filters
│   │   ├── renewals/             # renewals styles
│   │   └── settings/             # settings styles
│   ├── pages/                    # route-level page components
│   ├── services/                 # seed data loading, LocalStorage service
│   ├── utils/                    # currency, dates, calculations, renewals, export
│   ├── constants/                # categories, frequencies, statuses, storage keys
│   ├── styles/                   # tokens, reset, global styles
│   ├── tests/                    # automated tests
│   ├── App.jsx                   # route definitions
│   └── main.jsx                  # entry point
├── vercel.json                   # SPA routing configuration for deployment
├── package.json / package-lock.json
├── vite.config.js / eslint.config.js / .prettierrc
└── index.html
```

---

## Data loading and persistence

1. On first load the app checks LocalStorage (`subtrack.subscriptions.v1`).
2. If nothing is stored, it fetches `/data/subscriptions.json`, converts relative renewal offsets into calendar dates, and saves the result.
3. Subsequent visits restore from LocalStorage, so stored renewal dates persist across refreshes.
4. Preferences persist under `subtrack.preferences.v1`. Corrupted stored JSON is discarded gracefully rather than crashing the app.

All amounts are stored and displayed in AUD. Monthly and annual figures are labelled as estimates. The application is frontend-only — no backend, authentication or payment processing.

---

## Testing

The test suite covers recurring-cost calculations, date handling, seed data loading, LocalStorage behaviour, shared state operations, renewal date advancement, form validation, and page-level interactions for the subscriptions, renewals and settings pages. Run `npm run test` for a single-pass run.

---

## Repository

- GitHub URL: [pending publication](https://github.com/Cheema304/SubTrack/tree/master)
- Public deployment URL: pending deployment

Deployment is prepared for Vercel: `npm run build` produces the `dist/` output and `vercel.json` rewrites all non-asset paths to `index.html` so client-side routes survive direct URL access and refreshes.

---

## AI assistance

This project was developed with AI assistance (Kiro) under each member's direction and review. All code has been reviewed by the contributing students and must be understood before submission.
