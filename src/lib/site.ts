/**
 * Lit src/content/site.json (informations communes à toutes les langues : dates, liens…)
 * et vérifie sa structure à la compilation. Les textes traduits sont dans src/content/<langue>/site.json.
 * Si un champ manque ou a le mauvais type, `npm run build` s'arrête avec un message clair.
 */
import { z } from 'astro/zod';
import raw from '../content/site.json';

/** Une valeur provisoire s'écrit en majuscules entre crochets (voir README). */
export const isTodo = (value: string) => /^\[.*\]$/.test(value.trim());

/**
 * Valeur provisoire au milieu d'un texte : au moins 3 caractères entre crochets, sans minuscule
 * (même règle que scripts/todo.mjs).
 */
const PROVISOIRE = /(\[(?=[^\]\n]*\p{Lu})[^\]\na-z]{3,}\])/u;

/** Découpe un texte pour que src/components/Texte.astro remplace ses valeurs provisoires par « Infos à venir ». */
export const morceaux = (texte: string) =>
  isTodo(texte)
    ? [{ texte, provisoire: true }]
    : texte
        .split(PROVISOIRE)
        .map((t, i) => ({ texte: t, provisoire: i % 2 === 1 }))
        .filter((m) => m.texte !== '');

/** Une URL https, ou une valeur provisoire. */
const urlOrTodo = z
  .string()
  .refine((v) => isTodo(v) || /^https:\/\//.test(v), {
    message: 'doit commencer par https:// ou être une valeur provisoire entre crochets',
  });

const schema = z.object({
  nom: z.string(),
  edition: z.string(),
  organisateur: z.string(),
  styles: z.array(z.string()).min(1),
  dates: z.object({
    debut: z.iso.datetime({ offset: true }),
    fin: z.iso.datetime({ offset: true }),
  }),
  lieu: z.object({
    nom: z.string(),
    etoiles: z.number().int().min(1).max(5),
    /** Ville affichée dans le hero ; l'adresse postale exacte est dans `adresse`. */
    ville: z.string(),
    adresse: z.object({ rue: z.string(), codePostal: z.string(), commune: z.string() }),
  }),
  seo: z.object({
    /** false = balise « noindex » : Google n'affiche pas le site. Passer à true le jour du lancement. */
    visibleSurGoogle: z.boolean(),
  }),
  liens: z.object({
    /** Lien « Voir sur Google Maps » de la section Lieu (s'ouvre dans un nouvel onglet). */
    googleMaps: urlOrTodo,
  }),
});

/**
 * Lien de la billetterie Billetweb : la seule adresse à changer, utilisée par tous les boutons de réservation.
 */
export const TODO_BILLETWEB_URL = urlOrTodo.parse('https://www.billetweb.fr/wakanda-festival-2027-6th-edition-all-in-one');

/** Page Linktree du festival (tous nos liens) : hero, contact et pied de page. Le QR code src/assets/img/qr-linktree.png y mène aussi. */
export const LINKTREE_URL = 'https://linktr.ee/wakandafestival';

/** Réseaux sociaux du festival (pied de page). */
export const INSTAGRAM_URL = 'https://www.instagram.com/thewakandafestival/';
export const FACEBOOK_URL = 'https://www.facebook.com/TeamWakandaPAge';

/** E-mail du festival : toujours l'afficher avec src/components/Email.astro, qui le protège des robots à spam. */
export const EMAIL = z.email().parse('wakandafestival.organisers@gmail.com');

const parsed = schema.safeParse(raw);
if (!parsed.success) {
  throw new Error(`src/content/site.json invalide :\n${z.prettifyError(parsed.error)}`);
}

export const site = parsed.data;

if (!site.seo.visibleSurGoogle) {
  console.warn('⚠ Site masqué des moteurs de recherche (noindex) : "visibleSurGoogle": false dans src/content/site.json');
}

/** Étoiles de l'hôtel, ex. « ★★★★ ». */
export const stars = '★'.repeat(site.lieu.etoiles);

/**
 * Prépare un lien : si la valeur est provisoire, renvoie une URL de secours
 * et `todo: true` pour que le composant affiche « Infos à venir » à la place.
 */
export function link(value: string, fallback = '#') {
  return isTodo(value) ? { href: fallback, todo: true } : { href: value, todo: false };
}
