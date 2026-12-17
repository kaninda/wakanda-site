# Malta Dance Congress 2027 — site web

Site vitrine one-page du festival Kizomba & Bachata (27 – 31 mai 2027, Paradise Bay Resort, Malte).
Cahier des charges : [BRIEF.md](docs/archive-malta/BRIEF.md) · Maquette validée : [maquette.html](docs/archive-malta/reference/maquette.html)

## Prérequis

- **Node.js 24** (voir `.nvmrc`; minimum 22.23.4)
- npm (fourni avec Node)

## Commandes

| Commande | Effet |
|---|---|
| `npm install` | Installe les dépendances (une fois, ou après un `git pull` qui modifie `package.json`) |
| `npm run dev` | Lance le site en local sur **http://localhost:4321**, avec rechargement automatique |
| `npm run build` | Produit la version finale optimisée dans `dist/` |
| `npm run preview` | Sert le contenu de `dist/` pour le vérifier avant mise en ligne |
| `npm run todo` | Liste ce qui reste à compléter, langue par langue : valeurs provisoires et traductions manquantes |
| `npm run check` | Vérifie qu'il n'y a pas d'erreur dans le code |
| `npm run icons` | Régénère favicon, icône iPhone et images d'aperçu, une par langue (`public/og-image-en.jpg`, `og-image-fr.jpg`… ; modèle : `scripts/og/og.html`) |

> Si `npm run dev` rend la main tout de suite (lancement hors terminal interactif), le serveur tourne en arrière-plan : `npx astro dev stop` pour l'arrêter.

## Modifier un contenu en 3 étapes

1. **Ouvrir le bon fichier** dans `src/content/` (voir « Où se trouve quoi » ci-dessous) et remplacer le texte entre guillemets.
   Garder les guillemets `"…"` et les virgules en fin de ligne.
   Un texte se modifie **dans chaque langue** : `src/content/en/…` (anglais), `src/content/fr/…` (français), etc. (10 dossiers, voir « Langues »).
2. **Vérifier en local** : `npm run dev`, puis ouvrir http://localhost:4321 (anglais) et http://localhost:4321/fr/ (français).
   Si le fichier est mal écrit, le message d'erreur dit lequel et à quelle ligne.
3. **Publier** :
   ```
   git add -A
   git commit -m "Prix palier 2"
   git push
   ```
   Cloudflare reconstruit le site tout seul : il est en ligne 1 à 2 minutes plus tard.
   Si la construction échoue, l'ancien site reste en ligne (rien n'est cassé) et Cloudflare envoie un email.

## Où se trouve quoi

```
src/content/          ← informations communes à toutes les langues (fichiers JSON)
  site.json           ← nom, dates exactes, hôtel, liens (billetterie Billetweb, réseaux, email, Google Maps), « visibleSurGoogle »
  prix.json           ← prix « à partir de » : Full Pass et chambre par nuit (à mettre à jour à chaque palier Billetweb)
  artistes.json       ← artistes Bachata et Kizomba (professeurs et DJs) : noms et affiches
  videos.json         ← vidéos : liens YouTube et titres
  contact.json        ← service et clé du formulaire
src/content/en/       ← tous les textes en anglais (langue par défaut, site à la racine /)
src/content/fr/       ← tous les textes en français (site sous /fr/)
src/content/es/       ← tous les textes en espagnol (site sous /es/)
src/content/de/, it/, pl/, pt/, ro/, ru/, uk/
                      ← allemand, italien, polonais, portugais (Portugal), roumain, russe, ukrainien
  site.json           ← dates affichées, pays, mots du bandeau doré, titre et description pour Google
  interface.json      ← menu, boutons, compte à rebours, messages du formulaire…
  presentation.json, pass.json, artistes.json, programme.json, lieu.json, videos.json, contact.json
                      ← titres et textes de chaque section
src/i18n/langues.mjs  ← liste des langues du site (voir « Langues » ci-dessous)
src/assets/           ← images (optimisées automatiquement en WebP/AVIF à la compilation)
public/video/    ← vidéos du hero (servies telles quelles)
src/components/  ← une section du site = un fichier
src/styles/      ← couleurs (tokens.css), styles globaux, animations
sources/         ← fichiers originaux lourds, NON versionnés (voir .gitignore)
```

## Langues

Le site existe en **10 langues**. L'anglais, langue par défaut, est à la racine ; les autres ont leur propre adresse :

