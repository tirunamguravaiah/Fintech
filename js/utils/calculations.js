/* ==========================================================================
   FINORA Calculations – Single Source of Truth for All Financial Metrics
   ========================================================================== */

import { isInPeriod } from './dates.js';

export function getAccountBalance(account, transactions) {
  const delta = transactions
    .filter((tx) => tx.accountId === account.id)
    .reduce((sum, tx) => sum + (tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)), 0);
  return Number(account.startingBalance || 0) + delta;
}

export function getTotalBalance(accounts, transactions) {
  return accounts.reduce((sum, acc) => sum + getAccountBalance(acc, transactions), 0);
}

export function getSummaryMetrics(transactions, period = 'month') {
  const scoped = transactions.filter((tx) => isInPeriod(tx.date, period));

  const totalIncome = scoped
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const totalSpending = scoped
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const totalRevenue = scoped
    .filter((tx) => tx.type === 'income' && ['Freelance', 'Business', 'Investment'].includes(tx.category))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const netSavings = totalIncome - totalSpending;
  const savingsRate = totalIncome > 0 ? Math.max(0, (netSavings / totalIncome) * 100) : 0;

  const expenseTx = scoped.filter((tx) => tx.type === 'expense');
  const avgSpending = expenseTx.length > 0 ? totalSpending / expenseTx.length : 0;

  return {
    totalEarning: netSavings,
    totalIncome,
    totalSpending,
    totalRevenue,
    savingsRate,
    avgSpending,
    transactionCount: scoped.length,
  };
}

export function getCategoryBreakdown(transactions, type = 'expense', period = 'all', customStart = null, customEnd = null) {
  const map = new Map();
  transactions
    .filter((tx) => tx.type === type && isInPeriod(tx.date, period, customStart, customEnd))
    .forEach((tx) => {
      const prev = map.get(tx.category) || 0;
      map.set(tx.category, prev + Number(tx.amount));
    });

  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getNetWorthAllocation(accounts, transactions, goals) {
  const totalAccounts = getTotalBalance(accounts, transactions);
  const totalSavings = goals.reduce((sum, g) => sum + Number(g.currentAmount || 0), 0);
  const investmentIncome = transactions
    .filter((tx) => tx.type === 'income' && tx.category === 'Investment')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
  const totalExpenses = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  return {
    totalNetWorth: Math.max(0, totalAccounts + totalSavings),
    segments: [
      { label: 'Liquid Cash & Cards', value: Math.max(0, totalAccounts), color: '#073D32' },
      { label: 'Savings Goals', value: Math.max(0, totalSavings), color: '#9BE86A' },
      { label: 'Investments', value: Math.max(0, investmentIncome * 12), color: '#87918B' },
      { label: 'Monthly Outflow', value: Math.max(0, totalExpenses), color: '#D5DDD8' },
    ],
  };
}

export function getBudgetUtilization(budget, transactions) {
  const spent = transactions
    .filter((tx) => tx.type === 'expense' && tx.category === budget.category && isInPeriod(tx.date, 'month'))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const limit = Number(budget.limit) || 1;
  const remaining = Math.max(0, limit - spent);
  const percent = Math.round((spent / limit) * 100);

  return {
    spent,
    limit,
    remaining,
    percent,
    isExceeded: spent > limit,
  };
}

export function getCashflowSeries(transactions, period = 'year', customStart = null, customEnd = null) {
  const filtered = transactions.filter((tx) => isInPeriod(tx.date, period, customStart, customEnd));

  if (period === 'week' || period === 'weekly') {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const income = Array(7).fill(0);
    const expense = Array(7).fill(0);
    filtered.forEach((tx) => {
      const day = new Date(tx.date).getDay();
      const idx = day === 0 ? 6 : day - 1;
      if (tx.type === 'income') income[idx] += Number(tx.amount);
      else expense[idx] += Number(tx.amount);
    });
    return { labels, income, expense };
  }

  // Group by month (last 6-7 months or months in year)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const buckets = [];
  const count = period === 'quarter' || period === 'quarterly' ? 3 : 7;

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: monthNames[d.getMonth()],
      income: 0,
      expense: 0,
    });
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));
  filtered.forEach((tx) => {
    const d = new Date(tx.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const b = bucketMap.get(key);
    if (b) {
      if (tx.type === 'income') b.income += Number(tx.amount);
      else b.expense += Number(tx.amount);
    }
  });

  return {
    labels: buckets.map((b) => b.label),
    income: buckets.map((b) => Math.round(b.income)),
    expense: buckets.map((b) => Math.round(b.expense)),
  };
}
