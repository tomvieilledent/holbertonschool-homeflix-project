#!/bin/bash
# Télécharge les films de démonstration (Blender Foundation, licences Creative Commons Attribution),
# vérifie leur intégrité, les remuxe avec les métadonnées au début (faststart)
# et les dépose dans homeflix/demo-media/. Sources et licences : docs/legal/DEMO_MEDIA.md
#
#   ./scripts/fetch-demo-media.sh         # Sintel et Big Buck Bunny (environ 250 Mo)
#   ./scripts/fetch-demo-media.sh --all   # plus Elephants Dream, Tears of Steel et Caminandes (environ 830 Mo de plus)
#
# Prérequis : curl, unzip, ffmpeg, ffprobe, sha256sum.
set -euo pipefail

all=0
case "$#:${1:-}" in
  0:) ;;
  1:--all) all=1 ;;
  1:-h | 1:--help) sed -n '2,10p' "$0"; exit 0 ;;
  *) echo "Option inconnue : $* (voir --help)" >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."
OUT_DIR="demo-media"

for cmd in curl unzip ffmpeg ffprobe sha256sum; do
  command -v "$cmd" >/dev/null || { echo "Commande manquante : $cmd" >&2; exit 1; }
done

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT_DIR"

# Par défaut : tous les flux, sans réencodage.
COPY_ALL="-map 0 -c copy"

# fetch_film <nom de sortie> <url> <sha256 du fichier téléchargé> [fichier à extraire du zip] [flux et codecs ffmpeg]
fetch_film() {
  local out="$OUT_DIR/$1" url="$2" sha="$3" inner="${4:-}" streams="${5:-$COPY_ALL}"
  local dl="$TMP/$1.download" src

  if [ -e "$out" ]; then
    echo "$out existe déjà, ignoré (supprimez-le pour le recréer)."
    return 0
  fi

  echo "Téléchargement de $1…"
  curl -fL --retry 3 -sS -o "$dl" "$url"

  echo "Vérification de l'intégrité…"
  echo "$sha  $dl" | sha256sum -c -

  if [ -n "$inner" ]; then
    unzip -q -o "$dl" "$inner" -d "$TMP/$1.unzipped"
    src="$TMP/$1.unzipped/$inner"
  else
    src="$dl"
  fi

  echo "Remux avec faststart…"
  # shellcheck disable=SC2086 # les options de flux sont volontairement séparées en plusieurs arguments
  ffmpeg -v error -y -i "$src" $streams -movflags +faststart -f mp4 "$out"

  local codecs
  codecs="$(ffprobe -v error -show_entries stream=codec_name -of csv=p=0 "$out" | tr '\n' ' ')"
  case "$codecs" in
    *h264*aac*|*aac*h264*) echo "OK : $codecs" ;;
    *) echo "Codecs inattendus : $codecs" >&2; rm -f "$out"; exit 1 ;;
  esac
}

# Sintel (2010) — miroir listé sur https://durian.blender.org/download/
fetch_film sintel-2010-1024.mp4 \
  "http://peach.themazzone.com/durian/movies/sintel-1024-surround.mp4" \
  "1dc6f2ca9762dfcc7d1b1843129a3e4f351d1fe935dea2241c7b359c11ebc1d8"

# Big Buck Bunny (2008) — site officiel download.blender.org (archive zip)
fetch_film big-buck-bunny-2008-640.mp4 \
  "https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_640x360.m4v.zip" \
  "7118242b6728d40c871479c5b3c0f0fb27d748089df15d7f1b469f297c74a2d6" \
  "BigBuckBunny_640x360.m4v"

if [ "$all" = 1 ]; then
  # Une piste vidéo et une piste audio : les fichiers .mov ont d'autres pistes qu'un MP4 n'accepte pas toujours.
  VIDEO_AUDIO="-map 0:v:0 -map 0:a:0"

  # Elephants Dream (2006), CC BY 2.5 — site officiel download.blender.org
  fetch_film elephants-dream-2006-1024.mp4 \
    "https://download.blender.org/ED/elephantsdream-1024-h264-st-aac.mov" \
    "a462c56d921fb24bbdde02470b34ee4ca8e866bde938090791e13207db39136c" \
    "" "$VIDEO_AUDIO -c copy"

  # Tears of Steel (2012), CC BY 3.0 — site officiel. Son en MP3 à la source : converti en AAC, image intacte.
  fetch_film tears-of-steel-2012-720.mp4 \
    "https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov" \
    "efa9062d9cdb7a338e40ad530dfdf234806743f29ae6a1a136b97ece4e588e8f" \
    "" "$VIDEO_AUDIO -c:v copy -c:a aac -b:a 192k"

  # Caminandes : Gran Dillama (2013), CC BY 3.0 — site officiel download.blender.org (archive zip)
  fetch_film caminandes-gran-dillama-2013-1080.mp4 \
    "https://download.blender.org/demo/movies/caminandes_gran_dillama.mp4.zip" \
    "2e54abfb18dcb0a25d41e7b5d97fd51b226cec58d2fbcad101cf6deecea8c48b" \
    "caminandes_gran_dillama.mp4" "$VIDEO_AUDIO -c copy"
fi

echo "Films prêts dans homeflix/$OUT_DIR/"
