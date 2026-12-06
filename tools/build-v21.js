#!/usr/bin/env node
/* =========================================================================
   Version 21 – «Weniger», vollständig.

   Gestaltung von Version 14: ruhige Startseite, Systemschrift, Weiss,
   Hellgrau, Schwarz; Rostrot nur für Knöpfe und Links. Dazu alle Inhalte
   von Version 20 auf Unterseiten: je Bühne eine eigene Seite (Fotos,
   Arbeitsbereich mit ziehbarem Diagramm, Datenblatt, Preisrechner),
   Vergleich mit Bühnenfinder und Reichweite, Einsatzbereiche, Preise,
   Service, häufige Fragen, Kontakt, Impressum und Datenschutz.

   Rechtliches: Vermietung nur an Firmen und Gewerbetreibende (Entscheid vom
   3.12.2026), deshalb Preise exkl. MwSt. – die Preisbekanntgabeverordnung gilt
   nur für Angebote an Konsumenten (Art. 2 PBV). Firma ist im Anfrageformular
   Pflicht. Impressum und Datenschutzerklärung nach DSG, Anfrage ausdrücklich
   unverbindlich.

   Aufruf:            node tools/build-v21.js   (Vorschau in version-21/, noindex)
   Livegang:          sh tools/deploy-live.sh   (baut mit LIVE=1 SITE=https://keller-hebebuehnen.ch/
                      OUT=../keller-hebebuehnen-website: ohne noindex, Canonical, Sitemap und
                      robots.txt auf SITE, dazu CNAME und .nojekyll; dann Commit und Push)
   Auffindbarkeit:    ein Name (BRAND «Keller Hebebühnen») in Titeln und JSON-LD, LocalBusiness mit
                      Koordinaten, Sitemap mit lastmod (nur LIVE, Vergleich mit dem letzten Stand),
                      IndexNow-Schlüsseldatei; Meldung an IndexNow macht tools/indexnow.sh.
   Von Hand gepflegt: version-21/css/site.css, version-21/js/site.js und version-21/favicon.ico.
   Texte und Aufbau der Seiten stehen in dieser Datei.
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..');
const PREVIEW = path.join(REPO, 'version-21');
const OUT = process.env.OUT ? path.resolve(process.env.OUT) : PREVIEW;
const FROM = path.join(REPO, 'version-20');
const LIVE = process.env.LIVE === '1';
const SITE = (process.env.SITE || 'https://marco-p-keller.github.io/keller-hebebuehnen/version-21/').replace(/\/?$/, '/');
const STAND = 'Dezember 2026';

/* ---------- gemeinsame Daten laden (Browser-Dateien, daher mit window) ---------- */
const win = {};
const ctx = vm.createContext({ window: win });
['data.js', 'kit.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(REPO, 'shared', f), 'utf8'), ctx, { filename: f }));
const K = win.KELLER, T = win.KKit, C = K.CONFIG, M = K.MACHINES;

/* ---------- gemeinsame Dateien kopieren ---------- */
[['data.js', 'js'], ['kit.js', 'js'], ['booking.js', 'js'], ['reach.js', 'js'], ['kit.css', 'css'], ['reach.css', 'css']].forEach(([f, dir]) => {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'shared', f), path.join(OUT, dir, f));
});

/* ---------- Helfer ---------- */
/* Versionsnummer für CSS und JS (Inhalts-Prüfsumme). GitHub Pages lässt Browser
   Dateien 10 Minuten zwischenspeichern; ohne Nummer liefen nach einer
   Veröffentlichung neue Seiten mit alten Skripten. */
const assetVer = (() => {
  const seen = {};
  return f => {
    if (!seen[f]) {
      const base = path.basename(f);
      const src = /^site\./.test(base) ? path.join(PREVIEW, f) : path.join(REPO, 'shared', base);
      seen[f] = require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0, 8);
    }
    return seen[f];
  };
})();
const esc = s => String(s).replace(/&(?!(nbsp|amp|shy|thinsp);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = s => String(s).replace(/&nbsp;/g, ' ').replace(/&shy;/g, '').replace(/<[^>]+>/g, '');
const m2 = n => Number(n).toFixed(2);
const full = m => m.brand + ' ' + m.name;
const kg = n => K.chf(n).replace('.–', '');
const VAT_PCT = (C.vatRate * 100).toFixed(1) + '&nbsp;%';
/* Firmendaten, geprüft am 2.12.2026:
   - UID und MWST: UID-Register des Bundes (uid.admin.ch) – Keller Immo AG, MWST aktiv seit 12.06.2012;
     Keller Holzbau AG CHE-107.093.109, MWST aktiv seit 01.04.1985.
   - Zeichnungsberechtigte: Handelsregister TG (SHAB, gelesen über moneyhouse.ch) – bei beiden Firmen
     Stefan Keller, einziges Mitglied des Verwaltungsrates, Einzelunterschrift; Brigitte Keller-Hüni, Einzelprokura.
   - Zweck der Keller Immo AG laut Handelsregister: «… Weiter vermietet die Gesellschaft Arbeitsbühnen.» */
const UID = 'CHE-145.302.573';
const MWST_NR = UID + ' MWST';
const VR = 'Stefan Keller';
const OPERATOR_UID = 'CHE-107.093.109';
/* Preise: alle Werte in data.js sind exkl. MwSt. und werden so angezeigt (nur Firmenkunden). */
const chfN = n => 'CHF&nbsp;' + K.chf(n);              /* exkl. MwSt. */
const chfD = n => 'CHF&nbsp;' + K.chf(n, true);        /* Betrag mit Rappen */
const txtN = n => 'CHF ' + K.chf(n);
const numN = n => K.chf(n).replace('.–', '');           /* exkl. MwSt., ohne «CHF» und «.–» */
const SLUG = { atj180: 'manitou-180-atj', atj160: 'manitou-160-atj', goldlift: 'hinowa-goldlift-14-70' };
const IDX = { atj180: 1, atj160: 2, goldlift: 3 };
const PHONE_INTL = '+41719662611';
const APPLE_MAPS = 'https://maps.apple.com/?address=Wilerstrasse%2082,%208370%20Sirnach,%20Schweiz';
/* Auffindbarkeit (6.12.2026): ein Name für Titel, og:site_name, JSON-LD und Adressen – derselbe wie in
   Domain und Absender der Mails. Rechtsträgerin bleibt C.company (Impressum, legalName). */
const BRAND = 'Keller Hebebühnen';
/* Lage Wilerstrasse 82, 8370 Sirnach (WGS84), Adresssuche geo.admin.ch, geprüft am 6.12.2026 */
const GEO = { '@type': 'GeoCoordinates', latitude: 47.46375, longitude: 9.01626 };
/* IndexNow (Bing, Yandex, Seznam u. a.; Google nimmt nicht teil): Der Schlüssel ist öffentlich und liegt beim
   Livegang als <Schlüssel>.txt im Stamm der Website. tools/indexnow.sh meldet nach dem Deploy die geänderten Seiten. */
const INDEXNOW_KEY = 'f26f39ec3895651037f0878374cb9e78';
/* Google Search Console (Property https://keller-hebebuehnen.ch/, Konto der Keller-Hebebühnen-Website,
   eingerichtet am 6.12.2026): Bestätigung per Meta-Tag auf der Startseite. Nicht entfernen – Google prüft
   regelmässig nach, ohne Tag erlischt der Zugang. */
const GOOGLE_VERIFY = 'RrJBYjom8MjuCAzgjXlwkJWkAm_J-tyyccTCl8PbbC4';
const SUVA = 'https://www.suva.ch/de-ch/praevention/lebenswichtige-regeln-und-bestimmungen/asa-richtlinie/ausbildung-hubarbeitsbuehnen';
const SUVA_CHECK = 'https://www.suva.ch/67064/2.d';
const MIN = M.reduce((a, m) => Math.min(a, m.priceLong), Infinity);

/* Pfade: r = Weg zur Wurzel ('', '../' oder '../../') */
const home = r => r || './';
const machineUrl = (r, id) => r + 'mietpark/' + SLUG[id] + '/';
const ask = (r, id, extra) => (r ? home(r) + (id ? '?maschine=' + id + (extra || '') : '') : '') + '#anfrage';

/* Symbole: grösstenteils Feather Icons (MIT-Lizenz), als Inline-SVG */
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  level: '<path d="M2 20h20M4 20 20 8"/><circle cx="12" cy="14" r="1"/>',
  wind: '<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>',
  weight: '<path d="M6.5 8h11l2 12h-15z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  warn: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'
};
const icon = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

/* ---------- Fotos: Name -> [Breite, Höhe, verfügbare Breiten] ---------- */
const PH = {};
Object.keys(T.PH).forEach(n => { if (n !== 'hero-gruppe') PH[n] = [T.PH[n][0], T.PH[n][1], [400].concat(Array.from(T.PH[n][2]))]; });
['fleet-180', 'fleet-160', 'fleet-goldlift'].forEach(n => { PH[n] = [1200, 1500, [160, 400, 600, 1000]]; });
PH['einsatz-bauernhaus'] = [2400, 3200, [400, 800, 1400]];
PH['werkhof-schild'] = [2400, 3200, [400, 800, 1400]];

/* Fotos und Grunddateien aus Version 20 übernehmen (dieselben, geprüften Bilder) */
fs.mkdirSync(path.join(OUT, 'assets/img'), { recursive: true });
Object.keys(PH).forEach(n => PH[n][2].forEach(w => {
  const f = `${n}-${w}.webp`, dst = path.join(OUT, 'assets/img', f);
  if (fs.existsSync(dst)) return;
  const s = path.join(FROM, 'assets/img', f);
  if (!fs.existsSync(s)) throw new Error('Bild fehlt: ' + f);
  fs.copyFileSync(s, dst);
}));
['keller-logo.png', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-image.jpg'].forEach(f => {
  const dst = path.join(OUT, 'assets', f);
  if (!fs.existsSync(dst)) fs.copyFileSync(path.join(FROM, 'assets', f), dst);
});

