/* ==========================================================================
   FINORA Dates – Day.js Formatting & Period Helpers
   ========================================================================== */

import { getState } from './storage.js';

function dj(input) {
  if (window.dayjs) {
    return window.dayjs(input);
  }
  const d = new Date(input);
  return {
    format: () => d.toLocaleDateString(),
    isAfter: (other) => d > new Date(other),
    isBefore: (other) => d < new Date(other),
    diff: (other) => Math.round((d - new Date(other)) / 86400000),
    valueOf: () => d.getTime(),
  };
}

export function formatDate(dateStr, customFormat) {
  const format = customFormat || getState().settings?.dateFormat || 'YYYY-MM-DD';
  return dj(dateStr).format(format);
}

export function formatTime(dateStr) {
  if (window.dayjs) {
    return window.dayjs(dateStr).format('HH:mm');
  }
  return new Date(dateStr).toTimeString().slice(0, 5);
}

export function isInPeriod(dateStr, period, customStart = null, customEnd = null) {
  const d = new Date(dateStr);
  const now = new Date();

  if (period === 'all') return true;

  if (period === 'custom') {
    if (customStart && d < new Date(customStart)) return false;
    if (customEnd) {
      const end = new Date(customEnd);
      end.setHours(23, 59, 59, 999);
      if (d > end) return false;
    }
    return true;
  }

  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === 'weekly' || period === 'week') {
    const weekAgo = new Date(startOfDay);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d >= weekAgo;
  }

  if (period === 'monthly' || period === 'month') {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }

  if (period === 'quarterly' || period === 'quarter') {
    const quarterAgo = new Date(startOfDay);
    quarterAgo.setMonth(quarterAgo.getMonth() - 3);
    return d >= quarterAgo;
  }

  if (period === 'yearly' || period === 'year') {
    return d.getFullYear() === now.getFullYear();
  }

  return true;
}

export function daysUntil(dateStr) {
  const now = new Date();
  const target = new Date(dateStr);
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}
