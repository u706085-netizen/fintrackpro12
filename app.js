/* app.js */
import { Auth } from './auth.js';
import { Theme } from './theme.js';
import { StorageEngine } from './storage.js';
import { ModalHelper } from './modal.js';
import { I18n } from './i18n.js';
import './navbar.js';
import './sidebar.js';
import './footer.js';

function applySavedLanguage() {
  I18n.applyDocumentLanguage();
}

// Route guard triggers
function runAuthGuards() {
  const currentPath = window.location.pathname;
  
  // Public files that don't need authentication checking
  const publicPages = ['index.html', 'login.html', 'register.html', '404.html'];
  const isPublicPage = publicPages.some(page => currentPath.endsWith(page)) || currentPath === '/' || currentPath === '';

  // Auth pages (login / register)
  const isAuthPage = ['login.html', 'register.html'].some(page => currentPath.endsWith(page));

  if (isAuthPage) {
    Auth.redirectIfAuthenticated();
  } else if (!isPublicPage) {
    Auth.requireAuth();
  }
}

// Global bootstrap operations
document.addEventListener('DOMContentLoaded', () => {
  applySavedLanguage();
  I18n.translatePage();
  I18n.observePage();
  runAuthGuards();
  ModalHelper.bindTriggers();
  
  // Register icons stylesheet (RemixIcon) dynamically for visually stunning vector elements
  if (!document.getElementById('remixicon-css')) {
    const link = document.createElement('link');
    link.id = 'remixicon-css';
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/remixicon@4.2.0/fonts/remixicon.min.css';
    document.head.appendChild(link);
  }

  window.addEventListener('settingsUpdated', () => {
    applySavedLanguage();
    I18n.translatePage();
  });
});
