import { StorageEngine } from './storage.js';

const TRANSLATIONS = {
  id: {
    navbarDashboard: 'Dashboard',
    navbarTransactions: 'Transaksi',
    navbarAnalytics: 'Analisis',
    navbarSavingTargets: 'Target Tabungan',
    navbarAIInsight: 'AI Insight',
    navbarProfile: 'Profil Saya',
    navbarSettings: 'Pengaturan',
    navbarLogout: 'Keluar',
    navbarMemberRole: 'Member Pro',

    pageTitleDashboard: 'Dashboard | FinTrack Pro',
    pageTitleTransaction: 'Riwayat Transaksi | FinTrack Pro',
    pageTitleAnalytics: 'Analisis Keuangan | FinTrack Pro',
    pageTitleSavingTarget: 'Target Tabungan | FinTrack Pro',
    pageTitleAIInsight: 'AI Insights | FinTrack Pro',
    pageTitleProfile: 'Profil Saya | FinTrack Pro',
    pageTitleSettings: 'Pengaturan | FinTrack Pro',
    pageTitleLogin: 'Masuk | FinTrack Pro',
    pageTitleRegister: 'Daftar | FinTrack Pro',

    dashboardGreeting: 'Halo, {name}! 👋',
    dashboardSubtitle: 'Pantau kesehatan finansial Anda hari ini',
    dashboardBalanceLabel: 'Saldo Saat Ini',
    dashboardBalanceChange: '12% dari bulan lalu',
    dashboardIncomeLabel: 'Income Bulan Ini',
    dashboardExpenseLabel: 'Expense Bulan Ini',
    dashboardSavingLabel: 'Saving Bulan Ini',
    dashboardQuickActions: 'Aksi Cepat',
    dashboardExpense: 'Pengeluaran',
    dashboardIncome: 'Pemasukan',
    dashboardTransactions: 'Transaksi',
    dashboardTarget: 'Target',
    dashboardCashFlow: 'Cash Flow',
    dashboardCashFlowSubtitle: 'Perbandingan Pemasukan vs Pengeluaran',
    dashboardCategoriesTitle: 'Kategori Pengeluaran Terbesar',
    dashboardCategoriesSubtitle: 'Top 5 kategori belanja Anda',
    dashboardRecentTitle: 'Transaksi Terbaru',
    dashboardRecentSubtitle: '5 transaksi terkini',
    dashboardViewAll: 'Lihat Semua',
    dashboardFinancialHealthTitle: 'Financial Health',
    dashboardFinancialHealthSubtitle: 'Skor kesehatan finansial Anda',
    dashboardSavingTargetsTitle: 'Target Tabungan',
    dashboardSavingTargetsButton: 'Kelola',
    dashboardAIInsightTitle: 'AI Insights',
    dashboardAIInsightSubtitle: 'Rekomendasi cerdas untuk Anda',
    dashboardQuickRecordTitle: 'Catat Transaksi Cepat',
    dashboardQuickRecordIncome: 'Pemasukan',
    dashboardQuickRecordExpense: 'Pengeluaran',
    dashboardQuickRecordAmountLabel: 'Nominal (Rupiah)',
    dashboardQuickRecordCategoryLabel: 'Kategori',
    dashboardQuickRecordDateLabel: 'Tanggal Transaksi',
    dashboardQuickRecordNoteLabel: 'Catatan singkat transaksi...',
    dashboardQuickRecordSave: 'Simpan Transaksi',

    transactionSearchPlaceholder: 'Cari catatan atau kategori...',
    transactionFilterAll: 'Semua Aliran',
    transactionFilterIncome: 'Pemasukan (+)',
    transactionFilterExpense: 'Pengeluaran (-)',
    transactionActionButton: 'Catat Transaksi',
    transactionNoMatch: 'Tidak ada transaksi ditemukan yang cocok dengan kriteria filter.',
    transactionTableDate: 'Tanggal',
    transactionTableType: 'Jenis',
    transactionTableCategory: 'Kategori',
    transactionTableNote: 'Catatan',
    transactionTableAmount: 'Nominal',
    transactionTableActions: 'Aksi',
    transactionModalAddTitle: 'Tambah Transaksi',
    transactionModalEditTitle: 'Ubah Transaksi',
    transactionModalTypeIncome: 'Pemasukan',
    transactionModalTypeExpense: 'Pengeluaran',
    transactionModalAmountLabel: 'Nominal (Rupiah)',
    transactionModalCategoryLabel: 'Kategori',
    transactionModalDateLabel: 'Tanggal Transaksi',
    transactionModalNoteLabel: 'Catatan Tambahan',
    transactionModalNotePlaceholder: 'Catatan singkat transaksi...',
    transactionModalCancel: 'Batal',
    transactionModalSave: 'Simpan Transaksi',

    analyticsIncomeTotal: 'Total Pemasukan',
    analyticsIncomeMeta: 'Semua pemasukan bulan ini',
    analyticsExpenseTotal: 'Total Pengeluaran',
    analyticsExpenseMeta: 'Semua pengeluaran bulan ini',
    analyticsSavingTitle: 'Tabungan (Saving)',
    analyticsSavingMeta: 'Sisa setelah pengeluaran',
    analyticsCashFlowTitle: 'Cash Flow',
    analyticsCashFlowMeta: 'Keseimbangan arus kas',
    analyticsHealthTitle: 'Financial Health Score',
    analyticsHealthSubtitle: 'Kesehatan finansial keseluruhan (0-100)',
    analyticsMetricsTitle: 'Metrik Utama',
    analyticsMetricsSubtitle: 'Ringkasan indikator finansial penting',
    analyticsDailySpending: 'Avg Daily Spending',
    analyticsLargestTx: 'Largest Transaction',
    analyticsActiveCategory: 'Most Active Category',
    analyticsFlowTitle: 'Income vs Expense Per Bulan',
    analyticsFlowSubtitle: 'Tren perbandingan volume bulanan',
    analyticsCategoryTitle: 'Pie Chart - Kategori Pengeluaran',
    analyticsCategorySubtitle: 'Distribusi persentase sektor keluar',
    analyticsTrendTitle: 'Line Chart - Perkembangan Saldo',
    analyticsTrendSubtitle: 'Tren pertumbuhan aset akumulatif berbasis waktu bulanan',
    analyticsTopExpenseTitle: 'Top Spending Categories',
    analyticsTopExpenseSubtitle: 'Urut dari terbesar ke terkecil',
    analyticsTopIncomeTitle: 'Top Income Categories',
    analyticsTopIncomeSubtitle: 'Urut dari terbesar ke terkecil',
    analyticsMonthlyComparisonTitle: 'Monthly Comparison',
    analyticsMonthlyComparisonSubtitle: 'Bandingkan bulan sekarang dengan bulan sebelumnya',
    analyticsCurrentMonth: 'Bulan Ini',
    analyticsPreviousMonth: 'Bulan Lalu',

    aiOverviewTitle: 'Analisis Kesehatan Keuangan Anda',
    aiOverviewDescription: 'Menganalisis riwayat transaksi dan target tabungan Anda untuk menghasilkan kesimpulan...',
    aiScoreLabel: 'Skor',
    aiScoreCardCashFlow: 'Skor Arus Kas',
    aiScoreCardCashFlowDesc: 'Rasio surplus vs pendapatan',
    aiScoreCardExpense: 'Skor Penghematan',
    aiScoreCardExpenseDesc: 'Rasio hemat pengeluaran',
    aiScoreCardSaving: 'Skor Tabungan',
    aiScoreCardSavingDesc: 'Kecepatan penyelesaian goal',
    aiScoreCardBudget: 'Skor Kepatuhan',
    aiScoreCardBudgetDesc: 'Kepatuhan batas kategori',
    aiInsightsTitle: 'Rekomendasi Pintar Untuk Anda',

    savingHeaderTitle: 'Kelola Target Tabungan',
    savingHeaderSubtitle: 'Capai target finansial Anda secara terstruktur dan otomatis.',
    savingCreateTarget: 'Buat Target Tabungan',
    savingModalTitleCreate: 'Buat Target Tabungan',
    savingModalTitleEdit: 'Ubah Target Tabungan',
    savingTargetNameLabel: 'Nama Target',
    savingTargetAmountLabel: 'Target Nominal (Rupiah)',
    savingTargetDeadlineLabel: 'Deadline Penyelesaian',
    savingTargetCancel: 'Batal',
    savingTargetSave: 'Simpan Target',

    loginSubtitle: 'Masuk untuk mengelola keuangan cerdas Anda',
    loginButton: 'Masuk',
    loginRegisterLink: 'Belum memiliki akun? Daftar Sekarang',
    loginDemoAccount: 'Masuk sebagai Demo',
    loginDemoSuccess: 'Akun demo berhasil dimasukkan.',
    loginSubmitSuccess: 'Login Berhasil! Mengalihkan ke dashboard...',
    loginErrorCredentials: 'Email atau kata sandi salah.',
    loginEmailRequired: 'Email wajib diisi.',
    loginEmailInvalid: 'Format email tidak valid.',
    loginPasswordRequired: 'Kata sandi wajib diisi.',

    registerTitle: 'Daftar Akun Baru',
    registerButton: 'Daftar Akun',
    registerHaveAccount: 'Sudah punya akun? Masuk',
    registerSuccess: 'Registrasi berhasil! Mengalihkan ke dashboard...',
    registerEmailExists: 'Email sudah terdaftar.',

    profileSaved: 'Profil berhasil diperbarui!',
    profilePasswordUpdated: 'Kata sandi berhasil diperbarui!',
    profilePasswordMismatch: 'Konfirmasi kata sandi tidak cocok.',
    profileAvatarSimulated: 'Foto profil disimulasikan berhasil diperbarui.',

    settingsHeading: 'Preferensi Aplikasi',
    settingsSubtitle: 'Atur mata uang primer, bahasa operasional, dan notifikasi alert email',
    settingsCurrencyLabel: 'Mata Uang Utama',
    settingsLanguageLabel: 'Bahasa Aplikasi',
    settingsAlertsLabel: 'Aktifkan pengingat email otomatis untuk batas limit mingguan',
    settingsSaveButton: 'Simpan Pengaturan',
    settingsUtilitiesTitle: 'Utilitas Data & Sistem',
    settingsUtilitiesSubtitle: 'Unduh cadangan transaksi keuangan Anda atau bersihkan data tersimpan',
    settingsExportCsv: 'Ekspor CSV',
    settingsResetDb: 'Bersihkan Data',
    settingsResetSubtitle: 'Menghapus seluruh catatan transaksi, target tabungan, dan mengembalikan data uji coba (demo) seperti semula. Tindakan ini tidak dapat dibatalkan.',
    settingsResetConfirm: 'Apakah Anda benar-benar yakin ingin mereset seluruh database keuangan Anda? Catatan saat ini akan dihapus permanen.',
    settingsSavedToast: 'Preferensi aplikasi berhasil disimpan!',
    settingsExportNoTransactions: 'Tidak ada transaksi untuk diekspor.',
    settingsExportSuccess: 'File CSV berhasil diunduh.',
    settingsResetSuccess: 'Database berhasil dibersihkan dan di-seed ulang.'
  },
  en: {
    navbarDashboard: 'Dashboard',
    navbarTransactions: 'Transactions',
    navbarAnalytics: 'Analytics',
    navbarSavingTargets: 'Savings Goals',
    navbarAIInsight: 'AI Insight',
    navbarProfile: 'My Profile',
    navbarSettings: 'Settings',
    navbarLogout: 'Logout',
    navbarMemberRole: 'Pro Member',

    pageTitleDashboard: 'Dashboard | FinTrack Pro',
    pageTitleTransaction: 'Transaction History | FinTrack Pro',
    pageTitleAnalytics: 'Analytics | FinTrack Pro',
    pageTitleSavingTarget: 'Savings Target | FinTrack Pro',
    pageTitleAIInsight: 'AI Insight | FinTrack Pro',
    pageTitleProfile: 'My Profile | FinTrack Pro',
    pageTitleSettings: 'Settings | FinTrack Pro',
    pageTitleLogin: 'Login | FinTrack Pro',
    pageTitleRegister: 'Register | FinTrack Pro',

    dashboardGreeting: 'Hello, {name}! 👋',
    dashboardSubtitle: 'Track your financial health today',
    dashboardBalanceLabel: 'Current Balance',
    dashboardBalanceChange: '12% from last month',
    dashboardIncomeLabel: 'Income This Month',
    dashboardExpenseLabel: 'Expense This Month',
    dashboardSavingLabel: 'Saving This Month',
    dashboardQuickActions: 'Quick Actions',
    dashboardExpense: 'Expense',
    dashboardIncome: 'Income',
    dashboardTransactions: 'Transactions',
    dashboardTarget: 'Target',
    dashboardCashFlow: 'Cash Flow',
    dashboardCashFlowSubtitle: 'Income vs Expense comparison',
    dashboardCategoriesTitle: 'Top Spending Categories',
    dashboardCategoriesSubtitle: 'Your top 5 spending categories',
    dashboardRecentTitle: 'Recent Transactions',
    dashboardRecentSubtitle: '5 latest transactions',
    dashboardViewAll: 'View All',
    dashboardFinancialHealthTitle: 'Financial Health',
    dashboardFinancialHealthSubtitle: 'Your financial health score',
    dashboardSavingTargetsTitle: 'Savings Targets',
    dashboardSavingTargetsButton: 'Manage',
    dashboardAIInsightTitle: 'AI Insights',
    dashboardAIInsightSubtitle: 'Intelligent recommendations for you',
    dashboardQuickRecordTitle: 'Quick Transaction Entry',
    dashboardQuickRecordIncome: 'Income',
    dashboardQuickRecordExpense: 'Expense',
    dashboardQuickRecordAmountLabel: 'Amount (Rupiah)',
    dashboardQuickRecordCategoryLabel: 'Category',
    dashboardQuickRecordDateLabel: 'Transaction Date',
    dashboardQuickRecordNoteLabel: 'Brief transaction note...',
    dashboardQuickRecordSave: 'Save Transaction',

    transactionSearchPlaceholder: 'Search notes or category...',
    transactionFilterAll: 'All Flows',
    transactionFilterIncome: 'Income (+)',
    transactionFilterExpense: 'Expense (-)',
    transactionActionButton: 'Record Transaction',
    transactionNoMatch: 'No transactions match the filter criteria.',
    transactionTableDate: 'Date',
    transactionTableType: 'Type',
    transactionTableCategory: 'Category',
    transactionTableNote: 'Note',
    transactionTableAmount: 'Amount',
    transactionTableActions: 'Actions',
    transactionModalAddTitle: 'Add Transaction',
    transactionModalEditTitle: 'Edit Transaction',
    transactionModalTypeIncome: 'Income',
    transactionModalTypeExpense: 'Expense',
    transactionModalAmountLabel: 'Amount (Rupiah)',
    transactionModalCategoryLabel: 'Category',
    transactionModalDateLabel: 'Transaction Date',
    transactionModalNoteLabel: 'Additional Note',
    transactionModalNotePlaceholder: 'Brief transaction note...',
    transactionModalCancel: 'Cancel',
    transactionModalSave: 'Save Transaction',

    analyticsIncomeTotal: 'Total Income',
    analyticsIncomeMeta: 'All income this month',
    analyticsExpenseTotal: 'Total Expense',
    analyticsExpenseMeta: 'All expense this month',
    analyticsSavingTitle: 'Savings',
    analyticsSavingMeta: 'Remaining after expense',
    analyticsCashFlowTitle: 'Cash Flow',
    analyticsCashFlowMeta: 'Cash flow balance',
    analyticsHealthTitle: 'Financial Health Score',
    analyticsHealthSubtitle: 'Overall financial health (0-100)',
    analyticsMetricsTitle: 'Key Metrics',
    analyticsMetricsSubtitle: 'Summary of important financial indicators',
    analyticsDailySpending: 'Avg Daily Spending',
    analyticsLargestTx: 'Largest Transaction',
    analyticsActiveCategory: 'Most Active Category',
    analyticsFlowTitle: 'Income vs Expense Per Month',
    analyticsFlowSubtitle: 'Monthly volume comparison trends',
    analyticsCategoryTitle: 'Category Spending Pie Chart',
    analyticsCategorySubtitle: 'Expense distribution by category',
    analyticsTrendTitle: 'Balance Trend Chart',
    analyticsTrendSubtitle: 'Monthly asset growth trend over time',
    analyticsTopExpenseTitle: 'Top Spending Categories',
    analyticsTopExpenseSubtitle: 'Ranked from largest to smallest',
    analyticsTopIncomeTitle: 'Top Income Categories',
    analyticsTopIncomeSubtitle: 'Ranked from largest to smallest',
    analyticsMonthlyComparisonTitle: 'Monthly Comparison',
    analyticsMonthlyComparisonSubtitle: 'Compare this month with the previous month',
    analyticsCurrentMonth: 'This Month',
    analyticsPreviousMonth: 'Last Month',

    aiOverviewTitle: 'Your Financial Health Analysis',
    aiOverviewDescription: 'Analyzes your transaction history and savings goals to generate insights...',
    aiScoreLabel: 'Score',
    aiScoreCardCashFlow: 'Cash Flow Score',
    aiScoreCardCashFlowDesc: 'Surplus vs income ratio',
    aiScoreCardExpense: 'Savings Score',
    aiScoreCardExpenseDesc: 'Expense savings ratio',
    aiScoreCardSaving: 'Savings Score',
    aiScoreCardSavingDesc: 'Goal completion speed',
    aiScoreCardBudget: 'Compliance Score',
    aiScoreCardBudgetDesc: 'Category limit compliance',
    aiInsightsTitle: 'Smart Recommendations For You',

    savingHeaderTitle: 'Manage Savings Targets',
    savingHeaderSubtitle: 'Reach your financial goals in a structured and automated way.',
    savingCreateTarget: 'Create Savings Target',
    savingModalTitleCreate: 'Create Savings Target',
    savingModalTitleEdit: 'Edit Savings Target',
    savingTargetNameLabel: 'Target Name',
    savingTargetAmountLabel: 'Target Amount (Rupiah)',
    savingTargetDeadlineLabel: 'Completion Deadline',
    savingTargetCancel: 'Cancel',
    savingTargetSave: 'Save Target',

    loginSubtitle: 'Log in to manage your smart finances',
    loginButton: 'Login',
    loginRegisterLink: 'Don’t have an account? Register Now',
    loginDemoAccount: 'Login as Demo',
    loginDemoSuccess: 'Demo account filled in successfully.',
    loginSubmitSuccess: 'Login successful! Redirecting to dashboard...',
    loginErrorCredentials: 'Email or password is incorrect.',
    loginEmailRequired: 'Email is required.',
    loginEmailInvalid: 'Email format is invalid.',
    loginPasswordRequired: 'Password is required.',

    registerTitle: 'Register New Account',
    registerButton: 'Register Account',
    registerHaveAccount: 'Already have an account? Login',
    registerSuccess: 'Registration successful! Redirecting to dashboard...',
    registerEmailExists: 'Email is already registered.',

    profileSaved: 'Profile updated successfully!',
    profilePasswordUpdated: 'Password updated successfully!',
    profilePasswordMismatch: 'Password confirmation does not match.',
    profileAvatarSimulated: 'Profile photo update simulated successfully.',

    settingsHeading: 'Application Preferences',
    settingsSubtitle: 'Set your primary currency, application language, and email alert preferences',
    settingsCurrencyLabel: 'Primary Currency',
    settingsLanguageLabel: 'Application Language',
    settingsAlertsLabel: 'Enable automatic email reminders for weekly spending limits',
    settingsSaveButton: 'Save Settings',
    settingsUtilitiesTitle: 'Data & System Utilities',
    settingsUtilitiesSubtitle: 'Download your transaction backup or clear stored demo data',
    settingsExportCsv: 'Export CSV',
    settingsResetDb: 'Clear Data',
    settingsResetSubtitle: 'Delete all transaction records, saving goals, and restore demo seed data. This action cannot be undone.',
    settingsResetConfirm: 'Are you sure you want to reset your entire financial database? Current records will be permanently deleted.',
    settingsSavedToast: 'Application preferences saved successfully!',
    settingsExportNoTransactions: 'There are no transactions to export.',
    settingsExportSuccess: 'CSV file downloaded successfully.',
    settingsResetSuccess: 'Database cleared and re-seeded successfully.'
  }
};

