/**
 * Carrousel « coverflow 3D » des affiches d'artistes (src/components/Artistes.astro),
 * d'après docs/archive-malta/reference/carrousel-coverflow.html (section 1).
 *
 * - L'affiche du centre est en grand, les autres inclinées autour ; défilement automatique toutes les 3,2 s.
 * - Bouton Pause / Lecture, flèches, points, glisser du doigt, flèches du clavier.
 * - Clic sur une affiche de côté : elle vient au centre. Clic sur celle du centre : elle s'ouvre en grand.
 * - Le défilement automatique s'arrête quand le carrousel n'est pas à l'écran, quand l'onglet est caché,
 *   pendant le survol à la souris ou la navigation au clavier, et quand l'affiche est agrandie.
 * - « Moins d'animations » demandé par le système : pas de défilement automatique (le visiteur peut le lancer
 *   avec « Lecture ») ; les affiches changent sans effet de glissement (CSS).
 */
const INTERVALLE = 3200;
const SEUIL_GLISSER = 40; // px
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function coverflow(root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLElement>('.cf__it')];
  const N = items.length;
  if (!N) return;
  const stage = root.querySelector<HTMLElement>('.cf__stage')!;
  const dots = [...root.querySelectorAll<HTMLButtonElement>('.cf__dots button')];
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const pauseIcon = root.querySelector<HTMLElement>('[data-pause-icon]')!;
  const pauseLabel = root.querySelector<HTMLElement>('[data-pause-label]')!;
  const dialog = root.querySelector<HTMLDialogElement>('.cf__lb')!;
  const lbImg = dialog.querySelector('img')!;

  let cur = 0;
  let paused = reduceMotion.matches;
  let visible = false;
  let survol = false;

  root.classList.add('is-ready');
  root.querySelectorAll<HTMLElement>('.cf__ctrl, .cf__dots').forEach((el) => (el.hidden = false));

  function draw() {
    items.forEach((el, i) => {
      // distance au centre, par le plus court chemin (le carrousel boucle)
      let d = i - cur;
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      const a = Math.abs(d);
      const cache = a > 3;
      el.style.transform =
        `translateX(calc(-50% + ${d * 58}%)) translateZ(${-a * 140}px) ` +
        `rotateY(${Math.max(-50, Math.min(50, -d * 38))}deg)`;
      el.style.zIndex = String(10 - a);
      el.style.opacity = cache ? '0' : '1';
      el.style.filter = a ? `brightness(${1 - a * 0.18})` : 'none';
      el.style.pointerEvents = cache ? 'none' : 'auto';
      el.classList.toggle('is-current', a === 0);
      el.toggleAttribute('aria-hidden', cache);
      const btn = el.querySelector<HTMLButtonElement>('.cf__btn')!;
      btn.tabIndex = cache ? -1 : 0;
      btn.setAttribute('aria-label', (a === 0 ? btn.dataset.agrandir : btn.dataset.centrer) ?? '');
    });
    dots.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
  }

  // --- Défilement automatique ---
  let timer = 0;
  /** Le visiteur parcourt le carrousel au clavier : on ne fait pas bouger les affiches sous ses yeux. */
  const clavierDedans = () => {
    const el = document.activeElement;
    return !!el && root.contains(el) && el.matches(':focus-visible');
  };
  const actif = () => !paused && visible && !survol && !document.hidden && !dialog.open && !clavierDedans();
  function relancer() {
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (actif()) go(cur + 1, false);
    }, INTERVALLE);
  }

  /** Va à l'affiche n ; une action du visiteur relance le compte à rebours du défilement. */
  function go(n: number, parVisiteur = true) {
    cur = (n + N) % N;
    draw();
    if (parVisiteur) relancer();
  }

  function setPaused(p: boolean) {
    paused = p;
    pauseIcon.textContent = p ? '▶' : '⏸';
    pauseLabel.textContent = (p ? root.dataset.txtLecture : root.dataset.txtPause) ?? '';
    if (!p) relancer();
  }

  // --- Affiche agrandie ---
  function ouvrir(i: number) {
    const btn = items[i].querySelector<HTMLButtonElement>('.cf__btn')!;
    lbImg.src = btn.dataset.grand ?? '';
    lbImg.alt = items[i].querySelector('img')?.alt ?? '';
    dialog.showModal();
  }
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close(); // clic sur le fond sombre
  });

  // --- Clics, glisser, clavier ---
  let x0: number | null = null;
  let glisse = false;
  stage.addEventListener('pointerdown', (e) => {
    x0 = e.clientX;
    glisse = false;
  });
  stage.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > SEUIL_GLISSER) {
      glisse = true; // le clic qui suit ce geste ne doit pas ouvrir l'affiche
      go(cur + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener('pointercancel', () => (x0 = null));
  stage.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.cf__btn');
    if (!btn) return;
    if (glisse) {
      glisse = false;
      return;
    }
    const i = Number(btn.dataset.i);
    if (i === cur) ouvrir(i);
    else go(i);
  });

  root.addEventListener('keydown', (e) => {
    if (dialog.open) return;
    const cible = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: N - 1 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    go(cible);
    // si le focus était sur une affiche, il suit l'affiche du centre
    if ((e.target as Element).closest('.cf__btn')) items[cur].querySelector<HTMLButtonElement>('.cf__btn')!.focus();
  });

  root.querySelector('[data-prev]')!.addEventListener('click', () => go(cur - 1));
  root.querySelector('[data-next]')!.addEventListener('click', () => go(cur + 1));
  dots.forEach((b, i) => b.addEventListener('click', () => go(i)));
  pauseBtn.addEventListener('click', () => setPaused(!paused));

  root.addEventListener('pointerenter', (e) => (survol = e.pointerType === 'mouse'));
  root.addEventListener('pointerleave', () => (survol = false));

  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.3 }).observe(root);
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) setPaused(true);
  });

  setPaused(paused);
  draw();
  relancer();
}

document.querySelectorAll<HTMLElement>('[data-coverflow]').forEach(coverflow);
