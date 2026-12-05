/* ==========================================================================
   FINORA Budgets Module – Category Limits, Utilization & Threshold Alerts
   ========================================================================== */

import { getState, updateState, subscribeState } from '../utils/storage.js?v=2';
import { getBudgetUtilization } from '../utils/calculations.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import { escapeHTML } from '../utils/formatters.js';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../data/categories.js';
import { validateBudget, showFormErrors } from '../utils/validation.js';
import { openModal, closeModal } from '../components/modal.js';
import { confirmAction, showToast, checkBudgetAlerts } from '../components/notifications.js';

export function initBudgetsPage() {
  document.getElementById('btn-add-budget')?.addEventListener('click', () => openBudgetModal());
  renderBudgets();
  checkBudgetAlerts();
  subscribeState(() => renderBudgets());
}

function renderBudgets() {
  const state = getState();
  const grid = document.getElementById('budgets-grid');
  if (!grid) return;

  let totalLimit = 0;
  let totalSpent = 0;

  if (!state.budgets.length) {
    grid.innerHTML = `
      <div class="panel" style="grid-column:1/-1;">
        <div class="empty-state">
          <div class="empty-state__icon"><i data-lucide="wallet"></i></div>
          <div class="empty-state__title">No budgets configured</div>
          <div class="empty-state__desc">Create category budgets to monitor your monthly spending limits and alerts.</div>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
    return;
  }

  grid.innerHTML = state.budgets
    .map((b) => {
      const util = getBudgetUtilization(b, state.transactions);
      totalLimit += util.limit;
      totalSpent += util.spent;
      const meta = getCategoryMeta(b.category);
      const fillClass =
        util.percent >= 100
          ? 'progress-fill--danger'
          : util.percent >= 75
          ? 'progress-fill--warning'
          : '';
      const statusBadge =
        util.percent >= 100
          ? `<span class="badge badge--danger">Exceeded (${util.percent}%)</span>`
          : util.percent >= 75
          ? `<span class="badge badge--warning">Near Limit (${util.percent}%)</span>`
          : `<span class="badge badge--success">On Track (${util.percent}%)</span>`;

      return `
        <div class="panel budget-card">
          <div class="budget-card__top">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="budget-card__icon"><i data-lucide="${meta.icon}"></i></div>
              <div>
                <div class="fw-semibold">${escapeHTML(b.category)}</div>
                <div class="text-secondary" style="font-size:11px;">${escapeHTML(b.period || 'Monthly')} Limit</div>
              </div>
            </div>
            ${statusBadge}
          </div>

          <div class="budget-card__amounts">
            <span class="fw-semibold tabular-nums">${formatCurrency(util.spent)} <span class="text-secondary fw-regular" style="font-size:12px;">spent</span></span>
            <span class="text-secondary tabular-nums">of ${formatCurrency(util.limit)}</span>
          </div>

          <div class="progress-track">
            <div class="progress-fill ${fillClass}" style="width: ${Math.min(100, util.percent)}%;"></div>
          </div>

          <div class="budget-card__footer">
            <span>Remaining: <strong class="text-primary">${formatCurrency(util.remaining)}</strong></span>
            <div class="tx-actions">
              <button type="button" class="tx-action-btn" data-edit-budget="${b.id}" title="Edit"><i data-lucide="pencil"></i></button>
              <button type="button" class="tx-action-btn tx-action-btn--danger" data-del-budget="${b.id}" title="Delete"><i data-lucide="trash-2"></i></button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  if (window.lucide) window.lucide.createIcons({ nodes: [grid] });

  const sumLimitEl = document.getElementById('budgets-total-limit');
  const sumSpentEl = document.getElementById('budgets-total-spent');
  const sumRemEl = document.getElementById('budgets-total-remaining');
  if (sumLimitEl) sumLimitEl.textContent = formatCurrency(totalLimit);
  if (sumSpentEl) sumSpentEl.textContent = formatCurrency(totalSpent);
  if (sumRemEl) sumRemEl.textContent = formatCurrency(Math.max(0, totalLimit - totalSpent));

  grid.querySelectorAll('[data-edit-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = getState().budgets.find((item) => item.id === btn.dataset.editBudget);
      if (b) openBudgetModal(b);
    });
  });

  grid.querySelectorAll('[data-del-budget]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await confirmAction({
        title: 'Delete budget?',
        text: 'This budget limit will be removed.',
        confirmText: 'Delete',
      });
      if (!ok) return;
      updateState((s) => {
        s.budgets = s.budgets.filter((item) => item.id !== btn.dataset.delBudget);
        return s;
      });
      showToast('Budget deleted');
    });
  });
}

function openBudgetModal(existing = null) {
  const isEdit = Boolean(existing);
  openModal({
    title: isEdit ? 'Edit Budget' : 'Create Category Budget',
    bodyHTML: `
      <form id="budget-form" class="form-grid" novalidate>
        <div class="form-group form-group--full">
          <label class="form-label">Expense Category</label>
          <select name="category" class="form-control">
            ${EXPENSE_CATEGORIES.map((c) => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <div class="form-error" data-error-for="category"></div>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Monthly Spending Limit</label>
          <input type="number" name="limit" min="1" step="1" class="form-control" placeholder="500" value="${existing ? existing.limit : ''}" required />
          <div class="form-error" data-error-for="limit"></div>
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="bdg-cancel">Cancel</button>
      <button type="submit" form="budget-form" class="btn btn-primary">${isEdit ? 'Save Budget' : 'Create Budget'}</button>
    `,
    onMount: (el) => {
      el.querySelector('#bdg-cancel').addEventListener('click', () => closeModal());
      const form = el.querySelector('#budget-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          id: existing?.id || `bdg-${Date.now()}`,
          category: fd.get('category'),
          limit: Number(fd.get('limit')),
          period: 'Monthly',
          notifiedThresholds: [],
        };
        const { valid, errors } = validateBudget(payload);
        showFormErrors(form, errors);
        if (!valid) return;

        updateState((s) => {
          if (isEdit) {
            s.budgets = s.budgets.map((b) => (b.id === existing.id ? payload : b));
          } else {
            s.budgets.push(payload);
          }
          return s;
        });
        closeModal();
        showToast(isEdit ? 'Budget updated' : 'Budget created');
        checkBudgetAlerts();
      });
    },
  });
}