function getCurrentLanguage() {
  const settings = StorageEngine.getSettings();
  return settings.language === 'en' ? 'en' : 'id';
}

function translate(key, params = {}) {
  const lang = getCurrentLanguage();
  const message = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.id[key] || key;

  return Object.keys(params).reduce((text, param) => {
    const placeholder = new RegExp(`\\{${param}\\}`, 'g');
    return text.replace(placeholder, params[param]);
  }, message);
}

function translateElement(el) {
  const key = el.dataset.i18n;
  if (!key) return;
  const translated = translate(key);
  if (translated == null) return;

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el.hasAttribute('placeholder')) {
      el.setAttribute('placeholder', translated);
    } else {
      el.value = translated;
    }
    return;
  }

  el.textContent = translated;
}

function translateAttributes() {
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (!key) return;
    const translated = translate(key);
    if (translated != null) el.setAttribute('placeholder', translated);
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.dataset.i18nTitle;
    if (!key) return;
    const translated = translate(key);
    if (translated != null) el.setAttribute('title', translated);
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    const key = el.dataset.i18nAriaLabel;
    if (!key) return;
    const translated = translate(key);
    if (translated != null) el.setAttribute('aria-label', translated);
  });
}

function buildReverseMap() {
  const map = new Map();
  Object.entries(TRANSLATIONS).forEach(([lang, translations]) => {
    Object.entries(translations).forEach(([key, value]) => {
      if (typeof value === 'string') {
        map.set(value.trim(), key);
      }
    });
  });
  return map;
}

