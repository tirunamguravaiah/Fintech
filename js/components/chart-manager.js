/* ==========================================================================
   FINORA Chart Manager – Chart.js Lifecycle & Theme-Aware Rendering
   ========================================================================== */

import { formatCurrency, formatWholeCurrency } from '../utils/currency.js?v=2';

const chartRegistry = new Map();

function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    textPrimary: styles.getPropertyValue('--color-text-primary').trim() || '#14241F',
    textSecondary: styles.getPropertyValue('--color-text-secondary').trim() || '#87918B',
    border: styles.getPropertyValue('--color-border').trim() || '#E8ECE9',
    darkForest: '#073D32',
    emerald: '#16A36A',
    lime: '#9BE86A',
  };
}

export function destroyChart(canvasId) {
  const existing = chartRegistry.get(canvasId);
  if (existing) {
    existing.destroy();
    chartRegistry.delete(canvasId);
  }
}

export function renderNetWorthDonut(canvasId, segments) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;
  destroyChart(canvasId);

  const chart = new window.Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: segments.map((s) => s.label),
      datasets: [
        {
          data: segments.map((s) => s.value),
          backgroundColor: segments.map((s) => s.color),
          borderWidth: 2,
          borderColor: getComputedStyle(document.documentElement).getPropertyValue('--color-white').trim() || '#FFFFFF',
          borderRadius: 6,
          spacing: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.label}: ${formatWholeCurrency(ctx.parsed)}`,
          },
        },
      },
    },
  });

  chartRegistry.set(canvasId, chart);
  return chart;
}

export function renderCashflowBarChart(canvasId, series) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;
  destroyChart(canvasId);

  const colors = getThemeColors();

  const chart = new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels: series.labels,
      datasets: [
        {
          label: 'Income',
          data: series.income,
          backgroundColor: colors.darkForest,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.65,
          categoryPercentage: 0.72,
        },
        {
          label: 'Expense',
          data: series.expense,
          backgroundColor: colors.lime,
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.65,
          categoryPercentage: 0.72,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: colors.textSecondary, font: { size: 11, family: 'JetBrains Mono' } },
        },
        y: {
          grid: { color: colors.border, drawTicks: false },
          border: { display: false },
          ticks: {
            color: colors.textSecondary,
            font: { size: 11, family: 'JetBrains Mono' },
            callback: (val) => formatCurrency(val, { compact: true, decimals: 0 }),
          },
        },
      },
    },
  });

  chartRegistry.set(canvasId, chart);
  return chart;
}

export function renderCategoryDoughnut(canvasId, breakdown) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;
  destroyChart(canvasId);

  const palette = ['#073D32', '#15803D', '#9BE86A', '#4B5550', '#B45309', '#B91C1C', '#6B726D', '#848C86'];

  const chart = new window.Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: breakdown.map((b) => b.category),
      datasets: [
        {
          data: breakdown.map((b) => b.amount),
          backgroundColor: breakdown.map((_, idx) => palette[idx % palette.length]),
          borderWidth: 2,
          borderColor: getComputedStyle(document.documentElement).getPropertyValue('--color-white').trim() || '#FFFFFF',
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: {
        legend: {
          position: 'right',
          labels: { boxWidth: 10, font: { size: 11, family: 'Inter' } },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed)}`,
          },
        },
      },
    },
  });

  chartRegistry.set(canvasId, chart);
  return chart;
}

export function renderTrendLineChart(canvasId, labels, values, label = 'Spending Trend') {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;
  destroyChart(canvasId);

  const colors = getThemeColors();

  const chart = new window.Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label,
          data: values,
          borderColor: colors.emerald,
          backgroundColor: 'rgba(22, 163, 106, 0.14)',
          fill: true,
          tension: 0.38,
          pointRadius: 4,
          pointBackgroundColor: colors.darkForest,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: colors.textSecondary } },
        y: {
          grid: { color: colors.border },
          border: { display: false },
          ticks: {
            color: colors.textSecondary,
            callback: (val) => formatCurrency(val, { compact: true, decimals: 0 }),
          },
        },
      },
    },
  });

  chartRegistry.set(canvasId, chart);
  return chart;
}
