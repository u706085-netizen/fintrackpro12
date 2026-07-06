import { StorageEngine } from './storage.js';
import { AnimationHelper } from './animation.js';
import { I18n } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  I18n.applyDocumentLanguage();
  I18n.translatePage();

  const currencySelect = document.getElementById('set-currency');
  const langSelect = document.getElementById('set-lang');
  const alertsCheckbox = document.getElementById('set-alerts');
  const form = document.getElementById('settings-pref-form');
  const exportBtn = document.getElementById('export-csv-btn');
  const resetBtn = document.getElementById('reset-db-btn');

  const settings = StorageEngine.getSettings();
  if (settings) {
    if (currencySelect) currencySelect.value = settings.currency || 'IDR';
    if (langSelect) langSelect.value = settings.language || 'id';
    if (alertsCheckbox) alertsCheckbox.checked = settings.emailAlerts !== false;
    I18n.applyDocumentLanguage();
    applyTextTranslations();
  }

  function applyTextTranslations() {
    document.title = I18n.translate('settingsPageTitle');

    const headingEl = document.getElementById('settings-heading');
    const subtitleEl = document.getElementById('settings-subtitle');
    const currencyLabelEl = document.getElementById('settings-currency-label');
    const languageLabelEl = document.getElementById('settings-language-label');
    const alertsLabelEl = document.getElementById('settings-alerts-label');
    const saveBtnEl = document.getElementById('settings-save-btn');
    const utilsTitleEl = document.getElementById('settings-utils-title');
    const utilsSubtitleEl = document.getElementById('settings-utils-subtitle');
    const exportBtnTextEl = document.getElementById('settings-export-btn-text');
    const resetTitleEl = document.getElementById('settings-reset-title');
    const resetSubtitleEl = document.getElementById('settings-reset-subtitle');
    const resetBtnTextEl = document.getElementById('settings-reset-btn-text');

    if (headingEl) headingEl.textContent = I18n.translate('settingsHeading');
    if (subtitleEl) subtitleEl.textContent = I18n.translate('settingsSubtitle');
    if (currencyLabelEl) currencyLabelEl.textContent = I18n.translate('settingsCurrencyLabel');
    if (languageLabelEl) languageLabelEl.textContent = I18n.translate('settingsLanguageLabel');
    if (alertsLabelEl) alertsLabelEl.textContent = I18n.translate('settingsAlertsLabel');
    if (saveBtnEl) saveBtnEl.textContent = I18n.translate('settingsSaveButton');
    if (utilsTitleEl) utilsTitleEl.textContent = I18n.translate('settingsUtilitiesTitle');
    if (utilsSubtitleEl) utilsSubtitleEl.textContent = I18n.translate('settingsUtilitiesSubtitle');
    if (exportBtnTextEl) exportBtnTextEl.textContent = I18n.translate('settingsExportCsv');
    if (resetTitleEl) resetTitleEl.textContent = I18n.translate('settingsResetDb');
    if (resetSubtitleEl) resetSubtitleEl.textContent = I18n.translate('settingsResetSubtitle');
    if (resetBtnTextEl) resetBtnTextEl.textContent = I18n.translate('settingsResetDb');
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        currency: currencySelect.value,
        language: langSelect.value,
        emailAlerts: alertsCheckbox.checked
      };
      StorageEngine.saveSettings(updated);
      document.documentElement.lang = updated.language === 'en' ? 'en' : 'id';
      applyTextTranslations();
      AnimationHelper.showToast(I18n.translate('settingsSavedToast'), 'success');
      window.dispatchEvent(new CustomEvent('settingsUpdated'));
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const txs = StorageEngine.getTransactions(currentUser.id);
      if (txs.length === 0) {
        AnimationHelper.showToast(I18n.translate('settingsExportNoTransactions'), 'warning');
        return;
      }
      let csvContent = 'data:text/csv;charset=utf-8,';
      csvContent += 'Tanggal,Jenis,Kategori,Catatan,Nominal\r\n';
      txs.forEach(t => {
        const row = [
          t.date,
          t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
          t.category,
          `"${(t.note || '').replace(/"/g, '""')}"`,
          t.amount
        ].join(',');
        csvContent += row + '\r\n';
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `FinTrack_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      AnimationHelper.showToast(I18n.translate('settingsExportSuccess'), 'success');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm(I18n.translate('settingsResetConfirm'))) {
        localStorage.removeItem('fintrack_transactions');
        localStorage.removeItem('fintrack_savingTargets');
        localStorage.removeItem('fintrack_settings');
        StorageEngine.init();
        AnimationHelper.showToast(I18n.translate('settingsResetSuccess'), 'success');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    });
  }
});