# Keller Immo AG – Website Vermietung Hebebühnen

Dreizehn Entwürfe für die Vermietungs-Website der drei Hebebühnen (Manitou 180 ATJ, Manitou 160 ATJ, Hinowa Goldlift 14.70).

| Ordner | Entwurf |
|---|---|
| `version-1/` | Messlatte – hell, technisch, massstabsgetreue Maschinen mit Höhenlinie |
| `version-2/` | Feierabend – dunkle Abendszene, Bühne fährt beim Scrollen hoch, Anfrage in 3 Schritten |
| `version-3/` | Werkhof – Weiss/Waldgrün/Logo-Rot, aufklappbare Tafeln, Empfehlungs-Assistent |
| `version-4/` | Klarheit – Mischung aus 1 und 3, alles offen auf einer Seite |
| `version-5/` | Klarheit mit Fotos – Version 4 plus echte Einsatzfotos, Galerien, Lightbox. Fotos geprüft: nur aktuelle Flotte (180 ATJ und 160 ATJ rot, Goldlift); die frühere gelbe Bühne ist nicht mehr dabei |
| `version-6/` | Seriös – neutrale Farben (kein Grün), kleine Radien; oben Symbolbilder von Wikimedia Commons, ab «Unsere Maschinen» die eigenen Fotos (einheitlich farbkorrigiert, Originalformat) |
| `version-7/` | Seriös, reduziert – wie Version 6, aber nur 6 Symbolbilder und ausschliesslich rote Bühnen (keine blauen/gelben Fremdmaschinen) |
| `version-8/` | Wie Version 7, aber Bühnen-Karten mit eigenen Fotos (4:5-Ausschnitte, Korb und Fahrwerk sichtbar) |
| `version-9/` | Nur eigene Fotos, keine Symbolbilder: Titelbild 180 ATJ vor dem Werkhof, «Im Einsatz» direkt nach den Bühnen |
| `version-10/` | Direkt – hell und klar wie Version 9, Preisrechner im Titelbereich (inkl. Hinweis «6 Tage kosten weniger als 5»), Auswahl begleitet die Seite bis ins Formular; Schrift Instrument Sans |
| `version-11/` | Miete mich! – Gestaltung nach dem Banner an den Arbeitskörben (Schwarz/Weiss, Anton), Bühnen stellen sich in Ich-Form vor, Anfrage als Mietschein mit Abschnitt |
| `version-12/` | Berater – Titelbereich in Logo-Rostrot mit einem Satz zum Ausfüllen (Höhe, Abstand, Zufahrt, Personen → günstigste passende Bühne), Katalog, Anfrage in drei Schritten; Schriften Besley und Libre Franklin |
| `version-13/` | Kompletter Auftritt – mehrseitig wie eine fertige Firmen-Website: Startseite, je eine Seite pro Bühne (Fotos, Arbeitsdiagramm, Datenblatt zum Drucken, Preisrechner), Mietanfrage, Impressum, Datenschutz; Schrift IBM Plex Sans lokal eingebunden |

Jeder Ordner ist eigenständig (HTML, CSS, JS, Logo) und kann direkt auf einen Webserver kopiert werden. `shared/` enthält die gemeinsamen Quelldateien (Daten, Zeichnungen, Formular); nach Änderungen dort in die `js/`-Ordner der Versionen kopieren.

## Versionen 10 bis 12

Diese drei Versionen nutzen zusätzlich `shared/kit.js` und `shared/kit.css` (Fotos mit Massen und Bildunterschriften, Fotoansicht, Eignungsprüfung nach Lastdiagramm, Vergleichstabelle, Datenblätter, häufige Fragen, Kalender-Gestaltung). Nach Änderungen in `shared/` die Dateien in `version-10/` bis `version-12/` kopieren (`js/*.js`, `kit.css`, `reach.css`). Die Fotos sind dieselben wie in Version 9 – ausschliesslich eigene Aufnahmen, im Originalformat.

## Version 13

Die HTML-Seiten von Version 13 werden aus `shared/data.js` und `shared/kit.js` erzeugt: `node tools/build-v13.js`. Preise, technische Daten und Texte stehen dadurch als normales HTML in den Seiten. Von Hand gepflegt werden nur `version-13/css/site.css` und `version-13/js/site.js`; Texte und Aufbau der Seiten stehen in `tools/build-v13.js`. Nach Änderungen an Preisen oder Daten das Skript neu ausführen. Lokal über einen Webserver ansehen (`python3 -m http.server`), nicht per Doppelklick, weil die Seiten in Unterordnern liegen.

## Anfrageformular & E-Mails

Anfragen gehen an **stefan@keller-holzbau.ch**, Kopie an **marco.p.keller@gmail.com**; der Kunde erhält eine Eingangsbestätigung.

Zwei Versandwege (Einstellung in `shared/data.js`):

1. **Google Apps Script** (`appsScriptUrl`, bevorzugt): gestaltete HTML-Mails, versendet aus dem Konto marco.p.keller@gmail.com. Code: `backend/apps-script.gs` (Projekt „Keller Hebebühnen – Anfragen“ im Google-Konto). Bereitstellen als Web-App (Ausführen als: Ich, Zugriff: Jeder) und die `/exec`-URL bei `appsScriptUrl` eintragen.
2. **FormSubmit** (`formEndpoint`, Ersatz – aktiv, solange `appsScriptUrl` leer ist): aktiviert für marco.p.keller@gmail.com, Kopie an Stefan, Vorlage „box“, Text-Bestätigung an den Kunden.

## Fotos (Version 5)

`version-5/assets/img/` enthält WebP-Bilder in mehreren Breiten, erzeugt aus den Originalen im (nicht versionierten) Ordner `Fotos/`. Die Originale haben eine EXIF-Drehung; beim Umrechnen deshalb über ffmpeg gehen (dreht korrekt), nicht direkt mit `cwebp`.

Vier Beispielbilder stammen von Wikimedia Commons (Lizenzen CC BY-SA 3.0 / 3.0 AT / 4.0). Die Lizenz verlangt Namensnennung: Urheber, Lizenz und Quelle stehen in `version-5/app.js` (`COMMONS`) und werden unter den Bildern und im Bildnachweis im Footer angezeigt – beim Entfernen oder Ersetzen dort mitpflegen.

## Fotos (Version 6)

Eigene Fotos wie in Version 5, aber mit einheitlicher Korrektur (ffmpeg: `normalize`, leicht mehr Kontrast, etwas weniger Sättigung, Schärfen). Die Symbolbilder (`c-*`) stammen von Wikimedia Commons (CC BY-SA 3.0 / 3.0 AT / 4.0); Urheber und Lizenz stehen in `version-6/app.js` (`COMMONS`), beim Titelbild direkt in `index.html`, und erscheinen unter den Bildern und im Bildnachweis.

## Reichweiten-Rechner

`shared/reach.js` + `reach.css`: Arbeitsbereiche der drei Bühnen aus den Lastdiagrammen (`envelope` in `shared/data.js`, Werte abgelesen, Richtwerte).

## Vor dem Livegang

- `<meta name="robots" content="noindex, nofollow">` aus den HTML-Dateien entfernen, damit Google die Seite findet.
- Impressum und Datenschutz prüfen (Firmenname, UID-Nummer).
