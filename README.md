# Keller Immo AG – Website Vermietung Hebebühnen

Website für die Vermietung der drei Hebebühnen (Manitou 180 ATJ, Manitou 160 ATJ, Hinowa Goldlift 14.70): der fertige Auftritt (Version 20), die rechtlich überarbeitete Fassung im Stil von Version 14 (Version 21) und vierzehn Entwürfe.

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
| `version-14/` | Weniger – aufs Wesentliche reduziert: eine Seite, eine Sache pro Abschnitt, Weiss/Hellgrau/Schwarz, Rostrot nur für Knöpfe und Links; je Bühne ein Kapitel («Die Höchste/Stärkste/Schmale»), Vergleich, Preistafel, kurze Anfrage; Systemschrift, nichts wird nachgeladen |
| `version-21/` | **Weniger – mit allem** – Gestaltung von Version 14, Inhalte von Version 20: ruhige Startseite («Hoch hinaus.», je Bühne ein Kapitel, Vergleich, Preistafel, Anfrage), dazu je Bühne eine eigene Seite (Fotos, ziehbares Reichweiten-Diagramm nur für diese Bühne, Einsatz, Gut zu wissen, Datenblatt zum Drucken, Preisrechner), Vergleich mit Bühnenfinder, Reichweite aller Bühnen und Datentabelle, Einsatzbereiche, Preise, Service, häufige Fragen, Kontakt mit Formular, Impressum, Datenschutz; Telefonnummer überall anrufbar und oben in der Leiste immer einen Tipp entfernt; Preise inkl. MwSt.; Systemschrift |
| `version-20/` | **Fertiger Auftritt** – mehrseitig wie die Website eines grossen Unternehmens: Startseite, Mietpark (Bühnenfinder, Reichweiten-Diagramm, Vergleich), eine Seite pro Bühne (Galerie, Mietbox mit Preisrechner, Arbeitsdiagramm, Datenblatt zum Drucken), Einsatzbereiche, Preise mit Rechner, Service (Transport, Ablauf, Sicherheit nach Suva, Versicherung), Häufige Fragen, Unternehmen, Kontakt mit Formular, Mietanfrage, Impressum, Datenschutz, 404, Sitemap; Schrift Archivo lokal eingebunden |

Jeder Ordner ist eigenständig (HTML, CSS, JS, Logo) und kann direkt auf einen Webserver kopiert werden. `shared/` enthält die gemeinsamen Quelldateien (Daten, Zeichnungen, Formular); nach Änderungen dort in die `js/`-Ordner der Versionen kopieren.

## Versionen 10 bis 12

Diese drei Versionen nutzen zusätzlich `shared/kit.js` und `shared/kit.css` (Fotos mit Massen und Bildunterschriften, Fotoansicht, Eignungsprüfung nach Lastdiagramm, Vergleichstabelle, Datenblätter, häufige Fragen, Kalender-Gestaltung). Nach Änderungen in `shared/` die Dateien in `version-10/` bis `version-12/` kopieren (`js/*.js`, `kit.css`, `reach.css`). Die Fotos sind dieselben wie in Version 9 – ausschliesslich eigene Aufnahmen, im Originalformat.

## Version 13

Die HTML-Seiten von Version 13 werden aus `shared/data.js` und `shared/kit.js` erzeugt: `node tools/build-v13.js`. Preise, technische Daten und Texte stehen dadurch als normales HTML in den Seiten. Von Hand gepflegt werden nur `version-13/css/site.css` und `version-13/js/site.js`; Texte und Aufbau der Seiten stehen in `tools/build-v13.js`. Nach Änderungen an Preisen oder Daten das Skript neu ausführen. Lokal über einen Webserver ansehen (`python3 -m http.server`), nicht per Doppelklick, weil die Seiten in Unterordnern liegen.

## Version 14

Wie Version 13 erzeugt: `node tools/build-v14.js` schreibt `version-14/index.html` aus `shared/data.js` und `shared/kit.js`. Von Hand gepflegt werden nur `version-14/css/site.css` und `version-14/js/site.js`.

