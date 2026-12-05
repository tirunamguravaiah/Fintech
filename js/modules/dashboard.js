/* ==========================================================================
   FINORA Dashboard Module – Overview Bento Composition & Live Bindings
   ========================================================================== */

import { getState, updateState, subscribeState } from '../utils/storage.js?v=2';
import {
  getTotalBalance,
  getAccountBalance,
  getSummaryMetrics,
  getNetWorthAllocation,
} from '../utils/calculations.js';
import { formatCurrency, formatWholeCurrency } from '../utils/currency.js?v=2';
import { isInPeriod } from '../utils/dates.js';
import { escapeHTML } from '../utils/formatters.js';
import { validateTransaction, showFormErrors } from '../utils/validation.js';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data/categories.js';
import { CONFIG } from '../config.js?v=2';
import { openModal, closeModal } from '../components/modal.js';
import { showToast, checkBudgetAlerts } from '../components/notifications.js?v=2';
import { initDropdowns } from '../components/dropdown.js';
import { renderNetWorthDonut } from '../components/chart-manager.js?v=2';
import { renderTransactionTable } from '../components/transaction-table.js?v=2';
import { renderCashflowPanel } from './cashflow.js?v=2';
import { initAssistant } from './assistant.js?v=2';

let txPeriodFilter = 'month';

export function initDashboard() {
  renderDashboard();
  initAssistant();
  bindDashboardActions();

  initDropdowns(document, (val, dd) => {
    if (dd.id === 'cashflow-period-dropdown') {
      renderCashflowPanel(val);
    } else if (dd.id === 'recent-tx-period-dropdown') {
      txPeriodFilter = val;
      renderRecentTransactions();
    }
  });

  subscribeState(() => renderDashboard());
  window.addEventListener('finora:theme-changed', () => {
    renderDashboard();
  });

  runEntranceAnimations();
}