/* Bildunterschriften (alle Fotos zeigen die eigenen Maschinen) */
const CAP = {
  '180-dach': ['atj180', 'Arbeiten an der Dachuntersicht, seitlich weit ausgefahren'],
  '180-holzlager': ['atj180', 'Über das Holzlager hinweg bis zur Terrasse'],
  '180-werkhof': ['atj180', '«Miete mich!» – voll ausgefahren vor dem Werkhof in Sirnach'],
  'werkhof-schild': ['atj180', 'Beim Werkhof der Keller Holzbau AG in Sirnach'],
  'transport': ['atj180', 'Verladen auf dem Tieflader'],
  '160-wohnblock': ['atj160', 'Über die Balkone hinweg bis an die Dachkante'],
  'goldlift-fassade': ['goldlift', 'Bis unters Dach eines Mehrfamilienhauses'],
  'goldlift-halle': ['goldlift', 'In der Halle, auf Raupen über den Industrieboden'],
  'goldlift-stuetzen': ['goldlift', 'Abgestützt auf vier Tellern, die Raupen heben vom Boden ab'],
  'goldlift-transport': ['goldlift', 'Abgestützt auf der Strasse, die Stützteller auf Holzunterlagen'],
  'einsatz-wohnhaus': ['goldlift', 'Dachrand und Fenster am Wohnhaus'],
  'einsatz-altbau': ['goldlift', 'Fassade am Altbau'],
  'einsatz-bauernhaus': ['goldlift', 'Am Fenster eines alten Holzhauses'],
  'einsatz-hinterhof': ['goldlift', 'Im engen Hinterhof'],
  'einsatz-holzbau': ['goldlift', 'Auf dem Holzbau-Rohbau'],
  'einsatz-buero': ['goldlift', 'An der Fensterfront eines Bürogebäudes'],
  'einsatz-festzelt': ['goldlift', 'Montage unter dem Festzeltdach'],
  'einsatz-halle': ['goldlift', 'Innenausbau in der Halle']
};
const cap = n => full(K.byId(CAP[n][0])) + ': ' + CAP[n][1];
const src = (r, n, w) => `${r}assets/img/${n}-${w}.webp`;
const srcset = (r, n) => PH[n][2].map(w => `${src(r, n, w)} ${w}w`).join(', ');
const largest = (r, n) => src(r, n, PH[n][2][PH[n][2].length - 1]);
function img(r, n, alt, sizes, o) {
  o = o || {};
  const d = PH[n];
  const def = d[2].indexOf(800) >= 0 ? 800 : d[2][Math.min(1, d[2].length - 1)];
  return `<img src="${src(r, n, def)}" srcset="${srcset(r, n)}" sizes="${sizes}" width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
function zoom(r, n, group, sizes, o) {
  return `<button class="zoom" type="button" data-lb="${group}" data-src="${largest(r, n)}" data-cap="${esc(cap(n))}" aria-label="${esc(cap(n))} – Foto vergrössern">${img(r, n, cap(n), sizes, o)}</button>`;
}
const fleet = (r, id, sizes, alt) => `<img src="${src(r, T.FLEET[id][0], 400)}" srcset="${src(r, T.FLEET[id][0], 160)} 160w, ${src(r, T.FLEET[id][0], 400)} 400w, ${src(r, T.FLEET[id][0], 600)} 600w" sizes="${sizes}" width="1200" height="1500" alt="${esc(alt == null ? T.FLEET[id][1] : alt)}" loading="lazy" decoding="async">`;

/* ---------- Inhalte je Bühne ----------
   Startseite: kurze Kapitel wie in Version 14. Unterseite: alles aus Version 20. */
const X = {
  atj180: {
    nav: '180 ATJ', title: 'Die Höchste.', short: 'Bis unter den First. Und über zehn Meter zur Seite.',
    photo: '180-dach', thumbs: ['180-holzlager', 'transport'],
    facts: [['18.19', 'm', 'Arbeitshöhe'], ['10.51', 'm', 'zur Seite'], ['230', 'kg', 'im Korb, 2 Personen'], ['4×4', '', 'Allrad, Diesel']],
    photos: ['180-dach', '180-holzlager', '180-werkhof', 'werkhof-schild', 'transport'],
    sub: 'Gelenk-Teleskopbühne mit 18.19&nbsp;m Arbeitshöhe und 10.51&nbsp;m seitlicher Reichweite. Die höchste Bühne unseres Mietparks – mit Allradantrieb für Baustelle und Gelände.',
    pfacts: [['18.19', 'm', 'Arbeitshöhe'], ['10.51', 'm', 'Seitliche Reichweite'], ['230', 'kg', 'Korblast, 2 Personen'], ['45', '%', 'Steigfähigkeit, Allrad']],
    good: [
      'Dachuntersichten, Dachrinnen und Kamine bis 18&nbsp;m Arbeitshöhe',
      'Fassaden hinter Vordächern, Anbauten und Balkonen: 10.51&nbsp;m seitliche Reichweite',
      'Arbeiten über Hindernisse hinweg: Knickpunkt des Auslegers bei 7.55&nbsp;m',
      'Baustellen und unbefestigtes Gelände: Allradantrieb, Allradlenkung, 45&nbsp;% Steigfähigkeit'
    ],
    know: r => [
      'Die Bühne ist 2.32&nbsp;m breit und 7’430&nbsp;kg schwer. Zufahrt und Untergrund müssen dafür ausgelegt sein.',
      'Im Korb (1.80 × 0.80&nbsp;m) arbeiten bis zu zwei Personen, die Tragfähigkeit beträgt 230&nbsp;kg.',
      'Im Arbeitsbetrieb darf die Bühne höchstens 5° geneigt stehen.',
      `Dieselantrieb. Für Arbeiten in der Halle eignet sich die <a href="${machineUrl(r, 'goldlift')}">Hinowa Goldlift 14.70</a> mit Elektromotor.`,
      'Transport auf dem Tieflader. Auf Wunsch liefern wir die Bühne, der Transport wird nach Aufwand verrechnet.'
    ]
  },
  atj160: {
    nav: '160 ATJ', title: 'Die Stärkste.', short: 'Drei Personen. Und alles, was mit hinauf muss.',
    photo: '160-wohnblock', thumbs: [],
    facts: [['408', 'kg', 'im Korb, 3 Personen'], ['16.21', 'm', 'Arbeitshöhe'], ['8.52', 'm', 'zur Seite'], ['4×4', '', 'Allrad, Diesel']],
    photos: ['160-wohnblock'],
    sub: 'Gelenk-Teleskopbühne mit 408&nbsp;kg Korblast für bis zu drei Personen. 16.21&nbsp;m Arbeitshöhe, 8.52&nbsp;m seitliche Reichweite und Allradantrieb.',
    pfacts: [['408', 'kg', 'Korblast, 3 Personen'], ['16.21', 'm', 'Arbeitshöhe'], ['8.52', 'm', 'Seitliche Reichweite'], ['2.30', 'm', 'Korblänge']],
    good: [
      'Arbeiten zu dritt: Der Korb misst 2.30 × 0.90&nbsp;m und trägt 408&nbsp;kg',
      'Montagen, bei denen Material mit nach oben muss',
      'Fassaden, Balkone und Dachränder bis 16&nbsp;m Arbeitshöhe',
      'Baustellen und unbefestigtes Gelände: Allradantrieb, 45&nbsp;% Steigfähigkeit'
    ],
    know: r => [
      'Die Bühne ist 2.45&nbsp;m breit und 7’500&nbsp;kg schwer. Zufahrt und Untergrund müssen dafür ausgelegt sein.',
      'Im Arbeitsbetrieb darf die Bühne höchstens 5° geneigt stehen.',
      `Dieselmotor nach Abgasstufe&nbsp;V. Für Arbeiten in der Halle eignet sich die <a href="${machineUrl(r, 'goldlift')}">Hinowa Goldlift 14.70</a> mit Elektromotor.`,
      `Für Arbeiten über 16&nbsp;m Höhe oder weiter als 8.5&nbsp;m zur Seite nehmen Sie die <a href="${machineUrl(r, 'atj180')}">Manitou 180 ATJ</a>.`,
      'Transport auf dem Tieflader. Auf Wunsch liefern wir die Bühne, der Transport wird nach Aufwand verrechnet.'
    ]
  },
  goldlift: {
    nav: 'Goldlift', title: 'Die Schmale.', short: 'Durchs Gartentor. Über den Rasen. In die Halle.',
    photo: 'goldlift-halle', thumbs: ['goldlift-fassade', 'goldlift-stuetzen', 'goldlift-transport', 'einsatz-wohnhaus', 'einsatz-hinterhof', 'einsatz-festzelt'],
    facts: [['78', 'cm', 'breit, eingefahren'], ['14.00', 'm', 'Arbeitshöhe'], ['1’700', 'kg', 'leicht, auf Raupen'], ['230', 'V', 'Elektromotor für innen']],
    photos: ['einsatz-wohnhaus', 'goldlift-halle', 'goldlift-fassade', 'einsatz-bauernhaus', 'goldlift-stuetzen', 'goldlift-transport', 'einsatz-altbau', 'einsatz-hinterhof', 'einsatz-buero', 'einsatz-festzelt', 'einsatz-halle', 'einsatz-holzbau'],
    sub: 'Raupen-Arbeitsbühne mit 14&nbsp;m Arbeitshöhe. Eingefahren nur 78&nbsp;cm breit, 1’700&nbsp;kg leicht und mit 230-V-Elektromotor für Arbeiten in der Halle.',
    pfacts: [['78', 'cm', 'Breite eingefahren'], ['14.00', 'm', 'Arbeitshöhe'], ['1’700', 'kg', 'Gewicht, auf Raupen'], ['230', 'V', 'Elektromotor für innen']],
    good: [
      'Hinterhöfe, Gärten und Innenhöfe: fährt durch Durchgänge ab 85&nbsp;cm Breite',
      'Hallen und Innenräume: arbeitet mit dem 230-V-Elektromotor abgasfrei',
      'Rasen, Platten und Hallenböden: 1’700&nbsp;kg leicht, Bodendruck der Raupe 0.50&nbsp;daN/cm²',
      'Hanglagen: abstützbar bis 10° Geländeneigung',
      'Fassaden, Fenster und Dachränder bis 14&nbsp;m Arbeitshöhe'
    ],
    know: r => [
      'Mit zwei Personen im Korb (200&nbsp;kg) erreicht die Bühne 12.60&nbsp;m Arbeitshöhe und 5.70&nbsp;m zur Seite. Die vollen 14&nbsp;m und 7&nbsp;m gelten mit einer Person (120&nbsp;kg).',
      'Zum Arbeiten steht die Bühne auf vier Stützen. Die Abstützfläche misst 2.7 × 2.7&nbsp;m (Mitte bis Mitte Stützteller).',
      'Zulässige Windgeschwindigkeit im Betrieb: 12.5&nbsp;m/s.',
      'Benzinmotor für draussen, Elektromotor (230&nbsp;V) für drinnen.',
      `Für grössere Höhen oder mehr Korblast: <a href="${machineUrl(r, 'atj180')}">Manitou 180 ATJ</a> und <a href="${machineUrl(r, 'atj160')}">Manitou 160 ATJ</a>.`
    ]
  }
};
const desc = m => `${full(m)} mieten in Sirnach TG: ${m.type}, ${m2(m.workHeight)} m Arbeitshöhe, ${m.payload} kg Korblast. ${txtN(m.priceDay)} pro Tag exkl. MwSt., ab ${C.longRentDays} Tagen ${txtN(m.priceLong)}. Für Firmen und Gewerbe.`;

/* ---------- Einsatzbereiche (aus Version 20) ---------- */
const APPS = [
  { id: 'fassade', title: 'Fassaden & Fenster', short: 'Streichen, reinigen, Fenster und Storen montieren.', photo: 'einsatz-wohnhaus',
    text: 'Für Arbeiten an Fassaden bis 14&nbsp;m Arbeitshöhe genügt oft die kompakte Goldlift. Sie steht auf vier Stützen direkt vor dem Haus und schont Rasen und Platten. Für höhere Gebäude oder wenn die Bühne weiter entfernt stehen muss, wählen Sie eine der beiden Manitou-Bühnen.',
    points: ['Arbeitshöhe = Plattformhöhe + 2&nbsp;m', 'Abstand zur Fassade einrechnen, etwa für Vorgarten oder Vordach', 'Mit zwei Personen erreicht die Goldlift 12.60&nbsp;m'],
    machines: ['goldlift', 'atj160', 'atj180'] },
  { id: 'dach', title: 'Dach, Dachrand & Untersicht', short: 'Dachrinnen, Untersichten und Kamine bis 18&nbsp;m.', photo: '180-dach',
    text: 'Dachuntersichten, Dachrinnen und Kamine liegen oft hoch und hinter einem Vordach. Die Manitou 180 ATJ erreicht 18.19&nbsp;m Arbeitshöhe und reicht bis 10.51&nbsp;m zur Seite. Ihr Korb lässt sich um je 90° nach links und rechts drehen.',
    points: ['18.19&nbsp;m Arbeitshöhe, 10.51&nbsp;m seitliche Reichweite', 'Korb 1.80 × 0.80&nbsp;m für zwei Personen', 'Allradantrieb und 45&nbsp;% Steigfähigkeit'],
    machines: ['atj180', 'atj160'] },
  { id: 'hindernisse', title: 'Über Hindernisse hinweg', short: 'Über Anbauten, Holzlager und Hecken hinweg arbeiten.', photo: '180-holzlager',
    text: 'Gelenk-Teleskopbühnen arbeiten mit einem geknickten Ausleger. So erreichen sie Stellen hinter Anbauten, Holzlagern, Hecken oder Mauern. Entscheidend ist, wie weit die Bühne auf der benötigten Höhe zur Seite reicht.',
    points: ['Knickpunkt des Auslegers: 7.55&nbsp;m (180 ATJ) und 7.40&nbsp;m (160 ATJ)', 'Oberwagen dreht um 350°', 'Reichweite auf Ihrer Arbeitshöhe im Diagramm prüfen'],
    machines: ['atj180', 'atj160'], link: ['mietpark/#reichweite', 'Arbeitspunkt im Diagramm prüfen'] },
  { id: 'mehrfamilienhaus', title: 'Mehrfamilien\u00ADhäuser & Balkone', short: 'Zu dritt und mit Material im grossen Korb.', photo: '160-wohnblock',
    text: 'Für Montagen an Balkonen, Fassaden und Dachrändern, bei denen Material mit nach oben muss: Die Manitou 160 ATJ trägt 408&nbsp;kg in einem Korb von 2.30 × 0.90&nbsp;m – genug für drei Personen samt Werkzeug.',
    points: ['408&nbsp;kg Korblast, bis drei Personen', '16.21&nbsp;m Arbeitshöhe, 8.52&nbsp;m Reichweite', 'Dieselmotor nach Abgasstufe&nbsp;V'],
    machines: ['atj160', 'atj180'] },
  { id: 'halle', title: 'Hallen & Innenausbau', short: 'Abgasfrei mit 230-V-Elektromotor.', photo: 'goldlift-halle',
    text: 'In Hallen und Innenräumen arbeitet die Goldlift mit ihrem 230-V-Elektromotor abgasfrei. Auf Raupen fährt sie über Industrieböden. Eingefahren ist sie nur 78&nbsp;cm breit und rund 1.98&nbsp;m hoch.',
    points: ['Elektromotor 230&nbsp;V, 2.2&nbsp;kW', 'Bodendruck der Raupe 0.50&nbsp;daN/cm²', 'Arbeitshöhe bis 14&nbsp;m'],
    machines: ['goldlift'] },
  { id: 'zufahrt', title: 'Hinterhöfe & enge Zufahrten', short: 'Durch Durchgänge ab 85&nbsp;cm Breite.', photo: 'goldlift-stuetzen',
    text: 'Gartentor, Hauseingang, Hinterhof: Die Goldlift passt durch Durchgänge ab 85&nbsp;cm Breite. Am Einsatzort steht sie auf vier Stützen und lässt sich auch auf Gelände mit bis zu 10° Neigung abstützen.',
    points: ['Raupenfahrwerk eingefahren 0.78&nbsp;m breit', 'Gewicht ca. 1’700&nbsp;kg', 'Abstützfläche 2.7 × 2.7&nbsp;m'],
    machines: ['goldlift'] },
  { id: 'holzbau', title: 'Holzbau & Montage', short: 'Am Rohbau, am Dachstuhl und an der Fassade.', photo: 'einsatz-holzbau',
    text: 'Bei Montagen am Holzbau zählen Höhe, Korblast und Zufahrt. Für grosse Höhen und viel Material sind die Manitou-Bühnen im Vorteil, auf engem Raum und auf empfindlichem Untergrund die Goldlift.',
    points: ['Bis 408&nbsp;kg Korblast (160 ATJ)', 'Bis 18.19&nbsp;m Arbeitshöhe (180 ATJ)', 'Ab 85&nbsp;cm Durchfahrt (Goldlift)'],
    machines: ['atj160', 'atj180', 'goldlift'] },
  { id: 'events', title: 'Events & Festzelte', short: 'Beleuchtung und Dekoration unter dem Zeltdach.', photo: 'einsatz-festzelt',
    text: 'Beleuchtung, Dekoration, Beschallung: Unter dem Zeltdach steht die Goldlift auf vier Stützen und dreht ihren Ausleger rundum. Mit dem Elektromotor arbeitet sie ohne Abgase.',
    points: ['Drehbereich ca. 360°', 'Stützteller Ø 300&nbsp;mm', 'Elektromotor 230&nbsp;V'],
    machines: ['goldlift'] }
];
const MORE_JOBS = ['Baum- und Heckenpflege', 'Storen, Leuchten und Schilder montieren', 'Glasfassaden und Fenster reinigen', 'Photovoltaik und Dachrinnen kontrollieren', 'Reklamen und Transparente aufhängen', 'Inspektionen in der Höhe'];

/* ---------- Häufige Fragen (aus Version 20, Preise exkl. MwSt.) ---------- */
const man = K.byId('atj180'), gold = K.byId('goldlift');
const FAQS = [
  ['Miete und Preise', [
    ['Wie wird der Mietpreis berechnet?', `Pro Miettag. Die beiden Manitou-Bühnen kosten ${txtN(man.priceDay)}, die Goldlift ${txtN(gold.priceDay)} pro Tag. Ab sechs Tagen gilt für alle Tage der tiefere Tagespreis: ${txtN(man.priceLong)} bzw. ${txtN(gold.priceLong)}. Alle Preise verstehen sich exkl. 8.1 % MwSt.`],
    ['Was ist im Preis inbegriffen?', `Die Hebebühne für die vereinbarten Miettage und die Versicherung der Maschine mit einem Selbstbehalt von ${txtN(C.deductible)}. Zusätzlich verrechnet werden die Mehrwertsteuer von 8.1 %, der Treibstoff nach Verbrauch und ein allfälliger Transport nach Aufwand.`],
    ['Warum kosten sechs Tage weniger als fünf?', `Ab dem sechsten Tag gilt der tiefere Tagespreis für die ganze Mietdauer. Mit einer Manitou-Bühne kosten fünf Tage ${txtN(K.estimate('atj180', 5).net)}, sechs Tage ${txtN(K.estimate('atj180', 6).net)} (exkl. MwSt.).`],
    ['Vermieten Sie auch an Privatpersonen?', 'Nein. Wir vermieten unsere Hebebühnen nur an Firmen und Gewerbetreibende, etwa an Handwerks-, Bau- und Gartenbaubetriebe. Deshalb verstehen sich alle Preise exkl. 8.1 % MwSt.'],
    ['Ist meine Anfrage verbindlich?', 'Nein. Mit der Anfrage reservieren Sie noch nichts. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Erst wenn Sie diese bestätigen, ist die Bühne für Sie reserviert.']
  ]],
  ['Maschinen und Technik', [
    ['Hebebühne, Arbeitsbühne, Hubarbeitsbühne – was vermieten Sie?', 'Hubarbeitsbühnen, also Hebebühnen, mit denen Personen in der Höhe arbeiten: zwei Gelenk-Teleskopbühnen (Manitou 180 ATJ und 160 ATJ) und eine Raupen-Arbeitsbühne (Hinowa Goldlift 14.70). Hebebühnen für Autos vermieten wir nicht.'],
    ['Welche Bühne brauche ich für meine Höhe?', 'Massgebend ist die Arbeitshöhe: Die Manitou 180 ATJ reicht bis 18.19 m, die Manitou 160 ATJ bis 16.21 m und die Goldlift bis 14 m (mit zwei Personen 12.60 m). Steht die Bühne nicht direkt unter dem Arbeitspunkt, zählt zusätzlich die seitliche Reichweite. Der Bühnenfinder rechnet beides für Sie.'],
    ['Was ist der Unterschied zwischen Arbeitshöhe und Plattformhöhe?', 'Die Plattformhöhe ist die Höhe des Korbbodens. Die Arbeitshöhe liegt 2 m darüber: So hoch reichen Sie im Korb stehend mit den Händen.'],
    ['Kommt eine Bühne durch ein Gartentor?', 'Die Hinowa Goldlift 14.70 ist eingefahren nur 78 cm breit und passt durch Durchgänge ab 85 cm. Mit 0.50 daN/cm² Bodendruck schont sie Rasen und Platten.'],
    ['Kann ich in einer Halle arbeiten?', 'Ja, mit der Goldlift. Sie hat neben dem Benzinmotor einen 230-V-Elektromotor und arbeitet damit abgasfrei. Die beiden Manitou-Bühnen fahren mit Diesel.'],
    ['Wie viel Material darf in den Korb?', 'Am meisten trägt die Manitou 160 ATJ: 408 kg in einem Korb von 2.30 × 0.90 m, genug für drei Personen. Die 180 ATJ trägt 230 kg, die Goldlift 200 kg. Für die volle Höhe der Goldlift gelten 120 kg.'],
    ['Wie weit reichen die Bühnen zur Seite?', 'Die Manitou 180 ATJ reicht bis 10.51 m, die 160 ATJ bis 8.52 m, die Goldlift bis 7.00 m (mit zwei Personen 5.70 m). Auf grosser Höhe ist die Reichweite kleiner. Das Reichweiten-Diagramm zeigt die Werte für Ihren Arbeitspunkt.']
  ]],
  ['Transport und Übergabe', [
    ['Wo hole ich die Bühne ab?', `Auf dem Werkhof der ${C.operator} an der ${C.street} in Sirnach TG, Richtung Wil. Den Zeitpunkt der Übergabe vereinbaren wir mit Ihnen.`],
    ['Liefern Sie die Bühne auch?', 'Ja. Auf Wunsch liefern wir die Bühne auf Ihre Baustelle. Den Transport verrechnen wir nach Aufwand. Geben Sie in der Anfrage einfach den Einsatzort an.'],
    ['Wie schwer und wie gross sind die Bühnen?', 'Manitou 180 ATJ: 7’430 kg, 2.32 m breit, eingefahren 5.56 m lang. Manitou 160 ATJ: 7’500 kg, 2.45 m breit, eingefahren 4.89 m lang. Hinowa Goldlift 14.70: ca. 1’700 kg, 0.78 m breit, 3.98 m lang.']
  ]],
  ['Sicherheit', [
    ['Wer darf eine Hebebühne bedienen?', 'Hubarbeitsbühnen dürfen nur Personen bedienen, die für die jeweilige Gerätekategorie ausgebildet sind. So verlangt es die Suva. Bitte stellen Sie sicher, dass alle Bedienpersonen entsprechend ausgebildet sind.'],
    ['Bei welchem Wind darf ich arbeiten?', 'Für die Goldlift gilt im Betrieb eine zulässige Windgeschwindigkeit von 12.5 m/s, das sind 45 km/h. Massgebend sind die Angaben in der Betriebsanleitung der jeweiligen Bühne.'],
    ['Wie stark darf der Boden geneigt sein?', 'Die Manitou-Bühnen dürfen im Arbeitsbetrieb höchstens 5° geneigt stehen. Die Goldlift lässt sich auf Gelände mit bis zu 10° (18 %) Neigung abstützen und wird dabei waagrecht ausgerichtet.']
  ]]
];

/* ---------- Kopf, Menü, Fuss ---------- */
const NAV = [
  ['mietpark/' + SLUG.atj180 + '/', '180 ATJ', 'atj180'],
  ['mietpark/' + SLUG.atj160 + '/', '160 ATJ', 'atj160'],
  ['mietpark/' + SLUG.goldlift + '/', 'Goldlift', 'goldlift'],
  ['mietpark/', 'Vergleich', 'mietpark'],
  ['einsatzbereiche/', 'Einsatz', 'einsatzbereiche'],
  ['preise/', 'Preise', 'preise'],
  ['service/', 'Service', 'service'],
  ['kontakt/', 'Kontakt', 'kontakt']
];
const MENU = [
  ['mietpark/' + SLUG.atj180 + '/', 'Manitou 180 ATJ', 'atj180'],
  ['mietpark/' + SLUG.atj160 + '/', 'Manitou 160 ATJ', 'atj160'],
  ['mietpark/' + SLUG.goldlift + '/', 'Hinowa Goldlift 14.70', 'goldlift'],
  ['mietpark/', 'Vergleich und Reichweite', 'mietpark'],
  ['einsatzbereiche/', 'Einsatzbereiche', 'einsatzbereiche'],
  ['preise/', 'Preise', 'preise'],
  ['service/', 'Service', 'service'],
  ['faq/', 'Häufige Fragen', 'faq'],
  ['kontakt/', 'Kontakt', 'kontakt']
];
const cur = (c, k) => c === k ? ' aria-current="page"' : '';

function header(r, c, local) {
  return `<header class="gn${local ? ' gn--static' : ''}" data-gn>
    <div class="gn-in">
      <a class="gn-logo" href="${home(r)}"${c === 'home' ? ' aria-current="page"' : ''}><img src="${r}assets/keller-logo.png" alt="${BRAND} – zur Startseite" width="560" height="175"></a>
      <nav class="gn-nav" aria-label="Hauptnavigation">
        ${NAV.map(n => `<a href="${r}${n[0]}"${cur(c, n[2])}>${n[1]}</a>`).join('')}
      </nav>
      <a class="gn-tel" href="${C.phoneHref}" aria-label="Anrufen: ${C.phone}">${icon('phone')}<span>${C.phone}</span></a>
      <a class="pill pill--xs gn-cta" href="${ask(r)}">Anfragen</a>
      <button class="gn-burger" type="button" aria-expanded="false" aria-controls="menu" data-burger><span class="sr">Menü öffnen</span><span class="gn-burger-in" aria-hidden="true"><i></i><i></i></span></button>
    </div>
  </header>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="menu-nav" aria-label="Menü">
      <ul>
        ${MENU.map(n => `<li><a href="${r}${n[0]}"${cur(c, n[2])}>${n[1]}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <div class="menu-foot">
      <a class="pill pill--l" href="${ask(r)}">Anfragen</a>
      <a class="pill pill--l pill--line" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
      <p><a href="${r}impressum/">Impressum</a><a href="${r}datenschutz/">Datenschutz</a></p>
    </div>
  </div>`;
}

function footer(r, trail) {
  const col = (title, links) => `<div class="ft-col">
          <h2>${title}</h2>
          <ul>
            ${links.map(l => `<li><a href="${l[0]}"${l[2] ? ' target="_blank" rel="noopener"' : ''}>${l[1]}</a></li>`).join('\n            ')}
          </ul>
        </div>`;
  const crumbs = trail && trail.length ? `<nav class="ft-crumbs" aria-label="Sie sind hier">
        <ol>
          <li><a href="${home(r)}">Keller Hebebühnen</a></li>
          ${trail.map((t, i) => i === trail.length - 1 ? `<li aria-current="page">${t[0]}</li>` : `<li><a href="${t[1]}">${t[0]}</a></li>`).join('\n          ')}
        </ol>
      </nav>` : '';
  return `<footer class="ft">
    <div class="wrap">
      ${crumbs}
      <p class="ft-note">Vermietung an Firmen und Gewerbetreibende. Alle Preise in Schweizer Franken exkl. ${VAT_PCT} MwSt. Zusätzlich verrechnet werden der Treibstoff nach Verbrauch und, wenn wir liefern, der Transport nach Aufwand. Die Preise sind Richtpreise, verbindlich ist unsere Offerte. Technische Daten nach Angaben der Hersteller, ohne Gewähr. Alle Fotos zeigen unsere eigenen Maschinen. Manitou und Hinowa sind Marken ihrer Inhaber.</p>
      <div class="ft-cols">
        ${col('Mietpark', M.map(m => [machineUrl(r, m.id), full(m)]).concat([[r + 'mietpark/', 'Vergleich und Reichweite'], [r + 'mietpark/#finder', 'Bühnenfinder']]))}
        ${col('Miete', [[r + 'preise/', 'Preise'], [r + 'preise/#rechner', 'Preisrechner'], [r + 'einsatzbereiche/', 'Einsatzbereiche'], [r + 'service/#ablauf', 'Ablauf der Miete'], [r + 'service/#lieferung', 'Lieferung und Transport'], [r + 'service/#sicherheit', 'Sicherheit'], [r + 'faq/', 'Häufige Fragen']])}
        <div class="ft-col ft-contact">
          <h2>Kontakt</h2>
          <a class="ft-tel" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
          <ul>
            <li><a href="mailto:${C.email}">${C.email}</a></li>
            <li><a href="${ask(r)}">Mietanfrage</a></li>
            <li><a href="${r}kontakt/#formular">Kontaktformular</a></li>
            <li><a href="${C.mapsUrl}" target="_blank" rel="noopener">Route planen</a></li>
          </ul>
          <address>${BRAND} (${C.company})<br>${C.street}<br>${C.city}</address>
        </div>
      </div>
      <div class="ft-base">
        <p>© <span data-year>2026</span> ${C.company} · UID ${UID}</p>
        <ul>
          <li><a href="${r}impressum/">Impressum</a></li>
          <li><a href="${r}datenschutz/">Datenschutz</a></li>
          <li>Keine Cookies, kein Tracking</li>
        </ul>
      </div>
    </div>
  </footer>`;
}

/* «Oder einfach anrufen.» am Ende jeder Seite */
function callTile(r, title, lead) {
  return `    <section class="tile call" aria-labelledby="t-call">
      <div class="wrap">
        <h2 id="t-call">${title || 'Oder einfach anrufen.'}</h2>
        ${lead ? `<p class="sub">${lead}</p>` : ''}
        <p class="call-num"><a href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        <p class="call-addr">${BRAND}, ${C.street}, ${C.city}</p>
        <p class="actions"><a class="more" href="${C.mapsUrl}" target="_blank" rel="noopener">Route planen</a><a class="more" href="mailto:${C.email}">${C.email}</a><a class="more" href="${ask(r)}">Mietanfrage</a></p>
      </div>
    </section>`;
}

/* Kopf einer Unterseite: zentriert, wie die Kapitel von Version 14 */
function phero(o) {
  return `    <section class="phero${o.cls ? ' ' + o.cls : ''}" aria-labelledby="ph-title">
      <div class="wrap">
        ${o.eyebrow ? `<p class="eyebrow">${o.eyebrow}</p>` : ''}
        <h1 id="ph-title">${o.title}</h1>
        ${o.lead ? `<p class="sub">${o.lead}</p>` : ''}
        ${o.extra || ''}
        ${o.chips ? `<nav class="chips" aria-label="Auf dieser Seite"><ul>${o.chips.map(c => `<li><a href="${c[0]}">${c[1]}</a></li>`).join('')}</ul></nav>` : ''}
      </div>
    </section>`;
}

/* ---------- Seitengerüst ---------- */
const ADDRESS = { '@type': 'PostalAddress', streetAddress: C.street, postalCode: '8370', addressLocality: 'Sirnach', addressRegion: 'TG', addressCountry: 'CH' };
const ORG = {
  '@type': 'LocalBusiness', '@id': SITE + '#firma', name: BRAND, alternateName: 'Keller Hebebühnen-Vermietung', legalName: C.company, taxID: UID, vatID: MWST_NR, url: SITE,
  description: 'Vermietung von Hebebühnen (Hubarbeitsbühnen bis 18 m Arbeitshöhe) an Firmen und Gewerbe, ab Sirnach TG.',
  logo: SITE + 'assets/icon-512.png', image: SITE + 'assets/og-image.jpg', telephone: PHONE_INTL, email: C.email,
  priceRange: 'CHF ' + numN(MIN) + '–' + numN(350) + ' pro Tag exkl. MwSt.', address: ADDRESS, geo: GEO, hasMap: C.mapsUrl, currenciesAccepted: 'CHF'
};
const offer = (m, url) => ({
  '@type': 'Offer', url: url, businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
  price: m.priceDay.toFixed(2), priceCurrency: 'CHF', availability: 'https://schema.org/InStock',
  eligibleCustomerType: 'http://purl.org/goodrelations/v1#Business',
  priceSpecification: { '@type': 'UnitPriceSpecification', price: m.priceDay.toFixed(2), priceCurrency: 'CHF', unitCode: 'DAY', valueAddedTaxIncluded: false },
  description: 'Mietpreis pro Tag exkl. MwSt., ab ' + C.longRentDays + ' Tagen ' + txtN(m.priceLong) + ' pro Tag, nur für Firmen und Gewerbe', seller: { '@id': SITE + '#firma' }
});
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Startseite', '']].concat(items).map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })) });

function layout(o) {
  const r = o.root;
  const css = ['css/kit.css'].concat(o.css || [], ['css/site.css']);
  const js = ['js/data.js', 'js/kit.js'].concat(o.js || [], ['js/site.js']);
  const canonical = SITE + o.path;
  return `<!DOCTYPE html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(o.title)}</title>
  <meta name="description" content="${esc(o.desc)}">
  <meta name="robots" content="${LIVE && !o.noindex ? 'index, follow' : 'noindex, nofollow'}">
  <link rel="canonical" href="${canonical}">${LIVE && o.path === '' ? `\n  <meta name="google-site-verification" content="${GOOGLE_VERIFY}">` : ''}
  <meta name="theme-color" content="#FFFFFF">
  <meta name="format-detection" content="telephone=no">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_CH">
  <meta property="og:site_name" content="${BRAND}">
  <meta property="og:title" content="${esc(o.title)}">
  <meta property="og:description" content="${esc(o.desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE}assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${o.base ? `<base href="${SITE}">\n  ` : ''}<link rel="icon" href="${r}favicon.ico" sizes="48x48">
  <link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png">
  <link rel="manifest" href="${r}site.webmanifest">
  ${o.preload || ''}
  ${css.map(f => `<link rel="stylesheet" href="${r}${f}?v=${assetVer(f)}">`).join('\n  ')}
  ${(o.ld || []).map(d => `<script type="application/ld+json">${JSON.stringify(d)}</script>`).join('\n  ')}
</head>
<body class="${o.cls}">
  <a class="skip" href="#inhalt">Zum Inhalt springen</a>
  ${header(r, o.cur, !!o.local)}
${o.local || ''}
  <main id="inhalt" tabindex="-1">
${o.body}
  </main>
  ${footer(r, o.trail)}
  ${js.map(f => `<script src="${r}${f}?v=${assetVer(f)}" defer></script>`).join('\n  ')}
</body>
</html>
`;
}

/* ---------- Bausteine ---------- */
const priceLine = m => `<p class="price-line"><span>${chfN(m.priceDay)} pro Tag exkl. MwSt.</span><span>ab ${C.longRentDays} Tagen ${chfN(m.priceLong)}</span></p>`;
const factsDl = list => `<dl class="facts">
          ${list.map(f => `<div><dd>${f[0]}${f[1] ? `<span>${f[1]}</span>` : ''}</dd><dt>${f[2]}</dt></div>`).join('\n          ')}
        </dl>`;

/* Die drei Bühnen nebeneinander (aus Version 14, mit Preis und Link zur Unterseite) */
const CMP = [
  ['Arbeitshöhe', m => m2(m.workHeight) + '&nbsp;m'],
  ['Zur Seite', m => m2(m.reach) + '&nbsp;m'],
  ['Im Korb', m => m.payload + '&nbsp;kg'],
  ['Personen', m => String(m.persons)],
  ['Breite', m => m2(m.width) + '&nbsp;m'],
  ['Gewicht', m => (m.id === 'goldlift' ? 'ca. ' : '') + kg(m.weight) + '&nbsp;kg'],
  ['Pro Tag exkl. MwSt.', m => chfN(m.priceDay)],
  ['Antrieb', m => m.drive]
];
function compareCols(r) {
  return `<div class="cols">
          ${M.map(m => `<div class="col">
            <a class="col-img" href="${machineUrl(r, m.id)}" tabindex="-1" aria-hidden="true">${fleet(r, m.id, '(max-width: 760px) 30vw, 280px', '')}</a>
            <h3><a href="${machineUrl(r, m.id)}">${X[m.id].nav}</a></h3>
            <p class="col-title">${X[m.id].title}</p>
            <dl>
              ${CMP.map(row => `<div><dd>${row[1](m)}</dd><dt>${row[0]}</dt></div>`).join('\n              ')}
            </dl>
            <p class="col-act"><a class="pill pill--s" href="${ask(r, m.id)}"${r ? '' : ` data-request="${m.id}"`}>Anfragen<span class="sr"> ${full(m)}</span></a><a class="more more--s" href="${machineUrl(r, m.id)}">Alles zur ${X[m.id].nav}</a></p>
          </div>`).join('\n          ')}
        </div>`;
}

/* Arbeitsdiagramm als statisches SVG: alle Bühnen (Übersicht) oder eine (Datenblatt, ohne JavaScript) */
function diagram(ms, o) {
  o = o || {};
  const S = 30, XM = 12, YM = 20, L = 46, Tp = 16, B = 46, R = 14;
  const W = L + XM * S + R, H = Tp + YM * S + B;
  const px = x => +(L + x * S).toFixed(1), py = y => +(Tp + (YM - y) * S).toFixed(1);
  const d = poly => Array.from(poly).map((p, i) => (i ? 'L' : 'M') + px(p[0]) + ' ' + py(p[1])).join(' ') + ' Z';
  let g = '';
  for (let x = 0; x <= XM; x++) g += `<line class="dg-g${x % 2 ? '' : ' dg-g2'}" x1="${px(x)}" x2="${px(x)}" y1="${py(0)}" y2="${py(YM)}"/>`;
  for (let y = 1; y <= YM; y++) g += `<line class="dg-g${y % 2 ? '' : ' dg-g2'}" x1="${px(0)}" x2="${px(XM)}" y1="${py(y)}" y2="${py(y)}"/>`;
  for (let y = 2; y < YM; y += 2) g += `<text class="dg-t" x="${L - 8}" y="${py(y) + 4}" text-anchor="end">${y}</text>`;
  for (let x = 0; x <= XM; x += 2) g += `<text class="dg-t" x="${px(x)}" y="${py(0) + 20}" text-anchor="middle">${x}</text>`;
  g += `<text class="dg-t dg-tt" x="${L - 8}" y="${py(YM) + 4}" text-anchor="end">m</text>`;
  g += `<text class="dg-t dg-tt" x="${px(XM)}" y="${py(0) + 39}" text-anchor="end">Seitlicher Abstand ab Drehmitte in m</text>`;
  let shapes = '', marks = '';
  ms.forEach(m => {
    shapes += `<path class="dg-e dg-e--${IDX[m.id]}" d="${d(m.envelope)}"/>`;
    if (ms.length === 1 && m.envelope2) shapes += `<path class="dg-e dg-e2" d="${d(m.envelope2)}"/>`;
    if (o.labels) marks += `<text class="dg-l dg-l--${IDX[m.id]}" x="${px(0) + 7}" y="${py(m.workHeight) - 7}">${X[m.id].nav} · ${m2(m.workHeight)} m</text>`;
  });
  if (ms.length === 1) {
    const m = ms[0], maxX = Math.max.apply(null, Array.from(m.envelope).map(p => p[0]));
    marks += `<line class="dg-m" x1="${px(0)}" x2="${px(XM)}" y1="${py(m.workHeight)}" y2="${py(m.workHeight)}"/><text class="dg-l" x="${px(XM) - 4}" y="${py(m.workHeight) - 7}" text-anchor="end">Arbeitshöhe ${m2(m.workHeight)} m</text>`;
    if (Math.abs(maxX - m.reach) < 0.05) marks += `<line class="dg-m" x1="${px(m.reach)}" x2="${px(m.reach)}" y1="${py(0)}" y2="${py(m.workHeight)}"/><text class="dg-l" x="${px(m.reach) + 6}" y="${py(0) - 8}">${m2(m.reach)} m</text>`;
  }
  const label = ms.length === 1
    ? `Arbeitsdiagramm ${full(ms[0])}: Arbeitshöhe bis ${m2(ms[0].workHeight)} m, seitliche Reichweite bis ${m2(ms[0].reach)} m`
    : 'Arbeitsbereiche der drei Hebebühnen: ' + ms.map(m => `${full(m)} bis ${m2(m.workHeight)} m hoch und ${m2(m.reach)} m zur Seite`).join(', ');
  return `<svg class="dg${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
            ${g}
            ${shapes}
            ${marks}
            <line class="dg-ground" x1="${px(0) - 20}" x2="${px(XM)}" y1="${py(0)}" y2="${py(0)}"/>
            <rect class="dg-base" x="${px(0) - 15}" y="${py(0) - 14}" width="30" height="11" rx="2.5"/><circle class="dg-wheel" cx="${px(0) - 8}" cy="${py(0) - 3.5}" r="3.5"/><circle class="dg-wheel" cx="${px(0) + 8}" cy="${py(0) - 3.5}" r="3.5"/>
          </svg>`;
}

/* Preistafel (schwarz) */
function priceBoard(r, o) {
  o = o || {};
  return `<div class="prices">
          ${M.map(m => `<div class="price">
            <h3>${o.links ? `<a href="${machineUrl(r, m.id)}">${X[m.id].nav}</a>` : X[m.id].nav}</h3>
            <p class="price-big">${numN(m.priceDay)}</p>
            <p class="price-unit">Franken pro Tag</p>
            <p class="price-long">Ab ${C.longRentDays} Tagen ${chfN(m.priceLong)} pro Tag.</p>
          </div>`).join('\n          ')}
        </div>`;
}

/* Bühnenfinder (aus Version 20): Vorschlag für die Startwerte schon im HTML */
const FD_DEFAULT = { h: 10, d: 3 };
function finder(r) {
  const res = T.recommend({ h: FD_DEFAULT.h, d: FD_DEFAULT.d, access: 'wide', persons: 1 });
  const best = res.best ? res.best.id : null;
  const cards = M.map(m => {
    const f = res.all[m.id];
    const st = m.id === best ? 'is-best is-ok' : (f.ok ? 'is-ok' : 'is-no');
    const why = f.ok ? `Reicht bis ${m2(f.top)}&nbsp;m Arbeitshöhe, auf ${FD_DEFAULT.h.toFixed(1)}&nbsp;m Höhe bis ${(Math.floor(f.reach * 10) / 10).toFixed(1)}&nbsp;m zur Seite.` : f.why;
    return `<article class="fd-card ${st}" data-fd-card="${m.id}">
              ${fleet(r, m.id, '(max-width: 760px) 30vw, 200px', '')}
              <div class="fd-body">
                <p class="fd-state" data-fd-state>${m.id === best ? 'Unsere Empfehlung' : (f.ok ? 'Passt auch' : 'Passt nicht')}</p>
                <h3>${full(m)}</h3>
                <p class="fd-why" data-fd-why>${why}</p>
                <p class="fd-price">${chfN(m.priceDay)} pro Tag exkl. MwSt.</p>
                <p class="fd-act"><a class="pill pill--s" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a><a class="more more--s" href="${machineUrl(r, m.id)}">Alles zur ${X[m.id].nav}</a></p>
              </div>
            </article>`;
  }).join('\n            ');
  const seg = (name, opts) => `<div class="seg seg--${opts.length}">${opts.map(o => `<label><input type="radio" name="${name}" value="${o[0]}"${o[2] ? ' checked' : ''}><span>${o[1]}</span></label>`).join('')}</div>`;
  return `<div class="finder" data-finder>
          <div class="fd-ctrls" role="group" aria-label="Angaben zu Ihrem Einsatz" data-fd-form>
            <div class="fd-ctrl">
              <div class="fd-top"><label for="fd-h">Arbeitshöhe</label><output for="fd-h" data-fd-out="h">${FD_DEFAULT.h.toFixed(1)}&nbsp;m</output></div>
              <input class="range" id="fd-h" type="range" min="2" max="19" step="0.5" value="${FD_DEFAULT.h}" data-fd="h" aria-describedby="fd-h-hint">
              <p class="fd-hint" id="fd-h-hint">Die Höhe, auf der Sie arbeiten: Plattformhöhe plus 2&nbsp;m.</p>
            </div>
            <div class="fd-ctrl">
              <div class="fd-top"><label for="fd-d">Seitlicher Abstand</label><output for="fd-d" data-fd-out="d">${FD_DEFAULT.d.toFixed(1)}&nbsp;m</output></div>
              <input class="range" id="fd-d" type="range" min="0" max="11" step="0.5" value="${FD_DEFAULT.d}" data-fd="d" aria-describedby="fd-d-hint">
              <p class="fd-hint" id="fd-d-hint">Wie weit die Bühne vom Arbeitspunkt entfernt steht, etwa wegen Vorgarten oder Vordach.</p>
            </div>
            <fieldset class="fd-ctrl">
              <legend>Zufahrt zum Standplatz</legend>
              ${seg('fd-access', [['wide', 'Ab 2.5&nbsp;m breit', true], ['narrow', 'Schmaler, ab 85&nbsp;cm']])}
            </fieldset>
            <fieldset class="fd-ctrl">
              <legend>Einsatzort</legend>
              ${seg('fd-place', [['out', 'Draussen', true], ['in', 'In der Halle']])}
            </fieldset>
            <fieldset class="fd-ctrl">
              <legend>Personen im Korb</legend>
              ${seg('fd-persons', [['1', '1', true], ['2', '2'], ['3', '3']])}
            </fieldset>
          </div>
          <div class="fd-result">
            <div class="fd-cards" aria-live="polite">
            ${cards}
            </div>
            <p class="fd-none" data-fd-none hidden><b>Für diesen Arbeitspunkt reicht keine unserer Bühnen.</b> Rufen Sie uns an, wir beraten Sie gerne: <a href="${C.phoneHref}">${C.phone}</a></p>
            <p class="fine">Richtwerte nach den Lastdiagrammen der Hersteller. Im Zweifel beraten wir Sie gerne.</p>
          </div>
        </div>`;
}

/* Vergleichstabelle aus kit.js, die Mietpreise exkl. MwSt. */
function compareTable() {
  let h = T.compareTable().replace('<div class="cmp-scroll">', '<div class="cmp-scroll" tabindex="0" role="region" aria-label="Technische Daten im Vergleich, seitlich scrollbar">');
  const row = (label, key) => `<tr><th scope="row">${label}</th>${M.map(m => `<td>${chfN(m[key])}</td>`).join('')}</tr>`;
  const n0 = h.length;
  h = h.replace(/<tr><th scope="row">1 bis 5 Tage, pro Tag<\/th>[\s\S]*?<\/tr>/, row('1 bis 5 Tage, pro Tag', 'priceDay'));
  h = h.replace(/<tr><th scope="row">ab 6 Tagen, pro Tag<\/th>[\s\S]*?<\/tr>/, row('ab 6 Tagen, pro Tag', 'priceLong'));
  h = h.replace('<tr class="cmp-group"><th colspan="4" scope="colgroup">Miete</th></tr>', '<tr class="cmp-group"><th colspan="4" scope="colgroup">Miete exkl. MwSt.</th></tr>');
  if (h.length === n0 || h.indexOf('Miete exkl. MwSt.') < 0) throw new Error('Preiszeilen der Vergleichstabelle nicht ersetzt');
  return h;
}

/* ======================================================================
   Startseite – Version 14, ergänzt
   ====================================================================== */
function pageHome() {
  const r = '';
  const chapters = M.map((m, i) => {
    const x = X[m.id], u = machineUrl(r, m.id);
    return `    <section class="tile${i % 2 ? '' : ' tile--grey'}" id="${m.id}" aria-labelledby="t-${m.id}">
      <div class="wrap">
        <p class="eyebrow">${full(m)} <span class="eyebrow-type">${m.type}</span></p>
        <h2 id="t-${m.id}">${x.title}</h2>
        <p class="sub">${x.short}</p>
        <p class="actions"><a class="pill" href="#anfrage" data-request="${m.id}">Anfragen<span class="sr"> ${full(m)}</span></a><a class="more" href="${u}">Alles zur ${x.nav}</a></p>
        ${priceLine(m)}
        <figure class="shot">${zoom(r, x.photo, m.id, '(max-width: 1040px) 100vw, 980px')}</figure>
        ${x.thumbs.length ? `<div class="thumbs">${x.thumbs.map(n => zoom(r, n, m.id, '160px')).join('')}</div>` : ''}
        ${factsDl(x.facts)}
        <p class="links-row"><a class="more" href="${u}#arbeitsbereich">Arbeitsbereich</a><a class="more" href="${u}#daten">Technische Daten</a><a class="more" href="${u}#preis">Preisrechner</a></p>
      </div>
    </section>`;
  }).join('\n\n');

  const strip = ['einsatz-wohnhaus', '180-holzlager', 'einsatz-bauernhaus', 'einsatz-hinterhof', '160-wohnblock', 'einsatz-festzelt', 'einsatz-buero', 'einsatz-halle', 'einsatz-holzbau'];
  const picks = M.map(m => `<label><input type="radio" name="maschine" value="${m.id}"><span>${X[m.id].nav}</span></label>`).join('');

  const body = `    <section class="hero" id="top" aria-labelledby="hero-title">
      <div class="wrap">
        <h1 id="hero-title"><span class="hero-kicker">Hebebühnen mieten in Sirnach TG<span class="sr">:</span></span> Hoch hinaus.</h1>
        <p class="sub">Drei Arbeitsbühnen zum Mieten. Bis 18&nbsp;Meter. Ab Sirnach bei Wil.</p>
        <p class="actions"><a class="pill" href="#anfrage">Anfragen</a><a class="pill pill--line" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        <p class="hero-note"><span>Beratung und freie Termine am Telefon.</span><a class="more" href="#${M[0].id}">Die Bühnen ansehen</a></p>
        <figure class="hero-shot">
          ${img(r, '180-werkhof', 'Rote Manitou 180 ATJ, hoch ausgefahren vor dem Werkhof in Sirnach. Am Arbeitskorb hängen ein Banner «Miete mich!» und eine Schweizer Fahne.', '(max-width: 600px) 86vw, 520px', { eager: true })}
        </figure>
      </div>
    </section>

${chapters}

    <section class="tile tile--grey" id="vergleich" aria-labelledby="t-vergleich">
      <div class="wrap">
        <h2 id="t-vergleich">Welche passt?</h2>
        <p class="sub">Drei Bühnen. Jede kann eine Sache am besten.</p>
        ${compareCols(r)}
        <p class="links-row"><a class="more" href="mietpark/#finder">Bühnenfinder</a><a class="more" href="mietpark/#vergleich">Alle Daten im Vergleich</a></p>
      </div>
    </section>

    <section class="tile teaser" aria-labelledby="t-reach">
      <div class="wrap">
        <h2 id="t-reach">Reicht sie bis dorthin?</h2>
        <p class="sub">Arbeitshöhe und seitlichen Abstand einstellen. Das Diagramm zeigt, welche Bühne Ihren Arbeitspunkt erreicht.</p>
        <p class="actions"><a class="pill" href="mietpark/#reichweite">Reichweite prüfen</a></p>
        <a class="teaser-fig" href="mietpark/#reichweite" tabindex="-1" aria-hidden="true">${diagram(M, { labels: true, cls: 'dg--teaser' }).replace(/ role="img" aria-label="[^"]*"/, ' focusable="false"')}</a>
      </div>
    </section>

    <section class="tile tile--grey" id="einsatz" aria-labelledby="t-einsatz">
      <div class="wrap">
        <h2 id="t-einsatz">Im Einsatz.</h2>
        <p class="sub">Fassade, Dach, Halle, Hinterhof. Alle Fotos zeigen unsere eigenen Maschinen.</p>
      </div>
      <div class="strip" tabindex="0" role="region" aria-label="Fotos im Einsatz, seitlich scrollbar">
        <ul>
          ${strip.map(n => `<li><figure>${zoom(r, n, 'einsatz', '(max-width: 760px) 60vw, 420px')}<figcaption>${CAP[n][1]}</figcaption></figure></li>`).join('\n          ')}
        </ul>
      </div>
      <div class="wrap">
        <p class="links-row"><a class="more" href="einsatzbereiche/">Alle Einsatzbereiche</a></p>
      </div>
    </section>

    <section class="tile tile--black" id="preise" aria-labelledby="t-preise">
      <div class="wrap">
        <h2 id="t-preise">Ein Preis pro Tag.</h2>
        <p class="sub">Ab sechs Tagen wird jeder Tag günstiger.</p>
        ${priceBoard(r)}
        <p class="small">Preise in Schweizer Franken exkl. ${VAT_PCT} MwSt. Wir vermieten an Firmen und Gewerbetreibende. Zusätzlich verrechnet werden der Treibstoff nach Verbrauch und, wenn wir liefern, der Transport nach Aufwand. Die Bühnen sind versichert, der Selbstbehalt beträgt ${chfN(C.deductible)}. Richtpreise, verbindlich ist unsere Offerte.</p>
        <p class="links-row"><a class="more more--light" href="preise/">Preise im Detail und Preisrechner</a></p>
      </div>
    </section>

    <section class="tile" id="ablauf" aria-labelledby="t-ablauf">
      <div class="wrap">
        <h2 id="t-ablauf">Anfragen. Abholen. Arbeiten.</h2>
        <ol class="steps">
          <li><h3>Anfragen</h3><p>Bühne und Tage wählen. Wir prüfen den Termin und senden Ihnen eine Offerte.</p></li>
          <li><h3>Abholen</h3><p>Offerte bestätigen und die Bühne an der ${C.street} in Sirnach abholen. Oder wir liefern.</p></li>
          <li><h3>Arbeiten</h3><p>Danach zurückbringen. Abgerechnet werden die Miettage, der Treibstoff und ein allfälliger Transport.</p></li>
        </ol>
        <p class="small steps-note">Die Anfrage ist unverbindlich. Der Mietvertrag kommt erst zustande, wenn Sie unsere Offerte bestätigen.</p>
        <p class="links-row"><a class="more" href="service/#ablauf">Ablauf im Detail</a><a class="more" href="service/#sicherheit">Sicherheit</a><a class="more" href="faq/">Häufige Fragen</a></p>
      </div>
    </section>

    <section class="tile tile--grey" id="anfrage" aria-labelledby="t-anfrage">
      <div class="wrap wrap--form">
        <h2 id="t-anfrage">Anfragen.</h2>
        <p class="sub">Für Firmen und Gewerbe. Unverbindlich, die Offerte kommt von uns.</p>
        <noscript><p class="note">Das Formular braucht JavaScript. Rufen Sie an: <a href="${C.phoneHref}">${C.phone}</a> oder schreiben Sie an <a href="mailto:${C.email}">${C.email}</a>.</p></noscript>

        <form class="form" data-form novalidate autocomplete="on">
          <fieldset data-field="maschine">
            <legend>Welche Bühne?</legend>
            <div class="seg seg--3">${picks}</div>
          </fieldset>

          <fieldset data-field="zeitraum">
            <legend>Wann?</legend>
            <p class="hint" data-cal-hint>Ersten und letzten Miettag antippen. Für einen einzelnen Tag genügt ein Tipp.</p>
            <div class="card"><div data-calendar></div></div>
          </fieldset>

          <div class="total" data-est-state="empty" aria-live="polite">
            <p class="total-label">Richtpreis exkl. MwSt.</p>
            <p class="total-big" data-total>Noch offen</p>
            <p class="total-sub" data-total-sub>–</p>
          </div>

          <fieldset>
            <legend>Wie kommt die Bühne zu Ihnen?</legend>
            <div class="seg seg--2"><label><input type="radio" name="transport" value="Abholung in Sirnach" checked><span>Ich hole sie ab</span></label><label><input type="radio" name="transport" value="Lieferung an Einsatzort (nach Aufwand)"><span>Bitte liefern</span></label></div>
          </fieldset>

          <fieldset>
            <legend>Wer fragt an?</legend>
            <div class="fields">
              <div class="field" data-field="name"><label for="f-name">Vor- und Nachname</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
              <div class="field" data-field="firma"><label for="f-firma">Firma</label><input id="f-firma" name="firma" type="text" autocomplete="organization"></div>
              <div class="field" data-field="email"><label for="f-email">E-Mail</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email"></div>
              <div class="field" data-field="telefon"><label for="f-tel">Telefon</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
              <div class="field field--wide" data-field="einsatzort"><label for="f-ort">Einsatzort (PLZ und Ort)</label><input id="f-ort" name="einsatzort" type="text" autocomplete="address-level2"></div>
              <div class="field field--wide"><label for="f-msg">Nachricht <em>optional</em></label><textarea id="f-msg" name="nachricht" rows="3" placeholder="Was ist geplant? Angaben zu Zufahrt und Untergrund helfen uns bei der Offerte."></textarea></div>
            </div>
            <div class="hp" aria-hidden="true"><label>Bitte leer lassen <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
            <div class="field check" data-field="datenschutz">
              <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Ich bin einverstanden, dass meine Angaben für diese Anfrage über Google (Gmail) per E-Mail an uns übermittelt und dabei allenfalls im Ausland, etwa in den USA, bearbeitet werden. Mehr dazu in der <a href="datenschutz/">Datenschutzerklärung</a>.</span></label>
            </div>
          </fieldset>

          <div class="send">
            <button class="pill pill--l pill--block" type="submit"><span>Anfrage senden</span><span class="spinner" aria-hidden="true"></span></button>
            <p class="send-note">Unverbindlich. Sie erhalten sofort eine Eingangsbestätigung per E-Mail, danach unsere Offerte. Reserviert ist die Bühne erst, wenn Sie die Offerte bestätigen.</p>
            <div class="bk-status" data-status role="status" aria-live="polite"></div>
          </div>
        </form>

        <div class="thanks" data-success hidden tabindex="-1">
          <svg class="thanks-check" viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24"/><path d="M15 27l7.5 7.5L37 19"/></svg>
          <h3>Danke.</h3>
          <p data-success-text>Wir melden uns so rasch wie möglich.</p>
          <button class="more" type="button" data-success-reset>Weitere Anfrage stellen</button>
        </div>
      </div>
    </section>

${callTile(r)}`;

  const ld = [Object.assign({ '@context': 'https://schema.org' }, ORG, {
    makesOffer: M.map(m => Object.assign(offer(m, SITE + 'mietpark/' + SLUG[m.id] + '/'), {
      name: 'Miete ' + full(m) + ' – ' + m.type + ', ' + m2(m.workHeight) + ' m Arbeitshöhe',
      itemOffered: { '@id': SITE + 'mietpark/' + SLUG[m.id] + '/#produkt' }
    }))
  }), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '#website', name: BRAND, alternateName: ['Keller Hebebühnen-Vermietung', 'keller-hebebuehnen.ch'], url: SITE, inLanguage: 'de-CH', publisher: { '@id': SITE + '#firma' } }];

  return layout({
    root: r, path: '', cur: 'home', cls: 'p-home',
    title: 'Hebebühnen mieten in Sirnach TG | ' + BRAND,
    desc: `Hebebühnen mieten in Sirnach TG bei Wil: drei Arbeitsbühnen bis 18 m Arbeitshöhe für Firmen und Gewerbe, ab ${txtN(MIN)} pro Tag exkl. MwSt. Abholung oder Lieferung.`,
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, '180-werkhof', 800)}" imagesrcset="${srcset(r, '180-werkhof')}" imagesizes="(max-width: 600px) 86vw, 520px">`,
    js: ['js/booking.js'], ld: ld, body: body
  });
}

