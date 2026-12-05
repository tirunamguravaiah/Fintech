/* ==========================================================================
   FINORA Savings Goals Module – Goals, Contributions & History
   ========================================================================== */

import { getState, updateState, subscribeState } from '../utils/storage.js?v=2';
import { formatCurrency } from '../utils/currency.js?v=2';
import { formatDate, daysUntil } from '../utils/dates.js';
import { escapeHTML } from '../utils/formatters.js';
import { GOAL_CATEGORIES, getCategoryMeta } from '../data/categories.js';
import { validateGoal, showFormErrors } from '../utils/validation.js';
import { openModal, closeModal } from '../components/modal.js';
import { confirmAction, showToast } from '../components/notifications.js';

export function initSavingsPage() {
  document.getElementById('btn-add-goal')?.addEventListener('click', () => openGoalModal());
  renderGoals();
  subscribeState(() => renderGoals());
}

function renderGoals() {
  const state = getState();
  const grid = document.getElementById('savings-goals-grid');
  if (!grid) return;

  const totalSaved = state.goals.reduce((s, g) => s + Number(g.currentAmount || 0), 0);
  const totalTarget = state.goals.reduce((s, g) => s + Number(g.targetAmount || 0), 0);
  const completedCount = state.goals.filter((g) => Number(g.currentAmount) >= Number(g.targetAmount)).length;

  const sEl = document.getElementById('goals-total-saved');
  const tEl = document.getElementById('goals-total-target');
  const cEl = document.getElementById('goals-completed-count');
  if (sEl) sEl.textContent = formatCurrency(totalSaved);
  if (tEl) tEl.textContent = formatCurrency(totalTarget);
  if (cEl) cEl.textContent = `${completedCount} / ${state.goals.length}`;

  if (!state.goals.length) {
    grid.innerHTML = `
      <div class="panel" style="grid-column:1/-1;">
        <div class="empty-state">
          <div class="empty-state__icon"><i data-lucide="piggy-bank"></i></div>
          <div class="empty-state__title">No savings goals yet</div>
          <div class="empty-state__desc">Set a target for emergencies, travel, home, or education and track contributions.</div>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ nodes: [grid] });
    return;
  }

  grid.innerHTML = state.goals
    .map((g) => {
      const current = Number(g.currentAmount || 0);
      const target = Number(g.targetAmount || 1);
      const pct = Math.min(100, Math.round((current / target) * 100));
      const remaining = Math.max(0, target - current);
      const isDone = current >= target;
      const days = daysUntil(g.targetDate);
      const meta = getCategoryMeta(g.category);

      return `
        <div class="panel goal-card">
          <div class="goal-card__top">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="goal-card__icon"><i data-lucide="${meta.icon}"></i></div>
              <div>
                <div class="fw-semibold">${escapeHTML(g.name)}</div>
                <div class="text-secondary" style="font-size:11px;">${escapeHTML(g.category)} · Target ${escapeHTML(formatDate(g.targetDate))}</div>
              </div>
            </div>
            <span class="badge ${isDone ? 'badge--success' : 'badge--neutral'}">${isDone ? 'Completed' : `${pct}%`}</span>
          </div>

          <div class="goal-card__amounts">
            <span class="fw-semibold tabular-nums">${formatCurrency(current)}</span>
            <span class="text-secondary tabular-nums">Goal: ${formatCurrency(target)}</span>
          </div>

          <div class="progress-track">
            <div class="progress-fill ${isDone ? 'progress-fill--lime' : ''}" style="width: ${pct}%;"></div>
          </div>

          <div style="display:flex;justify-content:space-between;font-size:11px;" class="text-secondary">
            <span>Remaining: <strong class="text-primary">${formatCurrency(remaining)}</strong></span>
            <span>${days > 0 ? `${days} days left` : 'Target date reached'}</span>
          </div>

          <div class="goal-card__footer">
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-lime btn-sm" data-contribute-goal="${g.id}">+ Contribute</button>
              <button type="button" class="btn btn-secondary btn-sm" data-history-goal="${g.id}">History (${(g.contributions || []).length})</button>
            </div>
            <div class="tx-actions">
              <button type="button" class="tx-action-btn" data-edit-goal="${g.id}" title="Edit"><i data-lucide="pencil"></i></button>
              <button type="button" class="tx-action-btn tx-action-btn--danger" data-del-goal="${g.id}" title="Delete"><i data-lucide="trash-2"></i></button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  if (window.lucide) window.lucide.createIcons({ nodes: [grid] });

  grid.querySelectorAll('[data-contribute-goal]').forEach((btn) => {
    btn.addEventListener('click', () => openContributionModal(btn.dataset.contributeGoal));
  });
  grid.querySelectorAll('[data-history-goal]').forEach((btn) => {
    btn.addEventListener('click', () => openHistoryModal(btn.dataset.historyGoal));
  });
  grid.querySelectorAll('[data-edit-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = getState().goals.find((item) => item.id === btn.dataset.editGoal);
      if (g) openGoalModal(g);
    });
  });
  grid.querySelectorAll('[data-del-goal]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await confirmAction({
        title: 'Delete savings goal?',
        text: 'This goal and its contribution log will be deleted.',
        confirmText: 'Delete',
      });
      if (!ok) return;
      updateState((s) => {
        s.goals = s.goals.filter((item) => item.id !== btn.dataset.delGoal);
        return s;
      });
      showToast('Savings goal deleted');
    });
  });
}