## Version 20 – fertiger Auftritt

Alle Seiten werden erzeugt mit `node tools/build-v20.js` (aus `shared/data.js` und `shared/kit.js`; Texte, Einsatzbereiche, häufige Fragen und Aufbau stehen im Skript). Von Hand gepflegt werden nur `version-20/css/site.css` und `version-20/js/site.js`. Lokal über einen Webserver ansehen (`python3 -m http.server`), nicht per Doppelklick.

- **Vorschau (Standard):** alle Seiten mit `noindex`, `robots.txt` sperrt Suchmaschinen.
- **Livegang:** `LIVE=1 SITE=https://www.ihre-domain.ch/ node tools/build-v20.js` – entfernt `noindex`, setzt Canonical-Links, Sitemap und `robots.txt` auf die Domain. Den Inhalt von `version-20/` dann ins Hauptverzeichnis der Domain kopieren (die 404-Seite erwartet, dass sie unter `SITE` liegt).
- **Fotos:** ausschliesslich eigene Aufnahmen, keine gelbe Bühne, nichts Wichtiges abgeschnitten. Zusätzlich zu den Bildern aus Version 13: `180-dach-2400` und `160-wohnblock-2400` (Titelbilder, aus IMG_9223 und IMG_6172), `einsatz-bauernhaus` (IMG_9065) und `werkhof-schild` (IMG_5605).
- **Kontaktformular:** geht wie die Mietanfrage über FormSubmit an dieselben Adressen (Betreff «Kontakt Website: …»).
- **Geprüft:** Desktop, Tablet und Handy; Funktionstests mit abgefangenem Versand; Barrierefreiheit mit axe-core (WCAG 2.1 AA, ohne Befund); HTML mit html-validate.
- In `shared/booking.js` (Kalender: Rolle `group` statt `grid`) und `shared/reach.js` (Diagramm: Rolle `group` statt `img`) wurden zwei kleine Barrierefreiheits-Fehler behoben; die übrigen Versionen haben ihre eigenen Kopien und bleiben unverändert, bis man sie neu kopiert.

## Version 21 – «Weniger», mit allem

Alle Seiten werden erzeugt mit `node tools/build-v21.js` (aus `shared/data.js` und `shared/kit.js`; Texte, Einsatzbereiche, häufige Fragen, Impressum und Datenschutz stehen im Skript). Von Hand gepflegt werden nur `version-21/css/site.css` und `version-21/js/site.js`. Die Fotos kopiert das Skript aus `version-20/assets/`. Lokal über einen Webserver ansehen (`python3 -m http.server`).

