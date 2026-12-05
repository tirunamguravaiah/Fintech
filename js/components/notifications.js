/* ==========================================================================
   FINORA Notifications – SweetAlert2 Toast, Confirmations & Budget Alerts
   ========================================================================== */

import { CONFIG } from '../config.js?v=2';
import { getState, updateState } from '../utils/storage.js?v=2';
import { getBudgetUtilization } from '../utils/calculations.js';

export function showToast(title, icon = 'success') {
  if (window.Swal) {
    window.Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      showConfirmButton: false,
      timer: 2800,
      timerProgressBar: true,
      background: getComputedStyle(document.documentElement).getPropertyValue('--color-white').trim() || '#FFFFFF',
      color: getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim() || '#14241F',
    });
  } else {
    console.info(`[FINORA ${icon.toUpperCase()}]: ${title}`);
  }
}

export async function confirmAction({ title, text, confirmText = 'Confirm', icon = 'warning' }) {
  if (window.Swal) {
    const res = await window.Swal.fire({
      title,
      text,
      icon,
      showCancelButton: true,
      confirmButtonText: confirmText,
      confirmButtonColor: '#073D32',
      cancelButtonColor: '#87918B',
    });
    return res.isConfirmed;
  }
  return window.confirm(`${title}\n${text}`);
}

export function checkBudgetAlerts() {
  const state = getState();
  if (!state.settings?.notifications?.budgetAlerts) return;

  let changed = false;
  const alertsToFire = [];

  const updatedBudgets = state.budgets.map((budget) => {
    const { percent } = getBudgetUtilization(budget, state.transactions);
    const notified = Array.isArray(budget.notifiedThresholds) ? [...budget.notifiedThresholds] : [];

    CONFIG.BUDGET_THRESHOLDS.forEach((threshold) => {
      if (percent >= threshold && !notified.includes(threshold)) {
        notified.push(threshold);
        changed = true;
        const label =
          threshold >= 100
            ? `Budget exceeded for ${budget.category} (${percent}%)`
            : `${budget.category} budget reached ${threshold}% (${percent}% used)`;
        alertsToFire.push({
          label,
          icon: threshold >= 90 ? 'error' : 'warning',
        });
      }
    });

    return { ...budget, notifiedThresholds: notified };
  });

  if (changed) {
    updateState((s) => ({ ...s, budgets: updatedBudgets }));
    alertsToFire.forEach((a) => showToast(a.label, a.icon));
  }
}
