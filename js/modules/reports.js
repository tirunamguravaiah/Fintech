/* ==========================================================================
   FINORA Reports Module – Monthly, Income, Expense, Budget & Savings Reports
   ========================================================================== */

import { getState, subscribeState } from '../utils/storage.js?v=2';
import {
  getSummaryMetrics,
  getCategoryBreakdown,
  getBudgetUtilization,
} from '../utils/calculations.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import { escapeHTML, exportToCSV } from '../utils/formatters.js';
import { showToast } from '../components/notifications.js';

let activeReportType = 'monthly';

export function initReportsPage() {
  document.querySelectorAll('[data-report-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-report-type]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeReportType = btn.dataset.reportType;
      renderReport();
    });
  });

  document.getElementById('btn-print-report')?.addEventListener('click', () => window.print());
  document.getElementById('btn-export-report-csv')?.addEventListener('click', exportActiveReportCSV);

  renderReport();
  subscribeState(() => renderReport());
}

function renderReport() {
  const state = getState();
  const container = document.getElementById('report-output-container');
  if (!container) return;

  const metrics = getSummaryMetrics(state.transactions, 'month');

  if (activeReportType === 'monthly' || activeReportType === 'expense' || activeReportType === 'income') {
    const type = activeReportType === 'income' ? 'income' : 'expense';
    const breakdown = getCategoryBreakdown(state.transactions, type, 'month');
    const total = breakdown.reduce((s, b) => s + b.amount, 0) || 1;

    container.innerHTML = `
      <div class="grid-3" style="margin-bottom:16px;">
        <div class="panel"><div class="panel__subtitle">Monthly Income</div><div class="kpi-value">${formatCurrency(metrics.totalIncome)}</div></div>
        <div class="panel"><div class="panel__subtitle">Monthly Expenses</div><div class="kpi-value text-danger">${formatCurrency(metrics.totalSpending)}</div></div>
        <div class="panel"><div class="panel__subtitle">Net Savings (${metrics.savingsRate.toFixed(1)}%)</div><div class="kpi-value text-success">${formatCurrency(metrics.totalEarning)}</div></div>
      </div>
      <div class="panel">
        <div class="panel__header">
          <h3 class="panel__title">${activeReportType === 'income' ? 'Income' : 'Expense'} Category Breakdown (This Month)</h3>
        </div>
        <div class="table-responsive">
          <table class="finora-table">
            <thead><tr><th>Category</th><th>Amount</th><th>Share</th></tr></thead>
            <tbody>
              ${
                breakdown.length
                  ? breakdown
                      .map(
                        (b) => `
                  <tr>
                    <td class="fw-semibold">${escapeHTML(b.category)}</td>
                    <td class="tabular-nums">${formatCurrency(b.amount)}</td>
                    <td>${((b.amount / total) * 100).toFixed(1)}%</td>
                  </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="3" class="text-secondary">No transactions recorded for this period.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeReportType === 'budget') {
    container.innerHTML = `
      <div class="panel">
        <div class="panel__header"><h3 class="panel__title">Monthly Budget Performance Report</h3></div>
        <div class="table-responsive">
          <table class="finora-table">
            <thead><tr><th>Category</th><th>Limit</th><th>Spent</th><th>Remaining</th><th>Utilization</th></tr></thead>
            <tbody>
              ${state.budgets
                .map((b) => {
                  const u = getBudgetUtilization(b, state.transactions);
                  return `
                  <tr>
                    <td class="fw-semibold">${escapeHTML(b.category)}</td>
                    <td>${formatCurrency(u.limit)}</td>
                    <td>${formatCurrency(u.spent)}</td>
                    <td>${formatCurrency(u.remaining)}</td>
                    <td><span class="badge ${u.percent >= 100 ? 'badge--danger' : u.percent >= 75 ? 'badge--warning' : 'badge--success'}">${u.percent}%</span></td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeReportType === 'savings') {
    container.innerHTML = `
      <div class="panel">
        <div class="panel__header"><h3 class="panel__title">Savings Goals Progress Report</h3></div>
        <div class="table-responsive">
          <table class="finora-table">
            <thead><tr><th>Goal</th><th>Category</th><th>Saved</th><th>Target</th><th>Progress</th></tr></thead>
            <tbody>
              ${state.goals
                .map((g) => {
                  const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
                  return `
                  <tr>
                    <td class="fw-semibold">${escapeHTML(g.name)}</td>
                    <td>${escapeHTML(g.category)}</td>
                    <td>${formatCurrency(g.currentAmount)}</td>
                    <td>${formatCurrency(g.targetAmount)}</td>
                    <td><span class="badge ${pct >= 100 ? 'badge--success' : 'badge--neutral'}">${pct}%</span></td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}

function exportActiveReportCSV() {
  const state = getState();
  if (activeReportType === 'budget') {
    const rows = state.budgets.map((b) => {
      const u = getBudgetUtilization(b, state.transactions);
      return [b.category, u.limit, u.spent, u.remaining, `${u.percent}%`];
    });
    exportToCSV('finora-budget-report.csv', ['Category', 'Limit', 'Spent', 'Remaining', 'Utilization'], rows);
  } else if (activeReportType === 'savings') {
    const rows = state.goals.map((g) => [g.name, g.category, g.currentAmount, g.targetAmount, g.targetDate]);
    exportToCSV('finora-savings-report.csv', ['Goal', 'Category', 'Saved', 'Target', 'Target Date'], rows);
  } else {
    const type = activeReportType === 'income' ? 'income' : 'expense';
    const breakdown = getCategoryBreakdown(state.transactions, type, 'month');
    exportToCSV(
      `finora-${activeReportType}-report.csv`,
      ['Category', 'Amount'],
      breakdown.map((b) => [b.category, b.amount])
    );
  }
  showToast('Report exported to CSV');
}
