/**
 * Lit les contenus du site et vérifie leur structure à la compilation, comme src/lib/site.ts :
 * un champ manquant arrête `npm run build` avec un message clair.
 *
 * Deux sortes de fichiers :
 *  - src/content/*.json : informations communes à toutes les langues (prix « à partir de », photos, liens YouTube, clé du formulaire) ;
 *  - src/content/<langue>/*.json : les textes d'une langue (titres, paragraphes, boutons…),
 *    avec les mêmes fichiers dans chaque dossier de langue.
 *
 * Usage dans un composant : `const c = contenu(Astro.currentLocale);` puis `c.t.nav.label`, `c.artistes.bachata.titre`…
 */
import { z } from 'astro/zod';
import prixCommun from '../content/prix.json';
import artistesCommun from '../content/artistes.json';
import videosCommun from '../content/videos.json';
import contactCommun from '../content/contact.json';
import interfaceRef from '../content/en/interface.json';
import type { ImageMetadata } from 'astro';
import { isTodo } from './site';
import { LANGUES, LANGUE_PAR_DEFAUT } from '../i18n/langues.mjs';

export { LANGUES, LANGUE_PAR_DEFAUT };
export type Langue = (typeof LANGUES)[number];

/** Espace insécable avant les étoiles, pour que « Resort ★★★★ » ne soit jamais coupé en fin de ligne. */
export const keepStars = (text: string) => text.replace(/ (★+)/g, ' $1');

