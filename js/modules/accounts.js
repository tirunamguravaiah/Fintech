/* ==========================================================================
   FINORA Accounts Module – Profile, Linked Bank Cards & Account Balances
   ========================================================================== */

import { getState, updateState, subscribeState } from '../utils/storage.js?v=2';
import { getAccountBalance, getTotalBalance } from '../utils/calculations.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import { escapeHTML } from '../utils/formatters.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/notifications.js';

export function initAccountsPage() {
  document.getElementById('btn-add-account')?.addEventListener('click', () => openAddAccountModal());
  renderAccountsPage();
  subscribeState(() => renderAccountsPage());
}

function renderAccountsPage() {
  const state = getState();
  const totalBalance = getTotalBalance(state.accounts, state.transactions);

  const profileEl = document.getElementById('account-profile-summary');
  if (profileEl) {
    profileEl.innerHTML = `
      <div class="detail-list">
        <div class="detail-row"><span class="detail-row__label">Account Holder</span><span class="detail-row__value">${escapeHTML(state.profile.name)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Email</span><span class="detail-row__value">${escapeHTML(state.profile.email)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Membership Tier</span><span class="detail-row__value"><span class="badge badge--success">${escapeHTML(state.profile.role)}</span></span></div>
        <div class="detail-row"><span class="detail-row__label">Location</span><span class="detail-row__value">${escapeHTML(state.profile.location)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Combined Balance</span><span class="detail-row__value fw-semibold">${formatCurrency(totalBalance)}</span></div>
      </div>
    `;
  }

  const cardsGrid = document.getElementById('accounts-cards-grid');
  if (cardsGrid) {
    cardsGrid.innerHTML = state.accounts
      .map((acc) => {
        const bal = getAccountBalance(acc, state.transactions);
        return `
        <div class="panel" style="display:flex;flex-direction:column;gap:14px;">
          <div class="bank-card">
            <div class="bank-card__visual">
              ${
                acc.brand === 'MC'
                  ? `<div class="bank-card__mc"><span></span><span></span></div>`
                  : `<span class="bank-card__brand">VISA</span>`
              }
              <span class="bank-card__issuer">FINORA</span>
            </div>
            <div class="bank-card__info">
              <div class="bank-card__name">${escapeHTML(acc.name)}</div>
              <div class="bank-card__balance tabular-nums">${formatCurrency(bal)}</div>
              <div class="bank-card__number">
                <span>${escapeHTML(acc.maskedNumber)}</span>
                <button type="button" class="bank-card__copy" data-copy-num="${escapeHTML(acc.cardNumber)}" title="Copy full number" aria-label="Copy card number">
                  <i data-lucide="copy"></i>
                </button>
              </div>
            </div>
          </div>
          <div class="detail-list">
            <div class="detail-row"><span class="detail-row__label">Institution</span><span class="detail-row__value">${escapeHTML(acc.institution)}</span></div>
            <div class="detail-row"><span class="detail-row__label">Type</span><span class="detail-row__value">${escapeHTML(acc.type)}</span></div>
            <div class="detail-row"><span class="detail-row__label">Status</span><span class="detail-row__value"><span class="badge badge--success">${escapeHTML(acc.status)}</span></span></div>
          </div>
        </div>
      `;
      })
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [cardsGrid] });
    cardsGrid.querySelectorAll('[data-copy-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyNum || '');
        showToast('Card number copied');
      });
    });
  }
}

function openAddAccountModal() {
  openModal({
    title: 'Link Demo Bank Account',
    bodyHTML: `
      <form id="add-acc-form" class="form-grid">
        <div class="form-group form-group--full">
          <label class="form-label">Account / Card Name</label>
          <input type="text" name="name" class="form-control" placeholder="e.g., Finora Sapphire Checking" required />
        </div>
        <div class="form-group">
          <label class="form-label">Institution</label>
          <input type="text" name="institution" class="form-control" placeholder="Finora Bank" required />
        </div>
        <div class="form-group">
          <label class="form-label">Card Network</label>
          <select name="brand" class="form-control">
            <option value="VISA">VISA</option>
            <option value="MC">Mastercard</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Account Type</label>
          <input type="text" name="type" class="form-control" value="Checking" required />
        </div>
        <div class="form-group">
          <label class="form-label">Starting Balance</label>
          <input type="number" name="startingBalance" min="0" step="0.01" class="form-control" value="2500" required />
        </div>
      </form>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary" id="acc-cancel">Cancel</button>
      <button type="submit" form="add-acc-form" class="btn btn-primary">Add Account</button>
    `,
    onMount: (el) => {
      el.querySelector('#acc-cancel').addEventListener('click', () => closeModal());
      el.querySelector('#add-acc-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const last4 = String(Math.floor(1000 + Math.random() * 9000));
        const brand = fd.get('brand');
        const prefix = brand === 'MC' ? '5582' : '4532';
        const fullNum = `${prefix} 8821 4401 ${last4}`;

        updateState((s) => {
          s.accounts.push({
            id: `acc-${Date.now()}`,
            name: fd.get('name').trim(),
            institution: fd.get('institution').trim(),
            type: fd.get('type').trim(),
            brand,
            cardNumber: fullNum,
            maskedNumber: `•••• •••• •••• ${last4}`,
            startingBalance: Number(fd.get('startingBalance')) || 0,
            status: 'Active',
          });
          return s;
        });
        closeModal();
        showToast('Demo account added');
      });
    },
  });
}
