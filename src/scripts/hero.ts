/**
 * Accueil (hero) :
 *  - éclairs lumineux : s'allument un par un, au hasard, tant que le hero est à l'écran ;
 *  - apparition du flyer en fondu, dès que l'image est prête ;
 *  - vidéo muette en boucle, en fondu par-dessus le flyer ;
 *  - compte à rebours jusqu'au début du festival (dates de src/content/site.json),
 *    dont les chiffres défilent de 0 à leur valeur à l'arrivée sur la page ;
 *  - parallaxe : en défilant, le fond descend moins vite que la page et le contenu
 *    s'efface doucement.
 * Ces animations utilisent GSAP et sont coupées si le visiteur a demandé moins d'animations.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const hero = document.querySelector<HTMLElement>('[data-hero]');

// ---------------------------------------------------------------- Éclairs
const bolts = gsap.utils.toArray<SVGElement>('[data-bolt]');

if (hero && bolts.length) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const flash = hero.querySelector('[data-hero-flash]');
    const REPOS = 0.16; // opacité au repos, comme .bolt dans Hero.astro
    const suivant = gsap.utils.random(bolts, true); // jamais deux fois le même d'affilée ou presque
    let enCours: gsap.core.Timeline | undefined;
    let attente: gsap.core.Tween | undefined;

    // Deux éclats au plus par éclair, espacés d'au moins 1,5 s : sans danger pour les personnes photosensibles
    const frapper = () => {
      const bolt = suivant();
      enCours = gsap
        .timeline({ onComplete: () => void (attente = gsap.delayedCall(gsap.utils.random(0.6, 2.4), frapper)) })
        .set(bolt, { scaleX: gsap.utils.random([-1, 1]), clipPath: 'inset(0% -60% 100% -60%)', opacity: 1 })
        .to(bolt, { clipPath: 'inset(0% -60% 0% -60%)', duration: 0.16, ease: 'power2.in' })
        .to(flash, { opacity: 0.55, duration: 0.08 }, '<0.1')
        .to(bolt, { opacity: 0.45, duration: 0.1 })
        .to(bolt, { opacity: 0.9, duration: 0.08 })
        .to(bolt, { opacity: REPOS, duration: 0.9, ease: 'power2.out' })
        .to(flash, { opacity: 0, duration: 0.9, ease: 'power2.out' }, '<');
    };
    const arreter = () => {
      enCours?.kill();
      attente?.kill();
      gsap.set([...bolts, flash], { clearProps: 'opacity,clipPath,transform' });
    };

    // Seulement lorsque le hero est à l'écran (économise batterie et processeur)
    const observer = new IntersectionObserver(([entry]) => {
      arreter();
      if (entry.isIntersecting) attente = gsap.delayedCall(0.5, frapper);
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      arreter();
    };
  });
}

// ---------------------------------------------------------------- Apparition du flyer
const flyer = document.querySelector<HTMLElement>('[data-hero-flyer]');

if (flyer) {
  // Si les animations sont réduites, le CSS laisse le flyer visible dès le départ
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const apparition = gsap.fromTo(
      flyer,
      { opacity: 0, y: 40, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out', paused: true },
    );
    const lancer = () => void apparition.play();
    const image = flyer.querySelector('img');
    if (image) image.decode().then(lancer, lancer);
    else lancer();
  });
}

// ---------------------------------------------------------------- Vidéo
const video = document.querySelector<HTMLVideoElement>('[data-hero-video]');

if (hero && video) {
  // Animations réduites : pas d'adresse, donc rien à télécharger, le flyer reste seul
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const DELAI = 3; // secondes pendant lesquelles on voit le flyer avant la vidéo
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    let visible = true;
    let pret = false;

    // Lecture refusée (ex. mode économie d'énergie de l'iPhone) : le flyer reste affiché
    const lire = () => {
      if (pret && visible) video.play().catch(() => {});
    };
    const afficher = () => void gsap.to(video, { opacity: 1, duration: 0.8, ease: 'power1.inOut' });
    video.addEventListener('playing', afficher, { once: true });

    const attente = gsap.delayedCall(DELAI, () => {
      pret = true;
      video.muted = true;
      video.src = (mobile ? video.dataset.srcMobile : video.dataset.src) ?? '';
      lire();
    });

    // En pause hors de l'écran (économise batterie et processeur)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) lire();
      else video.pause();
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      attente.kill();
      gsap.killTweensOf(video);
      video.removeEventListener('playing', afficher);
      video.pause();
      video.removeAttribute('src');
      video.load();
      gsap.set(video, { clearProps: 'opacity' });
    };
  });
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

    // On ne déplace que les éclairs, pas le fondu vers la section suivante
    gsap.to(hero.querySelector('[data-hero-bolts]'), { yPercent: 20, ease: 'none', scrollTrigger });
    // Le hero dépasse la hauteur de l'écran : le contenu ne s'efface qu'une fois le bas du hero atteint
    gsap.to(hero.querySelector('.hero__content'), { yPercent: -10, opacity: 0.15, ease: 'none', scrollTrigger: { ...scrollTrigger, start: 'bottom bottom' } });
  });
}
