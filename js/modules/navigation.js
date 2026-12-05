/* ==========================================================================
   FINORA Navigation – Shared Shell, Theme Toggle, Global Search (⌘F)
   ========================================================================== */

import { getState, updateState } from '../utils/storage.js?v=2';
import { openModal, closeModal } from '../components/modal.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import { formatDate } from '../utils/dates.js';
import { escapeHTML } from '../utils/formatters.js';

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.themeToggle === theme);
  });
}

export function initShell({ activePage = 'overview', basePath = './' } = {}) {
  const state = getState();
  applyTheme(state.settings.theme || 'light');

  const topNavItems = [
    { id: 'overview', label: 'Overview', href: `${basePath}index.html` },
    { id: 'activity', label: 'Activity', href: `${basePath}pages/activity.html` },
    { id: 'manage', label: 'Manage', href: `${basePath}pages/manage.html` },
    { id: 'program', label: 'Program', href: `${basePath}pages/program.html` },
    { id: 'account', label: 'Account', href: `${basePath}pages/account.html` },
    { id: 'reports', label: 'Reports', href: `${basePath}pages/reports.html` },
  ];

  const railItems = [
    { id: 'overview', tooltip: 'Overview', icon: 'layout-grid', href: `${basePath}index.html` },
    { id: 'analytics', tooltip: 'Analytics', icon: 'bar-chart-3', href: `${basePath}pages/analytics.html` },
    { id: 'transactions', tooltip: 'Transactions', icon: 'arrow-left-right', href: `${basePath}pages/transactions.html` },
    { id: 'budgets', tooltip: 'Budgets', icon: 'wallet', href: `${basePath}pages/budgets.html` },
    { id: 'savings', tooltip: 'Savings Goals', icon: 'piggy-bank', href: `${basePath}pages/savings.html` },
    { id: 'reports', tooltip: 'Reports', icon: 'pie-chart', href: `${basePath}pages/reports.html` },
  ];

  const initials = (state.profile.name || 'FM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const topbarEl = document.getElementById('finora-topbar');
  if (topbarEl) {
    topbarEl.innerHTML = `
      <div class="topbar__left">
        <a href="${basePath}index.html" class="brand-pill" aria-label="FINORA Home">
          <span class="brand-pill__logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L4 7l8 5 8-5-8-5z"/>
              <path d="M4 12l8 5 8-5"/>
              <path d="M4 17l8 5 8-5"/>
            </svg>
          </span>
          <span class="brand-pill__name">FINORA</span>
        </a>
        <nav class="topnav-pill" aria-label="Primary Navigation">
          ${topNavItems
            .map(
              (item) =>
                `<a href="${item.href}" class="topnav-pill__link ${activePage === item.id ? 'is-active' : ''}">${item.label}</a>`
            )
            .join('')}
        </nav>
      </div>
      <div class="topbar__right">
        <div class="search-pill" role="search">
          <i data-lucide="search" class="search-pill__icon"></i>
          <input type="text" id="global-search-input" class="search-pill__input" placeholder="Search" aria-label="Search transactions and pages" />
          <span class="search-pill__kbd">⌘F</span>
        </div>
        <a href="${basePath}pages/settings.html" class="icon-btn ${activePage === 'settings' ? 'is-active' : ''}" title="Settings" aria-label="Settings">
          <i data-lucide="settings"></i>
        </a>
        <button type="button" id="help-btn" class="icon-btn" title="Help & Shortcuts" aria-label="Help">
          <i data-lucide="help-circle"></i>
        </button>
        <a href="${basePath}pages/account.html" class="avatar-btn" title="${escapeHTML(state.profile.name)}" aria-label="Account Profile">
          ${escapeHTML(initials)}
        </a>
        <button type="button" id="mobile-menu-trigger" class="icon-btn mobile-menu-btn" aria-label="Open menu">
          <i data-lucide="menu"></i>
        </button>
      </div>
    `;
  }

  const railEl = document.getElementById('finora-rail');
  if (railEl) {
    railEl.innerHTML = `
      <div class="rail-pill" aria-label="Theme Switcher">
        <button type="button" class="rail-btn ${state.settings.theme === 'light' ? 'is-active' : ''}" data-theme-toggle="light" data-tooltip="Light Mode" aria-label="Light Mode">
          <i data-lucide="sun"></i>
        </button>
        <button type="button" class="rail-btn ${state.settings.theme === 'dark' ? 'is-active' : ''}" data-theme-toggle="dark" data-tooltip="Dark Mode" aria-label="Dark Mode">
          <i data-lucide="moon"></i>
        </button>
      </div>
      <nav class="rail-pill" aria-label="Quick Module Navigation">
        ${railItems
          .map(
            (item) => `
          <a href="${item.href}" class="rail-btn ${activePage === item.id ? 'is-active' : ''}" data-tooltip="${item.tooltip}" aria-label="${item.tooltip}">
            <i data-lucide="${item.icon}"></i>
          </a>
        `
          )
          .join('')}
      </nav>
    `;
  }

  const mobileNavEl = document.getElementById('finora-mobile-nav');
  if (mobileNavEl) {
    const mobileItems = [
      { id: 'overview', label: 'Overview', icon: 'layout-grid', href: `${basePath}index.html` },
      { id: 'transactions', label: 'Activity', icon: 'arrow-left-right', href: `${basePath}pages/transactions.html` },
      { id: 'analytics', label: 'Analytics', icon: 'bar-chart-3', href: `${basePath}pages/analytics.html` },
      { id: 'budgets', label: 'Budgets', icon: 'wallet', href: `${basePath}pages/budgets.html` },
      { id: 'settings', label: 'Settings', icon: 'settings', href: `${basePath}pages/settings.html` },
    ];
    mobileNavEl.innerHTML = mobileItems
      .map(
        (item) => `
      <a href="${item.href}" class="mobile-nav__item ${activePage === item.id ? 'is-active' : ''}">
        <i data-lucide="${item.icon}"></i>
        <span>${item.label}</span>
      </a>
    `
      )
      .join('');
  }

  if (window.lucide) {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.5 } });
  }

  // Theme Toggle Handlers
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.dataset.themeToggle;
      updateState((s) => {
        s.settings.theme = nextTheme;
        return s;
      });
      applyTheme(nextTheme);
      window.dispatchEvent(new CustomEvent('finora:theme-changed', { detail: { theme: nextTheme } }));
    });
  });

  // Global Search Input + Cmd/Ctrl+F
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        openGlobalSearchModal(searchInput.value.trim(), basePath);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      if (searchInput && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    }
  });

  // Help Modal
  const helpBtn = document.getElementById('help-btn');
  if (helpBtn) {
    helpBtn.addEventListener('click', () => {
      openModal({
        title: 'FINORA Quick Guide & Shortcuts',
        bodyHTML: `
          <div class="detail-list">
            <div class="detail-row"><span class="detail-row__label">Global Search</span><span class="detail-row__value">⌘F / Ctrl+F + Enter</span></div>
            <div class="detail-row"><span class="detail-row__label">Data Storage</span><span class="detail-row__value">LocalStorage (Browser)</span></div>
            <div class="detail-row"><span class="detail-row__label">Currency Display</span><span class="detail-row__value">Settings → Display Currency</span></div>
            <div class="detail-row"><span class="detail-row__label">Demo Notice</span><span class="detail-row__value">Portfolio demo with fictional data</span></div>
          </div>
        `,
        footerHTML: `<button type="button" class="btn btn-primary" id="close-help-modal">Got it</button>`,
        onMount: (el) => {
          el.querySelector('#close-help-modal').addEventListener('click', () => closeModal());
        },
      });
    });
  }

  // Mobile Menu Drawer Modal
  const mobileBtn = document.getElementById('mobile-menu-trigger');
  if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
      openModal({
        title: 'FINORA Navigation',
        bodyHTML: `
          <div style="display:grid; gap:8px;">
            ${[...topNavItems, { id: 'analytics', label: 'Analytics', href: `${basePath}pages/analytics.html` }, { id: 'transactions', label: 'Transactions', href: `${basePath}pages/transactions.html` }, { id: 'budgets', label: 'Budgets', href: `${basePath}pages/budgets.html` }, { id: 'savings', label: 'Savings Goals', href: `${basePath}pages/savings.html` }, { id: 'settings', label: 'Settings', href: `${basePath}pages/settings.html` }]
              .map(
                (i) => `<a href="${i.href}" class="btn ${activePage === i.id ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;">${i.label}</a>`
              )
              .join('')}
          </div>
        `,
      });
    });
  }
}

