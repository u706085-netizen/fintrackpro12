/* analytics.js */
import { StorageEngine } from './storage.js';
import { Utils } from './utils.js';
import { Charts } from './chart.js';
import { AIAdviser } from './ai.js';

let flowChart = null;
let categoryChart = null;
let trendChart = null;

/**
 * Initialize analytics page with all calculations and visualizations
 */
function initAnalytics() {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  calculateAnalytics(currentUser.id);
  renderAnalyticsCharts(currentUser.id);
  renderComparison(currentUser.id);
  renderInsights(currentUser.id);
}

/**
 * Main analytics calculations and rendering
 */
function calculateAnalytics(userId) {
  const transactions = StorageEngine.getTransactions(userId);
  const targets = StorageEngine.getSavingTargets(userId);
  
  // Get current and previous month data
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const prevMonthStart = new Date(currentYear, currentMonth - 1, 1);
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);

  // Filter transactions for current month
  const currentMonthTx = transactions.filter(t => {
    const tx = new Date(t.date);
    return tx >= currentMonthStart && tx <= currentMonthEnd;
  });

  if (transactions.length === 0 || currentMonthTx.length === 0) {
    updateElement('analytics-total-income', Utils.formatCurrency(0), 'text-success');
    updateElement('analytics-total-expense', Utils.formatCurrency(0), 'text-danger');
    updateElement('analytics-monthly-saving', Utils.formatCurrency(0), 'text-success');
    updateElement('analytics-cash-flow', Utils.formatCurrency(0), 'text-success');

    const cashflowStatus = document.getElementById('analytics-cashflow-status');
    if (cashflowStatus) {
      cashflowStatus.textContent = 'Belum ada transaksi';
      cashflowStatus.className = 'text-tertiary';
    }

    updateElement('analytics-health-score', '-');
    updateElement('analytics-health-label', 'Belum ada data');
    updateElement('analytics-saving-rate', '0%');
    updateElement('analytics-expense-ratio', '0%');
    animateHealthRing(0);

    updateElement('analytics-daily-spending', Utils.formatCurrency(0));
    updateElement('analytics-largest-tx', Utils.formatCurrency(0));
    updateElement('analytics-active-category', '-');

    renderRankings({}, 'expense-ranking-list', '#f43f5e');
    renderRankings({}, 'income-ranking-list', '#6366f1');
    renderComparison(userId);
    renderInsights(userId);
    renderAnalyticsCharts(userId);
    return;
  }

  // Calculate totals for current month
  let incomeTotal = 0;
  let expenseTotal = 0;
  const expensesByCategory = {};
  const incomeByCategory = {};
  let largestTx = 0;
  let largestTxNote = '';

  currentMonthTx.forEach(t => {
    const val = Number(t.amount);
    if (t.type === 'income') {
      incomeTotal += val;
      incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + val;
    } else if (t.type === 'expense') {
      expenseTotal += val;
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + val;
      if (val > largestTx) {
        largestTx = val;
        largestTxNote = t.note || t.category;
      }
    }
  });

  const savingTotal = incomeTotal - expenseTotal;
  const cashFlow = incomeTotal - expenseTotal;

  // 1. Update Monthly Summary Cards
  updateElement('analytics-total-income', Utils.formatCurrency(incomeTotal), 'text-success');
  updateElement('analytics-total-expense', Utils.formatCurrency(expenseTotal), 'text-danger');
  updateElement('analytics-monthly-saving', Utils.formatCurrency(savingTotal), savingTotal >= 0 ? 'text-success' : 'text-danger');
  updateElement('analytics-cash-flow', Utils.formatCurrency(cashFlow), cashFlow >= 0 ? 'text-success' : 'text-danger');

  const cashflowStatus = document.getElementById('analytics-cashflow-status');
  if (cashflowStatus) {
    if (cashFlow >= incomeTotal * 0.3) {
      cashflowStatus.textContent = '✓ Sehat - Surplus baik';
      cashflowStatus.className = 'text-success';
    } else if (cashFlow >= 0) {
      cashflowStatus.textContent = '⚠ Wajar - Sedikit surplus';
      cashflowStatus.className = 'text-warning';
    } else {
      cashflowStatus.textContent = '✗ Defisit - Perlu perhatian';
      cashflowStatus.className = 'text-danger';
    }
  }

  // 2. Calculate Financial Health Score
  const savingRate = incomeTotal > 0 ? (savingTotal / incomeTotal) * 100 : 0;
  const expenseRatio = incomeTotal > 0 ? (expenseTotal / incomeTotal) * 100 : 0;

  // Health score calculation (0-100)
  let healthScore = 0;
  
  // Saving rate component (0-40 points): >30% = 40, <0% = 0
  if (savingRate >= 30) {
    healthScore += 40;
  } else if (savingRate > 0) {
    healthScore += Math.round((savingRate / 30) * 40);
  }

  // Expense ratio component (0-40 points): <50% = 40, >100% = 0
  if (expenseRatio <= 50) {
    healthScore += 40;
  } else if (expenseRatio < 100) {
    healthScore += Math.round((40 * (100 - expenseRatio)) / 50);
  }

  // Cash flow component (0-20 points): positive = 20, negative = 0
  if (cashFlow > 0) {
    healthScore += 20;
  }

  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  // Determine health label
  let healthLabel = 'Perlu Perbaikan';
  if (healthScore >= 80) healthLabel = 'Sangat Baik';
  else if (healthScore >= 60) healthLabel = 'Baik';
  else if (healthScore >= 40) healthLabel = 'Cukup';
  else if (healthScore >= 20) healthLabel = 'Kurang';

  // Update health score circle
  updateElement('analytics-health-score', healthScore.toString());
  updateElement('analytics-health-label', healthLabel);
  updateElement('analytics-saving-rate', `${Math.round(savingRate)}%`);
  updateElement('analytics-expense-ratio', `${Math.round(expenseRatio)}%`);

  // Animate health score ring
  animateHealthRing(healthScore);

  // 3. Calculate Key Metrics
  const uniqueDays = new Set(currentMonthTx.map(t => t.date)).size || 1;
  const avgDailySpending = Math.round(expenseTotal / uniqueDays);
  updateElement('analytics-daily-spending', Utils.formatCurrency(avgDailySpending));
  updateElement('analytics-largest-tx', Utils.formatCurrency(largestTx));

  // 4. Most Active Category (most transactions)
  const allCategories = {};
  currentMonthTx.forEach(t => {
    allCategories[t.category] = (allCategories[t.category] || 0) + 1;
  });
  const mostActiveCategory = Object.entries(allCategories).sort((a, b) => b[1] - a[1])[0];
  updateElement('analytics-active-category', mostActiveCategory ? mostActiveCategory[0] : '-');

  // 5. Update Trend Indicators
  updateTrendIndicators(document.getElementById('analytics-income-trend'), 0);
  updateTrendIndicators(document.getElementById('analytics-expense-trend'), 0);

  // 6. Render Category Rankings
  renderRankings(expensesByCategory, 'expense-ranking-list', '#f43f5e');
  renderRankings(incomeByCategory, 'income-ranking-list', '#6366f1');
}

