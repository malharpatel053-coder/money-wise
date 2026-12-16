# MoneyWise — Pocket Money & Savings Tracker

**MoneyWise** is a responsive, browser-based pocket money and savings tracker built for students to record income and daily expenses in INR (`₹`), separate **Needed** essentials from **Not Needed** impulse purchases, track a live **Saver Credit Score (`300–900`)**, and reach dated savings goals across desktop and mobile screens.

> **No Login or Backend Database Required:** MoneyWise opens straight into the live tracker. All transactions, savings goals, and monthly budgets persist automatically in your browser's `localStorage`, so anyone with the link can use it immediately with zero setup or account credentials.

---

## Screenshots

### Desktop View (`1440×900`)

![MoneyWise Desktop Dashboard — Summary KPIs, Smart Alerts, and Goal Meeting Meter](docs/screenshots/desktop-dashboard.png)

![MoneyWise Desktop Charts & Vibe Board — Category Donut, 7-Day Cashflow, and Meme Board](docs/screenshots/desktop-charts-history.png)

### Mobile View (`390×844`)

| Mobile Overview & Smart Alerts | Mobile Saver Credit Score (`300–900`) |
| :---: | :---: |
| ![MoneyWise Mobile Dashboard](docs/screenshots/mobile-dashboard.png) | ![MoneyWise Mobile Saver Credit Score](docs/screenshots/mobile-saver-score.png) |

---

## Features

- **Zero-Friction Access & Browser Persistence**: Opens directly into the tracker with deterministic fictional sample student data (`₹2,200` received, `₹1,300` spent, `₹900` balance) and saves every change synchronously to `localStorage` (including on `pagehide` and `beforeunload`). Includes **Reset Sample Data** and **Clear All Entries** controls in the footer.
- **Add, Edit & Delete Entries (F1–F3)**:
  - Log **Money In** (`Pocket Money`, `Allowance / Chores`, `Gift / Bonus`, `Part-time / Tutoring`, `Other Income`) or **Money Out** (`Food & Snacks`, `Travel`, `Books & Stationery`, `Miscellaneous`, `Entertainment`, `Supplies & Tech`, `Other Expense`).
  - Tag every expense as **Needed** or **Not Needed** (impulse check) with a quick-add numeric keypad (`Add Money`) or full entry modal (`Add Entry` / `Withdraw / Spend`).
  - Strict validation rejects blank fields, zero/negative numbers, impossible calendar dates (e.g., `Feb 30`), and future transaction dates.
- **Search, Filter & CSV Export (F4)**: Filter transaction history by keyword search, type (`All`, `Money In`, `Money Out`), category, or date preset (`All Time`, `This Week`, `This Month`, `Custom Dates`), and export filtered records to `.csv`.
- **Goal Meeting Meter, Charts & Saver Credit Score (F5)**:
  - **One Thing I Want**: Track exact target price, target date, daily savings pace, 60-tick radial ring, Goal Meeting Meter, monthly budget bar, and savings milestones.
  - **Spending by Category & 7-Day Cashflow**: Interactive donut chart (click any slice/row to filter history) and 7-day Money In vs Money Out bar chart (`today` + prior 6 days).
  - **Saver Credit Score (`300–900`)**: Animated credit-score-style gauge driven by goal closeness, Needed vs impulse spend share, monthly budget discipline, and no-spend streak.
- **Smart Alerts & Meme Feedback (F6)**:
  - Live alerts calculate daily savings pace (`"Save ₹55 a day to reach your goal in 20 days."`), top category share (`"Food & Snacks is 45% of your spending (₹585)."`), 7-day cashflow totals, and inactivity nudges.
  - Contextual **Vibe Check & Meme Board** plus instant meme reaction modals appreciating **Needed** expenses and warning against **Not Needed** impulse buys.
- **Optional AI Money Coach**: Includes an optional server-side `/api/coach` endpoint powered by Gemini when `GEMINI_API_KEY` is configured in environment variables; all core tracking, charts, Saver Score, and alerts work 100% offline in the browser without any API key.

---

## AI Tools, App Builders & Libraries Used (Disclosure)

In accordance with competition transparency guidelines, all AI tools, builders, libraries, and assets used to build and verify MoneyWise are listed below:

| Category | Tool / Library | Purpose |
| :--- | :--- | :--- |
| **App Builder & AI Assistant** | Google AI Studio Build | Application architecture, coding, UI design, and iterative debugging |
| **AI Models & SDK** | Gemini (`gemini-4-hydrogen`) via `@google/genai` (`^2.4.0`) | Optional server-side `/api/coach` personalized savings tips |
| **AI Image Generation** | Gemini Image Generation | Custom illustrated meme artwork in `src/assets/images/` |
| **Frontend Framework** | React (`^19.0.1`), React DOM (`^19.0.1`), TypeScript (`^7.0.2`) | Component architecture and static type safety |
| **Styling & Icons** | Tailwind CSS v4 (`^4.3.3`), `@tailwindcss/vite`, Lucide React (`^0.546.0`) | Smoked dark-glass responsive UI and crisp vector iconography |
| **Typography** | Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) | Display headings, readable body copy, and tabular numeric metrics |
| **Build & Dev Server** | Vite (`^8.3.0`), `@vitejs/plugin-react`, Express (`^4.21.2`), `tsx`, `dotenv` | Fast frontend bundling, static preview, and optional `/api/coach` proxy |
| **Testing & Verification** | Node.js `node:test`, Playwright CLI / Headless Chromium | Unit tests for financial math/validation and desktop/mobile browser checks |

