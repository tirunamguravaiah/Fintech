<<<<<<< HEAD
# FINORA — Premium Financial Analytics & Money Management Dashboard

FINORA is a frontend-only, multi-page financial analytics and personal money management web application built with **HTML5**, **CSS3**, **Vanilla JavaScript (ES6+ Modules)**, **Chart.js**, **GSAP**, **Lucide Icons**, **Day.js**, and **SweetAlert2**.

> **Portfolio Demonstration Notice:** FINORA is a client-side portfolio project using fictional demo data persisted in `localStorage`. It does not connect to real banking APIs or production authentication servers.

## Features

- **Overview Bento Dashboard (`index.html`)**: Personal balance hero, Transfer & Add Transaction actions, Fiat & Reserve mini-widgets, 2x2 summary KPIs, Net Worth donut chart, Balance & bank cards with copy-to-clipboard, wide Cashflow visualization, Recent Transactions table, and a rule-based local AI Assistant with an animated green orb.
- **Transactions & Activity (`pages/transactions.html`, `pages/activity.html`)**: Full CRUD (Add, Edit, Delete, View Details), search, type/category/status filters, sortable columns, pagination, and CSV export.
- **Financial Analytics (`pages/analytics.html`)**: Dynamic Chart.js charts (Income vs Expenses, Category-wise Spending, Spending Trend, Net Worth Allocation) with Weekly, Monthly, Quarterly, Yearly, and Custom date range filters.
- **Budget Management (`pages/budgets.html`, `pages/manage.html`)**: Category spending limits, progress indicators, and non-duplicate threshold alerts (50%, 75%, 90%, 100%).
- **Savings Goals (`pages/savings.html`, `pages/program.html`)**: Goal tracking, contribution logging, contribution history, and completion badges.
- **Accounts (`pages/account.html`)**: Profile summary, linked demo bank cards with masked numbers, and account linking.
- **Reports (`pages/reports.html`)**: Monthly, Income, Expense, Budget, and Savings reports with CSV export and print-friendly layout.
- **Settings (`pages/settings.html`)**: Profile editing, Light/Dark theme, display currency (`USD`, `INR`, `EUR`, `GBP` via `Intl.NumberFormat` without altering stored values), date format, notification preferences, JSON backup export, and demo data reset.

## Local Execution

Because FINORA uses ES6 JavaScript modules (`type="module"`), serve the project over HTTP rather than opening `index.html` via `file://`:

```bash
# Option 1: Python built-in server
python -m http.server 8080

# Option 2: Node.js serve
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Deployment

Deploy as a static site to **GitHub Pages**, **Netlify**, **Vercel**, or **Cloudflare Pages** by pointing the publish directory to the repository root (`/`). No build step is required.
=======
# Fintech
>>>>>>> 06460bcf2b4e9c316d2c15dbfba99579da25aa2e