/**
 * Animate health score circle SVG ring
 */
function animateHealthRing(score) {
  const ring = document.getElementById('health-score-ring');
  if (ring) {
    const percentage = score / 100;
    const circumference = 2 * Math.PI * 90; // radius = 90
    const offset = circumference * (1 - percentage);
    
    // Add gradient dynamically
    let svg = ring.closest('svg');
    let defs = svg.querySelector('defs');
    if (!defs) {
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
      gradient.setAttribute('id', 'health-gradient');
      gradient.setAttribute('x1', '0%');
      gradient.setAttribute('y1', '0%');
      gradient.setAttribute('x2', '100%');
      gradient.setAttribute('y2', '100%');
      
      const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop1.setAttribute('offset', '0%');
      stop1.setAttribute('stop-color', '#6366f1');
      
      const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
      stop2.setAttribute('offset', '100%');
      stop2.setAttribute('stop-color', '#8b5cf6');
      
      gradient.appendChild(stop1);
      gradient.appendChild(stop2);
      defs.appendChild(gradient);
      svg.insertBefore(defs, svg.firstChild);
    }
    
    ring.style.strokeDashoffset = offset;
  }
}

/**
 * Render category rankings with progress bars
 */
function renderRankings(categoriesData, elementId, colorHex) {
  const container = document.getElementById(elementId);
  if (!container) return;

  const items = Object.entries(categoriesData).sort((a, b) => b[1] - a[1]);
  const totalSum = items.reduce((sum, item) => sum + item[1], 0) || 1;

  if (items.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem 0; color: var(--text-tertiary);">
        <i class="ri-inbox-line" style="font-size: 2rem; display: block; margin-bottom: var(--spacing-sm);"></i>
        <span>Belum ada data tersedia</span>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map(([category, value]) => {
    const percent = Math.min(100, Math.round((value / totalSum) * 100));
    return `
      <div class="ranking-item fade-in">
        <div class="ranking-item__header">
          <div class="ranking-item__label">
            <div class="ranking-item__color-dot" style="background-color: ${colorHex}"></div>
            <span>${Utils.escapeHTML(category)}</span>
          </div>
          <span class="ranking-item__value">${Utils.formatCurrency(value)} (${percent}%)</span>
        </div>
        <div class="ranking-item__bar-container">
          <div class="ranking-item__bar-fill" style="width: ${percent}%; background-color: ${colorHex};"></div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render Monthly Comparison with trend indicators
 */
function renderComparison(userId) {
  const transactions = StorageEngine.getTransactions(userId);
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  // Get current month data
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);
  const currentMonthTx = transactions.filter(t => {
    const tx = new Date(t.date);
    return tx >= currentMonthStart && tx <= currentMonthEnd;
  });

  // Get previous month data
  const prevMonthStart = new Date(currentYear, currentMonth - 1, 1);
  const prevMonthEnd = new Date(currentYear, currentMonth, 0);
  const prevMonthTx = transactions.filter(t => {
    const tx = new Date(t.date);
    return tx >= prevMonthStart && tx <= prevMonthEnd;
  });

  // Calculate totals
  const [currentIncome, currentExpense] = calculateMonthTotals(currentMonthTx);
  const [prevIncome, prevExpense] = calculateMonthTotals(prevMonthTx);

  const currentSaving = currentIncome - currentExpense;
  const prevSaving = prevIncome - prevExpense;

  // Update comparison cards
  updateElement('comparison-income-current', Utils.formatCurrency(currentIncome));
  updateElement('comparison-income-prev', Utils.formatCurrency(prevIncome));
  updateElement('comparison-expense-current', Utils.formatCurrency(currentExpense));
  updateElement('comparison-expense-prev', Utils.formatCurrency(prevExpense));
  updateElement('comparison-saving-current', Utils.formatCurrency(currentSaving));
  updateElement('comparison-saving-prev', Utils.formatCurrency(prevSaving));

  // Update trend indicators
  updateTrendIndicator('trend-income', currentIncome, prevIncome);
  updateTrendIndicator('trend-expense', currentExpense, prevExpense);
  updateTrendIndicator('trend-saving', currentSaving, prevSaving);
}

/**
 * Calculate income and expense for a month
 */
function calculateMonthTotals(transactions) {
  let income = 0;
  let expense = 0;
  
  transactions.forEach(t => {
    const val = Number(t.amount);
    if (t.type === 'income') income += val;
    else if (t.type === 'expense') expense += val;
  });

  return [income, expense];
}

/**
 * Update trend indicator (↑ ↓ →)
 */
function updateTrendIndicator(elementId, current, previous) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const threshold = previous * 0.05; // 5% threshold for "stable"
  
  if (current > previous + threshold) {
    element.textContent = '↑';
    element.className = 'comparison-trend trend-up';
  } else if (current < previous - threshold) {
    element.textContent = '↓';
    element.className = 'comparison-trend trend-down';
  } else {
    element.textContent = '→';
    element.className = 'comparison-trend trend-stable';
  }
}

/**
 * Render Smart Insights based on financial data
 */
function renderInsights(userId) {
  const transactions = StorageEngine.getTransactions(userId);
  const targets = StorageEngine.getSavingTargets(userId);
  
  const insights = [];

  // Get current month data
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);
  
  const currentMonthTx = transactions.filter(t => {
    const tx = new Date(t.date);
    return tx >= currentMonthStart && tx <= currentMonthEnd;
  });

  const insightsContainer = document.getElementById('analytics-insights-list');
  if (!insightsContainer) return;

  if (currentMonthTx.length === 0) {
    insightsContainer.innerHTML = `
      <div class="insight-card insight-card--info fade-in">
        <div class="insight-icon">
          <i class="ri-information-line"></i>
        </div>
        <div class="insight-text">
          <div class="insight-title">Belum ada data transaksi</div>
          <div class="insight-description">Tambahkan transaksi pertama Anda agar analisis keuangan dapat muncul di sini.</div>
        </div>
      </div>
    `;
    return;
  }

  let incomeTotal = 0;
  let expenseTotal = 0;
  const categories = {};

  currentMonthTx.forEach(t => {
    const val = Number(t.amount);
    if (t.type === 'income') incomeTotal += val;
    else if (t.type === 'expense') {
      expenseTotal += val;
      categories[t.category] = (categories[t.category] || 0) + val;
    }
  });

  const expenseRatio = incomeTotal > 0 ? expenseTotal / incomeTotal : 0;
  const savingRate = incomeTotal > 0 ? (incomeTotal - expenseTotal) / incomeTotal : 0;

  // Generate insights
  if (expenseRatio > 0.9) {
    insights.push({
      type: 'danger',
      icon: 'ri-error-warning-fill',
      title: 'Peringatan Pengeluaran',
      message: `Pengeluaran Anda mencapai ${Math.round(expenseRatio * 100)}% dari pemasukan. Segera kurangi pengeluaran untuk menghindari defisit.`
    });
  } else if (expenseRatio > 0.75) {
    insights.push({
      type: 'warning',
      icon: 'ri-alert-fill',
      title: 'Pengeluaran Tinggi',
      message: `Rasio pengeluaran ${Math.round(expenseRatio * 100)}% cukup tinggi. Pertimbangkan untuk menghemat di kategori tertentu.`
    });
  }

  if (savingRate >= 0.3) {
    insights.push({
      type: 'success',
      icon: 'ri-checkbox-circle-fill',
      title: 'Tabungan Baik',
      message: `Luar biasa! Anda berhasil menabung ${Math.round(savingRate * 100)}% dari pemasukan bulan ini.`
    });
  } else if (savingRate < 0) {
    insights.push({
      type: 'danger',
      icon: 'ri-error-warning-fill',
      title: 'Defisit Bulan Ini',
      message: `Anda mengalami defisit ${Utils.formatCurrency(Math.abs(incomeTotal - expenseTotal))} bulan ini. Tinjau kembali pengeluaran.`
    });
  }

  // Find most expensive category
  if (Object.keys(categories).length > 0) {
    const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
    const highest = sorted[0];
    const catPercent = (highest[1] / expenseTotal) * 100;
    
    if (catPercent > 40) {
      insights.push({
        type: 'warning',
        icon: 'ri-alert-fill',
        title: 'Kategori Dominan',
        message: `${highest[0]} menyumbang ${Math.round(catPercent)}% dari total pengeluaran Anda.`
      });
    }
  }

  // Check savings targets
  if (targets.length > 0) {
    let totalAllocated = 0;
    let totalTarget = 0;
    
    targets.forEach(t => {
      totalTarget += t.targetAmount;
      totalAllocated += Math.min(t.targetAmount, incomeTotal - expenseTotal);
    });

    const targetProgress = totalTarget > 0 ? (totalAllocated / totalTarget) * 100 : 0;
    
    if (targetProgress >= 80) {
      insights.push({
        type: 'success',
        icon: 'ri-checkbox-circle-fill',
        title: 'Target Tercapai',
        message: `Anda telah mengalokasikan ${Math.round(targetProgress)}% dari target tabungan bulan ini.`
      });
    }
  }

  // Add default insight if no insights generated
  if (insights.length === 0) {
    insights.push({
      type: 'warning',
      icon: 'ri-lightbulb-flash-line',
      title: 'Tips Finansial',
      message: 'Mulai catat lebih banyak transaksi untuk mendapatkan rekomendasi finansial yang lebih akurat.'
    });
  }

  // Render insights
  if (insightsContainer) {
    insightsContainer.innerHTML = insights.slice(0, 4).map(insight => `
      <div class="insight-item fade-in insight-item--${insight.type}">
        <div class="insight-icon">
          <i class="${insight.icon}"></i>
        </div>
        <div class="insight-content">
          <div class="insight-title">${insight.title}</div>
          <div class="insight-message">${insight.message}</div>
        </div>
      </div>
    `).join('');
  }
}

/**
 * Render all charts (bar, pie, line)
 */
function renderAnalyticsCharts(userId) {
  const transactions = StorageEngine.getTransactions(userId);
  const today = new Date();

  // 1. Bar Chart: Monthly Income vs Expense (6 months)
  const flowCanvas = document.getElementById('analytics-flow-chart');
  if (flowCanvas) {
    const monthlyData = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = d.toLocaleString('id-ID', { month: 'short' });
      monthlyData[label] = { income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      const key = tDate.toLocaleString('id-ID', { month: 'short' });
      if (monthlyData[key]) {
        if (t.type === 'income') monthlyData[key].income += t.amount;
        else if (t.type === 'expense') monthlyData[key].expense += t.amount;
      }
    });

    const labels = Object.keys(monthlyData);
    const incomes = labels.map(l => monthlyData[l].income);
    const expenses = labels.map(l => monthlyData[l].expense);

    if (flowChart) flowChart.destroy();
    flowChart = Charts.createCashFlowChart(flowCanvas, labels, incomes, expenses);
  }

  // 2. Pie Chart: Expense Category Distribution (current month)
  const catCanvas = document.getElementById('analytics-category-chart');
  if (catCanvas) {
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const currentMonthStart = new Date(currentYear, currentMonth, 1);
    const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0);

    const expensesByCategory = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const tDate = new Date(t.date);
        if (tDate >= currentMonthStart && tDate <= currentMonthEnd) {
          expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        }
      }
    });

    const labels = Object.keys(expensesByCategory);
    const values = Object.values(expensesByCategory);

    if (categoryChart) categoryChart.destroy();
    if (labels.length > 0) {
      categoryChart = Charts.createCategoryPieChart(catCanvas, labels, values);
    } else {
      const ctx = catCanvas.getContext('2d');
      ctx.clearRect(0, 0, catCanvas.width, catCanvas.height);
    }
  }

  // 3. Line Chart: Balance Progression (12 months)
  const trendCanvas = document.getElementById('analytics-trend-chart');
  if (trendCanvas) {
    const monthlyAllocations = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = d.toLocaleString('id-ID', { month: 'short', year: '2-digit' });
      monthlyAllocations[label] = 0;
    }

    let cumulativeBalance = 0;
    const sortedTx = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const monthlyGroups = {};
    sortedTx.forEach(t => {
      const tDate = new Date(t.date);
      const key = tDate.toLocaleString('id-ID', { month: 'short', year: '2-digit' });
      const val = t.type === 'income' ? t.amount : -t.amount;
      monthlyGroups[key] = (monthlyGroups[key] || 0) + val;
    });

    const labels = Object.keys(monthlyAllocations);
    const trendValues = [];
    
    labels.forEach(label => {
      cumulativeBalance += (monthlyGroups[label] || 0);
      trendValues.push(Math.max(0, cumulativeBalance));
    });

    if (trendChart) trendChart.destroy();
    trendChart = Charts.createLineChart(trendCanvas, labels, trendValues, 'Perkembangan Saldo', '#8b5cf6');
  }
}

/**
 * Helper: Update element text and class
 */
function updateElement(elementId, text, className = '') {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = text;
    if (className) {
      element.className = className;
    }
  }
}

/**
 * Helper: Update trend indicators
 */
function updateTrendIndicators(element, value) {
  if (element) {
    // This is placeholder for trend updates
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  initAnalytics();

  // Listen for real-time updates
  window.addEventListener('transactionsUpdated', () => initAnalytics());
  window.addEventListener('savingsUpdated', () => initAnalytics());
  window.addEventListener('themeChanged', () => renderAnalyticsCharts(currentUser.id));
});
