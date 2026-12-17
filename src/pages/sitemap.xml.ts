/**
 * Sitemap : la liste des pages à proposer à Google, une par langue (src/i18n/langues.mjs),
 * chacune avec ses versions dans les autres langues (balises hreflang).
 * Adresse tirée de `site` dans astro.config.mjs. Si une page est ajoutée, l'ajouter à PAGES.
 */
import type { APIRoute } from 'astro';
import { getAbsoluteLocaleUrl } from 'astro:i18n';
import { LANGUES, LANGUE_PAR_DEFAUT } from '../i18n/langues.mjs';

const PAGES = [''];

export const GET: APIRoute = () => {
  const urls = PAGES.flatMap((path) => {
    const alternates = [
      ...LANGUES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${getAbsoluteLocaleUrl(l.code, path)}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${getAbsoluteLocaleUrl(LANGUE_PAR_DEFAUT, path)}"/>`,
    ].join('\n');
    return LANGUES.map((l) => `  <url>\n    <loc>${getAbsoluteLocaleUrl(l.code, path)}</loc>\n${alternates}\n  </url>`);
  }).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