function openGlobalSearchModal(query, basePath) {
  const state = getState();
  const q = query.toLowerCase();
  const matches = state.transactions
    .filter(
      (tx) =>
        !q ||
        tx.name.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.description || '').toLowerCase().includes(q)
    )
    .slice(0, 8);

  openModal({
    title: query ? `Search Results for "${escapeHTML(query)}"` : 'Quick Search',
    bodyHTML: matches.length
      ? `<div class="detail-list">
          ${matches
            .map(
              (tx) => `
            <div class="detail-row">
              <div>
                <div class="fw-semibold">${escapeHTML(tx.name)}</div>
                <div class="text-secondary" style="font-size:11px;">${escapeHTML(tx.category)} · ${escapeHTML(formatDate(tx.date))}</div>
              </div>
              <div class="fw-semibold ${tx.type === 'income' ? 'text-success' : 'text-danger'}">
                ${formatCurrency(tx.type === 'income' ? tx.amount : -tx.amount, { showSign: true })}
              </div>
            </div>
          `
            )
            .join('')}
        </div>`
      : `<div class="empty-state"><div class="empty-state__title">No matching transactions</div></div>`,
    footerHTML: `<a href="${basePath}pages/transactions.html" class="btn btn-primary">Open All Transactions</a>`,
  });
}