- **Vorschau (Standard):** alle Seiten mit `noindex`, `robots.txt` sperrt Suchmaschinen. **Livegang:** `LIVE=1 SITE=https://www.ihre-domain.ch/ node tools/build-v21.js`.
- **Preise und Kundschaft (seit 3. Dezember 2026):** Vermietung **nur an Firmen und Gewerbetreibende**, deshalb stehen alle Preise **exkl. 8.1 % MwSt.** (350 / 250 Franken pro Tag). Die Preisbekanntgabeverordnung (PBV) gilt nur für Angebote an Konsumentinnen und Konsumenten (Art. 2 PBV); für Privatpersonen müsste der Preis inkl. MwSt. stehen (Art. 4 und 10 PBV, Vermietung von Geräten), Verstösse kosten bis CHF 20'000 Busse (Art. 24 UWG). Damit das Angebot wirklich nur Firmen anspricht: Hinweis «für Firmen und Gewerbe» bei Anfrage, Preisen, Fusszeile, Impressum und FAQ, **Firma ist Pflichtfeld** in der Mietanfrage (Website und Google-Skript), strukturierte Daten mit `eligibleCustomerType: Business` und `valueAddedTaxIncluded: false`. Wichtig: Anfragen von Privatpersonen dann auch tatsächlich ablehnen. Der Preisrechner nennt zusätzlich den Betrag inkl. MwSt. Die Werte in `shared/data.js` sind Nettopreise.
- **Rechtliches:** Impressum mit Vertragsschluss (Anfrage unverbindlich, Vertrag mit Bestätigung der Offerte), Preisangaben, Marken- und Haftungshinweis. Datenschutzerklärung nach DSG mit Hosting (GitHub Pages), Formularversand über Google (Apps Script, Gmail), Keller Holzbau AG als Empfängerin, Bekanntgabe ins Ausland (Art. 17 DSG), Aufbewahrung, Rechten und EDÖB. Die Einwilligung im Formular nennt die Übermittlung ins Ausland ausdrücklich und wird im Mailtext festgehalten.
- **Gemeinsame Dateien:** `shared/reach.js` kann jetzt nur ausgewählte Bühnen zeigen (`ids`, `start`); `shared/booking.js` liefert den Tagespreis inkl. MwSt. (`rateGross`), nennt in der Eingangsbestätigung den Preis inkl. und exkl. MwSt. und hält die Einwilligung fest. Beides ist rückwärtsverträglich; die übrigen Versionen haben eigene Kopien.
- **Geprüft:** Handy, Tablet und Desktop; Funktionstests mit abgefangenem Versand (Anfrage, Kontakt, Rechner, Vorauswahl aus den Bühnenseiten, Menü); axe-core (WCAG 2.1 AA) ohne Befund auf allen Seiten; html-validate ohne Befund; Druckansicht des Datenblatts.

## Anfrageformular & E-Mails

Anfragen gehen an **stefan@keller-holzbau.ch**, Kopie an **marco.p.keller@gmail.com**; der Kunde erhält eine Eingangsbestätigung.

Zwei Versandwege (Einstellung in `shared/data.js`):

1. **Google Apps Script** (`appsScriptUrl`) – **aktiv seit 3. Dezember 2026** für Version 21 (Mietanfrage und Kontaktformular). Code: `backend/apps-script.gs`, Projekt „Keller Hebebühnen – Anfragen“ im Google-Konto marco.p.keller@gmail.com, bereitgestellt als Web-App (Ausführen als: Ich, Zugriff: Jeder). Mails an stefan@keller-holzbau.ch mit Kopie an Marco («Antworten» geht an den Kunden) und eine gestaltete Eingangsbestätigung an den Kunden (Absender: Marcos Gmail-Adresse mit dem Namen «Keller Hebebühnen», «Antworten» geht an Stefan). Antwortzeit etwa 1,5 Sekunden. Schutz: Spam-Falle, Prüfung aller Felder, höchstens 30 Sendungen pro Stunde, Reserve beim Gmail-Tageskontingent (100 Empfänger pro Tag, je Anfrage 3).
   - **Code ändern:** `backend/apps-script.gs` anpassen, im Projekt einsetzen und speichern, dann *Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version: Neue Version → Bereitstellen*. Die URL bleibt gleich.
   - **Testen ohne Mail:** Anfragen mit gefülltem Feld `honey` antworten mit Erfolg, senden aber nichts. Die Testskripte fangen `script.google.com` und `formsubmit.co` ab.
2. **FormSubmit** (`formEndpoint`) – nur noch Ersatz, falls `appsScriptUrl` leer ist (ältere Versionen nutzen ihn weiter). FormSubmit muss für jede Domain einzeln freigeschaltet werden und antwortete am 3. Dezember 2026 erst nach 30–50 Sekunden; für keller-hebebuehnen.ch kam keine Freischalt-Mail.

Senden: Der Knopf zeigt «Wird gesendet …», nach `sendHint` (4 s) erscheint ein Hinweis, nach `sendLimit` (60 s) gibt die Seite auf und zeigt E-Mail und Telefon als Ausweg. Nach dem Senden springt die Seite ohne Animation zur Danke-Meldung (`showThanks` in `version-21/js/site.js`), weil iOS Safari einen weichen Bildlauf abbricht, wenn das lange Formular verschwindet. CSS und JS werden mit Versionsnummer (`?v=` + Prüfsumme) eingebunden, damit Browser nach einer Veröffentlichung nicht alte Skripte aus dem Zwischenspeicher nehmen.

