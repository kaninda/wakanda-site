# Wakanda Festival — site web

## Contexte
- Événement : **Wakanda Festival, 6th Edition**
- Dates : **19–22 février 2027**
- Lieu : **Van der Valk Hotel Paris CDG Airport ★★★★**
- Organisateur : **Danse Thérapie No Limit**
- Billetterie : Billetweb — lien pas encore connu → utiliser `TODO_BILLETWEB_URL` (une seule constante, jamais en dur dans les composants)
- URL provisoire : `https://wakanda-site.pages.dev` (domaine définitif décidé plus tard)

## Origine du code
Ce dépôt est une copie du site **Malta Dance Congress** (`kaninda/malta-site`).
Tout contenu propre à Malte (nom, dates, Paradise Bay, maltadancecongress.com, Linktree Malte, photos, artistes) est **à remplacer**, jamais à conserver.

## Stack
- Astro + GSAP (garder les patterns d'animation existants, ne pas changer de librairie)
- Déploiement : Cloudflare Pages, build `npm run build`, sortie `dist/`
- i18n : **anglais par défaut**, puis français et espagnol — même structure que Malte. Tout nouveau texte doit exister dans les 3 langues.

## Identité visuelle
- Palette violet et doré, inspirée de l'affiche : `docs/brief/affiche.jpg`
- Valeurs de départ (à affiner d'après l'affiche) :
  - violet nuit `#1A0A2E` (fond)
  - violet `#3D1A6E` (surfaces, cartes)
  - magenta néon `#D946EF` (logo, titres, survols)
  - violet éclair `#A78BFA` (lueurs, animations éclairs)
  - doré `#E5B84B` (CTA, étoiles, détails)
- Effet signature : éclairs lumineux (remplace les confettis de Malte). Ne jamais utiliser la silhouette Black Panther.
- Les couleurs vivent uniquement dans les design tokens (variables CSS) — aucune couleur en dur dans les composants.

## Règles de travail
- On travaille **une section à la fois**. Ne pas modifier les autres sections.
- Pas de nouvelle dépendance sans me demander.
- Avant de dire « terminé » : `npm run build` doit passer.
- Réponses courtes : ce qui a changé, fichiers touchés, ce qui reste à faire.
- En fin d'étape, mettre à jour la feuille de route ci-dessous.

## Feuille de route
- [x] 0. Audit des traces Malte + design tokens + config (nom, site URL, métadonnées)
- [x] 1. Header / navigation / sélecteur de langue
- [ ] 2. Hero (titre, dates, lieu, CTA billetterie)
- [ ] 3. Line-up artistes
- [ ] 4. Programme
- [ ] 5. Hôtel / lieu / accès (CDG)
- [ ] 6. Pass & tarifs (lien Billetweb)
- [ ] 7. FAQ
- [ ] 8. Footer (Danse Thérapie No Limit, réseaux)
- [ ] 9. SEO, favicon, images OG, nettoyage final, npm audit (4 vulnérabilités modérées), Repasser visibleSurGoogle à true

## Traces de Malte par étape
| Étape | Traces |
|---|---|
| 2. Hero | 27–31 mai 2027 (dont le compte à rebours), pays, logo (`logo-malta.png` → réexporter `../LOGOPNG.png` en grand, `logo-wakanda.png` ne fait que 160 px de haut), vidéos `hero*.mp4`, `hero-poster.jpg`, `hero-plage.jpg`, confettis, reflets sur l'eau, bandeau Pool/Beach/Boat Party, « 5 days in the Maltese sun » |
| 3. Line-up | 18 artistes et leurs affiches Malte, sections Bachata et Kizomba (Kani, DJ Ichigo et DJ Paraïso semblent aussi être sur l'affiche Wakanda : visuels à refaire) |
| 4. Programme | Pool, Beach et Boat Party |
| 5. Hôtel | Paradise Bay, Cirkewwa – Mellieha, `hotel-paradise-bay.jpg`, Google Maps, accès, pays `MT` dans `Base.astro` |
| 6. Pass | Prix Malte (107,39 € et 100 €/nuit), pré-party du jeudi, pass du vendredi au lundi |
| 8. Footer / contact | `linktr.ee/maltadancecongress` (aussi dans le hero), `qr-linktree.png`, « Malta » dans `contact.ts` |
| 9. SEO | `logo-malta.png` (encore dans `og.html`, à supprimer ensuite), favicon « M », 3 images OG, `og.html`, `package.json`, `package-lock.json`, `README.md` |
