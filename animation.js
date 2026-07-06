/* animation.js */
export const AnimationHelper = {
  /**
   * Triggers scroll animations for DOM elements with 'fade-in' class
   */
  initScrollReveal() {
    const targets = document.querySelectorAll('.fade-in');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target); // Trigger once
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    targets.forEach(target => {
      target.style.opacity = '0';
      target.style.transform = 'translateY(15px)';
      target.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      observer.observe(target);
    });
  },

  /**
   * Count up transition effect for statistical metrics
   * @param {HTMLElement} el 
   * @param {number} endVal 
   * @param {number} durationMs 
   * @param {Function} formatter 
   */
  countUp(el, endVal, durationMs = 1000, formatter = (v) => v) {
    if (!el) return;
    let startVal = 0;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      
      // Easing formula (easeOutQuad)
      const easeProgress = progress * (2 - progress);
      const currentVal = Math.round(startVal + easeProgress * (endVal - startVal));
      
      el.textContent = formatter(currentVal);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        el.textContent = formatter(endVal);
      }
    };

    requestAnimationFrame(animate);
  },

  /**
   * Spawns a floating popup toast alert
   * @param {string} msg 
   * @param {'success'|'danger'|'warning'|'info'} type 
   */
  showToast(msg, type = 'success') {
    // Check if toaster container exists or create one
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-msg toast-msg--${type}`;
    
    // Choose icon
    let iconClass = 'ri-checkbox-circle-line';
    if (type === 'danger') iconClass = 'ri-error-warning-line';
    else if (type === 'warning') iconClass = 'ri-alert-line';
    else if (type === 'info') iconClass = 'ri-information-line';

    toast.innerHTML = `
      <i class="${iconClass}"></i>
      <span>${msg}</span>
    `;

    container.appendChild(toast);

    // Auto remove logic after 3.5 seconds
    setTimeout(() => {
      toast.classList.add('exit');
      toast.addEventListener('animationend', () => {
        toast.remove();
        if (container.children.length === 0) {
          container.remove();
        }
      });
    }, 3500);
  }
};
