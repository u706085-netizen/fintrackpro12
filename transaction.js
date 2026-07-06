/* transaction.js */
import { StorageEngine } from './storage.js';
import { Utils } from './utils.js';
import { Validation } from './validation.js';
import { AnimationHelper } from './animation.js';
import { ModalHelper } from './modal.js';
import { I18n } from './i18n.js';

// Table state manager
let state = {
  transactions: [],
  filtered: [],
  searchQuery: '',
  filterType: 'all',
  filterCategory: 'all',
  sortBy: 'date',
  sortOrder: 'desc',
  currentPage: 1,
  pageSize: 10,
  editingId: null
};

/**
 * Bootstraps the transactions list interface
 */
function initTransactions() {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  loadData(currentUser.id);
  setupFilters();
  setupTableSort();
  setupFormHandlers();
  render();
}

function loadData(userId) {
  state.transactions = StorageEngine.getTransactions(userId);
  applyFilters();
}

/**
 * Filter & Sort operations
 */
function applyFilters() {
  let result = [...state.transactions];

  // 1. Search Query filter (Case Insensitive)
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase();
    result = result.filter(t => 
      (t.note && t.note.toLowerCase().includes(q)) || 
      (t.category && t.category.toLowerCase().includes(q))
    );
  }

  // 2. Type Filter (Income / Expense)
  if (state.filterType !== 'all') {
    result = result.filter(t => t.type === state.filterType);
  }

  // 3. Category Filter
  if (state.filterCategory !== 'all') {
    result = result.filter(t => t.category === state.filterCategory);
  }

  // 4. Sort columns
  result.sort((a, b) => {
    let valA = a[state.sortBy];
    let valB = b[state.sortBy];

    if (state.sortBy === 'amount') {
      valA = Number(valA);
      valB = Number(valB);
    } else if (state.sortBy === 'date') {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    } else {
      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
    }

    if (valA < valB) return state.sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return state.sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  state.filtered = result;
  state.currentPage = 1; // Reset to page 1 on filter changes
}

/**
 * Form resets and element state binds
 */
function setupFilters() {
  const searchInput = document.getElementById('search-tx');
  const typeFilter = document.getElementById('filter-type');
  const catFilter = document.getElementById('filter-category');

  if (searchInput) {
    searchInput.addEventListener('input', Utils.debounce((e) => {
      state.searchQuery = e.target.value;
      applyFilters();
      render();
    }, 250));
  }

  if (typeFilter) {
    typeFilter.addEventListener('change', (e) => {
      state.filterType = e.target.value;
      applyFilters();
      render();
    });
  }

  if (catFilter) {
    catFilter.addEventListener('change', (e) => {
      state.filterCategory = e.target.value;
      applyFilters();
      render();
    });
  }
}

function setupTableSort() {
  const sortableHeaders = document.querySelectorAll('th[data-sort]');
  sortableHeaders.forEach(th => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (state.sortBy === field) {
        state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortBy = field;
        state.sortOrder = 'desc';
      }
      
      // Update visual chevron signs
      sortableHeaders.forEach(el => {
        el.className = el.className.replace(/sort-(asc|desc)/g, '').trim();
      });
      th.classList.add(`sort-${state.sortOrder}`);
      
      applyFilters();
      render();
    });
  });
}

/**
 * Rendering table structure elements
 */
function render() {
  renderTableRows();
  renderPagination();
}

