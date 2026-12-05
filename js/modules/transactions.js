/* ==========================================================================
   FINORA Transactions Module – Full CRUD, Search, Filter, Sort, Pagination & CSV
   ========================================================================== */

import { CONFIG } from '../config.js?v=2';
import { getState, updateState, subscribeState } from '../utils/storage.js?v=2';
import { formatCurrency } from '../utils/currency.js?v=2';
import { formatDate } from '../utils/dates.js';
import { exportToCSV } from '../utils/formatters.js';
import { renderTransactionTable } from '../components/transaction-table.js';
import { confirmAction, showToast } from '../components/notifications.js';
import { openAddTransactionModal, openTransactionDetailModal } from './dashboard.js';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data/categories.js';

let filters = {
  search: '',
  type: 'all',
  category: 'all',
  status: 'all',
  page: 1,
  sort: { key: 'date', dir: 'desc' },
};

export function initTransactionsPage() {
  populateCategoryFilter();
  bindControls();
  renderTransactionsPage();
  subscribeState(() => renderTransactionsPage());
}

function populateCategoryFilter() {
  const sel = document.getElementById('tx-filter-category');
  if (!sel) return;
  const allCats = [...new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES])];
  sel.innerHTML =
    `<option value="all">All Categories</option>` +
    allCats.map((c) => `<option value="${c}">${c}</option>`).join('');
}

function getFilteredTransactions() {
  const state = getState();
  const q = filters.search.trim().toLowerCase();

  return state.transactions
    .filter((tx) => {
      if (filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.category !== 'all' && tx.category !== filters.category) return false;
      if (filters.status !== 'all' && tx.status !== filters.status) return false;
      if (
        q &&
        !tx.name.toLowerCase().includes(q) &&
        !tx.category.toLowerCase().includes(q) &&
        !(tx.description || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const { key, dir } = filters.sort;
      let cmp = 0;
      if (key === 'amount') cmp = Number(a.amount) - Number(b.amount);
      else if (key === 'name') cmp = a.name.localeCompare(b.name);
      else cmp = new Date(a.date) - new Date(b.date);
      return dir === 'asc' ? cmp : -cmp;
    });
}

function renderTransactionsPage() {
  const state = getState();
  const container = document.getElementById('transactions-table-container');
  const paginationEl = document.getElementById('transactions-pagination');
  if (!container) return;

  const allFiltered = getFilteredTransactions();
  const totalItems = allFiltered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / CONFIG.ITEMS_PER_PAGE));
  if (filters.page > totalPages) filters.page = totalPages;

  const start = (filters.page - 1) * CONFIG.ITEMS_PER_PAGE;
  const pageItems = allFiltered.slice(start, start + CONFIG.ITEMS_PER_PAGE);

  // Update summary strip
  const incomeSum = allFiltered.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expenseSum = allFiltered.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const countEl = document.getElementById('tx-count-badge');
  if (countEl) countEl.textContent = `${totalItems} records`;
  const inEl = document.getElementById('tx-filtered-income');
  if (inEl) inEl.textContent = formatCurrency(incomeSum);
  const outEl = document.getElementById('tx-filtered-expense');
  if (outEl) outEl.textContent = formatCurrency(expenseSum);

  renderTransactionTable({
    container,
    transactions: pageItems,
    accounts: state.accounts,
    compact: false,
    sortState: filters.sort,
    onSort: (key) => {
      if (filters.sort.key === key) {
        filters.sort.dir = filters.sort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        filters.sort = { key, dir: 'desc' };
      }
      renderTransactionsPage();
    },
    onView: (id) => openTransactionDetailModal(id),
    onEdit: (id) => {
      const tx = getState().transactions.find((t) => t.id === id);
      if (tx) openAddTransactionModal(tx);
    },
    onDelete: async (id) => {
      const ok = await confirmAction({
        title: 'Delete transaction?',
        text: 'This will remove the transaction and recalculate your balances.',
        confirmText: 'Delete',
      });
      if (!ok) return;
      updateState((s) => {
        s.transactions = s.transactions.filter((t) => t.id !== id);
        return s;
      });
      showToast('Transaction deleted');
    },
  });

  if (paginationEl) {
    renderPagination(paginationEl, totalItems, totalPages);
  }
}

function renderPagination(el, totalItems, totalPages) {
  if (totalItems === 0) {
    el.innerHTML = '';
    return;
  }
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  el.innerHTML = `
    <span>Showing page ${filters.page} of ${totalPages} (${totalItems} total)</span>
    <div class="pagination__controls">
      <button type="button" class="page-btn" data-page="${filters.page - 1}" ${filters.page <= 1 ? 'disabled' : ''}>Prev</button>
      ${pages
        .map(
          (p) =>
            `<button type="button" class="page-btn ${p === filters.page ? 'is-active' : ''}" data-page="${p}">${p}</button>`
        )
        .join('')}
      <button type="button" class="page-btn" data-page="${filters.page + 1}" ${filters.page >= totalPages ? 'disabled' : ''}>Next</button>
    </div>
  `;
  el.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = Number(btn.dataset.page);
      if (p >= 1 && p <= totalPages) {
        filters.page = p;
        renderTransactionsPage();
      }
    });
  });
}

function bindControls() {
  document.getElementById('btn-add-transaction')?.addEventListener('click', () => openAddTransactionModal());

  document.getElementById('tx-search-input')?.addEventListener('input', (e) => {
    filters.search = e.target.value;
    filters.page = 1;
    renderTransactionsPage();
  });

  document.getElementById('tx-filter-type')?.addEventListener('change', (e) => {
    filters.type = e.target.value;
    filters.page = 1;
    renderTransactionsPage();
  });

  document.getElementById('tx-filter-category')?.addEventListener('change', (e) => {
    filters.category = e.target.value;
    filters.page = 1;
    renderTransactionsPage();
  });

  document.getElementById('tx-filter-status')?.addEventListener('change', (e) => {
    filters.status = e.target.value;
    filters.page = 1;
    renderTransactionsPage();
  });

  document.getElementById('btn-export-tx-csv')?.addEventListener('click', () => {
    const state = getState();
    const accMap = new Map(state.accounts.map((a) => [a.id, a.name]));
    const rows = getFilteredTransactions().map((tx) => [
      tx.name,
      tx.type,
      tx.category,
      tx.amount,
      accMap.get(tx.accountId) || '',
      tx.paymentMethod,
      formatDate(tx.date),
      tx.status,
      tx.description || '',
    ]);
    exportToCSV(
      `finora-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Type', 'Category', 'Amount', 'Account', 'Payment Method', 'Date', 'Status', 'Description'],
      rows
    );
    showToast('Transactions exported to CSV');
  });
}
