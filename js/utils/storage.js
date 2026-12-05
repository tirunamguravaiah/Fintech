/* ==========================================================================
   FINORA Storage – LocalStorage Persistence & State Bus
   ========================================================================== */

import { CONFIG } from '../config.js?v=2';
import { createInitialDemoState } from '../data/demo-data.js?v=2';

const listeners = new Set();

export function getState() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDemoState();
      saveState(initial, false);
      return initial;
    }
    const parsed = JSON.parse(raw);
    const fallback = createInitialDemoState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      settings: {
        ...fallback.settings,
        ...(parsed.settings || {}),
        notifications: {
          ...fallback.settings.notifications,
          ...((parsed.settings && parsed.settings.notifications) || {}),
        },
      },
    };
  } catch (err) {
    console.error('Failed to load FINORA state from LocalStorage:', err);
    return createInitialDemoState();
  }
}

export function saveState(nextState, notify = true) {
  try {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(nextState));
    if (notify) {
      listeners.forEach((cb) => {
        try {
          cb(nextState);
        } catch (e) {
          console.error('State subscriber error:', e);
        }
      });
    }
  } catch (err) {
    console.error('Failed to save FINORA state:', err);
  }
  return nextState;
}

export function updateState(updater) {
  const current = getState();
  const updated = updater(structuredClone(current));
  return saveState(updated, true);
}

export function subscribeState(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function resetDemoData() {
  const fresh = createInitialDemoState();
  saveState(fresh, true);
  return fresh;
}

export function exportStateAsJSON() {
  const state = getState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finora-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
