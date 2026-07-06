/* saving.js */
import { StorageEngine } from './storage.js';
import { Utils } from './utils.js';
import { Validation } from './validation.js';
import { AnimationHelper } from './animation.js';
import { ModalHelper } from './modal.js';

let activeTargets = [];
let editingTargetId = null;

/**
 * Bootstraps the saving targets page
 */
function initSavings() {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  loadTargets(currentUser.id);
  setupFormHandlers();
  render();
}

function loadTargets(userId) {
  activeTargets = StorageEngine.getSavingTargets(userId);
}

/**
 * Calculates allocations and renders saving target cards
 */
function render() {
  const container = document.getElementById('savings-container-list');
  if (!container) return;

  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  // Aggregate user's general transaction surplus (Inflows - Outflows)
  const transactions = StorageEngine.getTransactions(currentUser.id);
  const totalInflow = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalOutflow = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
  
  let remainingSurplus = Math.max(0, totalInflow - totalOutflow);

  if (activeTargets.length === 0) {
    container.innerHTML = `
      <div class="card fade-in" style="grid-column: 1 / -1; text-align: center; padding: 4rem 0; color: var(--text-tertiary);">
        <i class="ri-hand-coin-line" style="font-size: 3.5rem; display: block; margin-bottom: var(--spacing-sm); color: var(--primary);"></i>
        <h3>Belum Ada Target Tabungan</h3>
        <p style="margin-bottom: var(--spacing-lg);">Anda belum membuat target tabungan. Mulai buat sekarang untuk melacak kemajuan keuangan Anda secara otomatis.</p>
        <button class="btn btn--primary" data-open-modal="saving-modal">
          <i class="ri-add-line"></i> Buat Target Pertama
        </button>
      </div>
    `;
    // Re-bind modal triggers for the new button
    ModalHelper.bindTriggers();
    return;
  }

  container.innerHTML = activeTargets.map(t => {
    // Sequential allocation logic
    const allocated = Math.min(t.targetAmount, remainingSurplus);
    remainingSurplus = Math.max(0, remainingSurplus - allocated);
    
    const percent = Math.min(100, Math.round((allocated / t.targetAmount) * 100));
    const daysLeft = Utils.getDaysLeft(t.deadline);
    
    // Status assessment
    let statusClass = 'badge--primary';
    let statusText = 'Aktif';
    
    if (allocated >= t.targetAmount) {
      statusClass = 'badge--success';
      statusText = 'Tercapai';
    } else if (daysLeft <= 0) {
      statusClass = 'badge--danger';
      statusText = 'Overdue';
    }

    return `
      <div class="card saving-card fade-in">
        <div class="saving-card__header">
          <div class="saving-card__title-area">
            <span class="saving-card__name">${Utils.escapeHTML(t.name)}</span>
            <span class="saving-card__deadline">Deadline: ${Utils.formatDate(t.deadline)}</span>
          </div>
          <div class="saving-card__actions">
            <button class="table-btn table-btn--edit" data-edit-target-id="${t.id}" aria-label="Edit Target">
              <i class="ri-edit-line"></i>
            </button>
            <button class="table-btn table-btn--delete" data-delete-target-id="${t.id}" aria-label="Hapus Target">
              <i class="ri-delete-bin-line"></i>
            </button>
          </div>
        </div>

        <div class="saving-card__progress-container">
          <div class="saving-card__progress-stats">
            <span class="saving-card__percentage">${percent}%</span>
            <div class="saving-card__amounts">
              <span>${Utils.formatCurrency(allocated)}</span> / ${Utils.formatCurrency(t.targetAmount)}
            </div>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar-fill" style="width: ${percent}%;"></div>
          </div>
        </div>

        <div class="saving-card__footer">
          <span class="badge ${statusClass} saving-card__status-badge">${statusText}</span>
          <span class="saving-card__days-left">
            ${allocated >= t.targetAmount ? '<i class="ri-checkbox-circle-fill text-success"></i> Selesai' : `${daysLeft} hari tersisa`}
          </span>
        </div>
      </div>
    `;
  }).join('');

  // Bind Actions Buttons
  container.querySelectorAll('[data-edit-target-id]').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-edit-target-id')));
  });

  container.querySelectorAll('[data-delete-target-id]').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.getAttribute('data-delete-target-id')));
  });
}

function setupFormHandlers() {
  const form = document.getElementById('saving-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  const nameInput = document.getElementById('target-name');
  const amountInput = document.getElementById('target-amount');
  const deadlineInput = document.getElementById('target-deadline');

  // Clear previous validation errors
  Validation.clearError(nameInput);
  Validation.clearError(amountInput);
  Validation.clearError(deadlineInput);

  let hasError = false;

  if (!Validation.isNotEmpty(nameInput.value)) {
    Validation.showError(nameInput, 'Nama target tabungan wajib diisi.');
    hasError = true;
  }
  if (!Validation.isValidAmount(amountInput.value)) {
    Validation.showError(amountInput, 'Nominal harus berupa angka positif.');
    hasError = true;
  }
  if (!Validation.isNotEmpty(deadlineInput.value)) {
    Validation.showError(deadlineInput, 'Tanggal deadline wajib diisi.');
    hasError = true;
  }

  if (hasError) return;

  if (editingTargetId) {
    // Edit existing target
    const original = activeTargets.find(t => t.id === editingTargetId);
    const updated = {
      ...original,
      name: nameInput.value,
      targetAmount: Number(amountInput.value),
      deadline: deadlineInput.value
    };
    StorageEngine.updateSavingTarget(updated);
    AnimationHelper.showToast('Target tabungan berhasil diperbarui!', 'success');
  } else {
    // Add new target
    const newTarget = {
      id: Utils.generateId('s'),
      userId: currentUser.id,
      name: nameInput.value.trim(),
      targetAmount: Number(amountInput.value),
      deadline: deadlineInput.value
    };
    StorageEngine.addSavingTarget(newTarget);
    AnimationHelper.showToast('Target tabungan baru berhasil ditambahkan!', 'success');
  }

  ModalHelper.close('saving-modal');
  resetForm();
}

function openEditModal(id) {
  const target = activeTargets.find(t => t.id === id);
  if (!target) return;

  editingTargetId = id;
  document.getElementById('saving-modal-title').textContent = 'Ubah Target Tabungan';
  
  document.getElementById('target-name').value = target.name;
  document.getElementById('target-amount').value = target.targetAmount;
  document.getElementById('target-deadline').value = target.deadline;

  ModalHelper.open('saving-modal');
}

function handleDelete(id) {
  if (confirm('Apakah Anda yakin ingin menghapus target tabungan ini?')) {
    StorageEngine.deleteSavingTarget(id);
    AnimationHelper.showToast('Target tabungan berhasil dihapus.', 'success');
  }
}

function resetForm() {
  editingTargetId = null;
  document.getElementById('saving-modal-title').textContent = 'Buat Target Tabungan';
  const form = document.getElementById('saving-form');
  if (form) form.reset();

  Validation.clearError(document.getElementById('target-name'));
  Validation.clearError(document.getElementById('target-amount'));
  Validation.clearError(document.getElementById('target-deadline'));
}

// Binds on page load
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  initSavings();

  // Watch events for real-time recalculations
  window.addEventListener('savingsUpdated', () => {
    loadTargets(currentUser.id);
    render();
  });
  
  window.addEventListener('transactionsUpdated', () => {
    render();
  });

  const addBtn = document.querySelector('[data-open-modal="saving-modal"]');
  if (addBtn) {
    addBtn.addEventListener('click', resetForm);
  }
});
