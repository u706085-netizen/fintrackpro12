document.addEventListener('DOMContentLoaded', () => {
  const addBtn = document.querySelector('[data-open-modal="saving-modal"]');
  const deadlineInput = document.getElementById('target-deadline');

  if (addBtn && deadlineInput) {
    addBtn.addEventListener('click', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      deadlineInput.min = tomorrow.toISOString().split('T')[0];
      if (!deadlineInput.value) {
        deadlineInput.value = tomorrow.toISOString().split('T')[0];
      }
    });
  }
});