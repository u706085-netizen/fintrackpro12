document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.form-tab-group .form-tab-btn');
  const categorySelect = document.getElementById('qa-category');
  const typeInput = document.getElementById('qa-type');

  if (tabs.length > 0 && categorySelect) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const val = tab.getAttribute('data-type');
        typeInput.value = val;
        tabs.forEach(t => t.className = 'form-tab-btn');
        if (val === 'income') {
          tab.classList.add('active--income');
        } else {
          tab.classList.add('active--expense');
        }
      });
    });
  }
});