## Fotos (Version 5)

`version-5/assets/img/` enthält WebP-Bilder in mehreren Breiten, erzeugt aus den Originalen im (nicht versionierten) Ordner `Fotos/`. Die Originale haben eine EXIF-Drehung; beim Umrechnen deshalb über ffmpeg gehen (dreht korrekt), nicht direkt mit `cwebp`.

Vier Beispielbilder stammen von Wikimedia Commons (Lizenzen CC BY-SA 3.0 / 3.0 AT / 4.0). Die Lizenz verlangt Namensnennung: Urheber, Lizenz und Quelle stehen in `version-5/app.js` (`COMMONS`) und werden unter den Bildern und im Bildnachweis im Footer angezeigt – beim Entfernen oder Ersetzen dort mitpflegen.

## Fotos (Version 6)

Eigene Fotos wie in Version 5, aber mit einheitlicher Korrektur (ffmpeg: `normalize`, leicht mehr Kontrast, etwas weniger Sättigung, Schärfen). Die Symbolbilder (`c-*`) stammen von Wikimedia Commons (CC BY-SA 3.0 / 3.0 AT / 4.0); Urheber und Lizenz stehen in `version-6/app.js` (`COMMONS`), beim Titelbild direkt in `index.html`, und erscheinen unter den Bildern und im Bildnachweis.

## Reichweiten-Rechner

`shared/reach.js` + `reach.css`: Arbeitsbereiche der drei Bühnen aus den Lastdiagrammen (`envelope` in `shared/data.js`, Werte abgelesen, Richtwerte).

## Live-Website: keller-hebebuehnen.ch

Seit 3. Dezember 2026 ist Version 21 unter **https://keller-hebebuehnen.ch/** online; www.keller-hebebuehnen.ch leitet dorthin weiter.