| Langue | Dossier | Adresse |
|---|---|---|
| Anglais | `src/content/en/` | https://maltadancecongress.com/ |
| Français | `src/content/fr/` | https://maltadancecongress.com/fr/ |
| Espagnol | `src/content/es/` | https://maltadancecongress.com/es/ |
| Allemand | `src/content/de/` | https://maltadancecongress.com/de/ |
| Italien | `src/content/it/` | https://maltadancecongress.com/it/ |
| Polonais | `src/content/pl/` | https://maltadancecongress.com/pl/ |
| Portugais (Portugal) | `src/content/pt/` | https://maltadancecongress.com/pt/ |
| Roumain | `src/content/ro/` | https://maltadancecongress.com/ro/ |
| Russe | `src/content/ru/` | https://maltadancecongress.com/ru/ |
| Ukrainien | `src/content/uk/` | https://maltadancecongress.com/uk/ |

Le sélecteur de langue (icône globe + langue actuelle, ex. « 🌐 EN ») est dans le menu et dans le menu burger sur mobile :
il ouvre la liste des langues écrites en entier (English, Français, Español, Deutsch…).

- Chaque dossier de langue contient **les mêmes fichiers**, avec les mêmes clés : seuls les textes changent.
  S'il manque un fichier ou un texte dans une langue, `npm run build` s'arrête et indique lequel.
- Ce qui ne dépend pas de la langue (prix, photos, liens, dates exactes) n'est écrit qu'une fois, dans `src/content/*.json`.
- Chaque langue a sa propre adresse, son titre et sa description pour Google, son image d'aperçu (`public/og-image-<langue>.jpg`)
  et des balises `hreflang` qui indiquent à Google les versions dans les autres langues (aussi dans `sitemap.xml`).

- **Compte à rebours** (`interface.json`, `"units"`) : `"one"` = singulier, `"other"` = pluriel. Le polonais, le roumain, le russe et l'ukrainien
  ont une forme de plus, `"few"` (ex. en russe : 1 день, 2 дня, 5 дней).
- **Polices** (`src/styles/fonts.css`) : les lettres polonaises et roumaines (ł, ș…) et le cyrillique sont dans des fichiers séparés,
  téléchargés seulement par les pages qui les affichent.

