/* sidebar.js */
import { Auth } from './auth.js';
import { I18n } from './i18n.js';

class AppSidebar extends HTMLElement {
  connectedCallback() {
    this.render();
    this.setupActiveState();
    this.setupLogoutListener();
    window.addEventListener('settingsUpdated', () => this.render());
  }

  render() {
    this.innerHTML = `
      <div class="sidebar">
        <!-- Logo -->
        <div class="sidebar__logo-container">
          <div class="sidebar__logo-icon">F</div>
          <span class="sidebar__logo-text">FinTrack Pro</span>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar__nav">
          <div class="sidebar__nav-item" data-page="dashboard">
            <a href="dashboard.html" class="sidebar__nav-link">
              <i class="ri-dashboard-3-line"></i>
              <span>${I18n.translate('navbarDashboard')}</span>
            </a>
          </div>
          
          <div class="sidebar__nav-item" data-page="transaction">
            <a href="transaction.html" class="sidebar__nav-link">
              <i class="ri-exchange-funds-line"></i>
              <span>${I18n.translate('navbarTransactions')}</span>
            </a>
          </div>
          
          <div class="sidebar__nav-item" data-page="analytics">
            <a href="analytics.html" class="sidebar__nav-link">
              <i class="ri-pie-chart-line"></i>
              <span>${I18n.translate('navbarAnalytics')}</span>
            </a>
          </div>
          
          <div class="sidebar__nav-item" data-page="saving-target">
            <a href="saving-target.html" class="sidebar__nav-link">
              <i class="ri-hand-coin-line"></i>
              <span>${I18n.translate('navbarSavingTargets')}</span>
            </a>
          </div>
          
          <div class="sidebar__nav-item" data-page="ai-insight">
            <a href="ai-insight.html" class="sidebar__nav-link">
              <i class="ri-brain-line"></i>
              <span>${I18n.translate('navbarAIInsight')}</span>
              <span class="demo-btn__badge" style="margin-left:auto; font-size: 0.65rem;">Pro</span>
            </a>
          </div>

          <div class="sidebar__nav-item" data-page="profile">
            <a href="profile.html" class="sidebar__nav-link">
              <i class="ri-user-settings-line"></i>
              <span>${I18n.translate('navbarProfile')}</span>
            </a>
          </div>
          
          <div class="sidebar__nav-item" data-page="settings">
            <a href="settings.html" class="sidebar__nav-link">
              <i class="ri-settings-3-line"></i>
              <span>${I18n.translate('navbarSettings')}</span>
            </a>
          </div>
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar__footer">
          <button class="sidebar__logout-btn" id="sidebar-logout">
            <i class="ri-logout-box-r-line"></i>
            <span>Keluar</span>
          </button>
        </div>
      </div>
    `;
  }

  setupActiveState() {
    const currentPath = window.location.pathname;
    const items = this.querySelectorAll('.sidebar__nav-item');
    
    items.forEach(item => {
      const pageName = item.getAttribute('data-page');
      if (currentPath.includes(pageName)) {
        item.classList.add('sidebar__nav-item--active');
      } else {
        item.classList.remove('sidebar__nav-item--active');
      }
    });
  }

  setupLogoutListener() {
    const logoutBtn = this.querySelector('#sidebar-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
      });
    }
  }
}

customElements.define('app-sidebar', AppSidebar);
export default AppSidebar;