function openGoalModal(existing = null) {
  const isEdit = Boolean(existing);
  openModal({
    title: isEdit ? 'Edit Savings Goal' : 'Create Savings Goal',
    bodyHTML: `
      <form id="goal-form" class="form-grid" novalidate>
        <div class="form-group form-group--full">
          <label class="form-label">Goal Name</label>
          <input type="text" name="name" class="form-control" placeholder="e.g., Emergency Reserve" value="${escapeHTML(existing?.name || '')}" required />
          <div class="form-error" data-error-for="name"></div>
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select name="category" class="form-control">
            ${GOAL_CATEGORIES.map((c) => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Target Amount</label>
          <input type="number" name="targetAmount" min="1" step="1" class="form-control" value="${existing ? existing.targetAmount : ''}" required />
          <div class="form-error" data-error-for="targetAmount"></div>
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Target Completion Date</label>
          <input type="date" name="targetDate" class="form-control" value="${existing?.targetDate || '2027-12-31'}" required />
          <div class="form-error" data-error-for="targetDate"></div>
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="goal-cancel">Cancel</button>
      <button type="submit" form="goal-form" class="btn btn-primary">${isEdit ? 'Save Goal' : 'Create Goal'}</button>
    `,
    onMount: (el) => {
      el.querySelector('#goal-cancel').addEventListener('click', () => closeModal());
      const form = el.querySelector('#goal-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          id: existing?.id || `goal-${Date.now()}`,
          name: fd.get('name').trim(),
          category: fd.get('category'),
          targetAmount: Number(fd.get('targetAmount')),
          currentAmount: existing?.currentAmount || 0,
          targetDate: fd.get('targetDate'),
          contributions: existing?.contributions || [],
        };
        const { valid, errors } = validateGoal(payload);
        showFormErrors(form, errors);
        if (!valid) return;

        updateState((s) => {
          if (isEdit) {
            s.goals = s.goals.map((g) => (g.id === existing.id ? payload : g));
          } else {
            s.goals.push(payload);
          }
          return s;
        });
        closeModal();
        showToast(isEdit ? 'Goal updated' : 'Goal created');
      });
    },
  });
}

function openContributionModal(goalId) {
  openModal({
    title: 'Add Savings Contribution',
    bodyHTML: `
      <form id="contrib-form" class="form-grid">
        <div class="form-group form-group--full">
          <label class="form-label">Contribution Amount</label>
          <input type="number" name="amount" min="1" step="0.01" class="form-control" placeholder="250.00" required />
        </div>
        <div class="form-group form-group--full">
          <label class="form-label">Note</label>
          <input type="text" name="note" class="form-control" placeholder="Monthly deposit" />
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="contrib-cancel">Cancel</button>
      <button type="submit" form="contrib-form" class="btn btn-lime">Add Contribution</button>
    `,
    onMount: (el) => {
      el.querySelector('#contrib-cancel').addEventListener('click', () => closeModal());
      el.querySelector('#contrib-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const amount = Number(fd.get('amount'));
        const note = fd.get('note').trim() || 'Savings contribution';
        if (!Number.isFinite(amount) || amount <= 0) {
          showToast('Enter a valid amount', 'error');
          return;
        }
        updateState((s) => {
          s.goals = s.goals.map((g) => {
            if (g.id !== goalId) return g;
            const entry = {
              id: `c-${Date.now()}`,
              amount,
              date: new Date().toISOString(),
              note,
            };
            return {
              ...g,
              currentAmount: Number(g.currentAmount || 0) + amount,
              contributions: [entry, ...(g.contributions || [])],
            };
          });
          return s;
        });
        closeModal();
        showToast(`Added ${formatCurrency(amount)} to goal`);
      });
    },
  });
}

function openHistoryModal(goalId) {
  const goal = getState().goals.find((g) => g.id === goalId);
  if (!goal) return;
  const list = goal.contributions || [];

  openModal({
    title: `Contribution History – ${escapeHTML(goal.name)}`,
    bodyHTML: list.length
      ? `<div class="detail-list">
          ${list
            .map(
              (c) => `
            <div class="detail-row">
              <div>
                <div class="fw-semibold">${escapeHTML(c.note)}</div>
                <div class="text-secondary" style="font-size:11px;">${escapeHTML(formatDate(c.date))}</div>
              </div>
              <div class="fw-semibold text-success">+${formatCurrency(c.amount)}</div>
            </div>
          `
            )
            .join('')}
        </div>`
      : `<div class="empty-state"><div class="empty-state__title">No contributions yet</div></div>`,
    footerHTML: `<button type="button" class="btn btn-primary" id="hist-close">Close</button>`,
    onMount: (el) => el.querySelector('#hist-close').addEventListener('click', () => closeModal()),
  });
}
