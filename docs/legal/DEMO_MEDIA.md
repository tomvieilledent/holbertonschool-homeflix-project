# Médias de démonstration et licences

Ce document décrit les films utilisés pour démontrer HomeFlix, leur licence, la preuve de nos droits et la façon de les récupérer. **Les fichiers vidéo ne sont pas committés** : ils se téléchargent avec un script qui vérifie leur intégrité.

> Dernière vérification des sources : 2026-11-16 (*Sintel*, *Big Buck Bunny*) et 2026-11-28 ([films supplémentaires](#films-supplémentaires-option---all)). Les extraits de licence cités ci-dessous viennent des pages officielles de Blender. Avant la soutenance, rouvrir les pages et conserver une capture (voir « Preuves à conserver »).

## Pourquoi deux films

Un seul titre ne permet pas de démontrer la recherche par titre, le filtre par genre, ni des favoris et une progression séparés entre deux profils. Les deux films sont de genres différents (fantastique et comédie familiale) et de durées différentes.

## Les films

| | *Sintel* (2010) | *Big Buck Bunny* (2008) |
|---|---|---|
| Genre | Fantastique, animation | Comédie familiale, animation |
| Auteur | Blender Foundation (projet Durian) | Blender Foundation (projet Peach) |
| Licence | Creative Commons Attribution 3.0 (CC BY 3.0) | Creative Commons Attribution 3.0 (CC BY 3.0) |
| Page officielle (licence) | https://durian.blender.org/about/ | https://peach.blender.org/about/ |
| Page officielle (attribution) | https://durian.blender.org/sharing/ | https://peach.blender.org/about/ |
| Page officielle (téléchargement) | https://durian.blender.org/download/ | https://peach.blender.org/download/ |
| Fichier source | `sintel-1024-surround.mp4` (« Original render, 2k cinema release version ») | `BigBuckBunny_640x360.m4v.zip` |
| URL de téléchargement | http://peach.themazzone.com/durian/movies/sintel-1024-surround.mp4 (miroir listé sur la page officielle) | https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_640x360.m4v.zip (site officiel) |
| Taille du fichier téléchargé | 129 241 752 octets | 121 284 117 octets |
| SHA-256 du fichier téléchargé | `1dc6f2ca9762dfcc7d1b1843129a3e4f351d1fe935dea2241c7b359c11ebc1d8` | `7118242b6728d40c871479c5b3c0f0fb27d748089df15d7f1b469f297c74a2d6` |
| Fichier produit | `sintel-2010-1024.mp4` | `big-buck-bunny-2008-640.mp4` |

Texte de la licence : https://creativecommons.org/licenses/by/3.0/. Les sommes SHA-256 ont été calculées le 2026-11-16.

## Droits : reproduction et redistribution

Le sujet exige de vérifier à la fois la **reproduction** et la **redistribution**. Les pages officielles indiquent :

- Les deux films sont « licensed under the Creative Commons Attribution 3.0 license ».
- « You can freely reuse and distribute this content, also commercially, for as long you provide a proper attribution. » (pages officielles de Blender)
- Pour une rediffusion du film entier : conserver le générique complet, qui est inclus dans les fichiers.

Conclusion : la reproduction (copie sur le serveur de démonstration, lecture) et la redistribution (partage pair-à-pair, voir [`P2P_DEMO.md`](P2P_DEMO.md)) sont permises, à condition de **citer l'attribution** et de **conserver le générique**.

> Cette conclusion s'applique à ces deux films. Les [trois films supplémentaires](#films-supplémentaires-option---all) ont leur propre vérification. Elle ne dispense pas de vérifier les droits de tout autre fichier utilisé dans HomeFlix.

## Attributions à afficher

> *Sintel* © copyright Blender Foundation | durian.blender.org, licence CC BY 3.0.
>
> *Big Buck Bunny* (c) copyright 2008, Blender Foundation / www.bigbuckbunny.org, licence CC BY 3.0.

Elles figurent dans cette documentation et doivent apparaître à l'écran de démonstration (page de détail de chaque film) et dans la note de droits d'auteur (issue #100).

## Modification

Chaque fichier est **remuxé** sans réencodage (`ffmpeg -c copy -movflags +faststart`) pour placer ses métadonnées au début du fichier, ce qui permet de lire et de se déplacer dans la vidéo avant la fin du téléchargement (utile pour HTTP Range). Les flux vidéo et audio restent identiques à ceux de la source. Pour *Big Buck Bunny*, le fichier est en plus extrait de son archive zip.

## Caractéristiques techniques

Mesurées avec `ffprobe` sur les fichiers téléchargés :

| Élément | Sintel | Big Buck Bunny |
|---|---|---|
| Conteneur | MP4 | MP4 (extension `.m4v` à la source) |
| Vidéo | H.264 High, 1024×436, `yuv420p` | H.264 Constrained Baseline, 640×359 |
| Audio | AAC-LC, 48 kHz, 6 canaux (5.1) | AAC-LC, 44,1 kHz, stéréo |
| Durée | 888 s (14 min 48 s) | 596 s (9 min 56 s) |
| Taille après remux | ≈ 129 Mo | ≈ 121 Mo |
| Métadonnées (`moov`) | à la fin à la source, au début après remux | déjà au début |

C'est le format supporté par HomeFlix : **MP4 H.264 / AAC**.

## Obtenir les fichiers

```bash
./homeflix/scripts/fetch-demo-media.sh
```

Le script télécharge chaque source, **vérifie son SHA-256**, extrait l'archive si besoin, remuxe avec `faststart`, vérifie les codecs, et dépose les fichiers dans `homeflix/demo-media/`. Un fichier déjà présent est ignoré. Prérequis : `curl`, `unzip`, `ffmpeg`, `ffprobe`, `sha256sum`. Le dossier `homeflix/demo-media/` est ignoré par Git.

## Limites et points d'attention

- **Sintel : le miroir est un site tiers.** Le MP4 n'est pas hébergé sur `download.blender.org` (qui propose du MKV) mais sur un miroir cité par la page officielle. Deux autres miroirs listés étaient injoignables ou en erreur 404 le 2026-11-16. L'intégrité est garantie par le SHA-256 que nous avons calculé, non par une somme officielle de Blender. Plan B : télécharger le MKV officiel (`https://download.blender.org/durian/movies/`, somme MD5 fournie) et le convertir en MP4 H.264/AAC avec `ffmpeg`.
- **Big Buck Bunny** est téléchargé depuis le site officiel de Blender ; la page de téléchargement indique elle-même que ses liens datent de 2008 et peuvent avoir expiré. Le lien était valide le 2026-11-16.
- L'audio de Sintel est en 5.1 : certains navigateurs ou appareils le rabattent en stéréo. Le son a été vérifié sur la machine de développement ; à contrôler sur chaque machine de démonstration avant la soutenance.
- Ces fichiers servent à la **lecture locale**. Le fichier du **téléchargement pair-à-pair** de la démo (torrent, infohash, seeders, test de téléchargement) est documenté dans [`P2P_DEMO.md`](P2P_DEMO.md) : c'est le même MP4 de *Sintel* (même SHA-256).

## Preuves conservées

Captures datées du 2026-11-16, dans [`evidence/`](evidence/). Chaque capture montre l'URL de la page officielle.

| Film | Preuve | Fichier |
|---|---|---|
| Sintel | Licence CC BY 3.0 (« you can share and show the movie freely, for as long you include the credit scroll ») | [2026-11-16_sintel-about.png](evidence/2026-11-16_sintel-about.png) |
| Sintel | Licence, redistribution autorisée (« freely reuse and distribute this content, also commercially ») et attribution | [2026-11-16_sintel-sharing.png](evidence/2026-11-16_sintel-sharing.png) |
| Sintel | Lien du fichier MP4 utilisé (1024 × 436, 123 Mo) | [2026-11-16_sintel-download.png](evidence/2026-11-16_sintel-download.png) |
| Big Buck Bunny | Licence CC BY 3.0, redistribution autorisée et cas d'attribution | [2026-11-16_bbb-about.png](evidence/2026-11-16_bbb-about.png) |
| Big Buck Bunny | Page de téléchargement : dossier officiel utilisé, badge CC BY | [2026-11-16_bbb-download.png](evidence/2026-11-16_bbb-download.png) |

Vérifications de lecture (Chrome et Firefox sous Windows, avec le son et le déplacement dans la vidéo) :

| Film | Chrome | Firefox |
|---|---|---|
| Sintel | [capture](evidence/2026-11-16_playback-sintel-chrome.png) | [capture](evidence/2026-11-16_playback-sintel-firefox.png) |
| Big Buck Bunny | [capture](evidence/2026-11-16_playback-bbb-chrome.png) | [capture](evidence/2026-11-16_playback-bbb-firefox.png) |

## Films supplémentaires (option `--all`)

Pour une bibliothèque de démonstration plus fournie (recherche, tri, plusieurs genres), le script peut ajouter trois films :

```bash
./homeflix/scripts/fetch-demo-media.sh --all
```

Sans l'option, seuls *Sintel* et *Big Buck Bunny* sont téléchargés : c'est ce qu'attendent le plan de recette et l'intégration continue.

| | *Elephants Dream* (2006) | *Tears of Steel* (2012) | *Caminandes : Gran Dillama* (2013) |
|---|---|---|---|
| Genre | Science-fiction, animation | Science-fiction | Comédie, animation |
| Auteur | Blender Foundation / Netherlands Media Art Institute (projet Orange) | Blender Foundation (projet Mango) | Blender Foundation (Blender Institute) |
| Licence | CC BY 2.5 | CC BY 3.0 | CC BY 3.0 |
| Où la licence est écrite | https://orange.blender.org/blog/creative-commons-license-2/ | https://mango.blender.org/about/ et https://mango.blender.org/sharing/ | Générique de fin du film |
| URL de téléchargement (site officiel) | https://download.blender.org/ED/elephantsdream-1024-h264-st-aac.mov | https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov | https://download.blender.org/demo/movies/caminandes_gran_dillama.mp4.zip |
| Taille du fichier téléchargé | 326 632 467 octets | 372 178 639 octets | 125 632 282 octets |
| SHA-256 du fichier téléchargé | `a462c56d921fb24bbdde02470b34ee4ca8e866bde938090791e13207db39136c` | `efa9062d9cdb7a338e40ad530dfdf234806743f29ae6a1a136b97ece4e588e8f` | `2e54abfb18dcb0a25d41e7b5d97fd51b226cec58d2fbcad101cf6deecea8c48b` |
| Fichier produit | `elephants-dream-2006-1024.mp4` | `tears-of-steel-2012-720.mp4` | `caminandes-gran-dillama-2013-1080.mp4` |
| Vidéo | H.264 Main, 1024×576 | H.264 Main, 1280×534 | H.264 High, 1920×1080 |
| Audio | AAC-LC, 48 kHz, stéréo | AAC-LC, 44,1 kHz, stéréo (converti) | AAC-LC, 48 kHz, stéréo |
| Durée | 658 s (10 min 58 s) | 734 s (12 min 14 s) | 146 s (2 min 26 s) |

Textes des licences : https://creativecommons.org/licenses/by/2.5/ et https://creativecommons.org/licenses/by/3.0/. Les sommes SHA-256 ont été calculées le 2026-11-28.

**Droits.** Les pages d'*Elephants Dream* et de *Tears of Steel* indiquent « you can freely reuse and distribute this content, also commercially, for as long you provide a proper attribution ». Le générique de *Caminandes* indique « Released under Creative Commons Attribution 3.0 » : la preuve est le film lui-même, aucune page de licence dédiée n'a été retenue. Les logos et les marques sont exclus, ainsi que les bandes originales publiées à part sous d'autres licences : HomeFlix n'en utilise aucun.

**Attributions à afficher** (description de chaque film, posée par `reset-demo.sh`) :

> *Elephants Dream* (c) copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org, licence CC BY 2.5.
>
> *Tears of Steel* (CC) Blender Foundation | mango.blender.org, licence CC BY 3.0.
>
> *Caminandes : Gran Dillama* © Blender Foundation | www.caminandes.org, licence CC BY 3.0.

**Modifications.** Comme les deux autres films, les fichiers sont placés en MP4 avec les métadonnées au début ; seules la piste vidéo et la piste audio sont gardées. *Elephants Dream* et *Caminandes* ne sont pas réencodés. Le son de *Tears of Steel*, en MP3 à la source, est **converti en AAC** (192 kb/s), son image reste intacte ; la description du film le signale. *Caminandes* est extrait de son archive zip.

**Preuves** (captures automatisées du 2026-11-28 ; le bandeau jaune portant la date et l'URL est ajouté par le script de capture) :

| Film | Preuve | Fichier |
|---|---|---|
| Elephants Dream | Licence et attribution | [2026-11-28_elephants-dream-licence.png](evidence/2026-11-28_elephants-dream-licence.png) |
| Elephants Dream | Dossier officiel de téléchargement | [2026-11-28_elephants-dream-download.png](evidence/2026-11-28_elephants-dream-download.png) |
| Tears of Steel | Licence CC BY 3.0 | [2026-11-28_tears-of-steel-about.png](evidence/2026-11-28_tears-of-steel-about.png) |
| Tears of Steel | Redistribution et attribution | [2026-11-28_tears-of-steel-sharing.png](evidence/2026-11-28_tears-of-steel-sharing.png) |
| Tears of Steel | Dossier officiel de téléchargement | [2026-11-28_tears-of-steel-download.png](evidence/2026-11-28_tears-of-steel-download.png) |
| Caminandes | Dossier officiel de téléchargement | [2026-11-28_caminandes-download.png](evidence/2026-11-28_caminandes-download.png) |
| Caminandes | Image du générique de fin portant la licence | [2026-11-28_caminandes-generique.png](evidence/2026-11-28_caminandes-generique.png) |

**Lecture.** Vérifiée le 2026-11-28 par un test automatisé sous Linux (Chromium et Firefox) : la lecture avance à partir du milieu et le son est décodé. Le son n'a pas été écouté et ces trois films n'ont pas été vérifiés sous Windows.
