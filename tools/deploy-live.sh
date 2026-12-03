#!/bin/sh
# Veröffentlicht Version 21 als Website unter https://keller-hebebuehnen.ch/
#
# Baut die Seiten mit LIVE=1 (ohne noindex, mit Canonical, Sitemap, robots.txt,
# CNAME) in die eigene Ablage «keller-hebebuehnen-website» und pusht sie dort
# auf main. GitHub Pages liefert sie danach unter der Domain aus.
#
# Aufruf aus dem Projektordner:  sh tools/deploy-live.sh "Kurze Beschreibung"
set -e
cd "$(dirname "$0")/.."

REMOTE="https://github.com/Marco-P-Keller/keller-hebebuehnen-website.git"
SITE="https://keller-hebebuehnen.ch/"
LIVE_DIR="${LIVE_DIR:-../keller-hebebuehnen-website}"

[ -d "$LIVE_DIR/.git" ] || git clone "$REMOTE" "$LIVE_DIR"

# Sicherung: nur in der richtigen Ablage aufräumen
case "$(git -C "$LIVE_DIR" remote get-url origin)" in
  *keller-hebebuehnen-website*) ;;
  *) echo "Abbruch: $LIVE_DIR ist nicht die Ablage keller-hebebuehnen-website." >&2; exit 1 ;;
esac

# Stand von GitHub holen (GitHub selbst kann z. B. die Datei CNAME ändern)
git -C "$LIVE_DIR" pull -q --ff-only origin main 2>/dev/null || true

# Alte erzeugte Dateien entfernen, damit gelöschte Seiten nicht liegen bleiben
find "$LIVE_DIR" -mindepth 1 -maxdepth 1 ! -name .git ! -name README.md -exec rm -rf {} +

LIVE=1 SITE="$SITE" OUT="$LIVE_DIR" node tools/build-v21.js

cd "$LIVE_DIR"
git add -A
if git diff --cached --quiet; then
  echo "Keine Änderungen an der Website."
  exit 0
fi
git commit -q -m "${1:-Website aktualisiert}"
git push -q origin HEAD:main
echo "Veröffentlicht: $SITE"
