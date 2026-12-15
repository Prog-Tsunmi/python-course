# Politique de sécurité

**Langue :** [English](./SECURITY.en.md) · [Français](./SECURITY.fr.md) · [Español](./SECURITY.es.md) · [粵語](./SECURITY.yue.md) · [中文](./SECURITY.md)

## Versions prises en charge

| Version | Statut | Remarques |
| --- | --- | --- |
| 1.9.x | ✅ Rapports de vulnérabilités acceptés | Site en ligne et APK actuels |
| ≤ 1.8.x | ❌ Plus maintenu | Veuillez passer à 1.9.x |

Le site est publié via GitHub Pages ; l'APK est publié via GitHub Releases. Les caches hors ligne des anciennes versions sont remplacés automatiquement par le Service Worker — aucune action manuelle nécessaire.

## Comment signaler une vulnérabilité

**N'ouvrez pas** d'Issue publique. Par ordre de préférence :

1. **Signalement privé de vulnérabilité GitHub** : `Security` du dépôt → `Report a vulnerability` (Private vulnerability reporting).
2. Si cette entrée n'est pas disponible, utilisez le contact indiqué sur la page `Security` du dépôt, avec un objet commençant par `[SECURITY]`.

Merci d'inclure autant que possible : version concernée / point d'entrée (web, PWA, APK, scripts de build), étapes de reproduction ou PoC minimal, analyse d'impact (divulgation d'information / altération / déni de service) et votre environnement (version du navigateur ou version Android).

**Délais de réponse** : accusé de réception sous 3 jours ouvrés, évaluation initiale sous 7 jours ouvrés ; après la publication du correctif, nous vous citerons dans les notes de Release (sauf demande d'anonymat).

## Frontières de sécurité (à lire en premier — cela évite un aller-retour)

**Ce projet est un site pédagogique, pas une frontière de sécurité.**

- **Le bac à sable de correction n'est pas un environnement isolé.** Les exercices s'exécutent dans Pyodide (CPython compilé en WebAssembly) au sein de votre propre processus navigateur. Il ne lit et n'écrit que le système de fichiers virtuel de la page et ne touche jamais votre disque réel ; cependant, **ne le considérez pas** comme un bac à sable pour exécuter du code tiers non fiable.
- **Les données d'apprentissage restent sur votre appareil.** Progression, notes, questions ratées, objectifs quotidiens, etc. sont tous stockés dans le `localStorage` / IndexedDB du navigateur, ou dans le répertoire privé de l'application dans l'APK. Il n'y a pas de compte et rien n'est envoyé à un serveur. Effacer les données du navigateur ou désinstaller l'application supprime tout — c'est le comportement voulu, pas un défaut.
- **L'APK est signé en mode debug.** L'APK des Releases est signé avec le keystore debug par défaut d'Android (`android:debuggable` à vrai) et vise le side-loading personnel et les tests internes. Il **ne convient pas** à une distribution publique ni au traitement de données sensibles.
- **Runtime tiers.** Le runtime Python (Pyodide) est chargé depuis jsDelivr à la version épinglée `v0.26.4`, avec bascule sur trois sources. Le SRI n'est pas appliqué actuellement (limité par le chargement en worker) ; c'est une exposition connue de la chaîne d'approvisionnement : si le CDN était compromis, le risque porte sur le runtime. Atténuations : le CSP du site n'autorise que l'origine jsDelivr, et les versions déjà téléchargées continuent de fonctionner depuis le cache hors ligne.
- **État du CSP.** `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-src 'none'` ; en revanche `script-src` doit conserver `'unsafe-eval'` et `'wasm-unsafe-eval'` (exigence stricte de Pyodide pour compiler Python), et `style-src` conserve `'unsafe-inline'`. Ce sont des compromis délibérés ; les rapports demandant de « supprimer eval » ne seront pas acceptés.
- **GitHub Pages n'envoie aucun en-tête de sécurité.** Les en-têtes `X-Content-Type-Options`, `Strict-Transport-Security` et `Content-Security-Policy` ne peuvent pas être définis ; la politique côté site ne s'applique que via la balise `<meta>` CSP de `index.html`.

## Hors périmètre

- Problèmes nécessitant un appareil rooté / jailbreaké.
- CVE publics des dépendances elles-mêmes (suivies par Dependabot ; les PR de mise à niveau sont les bienvenues).
- Exactitude du contenu, qualité des traductions et expérience UI des leçons → utilisez une Issue normale.
- Ingénierie sociale, accès physique ou attaques sur le compte GitHub lui-même.

## État du durcissement de la chaîne d'approvisionnement et du dépôt

- Les vulnérabilités des dépendances sont suivies à la fois par `npm audit` et Dependabot ; `@capacitor/*` ne met à jour que les correctifs — les versions majeures sont montées manuellement avec tests de régression.
- Les workflows sont par défaut en `contents: read` ; seul le job de release passe en `contents: write`. Toutes les actions tierces sont épinglées par SHA de commit ; les mises à jour arrivent uniquement via les PR Dependabot.
- CodeQL couvre `actions` / `javascript-typescript` / `python` avec la suite de requêtes `security-extended`.
- Avant de committer, lancez les vérifications locales d'intégrité de contenu et de syntaxe (voir `.github/workflows/ci.yml`).

## Licence

Ce projet utilise la Tsunmi Source Available License v3.5 (non OSI open-source) ; voir `LICENSE` à la racine du dépôt. La recherche de sécurité dans un cadre raisonnable est libre : vous pouvez tester sur **votre propre** déploiement ou copie locale, mais vous ne pouvez pas distribuer de versions modifiées sur cette base.

Copyright (c) 2026 tsunmi.
