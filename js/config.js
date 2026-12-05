/* ==========================================================================
   FINORA Configuration & Constants
   ========================================================================== */

export const CONFIG = {
  APP_NAME: 'FINORA',
  VERSION: '1.0.0',
  STORAGE_KEY: 'finora_state_v2',
  CURRENCIES: {
    INR: { code: 'INR', locale: 'en-IN', symbol: '₹' },
    USD: { code: 'USD', locale: 'en-US', symbol: '$' },
    EUR: { code: 'EUR', locale: 'de-DE', symbol: '€' },
    GBP: { code: 'GBP', locale: 'en-GB', symbol: '£' },
  },
  DATE_FORMATS: [
    'YYYY-MM-DD',
    'DD MMM YYYY',
    'MMM DD, YYYY',
    'DD/MM/YYYY',
  ],
  BUDGET_THRESHOLDS: [50, 75, 90, 100],
  PAYMENT_METHODS: ['Debit Card', 'Credit Card', 'Bank Transfer', 'UPI / Instant', 'Cash'],
  TRANSACTION_STATUSES: ['Completed', 'Pending'],
  ITEMS_PER_PAGE: 8,
};