/* ======================================================================
   Vergleich, Bühnenfinder und Reichweite
   ====================================================================== */
function pageFleet() {
  const r = '../';
  const body = `${phero({ eyebrow: 'Mietpark', title: 'Welche passt?', lead: 'Drei Hebebühnen im Vergleich. Mit Bühnenfinder und Reichweiten-Diagramm.',
    chips: [['#finder', 'Bühnenfinder'], ['#reichweite', 'Reichweite'], ['#vergleich', 'Technische Daten']] })}

    <section class="tile tile--grey tile--tight" aria-labelledby="t-three">
      <div class="wrap">
        <h2 class="sr" id="t-three">Die drei Hebebühnen</h2>
        ${compareCols(r)}
      </div>
    </section>

    <section class="tile" id="finder" aria-labelledby="t-finder">
      <div class="wrap wrap--wide">
        <h2 id="t-finder">Bühnenfinder.</h2>
        <p class="sub">Fünf Angaben genügen. Wir zeigen die günstigste Bühne, die Ihren Arbeitspunkt erreicht.</p>
        ${finder(r)}
      </div>
    </section>

    <section class="tile tile--grey" id="reichweite" aria-labelledby="t-reach">
      <div class="wrap wrap--wide">
        <h2 id="t-reach">Reicht sie bis dorthin?</h2>
        <p class="sub">Arbeitshöhe und seitlichen Abstand einstellen oder den Punkt im Diagramm ziehen. Die Flächen zeigen den Arbeitsbereich jeder Bühne nach dem Lastdiagramm des Herstellers.</p>
        <div class="reach-box" data-reach></div>
        <noscript><figure class="dg-fig">${diagram(M, { labels: true })}</figure></noscript>
      </div>
    </section>

    <section class="tile" id="vergleich" aria-labelledby="t-cmp">
      <div class="wrap wrap--wide">
        <h2 id="t-cmp">Alle Daten im Vergleich.</h2>
        <p class="sub">Angaben der Hersteller. Der beste Wert jeder Zeile ist hervorgehoben.</p>
        <div class="cmp-wrap">
          ${compareTable()}
        </div>
        <p class="fine">Mietpreise pro Tag in Schweizer Franken exkl. ${VAT_PCT} MwSt., ohne Treibstoff und Transport.</p>
      </div>
    </section>

${callTile(r, 'Lieber persönlich?', 'Wir helfen Ihnen, die passende Bühne zu finden.')}`;

  return layout({
    root: r, path: 'mietpark/', cur: 'mietpark', cls: 'p-fleet',
    title: 'Welche Hebebühne passt? Vergleich und Reichweite | ' + BRAND,
    desc: 'Unsere drei Hebebühnen im Vergleich: Manitou 180 ATJ (18.19 m), Manitou 160 ATJ (408 kg Korblast) und Hinowa Goldlift 14.70 (78 cm schmal). Mit Bühnenfinder und Reichweiten-Diagramm.',
    css: ['css/reach.css'], js: ['js/reach.js'], trail: [['Vergleich und Reichweite']],
    ld: [crumbLd([['Vergleich und Reichweite', 'mietpark/']])], body: body
  });
}

