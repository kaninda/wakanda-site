/**
 * Menu fixe :
 *  - devient opaque dès qu'on a un peu défilé ;
 *  - menu burger sur mobile : ouverture/fermeture, touche Échap, clic à l'extérieur,
 *    fermeture automatique au clic sur un lien ou si l'écran s'élargit.
 */
const header = document.querySelector<HTMLElement>('[data-header]');
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
const label = document.querySelector<HTMLElement>('[data-menu-label]');

if (header && toggle && menu) {
  // --- Fond opaque au défilement ---
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  requestAnimationFrame(onScroll); // après le premier affichage : évite un recalcul de mise en page au chargement
  window.addEventListener('scroll', onScroll, { passive: true });

  // --- Menu burger ---
  const setOpen = (open: boolean, { focusToggle = false } = {}) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = (open ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? '';
    if (open) menu.querySelector<HTMLAnchorElement>('a')?.focus();
    else if (focusToggle) toggle.focus();
  };
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  // Un clic sur un lien du menu ferme le panneau (la page défile vers la section)
  menu.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });

  // Échap ferme le menu et rend le focus au bouton
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false, { focusToggle: true });
  });

  // Clic en dehors du menu
  document.addEventListener('click', (e) => {
    if (isOpen() && !header.contains(e.target as Node)) setOpen(false);
  });

  // Passage en affichage ordinateur : on referme
  window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
