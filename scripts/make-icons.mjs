#!/usr/bin/env node
/**
 * `npm run icons` : génère les icônes et l'image d'aperçu dans public/.
 *  - favicon.ico (32 px) et apple-touch-icon.png (180 px) à partir de public/favicon.svg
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

const svg = 'public/favicon.svg';

// apple-touch-icon : iOS ajoute lui-même les coins arrondis
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');

// favicon.ico : un fichier ICO peut contenir directement une image PNG
const png32 = await sharp(svg, { density: 300 }).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // réservé
header.writeUInt16LE(1, 2); // type : icône
header.writeUInt16LE(1, 4); // une image
header.writeUInt8(32, 6); // largeur
header.writeUInt8(32, 7); // hauteur
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // réservé
header.writeUInt16LE(1, 10); // plans
header.writeUInt16LE(32, 12); // bits par pixel
header.writeUInt32LE(png32.length, 14); // taille de l'image
header.writeUInt32LE(22, 18); // position de l'image
writeFileSync('public/favicon.ico', Buffer.concat([header, png32]));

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
