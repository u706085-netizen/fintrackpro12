/* card.js */
export const CardFactory = {
  /**
   * Dynamically constructs card elements for financial summaries
   * @param {object} props { title, value, type, icon, meta }
   * @returns {HTMLElement}
   */
  createStatCard(props) {
    const card = document.createElement('div');
    card.className = `card stat-card stat-card--${props.type || 'primary'}`;
    
    card.innerHTML = `
      <div class="stat-card__header">
        <span class="stat-card__title">${props.title}</span>
        <div class="stat-card__icon">
          <i class="${props.icon || 'ri-wallet-3-line'}"></i>
        </div>
      </div>
      <div class="stat-card__value">${props.value}</div>
      <div class="stat-card__meta">${props.meta || ''}</div>
    `;
    
    return card;
  }
};
