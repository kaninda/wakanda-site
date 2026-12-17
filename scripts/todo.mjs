#!/usr/bin/env node
/**
 * `npm run todo` : liste tout ce qui reste à compléter, langue par langue.
 *
 *  1. Valeurs provisoires : une valeur à compléter s'écrit entre crochets, en MAJUSCULES,
 *     par exemple [PRIX], [LIEN À FOURNIR], [JOUR À CONFIRMER].
 *     Elles sont regroupées : informations communes, puis chaque langue de src/i18n/langues.mjs.
 *  2. Traductions incomplètes : chaque dossier src/content/<langue>/ doit avoir les mêmes fichiers
 *     et les mêmes textes que celui de la langue par défaut (dossier, fichier ou texte manquant,
 *     liste de longueur différente), et son image d'aperçu public/og-image-<langue>.jpg.
 *  3. Site encore masqué de Google ("visibleSurGoogle": false).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { LANGUES, LANGUE_PAR_DEFAUT } from '../src/i18n/langues.mjs';

const ROOTS = ['src', 'astro.config.mjs'];
const EXT = /\.(astro|json|md|mdx|ts|mjs|css)$/;
// Entre crochets, au moins 3 caractères, sans aucune minuscule non accentuée
const PLACEHOLDER = /\[(?=[^\]\n]*[A-ZÀ-Ý])[^\]\na-z]{3,}\]/g;
const CONTENT = 'src/content';

function* walk(path) {
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path)) yield* walk(join(path, name));
  } else if (EXT.test(path)) {
    yield path;
  }
}

/** Langue d'un fichier (dossier src/content/<code>/), ou null pour les fichiers communs. */
const langueDe = (file) => relative(CONTENT, file).match(/^([a-z]{2,3}(?:-[A-Za-z]+)?)[\\/]/)?.[1] ?? null;

// ------------------------------------------------------------------ 1. Valeurs provisoires
const groupes = new Map([[null, []], ...LANGUES.map((l) => [l.code, []])]);
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const lang = langueDe(file);
    if (!groupes.has(lang)) groupes.set(lang, []); // dossier d'une langue absente de langues.mjs
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      for (const m of line.matchAll(PLACEHOLDER)) groupes.get(lang).push(`${relative('.', file)}:${i + 1}  ${m[0]}`);
    });
  }
}

// ------------------------------------------------------------------ 2. Traductions incomplètes
/** Compare deux contenus JSON : renvoie la liste des textes manquants ou de forme différente. */
function comparer(ref, val, chemin = '') {
  if (Array.isArray(ref)) {
    if (!Array.isArray(val)) return [`« ${chemin} » manquant (liste attendue)`];
    const ecarts = ref.length !== val.length ? [`« ${chemin} » : ${val.length} élément(s) au lieu de ${ref.length}`] : [];
    return [...ecarts, ...ref.slice(0, val.length).flatMap((r, i) => comparer(r, val[i], `${chemin}[${i}]`))];
  }
  if (ref && typeof ref === 'object') {
    if (!val || typeof val !== 'object') return [`« ${chemin} » manquant`];
    return Object.keys(ref).flatMap((k) => comparer(ref[k], val[k], chemin ? `${chemin}.${k}` : k));
  }
  if (val === undefined) return [`texte « ${chemin} » manquant`];
  if (typeof val !== typeof ref) return [`« ${chemin} » : type différent de la version ${LANGUE_PAR_DEFAUT}`];
  if (typeof val === 'string' && val.trim() === '') return [`texte « ${chemin} » vide`];
  return [];
}

/** Compte à rebours : certaines langues (polonais, russe…) ont une forme de pluriel « few » en plus de « one » et « other ». */
function plurielsManquants(code, val) {
  const regles = new Intl.PluralRules(code);
  const utiliseFew = Array.from({ length: 60 }, (_, n) => regles.select(n)).includes('few');
  if (!utiliseFew) return [];
  return (val.hero?.countdown?.units ?? []).flatMap((u, i) => (u.few ? [] : [`texte « hero.countdown.units[${i}].few » manquant (pluriel de 2 à 4)`]));
}

const refDir = join(CONTENT, LANGUE_PAR_DEFAUT);
const refFiles = readdirSync(refDir).filter((f) => f.endsWith('.json'));
const manques = new Map(LANGUES.map((l) => [l.code, []]));

for (const { code } of LANGUES) {
  const dir = join(CONTENT, code);
  const liste = manques.get(code);
  if (!existsSync(`public/og-image-${code}.jpg`)) liste.push(`public/og-image-${code}.jpg manquante → npm run icons`);
  if (code === LANGUE_PAR_DEFAUT) continue;
  if (!existsSync(dir)) {
    liste.push(`dossier ${dir}/ manquant → copier ${refDir}/ et traduire`);
    continue;
  }
  for (const f of refFiles) {
    const file = join(dir, f);
    if (!existsSync(file)) {
      liste.push(`${file} manquant → copier ${join(refDir, f)} et traduire`);
      continue;
    }
    try {
      const val = JSON.parse(readFileSync(file, 'utf8'));
      const ecarts = comparer(JSON.parse(readFileSync(join(refDir, f), 'utf8')), val);
      if (f === 'interface.json') ecarts.push(...plurielsManquants(code, val));
      liste.push(...ecarts.map((e) => `${file} : ${e}`));
    } catch (e) {
      liste.push(`${file} : fichier mal écrit (${e.message})`);
    }
  }
}

// ------------------------------------------------------------------ Affichage
let total = 0;
const section = (titre, lignes) => {
  console.log(`\n── ${titre} (${lignes.length})`);
  for (const l of lignes) console.log(`  ${l}`);
  if (!lignes.length) console.log('  rien à compléter ✓');
  total += lignes.length;
};

section('Commun à toutes les langues', groupes.get(null));
for (const { code, nom } of LANGUES) {
  section(`${nom} (${code}${code === LANGUE_PAR_DEFAUT ? ', langue par défaut' : ''}, /${code === LANGUE_PAR_DEFAUT ? '' : `${code}/`})`, [
    ...manques.get(code),
    ...groupes.get(code),
  ]);
}
for (const [lang, lignes] of groupes) {
  if (lang && !manques.has(lang)) {
    section(`Dossier src/content/${lang}/ : langue absente de src/i18n/langues.mjs (non publiée)`, lignes);
  }
}

// Site encore masqué de Google ? (à lever le jour du lancement)
const site = JSON.parse(readFileSync(join(CONTENT, 'site.json'), 'utf8'));
if (site.seo?.visibleSurGoogle === false) {
  total++;
  console.log('\nsrc/content/site.json  "visibleSurGoogle": false  → passer à true le jour du lancement');
}

console.log(total ? `\n${total} point(s) à compléter.` : '\nRien à compléter. 🎉');