/* ======================================================================
   Eine Seite je Bühne – das «Unterfenster» mit allen Angaben
   ====================================================================== */
function pageMachine(m) {
  const r = '../../', x = X[m.id];
  const others = M.filter(o => o.id !== m.id);
  const lead = x.photos[0];
  const est = K.estimate(m.id, 3);
  const start = [Math.round(m.reach * 0.55), Math.round(m.workHeight * 0.62)];

  const local = `  <nav class="ln" aria-label="${full(m)}" data-ln>
    <div class="ln-in">
      <p class="ln-title"><a href="#top"><span class="ln-brand">${m.brand} </span>${m.name}</a></p>
      <button class="ln-toggle" type="button" aria-expanded="false" aria-controls="ln-list" data-ln-toggle><span class="sr">Abschnitte zeigen</span>${icon('down')}</button>
      <ul class="ln-list" id="ln-list">
        <li><a href="#top">Übersicht</a></li>
        <li><a href="#einsatz">Einsatz</a></li>
        <li><a href="#arbeitsbereich">Arbeitsbereich</a></li>
        <li><a href="#daten">Technische Daten</a></li>
        <li><a href="#preis">Preis</a></li>
      </ul>
      <a class="ln-tel" href="${C.phoneHref}" aria-label="Anrufen: ${C.phone}">${icon('phone')}<span>${C.phone}</span></a>
      <a class="pill pill--xs" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
    </div>
  </nav>`;

  const thumbs = x.photos.length > 1 ? `<div class="thumbs">${x.photos.slice(1).map(n => zoom(r, n, 'fotos', '160px')).join('')}</div>` : '';

  const body = `    <section class="phero phero--machine" id="top" aria-labelledby="ph-title">
      <div class="wrap">
        <img class="print-only print-logo" src="${r}assets/keller-logo.png" alt="" width="560" height="175">
        <p class="eyebrow">${x.title}</p>
        <h1 id="ph-title">${full(m)}</h1>
        <p class="sub">${x.sub}</p>
        <p class="actions"><a class="pill" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a><a class="pill pill--line" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        ${priceLine(m)}
        <figure class="shot">${zoom(r, lead, 'fotos', '(max-width: 1040px) 100vw, 980px', { eager: true })}<figcaption>${CAP[lead][1]}</figcaption></figure>
        ${thumbs}
        ${factsDl(x.pfacts)}
      </div>
    </section>

    <section class="tile tile--grey" id="einsatz" aria-labelledby="t-use">
      <div class="wrap">
        <h2 id="t-use">Dafür eignet sie sich.</h2>
        <p class="sub">${x.short}</p>
        <div class="duo">
          <div class="card">
            <h3>Einsatz</h3>
            <ul class="list list--check">
              ${x.good.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="card">
            <h3>Gut zu wissen</h3>
            <ul class="list list--info">
              ${x.know(r).map(t => `<li>${icon('info')}<span>${t}</span></li>`).join('\n              ')}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="tile" id="arbeitsbereich" aria-labelledby="t-area">
      <div class="wrap wrap--wide">
        <h2 id="t-area">So hoch und so weit reicht der Korb.</h2>
        <p class="sub">Arbeitshöhe und seitlichen Abstand einstellen oder den Punkt im Diagramm ziehen. Gemessen ab der Drehmitte der Bühne.</p>
        <div class="reach-box" data-reach data-ids="${m.id}" data-start="${start.join(',')}"></div>
        <noscript><figure class="dg-fig">${diagram([m])}</figure></noscript>
        <figure class="dg-fig print-only">${diagram([m], { cls: 'dg--print' })}</figure>
        <dl class="kv">
          <div><dt>Arbeitshöhe max.</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
          <div><dt>Plattformhöhe max.</dt><dd>${m2(m.platformHeight)}&nbsp;m</dd></div>
          <div><dt>Seitliche Reichweite max.</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
          ${m.id === 'goldlift' ? '<div><dt>Mit 2 Personen (200&nbsp;kg)</dt><dd>12.60&nbsp;m hoch, 5.70&nbsp;m zur Seite</dd></div>' : '<div><dt>Drehung des Oberwagens</dt><dd>350°</dd></div>'}
        </dl>
        <p class="fine">Richtwerte nach dem Lastdiagramm des Herstellers. Arbeitshöhe = Plattformhöhe + 2&nbsp;m. Massgebend sind Betriebsanleitung und Lastdiagramm an der Maschine.</p>
        <p class="links-row"><a class="more" href="../#reichweite">Mit den anderen Bühnen vergleichen</a></p>
      </div>
    </section>

    <section class="tile tile--grey" id="daten" aria-labelledby="t-data">
      <div class="wrap">
        <h2 id="t-data">Technische Daten.</h2>
        <p class="sub">Vollständige Angaben nach Datenblatt des Herstellers.</p>
        <p class="actions"><button class="pill pill--line" type="button" data-print>${icon('print')}Datenblatt drucken</button></p>
        <div class="spec-cols">${T.specTables(m).replace(/<td>< /g, '<td>&lt; ')}</div>
      </div>
    </section>

    <section class="tile tile--black" id="preis" aria-labelledby="t-price">
      <div class="wrap">
        <h2 id="t-price">Ein Preis pro Tag.</h2>
        <p class="sub">Ab sechs Tagen gilt der tiefere Tagespreis – für die ganze Mietdauer.</p>
        <div class="tiers">
          <div><p class="price-big">${numN(m.priceDay)}</p><p class="price-unit">Franken pro Tag, 1 bis 5 Tage</p><p class="price-net">exkl. ${VAT_PCT} MwSt.</p></div>
          <div><p class="price-big">${numN(m.priceLong)}</p><p class="price-unit">Franken pro Tag, ab ${C.longRentDays} Tagen</p><p class="price-net">exkl. ${VAT_PCT} MwSt.</p></div>
        </div>
        <div class="calc" data-calc="${m.id}">
          <p class="calc-label" id="calc-l">Wie viele Tage?</p>
          <div class="stepper" role="group" aria-labelledby="calc-l">
            <button type="button" data-step="-1" aria-label="Einen Tag weniger">${icon('minus')}</button>
            <output data-calc-days>3 Tage</output>
            <button type="button" data-step="1" aria-label="Einen Tag mehr">${icon('plus')}</button>
          </div>
          <div class="calc-out" aria-live="polite">
            <p class="calc-price" data-calc-price>${chfN(est.net)}</p>
            <p class="calc-sub" data-calc-sub>3 × ${chfN(est.rate)}, exkl. MwSt.</p>
            <p class="calc-tip" data-calc-tip hidden></p>
          </div>
          <a class="pill pill--l pill--white" href="${ask(r, m.id, '&tage=3')}" data-calc-go>Mit 3 Tagen anfragen</a>
        </div>
        <p class="small">Inbegriffen: die Bühne für die vereinbarten Miettage und die Maschinenversicherung (Selbstbehalt ${chfN(C.deductible)}). Zusätzlich: ${VAT_PCT} MwSt., Treibstoff nach Verbrauch und, wenn wir liefern, der Transport nach Aufwand. Richtpreise, verbindlich ist unsere Offerte.</p>
      </div>
    </section>

    <section class="tile" id="weitere" aria-labelledby="t-more">
      <div class="wrap">
        <h2 id="t-more">Weitere Bühnen.</h2>
        <div class="minis">
          ${others.map(o => `<a class="mini" href="${machineUrl(r, o.id)}">
            ${fleet(r, o.id, '(max-width: 760px) 40vw, 220px', '')}
            <span class="mini-txt"><span class="eyebrow">${full(o)}</span><b>${X[o.id].title}</b><span>${m2(o.workHeight)}&nbsp;m · ${o.payload}&nbsp;kg · ${chfN(o.priceDay)} pro Tag</span></span>
          </a>`).join('\n          ')}
        </div>
        <p class="links-row"><a class="more" href="../">Alle Bühnen vergleichen</a></p>
      </div>
    </section>

${callTile(r, 'Fragen zur ' + x.nav + '?', 'Wir beraten Sie gerne und nennen Ihnen freie Termine.')}`;

  const ld = [{
    '@context': 'https://schema.org', '@type': 'Product', '@id': SITE + 'mietpark/' + SLUG[m.id] + '/#produkt', name: full(m), category: m.type,
    brand: { '@type': 'Brand', name: m.brand }, description: plain(x.sub),
    image: SITE + 'assets/img/' + lead + '-' + PH[lead][2][PH[lead][2].length - 1] + '.webp',
    offers: offer(m, SITE + 'mietpark/' + SLUG[m.id] + '/')
  }, crumbLd([['Vergleich und Reichweite', 'mietpark/'], [full(m), 'mietpark/' + SLUG[m.id] + '/']])];

  return layout({
    root: r, path: 'mietpark/' + SLUG[m.id] + '/', cur: m.id, cls: 'p-machine', local: local,
    title: full(m) + ' mieten in Sirnach | ' + BRAND, desc: desc(m),
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, lead, 800)}" imagesrcset="${srcset(r, lead)}" imagesizes="(max-width: 1040px) 100vw, 980px">`,
    css: ['css/reach.css'], js: ['js/reach.js'], trail: [['Vergleich und Reichweite', r + 'mietpark/'], [full(m)]], ld: ld, body: body
  });
}

