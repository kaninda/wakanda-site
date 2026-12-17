/**
 * Accueil (hero) :
 *  - vidéo de fond : choisit la version mobile ou ordinateur, ne la lance pas si le visiteur
 *    a demandé moins d'animations ou économise ses données, et la met en pause hors écran ;
 *  - compte à rebours jusqu'au début du festival (dates de src/content/site.json),
 *    dont les chiffres défilent de 0 à leur valeur à l'arrivée sur la page ;
 *  - parallaxe : en défilant, le fond descend moins vite que la page et le contenu
 *    s'efface doucement.
 * Les deux animations utilisent GSAP et sont coupées si le visiteur a demandé moins d'animations.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- Vidéo de fond
const hero = document.querySelector<HTMLElement>('[data-hero]');
const video = document.querySelector<HTMLVideoElement>('[data-hero-video]');

if (hero && video) {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let visible = true;

  const load = () => {
    if (video.src) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    video.src = (mobile ? video.dataset.srcMobile : video.dataset.src) ?? '';
  };

  const update = () => {
    if (reducedMotion.matches || !visible) {
      video.pause();
      return;
    }
    load();
    // play() peut être refusé (iPhone en mode économie d'énergie…) : l'image reste alors affichée
    video.play().catch(() => {});
  };

  video.addEventListener('playing', () => hero.classList.add('is-playing'));
  video.addEventListener('error', () => hero.classList.remove('is-playing'));

  if (!saveData) {
    // La vidéo ne tourne que lorsque le hero est à l'écran (économise batterie et processeur)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(hero);
    reducedMotion.addEventListener('change', update);
  }
}

// ---------------------------------------------------------------- Compte à rebours
const countdown = document.querySelector<HTMLElement>('[data-countdown]');
const live = document.querySelector<HTMLElement>('[data-countdown-live]');

if (countdown) {
  const target = new Date(countdown.dataset.target ?? '').getTime();
  const end = new Date(countdown.dataset.end ?? '').getTime();
  const values = countdown.querySelectorAll<HTMLElement>('[data-countdown-value]');
  const units = countdown.querySelectorAll<HTMLElement>('[data-countdown-unit]');
  // Règles de pluriel de la langue : « one » et « other » suffisent en français ou en anglais ;
  // polonais, roumain, russe et ukrainien ont une forme de plus, « few » (ex. 1 день, 2 дня, 5 дней).
  const pluriel = new Intl.PluralRules(document.documentElement.lang);
  const forme = (n: number) => {
    if (n === 0 && !units[0].dataset.few) return 'other'; // « 00 heures »
    return pluriel.select(n);
  };
  const pad = (n: number) => String(n).padStart(2, '0');

  // Compteur animé : 0 → 1 pendant l'apparition, les chiffres affichés valent « valeur × progression »
  const intro = { progress: reducedMotion.matches ? 1 : 0 };

  /** Affiche le temps restant ; renvoie false une fois le festival commencé. */
  const render = () => {
    const now = Date.now();

    if (now >= target) {
      countdown.hidden = true;
      // Pendant le festival : message ; après : plus rien
      if (live) live.hidden = now > end;
      return false;
    }

    let s = Math.floor((target - now) / 1000);
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    s -= m * 60;

    [d, h, m, s].forEach((n, i) => {
      const shown = Math.round(n * intro.progress);
      const text = i === 0 ? String(shown) : pad(shown);
      if (values[i].textContent !== text) values[i].textContent = text;
      // Singulier / pluriel selon la vraie valeur, pour ne pas clignoter pendant l'animation
      const unit = units[i];
      const label = unit.dataset[forme(n)] ?? unit.dataset.other;
      if (label && unit.textContent !== label) unit.textContent = label;
    });
    return true;
  };

  const tick = () => {
    if (!render()) return;
    // Prochaine mise à jour pile au changement de seconde
    setTimeout(tick, 1000 - (Date.now() % 1000) + 10);
  };

  tick();

  if (intro.progress < 1) {
    gsap.to(intro, { progress: 1, duration: 2, delay: 0.3, ease: 'power3.out', onUpdate: render });
  }
}

// ---------------------------------------------------------------- Parallaxe
// gsap.matchMedia retire tout seul l'effet si le visiteur active « réduire les animations »
if (hero) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Le hero sort de l'écran : de « haut du hero en haut de l'écran » à « bas du hero en haut de l'écran »
    const scrollTrigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };

    // Photo et vidéo : on ne déplace pas le voile sombre, qui fait le fondu vers la section suivante
    gsap.to(hero.querySelectorAll('.hero__media'), { yPercent: 30, ease: 'none', scrollTrigger });
    gsap.to(hero.querySelector('.hero__content'), { yPercent: -10, opacity: 0.15, ease: 'none', scrollTrigger: { ...scrollTrigger } });
  });
}
