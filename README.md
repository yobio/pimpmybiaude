# PimpMyBiaude

Éditeur de mockups de biaude (blouse) : on dessine sur les pièces de tissu à plat ou directement sur le mockup, face ou Zdal, puis on exporte les pièces à l'échelle 1:1 pour les décalquer.

## Lancer en local

Il faut un petit serveur (un `index.html` ouvert directement ne peut pas exporter les images) :

```
npm start            # ou : python3 -m http.server 8000
```

Puis ouvrir l'adresse affichée. Aucune dépendance, pas de build.

## Organisation

| Fichier | Rôle |
|---|---|
| `index.html`, `css/style.css` | Interface (thème grenat et blanc) |
| `js/pieces.js` | Patrons à plat et **calage** sur les photos du mockup |
| `js/state.js` | Calques, mode, outil courant |
| `js/texture.js` | Teinture, calques, découpe, moütarde (bucque et num's) |
| `js/geometry.js` | Maillage et conversions à plat <-> mockup |
| `js/render.js` | Rendu du canvas |
| `js/tools.js` | Pinceau, gomme, curseur, forme, ciseaux |
| `js/ui.js`, `js/export.js`, `js/main.js` | Panneaux, export SVG, démarrage |
| `assets/img` | Photos du mockup (face et Zdal), détourées |
| `assets/patrons/Biaude_T2.svg` | Patron exact du Zdal en T2 |
| `assets/source` | Photos d'origine (non utilisées par l'appli) |

Les scripts sont chargés dans l'ordre par `index.html` et partagent le même espace global.

## Calage (mapping patron -> photo)

Chaque pièce de `P` dans `js/pieces.js` est décrite par des lignes `[y à plat, x gauche, x droit, x/y gauche sur la photo, x/y droit sur la photo]`. Pour affiner : déformer le contour de la pièce sur la photo dans Inkscape **sans ajouter ni supprimer de nœuds**, puis reporter les points dans ces lignes.

## À faire
- [ ] Pouvoir retourner les imags et les agrandir en Ctrl + coin en mode nominal
- [ ] Dimensions exactes des pièces autres que le Zdal
- [ ] Choix de la taille (T2 pour l'instant)
- [ ] Sauvegarde du projet et annulation (contrôle Z)
- [ ] Découpe des exports en pages A4

## Licences

Vérifier la licence de la police Cloister Black et les droits des photos avant de rendre le dépôt public.
