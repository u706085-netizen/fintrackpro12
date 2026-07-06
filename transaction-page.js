document.addEventListener('DOMContentLoaded', () => {
  const addBtn = document.querySelector('[data-open-modal="transaction-modal"]');
  const dateInput = document.getElementById('tx-date');
  if (addBtn && dateInput) {
    addBtn.addEventListener('click', () => {
      if (!dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
      }
    });
  }
});