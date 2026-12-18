# Wakanda Festival — site web

## Contexte
- Événement : **Wakanda Festival, 6th Edition**
- Dates : **19–22 février 2027**
- Lieu : **Van der Valk Hotel Paris CDG Airport ★★★★**
- Organisateur : **Danse Thérapie No Limit**
- Danse : Kizomba uniquement. Jamais de Bachata (héritage Malte à supprimer).
- Billetterie : https://www.billetweb.fr/wakanda-festival-2027-6th-edition-all-in-one → constante `TODO_BILLETWEB_URL` de `src/lib/site.ts` (jamais en dur dans les composants)
- Domaine : `https://thewakandafestival.com` (adresse technique : `https://wakanda-site.pages.dev`)

## Origine du code
Ce dépôt est une copie du site **Malta Dance Congress** (`kaninda/malta-site`).
Tout contenu propre à Malte (nom, dates, Paradise Bay, maltadancecongress.com, Linktree Malte, photos, artistes) est **à remplacer**, jamais à conserver.

## Stack
- Astro + GSAP (garder les patterns d'animation existants, ne pas changer de librairie)
- Déploiement : Cloudflare Pages, build `npm run build`, sortie `dist/`
- Langues : 10 (en par défaut, fr, es, de, it, pl, pt, ro, ru, uk). Tout nouveau texte doit exister dans les 10 langues.

## Identité visuelle
- Palette violet et doré, inspirée de l'affiche : `docs/brief/affiche.jpg`
- Valeurs de départ (à affiner d'après l'affiche) :
  - violet nuit `#1A0A2E` (fond)
  - violet `#3D1A6E` (surfaces, cartes)
  - magenta néon `#D946EF` (logo, titres, survols)
  - violet éclair `#A78BFA` (lueurs, animations éclairs)
  - doré `#E5B84B` (CTA, étoiles, détails)
- Effet signature : éclairs lumineux (remplace les confettis de Malte). Black Panther autorisé uniquement via le flyer et la vidéo officiels du hero.
- Les couleurs vivent uniquement dans les design tokens (variables CSS) — aucune couleur en dur dans les composants.

## Règles de travail
- On travaille **une section à la fois**. Ne pas modifier les autres sections.
- Pas de nouvelle dépendance sans me demander.
- Avant de dire « terminé » : `npm run build` doit passer.
- Réponses courtes : ce qui a changé, fichiers touchés, ce qui reste à faire.
- Ton : tutoiement dans toutes les langues (tu, tú, du, tu, ty, tu, tu, ты, ти).
- En fin d'étape, mettre à jour la feuille de route ci-dessous.

## Feuille de route
- [x] 0. Audit des traces Malte + design tokens + config (nom, site URL, métadonnées)
- [x] 1. Header / navigation / sélecteur de langue
- [x] 2. Hero (titre, dates, lieu, CTA billetterie)
- [x] 2b. Présentation
- [ ] 2c. Vidéos Wakanda (à fournir)
- [x] 3. Line-up artistes
- [x] 4. Programme
- [x] 5. Hôtel / lieu / accès (CDG)
- [x] 6. Pass & tarifs (lien Billetweb) ; T-shirt Wakanda officiel : option payante, non incluse dans le pass, disponible au stand du festival
- [x] 7. FAQ
- [x] 8. Footer (Danse Thérapie No Limit, réseaux)
- [x] Domaine définitif `thewakandafestival.com` : site mis à jour ; Web3Forms et Cloudflare faits
- [x] 9. SEO, favicon (`npm run favicons`), images OG (`public/og-image.jpg`, commune aux 10 langues), nettoyage final, visibleSurGoogle à true
- [ ] npm audit : 4 vulnérabilités modérées non corrigées (svgo/css-what via Astro, correctif = rétrogradation majeure d'Astro ; sans risque pour le site statique), à revoir à la prochaine mise à jour d'Astro
- [ ] Horaires des soirées et des cours (à fournir)

## Traces de Malte par étape
| Étape | Traces |
|---|---|
| 9. SEO | aucune (restent seulement les liens vers `docs/archive-malta/`) |
