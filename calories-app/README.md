# 🍏 Calo — suivi des calories sur iPhone

Une appli native (React Native + Expo) pour suivre tes calories, tes macros, ton eau et ton poids. Elle est gratuite, sans pub et sans compte : les données restent sur ton téléphone.

## Ce qu'elle fait
- **Objectif perso** calculé avec ton âge, ta taille, ton poids, ton activité et ton but (perte, maintien, prise de masse)
- **Journal du jour** : anneau des calories, barres protéines / glucides / lipides, 4 repas
- **Recherche d'aliments** dans Open Food Facts (des millions de produits) + aliments de base dispo hors-ligne
- **Scanner de code-barres** 📷
- **Ajout manuel** depuis l'étiquette
- **Eau** 💧, **poids** avec une courbe, **série de jours** 🔥, graphique de la semaine
- Objectifs modifiables à la main

## L'avoir sur ton iPhone sans ordi (gratuit) ⭐
La version web installable est dans le dossier `docs/`, à la racine du dépôt.
1. Une seule fois, active GitHub Pages : sur github.com/efeekrb/pv, va dans **Settings → Pages**. Choisis **Source : Deploy from a branch**, puis **Branch : `claude/blissful-tesla-5w69s0`** et le dossier **`/docs`**, et clique sur **Save**.
2. Une à deux minutes plus tard, ouvre **https://efeekrb.github.io/pv/** dans **Safari** sur l'iPhone.
3. Touche le bouton **Partager**, puis **Sur l'écran d'accueil**. L'icône Calo apparaît et l'appli s'ouvre en plein écran.

Pour reconstruire la version web après une modif du code : `npm run build:web`.

## Version native (avec un ordi)

### Option A : Expo Go (le plus simple, rien à payer)
1. Sur l'iPhone, installe **Expo Go** depuis l'App Store.
2. Sur un ordi (Windows, Mac ou Linux) avec [Node.js](https://nodejs.org) :
   ```bash
   git clone https://github.com/efeekrb/pv.git
   cd pv && git checkout claude/blissful-tesla-5w69s0
   cd calories-app
   npm install
   npx expo start
   ```
3. Scanne le QR code avec l'appareil photo de l'iPhone. L'appli s'ouvre dans Expo Go.
   (iPhone et ordi sur le même Wi-Fi ; sinon `npx expo start --tunnel`.)

### Option B : l'avoir sans l'ordi allumé (EAS Update, gratuit)
1. Crée un compte gratuit sur [expo.dev](https://expo.dev).
2. Dans `calories-app` : `npx eas-cli@latest login`, puis `npx eas-cli@latest update:configure`, puis `npx eas-cli@latest update --branch main`
3. Ouvre le projet depuis Expo Go (connecté au même compte) quand tu veux.

### Option C : une vraie icône sur l'écran d'accueil
- **Avec un Mac** : `npx expo run:ios --device` (Xcode + Apple ID gratuit). L'appli doit être réinstallée tous les 7 jours avec un compte gratuit.
- **Sans limite** : un compte Apple Developer (99 €/an), puis `eas build` et TestFlight.
