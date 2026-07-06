/* chart.js */

// Retrieve theme values to style Chart.js
function getChartThemeColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    text: isDark ? '#94a3b8' : '#475569',
    grid: isDark ? '#1e293b' : '#e2e8f0',
    primary: isDark ? '#818cf8' : '#6366f1',
    secondary: isDark ? '#a78bfa' : '#8b5cf6',
    success: '#10b981',
    danger: '#f43f5e',
    tooltipBg: isDark ? '#1e293b' : '#ffffff',
    tooltipBorder: isDark ? '#334155' : '#cbd5e1'
  };
}

// Apply Chart.js global defaults lazily (called before first chart creation)
function applyChartDefaults() {
  if (window.Chart) {
    Chart.defaults.font.family = "'Outfit', 'Inter', sans-serif";
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
  }
}

export const Charts = {
  /**
   * Generates a Cash Flow bar/line combination chart
   * @param {string|HTMLCanvasElement} canvasId 
   * @param {string[]} labels 
   * @param {number[]} incomes 
   * @param {number[]} expenses 
   * @returns {Chart}
   */
  createCashFlowChart(canvasId, labels, incomes, expenses) {
    if (!window.Chart) return null;
    applyChartDefaults();
    const canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if (!canvas) return null;

    const colors = getChartThemeColors();
    const ctx = canvas.getContext('2d');

    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Pendapatan',
            data: incomes,
            backgroundColor: colors.primary,
            borderRadius: 6,
            barThickness: 16
          },
          {
            label: 'Pengeluaran',
            data: expenses,
            backgroundColor: colors.danger,
            borderRadius: 6,
            barThickness: 16
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: colors.text }
          },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: colors.text,
            bodyColor: colors.text,
            borderColor: colors.tooltipBorder,
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.text }
          },
          y: {
            grid: { color: colors.grid },
            ticks: { color: colors.text }
          }
        }
      }
    });
  },

  /**
   * Generates a Pie/Doughnut category summary representation
   * @param {string|HTMLCanvasElement} canvasId 
   * @param {string[]} labels 
   * @param {number[]} data 
   * @returns {Chart}
   */
  createCategoryPieChart(canvasId, labels, data) {
    if (!window.Chart) return null;
    const canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if (!canvas) return null;

    const colors = getChartThemeColors();
    const ctx = canvas.getContext('2d');

    const catColors = [
      '#6366f1', '#8b5cf6', '#10b981', '#f43f5e', '#f59e0b',
      '#0ea5e9', '#ec4899', '#14b8a6', '#84cc16', '#a855f7',
      '#f97316', '#64748b'
    ];

    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: catColors.slice(0, labels.length),
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: colors.text }
          },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: colors.text,
            bodyColor: colors.text,
            borderColor: colors.tooltipBorder,
            borderWidth: 1
          }
        },
        cutout: '70%'
      }
    });
  },

  /**
   * Generates a trend Line chart representation
   * @param {string|HTMLCanvasElement} canvasId 
   * @param {string[]} labels 
   * @param {number[]} data 
   * @param {string} labelName 
   * @param {string} colorHex 
   * @returns {Chart}
   */
  createLineChart(canvasId, labels, data, labelName = 'Trend', colorHex = '#6366f1') {
    if (!window.Chart) return null;
    const canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if (!canvas) return null;

    const colors = getChartThemeColors();
    const ctx = canvas.getContext('2d');

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: labelName,
          data: data,
          borderColor: colorHex,
          backgroundColor: 'transparent',
          borderWidth: 3,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: colorHex
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: colors.text,
            bodyColor: colors.text,
            borderColor: colors.tooltipBorder,
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.text }
          },
          y: {
            grid: { color: colors.grid },
            ticks: { color: colors.text }
          }
        }
      }
    });
  }
};