function parse<T extends z.ZodType>(file: string, schema: T, raw: unknown): z.infer<T> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`src/content/${file} invalide :\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

const httpsOrTodo = z.string().refine((v) => isTodo(v) || /^https:\/\//.test(v), { message: 'doit commencer par https://' });

// ------------------------------------------------------------------ Informations communes

/** Prix « à partir de », à recopier depuis la boutique Billetweb à chaque palier (voir README). */
const prixNombre = z.string().refine((v) => isTodo(v) || /^\d+([,.]\d{1,2})?$/.test(v.trim()), {
  message: 'doit être un nombre en euros, sans le symbole (ex. 107,39 ou 99) ou une valeur provisoire entre crochets',
});
const prix = parse(
  'prix.json',
  z.object({
    /** Full Pass le moins cher (Homme ou Femme), en euros. */
    fullPass: prixNombre,
    /** Chambre : prix d'appel par nuit, en euros, hors taxe de séjour. */
    chambreParNuit: prixNombre,
  }),
  prixCommun,
);

/**
 * Prix en euros à la façon de la langue : « 107,39 € » (fr, es, de…), « €107.39 » (en).
 * `locale` précise le pays (ex. pt-PT) ; « narrowSymbol » : toujours « € », jamais « EUR » (roumain, ukrainien).
 */
function euros(valeur: string, locale: string) {
  const n = Number(valeur.trim().replace(',', '.'));
  const decimales = Number.isInteger(n) ? 0 : 2;
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol', minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(n);
}
/** Remplace {prix} dans un texte. Prix provisoire : tout le texte le devient (« Infos à venir » plutôt que « à partir de … »). */
const avecPrix = (texte: string, valeur: string, locale: string) => isTodo(valeur) ? valeur : texte.replace('{prix}', euros(valeur, locale));

/** Toutes les images d'un dossier de src/assets, indexées par nom de fichier (ex. « dj-shark.jpg »). */
function imagesIn(modules: Record<string, { default: ImageMetadata }>) {
  return Object.fromEntries(Object.entries(modules).map(([path, mod]) => [path.split('/').pop()!, mod.default]));
}

/** Un nom de fichier qui doit exister dans le dossier indiqué. */
const photoIn = (photos: Record<string, ImageMetadata>, folder: string) =>
  z.string().refine((v) => v in photos, {
    error: (issue) =>
      `affiche « ${issue.input} » introuvable dans ${folder}/ (fichiers présents : ${Object.keys(photos).join(', ') || 'aucun'})`,
  });

/** Les deux danses du festival, dans l'ordre des sections de la page. */
export const DANSES = ['bachata', 'kizomba'] as const;
export type Danse = (typeof DANSES)[number];

const affiches: Record<Danse, Record<string, ImageMetadata>> = {
  bachata: imagesIn(import.meta.glob('../assets/artistes/bachata/*.{png,jpg,jpeg,webp}', { eager: true })),
  kizomba: imagesIn(import.meta.glob('../assets/artistes/kizomba/*.{png,jpg,jpeg,webp}', { eager: true })),
};

/** Liste des affiches d'une danse : nom de l'artiste + fichier dans src/assets/artistes/<danse>/. */
const listeArtistes = (d: Danse) =>
  z
    .array(
      z.object({
        nom: z.string(),
        /** Affiche complète dans src/assets/artistes/<danse>/ (jamais recadrée). */
        affiche: photoIn(affiches[d], `src/assets/artistes/${d}`),
      }),
    )
    .min(1);

/** Artistes (professeurs et DJs mélangés) : src/content/artistes.json. */
const artistesData = parse(
  'artistes.json',
  z.object({ bachata: listeArtistes('bachata'), kizomba: listeArtistes('kizomba') }),
  artistesCommun,
);

/**
 * Ordre alphabétique, sans tenir compte du préfixe « DJ » ni des accents :
 * professeurs et DJs sont mélangés (« DJ Mak » se range à M).
 */
const cleDeTri = (nom: string) => nom.replace(/^DJ\s+/i, '');
const trier = (d: Danse) =>
  artistesData[d]
    .map((a) => ({ ...a, image: affiches[d][a.affiche] }))
    .sort((a, b) => cleDeTri(a.nom).localeCompare(cleDeTri(b.nom), 'fr', { sensitivity: 'base' }));
const artistesListe = { bachata: trier('bachata'), kizomba: trier('kizomba') };

/**
 * Identifiant d'une vidéo YouTube (11 caractères), à partir de l'identifiant seul
 * ou d'un lien copié depuis YouTube (watch?v=…, youtu.be/…, shorts/…, embed/…, live/…).
 */
export function youtubeId(value: string): string | undefined {
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1];
}

/** Vidéos : une carte par vidéo ; tant que le lien est provisoire, « Infos à venir » s'affiche. */
const videosData = parse(
  'videos.json',
  z.object({
    videos: z
      .array(
        z.object({
          titre: z.string(),
          /** Lien YouTube (copié depuis la barre d'adresse ou « Partager ») ou identifiant seul. */
          youtube: z.string().refine((v) => isTodo(v) || youtubeId(v) !== undefined, {
            message: 'doit être un lien YouTube (ex. https://www.youtube.com/watch?v=…) ou une valeur provisoire entre crochets',
          }),
        }),
      )
      .min(1),
  }),
  videosCommun,
);
const videosListe = videosData.videos.map((v) => ({ ...v, id: isTodo(v.youtube) ? undefined : youtubeId(v.youtube) }));

/** Formulaire de contact, envoyé par un service sans serveur (Web3Forms ou Formspree). */
export const formulaire = parse(
  'contact.json',
  z.object({
    /**
     * « web3forms » : clé d'accès reçue par email sur web3forms.com (ex. 1a2b3c4d-…).
     * « formspree » : identifiant du formulaire, la fin de l'adresse https://formspree.io/f/xxxxxxxx.
     */
    service: z.enum(['web3forms', 'formspree']),
    cle: z.string().refine((v) => isTodo(v) || /^[\w-]{6,}$/.test(v.trim()), {
      message: 'doit être la clé du service (lettres, chiffres, tirets) ou une valeur provisoire entre crochets',
    }),
  }),
  contactCommun,
);

// ------------------------------------------------------------------ Textes de chaque langue

const fichiers = import.meta.glob<unknown>('../content/*/*.json', { eager: true, import: 'default' });

/** Contenu de src/content/<langue>/<nom>.json ; erreur claire s'il manque. */
function fichier(lang: string, nom: string): unknown {
  const raw = fichiers[`../content/${lang}/${nom}.json`];
  if (raw === undefined) {
    throw new Error(
      `src/content/${lang}/${nom}.json manquant : copier celui de src/content/${LANGUE_PAR_DEFAUT}/ et traduire ses textes.`,
    );
  }
  return raw;
}

/**
 * Les textes de l'interface (menu, boutons…) doivent avoir exactement les mêmes clés dans chaque langue :
 * on compare chaque fichier à celui de la langue par défaut.
 */
type Unite = { one: string; few?: string; other: string };
type Interface = Omit<typeof interfaceRef, 'hero'> & {
  hero: Omit<typeof interfaceRef.hero, 'countdown'> & {
    countdown: Omit<typeof interfaceRef.hero.countdown, 'units'> & { units: Unite[] };
  };
};
function verifierInterface(lang: string, ref: unknown, raw: unknown, chemin = ''): void {
  const fichierNom = `src/content/${lang}/interface.json`;
  if (Array.isArray(ref)) {
    if (!Array.isArray(raw) || raw.length !== ref.length) {
      throw new Error(`${fichierNom} : « ${chemin} » doit être une liste de ${ref.length} éléments, comme en « ${LANGUE_PAR_DEFAUT} ».`);
    }
    ref.forEach((r, i) => verifierInterface(lang, r, raw[i], `${chemin}[${i}]`));
  } else if (ref && typeof ref === 'object') {
    if (!raw || typeof raw !== 'object') throw new Error(`${fichierNom} : « ${chemin} » manquant.`);
    for (const key of Object.keys(ref)) {
      verifierInterface(lang, (ref as Record<string, unknown>)[key], (raw as Record<string, unknown>)[key], chemin ? `${chemin}.${key}` : key);
    }
  } else if (typeof raw !== typeof ref) {
    throw new Error(`${fichierNom} : texte « ${chemin} » manquant (voir src/content/${LANGUE_PAR_DEFAUT}/interface.json).`);
  }
}

function chargerLangue(langue: Langue) {
  const lang = langue.code;
  const locale = langue.ogLocale.replace('_', '-'); // ex. « pt-PT »
  const lire = <T extends z.ZodType>(nom: string, schema: T) => parse(`${lang}/${nom}.json`, schema, fichier(lang, nom));

  const t = fichier(lang, 'interface') as Interface;
  verifierInterface(lang, fichier(LANGUE_PAR_DEFAUT, 'interface'), t);

  const textes = lire(
    'site',
    z.object({
      /** Dates affichées, ex. « 27 – 31 mai 2027 ». */
      dates: z.string(),
      pays: z.string(),
      /** Mots du bandeau doré défilant, dans l'ordre (affichés en majuscules). */
      bandeau: z.array(z.string()).min(2),
      seo: z.object({
        titre: z.string().max(70, 'titre trop long pour Google (70 caractères max)'),
        description: z.string().max(200),
      }),
    }),
  );

  const pass = lire(
    'pass',
    z.object({
      titre: z.string(),
      sousTitre: z.string(),
      nom: z.string(),
      /** Prix sous le nom, avec {prix} remplacé par le Full Pass de src/content/prix.json. */
      aPartirDe: z.string().includes('{prix}'),
      /** Ce que comprend le pass, une ligne par élément. */
      contenu: z.array(z.string()).min(1),
      /** Ce qui n'est pas inclus (pré-party du jeudi). */
      preParty: z.string(),
      /** Phrase sous la liste : prix évolutifs, réserver tôt. */
      prix: z.string(),
      /** Carte « chambre d'hôtel », vendue à part sur Billetweb. */
      chambre: z.object({
        nom: z.string(),
        /** {prix} = chambre par nuit de src/content/prix.json. */
        aPartirDe: z.string().includes('{prix}'),
        contenu: z.array(z.string()).min(1),
        horsTaxe: z.string(),
      }),
    }),
  );
  const lieuTextes = lire(
    'lieu',
    z.object({
      titre: z.string(),
      /** Description de la photo src/assets/img/hotel-paradise-bay.jpg pour les lecteurs d'écran. */
      photoAlt: z.string(),
      acces: z.string(),
      /** {prix} = chambre par nuit de src/content/prix.json. */
      hebergement: z.string(),
    }),
  );

  const sectionArtistes = z.object({ titre: z.string(), sousTitre: z.string() });
  const artistesTextes = lire('artistes', z.object({ bachata: sectionArtistes, kizomba: sectionArtistes }));

  return {
    langue,
    /** Textes de l'interface : menu, boutons, messages… */
    t,
    /** « : » à la typographie de la langue (« Accès : » en français, « Access: » en anglais). */
    deuxPoints: langue.deuxPoints,
    site: textes,
    presentation: lire(
      'presentation',
      z.object({
        titre: z.string(),
        paragraphes: z.array(z.string()).min(1),
        /** Une carte par soirée ; le premier mot est écrit en doré, le reste en dessous. */
        soirees: z.array(z.string()).min(1),
      }),
    ),
    /** Billetterie : un seul Full Pass, prix « à partir de » (src/content/prix.json), chambres vendues à part. */
    billetterie: {
      ...pass,
      aPartirDe: avecPrix(pass.aPartirDe, prix.fullPass, locale),
      chambre: { ...pass.chambre, aPartirDe: avecPrix(pass.chambre.aPartirDe, prix.chambreParNuit, locale) },
    },
    artistes: {
      bachata: { ...artistesTextes.bachata, artistes: artistesListe.bachata },
      kizomba: { ...artistesTextes.kizomba, artistes: artistesListe.kizomba },
    },
    programme: lire(
      'programme',
      z.object({
        titre: z.string(),
        sousTitre: z.string(),
        soirees: z
          .array(
            z.object({
              nom: z.string(),
              /** Jour et heure, ex. « Jeudi 27 mai · 22 h ». */
              jour: z.string(),
              dressCode: z.string(),
              /** Couleur du trait en haut de la carte : « mer » (turquoise), « or » ou « blanc ». */
              couleur: z.enum(['mer', 'or', 'blanc']).default('or'),
            }),
          )
          .min(1),
      }),
    ),
    lieu: { ...lieuTextes, hebergement: avecPrix(lieuTextes.hebergement, prix.chambreParNuit, locale) },
    videos: {
      ...lire('videos', z.object({ titre: z.string(), sousTitre: z.string() })),
      videos: videosListe,
    },
    contact: { ...lire('contact', z.object({ titre: z.string(), qrTitre: z.string() })), ...formulaire },
  };
}

export type Contenu = ReturnType<typeof chargerLangue>;

// Toutes les langues sont lues dès la compilation : une erreur dans n'importe laquelle arrête le build.
const parLangue = new Map<string, Contenu>(LANGUES.map((l) => [l.code, chargerLangue(l)]));

/** Tous les contenus d'une langue (langue par défaut si `lang` est absent ou inconnu). */
export function contenu(lang?: string): Contenu {
  return parLangue.get(lang ?? LANGUE_PAR_DEFAUT) ?? parLangue.get(LANGUE_PAR_DEFAUT)!;
}