- **Ablage:** [Marco-P-Keller/keller-hebebuehnen-website](https://github.com/Marco-P-Keller/keller-hebebuehnen-website) – enthält nur die erzeugte Website (GitHub Pages, Zweig `main`, Datei `CNAME`). Nicht von Hand ändern.
- **Veröffentlichen:** `sh tools/deploy-live.sh "Kurze Beschreibung"` – baut Version 21 mit `LIVE=1` (für Google freigegeben, Canonical, Sitemap und robots.txt auf keller-hebebuehnen.ch) in den Ordner `../keller-hebebuehnen-website` und pusht ihn. Die Vorschau unter …/keller-hebebuehnen/version-21/ bleibt `noindex`.
- **Domain:** bei Hostpoint, Inhaberin Keller Immo AG. DNS-Zone: A-Einträge auf 185.199.108–111.153, AAAA-Einträge auf 2606:50c0:8000–8003::153 (GitHub Pages), `www` als CNAME auf `marco-p-keller.github.io`. E-Mail-Einträge von Hostpoint unverändert.

### Auffindbarkeit (seit 6. Dezember 2026)

Stand 6.12.2026: Google kannte die Seite noch nicht (`site:keller-hebebuehnen.ch` ohne Treffer). Für die Suche nach «Hebebühne mieten Sirnach» zeigt Google zuerst Einträge aus Google Maps (Unternehmensprofile), danach Websites.

- **Ein Name:** «Keller Hebebühnen» (Konstante `BRAND` in `tools/build-v21.js`) steht in allen Seitentiteln, in `og:site_name`, im JSON-LD (`WebSite` und `LocalBusiness`, `legalName` Keller Immo AG) und in den Adressen. Derselbe Name gehört ins Google-Unternehmensprofil und in Verzeichnisse (local.ch, search.ch). Impressum, Datenschutz und © nennen weiterhin die Keller Immo AG.
- **Inhalt:** H1 der Startseite mit kleiner Zeile «Hebebühnen mieten in Sirnach TG» über «Hoch hinaus.», Bühnenart unter jedem Bühnennamen, Standort «zwischen Sirnach und Wil SG», FAQ zu Hebebühne/Arbeitsbühne/Hubarbeitsbühne (keine Autolifte). Bewusst **keine** Ortslisten oder Ortsseiten (Google-Spamrichtlinien) und kein erfundenes Liefergebiet und keine erfundenen Öffnungszeiten.
- **Strukturierte Daten:** `LocalBusiness` mit Koordinaten (geo.admin.ch), `hasMap`; Angebote als Vermietung (`businessFunction` LeaseOut). Sobald es ein Google-Unternehmensprofil gibt, dessen Link als `sameAs` eintragen; Öffnungszeiten erst, wenn sie festgelegt sind.
- **Sitemap mit `lastmod`:** Beim Livegang vergleicht der Generator jede Seite mit dem zuletzt veröffentlichten Stand (git der Live-Ablage, ohne `?v=`-Nummern). Nur geänderte Seiten bekommen das heutige Datum.
- **IndexNow:** `tools/deploy-live.sh` ruft danach `tools/indexnow.sh` auf. Das Skript wartet, bis GitHub Pages den neuen Stand ausliefert, und meldet nur die geänderten Seiten an api.indexnow.org (Bing, Yandex, Seznam u. a.; über Bing auch DuckDuckGo, Yahoo, Ecosia). Schlüssel: `INDEXNOW_KEY` in `tools/build-v21.js`, Datei `<Schlüssel>.txt` im Stamm der Website. **Google nimmt an IndexNow nicht teil.**
- **Google Search Console:** eingerichtet am 6.12.2026 in Marcos Google-Konto (Property mit URL-Präfix `https://keller-hebebuehnen.ch/`). Bestätigt über das Meta-Tag `google-site-verification` auf der Startseite (Konstante `GOOGLE_VERIFY` in `tools/build-v21.js`, nur beim Livegang) – **nicht entfernen**, sonst erlischt der Zugang. Sitemap eingereicht (Status «Erfolgreich», 12 Seiten), Indexierung beantragt für Startseite, die drei Bühnenseiten und Kontakt. Optional: Bing Webmaster Tools anmelden und die Property aus der Search Console importieren.
- **Ausserhalb der Website (Inhaber):** Google-Unternehmensprofil für «Keller Hebebühnen» (eigenes Profil neben der Keller Holzbau AG ist erlaubt, Name wie auf Website und Schild, Bestätigung per Video oder Post), Eintrag auf local.ch/search.ch, Apple Business, Link von holzleimbau.ch auf keller-hebebuehnen.ch, Kunden um Google-Bewertungen bitten.

## Vor dem Livegang

- `<meta name="robots" content="noindex, nofollow">` aus den HTML-Dateien entfernen, damit Google die Seite findet (Version 20: mit `LIVE=1` neu erzeugen).
- Version 20: In der Datenschutzerklärung den Hosting-Anbieter anpassen, falls die Seite nicht bei GitHub Pages liegt (`tools/build-v20.js`, Abschnitt `DATENSCHUTZ`).
- Impressum und Datenschutz prüfen (Firmenname, UID-Nummer). Version 21: MWST-Nummer (CHE-145.302.573 MWST, laut UID-Register aktiv seit 12.06.2012) und Verwaltungsrat (Stefan Keller, Einzelunterschrift) sind eingetragen. Noch offen, weil nirgends öffentlich: Mietbedingungen (AGB) und feste Löschfristen für Anfragen – beides muss die Keller Immo AG festlegen. Hosting-Angabe beim Umzug anpassen (`tools/build-v21.js`, Konstanten `UID`/`MWST_NR`/`VR` und Abschnitte `IMPRESSUM` und `DATENSCHUTZ`).