const REVERSE_TRANSLATIONS = buildReverseMap();

function translateTextNode(node) {
  const text = node.nodeValue;
  const trimmed = text.trim();
  if (!trimmed) return;
  const key = REVERSE_TRANSLATIONS.get(trimmed);
  if (!key) return;
  const translated = translate(key);
  if (translated && translated !== trimmed) {
    node.nodeValue = text.replace(trimmed, translated);
  }
}

function traverseTextNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const parentName = node.parentNode && node.parentNode.nodeName;
      if (parentName === 'SCRIPT' || parentName === 'STYLE' || parentName === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  }, false);

  while (walker.nextNode()) {
    translateTextNode(walker.currentNode);
  }
}

function translateNodeAttributes(root) {
  const attributeSelectors = ['input[placeholder]', 'textarea[placeholder]', '[title]', '[aria-label]'];
  attributeSelectors.forEach(selector => {
    root.querySelectorAll(selector).forEach(el => {
      ['placeholder', 'title', 'aria-label'].forEach(attr => {
        if (el.hasAttribute(attr)) {
          const value = el.getAttribute(attr).trim();
          const key = REVERSE_TRANSLATIONS.get(value);
          if (key) {
            el.setAttribute(attr, translate(key));
          }
        }
      });
    });
  });
}

function translateAllText(root) {
  translateNodeAttributes(root);
  traverseTextNodes(root);
}

export const I18n = {
  getCurrentLanguage,
  translate,
  applyDocumentLanguage() {
    document.documentElement.lang = getCurrentLanguage();
  },

  translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(translateElement);
    translateAttributes();
    translateAllText(document.body);

    const titleEl = document.querySelector('title[data-i18n]');
    if (titleEl) {
      const key = titleEl.dataset.i18n;
      const translated = translate(key);
      if (translated != null) titleEl.textContent = translated;
    } else if (document.title) {
      const key = REVERSE_TRANSLATIONS.get(document.title.trim());
      if (key) document.title = translate(key);
    }
  },

  observePage() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'characterData' && mutation.target.nodeType === Node.TEXT_NODE) {
          translateTextNode(mutation.target);
        } else if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              translateTextNode(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              translateAllText(node);
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }
};
