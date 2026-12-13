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
- **Lucide React** — consistent icon set
- **CSS custom properties** — design token system
- **LocalStorage** — client-side persistence
- **Vitest + React Testing Library** — automated tests
- **ESLint + Prettier** — code quality tooling

---

## Prerequisites

- Node.js 18+ 
- npm 9+

---

## Installation

```bash
npm install
```

---

## Development commands

```bash
# Start development server
npm run dev

# Run production build
npm run build

# Preview production build
npm run preview

# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run linter
npm run lint

# Auto-fix lint issues
npm run lint:fix

# Check formatting
npm run format:check

# Apply formatting
npm run format
```

---

## Current application features (Muhammad Abdullah — implemented)

- React + Vite project with ESLint and Prettier configured
- Design token system (`src/styles/tokens.css`) — colours, typography, spacing, radii
- CSS reset and global styles
- Reusable UI component library: Button, IconButton, InputField, SelectField, TextareaField, SearchInput, StatusIndicator, SummaryCard, PageHeader, SectionHeader, ConfirmationDialog
- Feedback components: LoadingState, ErrorState, EmptyState, ToastNotification
- Application shell with sticky desktop sidebar (232px) and responsive mobile navigation
- Full client-side routing — all routes registered
- **Dashboard page** (`/`) — spending metrics, category bar chart, upcoming renewals preview, recently added table
- **Spending Analytics page** (`/analytics`) — monthly/annual toggle, category bar chart, donut distribution chart, ranked subscription table, category breakdown table with clickable filter
- **Not Found page** (`*`)
- 15-record illustrative subscription seed dataset loaded asynchronously via Fetch API
- Subscription Context with `useSubscriptions()` hook exposing all CRUD operations
- Preferences Context with `usePreferences()` hook
- LocalStorage persistence with namespaced keys and corruption handling
- Shared calculation utilities: annual/monthly costs, category aggregation, upcoming renewals, ranking
- Date utilities: local-time parsing (timezone-safe), relative renewal labels, urgency classification
- Currency formatting utilities (AUD)
- 161 automated tests across 7 test files — all passing
- Responsive layouts tested at 320px, 375px, 390px, 768px, 1024px and 1440px
- Accessibility: semantic HTML, skip link, ARIA landmarks, keyboard navigation, focus indicators, screen reader alternatives for charts

---

## Planned features (pending team implementation)

| Feature | Assigned to |
|---|---|
| My Subscriptions page | Manu (CIHE250963) |
| Add / Edit subscription forms | Manu (CIHE250963) |
| Subscription details page | Manu (CIHE250963) |
| Search, filter, sort controls | Manu (CIHE250963) |
| Delete and status-change controls | Manu (CIHE250963) |
| Upcoming Renewals page | Sonam Tobgay (CIHE251096) |
| Mark-as-renewed functionality | Sonam Tobgay (CIHE251096) |
| Settings page and preferences UI | Sonam Tobgay (CIHE251096) |
| JSON export | Sonam Tobgay (CIHE251096) |
| Public deployment | Sonam Tobgay (CIHE251096) |

---

## Route ownership

| Route | Page | Owner | Status |
|---|---|---|---|
| `/` | Dashboard | Muhammad Abdullah | Implemented |
| `/analytics` | Spending Analytics | Muhammad Abdullah | Implemented |
| `*` | Not Found | Muhammad Abdullah | Implemented |
| `/subscriptions` | My Subscriptions | Manu | Placeholder |
| `/subscriptions/new` | Add Subscription | Manu | Placeholder |
| `/subscriptions/:id` | Subscription Details | Manu | Placeholder |
| `/subscriptions/:id/edit` | Edit Subscription | Manu | Placeholder |
| `/renewals` | Upcoming Renewals | Sonam Tobgay | Placeholder |
| `/settings` | Settings | Sonam Tobgay | Placeholder |

---

## Project structure

```
subtrack/
├── public/
│   ├── data/
│   │   └── subscriptions.json     # 15 illustrative seed records
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/                    # Shared UI primitives
│   │   ├── layout/                # AppLayout, Sidebar, MobileNavigation
│   │   └── feedback/              # LoadingState, ErrorState, EmptyState, Toast
│   ├── context/
│   │   ├── SubscriptionContext.jsx
│   │   ├── subscriptionReducer.js
│   │   └── PreferencesContext.jsx
│   ├── features/
│   │   ├── dashboard/             # Dashboard feature components
│   │   └── analytics/             # Analytics feature components
│   ├── hooks/                     # Custom hooks (available for team use)
│   ├── pages/                     # Route-level page components
│   ├── services/
│   │   ├── subscriptionService.js # Async seed data loading
│   │   └── storageService.js      # LocalStorage read/write
│   ├── utils/
│   │   ├── currency.js
│   │   ├── dates.js
│   │   └── subscriptionCalculations.js
│   ├── constants/
│   │   └── subscription.js        # Categories, frequencies, statuses, storage keys
│   ├── styles/
│   │   ├── tokens.css             # Design tokens (all CSS variables)
│   │   ├── reset.css
│   │   └── global.css
│   ├── tests/                     # All test files
│   ├── App.jsx                    # Route definitions
│   └── main.jsx                   # Entry point
├── docs/                          # Architecture and integration docs
├── screenshots/
│   └── muhammad/
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── package.json
├── package-lock.json
├── vite.config.js
└── index.html
```

