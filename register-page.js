import { Auth } from './auth.js';
import { Validation } from './validation.js';
import { AnimationHelper } from './animation.js';

document.addEventListener('DOMContentLoaded', () => {
  Auth.redirectIfAuthenticated();

  const form = document.getElementById('register-form');
  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-confirm');
  const termsCheckbox = document.getElementById('accept-terms');
  const togglePass = document.getElementById('toggle-reg-password');
  const strengthMeter = document.getElementById('strength-meter');
  const strengthText = document.getElementById('strength-text');

  if (togglePass) {
    togglePass.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      const icon = togglePass.querySelector('i');
      icon.className = type === 'password' ? 'ri-eye-line' : 'ri-eye-off-line';
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener('input', (e) => {
      const password = e.target.value;
      const strength = Validation.checkPasswordStrength(password);
      const bars = strengthMeter.querySelectorAll('.strength-meter__bar');
      bars.forEach(b => b.className = 'strength-meter__bar');

      if (!password) {
        strengthText.textContent = 'Kekuatan password: -';
        return;
      }

      if (strength === 'weak') {
        bars[0].classList.add('strength-meter__bar--weak');
        strengthText.textContent = 'Kekuatan password: Lemah';
      } else if (strength === 'medium') {
        bars[0].classList.add('strength-meter__bar--medium');
        bars[1].classList.add('strength-meter__bar--medium');
        strengthText.textContent = 'Kekuatan password: Sedang';
      } else if (strength === 'strong') {
        bars[0].classList.add('strength-meter__bar--strong');
        bars[1].classList.add('strength-meter__bar--strong');
        bars[2].classList.add('strength-meter__bar--strong');
        strengthText.textContent = 'Kekuatan password: Kuat';
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      Validation.clearError(nameInput);
      Validation.clearError(emailInput);
      Validation.clearError(passwordInput);
      Validation.clearError(confirmInput);

      const name = nameInput.value;
      const email = emailInput.value;
      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;

      let hasError = false;

      if (!Validation.isNotEmpty(name)) {
        Validation.showError(nameInput, 'Nama lengkap wajib diisi.');
        hasError = true;
      }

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
      } else if (!Validation.isValidPassword(password)) {
        Validation.showError(passwordInput, 'Kata sandi harus minimal 8 karakter.');
        hasError = true;
      }

      if (password !== confirmPassword) {
        Validation.showError(confirmInput, 'Konfirmasi kata sandi tidak cocok.');
        hasError = true;
      }

      if (!termsCheckbox.checked) {
        AnimationHelper.showToast('Anda harus menyetujui syarat dan ketentuan.', 'warning');
        hasError = true;
      }

      if (hasError) return;

      const success = Auth.register(name.trim(), email.trim(), password);

      if (success) {
        const redirectTarget = Auth.getPostLoginRedirect();
        Auth.clearPostLoginRedirect();
        AnimationHelper.showToast('Registrasi berhasil! Mengalihkan...', 'success');
        setTimeout(() => {
          window.location.href = redirectTarget;
        }, 1000);
      } else {
        AnimationHelper.showToast('Email sudah terdaftar.', 'danger');
      }
    });
  }
});