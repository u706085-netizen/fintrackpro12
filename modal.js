/* modal.js */
export const ModalHelper = {
  /**
   * Opens the targeted modal window
   * @param {string} modalId 
   */
  open(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) {
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden'; // Stop scrolling behind modal
    }
  },

  /**
   * Closes the targeted modal window
   * @param {string} modalId 
   */
  close(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  /**
   * Bind event listeners to open/close buttons for modals
   */
  bindTriggers() {
    // Open triggers
    document.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-modal');
        this.open(id);
      });
    });

    // Close triggers
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-close-modal');
        this.close(id);
      });
    });

    // Close when overlay clicked
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });
  }
};
