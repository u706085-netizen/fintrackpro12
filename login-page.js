import { Auth } from './auth.js';
import { Validation } from './validation.js';
import { AnimationHelper } from './animation.js';

document.addEventListener('DOMContentLoaded', () => {
  Auth.redirectIfAuthenticated();

  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const togglePassBtn = document.getElementById('toggle-password-visibility');
  const demoBtn = document.getElementById('demo-user-btn');
  const forgotLink = document.getElementById('forgot-password-trigger');

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      emailInput.value = 'demo@fintrack.com';
      passwordInput.value = 'password123';
      Validation.clearError(emailInput);
      Validation.clearError(passwordInput);
      AnimationHelper.showToast('Akun demo berhasil dimasukkan.', 'info');
    });
  }

  if (togglePassBtn) {
    togglePassBtn.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      const icon = togglePassBtn.querySelector('i');
      icon.className = type === 'password' ? 'ri-eye-line' : 'ri-eye-off-line';
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Fitur Reset Kata Sandi dinonaktifkan untuk demonstrasi. Anda dapat masuk menggunakan Akun Uji Coba (Demo Account).');
    });
  }

  if (form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.textContent : 'Masuk';

    if (!submitButton) {
      console.warn('login-page.js: tombol submit tidak ditemukan');
    }

    const setLoadingState = (isLoading) => {
      if (!submitButton) return;
      submitButton.disabled = isLoading;
      submitButton.textContent = isLoading ? 'Memproses...' : originalButtonText;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.debug('login-page.js: submit form dipicu');
      Validation.clearError(emailInput);
      Validation.clearError(passwordInput);

      const email = emailInput.value;
      const password = passwordInput.value;
      let hasError = false;

      if (!Validation.isNotEmpty(email)) {
        Validation.showError(emailInput, 'Email wajib diisi.');
        hasError = true;
      } else if (!Validation.isValidEmail(email)) {
        Validation.showError(emailInput, 'Format email tidak valid.');
        hasError = true;
      }

      if (!Validation.isNotEmpty(password)) {
        Validation.showError(passwordInput, 'Kata sandi wajib diisi.');
        hasError = true;
      }

      if (hasError) {
        setLoadingState(false);
        console.debug('login-page.js: validasi gagal, submit dibatalkan');
        return;
      }

      setLoadingState(true);
      try {
        const rawResult = Auth.login(email, password);
        const success = await Promise.resolve(rawResult);
        console.debug('login-page.js: login result', success);

        if (success) {
          const redirectTarget = Auth.getPostLoginRedirect() || './dashboard.html';
          Auth.clearPostLoginRedirect();
          AnimationHelper.showToast('Login Berhasil! Mengalihkan...', 'success');
          setTimeout(() => {
            window.location.assign(redirectTarget);
          }, 1000);
        } else {
          AnimationHelper.showToast('Email atau kata sandi salah.', 'danger');
          Validation.showError(passwordInput, 'Verifikasi kredensial Anda kembali.');
        }
      } catch (error) {
        console.error('login-page.js: Login error', error);
        AnimationHelper.showToast('Terjadi kesalahan saat login. Silakan coba lagi.', 'danger');
      } finally {
        setLoadingState(false);
      }
    });
  } else {
    console.warn('login-page.js: form login tidak ditemukan');
  }
});