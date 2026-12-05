/* ==========================================================================
   FINORA Cashflow Module – Interactive Cashflow Chart & Period Switching
   ========================================================================== */

import { getState } from '../utils/storage.js?v=2';
import { getCashflowSeries, getTotalBalance } from '../utils/calculations.js';
import { formatWholeCurrency } from '../utils/currency.js?v=2';
import { renderCashflowBarChart } from '../components/chart-manager.js';

let currentPeriod = 'year';

export function renderCashflowPanel(period = currentPeriod) {
  currentPeriod = period;
  const state = getState();
  const series = getCashflowSeries(state.transactions, period);
  const totalBalance = getTotalBalance(state.accounts, state.transactions);

  const totalEl = document.getElementById('cashflow-total-balance');
  if (totalEl) {
    totalEl.textContent = formatWholeCurrency(totalBalance);
  }

  renderCashflowBarChart('cashflow-chart', series);
}
