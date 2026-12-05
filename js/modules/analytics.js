/* ==========================================================================
   FINORA Analytics Module – Dynamic Charts, Trends & Period Filters
   ========================================================================== */

import { getState, subscribeState } from '../utils/storage.js?v=2';
import {
  getSummaryMetrics,
  getCategoryBreakdown,
  getCashflowSeries,
  getNetWorthAllocation,
} from '../utils/calculations.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import {
  renderCashflowBarChart,
  renderCategoryDoughnut,
  renderTrendLineChart,
  renderNetWorthDonut,
} from '../components/chart-manager.js';

let period = 'monthly';
let customStart = null;
let customEnd = null;

export function initAnalyticsPage() {
  bindPeriodControls();
  renderAnalytics();
  subscribeState(() => renderAnalytics());
  window.addEventListener('finora:theme-changed', () => renderAnalytics());
}

function bindPeriodControls() {
  const customWrap = document.getElementById('analytics-custom-range');

  document.querySelectorAll('[data-analytics-period]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-analytics-period]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      period = btn.dataset.analyticsPeriod;
      if (customWrap) {
        customWrap.style.display = period === 'custom' ? 'flex' : 'none';
      }
      renderAnalytics();
    });
  });

  document.getElementById('analytics-start-date')?.addEventListener('change', (e) => {
    customStart = e.target.value;
    renderAnalytics();
  });
  document.getElementById('analytics-end-date')?.addEventListener('change', (e) => {
    customEnd = e.target.value;
    renderAnalytics();
  });
}

function renderAnalytics() {
  const state = getState();
  const metrics = getSummaryMetrics(state.transactions, period === 'custom' ? 'all' : period);
  const cashflow = getCashflowSeries(state.transactions, period, customStart, customEnd);
  const expenseCats = getCategoryBreakdown(state.transactions, 'expense', period, customStart, customEnd);
  const netWorth = getNetWorthAllocation(state.accounts, state.transactions, state.goals);

  setText('ana-income', formatCurrency(metrics.totalIncome));
  setText('ana-spending', formatCurrency(metrics.totalSpending));
  setText('ana-savings-rate', `${metrics.savingsRate.toFixed(1)}%`);
  setText('ana-avg-spend', formatCurrency(metrics.avgSpending));

  renderCashflowBarChart('analytics-cashflow-chart', cashflow);
  renderCategoryDoughnut('analytics-category-chart', expenseCats);
  renderTrendLineChart('analytics-trend-chart', cashflow.labels, cashflow.expense, 'Expenses');
  renderNetWorthDonut('analytics-networth-chart', netWorth.segments);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
