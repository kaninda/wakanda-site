/**
 * Langues du site : la liste unique, lue par astro.config.mjs, les pages, le sélecteur de langue,
 * le sitemap et `npm run icons`.
 *
 * La première langue est la langue par défaut : elle est servie à la racine (/),
 * les autres sous /<code>/ (ex. /fr/).
 *
 * Langue écrite en cyrillique : ajouter alphabet: 'cyrillic' (polices préchargées, voir src/layouts/Base.astro).
 *
 * Ajouter une langue (ex. néerlandais) :
 *  1. ajouter une ligne ci-dessous, ex. { code: 'nl', court: 'NL', nom: 'Nederlands', ogLocale: 'nl_NL', deuxPoints: ':' } ;
 *  2. copier le dossier src/content/en/ en src/content/nl/ et traduire les textes ;
 *  3. `npm run icons` pour créer l'image d'aperçu public/og-image-nl.jpg.
 */
/** @type {{ code: string; court: string; nom: string; ogLocale: string; deuxPoints: string; alphabet?: 'cyrillic' }[]} */
export const LANGUES = [
  {
    code: 'en', // code de la langue, utilisé dans l'adresse (/en/) et pour les moteurs de recherche
    court: 'EN', // affiché à côté du globe quand cette langue est choisie
    nom: 'English', // nom de la langue, dans sa propre langue (affiché dans le menu des langues)
    ogLocale: 'en_GB', // langue et pays : aperçu des liens (Facebook, WhatsApp…), format des prix
    deuxPoints: ':', // ponctuation « : » (en français, précédée d'une espace insécable)
  },
  {
    code: 'fr',
    court: 'FR',
    nom: 'Français',
    ogLocale: 'fr_FR',
    deuxPoints: ' :',
  },
  {
    code: 'es',
    court: 'ES',
    nom: 'Español',
    ogLocale: 'es_ES',
    deuxPoints: ':',
  },
  {
    code: 'de',
    court: 'DE',
    nom: 'Deutsch',
    ogLocale: 'de_DE',
    deuxPoints: ':',
  },
  {
    code: 'it',
    court: 'IT',
    nom: 'Italiano',
    ogLocale: 'it_IT',
    deuxPoints: ':',
  },
  {
    code: 'pl',
    court: 'PL',
    nom: 'Polski',
    ogLocale: 'pl_PL',
    deuxPoints: ':',
  },
  {
    code: 'pt',
    court: 'PT',
    nom: 'Português',
    ogLocale: 'pt_PT',
    deuxPoints: ':',
  },
  {
    code: 'ro',
    court: 'RO',
    nom: 'Română',
    ogLocale: 'ro_RO',
    deuxPoints: ':',
  },
  {
    code: 'ru',
    court: 'RU',
    nom: 'Русский',
    ogLocale: 'ru_RU',
    deuxPoints: ':',
    alphabet: 'cyrillic',
  },
  {
    code: 'uk',
    court: 'UK',
    nom: 'Українська',
    ogLocale: 'uk_UA',
    deuxPoints: ':',
    alphabet: 'cyrillic',
  },
];

export const LANGUE_PAR_DEFAUT = LANGUES[0].code;
