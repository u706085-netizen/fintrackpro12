/* theme.js */
import { StorageEngine } from './storage.js';

export const Theme = {
  /**
   * Initializes page themes on bootstrap
   */
  init() {
    const currentTheme = StorageEngine.getTheme();
    this.applyTheme(currentTheme);
  },

  /**
   * Toggle between themes
   */
  toggle() {
    const active = StorageEngine.getTheme();
    const target = active === 'dark' ? 'light' : 'dark';
    StorageEngine.saveTheme(target);
    this.applyTheme(target);
    
    // Dispatch custom event to notify listeners
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: target } }));
  },

  /**
   * Applies the data attribute to HTML tag
   * @param {'light'|'dark'} theme 
   */
  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.updateIcons(theme);
  },

  /**
   * Synchronizes visual togglers
   * @param {'light'|'dark'} theme 
   */
  updateIcons(theme) {
    const toggles = document.querySelectorAll('.theme-toggle i');
    toggles.forEach(icon => {
      if (theme === 'dark') {
        icon.className = 'ri-sun-line'; // icon for switching to light mode
      } else {
        icon.className = 'ri-moon-line'; // icon for switching to dark mode
      }
    });
  }
};

// Auto init on load
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
});
