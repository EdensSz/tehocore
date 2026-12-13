# TehoCore — ce que tu dois faire avant la mise en ligne

Le site est en HTML statique (aucune base de données, aucun Shopify). Tu peux l'héberger partout :
Netlify, Vercel, Cloudflare Pages, OVH, o2switch… Il suffit d'envoyer **tout le dossier** à la racine.

## 1. `config.js` (le seul fichier à éditer au quotidien)

| Réglage | À faire |
|---|---|
| `siteUrl` | Ton vrai domaine, ex. `https://www.tehocore.fi` (sans / final) |
| `variants[].stripeLink` | Colle le lien de paiement Stripe de chaque formule (étape 3) |
| `variants[].price / compare` | Prix et prix barré. **Le prix barré doit être un prix que tu as réellement pratiqué** (règle Omnibus : le prix de référence est le plus bas des 30 derniers jours), sinon mets `null` |
| `variants[].stock` | Ton stock réel, ou `null` pour ne pas afficher « Enää X kpl » |
| `offer` | Texte du bandeau, pastille du hero et date de fin (heure de Finlande, +02:00) |
| `demandInitial` | Stock de départ de l'opération pour la barre « % myyty » (0 = barre masquée) |
| `rating` / `reviews` | Uniquement de vrais avis. Tant que c'est vide, tout est masqué automatiquement |
| `results` | Section « Mitatut tulokset » (94 %, 87 %…) : uniquement avec les chiffres d'une vraie enquête clients, avec la source. Masquée tant que c'est `null` |
| `gallery` / `stories` | Liste des photos et vidéos (tu peux en enlever ou en ajouter) |
| `company` | **Obligatoire** : ton nom, ton SIRET, ton adresse et ton email. Ces infos sont affichées dans les pages légales et le contact |
| `social` | Liens Facebook, Instagram et TikTok (vide = masqué) |
| `googleTagId` | ID Google Ads ou Analytics. Le bandeau cookies s'active tout seul, et rien n'est chargé sans accord |

## 2. Images et vidéos : remplace les fichiers en gardant le même nom

Toutes les images actuelles sont des cases grises. Chacune affiche son nom et sa taille idéale.

- `img/hero.jpg` 1600×1000 et `img/hero-mobile.jpg` 900×1300
- `img/tuote-1.jpg` à `tuote-8.jpg` 1100×1100, plus `img/tuote-video.jpg` (miniature de la vidéo)
- `video/tuote-esittely.mp4`, `video/tarina-1.mp4` à `tarina-3.mp4` (vertical 9:16, en MP4 H.264)
- `img/tarina-1.jpg` à `tarina-3.jpg` (miniatures rondes des vidéos)
- `img/paketti-1.png` à `paketti-3.png` (vignettes des 3 formules, fond transparent conseillé)
- `img/lahja-1.jpg` à `lahja-4.jpg` (les 4 cadeaux de l'accueil)
- `img/ennen.jpg`, `img/jalkeen-1.jpg` à `jalkeen-3.jpg` (avant/après : uniquement de vraies photos clients, avec leur accord)
- `img/ominaisuudet.jpg`, `img/lahikuva.jpg`, `img/arki-1.jpg`, `img/arki-2.jpg`, `img/tiimi.jpg`, `img/tulos.jpg`
- `img/vertailu-tehocore.png` et `img/vertailu-muut.png` (comparatif), `img/avatar-1.jpg` à `avatar-3.jpg`
- `img/og.jpg` (image de partage, déjà faite) et `favicon.svg` (déjà fait)

Utilise les photos fournies par ton fournisseur ou les tiennes, **pas celles d'un autre site**.
Compresse-les avant envoi (squoosh.app), en visant moins de 200 Ko par photo.

## 3. Paiement Stripe (5 minutes)

1. Crée un compte Stripe au nom de ta micro-entreprise.
2. Catalogue de produits : crée « TehoCore-vatsavyö » avec 3 prix (69, 99 et 149 €).
3. Liens de paiement : un lien par prix, avec ces réglages :
   - collecter l'adresse de livraison, pays **Finlande** ;
   - après paiement, rediriger vers `https://ton-domaine/kiitos.html` ;
   - langue de la page de paiement : finnois (automatique).
4. Dans Paramètres → Moyens de paiement, active **carte, MobilePay, Klarna, Apple Pay et Google Pay**. MobilePay est indispensable en Finlande.
5. Colle les 3 liens dans `config.js`.

Sans lien, le bouton affiche « Maksu ei ole vielä käytössä » et rien n'est vendu.

## 4. Textes à vérifier

- **Caractéristiques** : 30 niveaux, 10 programmes, 5 h d'autonomie et l'absence de patchs gel. À confirmer avec ton fournisseur.
- **« Tarinamme »** (accueil) : histoire de marque générique. Adapte-la à ta vraie histoire.
- **Délais de livraison** (4–7 jours ouvrés) : adapte-les à ton fournisseur dans `config.js`, dans l'accordéon « Toimitus ja palautukset » et dans `toimitusehdot.html`.
- **Frais de retour** (`toimitusehdot.html`, articles 6 et 7) : actuellement à la charge du client pour la rétractation de 14 jours. Décide si ta garantie de 30 jours les rembourse.
- Pour modifier un texte de page, ouvre `index.html` ou `tuote.html` dans un éditeur de texte et cherche la phrase.

## 5. Obligations légales en Finlande

- **Pages légales** : conditions de vente, droit de rétractation de 14 jours avec formulaire type, et politique de confidentialité (RGPD). Elles sont prêtes, il te reste à remplir `company`.
- **Notice du produit** : la loi finlandaise impose que les instructions et avertissements de sécurité soient en **finnois et en suédois**. Demande une notice FI/SV à ton fournisseur, ou fais-la traduire, et vérifie que le produit porte le marquage CE.
- **TVA** : en franchise de base, la mention « ALV ei sovelleta » est déjà dans les conditions de vente. Au-delà de 10 000 € de ventes à distance dans l'UE par an, tu dois facturer la TVA finlandaise (25,5 %) via le guichet OSS.
- **Promesses de résultat** : n'en ajoute pas de chiffrées (« –5 cm », « résultats garantis ») sans preuve. L'autorité finlandaise de la consommation (KKV) les sanctionne.

## 6. Mise en ligne

1. Achète le domaine (`.fi` ouvert à tous, ou `.com`).
2. Envoie le dossier chez l'hébergeur et active le HTTPS (automatique sur Netlify, Vercel ou Cloudflare).
3. Remplace `https://www.tehocore.fi` par ton domaine dans `robots.txt` et `sitemap.xml`, puis déclare le sitemap dans Google Search Console.
4. Teste un vrai achat avec la carte test de Stripe (mode test), puis passe en mode live.
