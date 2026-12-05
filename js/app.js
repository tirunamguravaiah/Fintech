/* ==========================================================================
   FINORA App Entrypoint – Page Router & Initialization
   ========================================================================== */

import { initShell } from './modules/navigation.js?v=2';
import { initDashboard } from './modules/dashboard.js?v=2';
import { initTransactionsPage } from './modules/transactions.js?v=2';
import { initAnalyticsPage } from './modules/analytics.js?v=2';
import { initBudgetsPage } from './modules/budgets.js?v=2';
import { initSavingsPage } from './modules/savings.js?v=2';
import { initAccountsPage } from './modules/accounts.js?v=2';
import { initReportsPage } from './modules/reports.js?v=2';
import { initSettingsPage } from './modules/settings.js?v=2';
import { checkBudgetAlerts } from './components/notifications.js?v=2';

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page || 'overview';
  const basePath = document.body.dataset.basePath || './';

  initShell({ activePage: page, basePath });

  switch (page) {
    case 'overview':
      initDashboard();
      break;
    case 'transactions':
    case 'activity':
      initTransactionsPage();
      break;
    case 'analytics':
      initAnalyticsPage();
      break;
    case 'budgets':
    case 'manage':
      initBudgetsPage();
      break;
    case 'savings':
    case 'program':
      initSavingsPage();
      break;
    case 'account':
      initAccountsPage();
      break;
    case 'reports':
      initReportsPage();
      break;
    case 'settings':
      initSettingsPage();
      break;
    default:
      break;
  }

  checkBudgetAlerts();
});