---

## Shared state overview

```js
const {
  subscriptions,       // Array — all subscription records
  loading,             // boolean — initial load in progress
  error,               // string | null — load failure message
  addSubscription,     // (data) => void
  updateSubscription,  // (id, changes) => void
  deleteSubscription,  // (id) => void
  setSubscriptionStatus, // (id, status) => void
  resetSubscriptions,  // () => Promise<void>
  retryLoad,           // () => void
} = useSubscriptions()
```

```js
const {
  preferences,         // { currency, defaultSort, reminderWindowDays }
  updatePreferences,   // (partial) => void
  resetPreferences,    // () => void
} = usePreferences()
```

See `docs/Integration_Guide.md` for the full API with examples.

---

## Data loading

1. On first load, checks LocalStorage for `subtrack.subscriptions.v1`.
2. If absent, fetches `/data/subscriptions.json` via the Fetch API.
3. Seed records use `renewalOffsetDays` to generate calendar-relative `nextRenewalDate` values.
4. Normalised records are stored in LocalStorage and in React state.
5. Subsequent loads restore from LocalStorage — seed dates do not change on refresh.

---

## Persistence

- Subscriptions: `subtrack.subscriptions.v1`
- Preferences: `subtrack.preferences.v1`
- Corrupted or missing values are handled gracefully — the app falls back to in-memory state with a warning.
- Intentionally empty arrays (`[]`) are distinguished from missing data (`null`).

---

## Design principles

- Neutral grayscale palette with restrained amber/ochre accent (`#946a24`)
- System sans-serif font stack — no external font dependencies
- Consistent 4/8/12/16/20/24/32/40px spacing scale
- 6–10px border radii on interactive elements
- Accessible colour contrast (WCAG 2.2 AA target)
- No gradients, glassmorphism, decorative blobs or oversized headings
- Charts use charcoal, grey, and ochre only

---

## Accessibility considerations

- Skip-to-content link on every page
- Semantic HTML landmarks (`<main>`, `<nav>`, `<aside>`, `<header>`)
- Correct heading hierarchy (h1 → h2 → h3)
- All icon-only buttons have `aria-label`
- Form controls use associated `<label>` elements
- Error messages associated via `aria-describedby`
- Visible focus indicators (2px ochre outline)
- Charts have `aria-hidden="true"` with textual `sr-only` summaries
- Mobile navigation traps focus and responds to Escape key
- Reduced-motion support via `prefers-reduced-motion`

---

## Known limitations

- All amounts are stored and displayed in AUD. No real currency conversion is implemented.
- Monthly and annual figures are estimates — clearly labelled as such.
- The application is frontend-only. No backend, authentication or real payment data.
- Recharts produces a large bundle chunk. Dynamic imports can be introduced if bundle size becomes a concern.
- React Router v6 future-flag warnings appear in test output — these are advisory, not errors.
- Screenshots require a running browser session — pending capture.

---

## Instructions for Manu (Subscription Management)

1. Run `npm install && npm run dev` to start the application.
2. Read `docs/Integration_Guide.md` before implementing.
3. Replace placeholder files in `src/pages/` for your routes: `SubscriptionsPage.jsx`, `AddSubscriptionPage.jsx`, `EditSubscriptionPage.jsx`, `SubscriptionDetailsPage.jsx`.
4. Use `useSubscriptions()` from `src/context/SubscriptionContext.jsx` for all data operations.
5. Use shared components from `src/components/ui/` for forms and buttons.
6. Follow the design token system in `src/styles/tokens.css`.
7. Add your tests in `src/tests/`.

## Instructions for Sonam Tobgay (Renewals, Settings & Deployment)

1. Replace placeholder files: `RenewalsPage.jsx` and `SettingsPage.jsx`.
2. Use `upcomingRenewals()` from `src/utils/subscriptionCalculations.js` for the renewals list.
3. Use `updateSubscription(id, { nextRenewalDate })` to implement mark-as-renewed (advance the date yourself using the billing frequency — the state infrastructure accepts any valid date string).
4. Use `usePreferences()` from `src/context/PreferencesContext.jsx` for settings controls.
5. Use `resetSubscriptions()` for the data reset button.
6. Configure `vite.config.js` for your deployment target.
7. See `docs/Integration_Guide.md` for the full API.

---

## Repository

- GitHub URL: Pending publication
- Public deployment URL: Pending deployment (Sonam Tobgay)

---

## AI assistance

This project was developed with AI assistance (Kiro). See `docs/AI_Assistance_Log.md` for details. All code has been reviewed and must be understood by the contributing student before submission.
