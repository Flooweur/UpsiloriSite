# Upsilori

Un gâteau en 3D, deux bougies et un petit coin du Web à personnaliser.

## Modifier le site

Ouvre ce dossier dans Claude Code. Les textes et la couleur du gâteau sont dans [site.js](site.js). Passe `birthday` à `false` pour garder le décor et le lapin sans la surprise d’anniversaire. Le texte d’accueil sera alors celui de `intro`.

- [src/cake.js](src/cake.js) dessine le gâteau en Three.js.
- [src/main.js](src/main.js) gère les interactions, le son et la lettre.
- [src/style.css](src/style.css) et [index.html](index.html) définissent la mise en page.
- [public](public/) contient le paysage, l’icône et les deux images de secours pour les appareils sans WebGL.

Exemple de demande pour Claude Code

> Remplace le message d’accueil dans site.js et change le glaçage en vert menthe. Montre-moi le résultat sur mobile et sur ordinateur avant de publier.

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

Après une modification du modèle 3D, lance `node capture.mjs` après la compilation pour régénérer les images de secours. Vérifie les aperçus dans `test-results/` et relance la compilation.

Chaque envoi sur `main` lance les tests puis publie automatiquement les fichiers de `dist/` si les tests réussissent. Les autres branches et les demandes de fusion sont testées sans publication. Consulte [Actions](../../actions) pour suivre le déploiement. Pour revenir en arrière, annule le commit avec `git revert`, puis pousse le nouveau commit.

## Le petit mot

Le serveur fournit `/message.txt` en texte brut. Le fichier est **public sur le site** et reste hors du dépôt. Sa dernière ligne sert de signature si le texte a plusieurs lignes. Les messages courts apparaissent directement sur la page. L’enveloppe ouvre la lettre complète et le bouton de vœu la révèle après avoir soufflé les bougies.

Ne mets jamais le message dans `public/` ni dans le code. En local, crée un fichier `message.txt` à la racine pour le tester avec Vite. Le déploiement du site ne remplace jamais le message. Pour le retirer complètement, l’administrateur doit aussi vider le fichier sur le serveur.

## Hébergement

Caddy sert les fichiers statiques en lecture seule. La configuration active fait partie du déploiement de WikiWar. L’environnement GitHub `production` est limité à la branche `main`. Il contient `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS` et `DEPLOY_KEY`. La clé dédiée autorise uniquement les transferts rsync vers le dossier du site. La variable de dépôt `DEPLOY_ENABLED` doit valoir `true`. Aucun accès au serveur n’est nécessaire pour modifier le code.

Les polices sont hébergées localement. Le paysage est une création générée pour ce site. Les effets sonores sont synthétisés dans le navigateur.