/* ======================================================================
   Einsatzbereiche
   ====================================================================== */
function pageApps() {
  const r = '../';
  const tiles = APPS.map((a, i) => `    <section class="tile${i % 2 ? ' tile--grey' : ''}" id="${a.id}" aria-labelledby="ap-${a.id}">
      <div class="wrap">
        <p class="eyebrow">Einsatzbereich ${String(i + 1).padStart(2, '0')}</p>
        <h2 id="ap-${a.id}">${a.title}</h2>
        <p class="sub">${a.short}</p>
        <figure class="shot shot--m">${zoom(r, a.photo, 'apps', '(max-width: 820px) 100vw, 760px')}<figcaption>${cap(a.photo)}</figcaption></figure>
        <p class="text">${a.text}</p>
        <ul class="ticks">
          ${a.points.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('\n          ')}
        </ul>
        <p class="fits-label">Passende Bühnen</p>
        <ul class="fits">
          ${a.machines.map(id => { const m = K.byId(id); return `<li><a href="${machineUrl(r, id)}">${fleet(r, id, '64px', '')}<span><b>${full(m)}</b><small>${m2(m.workHeight)}&nbsp;m · ${chfN(m.priceDay)} pro Tag</small></span></a></li>`; }).join('\n          ')}
        </ul>
        ${a.link ? `<p class="links-row"><a class="more" href="${r}${a.link[0]}">${a.link[1]}</a></p>` : ''}
      </div>
    </section>`).join('\n\n');

  const body = `${phero({ eyebrow: 'Einsatzbereiche', title: 'Für jede Arbeit die passende Bühne.', lead: 'Fassaden, Dächer, Hallen, Hinterhöfe – so setzen Sie unsere Hebebühnen ein, und darauf kommt es an.',
    chips: APPS.map(a => ['#' + a.id, a.title]) })}

${tiles}

    <section class="tile tile--black" aria-labelledby="t-more">
      <div class="wrap">
        <h2 id="t-more">Und vieles mehr.</h2>
        <p class="sub">Ihre Arbeit ist nicht dabei? Beschreiben Sie uns Ihren Einsatz – wir sagen Ihnen, welche Bühne passt.</p>
        <ul class="jobs">
          ${MORE_JOBS.map(j => `<li>${j}</li>`).join('\n          ')}
        </ul>
        <p class="actions"><a class="pill pill--white" href="${r}mietpark/#finder">Zum Bühnenfinder</a><a class="more more--light" href="${C.phoneHref}">${C.phone}</a></p>
      </div>
    </section>

${callTile(r)}`;

  return layout({
    root: r, path: 'einsatzbereiche/', cur: 'einsatzbereiche', cls: 'p-apps',
    title: 'Einsatzbereiche: Fassade, Dach, Halle, Hinterhof | ' + BRAND,
    desc: 'Wofür sich unsere Hebebühnen eignen: Fassaden, Dachuntersichten, Hallen, enge Zufahrten, Holzbau und Festzelte – mit der jeweils passenden Bühne.',
    trail: [['Einsatzbereiche']], ld: [crumbLd([['Einsatzbereiche', 'einsatzbereiche/']])], body: body
  });
}