function renderTableRows() {
  const tbody = document.getElementById('transaction-tbody');
  if (!tbody) return;

  if (state.filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-tertiary);">
          <i class="ri-inbox-line" style="font-size: 3rem; display: block; margin-bottom: var(--spacing-sm);"></i>
          <span>${I18n.translate('transactionNoMatch')}</span>
        </td>
      </tr>
    `;
    return;
  }

  // Slice for active page
  const startIdx = (state.currentPage - 1) * state.pageSize;
  const pageItems = state.filtered.slice(startIdx, startIdx + state.pageSize);

  tbody.innerHTML = pageItems.map(t => {
    const isIncome = t.type === 'income';
    const badgeClass = isIncome ? 'badge--success' : 'badge--danger';
    const badgeText = isIncome ? 'Pemasukan' : 'Pengeluaran';
    const amountClass = isIncome ? 'text-success' : 'text-danger';
    const prefix = isIncome ? '+' : '-';

    return `
      <tr class="fade-in">
        <td>${Utils.formatDate(t.date)}</td>
        <td>
          <span class="badge ${badgeClass}">${badgeText}</span>
        </td>
        <td><strong>${t.category}</strong></td>
        <td>${Utils.escapeHTML(t.note || '-')}</td>
        <td class="${amountClass}" style="font-weight: 700;">
          ${prefix} ${Utils.formatCurrency(t.amount)}
        </td>
        <td>
          <div class="table-actions">
            <button class="table-btn table-btn--edit" data-edit-id="${t.id}" aria-label="Edit Transaksi">
              <i class="ri-edit-line"></i>
            </button>
            <button class="table-btn table-btn--delete" data-delete-id="${t.id}" aria-label="Hapus Transaksi">
              <i class="ri-delete-bin-line"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Bind Actions Buttons
  tbody.querySelectorAll('[data-edit-id]').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-edit-id')));
  });

  tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.getAttribute('data-delete-id')));
  });
}