**Modifier un texte** : penser à le changer dans les 10 dossiers.
`npm run todo` liste, langue par langue, les valeurs provisoires restantes et les traductions incomplètes
(fichier ou texte manquant, liste plus courte que dans la version anglaise, image d'aperçu absente).

**Ajouter une langue** (ex. néerlandais) :
1. dans `src/i18n/langues.mjs`, ajouter une ligne `{ code: 'nl', court: 'NL', nom: 'Nederlands', ogLocale: 'nl_NL', deuxPoints: ':' }`
   (la **première** ligne de la liste est la langue servie à la racine du site) ;
2. copier le dossier `src/content/en/` en `src/content/nl/` et traduire les textes entre guillemets
   (garder les valeurs provisoires `[…]` telles quelles tant qu'elles ne sont pas connues) ;
3. `npm run icons` pour créer `public/og-image-nl.jpg`, puis `npm run todo` et vérifier http://localhost:4321/nl/.

« Nederlands » apparaît alors dans le menu des langues, sans autre modification.

## Valeurs provisoires

Toute information encore inconnue s'écrit **entre crochets et en majuscules**, par exemple `[PRIX]` ou `[LIEN À FOURNIR]`.
Les crochets ne s'affichent jamais sur le site : le visiteur lit « Infos à venir » (« Coming soon », « Próximamente »…)
à la place, et `npm run todo` continue de lister la valeur tant qu'elle n'est pas remplacée.

- Le message se modifie dans `src/content/<langue>/interface.json`, clé `"aVenir"`.
- Si tout un bloc est vide (toutes les vidéos, tous les jours et dress codes du programme, tous les réseaux sociaux),
  un seul message s'affiche pour le bloc.
- Dans le code, tout texte qui peut contenir une valeur provisoire passe par `src/components/Texte.astro`.

## Artistes (Bachata et Kizomba)

Deux sections, **Bachata** puis **Kizomba**, chacune avec un carrousel « coverflow 3D » des affiches
(modèle : `docs/archive-malta/reference/carrousel-coverflow.html`, section 1). Professeurs et DJs sont mélangés.

- **Affiches** : `src/assets/artistes/bachata/` et `src/assets/artistes/kizomba/`, l'affiche complète (format 4:5, jamais recadrée).
  JPG d'environ 1440 px de large : les originaux (`sources/artistes/`, ~10 Mo) sont trop lourds pour Git.
  Pour convertir une nouvelle affiche sur Mac :
  ```
  sips -s format jpeg -s formatOptions 80 --resampleWidth 1440 "sources/artistes/Kizomba/DJ-X.png" --out src/assets/artistes/kizomba/dj-x.jpg
  ```
- **Noms** : `src/content/artistes.json`, une ligne par affiche, ex. `{ "nom": "DJ Paraïso", "affiche": "dj-paraiso.jpg" }`.
  L'ordre du fichier n'a pas d'importance : le site range les artistes **par ordre alphabétique, sans tenir compte de « DJ »**
  (« DJ Mak » se range à M). Pour retirer un artiste, supprimer sa ligne (attention aux virgules).
  Un nom de fichier mal orthographié arrête `npm run build` avec un message qui l'indique.
- **Textes** : titre et sous-titre de chaque section dans `src/content/<langue>/artistes.json` ;
  boutons du carrousel (Pause, Lecture, Fermer…) dans la rubrique `"artistes"` de `src/content/<langue>/interface.json`.
- **Fonctionnement** : défilement automatique toutes les 3,2 s, bouton Pause, flèches, points, glisser du doigt sur mobile,
  flèches ← → du clavier ; clic sur une affiche de côté = elle vient au centre, clic sur celle du centre = elle s'ouvre en grand.
  Le défilement s'arrête pendant le survol à la souris, la navigation au clavier, ou quand le carrousel n'est pas à l'écran.
  Si le visiteur a demandé « moins d'animations », pas de défilement automatique (il peut le lancer avec « Lecture »).

## Billetterie (Billetweb)

La billetterie est sur **Billetweb** : https://www.billetweb.fr/malta-dance-congress-2027-1st-edition-all-in-one
(lien `"billetterie"` dans `src/content/site.json`, utilisé par les boutons du hero et de la section Billetterie).

Sur Billetweb, il y a **deux achats séparés** : le **Full Pass** (Homme, Femme ou Couple) et les **chambres** du Paradise Bay
(prix par nuit). L'hôtel n'est **pas** inclus dans le pass.

- La section affiche **deux cartes de même hauteur** (côte à côte sur ordinateur, l'une sous l'autre sur mobile),
  chacune avec un bouton vers Billetweb :
  - **Full Pass** : « à partir de X € », ce qu'il comprend, « pré-party du jeudi non incluse », « prix évolutifs, réserve tôt » ;
  - **Chambre d'hôtel** : « à partir de X € / nuit », types de chambres, durée des séjours, « hors taxe de séjour »
    (rubrique `"chambre"` de `pass.json`). La section Lieu reprend le prix de la chambre.
- Textes (nom du pass, liste « ce que comprend le pass », pré-party, phrase sur les prix, carte chambre) :
  `src/content/<langue>/pass.json`, dans les 10 langues ; `{prix}` y est remplacé automatiquement par le prix, au format de la langue
  (« 107,39 € » en français et en espagnol, « €107.39 » en anglais). Hébergement de la section Lieu : `src/content/<langue>/lieu.json`.

### Mettre à jour les prix à chaque palier

Les prix augmentent par paliers sur Billetweb (la page de l'événement annonce la date du prochain palier). Après chaque palier :

1. ouvrir la boutique : https://www.billetweb.fr/shop.php?event=malta-dance-congress-2027-1st-edition-all-in-one ;
2. **Full Pass** : relever le prix du « Full Pass Man » ou « Full Pass Woman » (le même pour les deux ; le pass Couple n'est pas pris) ;
3. **Chambre par nuit** : le site affiche un prix rond, **100 € / nuit, hors taxe de séjour**, choisi par l'organisateur.
   Ne le modifier que si ce prix d'appel change. Pour le comparer à la boutique, diviser le prix d'une chambre par son nombre de nuits
   (au 15/12/2026, la moins chère : chambre simple 4 nuits à 417 €, soit 104,25 € / nuit) ;
4. écrire les deux nombres dans `src/content/prix.json`, sans le symbole €, avec une virgule ou un point :
   ```
   {
     "fullPass": "107,39",
     "chambreParNuit": "100"
   }
   ```
5. `npm run dev` pour vérifier, puis commit + push (ex. `git commit -m "Prix palier 2"`).

Un prix inconnu peut s'écrire `"[PRIX]"` : le site affiche « Infos à venir » à la place du prix et `npm run todo` le signale.
- Textes des boutons : `"cta"` dans `src/content/<langue>/interface.json` (`book` = pass, `room` = chambre).
- Le bouton « Réserver mon pass » du menu descend à cette section ; les liens vers d'autres sites (Billetweb, Linktree,
  réseaux sociaux, Google Maps, YouTube) s'ouvrent dans un nouvel onglet.

## Programme et lieu

- **Programme & dress code** : `src/content/<langue>/programme.json` (un fichier par langue), une ligne par soirée.
  Remplacer `[JOUR À CONFIRMER]` (ex. `Jeudi 27 mai · 22 h` / `Thursday 27 May · 10 pm`) et `[DRESS CODE À COMPLÉTER]`.
  `"couleur"` choisit le trait en haut de la carte : `"mer"` (turquoise), `"or"` ou `"blanc"`.
- **Lieu** : `src/content/<langue>/lieu.json` (accès depuis l'aéroport, hébergement) ;
  nom, étoiles, ville et lien Google Maps de l'hôtel viennent de `src/content/site.json`, le pays de `src/content/<langue>/site.json`, la photo est `src/assets/img/hotel-paradise-bay.jpg`.
  Pas de carte intégrée : un bouton « Voir sur Google Maps » ouvre Google Maps dans un nouvel onglet (page plus légère, pas de cookies Google).

## Vidéos et contact

- **Vidéos** : `src/content/videos.json`, une ligne par vidéo. Remplacer `[LIEN YOUTUBE VIDÉO 1]` par le lien copié depuis YouTube
  (bouton « Partager » ou barre d'adresse, ex. `https://youtu.be/…`) et `[TITRE VIDÉO 1]` par le titre affiché sur l'aperçu (le même dans toutes les langues).
  Titre et sous-titre de la section : `src/content/<langue>/videos.json`.
  La page n'affiche qu'une image et un bouton lecture : le lecteur YouTube ne se charge qu'au clic (page plus rapide, domaine sans cookies `youtube-nocookie.com`).
- **Formulaire de contact** : le site n'a pas de serveur, les messages passent par un service gratuit qui les renvoie par email.
  Service retenu : **Web3Forms** (gratuit, 250 messages par mois). Réglage dans `src/content/contact.json` (textes : `src/content/<langue>/contact.json`) :
  - `"service"` : `"web3forms"` (Formspree reste possible : `"formspree"`) ;
  - `"cle"` : la clé d'accès Web3Forms. Pour l'obtenir, saisir l'email de contact sur web3forms.com : la clé arrive par email, et les messages du site seront envoyés à cette adresse.
    (Avec Formspree, ce serait la fin de l'adresse du formulaire : `https://formspree.io/f/`**`xxxxxxxx`**.)

  Tant que la clé est `[CLÉ DU FORMULAIRE À FOURNIR]`, rien n'est envoyé : le formulaire affiche « pas encore activé ».
  Après avoir mis la clé, envoyer un message de test depuis le site en ligne et vérifier qu'il arrive (dossier spam compris).
- **QR code** : `src/assets/img/qr-linktree.png`, servi tel quel (fichier d'origine, plus net).

## Animations

- **En boucle (CSS, `src/styles/animations.css`)** : reflet doré, onde du bouton, logo qui flotte, confettis, bandeau défilant, zoom lent de l'image du hero.
- **Apparition au défilement** (`src/scripts/reveal.ts`) : tout élément qui porte la classe `reveal` monte en fondu en arrivant à l'écran ;
  `style="--reveal-delay:120ms"` le décale (cascade des cartes). Sans JavaScript, tout reste affiché.
- **Hero (GSAP, `src/scripts/hero.ts`)** : parallaxe (le fond descend moins vite, le contenu s'efface en quittant l'écran)
  et chiffres du compte à rebours qui défilent de 0 à leur valeur à l'arrivée.
- **Moins d'animations** : si le visiteur l'a demandé dans son système (iPhone : Réglages › Accessibilité › Mouvement ;
  Mac : Réglages › Accessibilité › Affichage), tout est coupé : pas de vidéo, de confettis, de parallaxe ni d'apparition, la page reste fixe et lisible.
  Pour tester sans changer ses réglages : Chrome › outils de développement › ⋮ › More tools › Rendering › « Emulate CSS media feature prefers-reduced-motion ».

## Qualité (Lighthouse)

Mesure du 15/12/2026, mobile : **performance 100, accessibilité 100, bonnes pratiques 100, SEO 100**.
Pour remesurer après une modification : `npm run build`, `npm run preview`, puis dans un autre terminal :

```
npx lighthouse http://localhost:4321/ --form-factor=mobile --view
```

(ou `http://localhost:4321/fr/` pour la version française).

Ce qui garde la page rapide (à conserver) :
- le logo du hero (premier élément affiché) est servi en AVIF, chargé en priorité ;
- les polices ont une police de secours aux mêmes proportions (`global.css`) : le texte ne bouge pas quand Montserrat arrive ;
- les styles sont intégrés à la page (`astro.config.mjs`, `inlineStylesheets`).

Le score « performance » varie de quelques points d'un passage à l'autre : lancer 2 ou 3 fois avant de conclure.
Tant que le site est masqué de Google (`"visibleSurGoogle": false`, voir plus bas), le score SEO baisse (≈ 70) : c'est voulu,
Lighthouse signale simplement que la page demande à ne pas être indexée.

## Mise en ligne (Cloudflare Pages)

- **Adresse du site** : https://maltadancecongress.com (`www.` redirige vers cette adresse).
  L'adresse technique https://malta-dance-congress.pages.dev reste active ; sa balise « canonique » indique à Google la bonne adresse.
- **Déploiement automatique** : chaque `git push` sur la branche `main` reconstruit et publie le site (1 à 2 min).
  Une autre branche (ex. `git push origin essai-couleurs`) donne une **adresse d'aperçu** séparée, sans toucher au site principal ;
  Cloudflare masque d'office ces aperçus aux moteurs de recherche.
- **Suivi** : tableau de bord Cloudflare › Workers & Pages › `malta-dance-congress` › Deployments
  (journal de chaque construction ; bouton « Rollback » pour revenir à une version précédente en un clic).

Réglages du projet Cloudflare (à retrouver dans Settings › Build si besoin) :

| Réglage | Valeur |
|---|---|
| Production branch | `main` |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(vide)* |
| Variable d'environnement | `NODE_VERSION` = `24` |

## Site masqué de Google (avant le lancement)

Tant que `"visibleSurGoogle": false` dans `src/content/site.json` (rubrique `seo`), la page contient
`<meta name="robots" content="noindex">` : le site est en ligne et partageable par lien, mais Google ne l'affiche pas dans ses résultats.
`npm run todo` et chaque construction le rappellent.

**Jour du lancement** :
1. remplacer `"visibleSurGoogle": false` par `"visibleSurGoogle": true`, puis commit + push ;
2. vérifier que https://maltadancecongress.com/robots.txt et /sitemap.xml s'ouvrent ;
3. facultatif : déclarer le site dans Google Search Console (search.google.com/search-console) et y indiquer le sitemap
   `https://maltadancecongress.com/sitemap.xml`, pour qu'il apparaisse plus vite.

`robots.txt` et `sitemap.xml` sont produits à la compilation (`src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`).
Ne pas bloquer le site dans `robots.txt` : Google doit pouvoir lire la page pour voir la consigne « noindex ».

## Nom de domaine

- **Domaine** : `maltadancecongress.com`, relié au projet Cloudflare Pages (Custom domains) avec `www.maltadancecongress.com`.
- **Une seule adresse dans le code** : `site:` dans `astro.config.mjs`. Adresse canonique, aperçu des liens (Open Graph),
  données Google, `sitemap.xml` et `robots.txt` en découlent. En cas de changement de domaine, ne modifier que cette ligne.
- **Redirection `www` → sans `www`** : règle Cloudflare (pas dans le code), voir ci-dessous.

Redirection `www`, dans le tableau de bord Cloudflare :
1. ouvrir le domaine `maltadancecongress.com` › **Rules** › **Redirect Rules** › **Create rule** (ou le modèle « Redirect from WWW to root ») ;
2. nom : `www vers domaine nu` ; condition **Hostname** *equals* `www.maltadancecongress.com` ;
3. action : **Dynamic**, expression `concat("https://maltadancecongress.com", http.request.uri.path)`,
   code **301**, cocher **Preserve query string** ; enregistrer (**Deploy**) ;
4. dans **DNS**, l'entrée `www` doit avoir le nuage **orange** (« Proxied »), sinon la règle ne s'applique pas ;
5. tester : `curl -I https://www.maltadancecongress.com/essai?x=1` doit répondre `301` avec
   `location: https://maltadancecongress.com/essai?x=1`.

## Médias

- `public/video/hero.mp4` (1920 px, < 5 Mo) et `hero-mobile.mp4` (720 px, < 2 Mo) : H.264, sans son, 15 s.
- `src/assets/img/hero-poster.jpg` : première image de la vidéo, affichée pendant le chargement.
- Source actuelle : vidéo YouTube `Eoo4HzILB-M` (copie d'une vidéo Pexels). **Droits à confirmer avant la mise en ligne** : remplacer de préférence par l'original téléchargé sur pexels.com.
