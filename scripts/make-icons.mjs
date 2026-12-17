#!/usr/bin/env node
/**
 * `npm run favicons` : génère les icônes dans public/.
 *  - favicon.ico (16, 32, 48 px), favicon-32x32.png, apple-touch-icon.png (180 px), icon-192.png, icon-512.png
 *    à partir de public/favicon.svg (≤ 48 px) et scripts/icons/icon-grand.svg (≥ 180 px) (manifest : public/site.webmanifest)
 */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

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

console.log('Favicons générés dans public/.');
