/* ==========================================================================
   FINORA Validation – Form Validation Helpers
   ========================================================================== */

export function validateTransaction(data) {
  const errors = {};
  if (!data.name || !data.name.trim()) {
    errors.name = 'Transaction name is required.';
  }
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Enter a valid amount greater than 0.';
  }
  if (!data.category) {
    errors.category = 'Select a category.';
  }
  if (!data.accountId) {
    errors.accountId = 'Select an account.';
  }
  if (!data.date) {
    errors.date = 'Select a date.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateBudget(data) {
  const errors = {};
  if (!data.category) {
    errors.category = 'Select a spending category.';
  }
  const limit = Number(data.limit);
  if (!Number.isFinite(limit) || limit <= 0) {
    errors.limit = 'Monthly limit must be greater than 0.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateGoal(data) {
  const errors = {};
  if (!data.name || !data.name.trim()) {
    errors.name = 'Goal name is required.';
  }
  const target = Number(data.targetAmount);
  if (!Number.isFinite(target) || target <= 0) {
    errors.targetAmount = 'Target amount must be greater than 0.';
  }
  if (!data.targetDate) {
    errors.targetDate = 'Target date is required.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function showFormErrors(formEl, errors) {
  formEl.querySelectorAll('.form-error').forEach((el) => {
    el.textContent = '';
  });
  formEl.querySelectorAll('.form-control').forEach((el) => {
    el.classList.remove('is-invalid');
  });

  Object.entries(errors).forEach(([field, msg]) => {
    const input = formEl.querySelector(`[name="${field}"]`);
    const errEl = formEl.querySelector(`[data-error-for="${field}"]`);
    if (input) input.classList.add('is-invalid');
    if (errEl) errEl.textContent = msg;
  });
}
