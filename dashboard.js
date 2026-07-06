/* dashboard.js */
import { StorageEngine } from './storage.js';
import { Utils } from './utils.js';
import { AnimationHelper } from './animation.js';
import { Charts } from './chart.js';
import { ModalHelper } from './modal.js';
import { AIAdviser } from './ai.js';

let cashFlowChart = null;
let currentChartPeriod = 30;

/**
 * Initializes and draws the dashboard values
 */
function initDashboard() {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  // Set user greeting with time-based message
  updateGreeting(currentUser.name);

  // Load calculations
  updateBalanceSummary(currentUser.id);
  renderSpendingCategories(currentUser.id);
  renderRecentTransactions(currentUser.id);
  renderSavingsOverview(currentUser.id);
  renderFinancialHealthWidget(currentUser.id);
  renderAIInsights(currentUser.id);
  renderCharts(currentUser.id, currentChartPeriod);
}

/**
 * Update greeting based on time
 */
function updateGreeting(userName) {
  const greetingEl = document.getElementById('user-greeting');
  const greetingTimeEl = document.getElementById('greeting-time');
  
  if (!greetingEl) return;

  const hours = new Date().getHours();
  let greetText = 'Halo';
  let timeMessage = 'Pantau kesehatan finansial Anda hari ini';
  
  if (hours < 11) {
    greetText = 'Selamat Pagi';
    timeMessage = 'Mulai hari Anda dengan perencanaaan finansial';
  } else if (hours < 15) {
    greetText = 'Selamat Siang';
    timeMessage = 'Pantau progress finansial Anda';
  } else if (hours < 18) {
    greetText = 'Selamat Sore';
    timeMessage = 'Cek transaksi hari ini';
  } else {
    greetText = 'Selamat Malam';
    timeMessage = 'Ringkasan keuangan Anda hari ini';
  }

  greetingEl.textContent = `${greetText}, ${userName}! 👋`;
  if (greetingTimeEl) greetingTimeEl.textContent = timeMessage;
}

/**
 * Updates balance summary with monthly change percentage
 * @param {string} userId 
 */
function updateBalanceSummary(userId) {
  const transactions = StorageEngine.getTransactions(userId);
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  // Current month
  let currentIncome = 0;
  let currentExpense = 0;
  let currentSaving = 0;

  // Last month
  let lastMonthIncome = 0;
  let lastMonthExpense = 0;

  transactions.forEach(t => {
    const tDate = new Date(t.date);
    const tMonth = tDate.getMonth();
    const tYear = tDate.getFullYear();

    if (tMonth === currentMonth && tYear === currentYear) {
      if (t.type === 'income') currentIncome += Number(t.amount);
      else currentExpense += Number(t.amount);
      if (t.category === 'Investasi' || t.category === 'Bonus') {
        currentSaving += Number(t.amount);
      }
    } else if (tMonth === lastMonth && tYear === lastMonthYear) {
      if (t.type === 'income') lastMonthIncome += Number(t.amount);
      else lastMonthExpense += Number(t.amount);
    }
  });

  const currentBalance = currentIncome - currentExpense;
  const lastMonthBalance = lastMonthIncome - lastMonthExpense;
  const percentChange = lastMonthBalance !== 0 
    ? Math.round(((currentBalance - lastMonthBalance) / Math.abs(lastMonthBalance)) * 100) 
    : 0;
  const isPositive = percentChange >= 0;

  // Update balance amount
  const balanceEl = document.getElementById('total-balance');
  if (balanceEl) {
    AnimationHelper.countUp(balanceEl, currentBalance, 600, Utils.formatCurrency);
  }

  // Update balance change
  const changeEl = document.getElementById('balance-change-percent');
  if (changeEl) {
    const icon = isPositive ? 'ri-arrow-up-line' : 'ri-arrow-down-line';
    const color = isPositive ? 'color: var(--success);' : 'color: var(--danger);';
    changeEl.innerHTML = `<i class="${icon}"></i> ${Math.abs(percentChange)}% dari bulan lalu`;
    changeEl.style.cssText = `font-size: 0.85rem; ${color} margin-top: 0.5rem;`;
  }

  // Update income, expense, saving
  const incomeEl = document.getElementById('total-income');
  const expenseEl = document.getElementById('total-expense');
  const savingEl = document.getElementById('total-saving');

  if (incomeEl) AnimationHelper.countUp(incomeEl, currentIncome, 600, Utils.formatCurrency);
  if (expenseEl) AnimationHelper.countUp(expenseEl, currentExpense, 600, Utils.formatCurrency);
  if (savingEl) AnimationHelper.countUp(savingEl, currentSaving, 600, Utils.formatCurrency);
}

