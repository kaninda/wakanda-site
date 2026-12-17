/**
 * robots.txt, généré à la compilation pour indiquer l'adresse du sitemap (domaine : `site` dans astro.config.mjs).
 * Laisser « Allow » même avant le lancement : pour respecter la consigne « noindex »
 * ("visibleSurGoogle" dans src/content/site.json), Google doit pouvoir lire la page.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
