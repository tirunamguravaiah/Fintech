/* ==========================================================================
   FINORA AI Assistant – Rule-Based Local Financial Intelligence
   ========================================================================== */

import { getState, updateState } from '../utils/storage.js?v=2';
import {
  getTotalBalance,
  getSummaryMetrics,
  getCategoryBreakdown,
  getBudgetUtilization,
} from '../utils/calculations.js';
import { formatCurrency } from '../utils/currency.js?v=2';
import { escapeHTML } from '../utils/formatters.js';
import { showToast } from '../components/notifications.js';

function generateAssistantReply(promptText) {
  const q = promptText.toLowerCase();
  const state = getState();
  const totalBalance = getTotalBalance(state.accounts, state.transactions);
  const metrics = getSummaryMetrics(state.transactions, 'month');
  const expenses = getCategoryBreakdown(state.transactions, 'expense', 'month');

  if (q.includes('cashflow') || q.includes('cash flow') || q.includes('summary')) {
    return `This month you have ${formatCurrency(metrics.totalIncome)} in income and ${formatCurrency(metrics.totalSpending)} in expenses, leaving a net cashflow of ${formatCurrency(metrics.totalEarning)} (${metrics.savingsRate.toFixed(1)}% savings rate).`;
  }

  if (q.includes('highest') || q.includes('top expense') || q.includes('spend')) {
    if (!expenses.length) return 'You have no recorded expenses this month yet.';
    const top = expenses[0];
    return `Your highest expense category this month is ${top.category} at ${formatCurrency(top.amount)}. Average transaction spend is ${formatCurrency(metrics.avgSpending)}.`;
  }

  if (q.includes('forecast') || q.includes('balance')) {
    const projected3m = totalBalance + metrics.totalEarning * 3;
    return `Your current total balance across ${state.accounts.length} accounts is ${formatCurrency(totalBalance)}. At your current monthly net pace (${formatCurrency(metrics.totalEarning)}/mo), your projected 3-month balance is ${formatCurrency(projected3m)}.`;
  }

  if (q.includes('budget')) {
    const statuses = state.budgets.map((b) => {
      const u = getBudgetUtilization(b, state.transactions);
      return `${b.category}: ${u.percent}% (${formatCurrency(u.spent)} / ${formatCurrency(u.limit)})`;
    });
    return statuses.length
      ? `Here is your current monthly budget status:\n• ${statuses.join('\n• ')}`
      : 'You have not created any category budgets yet. Visit the Budgets page to set monthly limits.';
  }

  if (q.includes('saving') || q.includes('goal')) {
    const totalSaved = state.goals.reduce((s, g) => s + Number(g.currentAmount || 0), 0);
    const totalTarget = state.goals.reduce((s, g) => s + Number(g.targetAmount || 0), 0);
    return `You have ${state.goals.length} savings goals with ${formatCurrency(totalSaved)} saved toward ${formatCurrency(totalTarget)}. Consider allocating 20% of your monthly net income (${formatCurrency(Math.max(0, metrics.totalIncome * 0.2))}) to accelerate your next milestone.`;
  }

  return `Local ledger summary: Total Balance is ${formatCurrency(totalBalance)}, Monthly Income is ${formatCurrency(metrics.totalIncome)}, and Monthly Spending is ${formatCurrency(metrics.totalSpending)}. Ask about cashflow, highest expenses, budgets, savings goals, or balance forecasts.`;
}

export function initAssistant() {
  const feedEl = document.getElementById('ai-chat-feed');
  const formEl = document.getElementById('ai-chat-form');
  const inputEl = document.getElementById('ai-chat-input');
  const attachBtn = document.getElementById('ai-attach-btn');
  const fileInput = document.getElementById('ai-file-input');
  const clearBtn = document.getElementById('ai-clear-btn');

  if (!feedEl || !formEl || !inputEl) return;

  const renderHistory = () => {
    const history = getState().aiHistory || [];
    feedEl.innerHTML = history
      .map(
        (msg) => `
      <div class="ai-msg ai-msg--${msg.role === 'user' ? 'user' : 'bot'}">
        <div style="white-space: pre-line;">${escapeHTML(msg.text)}</div>
        ${
          msg.role === 'bot'
            ? `<div class="ai-msg__actions">
                <button type="button" class="ai-msg__copy" data-copy-text="${escapeHTML(msg.text)}">
                  <i data-lucide="copy"></i> Copy
                </button>
              </div>`
            : ''
        }
      </div>
    `
      )
      .join('');

    if (window.lucide) window.lucide.createIcons({ nodes: [feedEl] });
    feedEl.scrollTop = feedEl.scrollHeight;

    feedEl.querySelectorAll('.ai-msg__copy').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyText || '');
        showToast('Response copied to clipboard');
      });
    });
  };

  const sendPrompt = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    updateState((s) => {
      s.aiHistory = [...(s.aiHistory || []), { role: 'user', text: trimmed }];
      return s;
    });
    inputEl.value = '';
    renderHistory();

    // Typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'ai-msg ai-msg--bot';
    typingEl.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;
    feedEl.appendChild(typingEl);
    feedEl.scrollTop = feedEl.scrollHeight;

    setTimeout(() => {
      const reply = generateAssistantReply(trimmed);
      updateState((s) => {
        s.aiHistory = [...(s.aiHistory || []), { role: 'bot', text: reply }];
        return s;
      });
      renderHistory();
    }, 550);
  };

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendPrompt(inputEl.value);
  });

  document.querySelectorAll('[data-ai-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => sendPrompt(chip.dataset.aiPrompt));
  });

  if (attachBtn && fileInput) {
    attachBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      showToast(`Attached "${file.name}" for local analysis`);
      sendPrompt(`Analyze attached statement ${file.name} and show my cashflow`);
      fileInput.value = '';
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      updateState((s) => {
        s.aiHistory = [];
        return s;
      });
      renderHistory();
      showToast('Assistant conversation cleared');
    });
  }

  renderHistory();
}
