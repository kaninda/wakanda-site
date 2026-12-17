/**
 * Lit les contenus du site et vérifie leur structure à la compilation, comme src/lib/site.ts :
 * un champ manquant arrête `npm run build` avec un message clair.
 *
 * Deux sortes de fichiers :
 *  - src/content/*.json : informations communes à toutes les langues (prix, photos, liens YouTube, clé du formulaire) ;
 *  - src/content/<langue>/*.json : les textes d'une langue (titres, paragraphes, boutons…),
 *    avec les mêmes fichiers dans chaque dossier de langue.
 *
 * Usage dans un composant : `const c = contenu(Astro.currentLocale);` puis `c.t.nav.label`, `c.artistes.profs.titre`…
 */
import { z } from 'astro/zod';
import prixCommun from '../content/prix.json';
import artistesCommun from '../content/artistes.json';
import videosCommun from '../content/videos.json';
import contactCommun from '../content/contact.json';
import interfaceRef from '../content/en/interface.json';
import type { ImageMetadata } from 'astro';
import { isTodo, site, stars } from './site';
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

/** Prix à recopier depuis la boutique Billetweb, frais de réservation inclus (voir README). */
const prixNombre = z.string().refine((v) => isTodo(v) || /^\d+([,.]\d{1,2})?$/.test(v.trim()), {
  message: 'doit être un nombre en euros, sans le symbole (ex. 107,39 ou 99) ou une valeur provisoire entre crochets',
});
const prix = parse(
  'prix.json',
  z.object({
    pass: z.object({ duo: prixNombre, homme: prixNombre, femme: prixNombre }),
    /** Prix du séjour entier (2 ou 3 nuits), petit-déjeuner inclus, hors taxe de séjour. */
    chambres: z.object({
      simple: z.object({ nuits2: prixNombre, nuits3: prixNombre }),
      double: z.object({ nuits2: prixNombre, nuits3: prixNombre }),
    }),
    /** Cartes boissons (valeur de la carte et prix payé, frais inclus), changement de nom sur un pass, parking de l'hôtel. */
    extras: z.object({
      boissons: z.array(z.object({ valeur: prixNombre, prix: prixNombre })),
      changementNom: prixNombre,
      parkingWeekend: prixNombre,
      parkingSortie: prixNombre,
    }),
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
/** Prix prêt à afficher. Un prix provisoire reste tel quel (« Infos à venir » à l'écran). */
const afficherPrix = (valeur: string, locale: string) => (isTodo(valeur) ? valeur : euros(valeur, locale));

/** Toutes les images d'un dossier de src/assets, indexées par nom de fichier (ex. « dj-shark.jpg »). */
function imagesIn(modules: Record<string, { default: ImageMetadata }>) {
  return Object.fromEntries(Object.entries(modules).map(([path, mod]) => [path.split('/').pop()!, mod.default]));
}

/** Un nom de fichier qui doit exister dans le dossier indiqué. */
const photoIn = (photos: Record<string, ImageMetadata>, folder: string) =>
  z.string().refine((v) => v in photos, {
    error: (issue) =>
      `photo « ${issue.input} » introuvable dans ${folder}/ (fichiers présents : ${Object.keys(photos).join(', ') || 'aucun'})`,
  });

/** Les deux sections du line-up, dans l'ordre de la page. */
export const GROUPES = ['profs', 'djs'] as const;
export type Groupe = (typeof GROUPES)[number];

const photosArtistes = imagesIn(import.meta.glob('../assets/artists/*.{png,jpg,jpeg,webp}', { eager: true }));

/** Nom de l'artiste + photo complète (jamais recadrée) dans src/assets/artists/. */
const listeArtistes = z
  .array(z.object({ nom: z.string(), photo: photoIn(photosArtistes, 'src/assets/artists') }))
  .min(1);

/** Line-up : src/content/artistes.json. L'ordre du fichier est celui du site. */
const artistesData = parse('artistes.json', z.object({ profs: listeArtistes, djs: listeArtistes }), artistesCommun);
const avecImages = (g: Groupe) => artistesData[g].map((a) => ({ ...a, image: photosArtistes[a.photo] }));
const artistesListe = { profs: avecImages('profs'), djs: avecImages('djs') };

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
      /** Dates affichées, ex. « 19 – 22 fév. 2027 ». */
      dates: z.string(),
      pays: z.string(),
      seo: z.object({
        titre: z.string().max(70, 'titre trop long pour Google (70 caractères max)'),
        description: z.string().max(200),
      }),
    }),
  );

  const sejour = z.object({ duree: z.string(), detail: z.string() });
  const chambreTextes = z.object({ nom: z.string(), nuits2: sejour, nuits3: sejour });
  const pass = lire(
    'pass',
    z.object({
      titre: z.string(),
      sousTitre: z.string(),
      /** Validité des pass, affichée sur chaque carte. */
      periode: z.string(),
      pass: z.object({
        /** Pass mis en avant. */
        duo: z.object({ nom: z.string(), detail: z.string(), badge: z.string() }),
        homme: z.object({ nom: z.string() }),
        femme: z.object({ nom: z.string() }),
      }),
      chambres: z.object({
        /** {hotel} = nom de l'hôtel de src/content/site.json. */
        titre: z.string().includes('{hotel}'),
        /** Petit-déjeuner et taxe de séjour. */
        inclus: z.string(),
        simple: chambreTextes,
        double: chambreTextes,
      }),
      /** Frais de réservation inclus, chambre et parking à réserver avec le pass. */
      frais: z.string(),
      extras: z.object({
        titre: z.string(),
        boisson: z.string().includes('{valeur}').includes('{prix}'),
        changementNom: z.string().includes('{prix}'),
        parkingWeekend: z.string().includes('{prix}'),
        parkingSortie: z.string().includes('{prix}'),
      }),
    }),
  );
  const faq = lire(
    'faq',
    z.object({
      titre: z.string(),
      /** Questions regroupées par thème, dans l'ordre de la page. */
      themes: z
        .array(
          z.object({
            titre: z.string(),
            questions: z
              .array(
                z.object({
                  question: z.string(),
                  /** {hotel} = nom et étoiles de l'hôtel (site.json) ; {changementNom} = prix de prix.json. */
                  reponse: z.string(),
                  /** Lien facultatif vers une section de la page, après la réponse. */
                  lien: z.object({ href: z.string().startsWith('#'), texte: z.string() }).optional(),
                }),
              )
              .min(1),
          }),
        )
        .min(1),
    }),
  );
  const blocAcces = z.object({ titre: z.string(), infos: z.array(z.string()).min(1) });
  const sectionArtistes = z.object({ titre: z.string(), sousTitre: z.string() });
  const artistesTextes = lire('artistes', z.object({ profs: sectionArtistes, djs: sectionArtistes }));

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
        /** Une carte par temps fort du festival (cours, soirées, dress code). */
        cartes: z.array(z.object({ titre: z.string(), texte: z.string() })).min(1),
      }),
    ),
    /** Pass, chambres et extras : textes de pass.json, prix de src/content/prix.json. */
    billetterie: {
      ...pass,
      pass: {
        duo: { ...pass.pass.duo, prix: afficherPrix(prix.pass.duo, locale) },
        homme: { ...pass.pass.homme, prix: afficherPrix(prix.pass.homme, locale) },
        femme: { ...pass.pass.femme, prix: afficherPrix(prix.pass.femme, locale) },
      },
      chambres: {
        titre: pass.chambres.titre,
        inclus: pass.chambres.inclus,
        liste: (['simple', 'double'] as const).map((type) => ({
          nom: pass.chambres[type].nom,
          sejours: (['nuits2', 'nuits3'] as const).map((n) => ({
            ...pass.chambres[type][n],
            prix: afficherPrix(prix.chambres[type][n], locale),
          })),
        })),
      },
      extras: {
        titre: pass.extras.titre,
        liste: [
          ...prix.extras.boissons.map((b) =>
            pass.extras.boisson
              .replace('{valeur}', afficherPrix(b.valeur, locale))
              .replace('{prix}', afficherPrix(b.prix, locale)),
          ),
          ...(['changementNom', 'parkingWeekend', 'parkingSortie'] as const).map((e) =>
            pass.extras[e].replace('{prix}', afficherPrix(prix.extras[e], locale)),
          ),
        ],
      },
    },
    artistes: {
      profs: { ...artistesTextes.profs, artistes: artistesListe.profs },
      djs: { ...artistesTextes.djs, artistes: artistesListe.djs },
    },
    programme: lire(
      'programme',
      z.object({
        titre: z.string(),
        sousTitre: z.string(),
        /** Un groupe par jour ; un jour sans rien d'annoncé (ex. lundi) n'y figure pas. */
        jours: z
          .array(
            z.object({
              /** Ex. « Vendredi 19 ». */
              jour: z.string(),
              moments: z
                .array(
                  z.object({
                    /** Heure ou moment, ex. « 15 h » ou « Nuit ». */
                    heure: z.string(),
                    /** Les noms des thèmes restent en anglais dans toutes les langues. */
                    nom: z.string(),
                    /** Absent : moment sans thème (ex. ouverture du festival). */
                    dressCode: z.string().optional(),
                    note: z.string().optional(),
                    /** Couleur du trait en haut de la carte : « or » (après-midi) ou « violet » (nuit). */
                    couleur: z.enum(['or', 'violet']).default('or'),
                  }),
                )
                .min(1),
            }),
          )
          .min(1),
        /** Mention sous les cartes, en attendant les horaires complets. */
        bientot: z.string(),
      }),
    ),
    lieu: lire(
      'lieu',
      z.object({
        titre: z.string(),
        /** Description de la photo src/assets/img/hotel-van-der-valk.jpg pour les lecteurs d'écran. */
        photoAlt: z.string(),
        accroche: z.string(),
        /** Un bloc avec icône par moyen de transport, une ligne par info. */
        acces: z.object({ avion: blocAcces, train: blocAcces, voiture: blocAcces }),
      }),
    ),
    /** FAQ : le nom de l'hôtel et les prix viennent des fichiers communs. */
    faq: {
      titre: faq.titre,
      themes: faq.themes.map((theme) => ({
        ...theme,
        questions: theme.questions.map((q) => ({
          ...q,
          reponse: q.reponse
            .replace('{hotel}', `${site.lieu.nom} ${stars}`)
            .replace('{changementNom}', afficherPrix(prix.extras.changementNom, locale)),
        })),
      })),
    },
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
