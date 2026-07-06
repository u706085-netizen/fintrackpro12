    import { Validation } from './validation.js';
    import { AnimationHelper } from './animation.js';

    document.addEventListener('DOMContentLoaded', () => {
      // 1. Landing demonstration tabs switcher logic
      const tabs = document.querySelectorAll('.preview-tab-btn');
      const panes = document.querySelectorAll('.preview-display__pane');

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.remove('active'));
          panes.forEach(p => p.classList.remove('active'));

          tab.classList.add('active');
          const targetPane = document.getElementById(tab.getAttribute('data-pane'));
          if (targetPane) targetPane.classList.add('active');
        });
      });

      // 2. Collapsible FAQs accordion list logic
      const faqHeaders = document.querySelectorAll('.faq-item__header');
      faqHeaders.forEach(header => {
        header.addEventListener('click', () => {
          const item = header.parentElement;
          const isActive = item.classList.contains('active');

          // Close all FAQ items
          document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

          // Toggle current
          if (!isActive) {
            item.classList.add('active');
          }
        });
      });

      // 3. Client-side validated contact form submit logic
      const contactForm = document.getElementById('landing-contact-form');
      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const msgInput = document.getElementById('contact-message');

      if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
          e.preventDefault();

          Validation.clearError(nameInput);
          Validation.clearError(emailInput);
          Validation.clearError(msgInput);

          const name = nameInput.value;
          const email = emailInput.value;
          const message = msgInput.value;

          let hasError = false;

          if (!Validation.isNotEmpty(name)) {
            Validation.showError(nameInput, 'Nama wajib diisi.');
            hasError = true;
          }

          if (!Validation.isNotEmpty(email)) {
            Validation.showError(emailInput, 'Email wajib diisi.');
            hasError = true;
          } else if (!Validation.isValidEmail(email)) {
            Validation.showError(emailInput, 'Format email tidak valid.');
            hasError = true;
          }

          if (!Validation.isNotEmpty(message)) {
            Validation.showError(msgInput, 'Pesan pertanyaan tidak boleh kosong.');
            hasError = true;
          }

          if (hasError) return;

          const subject = encodeURIComponent('Pesan Kontak dari FinTrack Pro');
          const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`);
          const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=u706085@gmail.com&su=${subject}&body=${body}`;

          AnimationHelper.showToast('Membuka Gmail compose, silakan kirim pesannya.', 'success');
          window.open(gmailUrl, '_blank');
          contactForm.reset();
        });
      }
    });