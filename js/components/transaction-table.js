/* ==========================================================================
   FINORA Transaction Table Component
   ========================================================================== */

import { formatCurrency } from '../utils/currency.js?v=2';
import { formatDate, formatTime } from '../utils/dates.js';
import { escapeHTML } from '../utils/formatters.js';

export function renderTransactionTable({
  container,
  transactions,
  accounts,
  compact = false,
  onView = null,
  onEdit = null,
  onDelete = null,
  sortState = null,
  onSort = null,
}) {
  if (!container) return;

  if (!transactions.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon"><i data-lucide="receipt"></i></div>
        <div class="empty-state__title">No transactions found</div>
        <div class="empty-state__desc">Try adjusting your search or filters, or add a new transaction to get started.</div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [container] });
    return;
  }

  const accountMap = new Map(accounts.map((a) => [a.id, a]));

  const rowsHTML = transactions
    .map((tx) => {
      const acc = accountMap.get(tx.accountId);
      const isIncome = tx.type === 'income';
      const amountClass = isIncome ? 'text-success' : 'text-danger';
      const signedAmount = formatCurrency(isIncome ? tx.amount : -tx.amount, { showSign: true });
      const statusBadge = tx.status === 'Completed' ? 'badge--success' : 'badge--danger';
      const brandLabel = acc?.brand === 'MC' ? 'MC' : 'VISA';
      const brandClass = acc?.brand === 'MC' ? 'tx-card-badge--mc' : '';

      return `
        <tr data-tx-id="${escapeHTML(tx.id)}" style="cursor: pointer;">
          <td>
            <div class="tx-name-cell">
              <span class="tx-name-cell__title">${escapeHTML(tx.name)}</span>
              <span class="tx-name-cell__sub">${escapeHTML(tx.category)}</span>
            </div>
          </td>
          <td>
            <div class="tx-account-cell">
              <span class="tx-card-badge ${brandClass}">${brandLabel}</span>
              <span>${escapeHTML(acc ? acc.name : 'Primary Account')}</span>
            </div>
          </td>
          <td>
            <div class="tx-date-cell">
              <span>${escapeHTML(formatDate(tx.date))}</span>
              <span class="tx-date-cell__time">${escapeHTML(formatTime(tx.date))}</span>
            </div>
          </td>
          <td class="tabular-nums fw-semibold ${amountClass}">${signedAmount}</td>
          <td><span class="badge ${statusBadge}">${escapeHTML(tx.status)}</span></td>
          ${
            !compact
              ? `
            <td class="no-print" onclick="event.stopPropagation()">
              <div class="tx-actions">
                <button type="button" class="tx-action-btn" data-action="view" data-id="${escapeHTML(tx.id)}" title="View details">
                  <i data-lucide="eye"></i>
                </button>
                <button type="button" class="tx-action-btn" data-action="edit" data-id="${escapeHTML(tx.id)}" title="Edit">
                  <i data-lucide="pencil"></i>
                </button>
                <button type="button" class="tx-action-btn tx-action-btn--danger" data-action="delete" data-id="${escapeHTML(tx.id)}" title="Delete">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </td>
          `
              : ''
          }
        </tr>
      `;
    })
    .join('');

  const sortIndicator = (key) => {
    if (!sortState || sortState.key !== key) return '';
    return sortState.dir === 'asc' ? ' ↑' : ' ↓';
  };

  container.innerHTML = `
    <div class="table-responsive">
      <table class="finora-table">
        <thead>
          <tr>
            <th class="${!compact ? 'is-sortable' : ''}" data-sort="name">Transaction Name${sortIndicator('name')}</th>
            <th>Account</th>
            <th class="${!compact ? 'is-sortable' : ''}" data-sort="date">Date &amp; Time${sortIndicator('date')}</th>
            <th class="${!compact ? 'is-sortable' : ''}" data-sort="amount">Amount${sortIndicator('amount')}</th>
            <th>Status</th>
            ${!compact ? '<th class="no-print">Actions</th>' : ''}
          </tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('tbody tr').forEach((tr) => {
    tr.addEventListener('click', () => {
      const id = tr.dataset.txId;
      if (typeof onView === 'function') onView(id);
    });
  });

  if (!compact) {
    container.querySelectorAll('th.is-sortable').forEach((th) => {
      th.addEventListener('click', () => {
        if (typeof onSort === 'function') onSort(th.dataset.sort);
      });
    });

    container.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const { action, id } = btn.dataset;
        if (action === 'view' && onView) onView(id);
        if (action === 'edit' && onEdit) onEdit(id);
        if (action === 'delete' && onDelete) onDelete(id);
      });
    });
  }
}