---

## Project Folder Structure

```text
moneywise-tracker/
├── docs/
│   └── screenshots/                # Desktop & mobile screenshots for documentation
│       ├── desktop-dashboard.png
│       ├── desktop-charts-history.png
│       ├── mobile-dashboard.png
│       └── mobile-saver-score.png
├── src/
│   ├── assets/images/              # Meme illustrations for Vibe Board & reaction modals
│   ├── components/                 # Modular React UI components
│   │   ├── ExpenseMemeModal.tsx
│   │   ├── GoalAndBudgetCard.tsx
│   │   ├── GoalEditorModal.tsx
│   │   ├── MemeVibeBoard.tsx
│   │   ├── MoneyCoachCard.tsx
│   │   ├── QuickKeypadSheet.tsx
│   │   ├── SaverScoreCard.tsx
│   │   ├── SmartAlertsSection.tsx
│   │   ├── SpendingCharts.tsx
│   │   ├── SummaryMetrics.tsx
│   │   ├── TopNav.tsx
│   │   ├── TransactionFormModal.tsx
│   │   └── TransactionHistory.tsx
│   ├── types/
│   │   └── finance.ts              # TypeScript domain models & category constants
│   ├── utils/
│   │   ├── dates.ts                # Local ISO date helpers & calendar validation
│   │   ├── finance.ts              # Totals, Saver Score, alerts, filters, CSV export
│   │   ├── finance.test.ts         # Deterministic unit tests (node:test)
│   │   ├── storage.ts              # localStorage persistence & fictional seed data
│   │   └── vibes.ts                # Vibe status, meme cards, and keypad state logic
│   ├── App.tsx                     # Main dashboard orchestration
│   ├── index.css                   # Tailwind CSS v4 theme & surface tokens
│   └── main.tsx                    # React entry point
├── .env.example                    # Safe placeholder env template (no real secrets)
├── .gitignore                      # Excludes node_modules, dist, .env*, and temp files
├── index.html                      # Document metadata & Google Fonts
├── package.json                    # Dependencies & npm scripts
├── server.ts                       # Optional Express + Vite server for /api/coach
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite configuration
```

---

## Data, Privacy & Security

- **Local-Only Storage**: User entries are saved solely in browser `localStorage` (`moneywise_transactions_v1`, `moneywise_goal_v1`, `moneywise_budget_v1`). No user accounts, passwords, or external databases are used.
- **No Committed Secrets**: `.gitignore` excludes `.env`, `.env.*`, `node_modules/`, `dist/`, `.playwright-cli/`, and `.aistudio/`. Only `.env.example` (containing placeholder variable names) is tracked.
- **Safe Sample Data**: Default seed records represent fictional student pocket money transactions only.

---

## Getting Started

### Prerequisites

- **Node.js** `v20+` and **npm**

### 1. Install Dependencies

```bash
npm install
```

### 2. Run as Clean Static Frontend (No Backend or API Key Needed)

```bash
npm run build
npm run preview
```

Then open the printed local URL in your browser. All core features (entries, validation, filters, CSV export, charts, Goal Meeting Meter, Saver Score, smart alerts, and meme feedback) run 100% client-side.

### 3. Run Development Server (Includes Optional AI Money Coach)

```bash
npm run dev
```

Open `http://localhost:3000`. To enable the optional **AI Money Coach** card (`/api/coach`), create a local `.env` file (gitignored) based on `.env.example` and add your `GEMINI_API_KEY`.

### 4. Run Tests & Type Checks

```bash
npm run lint
npx tsx --test src/utils/finance.test.ts
```

---

## GitHub & Submission Checklist

- [x] **Public Repository**: Set repository visibility to **Public** on GitHub so judges can review all code and `README.md`.
- [x] **Clean Secrets Hygiene**: Verified zero `.env` files, API keys, or credentials are committed.
- [x] **Responsive Desktop & Mobile Screenshots**: Included in `docs/screenshots/` and embedded above.
- [x] **Full AI & Library Disclosure**: Documented in this `README.md`.
- [ ] **Final Pre-Submit Check**: Open the public GitHub repository URL and live app URL in an incognito/private browser window alongside your 2–3 minute demo video before the **19 December 2026, 11:59 PM IST** deadline.
