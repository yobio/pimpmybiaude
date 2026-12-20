# PimpMyBiaude V1.2

Éditeur de mockups de biaude : on dessine sur les pièces de tissu à plat ou directement sur le mockup, face ou Zdal, puis on exporte les pièces à l'échelle 1:1 pour les décalquer.

## Lancer en local

Aucun serveur nécessaire : ouvrir `index.html` directement dans le navigateur (testé sous Chrome uniquement ; Firefox et Safari non testés).

## Mettre en ligne (GitHub Pages)

Settings → Pages → *Deploy from a branch* → `main` / `(root)`. Le fichier `.nojekyll` désactive Jekyll. Tous les chemins sont relatifs, le site fonctionne donc dans le sous-dossier `/pimpmybiaude/`. Attention : un site Pages est joignable par quiconque a l'adresse (les photos du mockup comprises).

## Utilisation

- **Annuler / rétablir** : Ctrl+Z, Ctrl+Maj+Z, Ctrl+Y (⌘ sur Mac), 100 étapes.
- **Projet** : « Enregistrer » (Ctrl/⌘+S) télécharge un fichier `.biaude` (c'est un zip : `project.json` + `images/` avec les fichiers d'origine, octet pour octet). « Ouvrir » le recharge ; l'historique d'annulation repart de zéro.
- **Fermeture de l'onglet** : une confirmation du navigateur apparaît s'il y a des modifications non enregistrées. Le texte du message est imposé par le navigateur et ne peut pas être personnalisé.
- **Images** : toujours proportionnelles (coins = agrandir, poignée = rotation, Maj = pas de 15°).
- **Export A4** : PDF multi-pages à 100 % (marges 10 mm, recouvrement 10 mm, repères de coupe, barre de contrôle de 100 mm à vérifier à la règle). Résolution plafonnée à 150 dpi et 16 Mpx par pièce (≈ 135 dpi pour le Zdal). Imprimer en « taille réelle », sans « ajuster à la page ».

## Organisation

| Fichier | Rôle |
|---|---|
| `index.html`, `css/style.css` | Interface (thème grenat et blanc) |
| `js/pieces.js` | Patrons à plat et **calage** sur les photos du mockup |
| `js/state.js` | Calques, mode, outil courant |
| `js/texture.js` | Teinture, calques, découpe, moütarde (bucque et num's) |
| `js/geometry.js` | Maillage et conversions à plat <-> mockup |
| `js/history.js` | Annuler / rétablir (Ctrl+Z, Ctrl+Maj+Z, Ctrl+Y) |
| `js/zip.js`, `js/project.js` | Fichier projet `.biaude` (zip), enregistrement, ouverture, garde-fou de fermeture |
| `js/pdf.js` | Écriture du PDF (export A4) |
| `js/colorpicker.js` | Sélecteur de couleur (design, palette, HSV, RGB, HSL, pipette) |
| `js/cut.js` | Découpe aux ciseaux (ligne de coupe, partie à retirer, annulation) |
| `js/render.js` | Rendu du canvas |
| `js/brush.js` | Pinceau : trait lissé à épaisseur variable (vitesse, pression du stylet) |
| `js/tools.js` | Pinceau, gomme, curseur, forme, ciseaux |
| `js/ui.js`, `js/export.js`, `js/main.js` | Panneaux, export SVG et A4, démarrage |
| `assets/img` | Photos du mockup (face et Zdal), détourées |
| `assets/patrons/Biaude_T2.svg` | Patron exact du Zdal en T2 |
| `assets/source` | Photos d'origine (non utilisées par l'appli) |

Les scripts sont chargés dans l'ordre par `index.html` et partagent le même espace global.

## Calage (mapping patron -> photo)

Chaque pièce de `P` dans `js/pieces.js` est décrite par des lignes `[y à plat, x gauche, x droit, x/y gauche sur la photo, x/y droit sur la photo]`. Pour affiner : déformer le contour de la pièce sur la photo dans Inkscape **sans ajouter ni supprimer de nœuds**, puis reporter les points dans ces lignes.

## À faire (tâches rangées par ordre de priorité)
- [x] Garde-fou de fermeture de l'onglet
- [x] Faire tourner les images et les agrandir sans déformation
- [x] Sauvegarde du projet (`.biaude`) et annulation
- [ ] Dimensions exactes des pièces autres que le Zdal : il faut le patron exact de chaque pièce (seul le Zdal a un SVG, `assets/patrons/Biaude_T2.svg`) ; les autres sont approximatives et ne sont pas inventées ici
- [ ] Choix de la taille : la taille est centralisée dans la constante `SIZE` (`js/pieces.js`, « T2 ») mais il manque les patrons des autres tailles
- [x] Découpe des exports en pages A4
