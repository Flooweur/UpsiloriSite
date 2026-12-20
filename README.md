# Upsilori

Une carte d’anniversaire en français. Le message s’affiche directement au centre de la page. Les bulles en Three.js restent immobiles si la réduction des animations est activée. La carte fonctionne aussi sans WebGL.

## Modifier le site

Ouvre ce dossier dans Claude Code. Le nom, le titre et l’option `bubbles` sont dans [site.js](site.js).

- [src/main.js](src/main.js) affiche le texte.
- [src/bubbles.js](src/bubbles.js) dessine les bulles en Three.js.
- [src/style.css](src/style.css) et [index.html](index.html) définissent la présentation.
- [public/aero-blue.jpg](public/aero-blue.jpg) vient du pack [Frutiger Aero Wallpapers](https://knightanni.itch.io/frutiger-aero-wallpapers) de KnightAnNi, sous [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Les polices Nunito et Great Vibes sont hébergées localement.

## Le message

Crée un fichier UTF-8 `message.txt` à la racine du projet. Pour ajouter une signature, place-la seule sur la dernière ligne. Si le fichier est vide, seul le titre apparaît. Enregistre le fichier puis actualise la page de développement pour voir les changements.

Le fichier reste hors du dépôt. Le serveur fournit `/message.txt` séparément, en texte brut. **Tout visiteur peut le lire.** Ne mets pas le message dans `public/` ni dans le code. L’administrateur du serveur peut le modifier ou le retirer sans redéployer le site.

## Tester et publier

Utilise Node.js 22.12 ou plus récent et npm.

```sh
npm ci
npm run dev
```

Ouvre l’adresse affichée par Vite. Pour vérifier la version de production, installe Chromium une fois puis lance les tests.

```sh
npx playwright install chromium --only-shell
npm run build
npm test
```

Chaque envoi sur `main` lance les tests puis publie automatiquement les fichiers de `dist/` si les tests réussissent. Les autres branches et les demandes de fusion sont testées sans publication. Après le transfert, le workflow compare les pages HTTPS de chaque domaine et les ressources principales avec la version compilée. Il vérifie également la disponibilité du message sans l’afficher. Consulte [Actions](https://github.com/Flooweur/UpsiloriSite/actions) pour suivre le déploiement. Pour revenir en arrière, annule le commit avec `git revert`, puis pousse le nouveau commit.

## Hébergement

Caddy sert les fichiers statiques en lecture seule. La configuration active fait partie du déploiement de WikiWar. L’environnement GitHub `production` est limité à la branche `main`. Il contient `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS` et `DEPLOY_KEY`. La clé dédiée autorise uniquement les transferts rsync vers le dossier du site. La variable de dépôt `DEPLOY_ENABLED` doit valoir `true`. Aucun accès au serveur n’est nécessaire pour modifier le code.
