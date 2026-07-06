/* utils.js */
import { StorageEngine } from './storage.js';

export const Utils = {
  /**
   * Format numeric value to local currency string
   * @param {number} amount 
   * @returns {string}
   */
  formatCurrency(amount) {
    const settings = StorageEngine.getSettings();
    const currency = settings.currency || 'IDR';
    
    let locale = 'id-ID';
    if (currency === 'USD') locale = 'en-US';
    else if (currency === 'EUR') locale = 'de-DE';
    else if (currency === 'JPY') locale = 'ja-JP';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  },

  /**
   * Format dates to human readable form
   * @param {string} dateStr 'YYYY-MM-DD'
   * @returns {string}
   */
  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    
    // Check validity
    if (isNaN(date.getTime())) return dateStr;

    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  },

  /**
   * Generates simple unique string ids
   * @param {string} prefix 
   * @returns {string}
   */
  generateId(prefix = 'id') {
    return `${prefix}_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
  },

  /**
   * Basic XSS HTML escaping
   * @param {string} str 
   * @returns {string}
   */
  escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/[&<>"']/g, (match) => {
      const escapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;'
      };
      return escapeMap[match];
    });
  },

  /**
   * Debouncing helper to restrict trigger rates
   * @param {Function} func 
   * @param {number} waitMs 
   * @returns {Function}
   */
  debounce(func, waitMs = 250) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, waitMs);
    };
  },

  /**
   * Get days remaining until target date
   * @param {string} deadlineStr 
   * @returns {number}
   */
  getDaysLeft(deadlineStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    deadline.setHours(0, 0, 0, 0);
    
    const diffTime = deadline.getTime() - today.getTime();
    if (diffTime < 0) return 0;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
};
