# Applis à télécharger

Les trois applis ouvrent le site dans leur propre fenêtre : une mise à jour du
site suffit, il n'y a rien à refabriquer.

- `windows/` (Tauri) et `mac/` (Swift) : fabriquées, essayées et publiées dans
  « Releases » par `.github/workflows/applis.yml` dès que ce dossier change.
- `android/` : fabriquée avec `construire.sh` et la clé de signature d'Emmanuel
  (jamais dans le dépôt), puis copiée dans `telecharger/`. Toujours la même clé,
  sinon Android refuse la mise à jour. Augmenter `versionCode` à chaque version.
- Images et résultats des essais : branche `captures-applis`.
- Côté site : `source/uni/natif.js` et `source/uni/installer.html`.
