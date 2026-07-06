/* storage.js */
const STORAGE_KEYS = {
  USERS: 'fintrack_users',
  CURRENT_USER: 'fintrack_currentUser',
  REDIRECT_AFTER_LOGIN: 'fintrack_redirect_after_login',
  TRANSACTIONS: 'fintrack_transactions',
  SAVING_TARGETS: 'fintrack_savingTargets',
  SETTINGS: 'fintrack_settings',
  THEME: 'fintrack_theme'
};

// Seed Data
const DEFAULT_USER = {
  id: 'user_demo_123',
  name: 'Alex FinTrack',
  email: 'demo@fintrack.com',
  password: 'password123'
};

const DEFAULT_TRANSACTIONS = [
  { id: 't_1', userId: 'user_demo_123', type: 'income', amount: 15000000, category: 'Gaji', date: '2026-06-01', note: 'Gaji Bulanan Utama' },
  { id: 't_2', userId: 'user_demo_123', type: 'income', amount: 2500000, category: 'Bonus', date: '2026-06-15', note: 'Project Freelance' },
  { id: 't_3', userId: 'user_demo_123', type: 'income', amount: 1000000, category: 'Investasi', date: '2026-06-20', note: 'Dividen Saham' },
  { id: 't_4', userId: 'user_demo_123', type: 'expense', amount: 1200000, category: 'Makanan', date: '2026-06-02', note: 'Belanja Bulanan Supermarket' },
  { id: 't_5', userId: 'user_demo_123', type: 'expense', amount: 350000, category: 'Transportasi', date: '2026-06-05', note: 'Bensin & Tol' },
  { id: 't_6', userId: 'user_demo_123', type: 'expense', amount: 1500000, category: 'Tagihan', date: '2026-06-06', note: 'Listrik & Wifi' },
  { id: 't_7', userId: 'user_demo_123', type: 'expense', amount: 800000, category: 'Kesehatan', date: '2026-06-10', note: 'Checkup & Vitamin' },
  { id: 't_8', userId: 'user_demo_123', type: 'expense', amount: 500000, category: 'Pendidikan', date: '2026-06-12', note: 'Buku & Kursus Online' },
  { id: 't_9', userId: 'user_demo_123', type: 'expense', amount: 1500000, category: 'Belanja', date: '2026-06-18', note: 'Beli Pakaian Baru' },
  { id: 't_10', userId: 'user_demo_123', type: 'expense', amount: 950000, category: 'Hiburan', date: '2026-06-25', note: 'Nonton & Makan Malam' },
  { id: 't_11', userId: 'user_demo_123', type: 'expense', amount: 200000, category: 'Lainnya', date: '2026-06-27', note: 'Biaya Admin Bulanan' },
  
  // Current month (July 2026) for active viewing
  { id: 't_12', userId: 'user_demo_123', type: 'income', amount: 16000000, category: 'Gaji', date: '2026-07-01', note: 'Gaji Bulanan Utama' },
  { id: 't_13', userId: 'user_demo_123', type: 'expense', amount: 1400000, category: 'Makanan', date: '2026-07-02', note: 'Groceries' },
  { id: 't_14', userId: 'user_demo_123', type: 'expense', amount: 450000, category: 'Transportasi', date: '2026-07-03', note: 'Bensin dan Cuci Mobil' },
  { id: 't_15', userId: 'user_demo_123', type: 'expense', amount: 1600000, category: 'Tagihan', date: '2026-07-03', note: 'Tagihan Listrik' }
];

const DEFAULT_SAVING_TARGETS = [
  { id: 's_1', userId: 'user_demo_123', name: 'Dana Darurat', targetAmount: 20000000, deadline: '2026-12-31' },
  { id: 's_2', userId: 'user_demo_123', name: 'Liburan Akhir Tahun', targetAmount: 10000000, deadline: '2026-12-15' },
  { id: 's_3', userId: 'user_demo_123', name: 'Investasi Masa Depan', targetAmount: 50000000, deadline: '2027-06-30' }
];

const DEFAULT_SETTINGS = {
  currency: 'IDR',
  language: 'id',
  emailAlerts: true
};

// Storage Helpers
export const StorageEngine = {
  init() {
    // Seed users
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([DEFAULT_USER]));
    }
    // Seed transactions
    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
    }
    // Seed targets
    if (!localStorage.getItem(STORAGE_KEYS.SAVING_TARGETS)) {
      localStorage.setItem(STORAGE_KEYS.SAVING_TARGETS, JSON.stringify(DEFAULT_SAVING_TARGETS));
    }
    // Seed settings
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
  },

  getUsers() {
    this.init();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
  },

  saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) || null;
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getRedirectAfterLogin() {
    if (typeof sessionStorage === 'undefined') return null;
    return sessionStorage.getItem(STORAGE_KEYS.REDIRECT_AFTER_LOGIN) || null;
  },

  setRedirectAfterLogin(target) {
    if (typeof sessionStorage === 'undefined') return;
    if (target) {
      sessionStorage.setItem(STORAGE_KEYS.REDIRECT_AFTER_LOGIN, target);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.REDIRECT_AFTER_LOGIN);
    }
  },

  getTransactions(userId) {
    this.init();
    const allTx = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
    if (!userId) return allTx;
    return allTx.filter(tx => tx.userId === userId);
  },

  saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  },

  addTransaction(tx) {
    const all = this.getTransactions();
    all.push(tx);
    this.saveTransactions(all);
    // Dispatch custom event for real-time syncing
    window.dispatchEvent(new CustomEvent('transactionsUpdated'));
    return tx;
  },

  updateTransaction(updatedTx) {
    let all = this.getTransactions();
    all = all.map(tx => tx.id === updatedTx.id ? updatedTx : tx);
    this.saveTransactions(all);
    window.dispatchEvent(new CustomEvent('transactionsUpdated'));
    return updatedTx;
  },

  deleteTransaction(id) {
    let all = this.getTransactions();
    all = all.filter(tx => tx.id !== id);
    this.saveTransactions(all);
    window.dispatchEvent(new CustomEvent('transactionsUpdated'));
  },

  getSavingTargets(userId) {
    this.init();
    const allTargets = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVING_TARGETS)) || [];
    if (!userId) return allTargets;
    return allTargets.filter(t => t.userId === userId);
  },

  saveSavingTargets(targets) {
    localStorage.setItem(STORAGE_KEYS.SAVING_TARGETS, JSON.stringify(targets));
  },

  addSavingTarget(target) {
    const all = this.getSavingTargets();
    all.push(target);
    this.saveSavingTargets(all);
    window.dispatchEvent(new CustomEvent('savingsUpdated'));
    return target;
  },

  updateSavingTarget(updatedTarget) {
    let all = this.getSavingTargets();
    all = all.map(t => t.id === updatedTarget.id ? updatedTarget : t);
    this.saveSavingTargets(all);
    window.dispatchEvent(new CustomEvent('savingsUpdated'));
    return updatedTarget;
  },

  deleteSavingTarget(id) {
    let all = this.getSavingTargets();
    all = all.filter(t => t.id !== id);
    this.saveSavingTargets(all);
    window.dispatchEvent(new CustomEvent('savingsUpdated'));
  },

  getSettings() {
    this.init();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || DEFAULT_SETTINGS;
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent('settingsUpdated'));
  },

  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark'; // Dark theme default
  },

  saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }
};

// Self-init on load
StorageEngine.init();