function renderDashboard() {
  const state = getState();
  const totalBalance = getTotalBalance(state.accounts, state.transactions);
  const metrics = getSummaryMetrics(state.transactions, 'month');
  const netWorth = getNetWorthAllocation(state.accounts, state.transactions, state.goals);

  // Context Header & Hero Balance
  const greetingEl = document.getElementById('hero-greeting-name');
  if (greetingEl) greetingEl.textContent = `${state.profile.name || 'Personal'} · Ledger`;

  const heroAmountEl = document.getElementById('hero-total-balance');
  if (heroAmountEl) heroAmountEl.textContent = formatWholeCurrency(totalBalance);

  const heroDeltaEl = document.getElementById('hero-balance-delta');
  if (heroDeltaEl) {
    heroDeltaEl.textContent = `+${formatWholeCurrency(Math.max(0, metrics.totalIncome))} inflow this month`;
  }

  // 2x2 Summary Cards
  setText('summary-earning', formatWholeCurrency(metrics.totalEarning));
  setText('summary-spending', formatWholeCurrency(metrics.totalSpending));
  setText('summary-income', formatWholeCurrency(metrics.totalIncome));
  setText('summary-revenue', formatWholeCurrency(metrics.totalRevenue));

  // This Month Mini Card Pills
  setText('mini-income-pill', formatCurrency(metrics.totalIncome, { compact: true, decimals: 1 }));
  setText('mini-expense-pill', formatCurrency(metrics.totalSpending, { compact: true, decimals: 1 }));

  // Net Worth Donut & Legend
  setText('networth-center-value', formatWholeCurrency(netWorth.totalNetWorth));
  const legendEl = document.getElementById('networth-legend');
  if (legendEl) {
    legendEl.innerHTML = netWorth.segments
      .map(
        (seg) => `
      <div class="networth-legend__item">
        <span class="networth-legend__dot" style="background-color: ${seg.color};"></span>
        <span>${escapeHTML(seg.label)}</span>
      </div>
    `
      )
      .join('');
  }
  renderNetWorthDonut('networth-donut-chart', netWorth.segments);

  // Balance & Bank Cards Panel
  setText('cards-total-balance', formatWholeCurrency(totalBalance));
  const cardsContainer = document.getElementById('dashboard-bank-cards');
  if (cardsContainer) {
    cardsContainer.innerHTML = state.accounts
      .slice(0, 2)
      .map((acc) => {
        const bal = getAccountBalance(acc, state.transactions);
        return `
        <div class="bank-card">
          <div class="bank-card__visual">
            ${
              acc.brand === 'MC'
                ? `<div class="bank-card__mc"><span></span><span></span></div>`
                : `<span class="bank-card__brand">VISA</span>`
            }
            <span class="bank-card__issuer">FINORA</span>
          </div>
          <div class="bank-card__info">
            <div class="bank-card__name">${escapeHTML(acc.name)}</div>
            <div class="bank-card__balance tabular-nums">${formatWholeCurrency(bal)}</div>
            <div class="bank-card__number">
              <span>${escapeHTML(acc.cardNumber)}</span>
              <button type="button" class="bank-card__copy" data-copy-card="${escapeHTML(acc.cardNumber)}" title="Copy card number" aria-label="Copy card number">
                <i data-lucide="copy"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      })
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [cardsContainer] });
    cardsContainer.querySelectorAll('[data-copy-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyCard || '');
        showToast('Card number copied');
      });
    });
  }

  renderCashflowPanel();
  renderRecentTransactions();
}

function renderRecentTransactions() {
  const state = getState();
  const container = document.getElementById('recent-transactions-table');
  if (!container) return;

  const filtered = state.transactions
    .filter((tx) => isInPeriod(tx.date, txPeriodFilter))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  renderTransactionTable({
    container,
    transactions: filtered,
    accounts: state.accounts,
    compact: true,
    onView: (id) => openTransactionDetailModal(id),
  });
}

function bindDashboardActions() {
  const addBtn = document.getElementById('btn-hero-add');
  if (addBtn) {
    addBtn.addEventListener('click', () => openAddTransactionModal());
  }

  const transferBtn = document.getElementById('btn-hero-transfer');
  if (transferBtn) {
    transferBtn.addEventListener('click', () => openTransferModal());
  }
}

export function openAddTransactionModal(existingTx = null) {
  const state = getState();
  const isEdit = Boolean(existingTx);
  const defaultType = existingTx?.type || 'expense';
  const categories = defaultType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  openModal({
    title: isEdit ? 'Edit Transaction' : 'Add Transaction',
    bodyHTML: `
      <form id="tx-modal-form" class="form-grid" novalidate>
        <div class="form-group form-group--full">
          <label class="form-label">Transaction Name</label>
          <input type="text" name="name" class="form-control" placeholder="e.g., Whole Foods Market" value="${escapeHTML(existingTx?.name || '')}" required />
          <div class="form-error" data-error-for="name"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Type</label>
          <select name="type" id="tx-type-select" class="form-control">
            <option value="expense" ${defaultType === 'expense' ? 'selected' : ''}>Expense</option>
            <option value="income" ${defaultType === 'income' ? 'selected' : ''}>Income</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Amount</label>
          <input type="number" step="0.01" min="0.01" name="amount" class="form-control" placeholder="0.00" value="${existingTx ? existingTx.amount : ''}" required />
          <div class="form-error" data-error-for="amount"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select name="category" id="tx-category-select" class="form-control">
            ${categories.map((c) => `<option value="${c}" ${existingTx?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <div class="form-error" data-error-for="category"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Account</label>
          <select name="accountId" class="form-control">
            ${state.accounts.map((a) => `<option value="${a.id}" ${existingTx?.accountId === a.id ? 'selected' : ''}>${escapeHTML(a.name)}</option>`).join('')}
          </select>
          <div class="form-error" data-error-for="accountId"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Payment Method</label>
          <select name="paymentMethod" class="form-control">
            ${CONFIG.PAYMENT_METHODS.map((m) => `<option value="${m}" ${existingTx?.paymentMethod === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select name="status" class="form-control">
            ${CONFIG.TRANSACTION_STATUSES.map((st) => `<option value="${st}" ${existingTx?.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Date &amp; Time</label>
          <input type="datetime-local" name="date" class="form-control" value="${existingTx ? existingTx.date.slice(0, 16) : new Date().toISOString().slice(0, 16)}" required />
          <div class="form-error" data-error-for="date"></div>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Description</label>
          <textarea name="description" rows="2" class="form-control" placeholder="Optional notes...">${escapeHTML(existingTx?.description || '')}</textarea>
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="tx-cancel-btn">Cancel</button>
      <button type="submit" form="tx-modal-form" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Add Transaction'}</button>
    `,
    onMount: (modalEl) => {
      const form = modalEl.querySelector('#tx-modal-form');
      const typeSelect = modalEl.querySelector('#tx-type-select');
      const catSelect = modalEl.querySelector('#tx-category-select');

      typeSelect.addEventListener('change', () => {
        const list = typeSelect.value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        catSelect.innerHTML = list.map((c) => `<option value="${c}">${c}</option>`).join('');
      });

      modalEl.querySelector('#tx-cancel-btn').addEventListener('click', () => closeModal());

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          id: existingTx?.id || `tx-${Date.now()}`,
          name: fd.get('name').trim(),
          type: fd.get('type'),
          amount: Number(fd.get('amount')),
          category: fd.get('category'),
          accountId: fd.get('accountId'),
          paymentMethod: fd.get('paymentMethod'),
          status: fd.get('status'),
          date: fd.get('date'),
          description: fd.get('description').trim(),
        };

        const { valid, errors } = validateTransaction(payload);
        showFormErrors(form, errors);
        if (!valid) return;

        updateState((s) => {
          if (isEdit) {
            s.transactions = s.transactions.map((t) => (t.id === existingTx.id ? payload : t));
          } else {
            s.transactions = [payload, ...s.transactions];
          }
          return s;
        });

        closeModal();
        showToast(isEdit ? 'Transaction updated' : 'Transaction added');
        checkBudgetAlerts();
      });
    },
  });
}

function openTransferModal() {
  const state = getState();
  openModal({
    title: 'Transfer Between Accounts',
    bodyHTML: `
      <form id="transfer-form" class="form-grid">
        <div class="form-group">
          <label class="form-label">From Account</label>
          <select name="fromId" class="form-control">
            ${state.accounts.map((a) => `<option value="${a.id}">${escapeHTML(a.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">To Account</label>
          <select name="toId" class="form-control">
            ${state.accounts.map((a, idx) => `<option value="${a.id}" ${idx === 1 ? 'selected' : ''}>${escapeHTML(a.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Amount</label>
          <input type="number" name="amount" step="0.01" min="1" class="form-control" placeholder="500.00" required />
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="transfer-cancel">Cancel</button>
      <button type="submit" form="transfer-form" class="btn btn-primary">Send Transfer</button>
    `,
    onMount: (el) => {
      el.querySelector('#transfer-cancel').addEventListener('click', () => closeModal());
      el.querySelector('#transfer-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const fromId = fd.get('fromId');
        const toId = fd.get('toId');
        const amount = Number(fd.get('amount'));
        if (fromId === toId || !Number.isFinite(amount) || amount <= 0) {
          showToast('Select two different accounts and a valid amount', 'error');
          return;
        }
        const now = new Date().toISOString().slice(0, 16);
        updateState((s) => {
          s.transactions.unshift(
            {
              id: `tx-${Date.now()}-out`,
              name: 'Internal Account Transfer (Out)',
              type: 'expense',
              category: 'Other',
              amount,
              accountId: fromId,
              paymentMethod: 'Bank Transfer',
              date: now,
              description: 'Transfer between FINORA accounts',
              status: 'Completed',
            },
            {
              id: `tx-${Date.now()}-in`,
              name: 'Internal Account Transfer (In)',
              type: 'income',
              category: 'Other',
              amount,
              accountId: toId,
              paymentMethod: 'Bank Transfer',
              date: now,
              description: 'Transfer between FINORA accounts',
              status: 'Completed',
            }
          );
          return s;
        });
        closeModal();
        showToast(`Transferred ${formatCurrency(amount)}`);
      });
    },
  });
}

export function openTransactionDetailModal(id) {
  const state = getState();
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  const acc = state.accounts.find((a) => a.id === tx.accountId);

  openModal({
    title: 'Transaction Details',
    bodyHTML: `
      <div class="detail-list">
        <div class="detail-row"><span class="detail-row__label">Name</span><span class="detail-row__value">${escapeHTML(tx.name)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Amount</span><span class="detail-row__value ${tx.type === 'income' ? 'text-success' : 'text-danger'}">${formatCurrency(tx.type === 'income' ? tx.amount : -tx.amount, { showSign: true })}</span></div>
        <div class="detail-row"><span class="detail-row__label">Category</span><span class="detail-row__value">${escapeHTML(tx.category)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Account</span><span class="detail-row__value">${escapeHTML(acc?.name || 'Primary')}</span></div>
        <div class="detail-row"><span class="detail-row__label">Payment Method</span><span class="detail-row__value">${escapeHTML(tx.paymentMethod)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Status</span><span class="detail-row__value">${escapeHTML(tx.status)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Description</span><span class="detail-row__value">${escapeHTML(tx.description || '—')}</span></div>
      </div>
    `,
    footerHTML: `<button type="button" class="btn btn-primary" id="close-detail-btn">Close</button>`,
    onMount: (el) => el.querySelector('#close-detail-btn').addEventListener('click', () => closeModal()),
  });
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function runEntranceAnimations() {
  if (!window.gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.gsap.from('.main-content > section', {
    opacity: 0,
    y: 10,
    duration: 0.32,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
  });
}
