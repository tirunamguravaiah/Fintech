/* ==========================================================================
   FINORA Modal Component – Accessible Dialog with GSAP Transitions
   ========================================================================== */

let activeModalEl = null;

export function openModal({ title, bodyHTML, footerHTML = '', onMount = null }) {
  closeModal(true);

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop is-open';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button type="button" class="modal-close" aria-label="Close modal">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div class="modal-body">${bodyHTML}</div>
      ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
    </div>
  `;

  document.body.appendChild(backdrop);
  activeModalEl = backdrop;

  if (window.lucide) {
    window.lucide.createIcons({ nodes: [backdrop], attrs: { 'stroke-width': 1.5 } });
  }

  const dialog = backdrop.querySelector('.modal-dialog');
  if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.gsap.fromTo(
      dialog,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }
    );
  }

  backdrop.querySelector('.modal-close').addEventListener('click', () => closeModal());
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);

  if (typeof onMount === 'function') {
    onMount(backdrop);
  }

  return backdrop;
}

export function closeModal(immediate = false) {
  if (!activeModalEl) return;
  const target = activeModalEl;
  activeModalEl = null;

  if (!immediate && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const dialog = target.querySelector('.modal-dialog');
    window.gsap.to(dialog, {
      opacity: 0,
      y: 12,
      scale: 0.98,
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => target.remove(),
    });
  } else {
    target.remove();
  }
}