/* ======================================================================
   Preise
   ====================================================================== */
function pagePrices() {
  const r = '../';
  const DAYS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21];
  const e5 = K.estimate('atj180', 5), e6 = K.estimate('atj180', 6);
  const seg = M.map((m, i) => `<label><input type="radio" name="pc-m" value="${m.id}"${i ? '' : ' checked'}><span>${X[m.id].nav}</span></label>`).join('');
  const table = `<table class="table table--prices">
            <caption class="sr">Richtpreise nach Mietdauer, exkl. ${VAT_PCT} MwSt.</caption>
            <thead><tr><th scope="col">Mietdauer</th>${M.map(m => `<th scope="col">${full(m)}</th>`).join('')}</tr></thead>
            <tbody>
              ${DAYS.map(d => `<tr${d === C.longRentDays ? ' class="is-switch"' : ''}><th scope="row">${d} ${d === 1 ? 'Tag' : 'Tage'}${d === C.longRentDays ? '<small>tieferer Tagespreis</small>' : ''}</th>${M.map(m => { const e = K.estimate(m.id, d); return `<td><b>${chfN(e.net)}</b></td>`; }).join('')}</tr>`).join('\n              ')}
            </tbody>
          </table>`;

  const body = `${phero({ eyebrow: 'Preise', title: 'Ein Preis pro Tag.', lead: 'Ab dem sechsten Tag gilt der tiefere Tagespreis – für die ganze Mietdauer. Alle Preise exkl. ' + VAT_PCT + ' MwSt., für Firmen und Gewerbe.',
    chips: [['#rechner', 'Preisrechner'], ['#tabelle', 'Preise nach Mietdauer'], ['#konditionen', 'Was gilt']] })}

    <section class="tile tile--black" aria-labelledby="t-board">
      <div class="wrap">
        <h2 id="t-board" class="sr">Tagespreise</h2>
        ${priceBoard(r, { links: true })}
        <p class="small">Alle Preise in Schweizer Franken exkl. ${VAT_PCT} MwSt. Wir vermieten an Firmen und Gewerbetreibende. Zusätzlich verrechnet werden der Treibstoff nach Verbrauch und, wenn wir liefern, der Transport nach Aufwand.</p>
      </div>
    </section>

    <section class="tile tile--grey" id="rechner" aria-labelledby="t-calc">
      <div class="wrap wrap--form">
        <h2 id="t-calc">Was kostet meine Miete?</h2>
        <p class="sub">Bühne und Mietdauer wählen. Gezählt werden Kalendertage, inklusive erstem und letztem Miettag.</p>
        <div class="pcalc" data-pcalc>
          <fieldset>
            <legend>Hebebühne</legend>
            <div class="seg seg--3">${seg}</div>
          </fieldset>
          <div class="pcalc-days">
            <div class="pcalc-top"><label for="pc-d">Mietdauer</label><output for="pc-d" data-pc-out>5 Tage</output></div>
            <input class="range" id="pc-d" type="range" min="1" max="30" step="1" value="5" data-pc-days>
          </div>
          <dl class="pcalc-out">
            <div><dt>Tagespreis exkl. MwSt.</dt><dd data-pc="rate">${chfN(e5.rate)}</dd></div>
            <div class="is-total"><dt>Miete exkl. MwSt.</dt><dd data-pc="net">${chfN(e5.net)}</dd></div>
            <div><dt>Inkl. ${VAT_PCT} MwSt.</dt><dd data-pc="gross">${chfD(e5.gross)}</dd></div>
          </dl>
          <p class="pcalc-tip" data-pc="tip">${icon('info')}<span>6 Tage kosten ${chfN(e6.net)} und damit weniger als 5 Tage.</span></p>
          <a class="pill pill--l pill--block" href="${ask(r, 'atj180', '&tage=5')}" data-pc-go>Mit diesen Angaben anfragen</a>
          <p class="fine">Ohne Treibstoff und Transport. Verbindlich ist unsere Offerte.</p>
        </div>
      </div>
    </section>

    <section class="tile" id="tabelle" aria-labelledby="t-table">
      <div class="wrap wrap--wide">
        <h2 id="t-table">Preise nach Mietdauer.</h2>
        <p class="sub">Richtpreise exkl. ${VAT_PCT} MwSt. Ohne Treibstoff und Transport.</p>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabelle der Richtpreise, seitlich scrollbar">
          ${table}
        </div>
      </div>
    </section>

    <section class="tile tile--grey" id="konditionen" aria-labelledby="t-cond">
      <div class="wrap">
        <h2 id="t-cond">Was gilt.</h2>
        <div class="conds">
          <div class="card">
            <h3>${icon('check')}Im Mietpreis inbegriffen</h3>
            <ul>
              <li>Die Hebebühne für die vereinbarten Miettage</li>
              <li>Versicherung der Maschine, Selbstbehalt ${chfN(C.deductible)}</li>
            </ul>
          </div>
          <div class="card">
            <h3>${icon('plus')}Zusätzlich verrechnet</h3>
            <ul>
              <li>${VAT_PCT} Mehrwertsteuer</li>
              <li>Treibstoff nach Verbrauch</li>
              <li>Transport nach Aufwand, wenn wir liefern</li>
            </ul>
          </div>
          <div class="card">
            <h3>${icon('info')}Gut zu wissen</h3>
            <ul>
              <li>Wir vermieten an Firmen und Gewerbetreibende</li>
              <li>Die Anfrage ist unverbindlich</li>
              <li>Der Mietvertrag kommt zustande, wenn Sie unsere Offerte bestätigen</li>
              <li>Bedienen dürfen nur ausgebildete Personen (<a href="${r}service/#sicherheit">Sicherheit</a>)</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

${callTile(r)}`;

  return layout({
    root: r, path: 'preise/', cur: 'preise', cls: 'p-prices',
    title: `Preise: Hebebühne mieten ab ${txtN(MIN)} pro Tag | ${BRAND}`,
    desc: `Mietpreise exkl. MwSt. für Firmen und Gewerbe: Manitou 180 ATJ und 160 ATJ ${txtN(350)} pro Tag, Hinowa Goldlift ${txtN(250)}. Ab 6 Tagen ${txtN(250)} bzw. ${txtN(200)} pro Tag. Mit Preisrechner.`,
    trail: [['Preise']], ld: [crumbLd([['Preise', 'preise/']])], body: body
  });
}

/* ======================================================================
   Service
   ====================================================================== */