/**
 * Renders top spending categories
 * @param {string} userId 
 */
function renderSpendingCategories(userId) {
  const container = document.getElementById('spending-categories-list');
  if (!container) return;

  const transactions = StorageEngine.getTransactions(userId);
  
  // Get current month expenses only
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const categoryMap = {};
  let totalExpense = 0;

  transactions.forEach(t => {
    const tDate = new Date(t.date);
    if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear && t.type === 'expense') {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
      totalExpense += Number(t.amount);
    }
  });

  const sortedCategories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (sortedCategories.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem 1rem; color: var(--text-tertiary);">
        <i class="ri-inbox-line" style="font-size: 2rem; display: block; margin-bottom: var(--spacing-sm);"></i>
        <p style="font-size: 0.85rem;">Belum ada pengeluaran bulan ini</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sortedCategories.map(([category, amount]) => {
    const percent = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
    return `
      <div class="category-item fade-in">
        <div class="category-info">
          <div class="category-icon">
            <i class="ri-shopping-cart-line"></i>
          </div>
          <div>
            <div class="category-name">${Utils.escapeHTML(category)}</div>
          </div>
        </div>
        <div style="text-align: right;">
          <div class="category-amount">${Utils.formatCurrency(amount)}</div>
          <div class="category-percent">${percent}%</div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Renders recent transactions list on Dashboard
 * @param {string} userId 
 */
function renderRecentTransactions(userId) {
  const container = document.getElementById('recent-transactions-list');
  if (!container) return;

  const transactions = StorageEngine.getTransactions(userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (transactions.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem 1rem; color: var(--text-tertiary);">
        <i class="ri-inbox-line" style="font-size: 2rem; display: block; margin-bottom: var(--spacing-sm);"></i>
        <p style="font-size: 0.85rem;">Belum ada transaksi. Mulai dengan mencatat transaksi baru!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = transactions.map(t => {
    const isIncome = t.type === 'income';
    const amountSign = isIncome ? '+' : '-';
    const iconClass = isIncome ? 'ri-arrow-left-down-line' : 'ri-arrow-right-up-line';
    const colorClass = isIncome ? 'text-success' : 'text-danger';
    const iconWrapper = isIncome ? 'transaction-item__icon--income' : 'transaction-item__icon--expense';

    return `
      <div class="transaction-item fade-in">
        <div class="transaction-item__left">
          <div class="transaction-item__icon ${iconWrapper}">
            <i class="${iconClass}"></i>
          </div>
          <div class="transaction-item__info">
            <span class="transaction-item__name">${Utils.escapeHTML(t.note || t.category)}</span>
            <span class="transaction-item__date">${Utils.formatDate(t.date)}</span>
          </div>
        </div>
        <div class="transaction-item__right">
          <span class="transaction-item__amount ${colorClass}">${amountSign} ${Utils.formatCurrency(t.amount)}</span>
          <span class="transaction-item__category">${t.category}</span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Renders savings target progress
 * @param {string} userId 
 */
function renderSavingsOverview(userId) {
  const container = document.getElementById('savings-target-summary');
  if (!container) return;

  const targets = StorageEngine.getSavingTargets(userId).slice(0, 3);
  const transactions = StorageEngine.getTransactions(userId);

  if (targets.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 1.5rem 0; color: var(--text-tertiary);">
        <i class="ri-hand-coin-line" style="font-size: 2rem; display: block; margin-bottom: var(--spacing-sm);"></i>
        <p style="font-size: 0.85rem; margin-bottom: var(--spacing-sm);">Belum ada target tabungan.</p>
        <a href="saving-target.html" class="btn btn--primary btn--sm\">Buat Target</a>
      </div>
    `;
    return;
  }

  const totalSavingsAllocation = transactions
    .filter(t => t.category === 'Investasi' || t.category === 'Bonus')
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
  
  let remainingSavings = Math.max(0, totalSavingsAllocation);

  container.innerHTML = targets.map((t, idx) => {
    const allocated = Math.min(t.targetAmount, remainingSavings);
    remainingSavings = Math.max(0, remainingSavings - allocated);
    const percent = Math.min(100, Math.round((allocated / t.targetAmount) * 100));
    const daysLeft = Utils.getDaysLeft(t.deadline);

    return `
      <div class="target-item">
        <div class="target-header">
          <span class="target-name">${Utils.escapeHTML(t.name)}</span>
          <span class="target-percent">${percent}%</span>
        </div>
        <div class="target-progress">
          <div class="target-progress-bar" style="width: ${percent}%;"></div>
        </div>
        <div class="target-meta">
          <span>${Utils.formatCurrency(allocated)} / ${Utils.formatCurrency(t.targetAmount)}</span>
          <span>${daysLeft} hari lagi</span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Dynamic financial health score
 * @param {string} userId 
 */
function renderFinancialHealthWidget(userId) {
  const scoreEl = document.getElementById('financial-health-score');
  const statusSection = document.getElementById('health-status-section');
  const ringEl = document.getElementById('health-score-ring');
  
  if (!scoreEl || !statusSection) return;

  const transactions = StorageEngine.getTransactions(userId);
  if (transactions.length === 0) {
    scoreEl.textContent = 'N/A';

    if (ringEl) {
      const circumference = 2 * Math.PI * 55;
      ringEl.style.strokeDashoffset = circumference;
      ringEl.style.stroke = 'var(--text-tertiary)';
    }

    const badges = statusSection.querySelectorAll('.health-badge');
    badges.forEach(b => b.style.display = 'none');
    return;
  }

  const data = AIAdviser.calculateScores(userId);
  const score = data.healthScore;

  scoreEl.textContent = score;

  // Animate SVG ring
  if (ringEl) {
    const circumference = 2 * Math.PI * 55;
    const offset = circumference - (score / 100) * circumference;
    ringEl.style.strokeDashoffset = offset;
    
    // Color based on score
    let color = 'var(--primary)';
    if (score >= 80) color = 'var(--success)';
    else if (score >= 50) color = 'var(--warning)';
    else color = 'var(--danger)';
    ringEl.style.stroke = `var(${color})`;
  }

  // Show status badge
  const badges = statusSection.querySelectorAll('.health-badge');
  badges.forEach(b => b.style.display = 'none');

  if (score >= 80) {
    statusSection.querySelector('.badge--excellent').style.display = 'flex';
  } else if (score >= 50) {
    statusSection.querySelector('.badge--good').style.display = 'flex';
  } else if (score >= 20) {
    statusSection.querySelector('.badge--fair').style.display = 'flex';
  } else {
    statusSection.querySelector('.badge--poor').style.display = 'flex';
  }
}

/**
 * Render AI insights with icons and descriptions
 * @param {string} userId 
 */
function renderAIInsights(userId) {
  const container = document.getElementById('ai-insights-list');
  if (!container) return;

  const transactions = StorageEngine.getTransactions(userId);
  if (transactions.length === 0) {
    container.innerHTML = `
      <div class="insight-card insight-card--info fade-in">
        <div class="insight-icon">
          <i class="ri-information-line"></i>
        </div>
        <div class="insight-text">
          <div class="insight-title">Belum ada transaksi</div>
          <div class="insight-description">Mulai catat transaksi pertama Anda untuk mendapatkan rekomendasi AI cerdas.</div>
        </div>
      </div>
    `;
    return;
  }

  const notifications = AIAdviser.generateNotifications(userId);

  if (notifications.length === 0) {
    container.innerHTML = `
      <div class="insight-card insight-card--success fade-in">
        <div class="insight-icon">
          <i class="ri-checkbox-circle-line"></i>
        </div>
        <div class="insight-text">
          <div class="insight-title">Sempurna!</div>
          <div class="insight-description">Keuangan Anda terpantau sehat. Tidak ada anomali.</div>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = notifications.slice(0, 3).map(notif => {
    const cardClass = notif.type === 'danger' ? 'insight-card--danger' : notif.type === 'warning' ? 'insight-card--warning' : 'insight-card--success';
    const icon = notif.type === 'danger' ? 'ri-error-warning-line' : notif.type === 'warning' ? 'ri-alert-line' : 'ri-lightbulb-flash-line';
    
    let title = 'Insight Keuangan';
    if (notif.type === 'danger') title = 'Peringatan Defisit';
    else if (notif.type === 'warning') title = 'Perhatian Pengeluaran';
    else if (notif.type === 'success') title = 'Prestasi Target';

    return `
      <div class="insight-card ${cardClass} fade-in">
        <div class="insight-icon">
          <i class="${icon}"></i>
        </div>
        <div class="insight-text">
          <div class="insight-title">${title}</div>
          <div class="insight-description">${notif.message}</div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Setup and draw Chart.js cash flows with period toggle
 * @param {string} userId 
 * @param {number} days 
 */
function renderCharts(userId, days = 30) {
  const canvas = document.getElementById('cash-flow-chart-canvas');
  if (!canvas) return;

  const transactions = StorageEngine.getTransactions(userId);
  const today = new Date();

  // Filter transactions within the period
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - days);

  const filtered = transactions.filter(t => new Date(t.date) >= startDate);

  if (days === 7) {
    // Daily breakdown for 7 days
    const dailyData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('id-ID', { weekday: 'short', month: 'short', day: 'numeric' });
      dailyData[label] = { income: 0, expense: 0 };
    }

    filtered.forEach(t => {
      const tDate = new Date(t.date);
      const label = tDate.toLocaleDateString('id-ID', { weekday: 'short', month: 'short', day: 'numeric' });
      if (dailyData[label]) {
        if (t.type === 'income') dailyData[label].income += t.amount;
        else dailyData[label].expense += t.amount;
      }
    });

    const labels = Object.keys(dailyData);
    const incomes = labels.map(l => dailyData[l].income);
    const expenses = labels.map(l => dailyData[l].expense);

    if (cashFlowChart) cashFlowChart.destroy();
    cashFlowChart = Charts.createCashFlowChart(canvas, labels, incomes, expenses);
  } else if (days === 30) {
    // Daily breakdown for 30 days
    const dailyData = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const label = `${d.getDate()} ${d.toLocaleString('id-ID', { month: 'short' })}`;
      dailyData[label] = { income: 0, expense: 0 };
    }

    filtered.forEach(t => {
      const tDate = new Date(t.date);
      const label = `${tDate.getDate()} ${tDate.toLocaleString('id-ID', { month: 'short' })}`;
      if (dailyData[label]) {
        if (t.type === 'income') dailyData[label].income += t.amount;
        else dailyData[label].expense += t.amount;
      }
    });

    const labels = Object.keys(dailyData);
    const incomes = labels.map(l => dailyData[l].income);
    const expenses = labels.map(l => dailyData[l].expense);

    if (cashFlowChart) cashFlowChart.destroy();
    cashFlowChart = Charts.createCashFlowChart(canvas, labels, incomes, expenses);
  } else {
    // Monthly for 12 months
    const monthlyData = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = d.toLocaleString('id-ID', { month: 'short', year: '2-digit' });
      monthlyData[label] = { income: 0, expense: 0 };
    }

    filtered.forEach(t => {
      const tDate = new Date(t.date);
      const key = tDate.toLocaleString('id-ID', { month: 'short', year: '2-digit' });
      if (monthlyData[key]) {
        if (t.type === 'income') monthlyData[key].income += t.amount;
        else monthlyData[key].expense += t.amount;
      }
    });

    const labels = Object.keys(monthlyData);
    const incomes = labels.map(l => monthlyData[l].income);
    const expenses = labels.map(l => monthlyData[l].expense);

    if (cashFlowChart) cashFlowChart.destroy();
    cashFlowChart = Charts.createCashFlowChart(canvas, labels, incomes, expenses);
  }
}

/**
 * Handle quick action modal with pre-set type
 */
function setupQuickActionModals() {
  const incomeBtn = document.getElementById('btn-quick-income');
  const expenseBtn = document.getElementById('btn-quick-expense');

  if (incomeBtn) {
    incomeBtn.addEventListener('click', () => {
      document.getElementById('qa-type').value = 'income';
      const tabs = document.querySelectorAll('#quick-action-modal .form-tab-btn');
      tabs.forEach(t => t.className = 'form-tab-btn');
      document.querySelector('#quick-action-modal .form-tab-btn[data-type=\"income\"]').classList.add('active--income');
      ModalHelper.open('quick-action-modal');
    });
  }

  if (expenseBtn) {
    expenseBtn.addEventListener('click', () => {
      document.getElementById('qa-type').value = 'expense';
      const tabs = document.querySelectorAll('#quick-action-modal .form-tab-btn');
      tabs.forEach(t => t.className = 'form-tab-btn');
      document.querySelector('#quick-action-modal .form-tab-btn[data-type=\"expense\"]').classList.add('active--expense');
      ModalHelper.open('quick-action-modal');
    });
  }
}

/**
 * Handle chart period toggle
 */
function setupChartPeriodToggle() {
  const periodBtns = document.querySelectorAll('.period-btn');
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  periodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const period = Number(btn.getAttribute('data-period'));
      currentChartPeriod = period;

      periodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      renderCharts(currentUser.id, period);
    });
  });
}

