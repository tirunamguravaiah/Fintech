/* ==========================================================================
   FINORA Settings Module – Profile, Theme, Currency, Date Format & Data Tools
   ========================================================================== */

import { CONFIG } from '../config.js?v=2';
import { getState, updateState, resetDemoData, exportStateAsJSON } from '../utils/storage.js?v=2';
import { applyTheme } from './navigation.js';
import { confirmAction, showToast } from '../components/notifications.js';

export function initSettingsPage() {
  const state = getState();

  // Hydrate Profile Form
  const profileForm = document.getElementById('settings-profile-form');
  if (profileForm) {
    profileForm.name.value = state.profile.name || '';
    profileForm.firstName.value = state.profile.firstName || '';
    profileForm.email.value = state.profile.email || '';
    profileForm.location.value = state.profile.location || '';

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateState((s) => {
        s.profile.name = profileForm.name.value.trim() || 'Alex Morgan';
        s.profile.firstName = profileForm.firstName.value.trim() || 'Finora';
        s.profile.email = profileForm.email.value.trim();
        s.profile.location = profileForm.location.value.trim();
        return s;
      });
      showToast('Profile settings saved');
    });
  }

  // Hydrate Preferences
  const currencySel = document.getElementById('setting-currency');
  if (currencySel) {
    currencySel.innerHTML = Object.keys(CONFIG.CURRENCIES)
      .map((code) => `<option value="${code}" ${state.settings.currency === code ? 'selected' : ''}>${code} (${CONFIG.CURRENCIES[code].symbol})</option>`)
      .join('');
    currencySel.addEventListener('change', () => {
      updateState((s) => {
        s.settings.currency = currencySel.value;
        return s;
      });
      showToast(`Display currency set to ${currencySel.value}`);
    });
  }

  const dateSel = document.getElementById('setting-date-format');
  if (dateSel) {
    dateSel.innerHTML = CONFIG.DATE_FORMATS
      .map((fmt) => `<option value="${fmt}" ${state.settings.dateFormat === fmt ? 'selected' : ''}>${fmt}</option>`)
      .join('');
    dateSel.addEventListener('change', () => {
      updateState((s) => {
        s.settings.dateFormat = dateSel.value;
        return s;
      });
      showToast('Date format updated');
    });
  }

  const themeSel = document.getElementById('setting-theme');
  if (themeSel) {
    themeSel.value = state.settings.theme || 'light';
    themeSel.addEventListener('change', () => {
      updateState((s) => {
        s.settings.theme = themeSel.value;
        return s;
      });
      applyTheme(themeSel.value);
      showToast(`Theme switched to ${themeSel.value}`);
    });
  }

  // Notification toggles
  ['budgetAlerts', 'goalMilestones', 'weeklySummary', 'largeTransactions'].forEach((key) => {
    const el = document.getElementById(`notif-${key}`);
    if (!el) return;
    el.checked = Boolean(state.settings.notifications?.[key]);
    el.addEventListener('change', () => {
      updateState((s) => {
        s.settings.notifications[key] = el.checked;
        return s;
      });
      showToast('Notification preference updated');
    });
  });

  // Export JSON
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    exportStateAsJSON();
    showToast('JSON backup exported');
  });

  // Reset Demo Data
  document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
    const ok = await confirmAction({
      title: 'Reset all demo data?',
      text: 'This restores all FINORA accounts, transactions, budgets, and goals to their original demo values.',
      confirmText: 'Reset Data',
    });
    if (!ok) return;
    resetDemoData();
    showToast('Demo data restored');
    setTimeout(() => window.location.reload(), 600);
  });
}
