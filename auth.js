/* auth.js */
import { StorageEngine } from './storage.js';

export const Auth = {
  /**
   * Logs in a user
   * @param {string} email 
   * @param {string} password 
   * @returns {boolean}
   */
  login(email, password) {
    const normalizedEmail = (email || '').toLowerCase().trim();
    const normalizedPassword = (password || '').trim();

    if (!normalizedEmail || !normalizedPassword) return false;
    
    const users = StorageEngine.getUsers();
    const user = users.find(u => u.email.toLowerCase() === normalizedEmail && u.password === normalizedPassword);
    
    if (user) {
      // Save user session details
      StorageEngine.setCurrentUser({
        id: user.id,
        name: user.name,
        email: user.email
      });
      return true;
    }
    return false;
  },

  /**
   * Registers a new user
   * @param {string} name 
   * @param {string} email 
   * @param {string} password 
   * @returns {boolean}
   */
  register(name, email, password) {
    if (!name || !email || !password) return false;
    
    const users = StorageEngine.getUsers();
    
    // Check if email already registered
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (exists) return false;
    
    const newUser = {
      id: `user_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: password
    };
    
    users.push(newUser);
    StorageEngine.saveUsers(users);
    
    // Auto login
    StorageEngine.setCurrentUser({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    });
    return true;
  },

  /**
   * Log out active session
   */
  logout() {
    StorageEngine.setCurrentUser(null);
    StorageEngine.setRedirectAfterLogin(null);
    window.location.href = 'index.html';
  },

  getPostLoginRedirect() {
    const redirectTarget = StorageEngine.getRedirectAfterLogin();
    if (!redirectTarget) return 'dashboard.html';
    if (/^https?:\/\//i.test(redirectTarget) || redirectTarget.startsWith('//')) return 'dashboard.html';
    return redirectTarget;
  },

  clearPostLoginRedirect() {
    StorageEngine.setRedirectAfterLogin(null);
  },

  /**
   * Guards routes requiring login
   */
  requireAuth() {
    const user = StorageEngine.getCurrentUser();
    if (!user) {
      const currentUrl = window.location.href;
      const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const isPublicPath = ['/', '/index.html', '/login.html', '/register.html', '/404.html'].includes(currentPath);

      if (!isPublicPath) {
        StorageEngine.setRedirectAfterLogin(currentUrl);
      }

      window.location.href = 'login.html';
    }
    return user;
  },

  /**
   * Redirects logged-in users away from auth pages
   */
  redirectIfAuthenticated() {
    const user = StorageEngine.getCurrentUser();
    if (user) {
      window.location.href = this.getPostLoginRedirect();
    }
  }
};