/**
 * Handle quick action form submission
 */
function handleQuickActionSubmit(e) {
  e.preventDefault();
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  const type = document.getElementById('qa-type').value;
  const amount = Number(document.getElementById('qa-amount').value);
  const category = document.getElementById('qa-category').value;
  const date = document.getElementById('qa-date').value;
  const note = document.getElementById('qa-note').value;

  if (!amount || amount <= 0 || !category || !date) {
    AnimationHelper.showToast('Mohon lengkapi semua field dengan benar.', 'danger');
    return;
  }

  const newTx = {
    id: Utils.generateId('t'),
    userId: currentUser.id,
    type,
    amount,
    category,
    date,
    note
  };

  StorageEngine.addTransaction(newTx);
  AnimationHelper.showToast('Transaksi berhasil ditambahkan!', 'success');
  ModalHelper.close('quick-action-modal');
  
  document.getElementById('quick-action-form').reset();
}

// Bind load hooks
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  initDashboard();
  setupQuickActionModals();
  setupChartPeriodToggle();

  // Listen for storage events to update real-time
  window.addEventListener('transactionsUpdated', () => initDashboard());
  window.addEventListener('savingsUpdated', () => initDashboard());
  window.addEventListener('themeChanged', () => renderCharts(currentUser.id, currentChartPeriod));

  // Quick Action form submission
  const qaForm = document.getElementById('quick-action-form');
  if (qaForm) {
    qaForm.addEventListener('submit', handleQuickActionSubmit);
    
    const dateInput = document.getElementById('qa-date');
    if (dateInput) {
      dateInput.value = new Date().toISOString().split('T')[0];
    }
  }
});
