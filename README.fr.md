# Apprendre Python pour débutants · S'exécute dans le navigateur

> Copyright (c) 2026 tsunmi. Sous licence [Tsunmi Source Available License v3.5](https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE). Cette licence s'applique à ce projet.

**Langue :** [English](./README.en.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [粵語](./README.yue.md) · [中文](./README.md)

Un tutoriel Python par niveaux **100 % statique, sans backend** : 78 leçons, 165 exercices à notation automatique, couvrant sept sections — bases de Python / perfectionnement / ingénierie et publication / web scraping / analyse de données / développement de jeux Pygame / pratique d'intégration d'API. Tout le code s'exécute localement dans le navigateur avec [Pyodide](https://pyodide.org/) ; la progression est stockée dans `localStorage`. Pas d'inscription, pas de serveur, pas de base de données.

Le site possède une page d'aide intégrée (`#/about`) qui explique en une phrase comment fonctionnent la notation, le déblocage et les limites.

## Langues (depuis 1.5.0 ; textes des nouvelles fonctions complétés en 1.9.0)

L'interface prend en charge le chinois simplifié, l'anglais, le français, l'espagnol et le 粵語. Les packs de langues sont figés dans `assets/i18n/*.js` au moment du build ; aucune traduction en ligne n'est appelée à l'exécution, donc le PWA hors ligne, le CSP et les frontières de confidentialité sont inchangés.

- Changement : paramètre d'URL `?lang=en|fr|es|yue`, ou sélecteur de langue en haut à droite ; le choix est enregistré dans `localStorage['pycourse.lang']`.
- L'anglais, le français et l'espagnol sont des traductions automatiques avec terminologie corrigée manuellement ; le cantonais utilise les caractères traditionnels de Hong Kong avec le vocabulaire courant cantonais — un « cantonais écrit », pas du cantonais parlé complet.
- Blocs de code, scripts de notation, sorties d'exécution et zones de saisie ne sont pas traduits ; le contenu de `PRE / CODE / TEXTAREA / INPUT` reste tel quel.

## Fonctions de la version stable

- **1.9.0, six nouveautés :** thème clair et réglages de lecture (taille 15/16/18, trois interlignes ; préférences séparées dans `pycourse.prefs`, indépendantes de la progression) ; répétition espacée des questions ratées (intervalles 1/3/7/21/45 jours, diplôme après 5 tours corrects consécutifs ; page `#/review`) ; objectif quotidien et série (barre d'objectif, 🔥 jours de suite, carte thermique 12 semaines / 84 cases) ; centre d'exercices (`#/practice`, constitution d'une feuille par section/difficulté/nombre/filtre, un tour à la fois) ; éditeur amélioré (numéros de ligne, Tab/Shift+Tab indentation, `Ctrl+/` commentaire, appariement parenthèses/guillemets, temps écoulé) ; export du rapport d'apprentissage (`.md`) et certificat de completion (PNG généré par Canvas ; nécessite les 78 leçons + ≥6 feuilles d'examen réussies).

- **1.9.2, remédiation sécurité :** traitement des 15 alertes Code scanning une à une — liste blanche des hôtes CDN Pyodide (`sw.js` / `pyWorker.js`), vérification d'origine des messages du Service Worker, copie des cartes de revue passée à un retrait d'étiquettes stable, ancrage des regex d'exemples d'erreur, journalisation i18n paramétrée, décodage d'entités en un seul passage pour l'index de recherche, produits intermédiaires des scripts d'outils déplacés vers `.tmp/` ; activation des alertes malware Dependabot. Fonctions et contenu inchangés. Voir [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).
- **1.9.1, durcissement :** vulnérabilités de dépendances éliminées (`tar` épinglé à 8.1.8), ajout de Dependabot et `SECURITY.md`, portes de qualité CI (contenu/textes/syntaxe/exemples exécutables), CodeQL en `security-extended`, permissions minimales des workflows + action épinglée au SHA, sauvegarde système Android désactivée. Fonctions et contenu inchangés.

Depuis 1.4.0, le site ne garde qu'une version stable ; il n'y a plus de canal Beta, et les anciennes fonctions Beta sont devenues des capacités par défaut :

- PWA hors ligne complète : met en cache la coquille du site, le cœur Pyodide et les dépendances de cours ; les leçons s'ouvrent et Python s'exécute même sans réseau.
- Exercices aléatoires : tirage depuis « questions ratées non résolues » ou « tous les exercices » ; possibilité de changer de question et comptage des passes du tour.
- Recherche globale : `⌘K` / `Ctrl+K` ; recherche dans chapitres, sections et exercices ; l'index est généré au build par `tools/build-search-index.mjs` dans `assets/search-index.json`, comparaison locale à l'exécution, utilisable hors ligne.
- Carnet de questions ratées renforcé : filtre par section, tri par erreur récente ou nombre d'erreurs, historique des résolutions, marquage manuel.
- Statistiques renforcées : passes cumulées sur 28 jours, jours actifs, meilleur jour, section la plus faible, calendrier d'apprentissage 28 jours.
- La progression reste locale ; pas de compte, pas d'envoi serveur ; le runtime Python se charge à la demande.

Durcissement sécurité et SEO : CSP restreint les origines de scripts/connexions, mise à niveau HTTPS, mentions d'usage et de copyright, `robots.txt`, `sitemap.xml`, meta description standard. Pyodide ne se charge qu'après que l'utilisateur clique sur « Exécuter / Soumettre ».

Structure visuelle d'après <https://learn-py.org/> : fond sombre + accent vert menthe ; accueil = grand titre + cartes d'exemples exécutables + catalogue des sept sections ; page de chapitre = liste de chapitres à gauche + corps/exercices au centre + TOC de la section à droite.

---

## 1. Structure des fichiers

```
python-course/
├── index.html                  # Page d'entrée unique (coquille : marque, nav, progression globale, #view, footer, toast)
├── assets/
│   ├── css/
│   │   └── style.css           # Styles globaux (thème sombre, disposition trois colonnes, blocs de code, cartes d'exercice, responsive)
│   ├── icons/                  # Icônes SVG PWA 192 / 512
│   ├── i18n/                  # Packs statiques cinq langues (en / fr / es / yue)
│   └── js/
│       ├── app.js              # Routing, accueil, rendu des chapitres, notation, déblocage, interactions (entrée ES module)
│       ├── i18n.js             # Choix de langue, dictionnaire statique, localisation DOM/titres/attributs
│       ├── pyRunner.js         # Côté thread principal : cycle de vie Worker, timeout, file sérielle, API publique
│       ├── pyWorker.js         # Dans le Web Worker : chargement Pyodide, exécution code et harness de notation
│       ├── progress.js         # Couche localStorage v2 (fait, brouillons, notes, ratées, examens, activité, import snapshot)
│       └── highlight.js        # Coloration syntaxique Python autonome (aucune dépendance tierce)
├── content/
│   ├── curriculum.js           # Assemblage : fusion des sept sections, ordre plat, injection _sid, fonctions de requête
│   ├── exams.js                # 8 feuilles : 6 examens unitaires + 1 examen final complet (questions existantes)
│   ├── basic.js                # Bases de Python (14 leçons)
│   ├── advanced.js             # Perfectionnement Python (13 leçons)
│   ├── engineering.js           # Ingénierie et publication (6 leçons)
│   ├── crawler.js              # Web scraping Python (11 leçons)
│   ├── data.js                 # Analyse de données Python (10 leçons)
│   └── pygame.js               # Développement de jeux Pygame (12 leçons)
├── tools/                      # Auto-test de développement uniquement ; tout le dossier peut être supprimé au déploiement
│   ├── dump-tasks.mjs          # Export des questions vers .tmp/tasks.json
│   ├── validate.py             # Lance « réponse de référence + script de notation » avec Python local ; vérifie que tout passe
│   ├── browser-test.py         # Test E2E Playwright (accueil/notation/déblocage/rafraîchissement/brouillon)
│   ├── check-exams.mjs         # Test de correspondance : références d'examen, appartenance de section, couverture finale
│   ├── feature-test.py         # E2E nouvelles fonctions (mode/notes/ratées/stats/carte de révision/examen/import-export)
│   ├── stable-test.py          # PWA stable, CSP, pack hors ligne, Python hors ligne, tirage et calendrier
│   ├── dump-blocks.mjs         # Export des blocs exécutables vers .tmp/blocks.json
│   ├── run-blocks.py           # Exécution en lot de tous les blocs d'exemple
│   ├── check-blocks.py          # Comparaison sortie réelle / référence statique, bloc par bloc, dans le navigateur
│   └── build-mobile.mjs        # Copie le site dans www/ pour le packaging Capacitor
├── manifest.webmanifest        # Manifeste PWA (installation stable, fenêtre autonome)
├── sw.js                       # Service Worker hors ligne (coquille + runtime Pyodide)
├── robots.txt / sitemap.xml    # Instructions pour moteurs de recherche
├── capacitor.config.json       # Config de la coquille Android Capacitor (appId / webDir / https scheme)
├── .github/workflows/android.yml # GitHub Actions : build et publication de l'APK debug stable
├── package.json                # Marque ESM + dépendances Capacitor et scripts de build Android
└── README.md
```

**L'aperçu navigateur n'a aucune étape de build** : les modules ES se chargent directement ; rafraîchir après modification, aucune installation de dépendance. Seul le build de l'APK Android nécessite `npm install`, Capacitor et le SDK Android.

### APK Android

Le projet est packagé avec une **coquille Capacitor WebView**, pas une réécriture native Android :

- L'app reste le même site statique, dans le WebView système ; progression `localStorage`, notes, ratées et examens sont sauvés dans le bac à sable de l'app.
- `npm run build:mobile` copie `index.html`, `assets/`, `content/` dans `www/`, sans aucune variable de canal.
- Le workflow `.github/workflows/android.yml` installe Node 22, Java 21, SDK Android, génère un projet `android/` temporaire, lance `gradle assembleDebug` et téléverse `app-debug.apk` comme artifact Actions.
- L'APK partage source et fonctionnalités avec le site ; premier lancement en version stable. Version pilotée par `package.json` ; actuellement `1.9.0`, publiée en `v1.9.0-android`. En local, `npm run android:apk` fait synchro web, écriture de version et build en une fois.
- Build manuel (Java 17+, SDK Android 35 requis en local) :

```bash
npm install
npx cap add android      # première fois
npm run android:apk      # synchro web, écriture versionCode/versionName, build APK debug
# Sortie : android/app/build/outputs/apk/debug/app-debug.apk
```

- L'APK debug peut être side-loadé directement ; un pack de release nécessite votre propre keystore, jamais commité au dépôt.
- **Le premier lancement a besoin du réseau pour télécharger Pyodide** (~10 Mo) ; l'usage totalement hors ligne exige de pré-intégrer Pyodide et pandas / BeautifulSoup, ce qui gonfle nettement la taille.
- L'export de progression appelle le panneau de partage système pour enregistrer le JSON en fichier ou l'envoyer à une autre app ; l'import utilise le sélecteur système de fichiers.
- Le bouton retour Android est branché au routing du site : page précédente s'il y en a une ; depuis l'accueil, un nouvel appui quitte l'app.

---

## 2. Aperçu local

Obligatoirement via un serveur HTTP (les modules ES et `fetch` sont bloqués sous `file://`).

```bash
cd python-course
python3 -m http.server 8000
# Ouvrir http://localhost:8000
```

Ou :

```bash
npx serve .          # ou npx http-server -p 8000
```

> Le premier « Exécuter » télécharge Pyodide depuis le CDN (~10 Mo), attendre 5–20 s ; ensuite c'est rapide. pandas / beautifulsoup4 se chargent aussi au premier accès ; le haut de page / la zone de notation affiche « Chargement xxx ».

---

## 3. Déploiement sur GitHub Pages

1. Créez un dépôt (ou utilisez un dépôt personnel existant) et poussez tous les fichiers de `python-course/`.
   - Pour la racine `https://username.github.io/` : placez `index.html`, `assets/`, `content/` à la racine du dépôt.
   - Pour un sous-chemin `https://username.github.io/python-course/` : poussez tout le dossier `python-course/` (toutes les références sont relatives, aucune config à changer).
2. Dépôt **Settings → Pages** : Source = `Deploy from a branch`, Branche = `main`, dossier = `/ (root)`.
3. Attendez 1–2 min et visitez l'adresse fournie par Pages.
4. Supprimez au passage `tools/` et `package.json` (sans impact, mais pas nécessaires au public).

Note : GitHub Pages est en HTTPS, Pyodide se charge depuis un CDN HTTPS, aucun contenu mixte. Domaine personnalisé : pareil.

---

## 4. Fonctions et points d'implémentation

### Routing

- `#/` accueil ; `#/lesson/<chapterId>` page de chapitre ; `#catalog-<tag>` ancre de section.
- `#/stats` statistiques ; `#/wrong` carnet de ratées ; `#/notes` mes notes ; `#/exams` centre d'examens ; `#/exam/<examId>` examen unique.
- `#/lesson/<id>?task=<taskId>` focalise une ratée précise ; `?focus=notes` descend vers les notes de la leçon.
- Ordre des chapitres défini par `content/curriculum.js` (bases → perfectionnement → ingénierie → scraping → analyse).

### Modes d'apprentissage, niveaux et déblocage

- Tous les exercices d'une leçon réussis (chaque `task` fait) → leçon terminée ; les leçons sans exercice utilisent « Marquer la leçon terminée ».
- Trois modes, persistés dans le champ `mode` :
  - **Guidé `guided` :** la leçon suivante ne se débloque qu'après la précédente ; apprentissage systématique depuis zéro.
  - **Libre `free` :** toutes les leçons débloquées ; exercices toujours notés ; comblement des lacunes.
  - **Révision `review` :** toutes débloquées ; la page met en avant cartes de révision et notes ; révision rapide avant examen.
- Compatibilité ancien champ `free` : `free=true` = mode Libre ; anciens fichiers de progression lisibles.
- Clé de progression : `localStorage['pycourse.progress.v1']`, structure v2 :

```json
{
  "v": 2, "mode": "guided", "free": false, "last": "basic01",
  "done": {"basic00": true}, "task": {"basic01-t1": true},
  "drafts": {"basic01-t2": "print(...)"},
  "notes": {"basic01": "Mon intuition..."},
  "wrong": {"basic01-t2": {"count": 1, "lastAt": 0, "message": "…", "resolved": false}},
  "exams": {"unit-basic": {"best": 3, "bestTotal": 4, "passed": true, "attempts": 1}},
  "activity": {"2026-12-07": {"runs": 1, "passes": 2, "fails": 1}},
  "updated": 0
}
```

Après rafraîchissement : fait, brouillons, notes, ratées, examens, statistiques et dernière leçon visitée conservés.

### Aides pédagogiques, notes, ratées et stats

- **Niveaux :** auto `Débutant / Intermédiaire / Défi` selon nombre/temps ; sur cartes de cours et titres de chapitre.
- **Cartes de révision auto :** extraites des sous-titres, listes de points, astuces/avertissements et premier paragraphe ; popup ; aucune matière manuscrite séparée.
- **Notes :** textarea en bas du corps de chaque leçon, sauvegarde auto ; `#/notes` les consulte, supprime et renvoie aux leçons.
- **Carnet de ratées :** échec enregistre raison, nombre, date récente ; la même question réussie est marquée résolue ; `#/wrong` renvoie et focalise.
- **Stats :** `#/stats` montre chapitres terminés, exercices réussis, série, précision 7 derniers jours, progression sept sections, barres d'activité 7 jours, examens.

### Sauvegarde et migration de la progression

Bas de la barre latérale, page d'aide et page de verrou offrent « Exporter / Importer la progression » :

- **Export :** snapshot v2 de `localStorage` packé en `xiaobai-python-progress-YYYY-MM-DD.json`, contenant chapitres faits, questions réussies, brouillons, notes, ratées, examens, activité, dernière leçon et mode, avec métadonnées `app / v / exportedAt / counts`.
- **Import :** après choix du fichier, vérification source et version (v1/v2 compatibles), puis résumé « N leçons / N questions / N brouillons / N notes / N ratées / heure d'export » et nombre d'enregistrements sans correspondance ; à la confirmation, choix :
  - **Fusion :** garde la progression locale ; union sur fait, brouillons, notes, ratées, examens, activité (même id = fichier importé) ; deux appareils à moitié chacun.
  - **Écrasement :** remplace tout (fait, notes, ratées, examens, activité, mode) ; restauration de sauvegarde ; si « importer aussi brouillons / notes » non coché, les données locales correspondantes sont gardées.
- Après import, re-rendu de la page ; progression haute, verrous, état des questions et brouillons actifs immédiatement ; format erroné, source inconnue ou version non v1/v2 : simple avertissement, aucune écriture.
- Toujours 100 % hors ligne, sans compte ; migration inter-appareils via ce JSON.

### Examens unitaires et final

- `content/exams.js` définit 8 feuilles : `unit-basic / unit-advanced / unit-engineering / unit-crawler / unit-data / unit-pygame / unit-api` sept examens unitaires, plus `final` examen complet.
- Tous les `taskIds` ne référencent que des questions existantes (pas de banque ajoutée) ; `tools/check-exams.mjs` valide intégrité, appartenance et couverture finale.
- Déblocage : unitaire = toutes les leçons de la section ; final = 78 leçons ; modes Libre/Révision permettent un essai anticipé.
- Examen en `examSession` indépendant : soumission question par question, notation et chrono indépendants, auto-rendu à l'heure ; scores dans `exams`, pas de progression d'exercice, mais ratées entrent au carnet.
- Seuil de passage 60 % pour les deux ; reprises autorisées, meilleur score et passage conservés.

### Protocole de notation

Champs de l'objet question :

```js
{
  id: 'data6-t1', title: 'Somme groupée multi-indicateurs',
  mode: 'tests',            // 'tests' lance des assertions cachées ; 'output' compare la sortie imprimée
  prompt: '<p>HTML de l'énoncé</p>',
  starter: '...',           // code initial
  tests: '...',             // script d'assertions Python (même espace de noms que le code utilisateur)
  expect: '...',            // sortie standard attendue en mode output
  hint: '...', solution: '...',
  packages: ['pandas']      // paquets Pyodide à précharger
}
```

Flux d'exécution (`pyRunner.js` planifie ; `HARNESS` dans `pyWorker.js` exécute) :

0. Pyodide et le code utilisateur tournent dans un Web Worker isolé ; le thread principal envoie les messages, affiche l'état et gère le timeout 30 s. Au délai, `terminate()` direct ; une boucle infinie ne gèle pas la page ; relance suivante reconstruit l'environnement.
1. Compilation avec `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT` : `async/await` en top niveau possible.
2. `exec` dans un espace **neuf** `{"__name__": "__main__"}` ; pas de fuite de variables entre runs.
3. `print` envoyé en double dans un buffer, assigné à `out_text` en fin ; le script peut affirmer sur la sortie.
4. Le script de notation suit le code dans le même espace ; `assert` échoue → `fail`, tout passe → `pass`.
5. Résultats renvoyés en `__PYRESULT__ + json` ; l'UI reçoit `status/output/message/line`.

Mode `output` : normalisation puis comparaison stricte ligne à ligne (fin de ligne coupée, lignes vides extrêmes retirées).

### Coloration syntaxique

`highlight.js` est un balayage lexical écrit à la main (mots-clés, built-ins, chaînes avec triples quotes et préfixes, nombres, commentaires, opérateurs, appels de fonction) ; aucune librairie tierce, donc affichage OK hors ligne (le code ne tourne juste pas).

### Paquets tiers

`ensurePackages()` fait d'abord `pyodide.loadPackage(name)` dans le Worker ; absent de la distribution officielle → repli `micropip.install(name)`. En entrant dans un chapitre, pré-fetch des paquets en arrière-plan, évitant le téléchargement au clic.

---

## 5. Ajouter ses propres leçons

Ajoutez un objet dans `content/*.js` (`curriculum.js` le collecte et injecte `_sid`) :

```js
{
  id: 'basic10', num: 'Bases 10', title: 'Nouvelle leçon', type: 'practice', minutes: 30,
  desc: 'Intro en une phrase',
  intro: 'Amorce de la leçon',
  sections: [
    { h: 'Titre de sous-section', p: ['Paragraphe…'], code: [{ cap: 'Exemple', run: true, code: String.raw`print(1)`, out: '1' }],
      tip: 'Astuce', warn: 'Avertissement', list: ['Point clé'] }
  ],
  tasks: [ /* voir protocole ci-dessus */ ]
}
```

Après ajout, lancez les auto-tests (section 6) et vérifiez la réponse de référence.

---

## 6. Commandes d'auto-test (développement)

```bash
# 1) Export des questions
node tools/dump-tasks.mjs

# 2) Vérification Python local : 165 réponses de référence passent ; le starter ne passe pas seul
python3 tools/validate.py

# 3) Servir puis E2E (playwright + chromium local)
python3 -m http.server 8123 &
python3 tools/browser-test.py

# 4) E2E nouvelles fonctions (mode, notes, ratées, stats, carte, examen, import/export)
python3 tools/feature-test.py

# 5) Correspondance code examens / banque
node tools/check-exams.mjs

# 6) Exécution en lot des blocs et comparaison sortie statique
node tools/dump-blocks.mjs
python3 tools/run-blocks.py
python3 tools/check-blocks.py

# 7) Structure et références des feuilles
node tools/check-exams.mjs

# 8) Cohérence des clés cinq langues (même script CI ; code 1 si traduction manquante)
node tools/check-i18n.mjs
```

**Obligatoire avant commit (identique à `.github/workflows/ci.yml`) :** index de recherche sans dérive (`npm run build:index` puis `git diff --exit-code -- assets/search-index.json`), syntaxe JS complète `node --check`, `validate.py`, `check-exams.mjs`, `check-i18n.mjs`. Automatiques sur CI.

**À lancer en local avant publication** (E2E navigateur, vrai Chromium + CDN Pyodide, hors CI) : `dump-blocks.mjs` + `check-blocks.py` (150/150), `stable-test.py`, `feature-test.py`, `search-test.py`, `theme-test.py`, `srs-test.py`, `goal-test.py`, `practice-test.py`, `editor-test.py`, `report-test.py`.

Politique sécurité et signalement : voir [`SECURITY.md`](./SECURITY.md) ; conclusions 1.9.1 dans [`docs/SECURITY-REVIEW-1.9.1.md`](./docs/SECURITY-REVIEW-1.9.1.md), alertes et remédiation 1.9.2 dans [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).

Résultats mesurés avant cette livraison :

- 165 / 165 réponses de référence passent la notation locale ; aucun starter ne passe seul.
- `taskIds` des 8 feuilles résolubles, bonne appartenance, final couvrant sept sections ; `node tools/check-exams.mjs` OK.
- E2E nouvelles fonctions (`feature-test.py` 21/21) : bascule trois modes ; notes auto-sauvées et gardées ; échec au carnet, résolution auto au passage ; données stats ; popup carte ; notation question par question, enregistrement et reprise ; export/import v2 (notes/ratées) OK ; pas de débordement horizontal à 320 px.
- Côté navigateur : accueil 7 sections, 78 leçons, 165 questions ; sidebar 15 entrées (14 leçons + catalogue) ;
- `basic00` marqué fait → `basic01` débloqué → deux questions de suite → chapitre « ✓ Terminé » → bouton suivant actif ;
- Après rafraîchissement, états chapitre/question/brouillons conservés ; accès direct `basic02` OK ;
- Mode Libre débloque les chapitres verrouillés ; notation pandas OK (~10,7 s la première, chargement inclus) ; blocs inline exécutés avec sortie ; 0 erreur console ;
- Boucle infinie `while True: pass` terminée de force après 30 s avec message ; page non gelée ; reprise normale ensuite ;
- Export/import : métadonnées et stats correctes ; fusion avec progression vide cohérente ; écrasement correct ; brouillons locaux gardés si non cochés ; fichier invalide rejeté sans dialogue ;
- 78 chapitres sans erreur ; 150 blocs « exécutables » en lot, 0 erreur, 150/150 correspondance (ordre, timings, logs normalisés) ; 38 blocs sans bouton (dépendent de `input()`, sqlite3, réseau/fichiers réels, ou montrent volontairement une erreur).

---

## 7. Limites connues (annoncées d'avance)

1. **Réseau requis :** runtime Pyodide (~10 Mo) et pandas / beautifulsoup4 depuis jsDelivr. `pyRunner.js` essaie `gcore.jsdelivr.net`, `testingcf.jsdelivr.net`, `cdn.jsdelivr.net` dans l'ordre ; sinon message clair. Premier accès secondes à dizaines de secondes ; ensuite cache navigateur.
2. **Pas de `input()` :** pas de stdin ; les exercices évitent toute saisie interactive. Cas d'entrée : tournez en local.
3. **`sqlite3` indisponible dans Pyodide :** exemples création/insertion/requête du scraper-08 marqués « en local » ; exercices écrivent des chaînes SQL pour la notation.
4. **Exemples réseau impossibles :** code `requests` / `urllib` réel marqué « en local » (sockets limitées, CORS/origine). La notation n'utilise que chaînes locales et logique pure.
5. **Limites threads/processus :** pas de vrai multithreading/multiprocessing ; exemples `threading` marqués « en local » ; `async/await` pleinement supporté.
6. **Pas de synchro auto inter-appareils :** pas de compte/cloud ; migration manuelle par export/import (brouillons inclus).
7. **matplotlib ne tourne pas :** trop gros, rendu différent ; exemples tracés marqués « en local » ; la notation teste seulement la préparation des données de graphique (groupes, bacs, N/N-1), pur pandas.
8. **Progression locale :** `localStorage` ; changer de navigateur/vider le cache/changer d'appareil la perd ; exportez régulièrement un JSON.
9. **Notation par assertions, pas sandbox :** script et code utilisateur partagent l'espace ; l'utilisateur pourrait théoriquement réécrire les variables. Site d'apprentissage, pas système d'examen.
10. **Pas de compte, classement, backend :** statique pour site personnel ; toute logique dans le navigateur.
11. **Premier chargement lent :** démarrage à froid Pyodide 5–20 s (plus sur mauvais réseau) ; normal ; la page affiche l'état.
12. **30 s max par run :** dans un Worker ; au-delà, arrêt forcé avec message « boucle infinie ou calcul trop long ». Protège la page ; l'exercice normal est bien en dessous. Calculs plus longs : à découper ou en local.
13. **Fenêtres et son Pygame :** cours navigateur sur Surface hors écran, notables auto ; `display.set_mode()`, événements clavier/souris réels et audio nécessitent `pygame-ce` local.
14. **Mobile :** responsive (sidebar repliée <1080 px, une colonne <720 px), mais coder sur téléphone est limité ; privilégiez le bureau.

---

## 8. Carte du contenu

| Section | Leçons | Chapitres représentatifs |
| --- | --- | --- |
| Bases de Python | 14 | Installation & premier programme / List & Tuple / Fonctions / POO / fichiers & json-csv |
| Perfectionnement | 13 | Méthodes magiques / métaclasses / threads & processus / décorateurs / dataclass / async-await |
| Ingénierie & publication | 6 | pyproject.toml / ruff / pytest / logging / packaging vers PyPI |
| Web scraping | 11 | Frontières de conformité / BeautifulSoup / pagination & backoff / API / sqlite3 / projet complet |
| Analyse de données | 10 | DataFrame / filtrage / nettoyage / pivot / fusion / visualisation / deux projets complets |
| Pygame | 12 | Surface / dessin / HUD texte / sprites / collision / animation / cartes tuiles / jeu de pièces |
