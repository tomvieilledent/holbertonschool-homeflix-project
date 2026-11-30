# Enregistrement des plans de la vidéo

`record-demo.mjs` filme les démos du site et les plans de l'application, contre la pile HomeFlix démarrée. Ce n'est pas un test : la CI ne le lance pas.

## Avant de lancer

1. Films : `./scripts/fetch-demo-media.sh --all`, puis sortez Sintel de `homeflix/demo-media/` (il doit arriver par le téléchargement P2P).
2. Pile remise à zéro : `./scripts/reset-demo.sh --yes` (depuis `homeflix/`). Il écrit `homeflix/.demo-credentials`, que le script lit.
3. Dépendances, une fois : `cd homeflix/e2e && npm ci && npx playwright install chromium`.

## Lancer

Depuis `homeflix/e2e` :

```bash
node video/record-demo.mjs                      # toutes les scènes (admin en dernier, il télécharge Sintel)
node video/record-demo.mjs famille accueil      # seulement certaines scènes
```

La voix off appelle les profils Momo et Bob : le script renomme Alice en Momo avant de filmer. Pour d'autres noms :

```bash
DEMO_PROFILE_A=Léa DEMO_PROFILE_B=Hugo node video/record-demo.mjs
```

Autres réglages : `DEMO_FILM` (film repris et ajouté à « Ma liste », défaut `Big Buck Bunny`), `DEMO_SEARCH` (défaut `Tears`), `DEMO_GENRE` (défaut `Animation`), `DEMO_NEW_ACCOUNT` (compte créé par l'admin, défaut `mamie-jo`).

La scène `admin` crée un compte et lance un vrai téléchargement : refaites un reset avant de la rejouer.

## Ce qui est produit (`video/out/`, ignoré par Git)

| Fichier | Plan du script |
| --- | --- |
| `1-3_demo_famille.webm` | Séquence 1.3 (son début sert aussi au plan 5, « Qui regarde ? ») |
| `1-4_demo_admin.webm` | Séquence 1.4 (l'attente du téléchargement est à accélérer au montage) |
| `p04_logo_intro.webm` | Plan 4, animation du logo |
| `p03-p06_accueil.webm` | Plans 3 et 6, accueil |
| `p21_lecteur.webm` et `p21_reponses_flux.json` | Plan 21 : lecture, et les réponses 206 sans l'adresse du flux |
| `p17_carte_*.png` | Plan 17 : la même carte encadrée sur trois écrans |
| `p20_stockage.json` | Plan 20 : contenu du stockage du navigateur |

Vidéos en 1600×900, agrandies en 1080p au montage (textes plus gros qu'en 1920 natif) ; captures PNG en 1920×1080. Un curseur orange rend la souris visible. Aucun mot de passe n'apparaît en clair : les champs sont masqués et le mot de passe n'est jamais écrit dans la console.
