/* ai.js */
import { StorageEngine } from './storage.js';
import { Utils } from './utils.js';

export const AIAdviser = {
  /**
   * Generates comprehensive scoring metrics for a user
   * @param {string} userId 
   */
  calculateScores(userId) {
    const transactions = StorageEngine.getTransactions(userId);
    const targets = StorageEngine.getSavingTargets(userId);

    // Calculate basic totals
    let income = 0;
    let expense = 0;
    const catSums = {};

    transactions.forEach(t => {
      const val = Number(t.amount);
      if (t.type === 'income') {
        income += val;
      } else if (t.type === 'expense') {
        expense += val;
        catSums[t.category] = (catSums[t.category] || 0) + val;
      }
    });

    const netSurplus = income - expense;
    
    // 1. Cash Flow Score (Surplus vs Income)
    let cashFlowScore = 0;
    if (income > 0) {
      const ratio = netSurplus / income;
      if (ratio >= 0.3) cashFlowScore = 100; // Saving 30%+ is elite
      else if (ratio >= 0.1) cashFlowScore = 50 + (ratio - 0.1) * 250; // 50 to 100
      else if (ratio >= 0) cashFlowScore = 20 + ratio * 300; // 20 to 50
      else cashFlowScore = Math.max(0, 20 + (ratio * 50)); // negative ratio reduces score
    }
    cashFlowScore = Math.round(cashFlowScore);

    // 2. Expense Score (Lower ratio is better)
    let expenseScore = 0;
    if (income > 0) {
      const ratio = expense / income;
      if (ratio <= 0.5) expenseScore = 100; // Under 50% is excellent
      else if (ratio <= 0.8) expenseScore = 100 - (ratio - 0.5) * 200; // 40 to 100
      else expenseScore = Math.max(5, 40 - (ratio - 0.8) * 100);
    }
    expenseScore = Math.round(expenseScore);

    // 3. Saving Score (Based on target accomplishments)
    let savingScore = 40; // Default baseline if no targets
    if (targets.length > 0) {
      let totalAllocation = Math.max(0, netSurplus);
      let totalTargetSum = 0;
      let totalAllocatedSum = 0;

      targets.forEach(t => {
        totalTargetSum += t.targetAmount;
        const allocated = Math.min(t.targetAmount, totalAllocation);
        totalAllocatedSum += allocated;
        totalAllocation = Math.max(0, totalAllocation - allocated);
      });

      const progressRatio = totalTargetSum > 0 ? (totalAllocatedSum / totalTargetSum) : 0;
      savingScore = 30 + Math.round(progressRatio * 70);
    }

    // 4. Budget Score (Checking excessive categories)
    let budgetScore = 100;
    if (income > 0) {
      // Warnings for specific categories
      if ((catSums['Makanan'] || 0) / income > 0.25) budgetScore -= 20; // >25% on food
      if ((catSums['Hiburan'] || 0) / income > 0.15) budgetScore -= 20; // >15% on entertainment
      if ((catSums['Belanja'] || 0) / income > 0.20) budgetScore -= 15; // >20% on shopping
      if ((catSums['Lainnya'] || 0) / income > 0.10) budgetScore -= 10; // >10% on miscellaneous
      budgetScore = Math.max(10, budgetScore);
    }

    // 5. General Financial Health Score
    const healthScore = Math.round((cashFlowScore + expenseScore + savingScore + budgetScore) / 4);

    let rating = 'Waspada';
    if (healthScore >= 80) rating = 'Prima';
    else if (healthScore >= 55) rating = 'Sehat';
    else if (healthScore >= 35) rating = 'Rentan';

    return {
      healthScore,
      cashFlowScore,
      expenseScore,
      savingScore,
      budgetScore,
      rating
    };
  },

  /**
   * Evaluates transactions to generate structured notification logs
   * @param {string} userId 
   * @returns {array}
   */
  generateNotifications(userId) {
    const transactions = StorageEngine.getTransactions(userId);
    const targets = StorageEngine.getSavingTargets(userId);
    
    let income = 0;
    let expense = 0;
    const catSums = {};

    transactions.forEach(t => {
      const val = Number(t.amount);
      if (t.type === 'income') {
        income += val;
      } else if (t.type === 'expense') {
        expense += val;
        catSums[t.category] = (catSums[t.category] || 0) + val;
      }
    });

    const alerts = [];

    if (income > 0) {
      const ratio = expense / income;
      if (ratio > 0.8) {
        alerts.push({
          type: 'danger',
          message: `Rasio pengeluaran Anda kritis! Mencapai <strong>${Math.round(ratio*100)}%</strong> dari total pemasukan.`
        });
      } else if (ratio > 0.6) {
        alerts.push({
          type: 'warning',
          message: `Rasio pengeluaran melebihi batas ideal (<strong>${Math.round(ratio*100)}%</strong>). Disarankan untuk hemat.`
        });
      }

      // Category checks
      if ((catSums['Makanan'] || 0) / income > 0.25) {
        alerts.push({
          type: 'warning',
          message: `Pengeluaran <strong>Makanan</strong> terlalu tinggi, memakan <strong>${Math.round((catSums['Makanan']/income)*100)}%</strong> dari anggaran Anda.`
        });
      }

      if ((catSums['Hiburan'] || 0) / income > 0.15) {
        alerts.push({
          type: 'warning',
          message: `Pengeluaran <strong>Hiburan & Rekreasi</strong> melebihi 15% pemasukan. Pertimbangkan alternatif gratis.`
        });
      }
    }

    // Targets checks
    let remainingSurplus = Math.max(0, income - expense);
    targets.forEach(t => {
      const allocated = Math.min(t.targetAmount, remainingSurplus);
      remainingSurplus = Math.max(0, remainingSurplus - allocated);
      const percent = Math.round((allocated / t.targetAmount) * 100);

      if (percent >= 100) {
        alerts.push({
          type: 'success',
          message: `Target tabungan <strong>"${t.name}"</strong> telah tercapai sepenuhnya! Selamat!`
        });
      } else if (percent >= 80) {
        alerts.push({
          type: 'success',
          message: `Target tabungan <strong>"${t.name}"</strong> sudah mencapai <strong>${percent}%</strong>. Sedikit lagi!`
        });
      }
    });

    return alerts;
  },

  /**
   * Renders AI page with scores and deep suggestions list
   * @param {string} userId 
   */
  renderAIPage(userId) {
    const transactions = StorageEngine.getTransactions(userId);
    const targets = StorageEngine.getSavingTargets(userId);
    const scores = this.calculateScores(userId);
    const notifications = this.generateNotifications(userId);

    const noTransactions = transactions.length === 0;
    const ratingEl = document.getElementById('ai-health-rating');
    const labelEl = document.getElementById('ai-health-description');
    const container = document.getElementById('ai-insights-container');
    if (!container) return;

    if (noTransactions) {
      this.animateScoreCircle('health-circle', 0);
      this.animateScoreCircle('cashflow-circle', 0);
      this.animateScoreCircle('expense-circle', 0);
      this.animateScoreCircle('saving-circle', 0);
      this.animateScoreCircle('budget-circle', 0);

      if (ratingEl) {
        ratingEl.textContent = 'N/A';
        ratingEl.className = 'badge';
      }

      if (labelEl) {
        labelEl.textContent = 'Tambahkan transaksi pertama Anda untuk melihat skor AI yang akurat.';
      }

      container.innerHTML = `
        <div class="card insight-card insight-card--info fade-in">
          <div class="insight-card__icon">
            <i class="ri-information-line"></i>
          </div>
          <div class="insight-card__content">
            <span class="insight-card__title">Belum ada aktivitas keuangan</span>
            <p class="insight-card__desc">Silakan tambahkan transaksi pemasukan atau pengeluaran pertama Anda agar FinTrack Pro dapat menghitung skor finansial secara akurat.</p>
          </div>
        </div>
      `;
      return;
    }

    // 1. Draw rating scores values
    this.animateScoreCircle('health-circle', scores.healthScore);
    this.animateScoreCircle('cashflow-circle', scores.cashFlowScore);
    this.animateScoreCircle('expense-circle', scores.expenseScore);
    this.animateScoreCircle('saving-circle', scores.savingScore);
    this.animateScoreCircle('budget-circle', scores.budgetScore);

    if (ratingEl) {
      ratingEl.textContent = scores.rating;
      ratingEl.className = 'badge';
      if (scores.healthScore >= 80) ratingEl.classList.add('badge--success');
      else if (scores.healthScore >= 55) ratingEl.classList.add('badge--warning');
      else ratingEl.classList.add('badge--danger');
    }

    if (labelEl) {
      if (scores.healthScore >= 80) {
        labelEl.textContent = 'Kondisi finansial Anda sangat sehat! Anda memiliki tabungan yang kuat dan budget terkontrol baik.';
      } else if (scores.healthScore >= 55) {
        labelEl.textContent = 'Keuangan Anda stabil, namun ada beberapa alokasi yang perlu dihemat untuk mempercepat target tabungan.';
      } else {
        labelEl.textContent = 'Keuangan Anda rentan. Alokasi pengeluaran bulanan hampir menghabiskan seluruh pemasukan. Segera kurangi pengeluaran konsumtif.';
      }
    }

    // 2. Draw Recommendations lists

    let html = '';

    // Add seeded static advice lists depending on scores
    if (notifications.length > 0) {
      html += notifications.map(notif => {
        let title = 'Saran Keuangan';
        let desc = notif.message;
        let tips = '';

        if (notif.type === 'danger') {
          title = 'Peringatan Defisit';
          tips = 'Buat prioritas kebutuhan penting (Makan, Kos/Cicilan, Utilitas) dan tunda pembelian gadget atau hiburan baru.';
        } else if (notif.message.includes('Makanan')) {
          title = 'Optimasi Belanja Makanan';
          tips = 'Mulai memasak sendiri di rumah dan kurangi pemesanan makanan online. Menghemat biaya makan bisa mengembalikan cashflow Anda ke zona hijau.';
        } else if (notif.message.includes('Hiburan')) {
          title = 'Kontrol Hiburan';
          tips = 'Alokasikan budget hiburan di awal bulan secara cash (amplop) agar tidak melebih batas transaksi.';
        } else if (notif.type === 'success') {
          title = 'Prestasi Finansial';
          tips = 'Luar biasa! Alokasikan sisa dana surplus ke target berikutnya atau investasikan pada instrumen reksa dana/saham.';
        }

        return `
          <div class="card insight-card insight-card--${notif.type} fade-in">
            <div class="insight-card__icon">
              <i class="${notif.type === 'danger' ? 'ri-error-warning-fill' : notif.type === 'warning' ? 'ri-alert-fill' : 'ri-checkbox-circle-fill'}"></i>
            </div>
            <div class="insight-card__content">
              <span class="insight-card__title">${title}</span>
              <p class="insight-card__desc">${desc}</p>
              <div class="insight-card__tips">
                <strong>Tips FinTrack Pro:</strong> ${tips}
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      html += `
        <div class="card insight-card insight-card--success fade-in">
          <div class="insight-card__icon">
            <i class="ri-heart-pulse-fill"></i>
          </div>
          <div class="insight-card__content">
            <span class="insight-card__title">Keuangan Sangat Prima</span>
            <p class="insight-card__desc">Sistem AI tidak mendeteksi anomali pengeluaran. Arus kas Anda seimbang dan efisien.</p>
            <div class="insight-card__tips">
              <strong>Tips FinTrack Pro:</strong> Pertahankan kedisiplinan ini dan mulailah berinvestasi jangka panjang.
            </div>
          </div>
        </div>
      `;
    }

    // Add generic financial tips/motivations as well
    html += `
      <div class="card insight-card insight-card--info fade-in">
        <div class="insight-card__icon">
          <i class="ri-lightbulb-fill"></i>
        </div>
        <div class="insight-card__content">
          <span class="insight-card__title">Tips Aturan Keuangan 50/30/20</span>
          <p class="insight-card__desc">Bagi pemasukan bersih Anda: 50% untuk Kebutuhan Pokok, 30% untuk Keinginan Pribadi, dan minimal 20% untuk Tabungan/Investasi.</p>
        </div>
      </div>
      <div class="card insight-card insight-card--info fade-in">
        <div class="insight-card__icon">
          <i class="ri-shield-user-fill"></i>
        </div>
        <div class="insight-card__content">
          <span class="insight-card__title">Pentingnya Dana Darurat</span>
          <p class="insight-card__desc">Pastikan Anda memiliki simpanan dana darurat setara 3 hingga 6 kali pengeluaran bulanan sebelum memulai investasi yang berisiko tinggi.</p>
        </div>
      </div>
    `;

    container.innerHTML = html;
  },

  /**
   * Helper to set svg offset values for gauges
   * @param {string} id 
   * @param {number} score 0-100
   */
  animateScoreCircle(id, score) {
    const circle = document.querySelector(`#${id} .ai-score-card__circle-fill`);
    const valEl = document.querySelector(`#${id} .ai-score-card__circle-value strong`);
    
    if (!circle) return;

    // Radius of circle is 45, circumference is 2 * pi * r ≈ 283
    const circumference = 283;
    const offset = circumference - (score / 100) * circumference;

    // Set styling transitions
    circle.style.strokeDashoffset = offset;
    if (valEl) {
      valEl.textContent = score;
    }

    // Color code the circle border
    if (score >= 80) circle.style.stroke = 'var(--success)';
    else if (score >= 50) circle.style.stroke = 'var(--warning)';
    else circle.style.stroke = 'var(--danger)';
  }
};

// Bind on page load
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  // Render if on AI insight page
  if (document.getElementById('ai-insights-container')) {
    AIAdviser.renderAIPage(currentUser.id);

    // Dynamic update bindings
    window.addEventListener('transactionsUpdated', () => {
      AIAdviser.renderAIPage(currentUser.id);
    });
    window.addEventListener('savingsUpdated', () => {
      AIAdviser.renderAIPage(currentUser.id);
    });
  }
});