function pageService() {
  const r = '../';
  const dims = [
    ['Gewicht', m => (m.id === 'goldlift' ? 'ca. ' : '') + kg(m.weight) + '&nbsp;kg'],
    ['Breite', m => m.id === 'goldlift' ? '0.78&nbsp;m' : m2(m.width) + '&nbsp;m'],
    ['Länge (Transport)', m => ({ atj180: '5.56&nbsp;m', atj160: '4.89&nbsp;m', goldlift: 'ca. 3.98&nbsp;m' })[m.id]],
    ['Höhe (Transport)', m => ({ atj180: '2.56&nbsp;m', atj160: '2.94&nbsp;m', goldlift: 'ca. 1.98&nbsp;m' })[m.id]]
  ];
  const SAFE = [
    ['users', 'Nur mit Ausbildung', `Hubarbeitsbühnen dürfen nur Personen bedienen, die für die jeweilige Gerätekategorie ausgebildet sind. So verlangt es die <a href="${SUVA}" target="_blank" rel="noopener">Suva</a>.`],
    ['gauge', 'Untergrund prüfen', 'Der Boden muss die Last tragen. Bodendruck: 180 ATJ 10&nbsp;daN/cm², 160 ATJ 11.60&nbsp;daN/cm², Goldlift-Raupe 0.50&nbsp;daN/cm², Goldlift-Stütze max. 1.9&nbsp;daN/cm².'],
    ['level', 'Neigung beachten', 'Die Manitou-Bühnen arbeiten bis 5° Neigung. Die Goldlift lässt sich bis 10° (18&nbsp;%) Geländeneigung abstützen und wird dabei waagrecht ausgerichtet.'],
    ['wind', 'Wind und Wetter', 'Für die Goldlift gilt im Betrieb eine zulässige Windgeschwindigkeit von 12.5&nbsp;m/s (45&nbsp;km/h). Massgebend ist die Betriebsanleitung jeder Bühne.'],
    ['weight', 'Korblast einhalten', '180 ATJ: 230&nbsp;kg, 2 Personen. 160 ATJ: 408&nbsp;kg, 3 Personen. Goldlift: 200&nbsp;kg, 2 Personen – für die volle Höhe 120&nbsp;kg.'],
    ['warn', 'Arbeitsbereich sichern', 'Den Bereich unter und um die Bühne absperren, Freileitungen und Hindernisse beachten. Die Checkliste der Suva hilft bei der Kontrolle am Einsatzort.']
  ];
  const STEPS = [
    ['Anfrage senden', 'Wählen Sie Bühne und Mietzeitraum und geben Sie den Einsatzort an. Den Richtpreis sehen Sie bereits im Formular. Sie erhalten sofort eine Eingangsbestätigung per E-Mail.'],
    ['Offerte erhalten', 'Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte mit allen Kosten.'],
    ['Bestätigen', 'Mit Ihrer Bestätigung der Offerte kommt der Mietvertrag zustande. Die Bühne ist dann für den vereinbarten Zeitraum für Sie reserviert.'],
    ['Übergabe', `Sie holen die Bühne an der ${C.street} in Sirnach ab, oder wir liefern sie auf Ihre Baustelle. Den Zeitpunkt vereinbaren wir mit Ihnen.`],
    ['Rückgabe und Abrechnung', 'Nach dem Einsatz geben Sie die Bühne zurück. Verrechnet werden die Miettage, der Treibstoff nach Verbrauch und ein allfälliger Transport.']
  ];

  const body = `${phero({ eyebrow: 'Service', title: 'Rund um die Miete.', lead: 'Transport, Ablauf, Sicherheit und Versicherung: Was Sie für einen reibungslosen Einsatz wissen sollten.',
    chips: [['#lieferung', 'Lieferung &amp; Transport'], ['#ablauf', 'Ablauf'], ['#sicherheit', 'Sicherheit'], ['#versicherung', 'Versicherung'], ['#datenblaetter', 'Datenblätter']] })}

    <section class="tile tile--grey" id="lieferung" aria-labelledby="t-del">
      <div class="wrap">
        <h2 id="t-del">Abholen oder liefern lassen.</h2>
        <p class="sub">Sie holen die Bühne auf dem Werkhof der ${C.operator} an der ${C.street} in Sirnach ab. Auf Wunsch liefern wir sie auf Ihre Baustelle und verrechnen den Transport nach Aufwand.</p>
        <div class="duo duo--photos">
          <figure>${zoom(r, 'transport', 'lieferung', '(max-width: 760px) 100vw, 480px')}<figcaption>${cap('transport')}</figcaption></figure>
          <figure>${zoom(r, 'goldlift-transport', 'lieferung', '(max-width: 760px) 100vw, 480px')}<figcaption>${cap('goldlift-transport')}</figcaption></figure>
        </div>
        <p class="text">Die beiden Manitou-Bühnen wiegen rund 7.5&nbsp;Tonnen und werden auf dem Tieflader transportiert. Die Goldlift wiegt rund 1.7&nbsp;Tonnen. Für die Planung von Transport und Zufahrt:</p>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Gewicht und Abmessungen, seitlich scrollbar">
          <table class="table">
            <thead><tr><th scope="col">Hebebühne</th>${dims.map(d => `<th scope="col">${d[0]}</th>`).join('')}</tr></thead>
            <tbody>
              ${M.map(m => `<tr><th scope="row">${full(m)}</th>${dims.map(d => `<td>${d[1](m)}</td>`).join('')}</tr>`).join('\n              ')}
            </tbody>
          </table>
        </div>
        <p class="fine">Angaben der Hersteller. Die Goldlift fährt durch Durchgänge ab 85&nbsp;cm Breite.</p>
      </div>
    </section>

    <section class="tile" id="ablauf" aria-labelledby="t-flow">
      <div class="wrap">
        <h2 id="t-flow">Von der Anfrage bis zur Rückgabe.</h2>
        <ol class="timeline">
          ${STEPS.map(s => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('\n          ')}
        </ol>
        <p class="actions"><a class="pill" href="${ask(r)}">Anfragen</a><a class="pill pill--line" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
      </div>
    </section>

    <section class="tile tile--black" id="sicherheit" aria-labelledby="t-safe">
      <div class="wrap">
        <h2 id="t-safe">Sicher arbeiten in der Höhe.</h2>
        <p class="sub">Hubarbeitsbühnen sind sichere Arbeitsmittel, wenn die Rahmenbedingungen stimmen.</p>
        <ul class="safe">
          ${SAFE.map(s => `<li>${icon(s[0])}<h3>${s[1]}</h3><p>${s[2]}</p></li>`).join('\n          ')}
        </ul>
        <p class="links-row"><a class="more more--light" href="${SUVA_CHECK}" target="_blank" rel="noopener">Suva-Checkliste «Hubarbeitsbühnen: Kontrolle am Einsatzort»</a></p>
      </div>
    </section>

    <section class="tile" id="versicherung" aria-labelledby="t-ins">
      <div class="wrap">
        <h2 id="t-ins">Versichert.</h2>
        <p class="sub">Unsere Hebebühnen sind versichert. Im Schadenfall beträgt der Selbstbehalt ${chfN(C.deductible)}. Die Versicherung ist im Mietpreis inbegriffen.</p>
        <p class="text text--c">Bitte melden Sie uns allfällige Schäden sofort. Fragen zur Versicherung beantworten wir Ihnen gerne: <a href="${C.phoneHref}">${C.phone}</a>.</p>
      </div>
    </section>

    <section class="tile tile--grey" id="datenblaetter" aria-labelledby="t-dl">
      <div class="wrap">
        <h2 id="t-dl">Datenblätter.</h2>
        <p class="sub">Alle technischen Daten jeder Bühne auf einer Seite – zum Ansehen, Drucken oder als PDF speichern.</p>
        <ul class="dl">
          ${M.map(m => `<li><a href="${machineUrl(r, m.id)}#daten">${icon('file')}<span><b>Datenblatt ${full(m)}</b><small>${m.type}, ${m2(m.workHeight)}&nbsp;m Arbeitshöhe</small></span></a></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

${callTile(r)}`;

  return layout({
    root: r, path: 'service/', cur: 'service', cls: 'p-service',
    title: 'Service: Lieferung, Ablauf und Sicherheit | ' + BRAND,
    desc: 'Hebebühne abholen in Sirnach oder liefern lassen, Ablauf der Miete, Sicherheit nach Suva und Versicherung mit Selbstbehalt CHF 1’000.–.',
    trail: [['Service']], ld: [crumbLd([['Service', 'service/']])], body: body
  });
}

/* ======================================================================
   Häufige Fragen
   ====================================================================== */
function pageFaq() {
  const r = '../';
  const groups = FAQS.map((g, i) => `    <section class="tile${i % 2 ? ' tile--grey' : ''}" id="faq-${i + 1}" aria-labelledby="fq-${i + 1}">
      <div class="wrap wrap--form">
        <h2 id="fq-${i + 1}">${g[0]}.</h2>
        <div class="faq">
          ${g[1].map(q => `<details><summary>${q[0]}<span class="faq-ic" aria-hidden="true">${icon('plus')}</span></summary><p>${q[1]}</p></details>`).join('\n          ')}
        </div>
      </div>
    </section>`).join('\n\n');

  const body = `${phero({ eyebrow: 'Hilfe', title: 'Häufige Fragen.', lead: 'Antworten rund um Miete, Technik, Transport und Sicherheit.', chips: FAQS.map((g, i) => ['#faq-' + (i + 1), g[0]]) })}

${groups}

${callTile(r, 'Ihre Frage ist nicht dabei?', 'Rufen Sie uns an oder schreiben Sie uns.')}`;

  const ld = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.flatMap(g => g[1]).map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }, crumbLd([['Häufige Fragen', 'faq/']])];
  return layout({
    root: r, path: 'faq/', cur: 'faq', cls: 'p-faq',
    title: 'Häufige Fragen zur Hebebühnen-Miete | ' + BRAND,
    desc: 'Antworten zu Mietpreis, Arbeitshöhe, Reichweite, Transport, Halleneinsatz und Sicherheit bei der Miete unserer Hebebühnen in Sirnach TG.',
    trail: [['Häufige Fragen']], ld: ld, body: body
  });
}

/* ======================================================================
   Kontakt (mit «Über uns» und Standort aus Version 20)
   ====================================================================== */
function pageContact() {
  const r = '../';
  const body = `    <section class="phero" aria-labelledby="ph-title">
      <div class="wrap">
        <p class="eyebrow">Kontakt</p>
        <h1 id="ph-title">Wir sind für Sie da.</h1>
        <p class="sub">Beratung zur passenden Bühne und zu freien Terminen.</p>
        <p class="call-num"><a href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        <p class="actions"><a class="pill" href="${ask(r)}">Mietanfrage</a><a class="more" href="mailto:${C.email}">${C.email}</a><a class="more" href="#standort">Standort</a></p>
      </div>
    </section>

    <section class="tile tile--grey" id="formular" aria-labelledby="t-form">
      <div class="wrap wrap--form">
        <h2 id="t-form">Schreiben Sie uns.</h2>
        <p class="sub">Für Fragen, Beratung oder Rückmeldungen. Für eine konkrete Miete nutzen Sie am besten die <a href="${ask(r)}">Mietanfrage</a>.</p>
        <noscript><p class="note">Das Formular braucht JavaScript. Schreiben Sie uns direkt an <a href="mailto:${C.email}">${C.email}</a>.</p></noscript>
        <form class="form" data-contact novalidate autocomplete="on">
          <div class="fields">
            <div class="field field--wide" data-cfield="anliegen">
              <label for="c-anl">Ihr Anliegen</label>
              <div class="select"><select id="c-anl" name="anliegen">
                <option>Beratung zur passenden Bühne</option>
                <option>Frage zu Preisen und Konditionen</option>
                <option>Frage zu Lieferung und Transport</option>
                <option>Allgemeine Frage</option>
              </select>${icon('down')}</div>
            </div>
            <div class="field" data-cfield="name"><label for="c-name">Vor- und Nachname</label><input id="c-name" name="name" type="text" autocomplete="name"></div>
            <div class="field"><label for="c-firma">Firma <em>optional</em></label><input id="c-firma" name="firma" type="text" autocomplete="organization"></div>
            <div class="field" data-cfield="email"><label for="c-email">E-Mail</label><input id="c-email" name="email" type="email" autocomplete="email" inputmode="email"></div>
            <div class="field"><label for="c-tel">Telefon <em>optional</em></label><input id="c-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
            <div class="field field--wide" data-cfield="nachricht"><label for="c-msg">Nachricht</label><textarea id="c-msg" name="nachricht" rows="5"></textarea></div>
          </div>
          <div class="hp" aria-hidden="true"><label>Bitte leer lassen <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
          <div class="field check" data-cfield="datenschutz">
            <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Ich bin einverstanden, dass meine Angaben für diese Nachricht über Google (Gmail) per E-Mail an uns übermittelt und dabei allenfalls im Ausland, etwa in den USA, bearbeitet werden. Mehr dazu in der <a href="${r}datenschutz/">Datenschutzerklärung</a>.</span></label>
          </div>
          <div class="send">
            <button class="pill pill--l pill--block" type="submit"><span>Nachricht senden</span><span class="spinner" aria-hidden="true"></span></button>
            <p class="send-note">Sie erhalten eine Eingangsbestätigung per E-Mail. Wir antworten so rasch wie möglich.</p>
            <div class="bk-status" data-cstatus role="status" aria-live="polite"></div>
          </div>
        </form>
        <div class="thanks" data-csuccess hidden tabindex="-1">
          <svg class="thanks-check" viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24"/><path d="M15 27l7.5 7.5L37 19"/></svg>
          <h3>Danke.</h3>
          <p data-csuccess-text>Wir melden uns so rasch wie möglich bei Ihnen.</p>
          <button class="more" type="button" data-creset>Weitere Nachricht senden</button>
        </div>
      </div>
    </section>

    <section class="tile" id="ueber-uns" aria-labelledby="t-about">
      <div class="wrap">
        <h2 id="t-about">${BRAND} aus Sirnach.</h2>
        <p class="sub">Unter dem Namen ${BRAND} vermietet die ${C.company} drei eigene Hebebühnen – direkt ab dem Werkhof an der ${C.street} in Sirnach TG, Richtung Wil SG.</p>
        <div class="duo duo--about">
          <figure>${zoom(r, 'werkhof-schild', 'werkhof', '(max-width: 760px) 100vw, 460px')}<figcaption>${cap('werkhof-schild')}</figcaption></figure>
          <div class="about-txt">
            <p>Die ${C.company} ist eine Aktiengesellschaft mit Sitz in Sirnach im Hinterthurgau, Kanton Thurgau. Unser Mietpark umfasst zwei geländegängige Gelenk-Teleskopbühnen von Manitou und eine schmale Raupen-Arbeitsbühne von Hinowa – Arbeitshöhen von 14 bis 18&nbsp;Metern für Fassaden, Dächer, Hallen und enge Zufahrten.</p>
            <p>Abholung und Rückgabe erfolgen auf dem Werkhof der ${C.operator}. Auf Wunsch liefern wir die Bühne auf Ihre Baustelle.</p>
            <dl class="kv kv--left">
              <div><dt>Firma</dt><dd>${C.company}</dd></div>
              <div><dt>Rechtsform</dt><dd>Aktiengesellschaft</dd></div>
              <div><dt>Sitz</dt><dd>Sirnach TG</dd></div>
              <div><dt>UID</dt><dd>${UID}</dd></div>
              <div><dt>MWST-Nr.</dt><dd>${MWST_NR}</dd></div>
              <div><dt>Handelsregister</dt><dd>Kanton Thurgau</dd></div>
              <div><dt>Verwaltungsrat</dt><dd>${VR}</dd></div>
            </dl>
          </div>
        </div>
        <ul class="usps">
          <li>${icon('star')}<h3>Eigene Maschinen</h3><p>Wir vermieten nur unsere eigenen Bühnen. Die Fotos zeigen genau diese Maschinen.</p></li>
          <li>${icon('tag')}<h3>Offene Preise</h3><p>Tagespreise und Konditionen stehen online, exkl. MwSt.</p></li>
          <li>${icon('pin')}<h3>Kurze Wege</h3><p>Ein Standort in Sirnach, eine Telefonnummer, direkte Ansprechpartner.</p></li>
          <li>${icon('chat')}<h3>Ehrliche Beratung</h3><p>Wir empfehlen die Bühne, die zu Ihrer Arbeit passt – nicht die teuerste.</p></li>
        </ul>
      </div>
    </section>

    <section class="tile tile--grey" id="standort" aria-labelledby="t-loc">
      <div class="wrap">
        <h2 id="t-loc">Abholung und Rückgabe in Sirnach.</h2>
        <address class="addr">${BRAND}<br>Werkhof ${C.operator}<br>${C.street}<br>${C.city}<br>Schweiz</address>
        <p class="text text--c">Der Werkhof liegt an der Wilerstrasse zwischen Sirnach und Wil SG. Den Zeitpunkt der Übergabe vereinbaren wir mit Ihnen. Bitte melden Sie sich vorher telefonisch oder per Anfrage.</p>
        <p class="actions"><a class="pill" href="${C.mapsUrl}" target="_blank" rel="noopener">Route in Google Maps</a><a class="pill pill--line" href="${APPLE_MAPS}" target="_blank" rel="noopener">Apple Karten</a></p>
        <figure class="shot shot--s">${zoom(r, '180-werkhof', 'werkhof', '(max-width: 600px) 86vw, 520px')}<figcaption>${cap('180-werkhof')}</figcaption></figure>
      </div>
    </section>`;

  return layout({
    root: r, path: 'kontakt/', cur: 'kontakt', cls: 'p-contact',
    title: 'Kontakt und Standort in Sirnach TG | ' + BRAND,
    desc: `Kontakt zur Hebebühnen-Vermietung der ${C.company}: Telefon ${C.phone}, ${C.email}, ${C.street}, ${C.city}.`,
    trail: [['Kontakt']], ld: [Object.assign({ '@context': 'https://schema.org' }, ORG), crumbLd([['Kontakt', 'kontakt/']])], body: body
  });
}

/* ======================================================================
   Impressum und Datenschutz
   ====================================================================== */
function pageLegal(slug, title, lead, desc, html) {
  const r = '../';
  return layout({
    root: r, path: slug + '/', cur: slug, cls: 'p-legal', title: title + ' | ' + BRAND, desc: desc, trail: [[title]],
    body: `${phero({ eyebrow: 'Rechtliches', title: title + '.', lead: lead })}
    <section class="tile tile--legal">
      <div class="wrap wrap--text">
        <article class="prose">
${html}
        </article>
      </div>
    </section>`
  });
}

const IMPRESSUM = `          <h2>Anbieterin</h2>
          <p>${C.company}<br>Vermietung Hebebühnen<br>c/o ${C.operator}<br>${C.street}<br>${C.city}<br>Schweiz</p>
          <h2>Kontakt</h2>
          <p>Telefon: <a href="${C.phoneHref}">${C.phone}</a><br>E-Mail: <a href="mailto:${C.email}">${C.email}</a></p>
          <h2>Vertretungsberechtigte Person</h2>
          <p>${VR}, Mitglied des Verwaltungsrates, mit Einzelunterschrift</p>
          <h2>Handelsregister und Mehrwertsteuer</h2>
          <p>Rechtsform: Aktiengesellschaft<br>Sitz: Sirnach TG<br>Eingetragen im Handelsregister des Kantons Thurgau<br>Unternehmens-Identifikationsnummer (UID): ${UID}<br>Mehrwertsteuernummer: ${MWST_NR}</p>
          <h2>Abholung und Rückgabe</h2>
          <p>Die Vermietung wickeln wir zusammen mit der ${C.operator} (UID ${OPERATOR_UID}) an derselben Adresse ab. Abholung und Rückgabe der Bühnen: ${C.operator}, ${C.street}, ${C.city}.</p>
          <h2>Preise</h2>
          <p>Wir vermieten unsere Hebebühnen nur an Firmen und Gewerbetreibende, nicht an Privatpersonen. Alle Preise verstehen sich in Schweizer Franken exklusive ${VAT_PCT} Mehrwertsteuer, die zusätzlich verrechnet wird. Zum Mietpreis kommen der Treibstoff nach Verbrauch und, wenn wir die Bühne liefern, der Transport nach Aufwand. Die Preise auf dieser Website sind Richtpreise. Verbindlich ist die Offerte, die Sie nach Ihrer Anfrage von uns erhalten.</p>
          <h2>Anfrage und Vertragsschluss</h2>
          <p>Die Angaben auf dieser Website sind kein verbindliches Angebot. Mit dem Formular senden Sie uns eine unverbindliche Anfrage. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Der Mietvertrag kommt erst zustande, wenn Sie unsere Offerte bestätigen. Den Eingang Ihrer Anfrage bestätigen wir automatisch per E-Mail; diese Bestätigung ist noch keine Reservation.</p>
          <h2>Technische Daten</h2>
          <p>Die technischen Daten stammen aus den Unterlagen der Hersteller und sind ohne Gewähr. Die Arbeitsbereiche in den Diagrammen und im Bühnenfinder sind aus den Lastdiagrammen der Hersteller abgelesen und gelten als Richtwerte. Massgebend sind die Betriebsanleitung und das Lastdiagramm an der Maschine.</p>
          <h2>Marken</h2>
          <p>Manitou und Hinowa (Goldlift) sind Marken ihrer jeweiligen Inhaber. Wir nennen sie nur, um unsere Mietgeräte zu bezeichnen.</p>
          <h2>Haftung</h2>
          <p>Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen aber keine Gewähr für ihre Richtigkeit, Vollständigkeit und Aktualität. Soweit gesetzlich zulässig, haften wir nicht für Schäden, die aus dem Zugriff auf diese Website oder der Nutzung ihrer Inhalte entstehen.</p>
          <p>Links auf Websites Dritter liegen ausserhalb unseres Verantwortungsbereichs. Für deren Inhalte sind ausschliesslich die jeweiligen Betreiber verantwortlich.</p>
          <h2>Urheberrecht</h2>
          <p>Texte, Fotos und Grafiken dieser Website gehören der ${C.company} und der ${C.operator}. Alle Fotos zeigen unsere eigenen Maschinen. Jede Verwendung ausserhalb dieser Website braucht unsere schriftliche Zustimmung.</p>
          <p>Symbole: zum Teil Feather Icons (MIT-Lizenz). Schrift: die Systemschrift Ihres Geräts.</p>
          <h2>Datenschutz</h2>
          <p>Wie wir mit Personendaten umgehen, steht in der <a href="../datenschutz/">Datenschutzerklärung</a>.</p>
          <p class="fine">Stand: ${STAND}</p>`;

const DATENSCHUTZ = `          <p class="lead">Mit dieser Datenschutzerklärung informieren wir, welche Personendaten wir im Zusammenhang mit dieser Website und der Vermietung unserer Hebebühnen bearbeiten, wozu und wie lange. Massgebend ist das Schweizer Bundesgesetz über den Datenschutz (DSG). Unser Angebot richtet sich an Kundinnen und Kunden in der Schweiz.</p>
          <h2>1. Verantwortlich</h2>
          <p>${C.company}, c/o ${C.operator}, ${C.street}, ${C.city}, Schweiz<br>E-Mail: <a href="mailto:${C.email}">${C.email}</a> · Telefon: <a href="${C.phoneHref}">${C.phone}</a></p>
          <p>An diese Adresse richten Sie bitte auch Fragen zum Datenschutz und Anliegen zu Ihren Rechten.</p>
          <h2>2. Das Wichtigste in Kürze</h2>
          <ul>
            <li>Diese Website setzt keine Cookies und verwendet keine Analyse-, Werbe- oder Social-Media-Dienste.</li>
            <li>Schriften, Bilder und Programmcode kommen von dieser Website selbst. Es werden keine Inhalte Dritter nachgeladen.</li>
            <li>Personendaten erhalten wir nur, wenn Sie uns schreiben, anrufen oder ein Formular absenden. Wir verwenden sie, um Ihre Anfrage zu beantworten und eine allfällige Miete abzuwickeln.</li>
            <li>Wir verkaufen keine Daten und verwenden sie nicht für Werbung.</li>
          </ul>
          <h2>3. Besuch der Website</h2>
          <p>Die Website liegt bei GitHub Pages, einem Dienst der GitHub, Inc. (USA). Beim Aufruf übermittelt Ihr Browser technisch notwendige Daten an den Server: Ihre IP-Adresse, Datum und Uhrzeit, die aufgerufene Adresse, die zuvor besuchte Seite sowie Angaben zu Browser und Betriebssystem. GitHub speichert die IP-Adressen der Besucherinnen und Besucher nach eigenen Angaben zu Sicherheitszwecken. Wir selbst erhalten diese Protokolle nicht und werten sie nicht aus. Zweck ist der sichere und stabile Betrieb der Website.</p>
          <h2>4. Keine Cookies, kein Tracking</h2>
          <p>Diese Website setzt keine Cookies, legt keine vergleichbaren Kennungen auf Ihrem Gerät ab und erstellt keine Nutzungsprofile. Was Sie im Preisrechner, im Bühnenfinder und im Reichweiten-Diagramm einstellen, wird nur in Ihrem Browser berechnet und nicht übermittelt.</p>
          <h2>5. Mietanfrage und Kontaktformular</h2>
          <p>Wenn Sie ein Formular absenden, bearbeiten wir die Angaben, die Sie eingeben: Name, Firma, E-Mail-Adresse, Telefonnummer, Einsatzort, gewählte Hebebühne, Mietzeitraum, Übergabe und Ihre Nachricht, dazu den Zeitpunkt des Versands, die Seite, von der Sie senden, und Ihre Einwilligung. Ohne die nicht als «optional» bezeichneten Angaben können wir Ihre Anfrage nicht bearbeiten. Sie können uns stattdessen auch anrufen.</p>
          <p>Zweck: Beantwortung Ihrer Anfrage, Offerte sowie Abschluss und Abwicklung eines Mietvertrags.</p>
          <p>Die Formulare werden mit einem Dienst von Google (Google Apps Script) aus unserem Google-Konto (Gmail, Google LLC, USA) als E-Mail an uns übermittelt. Von dort erhalten Sie auch die automatische Eingangsbestätigung an die angegebene E-Mail-Adresse. Die Nachrichten gehen an ein Postfach der ${C.operator}, die für uns Anfragen beantwortet und die Übergabe der Bühnen abwickelt, und in Kopie an unser Postfach bei Google. Ein unsichtbares Feld, das nur Spam-Programme ausfüllen, schützt die Formulare vor Missbrauch.</p>
          <p>Klappt der Versand nicht, können Sie die Anfrage über Ihr eigenes E-Mail-Programm senden. Dann gelten zusätzlich die Bedingungen Ihres E-Mail-Anbieters.</p>
          <h2>6. Kontakt per E-Mail oder Telefon</h2>
          <p>Wenn Sie uns schreiben oder anrufen, bearbeiten wir Ihre Angaben, um Ihr Anliegen zu beantworten.</p>
          <h2>7. Abwicklung einer Miete</h2>
          <p>Kommt ein Mietvertrag zustande, bearbeiten wir die dafür nötigen Daten, zum Beispiel Rechnungsadresse, Mietdauer, Einsatzort und Angaben zur Übergabe, um den Vertrag zu erfüllen, Rechnung zu stellen und die Buchhaltung zu führen.</p>
          <h2>8. Empfänger</h2>
          <p>Wir geben Personendaten nur so weit bekannt, wie es für diese Zwecke nötig ist: an die ${C.operator} (Abwicklung der Vermietung), an unsere Dienstleister für Hosting (GitHub) sowie für Formularversand und E-Mail (Google und unser E-Mail-Anbieter) sowie an Behörden, wenn das Gesetz es verlangt. Die Dienstleister bearbeiten die Daten in unserem Auftrag oder in eigener Verantwortung nach ihren Datenschutzbestimmungen.</p>
          <h2>9. Bekanntgabe ins Ausland</h2>
          <p>GitHub und Google können Daten in den USA oder in anderen Ländern bearbeiten. Für die USA anerkennt der Bundesrat seit September 2024 einen angemessenen Datenschutz bei Unternehmen, die nach dem Swiss-U.S. Data Privacy Framework zertifiziert sind. Ist ein Empfänger nicht zertifiziert oder bearbeitet er Daten in einem Land ohne angemessenen Datenschutz, stützen wir die Bekanntgabe auf Ihre ausdrückliche Einwilligung im Formular (Art. 17 Abs. 1 Bst. a DSG) oder darauf, dass sie in unmittelbarem Zusammenhang mit dem Abschluss oder der Abwicklung eines Vertrags mit Ihnen steht (Art. 17 Abs. 1 Bst. b DSG).</p>
          <h2>10. Aufbewahrung</h2>
          <p>Wir bewahren Personendaten so lange auf, wie es für den jeweiligen Zweck nötig ist. Anfragen, aus denen keine Miete entsteht, löschen wir, sobald sie erledigt sind und keine Rückfragen mehr zu erwarten sind. Verträge und Buchungsbelege bewahren wir so lange auf, wie das Gesetz es verlangt, in der Regel zehn Jahre (Art. 958f OR).</p>
          <h2>11. Datensicherheit</h2>
          <p>Die Website wird verschlüsselt über HTTPS übertragen. Wir schützen Personendaten mit angemessenen technischen und organisatorischen Massnahmen vor Verlust und unbefugtem Zugriff. E-Mails werden über das Internet übertragen; vollständige Sicherheit können wir dabei nicht garantieren.</p>
          <h2>12. Ihre Rechte</h2>
          <p>Sie haben im Rahmen des DSG das Recht, Auskunft über Ihre bei uns bearbeiteten Personendaten zu verlangen, unrichtige Daten berichtigen und Daten löschen zu lassen, einer Bearbeitung zu widersprechen, Ihre Daten in einem gängigen elektronischen Format zu erhalten und eine Einwilligung jederzeit für die Zukunft zu widerrufen. Schreiben Sie uns dazu an <a href="mailto:${C.email}">${C.email}</a>. Wir können einen Nachweis Ihrer Identität verlangen.</p>
          <p>Sie können sich zudem beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB), Feldeggweg 1, 3003 Bern, <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener">www.edoeb.admin.ch</a>, beschweren.</p>
          <h2>13. Keine automatisierten Entscheide</h2>
          <p>Wir treffen keine automatisierten Einzelentscheidungen und erstellen keine Profile. Bühnenfinder und Preisrechner geben nur unverbindliche Hinweise; über Ihre Anfrage entscheiden Menschen.</p>
          <h2>14. Externe Links</h2>
          <p>Links zu Google Maps, Apple Karten, der Suva oder dem EDÖB öffnen fremde Websites erst, wenn Sie darauf klicken. Dort gelten die Datenschutzbestimmungen der jeweiligen Anbieter.</p>
          <h2>15. Änderungen</h2>
          <p>Wir können diese Datenschutzerklärung anpassen. Es gilt die auf dieser Website veröffentlichte Fassung.</p>
          <p class="fine">Stand: ${STAND}</p>`;

/* ======================================================================
   Seite nicht gefunden
   ====================================================================== */
function page404() {
  const r = '';
  const body = `${phero({ eyebrow: 'Fehler 404', title: 'Diese Seite gibt es nicht.', lead: 'Vielleicht hat sich die Adresse geändert. Hier geht es weiter:',
    extra: `<p class="actions"><a class="pill pill--l" href="./">Zur Startseite</a><a class="pill pill--l pill--line" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        <p class="links-row"><a class="more" href="mietpark/">Vergleich</a><a class="more" href="preise/">Preise</a><a class="more" href="kontakt/">Kontakt</a></p>` })}`;
  return layout({ root: r, path: '404.html', cur: '404', cls: 'p-404', base: true, noindex: true, title: 'Seite nicht gefunden | ' + BRAND, desc: 'Diese Seite gibt es nicht.', body: body });
}

/* ======================================================================
   Schreiben
   ====================================================================== */
const written = [];
/* Livegang: Jede Seite wird mit dem zuletzt veröffentlichten Stand (git HEAD der Live-Ablage) verglichen,
   ohne die ?v=-Versionsnummern. Geänderte Seiten bekommen in der Sitemap das heutige Datum (lastmod) und
   werden in CHANGED_URLS (Datei, von tools/deploy-live.sh gesetzt) für IndexNow aufgelistet. */
const { execFileSync } = require('child_process');
const TODAY = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' }).format(new Date());
const gitOut = args => { try { return execFileSync('git', ['-C', OUT].concat(args), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
const noVer = h => h.replace(/\?v=[0-9a-f]{8}/g, '');
const changed = new Set();
function finalize(html) {
  return html.split(/(<script[\s\S]*?<\/script>)/).map((part, i) => i % 2 ? part : part
    .replace(/&(?![a-zA-Z]+;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;')
    .split(C.phone).join(C.phone.replace(/ /g, '&nbsp;'))).join('');
}
function write(rel, content) {
  if (/\.html$/.test(rel)) content = finalize(content);
  if (LIVE && /index\.html$/.test(rel)) {
    const old = gitOut(['show', 'HEAD:' + rel]);
    if (old === null || noVer(old) !== noVer(content)) changed.add(rel);
  }
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
  written.push(rel);
  console.log(' ', rel.padEnd(46), (content.length / 1024).toFixed(1) + ' kB');
}

console.log('Version 21 wird erzeugt' + (LIVE ? ' (LIVE: ' + SITE + ')' : ' (Vorschau, noindex)') + ':');
write('index.html', pageHome());
write('mietpark/index.html', pageFleet());
M.forEach(m => write('mietpark/' + SLUG[m.id] + '/index.html', pageMachine(m)));
write('einsatzbereiche/index.html', pageApps());
write('preise/index.html', pagePrices());
write('service/index.html', pageService());
write('faq/index.html', pageFaq());
write('kontakt/index.html', pageContact());
write('impressum/index.html', pageLegal('impressum', 'Impressum', '', `Impressum der ${C.company}, Vermietung Hebebühnen, Sirnach TG.`, IMPRESSUM));
write('datenschutz/index.html', pageLegal('datenschutz', 'Datenschutz', 'Wie wir mit Ihren Daten umgehen.', `Datenschutzerklärung der Hebebühnen-Vermietung der ${C.company}, Sirnach TG.`, DATENSCHUTZ));
write('404.html', page404());

const PAGES = ['', 'mietpark/'].concat(M.map(m => 'mietpark/' + SLUG[m.id] + '/'), ['einsatzbereiche/', 'preise/', 'service/', 'faq/', 'kontakt/', 'impressum/', 'datenschutz/']);
const oldMap = LIVE ? gitOut(['show', 'HEAD:sitemap.xml']) || '' : '';
const lastmod = p => {
  if (!LIVE) return '';
  const rel = p + 'index.html';
  let d = TODAY;
  if (!changed.has(rel)) {
    const hit = oldMap.split('<url>').find(u => u.indexOf('<loc>' + SITE + p + '</loc>') >= 0);
    const m = hit && hit.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/);
    d = m ? m[1] : ((gitOut(['log', '-1', '--format=%cs', '--', rel]) || '').trim() || TODAY);
  }
  return `<lastmod>${d}</lastmod>`;
};
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${SITE}${p}</loc>${lastmod(p)}</url>`).join('\n')}
</urlset>
`);
if (LIVE && process.env.CHANGED_URLS) {
  /* geänderte Seiten zuerst (tools/indexnow.sh prüft an der ersten, ob der neue Stand online ist), dann entfernte */
  const gone = (gitOut(['ls-tree', '-r', '--name-only', 'HEAD']) || '').split('\n')
    .filter(f => /(^|\/)index\.html$/.test(f) && written.indexOf(f) < 0).map(f => SITE + f.replace(/index\.html$/, ''));
  const list = PAGES.filter(p => changed.has(p + 'index.html')).map(p => SITE + p).concat(gone);
  fs.writeFileSync(process.env.CHANGED_URLS, list.join('\n') + (list.length ? '\n' : ''));
  console.log('  Geänderte Seiten: ' + list.length);
}
write('robots.txt', LIVE ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` : `# Vorschau: nicht indexieren. Für den Livegang mit LIVE=1 neu erzeugen.\nUser-agent: *\nDisallow: /\n`);
write('site.webmanifest', JSON.stringify({
  name: BRAND, short_name: 'Hebebühnen', lang: 'de-CH', start_url: './', display: 'browser',
  background_color: '#FFFFFF', theme_color: '#FFFFFF',
  icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
}, null, 2) + '\n');

/* Eigene Ablage (Livegang): von Hand gepflegte Dateien aus version-21 mitnehmen */
if (OUT !== PREVIEW) {
  [['css', 'site.css'], ['js', 'site.js'], ['', 'favicon.ico']].forEach(([d, f]) => {
    fs.mkdirSync(path.join(OUT, d), { recursive: true });
    fs.copyFileSync(path.join(PREVIEW, d, f), path.join(OUT, d, f));
  });
}
/* GitHub Pages: eigene Domain und keine Jekyll-Verarbeitung */
if (LIVE) {
  const host = new URL(SITE).hostname;
  if (!/\.github\.io$/.test(host)) write('CNAME', host + '\n');
  write('.nojekyll', '');
  write(INDEXNOW_KEY + '.txt', INDEXNOW_KEY);
}
console.log('Fertig: ' + written.length + ' Dateien.');
