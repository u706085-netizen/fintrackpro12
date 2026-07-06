/* validation.js */
export const Validation = {
  /**
   * Check if email is valid
   * @param {string} email 
   * @returns {boolean}
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Check if password has minimum 8 chars
   * @param {string} password 
   * @returns {boolean}
   */
  isValidPassword(password) {
    return typeof password === 'string' && password.trim().length >= 8;
  },

  /**
   * Check if amount is a positive number
   * @param {number|string} amount 
   * @returns {boolean}
   */
  isValidAmount(amount) {
    const num = Number(amount);
    return !isNaN(num) && num > 0;
  },

  /**
   * Check if string is empty
   * @param {string} value 
   * @returns {boolean}
   */
  isNotEmpty(value) {
    return value !== undefined && value !== null && value.trim() !== '';
  },

  /**
   * Rate password strength
   * @param {string} password 
   * @returns {'weak'|'medium'|'strong'}
   */
  checkPasswordStrength(password) {
    if (!password) return 'weak';
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score < 3) return 'weak';
    if (score < 5) return 'medium';
    return 'strong';
  },

  /**
   * Display error visually on target inputs
   * @param {HTMLElement} inputEl 
   * @param {string} errorMsg 
   */
  showError(inputEl, errorMsg) {
    if (!inputEl) return;
    
    // Add visual class to control
    inputEl.classList.add('form-control--error');
    
    // Check if error message element already exists
    const parent = inputEl.parentElement;
    let errorEl = parent.querySelector('.form-error-msg');
    
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'form-error-msg';
      parent.appendChild(errorEl);
    }
    
    errorEl.textContent = errorMsg;
    errorEl.style.display = 'block';
  },

  /**
   * Remove visual error marks
   * @param {HTMLElement} inputEl 
   */
  clearError(inputEl) {
    if (!inputEl) return;
    
    inputEl.classList.remove('form-control--error');
    const parent = inputEl.parentElement;
    const errorEl = parent.querySelector('.form-error-msg');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }
};
