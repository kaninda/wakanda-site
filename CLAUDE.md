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
- [ ] 0. Audit des traces Malte + design tokens + config (nom, site URL, métadonnées)
- [ ] 1. Header / navigation / sélecteur de langue
- [ ] 2. Hero (titre, dates, lieu, CTA billetterie)
- [ ] 3. Line-up artistes
- [ ] 4. Programme
- [ ] 5. Hôtel / lieu / accès (CDG)
- [ ] 6. Pass & tarifs (lien Billetweb)
- [ ] 7. FAQ
- [ ] 8. Footer (Danse Thérapie No Limit, réseaux)
- [ ] 9. SEO, favicon, images OG, nettoyage final, npm audit (4 vulnérabilités modérées)
