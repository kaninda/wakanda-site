#!/usr/bin/env node
/**
 * `npm run icons` : génère les icônes et l'image d'aperçu dans public/ (`npm run favicons` : icônes seulement).
 *  - favicon.ico (16, 32, 48 px), favicon-32x32.png, apple-touch-icon.png (180 px), icon-192.png, icon-512.png
 *    à partir de public/favicon.svg (≤ 48 px) et scripts/icons/icon-grand.svg (≥ 180 px) (manifest : public/site.webmanifest)
 *  - og-image-<langue>.jpg (1200×630), une par langue de src/i18n/langues.mjs, à partir de scripts/og/og.html
 *    (dates et pays lus dans src/content/<langue>/site.json), via Google Chrome sans interface
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { LANGUES } from '../src/i18n/langues.mjs';

const svg = 'public/favicon.svg'; // petites tailles (16, 32, 48) : « W » plein cadre
const svgGrand = 'scripts/icons/icon-grand.svg'; // grandes tailles (180, 192, 512) : avec cadre doré
const png = (taille) => sharp(taille <= 48 ? svg : svgGrand, { density: 600 }).resize(taille, taille).png();

// PNG : 32 (onglets), 180 (iPhone, qui arrondit lui-même les coins), 192 et 512 (Android, manifest)
await png(32).toFile('public/favicon-32x32.png');
await png(180).toFile('public/apple-touch-icon.png');
await png(192).toFile('public/icon-192.png');
await png(512).toFile('public/icon-512.png');

// favicon.ico : 16, 32 et 48 px ; un fichier ICO peut contenir directement des images PNG
const tailles = [16, 32, 48];
const images = await Promise.all(tailles.map((t) => png(t).toBuffer()));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // réservé
header.writeUInt16LE(1, 2); // type : icône
header.writeUInt16LE(tailles.length, 4); // nombre d'images
let position = 6 + 16 * tailles.length;
const entrees = tailles.map((t, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(t, 0); // largeur
  e.writeUInt8(t, 1); // hauteur
  e.writeUInt16LE(1, 4); // plans
  e.writeUInt16LE(32, 6); // bits par pixel
  e.writeUInt32LE(images[i].length, 8); // taille de l'image
  e.writeUInt32LE(position, 12); // position de l'image
  position += images[i].length;
  return e;
});
writeFileSync('public/favicon.ico', Buffer.concat([header, ...entrees, ...images]));

if (process.argv.includes('--favicons')) {
  console.log('Favicons générés dans public/.');
  process.exit(0);
}

// og-image.jpg : capture de scripts/og/og.html
const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));

if (!chrome) {
  console.warn('Chrome introuvable : images d’aperçu non régénérées (définir CHROME_PATH).');
} else {
  const dir = mkdtempSync(join(tmpdir(), 'og-'));
  for (const { code } of LANGUES) {
    const textes = JSON.parse(readFileSync(`src/content/${code}/site.json`, 'utf8'));
    const page = pathToFileURL(resolve('scripts/og/og.html'));
    page.searchParams.set('dates', `${textes.dates} · ${textes.pays}`);
    const shot = join(dir, `og-${code}.png`);
    execFileSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--window-size=1200,630',
      '--virtual-time-budget=3000',
      `--screenshot=${shot}`,
      page.href,
    ], { stdio: 'ignore' });
    await sharp(shot).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/og-image-${code}.jpg`);
  }
  rmSync(dir, { recursive: true, force: true });
}

console.log('Icônes et image d’aperçu générées dans public/.');
