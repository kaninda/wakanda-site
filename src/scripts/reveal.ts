/**
 * Apparition des blocs au défilement (BRIEF § 6) : chaque élément .reveal reçoit
 * .is-visible lorsqu'il entre à l'écran ; l'animation elle-même est en CSS (animations.css).
 * IntersectionObserver fonctionne sur tous les navigateurs actuels ; s'il manque,
 * on affiche tout directement.
 */
const items = document.querySelectorAll<HTMLElement>('.reveal');

if (!('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.classList.add('is-visible');
        observer.unobserve(el); // une seule fois : le bloc reste affiché ensuite
        // Apparition terminée : on retire .reveal pour que le survol des cartes retrouve
        // sa propre transition, sans le délai de la cascade
        const done = (e: TransitionEvent) => {
          if (e.target !== el) return; // ignore les transitions des éléments à l'intérieur (boutons…)
          el.classList.remove('reveal', 'is-visible');
          el.removeEventListener('transitionend', done);
        };
        el.addEventListener('transitionend', done);
      }
    },
    // se déclenche quand le haut du bloc dépasse de 8 % le bas de l'écran
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((el) => observer.observe(el));
}
