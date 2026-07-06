/* navbar.js */
import { StorageEngine } from './storage.js';
import { Auth } from './auth.js';
import { Theme } from './theme.js';
import { I18n } from './i18n.js';

class AppNavbar extends HTMLElement {
  connectedCallback() {
    this.currentUser = StorageEngine.getCurrentUser();
    this.render();
    this.setupDropdown();
    this.setupThemeToggler();
    this.setupMobileToggle();
    this.setPageTitle();
    window.addEventListener('settingsUpdated', () => this.render());
  }

  render() {
    const name = this.currentUser ? this.currentUser.name : 'Guest';
    const email = this.currentUser ? this.currentUser.email : 'guest@fintrack.com';
    const initial = name.charAt(0).toUpperCase();

    this.innerHTML = `
      <div class="navbar">
        <!-- Toggle button on Mobile -->
        <div class="navbar__left">
          <button class="navbar__toggle-sidebar" id="mobile-toggle-btn" aria-label="Toggle Sidebar">
            <i class="ri-menu-2-line"></i>
          </button>
          <h2 class="navbar__page-title" id="navbar-page-title">Dashboard</h2>
        </div>

        <div class="navbar__right">
          <!-- Theme Toggle -->
          <button class="theme-toggle" id="theme-toggle-btn" aria-label="Toggle Theme">
            <i class="ri-moon-line"></i>
          </button>

          <!-- User Profile Dropdown -->
          <div class="user-menu">
            <button class="user-menu__trigger" id="user-menu-trigger" aria-label="User Account Menu">
              <div class="user-menu__avatar">${initial}</div>
              <div class="user-menu__info">
                <span class="user-menu__name">${name}</span>
                <span class="user-menu__role">${I18n.translate('navbarMemberRole')}</span>
              </div>
              <i class="ri-arrow-down-s-line user-menu__chevron"></i>
            </button>
            
            <div class="user-menu__dropdown" id="user-dropdown">
              <div class="user-menu__dropdown-header">
                <p class="user-menu__name">${name}</p>
                <span class="user-menu__dropdown-email">${email}</span>
              </div>
              
              <a href="profile.html" class="user-menu__dropdown-item">
                <i class="ri-user-line"></i>
                <span>${I18n.translate('navbarProfile')}</span>
              </a>
              <a href="settings.html" class="user-menu__dropdown-item">
                <i class="ri-settings-3-line"></i>
                <span>${I18n.translate('navbarSettings')}</span>
              </a>
              
              <button class="user-menu__dropdown-item user-menu__dropdown-item--logout" id="dropdown-logout">
                <i class="ri-logout-box-r-line"></i>
                <span>${I18n.translate('navbarLogout')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  setPageTitle() {
    const currentPath = window.location.pathname;
    const titleEl = this.querySelector('#navbar-page-title');
    if (!titleEl) return;

    if (currentPath.includes('dashboard')) titleEl.textContent = I18n.translate('navbarDashboard');
    else if (currentPath.includes('transaction')) titleEl.textContent = I18n.translate('navbarTransactions');
    else if (currentPath.includes('analytics')) titleEl.textContent = I18n.translate('navbarAnalytics');
    else if (currentPath.includes('saving-target')) titleEl.textContent = I18n.translate('navbarSavingTargets');
    else if (currentPath.includes('ai-insight')) titleEl.textContent = I18n.translate('navbarAIInsight');
    else if (currentPath.includes('profile')) titleEl.textContent = I18n.translate('navbarProfile');
    else if (currentPath.includes('settings')) titleEl.textContent = I18n.translate('navbarSettings');
  }

  setupDropdown() {
    const trigger = this.querySelector('#user-menu-trigger');
    const dropdown = this.querySelector('#user-dropdown');
    const logoutBtn = this.querySelector('#dropdown-logout');

    if (trigger && dropdown) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
      });

      document.addEventListener('click', () => {
        dropdown.classList.remove('active');
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
      });
    }
  }

  setupThemeToggler() {
    const themeBtn = this.querySelector('#theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        Theme.toggle();
      });
      
      // Init correct icon state
      const activeTheme = StorageEngine.getTheme();
      const icon = themeBtn.querySelector('i');
      if (icon) {
        icon.className = activeTheme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
      }
    }
  }

  setupMobileToggle() {
    const toggleBtn = this.querySelector('#mobile-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sidebar = document.querySelector('app-sidebar .sidebar');
        const sidebarWrapper = document.querySelector('.app-sidebar-area');
        if (sidebarWrapper) {
          sidebarWrapper.classList.toggle('active');
        }
      });
      
      // Close sidebar when clicking outside of it on mobile
      document.addEventListener('click', (e) => {
        const sidebarWrapper = document.querySelector('.app-sidebar-area');
        if (sidebarWrapper && sidebarWrapper.classList.contains('active')) {
          if (!sidebarWrapper.contains(e.target) && !toggleBtn.contains(e.target)) {
            sidebarWrapper.classList.remove('active');
          }
        }
      });
    }
  }
}

customElements.define('app-navbar', AppNavbar);
export default AppNavbar;
