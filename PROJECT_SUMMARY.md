# FINORA — Project Summary

**FINORA** is a client-side personal financial ledger and analytics dashboard built with vanilla HTML, CSS, and modular ES6 JavaScript. It runs entirely in the browser with no backend required, persisting all accounts, transactions, budgets, savings goals, and preferences in `localStorage`.

---

## 1. Whole Project Overview

### Core Capabilities
- **Overview Dashboard (`index.html`)**: Displays total balance, monthly net cashflow, spending, income, business revenue, a net worth doughnut breakdown, linked bank/payment cards, a 7-period cashflow bar chart, recent transactions, and a rule-based local ledger assistant.
- **Transactions & Activity (`pages/transactions.html`, `pages/activity.html`)**: Full CRUD for income and expense records, internal account transfers, live search, filtering by type/category/status, column sorting, pagination (`8` items per page), and CSV export.
- **Financial Analytics (`pages/analytics.html`)**: Period-filtered (`Weekly`, `Monthly`, `Quarterly`, `Yearly`, and `Custom` date range) KPIs and four Chart.js visualizations: Income vs Expenses Cashflow, Category-Wise Spending, Spending Trend line chart, and Net Worth Allocation.
- **Budgets (`pages/budgets.html`, `pages/manage.html`)**: Category monthly spending limits with live utilization bars and automatic threshold notifications at `50%`, `75%`, `90%`, and `100%`.
- **Savings Goals (`pages/savings.html`, `pages/program.html`)**: Goal tracking with target dates, contribution logging, and per-goal contribution history modals.
- **Accounts & Cards (`pages/account.html`)**: Linked demo payment cards (`VISA` / `Mastercard`) with live calculated balances, card number copy, and profile summary.
- **Reports (`pages/reports.html`)**: Monthly summary, income, expense, budget, and savings progress reports with CSV export and print-ready CSS (`@media print`).
- **Settings (`pages/settings.html`)**: Profile editing, Light/Dark theme switcher, display currency (`INR ₹` default, `USD $`, `EUR €`, `GBP £`), date format selection, notification toggles, JSON backup export, and demo data reset.

### Technical Architecture
| Layer | Location | Purpose |
| --- | --- | --- |
| **Pages** | `index.html`, `pages/*.html` | 11 static HTML pages sharing one app shell (`#finora-topbar`, `#finora-rail`, `#finora-mobile-nav`) |
| **Design System** | `css/variables.css`, `css/themes.css`, `css/global.css`, `css/layout.css`, `css/navigation.css`, `css/dashboard.css`, `css/cards.css`, `css/charts.css`, `css/tables.css`, `css/forms.css`, `css/modals.css`, `css/animations.css`, `css/responsive.css` | 4px spacing grid, stone/graphite neutral ramps, forest-green & lime accents, `Plus Jakarta Sans` + `JetBrains Mono`, light/dark themes, responsive desktop/tablet/mobile layouts |
| **App Entry & Config** | `js/app.js`, `js/config.js` | Page router (`data-page`), currency/date constants, `localStorage` key (`finora_state_v2`) |
| **Modules** | `js/modules/*.js` | Page controllers (`dashboard`, `transactions`, `analytics`, `budgets`, `savings`, `accounts`, `reports`, `settings`, `assistant`, `cashflow`, `navigation`) |
| **Components** | `js/components/*.js` | Reusable `chart-manager`, `transaction-table`, `modal`, `dropdown`, and `notifications` |
| **Data & Utilities** | `js/data/*.js`, `js/utils/*.js` | Demo dataset, category metadata, `localStorage` state bus, `Intl.NumberFormat` currency formatting, calculations, date helpers, validation |
| **External Libraries (CDN)** | Loaded in HTML | `Lucide` (icons), `Chart.js` (charts), `GSAP` (transitions), `Day.js` (dates), `SweetAlert2` (toasts & confirmations) |

---

## 2. Where It Can Be Used

1. **Personal Finance & Household Budgeting**: Individuals tracking monthly income, expenses, category limits, and savings milestones locally on their own device without sharing bank credentials.
2. **Freelancer & Solo-Business Cashflow Tracking**: Tracking client/business revenue alongside personal expenses, exporting CSVs or printing monthly statements for accounting.
3. **Frontend / Fintech Portfolio & UI Prototyping**: Serving as a zero-backend reference dashboard for demonstrating financial UI patterns, responsive layouts, Chart.js integration, and client-side state management.
4. **Offline-First / Privacy-Focused Financial Demos**: Workshops, client pitches, or classrooms where a realistic interactive fintech app is needed without setting up a database, API server, or authentication.

---

## 3. Why It Is Used

- **Zero Setup & Zero Backend**: Runs directly from any static file server (or IDE preview) with all persistence handled by `localStorage` and JSON export/import.
- **Privacy by Default**: Financial entries, budgets, and ledger queries stay in the user's browser; the built-in ledger assistant computes answers locally from the stored dataset.
- **Actionable Visibility**: Combines transaction-level detail, automated budget threshold alerts (`50%`–`100%`), net worth allocation, and multi-period cashflow trends in one consistent workspace.
- **Customizable & Portable**: Supports multiple currencies (`INR`, `USD`, `EUR`, `GBP`), date formats, light/dark modes, CSV exports for spreadsheets, and print-ready statements.
