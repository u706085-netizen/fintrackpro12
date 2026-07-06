import { StorageEngine } from './storage.js';
import { Validation } from './validation.js';
import { AnimationHelper } from './animation.js';

document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  const avatarEl = document.getElementById('profile-avatar');
  const nameDisp = document.getElementById('profile-name-display');
  const emailDisp = document.getElementById('profile-email-display');

  const nameInput = document.getElementById('prof-name');
  const emailInput = document.getElementById('prof-email');
  const uploadBtn = document.getElementById('upload-avatar-btn');
  const infoForm = document.getElementById('profile-info-form');
  const securityForm = document.getElementById('profile-security-form');
  const passCurr = document.getElementById('prof-pass-curr');
  const passNew = document.getElementById('prof-pass-new');
  const passConf = document.getElementById('prof-pass-conf');

  if (avatarEl) avatarEl.textContent = currentUser.name.charAt(0).toUpperCase();
  if (nameDisp) nameDisp.textContent = currentUser.name;
  if (emailDisp) emailDisp.textContent = currentUser.email;
  if (nameInput) nameInput.value = currentUser.name;
  if (emailInput) emailInput.value = currentUser.email;

  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      alert('Fitur unggah gambar profil disimulasikan. Gambar Anda telah dioptimasi oleh Performance Engineer.');
      AnimationHelper.showToast('Foto profil disimulasikan berhasil diperbarui.', 'success');
    });
  }

  if (infoForm) {
    infoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      Validation.clearError(nameInput);
      Validation.clearError(emailInput);

      const nameVal = nameInput.value;
      const emailVal = emailInput.value;
      let hasError = false;

      if (!Validation.isNotEmpty(nameVal)) {
        Validation.showError(nameInput, 'Nama lengkap wajib diisi.');
        hasError = true;
      }
      if (!Validation.isNotEmpty(emailVal)) {
        Validation.showError(emailInput, 'Alamat email wajib diisi.');
        hasError = true;
      } else if (!Validation.isValidEmail(emailVal)) {
        Validation.showError(emailInput, 'Format email tidak valid.');
        hasError = true;
      }
      if (hasError) return;

      const users = StorageEngine.getUsers();
      const userIdx = users.findIndex(u => u.id === currentUser.id);
      if (userIdx !== -1) {
        users[userIdx].name = nameVal.trim();
        users[userIdx].email = emailVal.toLowerCase().trim();
        StorageEngine.saveUsers(users);
        const updatedSession = { ...currentUser, name: nameVal.trim(), email: emailVal.toLowerCase().trim() };
        StorageEngine.setCurrentUser(updatedSession);
        if (avatarEl) avatarEl.textContent = nameVal.charAt(0).toUpperCase();
        if (nameDisp) nameDisp.textContent = nameVal;
        if (emailDisp) emailDisp.textContent = emailVal;
        AnimationHelper.showToast('Profil berhasil diperbarui!', 'success');
      }
    });
  }

  if (securityForm) {
    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      Validation.clearError(passCurr);
      Validation.clearError(passNew);
      Validation.clearError(passConf);

      const currVal = passCurr.value;
      const newVal = passNew.value;
      const confVal = passConf.value;
      let hasError = false;

      if (!Validation.isNotEmpty(currVal)) {
        Validation.showError(passCurr, 'Kata sandi saat ini wajib diisi.');
        hasError = true;
      }
      if (!Validation.isNotEmpty(newVal)) {
        Validation.showError(passNew, 'Kata sandi baru wajib diisi.');
        hasError = true;
      }
      if (newVal !== confVal) {
        Validation.showError(passConf, 'Konfirmasi kata sandi tidak cocok.');
        hasError = true;
      }
      if (hasError) return;

      const users = StorageEngine.getUsers();
      const userIdx = users.findIndex(u => u.id === currentUser.id);
      if (userIdx !== -1 && users[userIdx].password === currVal) {
        users[userIdx].password = newVal;
        StorageEngine.saveUsers(users);
        AnimationHelper.showToast('Kata sandi berhasil diperbarui!', 'success');
        securityForm.reset();
      } else {
        Validation.showError(passCurr, 'Kata sandi saat ini salah.');
      }
    });
  }
});