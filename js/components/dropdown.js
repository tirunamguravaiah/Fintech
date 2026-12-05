/* ==========================================================================
   FINORA Dropdown Component
   ========================================================================== */

export function initDropdowns(root = document, onSelect = null) {
  const dropdowns = root.querySelectorAll('.dropdown');

  dropdowns.forEach((dd) => {
    const trigger = dd.querySelector('.dropdown__trigger');
    if (!trigger || dd.dataset.bound === 'true') return;
    dd.dataset.bound = 'true';

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = dd.classList.contains('is-open');
      document.querySelectorAll('.dropdown.is-open').forEach((openDd) => openDd.classList.remove('is-open'));
      if (!wasOpen) dd.classList.add('is-open');
    });

    dd.querySelectorAll('.dropdown__item').forEach((item) => {
      item.addEventListener('click', () => {
        dd.querySelectorAll('.dropdown__item').forEach((i) => i.classList.remove('is-selected'));
        item.classList.add('is-selected');
        const labelEl = trigger.querySelector('[data-dropdown-label]');
        if (labelEl) labelEl.textContent = item.textContent.trim();
        dd.classList.remove('is-open');
        if (typeof onSelect === 'function') {
          onSelect(item.dataset.value, dd);
        }
      });
    });
  });

  if (!document.body.dataset.dropdownGlobalBound) {
    document.body.dataset.dropdownGlobalBound = 'true';
    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown.is-open').forEach((dd) => dd.classList.remove('is-open'));
    });
  }
}
