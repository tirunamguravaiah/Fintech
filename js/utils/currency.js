/* ==========================================================================
   FINORA Currency – Intl.NumberFormat Display Formatting Only
   ========================================================================== */

import { CONFIG } from '../config.js?v=2';
import { getState } from './storage.js?v=2';

export function getActiveCurrencyCode() {
  const state = getState();
  return state.settings?.currency || 'INR';
}

export function formatCurrency(amount, options = {}) {
  const {
    currency = getActiveCurrencyCode(),
    decimals = 2,
    compact = false,
    showSign = false,
  } = options;

  const meta = CONFIG.CURRENCIES[currency] || CONFIG.CURRENCIES.INR;
  const numeric = Number(amount) || 0;
  const absVal = Math.abs(numeric);

  const formatterOptions = {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: compact ? 0 : decimals,
    maximumFractionDigits: compact ? 1 : decimals,
  };

  if (compact && absVal >= 1000) {
    formatterOptions.notation = 'compact';
  }

  const formatted = new Intl.NumberFormat(meta.locale, formatterOptions).format(absVal);

  if (numeric < 0) return `-${formatted}`;
  if (showSign && numeric > 0) return `+${formatted}`;
  return formatted;
}

export function formatWholeCurrency(amount, currency) {
  return formatCurrency(amount, { currency, decimals: 0 });
}
