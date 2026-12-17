// @ts-check
import { defineConfig } from 'astro/config';
import { LANGUES, LANGUE_PAR_DEFAUT } from './src/i18n/langues.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // URL publique du site : adresse canonique, aperçu des liens (Open Graph), sitemap et robots.txt.
  // Adresse provisoire : une seule ligne à changer quand le domaine définitif sera choisi.
  site: 'https://wakanda-site.pages.dev',
  // Site 100 % statique : `npm run build` produit un dossier dist/ à déposer tel quel.
  output: 'static',
  // Styles (≈ 7 Ko) intégrés dans la page : pas de fichier CSS à attendre avant le premier affichage.
  build: { inlineStylesheets: 'always' },
  // Site multilingue : langue par défaut à la racine (/), les autres sous /fr/, /es/…
  // Liste des langues : src/i18n/langues.mjs.
  i18n: {
    locales: LANGUES.map((l) => l.code),
    defaultLocale: LANGUE_PAR_DEFAUT,
    routing: { prefixDefaultLocale: false },
  },
});
