# Brief – Site web du Malta Dance Congress 2027

## 1. Contexte
- Festival de danse **Kizomba & Bachata**, organisé par **Danse Thérapie No Limit** (membre de la **Tokoos Festival Alliance**).
- **Dates** : 27 – 31 mai 2027.
- **Lieu** : Paradise Bay Resort ★★★★, Cirkewwa – Mellieha, Malte.
- **Formule** : ALL IN ONE (cours et soirées au même endroit, à l'hôtel). L'hôtel n'est pas inclus dans le pass : chambres vendues séparément sur Billetweb.
- **Soirées à thème** : Pool Party, Beach Party, Boat Party.
- **Langue du site** : français (prévoir l'anglais plus tard).
- **Inspiration** : https://pariskizombacongress.com (structure en une seule longue page).

## 2. Objectif
Un site vitrine **one-page**, **ultra animé**, qui donne envie de réserver.
Action principale : cliquer sur **« Réserver mon pass »** (billetterie Billetweb).

## 3. Stack technique souhaitée
- Site **statique**, simple à maintenir par un non-développeur.
- Proposition : **Astro** + **GSAP / ScrollTrigger** pour les animations (à valider ou challenger).
- Les contenus (DJs, professeurs, pass, programme, vidéos, liens) dans **des fichiers de données** (JSON ou Markdown), pas en dur dans le code.
- Hébergement : **Cloudflare Pages** ou **Netlify** (gratuit, HTTPS, déploiement à chaque push Git).
- Formulaire de contact : un service sans serveur (Formspree, Web3Forms ou Netlify Forms).

## 4. Identité visuelle
La maquette de référence est `reference/maquette.html` (export de la maquette validée, format Claude Design : lire le HTML et le CSS, ignorer la balise `<x-dc>` et le script `DCLogic`).

| Élément | Valeur |
|---|---|
| Fond principal | `#07141c` (nuit) |
| Fond secondaire | `#0b1d27` / cartes `#0e2430`, bordure `#1f4250` |
| Texte | `#f3efe6`, texte secondaire `#c9d3d6` / `#d5dde0` |
| Doré (dégradé) | `#c8871a → #f5c542 → #fff6c2 → #f5c542 → #c8871a` |
| Bouton principal | dégradé `#ffe27a → #e0a325`, texte `#1a1205` |
| Accent mer | turquoise `#1fb5c9` |
| Police titres et texte | **Montserrat** (400, 600, 800, 900) |
| Police signature | **Kaushan Script** (« Tokoos Festival Alliance ») |

## 5. Sections (dans l'ordre)
1. **Menu** fixe : logo, liens (Artistes, Programme, Lieu, Vidéos, Contact), bouton « Réserver mon pass ». Menu burger sur mobile.
2. **Accueil (hero)** : **vidéo de fond en boucle** (mer / hôtel, sans son) avec l'image `hero-plage.jpg` en secours ; badge « ALL IN ONE · PARADISE BAY RESORT ★★★★ » ; logo ; « 27 – 31 MAI 2027 · MALTE » ; « KIZOMBA - BACHATA » ; **compte à rebours** jusqu'au 27/05/2027 00:00 (heure de Malte, UTC+2) ; boutons « Réservez votre place » (Billetweb) et « Tous nos liens » (Linktree).
3. **Bandeau défilant** doré : KIZOMBA ✦ BACHATA ✦ POOL PARTY ✦ BEACH PARTY ✦ BOAT PARTY ✦ ALL IN ONE ✦ 27 – 31 MAI 2027.
4. **Présentation** : texte + 3 cartes Pool / Beach / Boat Party.
5. **Billetterie** : une carte « Full Pass » (« à partir de X € », accès à tout le festival, Bachata et Kizomba, pré-party du jeudi non incluse, prix évolutifs par paliers : « réserve tôt »), bouton Billetweb ; à côté, une carte « Chambre d'hôtel » de même hauteur (Paradise Bay Resort, « à partir de X € / nuit », hors taxe de séjour), bouton « Réserver ma chambre » vers Billetweb.
6. **DJs** : DJ Ti Wosh, DJ Paraïso, **DJ Shark** (tête d'affiche, mis en avant), DJ Neiken, DJ Ichigo. Photos dans `assets/djs/`.
7. **Professeurs** : cartes photo + nom du couple.
8. **Programme & dress code** : une carte par soirée (jour, thème, dress code).
9. **Lieu** : photo `hotel-paradise-bay.jpg`, adresse, accès depuis l'aéroport, hébergement (chambres à réserver séparément sur Billetweb).
10. **Vidéos** : vidéos YouTube intégrées (chargement différé).
11. **Contact** : formulaire (Nom, Email, Sujet, Message) + QR code `qr-linktree.png`.
12. **Pied de page** : © 2027 Malta Dance Congress · Danse Thérapie No Limit · Tokoos Festival Alliance ; liens Facebook, Instagram, YouTube.

## 6. Animations attendues
- Vidéo de fond (ou zoom lent + reflets lumineux sur l'eau en secours).
- Confettis dorés qui tombent sur l'accueil.
- Logo qui flotte doucement.
- Reflet qui passe en boucle sur les textes dorés.
- Bouton principal avec une onde dorée (pulse).
- Bandeau défilant infini, en pause au survol.
- **Survol des cartes** : elles se soulèvent, contour doré lumineux, zoom de la photo.
- **Survol des liens du menu** : soulignement doré animé.
- **Apparition des sections au défilement** (fonctionne sur tous les navigateurs).
- Bonus bienvenus : parallaxe sur le hero, compteur animé, apparition des DJs en cascade.
- **Obligatoire** : respecter `prefers-reduced-motion` (version sans animation).

## 7. Qualité attendue
- Responsive : mobile d'abord (la majorité des visiteurs viendra d'Instagram).
- Performance : images optimisées (WebP/AVIF, chargement différé), score Lighthouse ≥ 90.
- Accessibilité : vrais boutons et liens, textes alternatifs, contrastes suffisants.
- SEO : titre, description, balises Open Graph (aperçu du lien sur WhatsApp et Instagram), favicon.

## 8. Visuels fournis (`assets/`)
| Fichier | Contenu |
|---|---|
| `img/logo-malta.png` | Logo « Malta Dance Congress », fond transparent |
| `img/hero-plage.jpg` | Plage au coucher de soleil (fond du hero) |
| `img/hotel-paradise-bay.jpg` | Vue aérienne de l'hôtel et de la piscine |
| `img/qr-linktree.png` | QR code vers https://linktr.ee/maltadancecongress |
| `djs/*.png` | 5 DJs détourés (fond transparent), 1800 px de haut |

## 9. Liens connus
- Linktree : https://linktr.ee/maltadancecongress
- Billetterie Billetweb : https://www.billetweb.fr/malta-dance-congress-2027-1st-edition-all-in-one

## 10. À compléter plus tard (mettre des valeurs provisoires visibles)
- Professeurs (photos + noms).
- Jour et dress code de chaque soirée.
- Infos d'accès (aéroport → hôtel).
- Vidéos YouTube.
- Liens Facebook, Instagram, YouTube, email de contact.
- Vidéo de fond du hero.
- Nom de domaine.

## 11. Façon de travailler
1. Commencer par **proposer un plan** (stack, arborescence, étapes) et **attendre ma validation** avant de coder.
2. Avancer **section par section**, avec un commit Git à chaque étape.
3. Me dire à chaque étape comment prévisualiser le site en local.
4. Expliquer simplement les choix : je ne suis pas développeur front-end, je viens du DevOps.