function renderPagination() {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  const totalRecords = state.filtered.length;
  const totalPages = Math.ceil(totalRecords / state.pageSize) || 1;
  const startIdx = (state.currentPage - 1) * state.pageSize + 1;
  const endIdx = Math.min(state.currentPage * state.pageSize, totalRecords);

  let html = `
    <div class="pagination__info">
      Menampilkan <strong>${totalRecords > 0 ? startIdx : 0}-${endIdx}</strong> dari <strong>${totalRecords}</strong> transaksi
    </div>
    <div class="pagination__controls">
      <button class="pagination__btn" id="prev-page" ${state.currentPage === 1 ? 'disabled' : ''}>
        <i class="ri-arrow-left-s-line"></i>
      </button>
  `;

  // Draw numeric links (limit display size if too large)
  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button class="pagination__btn ${state.currentPage === i ? 'active' : ''}" data-go-page="${i}">
        ${i}
      </button>
    `;
  }

  html += `
      <button class="pagination__btn" id="next-page" ${state.currentPage === totalPages ? 'disabled' : ''}>
        <i class="ri-arrow-right-s-line"></i>
      </button>
    </div>
  `;

  container.innerHTML = html;

  // Bind clicks
  const prevBtn = container.querySelector('#prev-page');
  const nextBtn = container.querySelector('#next-page');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (state.currentPage > 1) {
        state.currentPage--;
        render();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.currentPage < totalPages) {
        state.currentPage++;
        render();
      }
    });
  }

  container.querySelectorAll('[data-go-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentPage = Number(btn.getAttribute('data-go-page'));
      render();
    });
  });
}

/**
 * Handle form CRUD interactions
 */
function setupFormHandlers() {
  const form = document.getElementById('transaction-form');
  const formTabs = document.querySelectorAll('.form-tab-btn');
  const typeInput = document.getElementById('tx-type');

  if (formTabs.length > 0 && typeInput) {
    formTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const val = tab.getAttribute('data-type');
        typeInput.value = val;
        
        formTabs.forEach(t => t.className = 'form-tab-btn');
        if (val === 'income') {
          tab.classList.add('active--income');
        } else {
          tab.classList.add('active--expense');
        }
      });
    });
  }

  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  const type = document.getElementById('tx-type').value;
  const amountInput = document.getElementById('tx-amount');
  const amount = Number(amountInput.value);
  const categoryInput = document.getElementById('tx-category');
  const dateInput = document.getElementById('tx-date');
  const noteInput = document.getElementById('tx-note');

  // Clear previous errors
  Validation.clearError(amountInput);
  Validation.clearError(categoryInput);
  Validation.clearError(dateInput);

  let hasError = false;

  if (!Validation.isValidAmount(amount)) {
    Validation.showError(amountInput, 'Nominal harus berupa angka positif.');
    hasError = true;
  }
  if (!Validation.isNotEmpty(categoryInput.value)) {
    Validation.showError(categoryInput, 'Kategori wajib dipilih.');
    hasError = true;
  }
  if (!Validation.isNotEmpty(dateInput.value)) {
    Validation.showError(dateInput, 'Tanggal wajib diisi.');
    hasError = true;
  }

  if (hasError) return;

  if (state.editingId) {
    // Edit existing transaction
    const original = state.transactions.find(t => t.id === state.editingId);
    const updated = {
      ...original,
      type,
      amount,
      category: categoryInput.value,
      date: dateInput.value,
      note: noteInput.value
    };
    StorageEngine.updateTransaction(updated);
    AnimationHelper.showToast('Transaksi berhasil diperbarui!', 'success');
  } else {
    // Add new transaction
    const newTx = {
      id: Utils.generateId('t'),
      userId: currentUser.id,
      type,
      amount,
      category: categoryInput.value,
      date: dateInput.value,
      note: noteInput.value
    };
    StorageEngine.addTransaction(newTx);
    AnimationHelper.showToast('Transaksi baru berhasil ditambahkan!', 'success');
  }

  ModalHelper.close('transaction-modal');
  resetForm();
}

function openEditModal(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;

  state.editingId = id;
  
  // Set modal header text
  document.getElementById('modal-action-title').textContent = 'Ubah Transaksi';
  
  // Set values
  document.getElementById('tx-type').value = tx.type;
  document.getElementById('tx-amount').value = tx.amount;
  document.getElementById('tx-category').value = tx.category;
  document.getElementById('tx-date').value = tx.date;
  document.getElementById('tx-note').value = tx.note || '';

  // Handle active class switches on tabs
  const tabs = document.querySelectorAll('.form-tab-btn');
  tabs.forEach(t => t.className = 'form-tab-btn');
  tabs.forEach(t => {
    if (t.getAttribute('data-type') === tx.type) {
      t.classList.add(tx.type === 'income' ? 'active--income' : 'active--expense');
    }
  });

  ModalHelper.open('transaction-modal');
}

function handleDelete(id) {
  if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
    StorageEngine.deleteTransaction(id);
    AnimationHelper.showToast('Transaksi berhasil dihapus.', 'success');
  }
}

function resetForm() {
  state.editingId = null;
  document.getElementById('modal-action-title').textContent = 'Tambah Transaksi';
  const form = document.getElementById('transaction-form');
  if (form) form.reset();

  // Reset errors
  Validation.clearError(document.getElementById('tx-amount'));
  Validation.clearError(document.getElementById('tx-category'));
  Validation.clearError(document.getElementById('tx-date'));

  // Reset tab states
  const tabs = document.querySelectorAll('.form-tab-btn');
  tabs.forEach(t => t.className = 'form-tab-btn');
  const defaultTab = document.querySelector('.form-tab-btn[data-type="expense"]');
  if (defaultTab) {
    defaultTab.classList.add('active--expense');
    document.getElementById('tx-type').value = 'expense';
  }
}

// Global hook binds
document.addEventListener('DOMContentLoaded', () => {
  const currentUser = StorageEngine.getCurrentUser();
  if (!currentUser) return;

  initTransactions();

  // Listen for Updates events
  window.addEventListener('transactionsUpdated', () => {
    loadData(currentUser.id);
    render();
  });

  // Attach button triggers to reset form
  const addBtn = document.querySelector('[data-open-modal="transaction-modal"]');
  if (addBtn) {
    addBtn.addEventListener('click', resetForm);
  }
});
