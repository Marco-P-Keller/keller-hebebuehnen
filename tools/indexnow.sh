#!/bin/sh
# Meldet geänderte Seiten an IndexNow (api.indexnow.org). Das Protokoll nutzen Bing, Yandex, Seznam,
# Naver und Yep; über Bing profitieren auch DuckDuckGo, Yahoo und Ecosia. Google nimmt NICHT teil –
# dafür ist die Google Search Console da (siehe README, Abschnitt «Auffindbarkeit»).
#
# Aufruf (macht tools/deploy-live.sh nach dem Push):
#   sh tools/indexnow.sh <Datei mit einer URL pro Zeile> <Ordner der Live-Ablage>
#
# Wartet zuerst, bis GitHub Pages den neuen Stand ausliefert (Schlüsseldatei und erste geänderte Seite),
# damit die Suchmaschinen nicht den alten Stand abholen. Bricht nie den Deploy ab. Was nicht gemeldet
# werden konnte, bleibt in <Live-Ablage>/.git/indexnow-offen.txt und wird beim nächsten Deploy nachgeholt.
set -u
LIST="${1:-}"
LIVE_DIR="${2:-../keller-hebebuehnen-website}"
HOST="keller-hebebuehnen.ch"
SITE="https://$HOST/"
KEY="$(sed -n "s/^const INDEXNOW_KEY = '\([A-Za-z0-9-]*\)';.*/\1/p" "$(dirname "$0")/build-v21.js")"

PENDING="$LIVE_DIR/.git/indexnow-offen.txt"
WORK="$(mktemp)"
trap 'rm -f "$WORK"' EXIT
# diese Seiten zuerst, dann noch offene aus früheren Deploys; ohne Doppelte
{ [ -n "$LIST" ] && [ -f "$LIST" ] && cat "$LIST"; [ -f "$PENDING" ] && cat "$PENDING"; } | grep . | awk '!seen[$0]++' > "$WORK"
if [ ! -s "$WORK" ]; then echo "IndexNow: keine geänderten Seiten, nichts gemeldet."; exit 0; fi
if [ -z "$KEY" ]; then echo "IndexNow: Schlüssel nicht gefunden (INDEXNOW_KEY in tools/build-v21.js)."; exit 0; fi
keep() { cp "$WORK" "$PENDING"; echo "IndexNow: $1 Die Liste bleibt in $PENDING und wird beim nächsten Deploy nachgeholt."; exit 0; }

N="$(grep -c . "$WORK")"
FIRST="$(sed -n 1p "$WORK")"
FILE="$LIVE_DIR/${FIRST#"$SITE"}index.html"

# Warten, bis der neue Stand online ist (höchstens 5 Minuten)
i=0
while :; do
  okKey=0; okPage=0
  [ "$(curl -s --max-time 15 "${SITE}${KEY}.txt")" = "$KEY" ] && okKey=1
  if [ -f "$FILE" ]; then
    curl -s --compressed --max-time 15 "$FIRST" | cmp -s - "$FILE" && okPage=1
  else
    okPage=1
  fi
  [ $okKey = 1 ] && [ $okPage = 1 ] && break
  i=$((i + 1))
  [ $i -ge 30 ] && keep "Neuer Stand nach 5 Minuten noch nicht online, nichts gemeldet." 
  sleep 10
done

BODY="$(node -e '
  const fs = require("fs");
  const [file, host, key] = process.argv.slice(1);
  const urlList = fs.readFileSync(file, "utf8").split("\n").map(s => s.trim()).filter(Boolean);
  process.stdout.write(JSON.stringify({ host, key, keyLocation: "https://" + host + "/" + key + ".txt", urlList }));
' "$WORK" "$HOST" "$KEY")"

CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 -X POST \
  -H 'Content-Type: application/json; charset=utf-8' --data "$BODY" https://api.indexnow.org/indexnow)"
case "$CODE" in
  200|202) rm -f "$PENDING"; echo "IndexNow: $N Seite(n) gemeldet (HTTP $CODE)." ;;
  *)       keep "Nicht angenommen (HTTP $CODE; 403 = Schlüssel ungültig, 422 = URL passt nicht zur Domain, 429 = zu oft gemeldet)." ;;
esac
exit 0
