#!/usr/bin/env node
/* =========================================================================
   Version 20 – der fertige Auftritt.

   Aufruf:            node tools/build-v20.js
   Für den Livegang:  LIVE=1 SITE=https://www.ihre-domain.ch/ node tools/build-v20.js
                      (ohne noindex, Canonical, Sitemap und robots.txt auf SITE)

   Liest shared/data.js (Maschinen, Preise, Kontakt) und shared/kit.js
   (Vergleichstabelle, Datenblätter, Eignung) und schreibt alle Seiten nach
   version-20/. Von Hand gepflegt werden nur version-20/css/site.css und
   version-20/js/site.js. Texte und Aufbau der Seiten stehen in dieser Datei.
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..');
const OUT = path.join(REPO, 'version-20');
const LIVE = process.env.LIVE === '1';
const SITE = (process.env.SITE || 'https://marco-p-keller.github.io/keller-hebebuehnen/version-20/').replace(/\/?$/, '/');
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
const esc = s => String(s).replace(/&(?!(nbsp|amp|shy|thinsp);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = s => String(s).replace(/&nbsp;/g, ' ').replace(/&shy;/g, '').replace(/<[^>]+>/g, '');
const chf = n => 'CHF&nbsp;' + K.chf(n);
const chfPlain = n => 'CHF ' + K.chf(n);
const m2 = n => Number(n).toFixed(2);
const full = m => m.brand + ' ' + m.name;
const kg = n => K.chf(n).replace('.–', '');
const SLUG = { atj180: 'manitou-180-atj', atj160: 'manitou-160-atj', goldlift: 'hinowa-goldlift-14-70' };
const PHONE_INTL = '+41719662611';
const APPLE_MAPS = 'https://maps.apple.com/?address=Wilerstrasse%2082,%208370%20Sirnach,%20Schweiz';
const SUVA = 'https://www.suva.ch/de-ch/praevention/lebenswichtige-regeln-und-bestimmungen/asa-richtlinie/ausbildung-hubarbeitsbuehnen';

/* Pfade: r = Weg zur Wurzel ('', '../' oder '../../') */
const home = r => r || './';
const to = (r, p) => (r + p) || './';
const machineUrl = (r, id) => r + 'mietpark/' + SLUG[id] + '/';
const ask = (r, id, extra) => r + 'anfrage/' + (id ? '?maschine=' + id + (extra || '') : '');

/* Symbole: grösstenteils Feather Icons (MIT-Lizenz), als Inline-SVG */
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  zoom: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  warn: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  wind: '<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  route: '<path d="m3 11 19-9-9 19-2-8-8-2z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  height: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  reach: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  weight: '<path d="M6.5 8h11l2 12h-15z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  narrow: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/>',
  corner: '<path d="m15 14 5-5-5-5"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  hall: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35z"/><path d="M6 18h12M6 14h12"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  tent: '<path d="M3.5 21 12 4l8.5 17M2 21h20M12 13l-3.5 8M12 13l3.5 8"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  level: '<path d="M2 20h20M4 20 20 8"/><circle cx="12" cy="14" r="1"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  euro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'
};
const icon = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

/* ---------- Fotos: Name -> [Breite, Höhe, verfügbare Breiten] ---------- */
const PH = {};
Object.keys(T.PH).forEach(n => { if (n !== 'hero-gruppe') PH[n] = [T.PH[n][0], T.PH[n][1], [400].concat(Array.from(T.PH[n][2]))]; });
['fleet-180', 'fleet-160', 'fleet-goldlift'].forEach(n => { PH[n] = [1200, 1500, [160, 400, 600, 1000]]; });
PH['180-dach'][2].push(2400);
PH['160-wohnblock'][2].push(2400);
PH['einsatz-bauernhaus'] = [2400, 3200, [400, 800, 1400]];
PH['werkhof-schild'] = [2400, 3200, [400, 800, 1400]];
Object.keys(PH).forEach(n => PH[n][2].forEach(w => {
  if (!fs.existsSync(path.join(OUT, 'assets/img', `${n}-${w}.webp`))) throw new Error('Bild fehlt: ' + n + '-' + w + '.webp');
}));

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
  return `<img src="${src(r, n, def)}" srcset="${srcset(r, n)}" sizes="${sizes}" width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${o.cls ? ` class="${o.cls}"` : ''}>`;
}
function zoom(r, n, group, sizes, o) {
  return `<button class="zoom" type="button" data-lb="${group}" data-src="${largest(r, n)}" data-cap="${esc(cap(n))}" aria-label="${esc(cap(n))} – Foto vergrössern">${img(r, n, cap(n), sizes, o)}<span class="zoom-ic">${icon('zoom')}</span></button>`;
}
/* Fotoreihen im Blocksatz: jede Reihe füllt die Breite, kein Foto wird beschnitten */
function jrows(r, rows, group, sizes) {
  return '<div class="jrows">' + rows.map(row => '<div class="jrow">' + row.map(n =>
    `<figure class="jitem" style="--ar:${(PH[n][0] / PH[n][1]).toFixed(4)}">${zoom(r, n, group, sizes)}</figure>`).join('') + '</div>').join('') + '</div>';
}

/* ---------- Inhalte je Maschine ---------- */
const X = {
  atj180: {
    nav: '180 ATJ', badge: 'Höchste Reichweite', icon: 'height',
    card: 'Kommt am höchsten und am weitesten zur Seite.',
    sub: 'Gelenk-Teleskopbühne mit 18.19&nbsp;m Arbeitshöhe und 10.51&nbsp;m seitlicher Reichweite. Die höchste Bühne unseres Mietparks – mit Allradantrieb für Baustelle und Gelände.',
    desc: 'Manitou 180 ATJ mieten in Sirnach TG: Gelenk-Teleskopbühne, 18.19 m Arbeitshöhe, 10.51 m Reichweite, Allrad. CHF 350.– pro Tag, ab 6 Tagen CHF 250.–.',
    photos: ['180-dach', '180-holzlager', '180-werkhof', 'werkhof-schild', 'transport'],
    facts: [['18.19', 'm', 'Arbeitshöhe'], ['10.51', 'm', 'Seitliche Reichweite'], ['230', 'kg', 'Korblast, 2 Personen'], ['45', '%', 'Steigfähigkeit, Allrad']],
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
    nav: '160 ATJ', badge: 'Grösste Korblast', icon: 'weight',
    card: 'Trägt am meisten: drei Personen samt Material.',
    sub: 'Gelenk-Teleskopbühne mit 408&nbsp;kg Korblast für bis zu drei Personen. 16.21&nbsp;m Arbeitshöhe, 8.52&nbsp;m seitliche Reichweite und Allradantrieb.',
    desc: 'Manitou 160 ATJ mieten in Sirnach TG: Gelenk-Teleskopbühne, 408 kg Korblast, 3 Personen, 16.21 m Arbeitshöhe. CHF 350.– pro Tag, ab 6 Tagen CHF 250.–.',
    photos: ['160-wohnblock'],
    facts: [['408', 'kg', 'Korblast, 3 Personen'], ['16.21', 'm', 'Arbeitshöhe'], ['8.52', 'm', 'Seitliche Reichweite'], ['2.30', 'm', 'Korblänge']],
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
    nav: 'Goldlift 14.70', badge: 'Schmal und elektrisch', icon: 'narrow',
    card: 'Passt durchs Gartentor und arbeitet auch in der Halle.',
    sub: 'Raupen-Arbeitsbühne mit 14&nbsp;m Arbeitshöhe. Eingefahren nur 78&nbsp;cm breit, 1’700&nbsp;kg leicht und mit 230-V-Elektromotor für Arbeiten in der Halle.',
    desc: 'Hinowa Goldlift 14.70 mieten in Sirnach TG: Raupenbühne, 14 m Arbeitshöhe, Durchfahrt ab 85 cm, Elektromotor 230 V. CHF 250.– pro Tag, ab 6 Tagen CHF 200.–.',
    photos: ['einsatz-wohnhaus', 'goldlift-halle', 'goldlift-fassade', 'einsatz-bauernhaus', 'goldlift-stuetzen', 'goldlift-transport', 'einsatz-altbau', 'einsatz-hinterhof', 'einsatz-buero', 'einsatz-festzelt', 'einsatz-halle', 'einsatz-holzbau'],
    facts: [['78', 'cm', 'Breite eingefahren'], ['14.00', 'm', 'Arbeitshöhe'], ['1’700', 'kg', 'Gewicht, auf Raupen'], ['230', 'V', 'Elektromotor für innen']],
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

/* ---------- Einsatzbereiche ---------- */
const APPS = [
  { id: 'fassade', icon: 'grid', title: 'Fassaden & Fenster', short: 'Streichen, reinigen, Fenster und Storen montieren.', photo: 'einsatz-wohnhaus',
    text: 'Für Arbeiten an Fassaden bis 14&nbsp;m Arbeitshöhe genügt oft die kompakte Goldlift. Sie steht auf vier Stützen direkt vor dem Haus und schont Rasen und Platten. Für höhere Gebäude oder wenn die Bühne weiter entfernt stehen muss, wählen Sie eine der beiden Manitou-Bühnen.',
    points: ['Arbeitshöhe = Plattformhöhe + 2&nbsp;m', 'Abstand zur Fassade einrechnen, etwa für Vorgarten oder Vordach', 'Mit zwei Personen erreicht die Goldlift 12.60&nbsp;m'],
    machines: ['goldlift', 'atj160', 'atj180'] },
  { id: 'dach', icon: 'home', title: 'Dach, Dachrand & Untersicht', short: 'Dachrinnen, Untersichten und Kamine bis 18&nbsp;m.', photo: '180-dach',
    text: 'Dachuntersichten, Dachrinnen und Kamine liegen oft hoch und hinter einem Vordach. Die Manitou 180 ATJ erreicht 18.19&nbsp;m Arbeitshöhe und reicht bis 10.51&nbsp;m zur Seite. Ihr Korb lässt sich um je 90° nach links und rechts drehen.',
    points: ['18.19&nbsp;m Arbeitshöhe, 10.51&nbsp;m seitliche Reichweite', 'Korb 1.80 × 0.80&nbsp;m für zwei Personen', 'Allradantrieb und 45&nbsp;% Steigfähigkeit'],
    machines: ['atj180', 'atj160'] },
  { id: 'hindernisse', icon: 'corner', title: 'Über Hindernisse hinweg', short: 'Über Anbauten, Holzlager und Hecken hinweg arbeiten.', photo: '180-holzlager',
    text: 'Gelenk-Teleskopbühnen arbeiten mit einem geknickten Ausleger. So erreichen sie Stellen hinter Anbauten, Holzlagern, Hecken oder Mauern. Entscheidend ist, wie weit die Bühne auf der benötigten Höhe zur Seite reicht.',
    points: ['Knickpunkt des Auslegers: 7.55&nbsp;m (180 ATJ) und 7.40&nbsp;m (160 ATJ)', 'Oberwagen dreht um 350°', 'Reichweite auf Ihrer Arbeitshöhe im Diagramm prüfen'],
    machines: ['atj180', 'atj160'], link: ['mietpark/#reichweite', 'Arbeitspunkt im Diagramm prüfen'] },
  { id: 'mehrfamilienhaus', icon: 'building', title: 'Mehrfamilienhäuser & Balkone', short: 'Zu dritt und mit Material im grossen Korb.', photo: '160-wohnblock',
    text: 'Für Montagen an Balkonen, Fassaden und Dachrändern, bei denen Material mit nach oben muss: Die Manitou 160 ATJ trägt 408&nbsp;kg in einem Korb von 2.30 × 0.90&nbsp;m – genug für drei Personen samt Werkzeug.',
    points: ['408&nbsp;kg Korblast, bis drei Personen', '16.21&nbsp;m Arbeitshöhe, 8.52&nbsp;m Reichweite', 'Dieselmotor nach Abgasstufe&nbsp;V'],
    machines: ['atj160', 'atj180'] },
  { id: 'halle', icon: 'hall', title: 'Hallen & Innenausbau', short: 'Abgasfrei mit 230-V-Elektromotor.', photo: 'goldlift-halle',
    text: 'In Hallen und Innenräumen arbeitet die Goldlift mit ihrem 230-V-Elektromotor abgasfrei. Auf Raupen fährt sie über Industrieböden. Eingefahren ist sie nur 78&nbsp;cm breit und rund 1.98&nbsp;m hoch.',
    points: ['Elektromotor 230&nbsp;V, 2.2&nbsp;kW', 'Bodendruck der Raupe 0.50&nbsp;daN/cm²', 'Arbeitshöhe bis 14&nbsp;m'],
    machines: ['goldlift'] },
  { id: 'zufahrt', icon: 'narrow', title: 'Hinterhöfe & enge Zufahrten', short: 'Durch Durchgänge ab 85&nbsp;cm Breite.', photo: 'goldlift-stuetzen',
    text: 'Gartentor, Hauseingang, Hinterhof: Die Goldlift passt durch Durchgänge ab 85&nbsp;cm Breite. Am Einsatzort steht sie auf vier Stützen und lässt sich auch auf Gelände mit bis zu 10° Neigung abstützen.',
    points: ['Raupenfahrwerk eingefahren 0.78&nbsp;m breit', 'Gewicht ca. 1’700&nbsp;kg', 'Abstützfläche 2.7 × 2.7&nbsp;m'],
    machines: ['goldlift'] },
  { id: 'holzbau', icon: 'tool', title: 'Holzbau & Montage', short: 'Am Rohbau, am Dachstuhl und an der Fassade.', photo: 'einsatz-holzbau',
    text: 'Bei Montagen am Holzbau zählen Höhe, Korblast und Zufahrt. Für grosse Höhen und viel Material sind die Manitou-Bühnen im Vorteil, auf engem Raum und auf empfindlichem Untergrund die Goldlift.',
    points: ['Bis 408&nbsp;kg Korblast (160 ATJ)', 'Bis 18.19&nbsp;m Arbeitshöhe (180 ATJ)', 'Ab 85&nbsp;cm Durchfahrt (Goldlift)'],
    machines: ['atj160', 'atj180', 'goldlift'] },
  { id: 'events', icon: 'tent', title: 'Events & Festzelte', short: 'Beleuchtung und Dekoration unter dem Zeltdach.', photo: 'einsatz-festzelt',
    text: 'Beleuchtung, Dekoration, Beschallung: Unter dem Zeltdach steht die Goldlift auf vier Stützen und dreht ihren Ausleger rundum. Mit dem Elektromotor arbeitet sie ohne Abgase.',
    points: ['Drehbereich ca. 360°', 'Stützteller Ø 300&nbsp;mm', 'Elektromotor 230&nbsp;V'],
    machines: ['goldlift'] }
];
const MORE_JOBS = ['Baum- und Heckenpflege', 'Storen, Leuchten und Schilder montieren', 'Glasfassaden und Fenster reinigen', 'Photovoltaik und Dachrinnen kontrollieren', 'Reklamen und Transparente aufhängen', 'Inspektionen in der Höhe'];

/* ---------- Häufige Fragen ---------- */
const man = K.byId('atj180');
const FAQS = [
  ['Miete und Preise', [
    ['Wie wird der Mietpreis berechnet?', `Pro Miettag. Die beiden Manitou-Bühnen kosten ${chfPlain(350)}, die Goldlift ${chfPlain(250)} pro Tag. Ab sechs Tagen gilt für alle Tage der tiefere Tagespreis: ${chfPlain(250)} bzw. ${chfPlain(200)}. Alle Preise verstehen sich exkl. 8.1 % MwSt.`],
    ['Was ist im Preis inbegriffen?', `Die Hebebühne für die vereinbarten Miettage und die Versicherung der Maschine mit einem Selbstbehalt von ${chfPlain(C.deductible)}. Zusätzlich verrechnet werden Treibstoff, ein allfälliger Transport nach Aufwand und die Mehrwertsteuer.`],
    ['Warum kosten sechs Tage weniger als fünf?', `Ab dem sechsten Tag gilt der tiefere Tagespreis für die ganze Mietdauer. Mit einer Manitou-Bühne kosten fünf Tage ${chfPlain(man.priceDay * 5)}, sechs Tage ${chfPlain(man.priceLong * 6)}.`],
    ['Ist meine Anfrage verbindlich?', 'Nein. Mit der Anfrage reservieren Sie noch nichts. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Erst wenn Sie diese bestätigen, ist die Bühne für Sie reserviert.']
  ]],
  ['Maschinen und Technik', [
    ['Welche Bühne brauche ich für meine Höhe?', 'Massgebend ist die Arbeitshöhe: Die Manitou 180 ATJ reicht bis 18.19 m, die Manitou 160 ATJ bis 16.21 m und die Goldlift bis 14 m (mit zwei Personen 12.60 m). Steht die Bühne nicht direkt unter dem Arbeitspunkt, zählt zusätzlich die seitliche Reichweite. Der Bühnenfinder rechnet beides für Sie.'],
    ['Was ist der Unterschied zwischen Arbeitshöhe und Plattformhöhe?', 'Die Plattformhöhe ist die Höhe des Korbbodens. Die Arbeitshöhe liegt 2 m darüber: So hoch reichen Sie im Korb stehend mit den Händen.'],
    ['Kommt eine Bühne durch ein Gartentor?', 'Die Hinowa Goldlift 14.70 ist eingefahren nur 78 cm breit und passt durch Durchgänge ab 85 cm. Mit 0.50 daN/cm² Bodendruck schont sie Rasen und Platten.'],
    ['Kann ich in einer Halle arbeiten?', 'Ja, mit der Goldlift. Sie hat neben dem Benzinmotor einen 230-V-Elektromotor und arbeitet damit abgasfrei. Die beiden Manitou-Bühnen fahren mit Diesel.'],
    ['Wie viel Material darf in den Korb?', 'Am meisten trägt die Manitou 160 ATJ: 408 kg in einem Korb von 2.30 × 0.90 m, genug für drei Personen. Die 180 ATJ trägt 230 kg, die Goldlift 200 kg. Für die volle Höhe der Goldlift gelten 120 kg.'],
    ['Wie weit reichen die Bühnen zur Seite?', 'Die Manitou 180 ATJ reicht bis 10.51 m, die 160 ATJ bis 8.52 m, die Goldlift bis 7.00 m (mit zwei Personen 5.70 m). Auf grosser Höhe ist die Reichweite kleiner. Das Reichweiten-Diagramm im Mietpark zeigt die Werte für Ihren Arbeitspunkt.']
  ]],
  ['Transport und Übergabe', [
    ['Wo hole ich die Bühne ab?', `An der ${C.street} in Sirnach, bei der ${C.operator}. Den Zeitpunkt der Übergabe vereinbaren wir mit Ihnen.`],
    ['Liefern Sie die Bühne auch?', 'Ja. Auf Wunsch liefern wir die Bühne auf Ihre Baustelle. Den Transport verrechnen wir nach Aufwand. Geben Sie in der Anfrage einfach den Einsatzort an.'],
    ['Wie schwer und wie gross sind die Bühnen?', 'Manitou 180 ATJ: 7’430 kg, 2.32 m breit, eingefahren 5.56 m lang. Manitou 160 ATJ: 7’500 kg, 2.45 m breit, eingefahren 4.89 m lang. Hinowa Goldlift 14.70: ca. 1’700 kg, 0.78 m breit, 3.98 m lang.']
  ]],
  ['Sicherheit', [
    ['Wer darf eine Hebebühne bedienen?', 'Hubarbeitsbühnen dürfen nur Personen bedienen, die für die jeweilige Gerätekategorie ausgebildet sind. So verlangt es die Suva. Bitte stellen Sie sicher, dass alle Bedienpersonen entsprechend ausgebildet sind.'],
    ['Bei welchem Wind darf ich arbeiten?', 'Für die Goldlift gilt im Betrieb eine zulässige Windgeschwindigkeit von 12.5 m/s, das sind 45 km/h. Massgebend sind die Angaben in der Betriebsanleitung der jeweiligen Bühne.'],
    ['Wie stark darf der Boden geneigt sein?', 'Die Manitou-Bühnen dürfen im Arbeitsbetrieb höchstens 5° geneigt stehen. Die Goldlift lässt sich auf Gelände mit bis zu 10° (18 %) Neigung abstützen und wird dabei waagrecht ausgerichtet.']
  ]]
];
const FAQ_TOP = [FAQS[0][1][0], FAQS[0][1][3], FAQS[1][1][2], FAQS[1][1][3], FAQS[2][1][1]];

/* ---------- Kopf ---------- */
const NAV_SERVICE = [
  ['service/#lieferung', 'truck', 'Lieferung & Transport', 'Abholen in Sirnach oder liefern lassen'],
  ['service/#ablauf', 'calendar', 'Ablauf der Miete', 'Von der Anfrage bis zur Rückgabe'],
  ['service/#sicherheit', 'shield', 'Sicherheit', 'Ausbildung, Untergrund, Wind'],
  ['service/#downloads', 'download', 'Datenblätter', 'Technische Daten zum Drucken'],
  ['faq/', 'help', 'Häufige Fragen', 'Antworten rund um die Miete']
];

function header(r, cur) {
  const isM = !!K.byId(cur);
  const megaPark = `<div class="mega" id="mega-park" data-mega-panel hidden>
          <div class="wrap mega-in mega-in--park">
            <div class="mega-machines">
              ${M.map(m => `<a class="mega-m" href="${machineUrl(r, m.id)}"${cur === m.id ? ' aria-current="page"' : ''}>
                <img src="${src(r, T.FLEET[m.id][0], 160)}" srcset="${src(r, T.FLEET[m.id][0], 160)} 160w, ${src(r, T.FLEET[m.id][0], 400)} 400w" sizes="112px" width="1200" height="1500" alt="" loading="lazy" decoding="async">
                <span class="mega-m-txt">
                  <small>${m.type}</small>
                  <b>${full(m)}</b>
                  <span>${m2(m.workHeight)}&nbsp;m Arbeitshöhe · ${m.payload}&nbsp;kg</span>
                  <span class="mega-m-price">ab ${chf(m.priceLong)} pro Tag</span>
                </span>
              </a>`).join('\n              ')}
            </div>
            <div class="mega-side">
              <p class="mega-title">Mietpark</p>
              <ul>
                <li><a href="${r}mietpark/">Alle Hebebühnen${icon('arrow')}</a></li>
                <li><a href="${r}mietpark/#finder">Bühnenfinder${icon('arrow')}</a></li>
                <li><a href="${r}mietpark/#reichweite">Reichweite prüfen${icon('arrow')}</a></li>
                <li><a href="${r}mietpark/#vergleich">Technische Daten im Vergleich${icon('arrow')}</a></li>
                <li><a href="${r}preise/">Preise und Konditionen${icon('arrow')}</a></li>
              </ul>
            </div>
          </div>
        </div>`;
  const megaApps = `<div class="mega" id="mega-apps" data-mega-panel hidden>
          <div class="wrap mega-in mega-in--apps">
            <ul class="mega-apps">
              ${APPS.map(a => `<li><a href="${r}einsatzbereiche/#${a.id}"><img src="${src(r, a.photo, 400)}" width="400" height="300" alt="" loading="lazy" decoding="async"><span><b>${a.title}</b><small>${a.short}</small></span></a></li>`).join('\n              ')}
            </ul>
            <div class="mega-side">
              <p class="mega-title">Einsatzbereiche</p>
              <p class="mega-note">Wo unsere Bühnen arbeiten und welche Bühne wofür passt.</p>
              <a class="btn btn--line btn--s" href="${r}einsatzbereiche/">Alle Einsatzbereiche${icon('arrow')}</a>
            </div>
          </div>
        </div>`;
  const megaService = `<div class="mega" id="mega-service" data-mega-panel hidden>
          <div class="wrap mega-in mega-in--service">
            <ul class="mega-list">
              ${NAV_SERVICE.map(s => `<li><a href="${r}${s[0]}">${icon(s[1])}<span><b>${s[2]}</b><small>${s[3]}</small></span></a></li>`).join('\n              ')}
            </ul>
            <div class="mega-promo">
              <p class="mega-title">Persönliche Beratung</p>
              <p>Welche Bühne passt zu Ihrer Arbeit? Wir helfen Ihnen bei der Wahl und nennen freie Termine.</p>
              <a class="mega-phone" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
            </div>
          </div>
        </div>`;
  const item = (id, label, panel, active) => `<li class="nav-item" data-mega>
          <button class="nav-link${active ? ' is-active' : ''}" type="button" aria-expanded="false" aria-controls="${id}">${label}${icon('down')}</button>
        ${panel}
        </li>`;
  const link = (p, label, key) => `<li class="nav-item"><a class="nav-link${cur === key ? ' is-active' : ''}" href="${r}${p}"${cur === key ? ' aria-current="page"' : ''}>${label}</a></li>`;

  return `<header class="hd" data-hd>
    <div class="topbar">
      <div class="wrap topbar-in">
        <p>Hebebühnen-Vermietung der ${C.company} · Sirnach TG</p>
        <ul>
          <li><a href="${C.phoneHref}">${icon('phone')}${C.phone}</a></li>
          <li><a href="mailto:${C.email}">${icon('mail')}${C.email}</a></li>
          <li><a href="${r}unternehmen/#standort">${icon('pin')}${C.street}, Sirnach</a></li>
        </ul>
      </div>
    </div>
    <div class="bar">
      <div class="wrap bar-in">
        <a class="brand" href="${home(r)}">
          <img src="${r}assets/keller-logo.png" alt="Keller" width="560" height="175">
          <span class="brand-txt"><b>Hebebühnen</b> <span>Vermietung</span></span><span class="sr"> – zur Startseite</span>
        </a>
        <nav class="nav" aria-label="Hauptnavigation">
          <ul class="nav-list">
        ${item('mega-park', 'Mietpark', megaPark, isM || cur === 'mietpark')}
        ${item('mega-apps', 'Einsatzbereiche', megaApps, cur === 'einsatzbereiche')}
        ${link('preise/', 'Preise', 'preise')}
        ${item('mega-service', 'Service', megaService, cur === 'service' || cur === 'faq')}
        ${link('unternehmen/', 'Unternehmen', 'unternehmen')}
        ${link('kontakt/', 'Kontakt', 'kontakt')}
          </ul>
        </nav>
        <div class="bar-act">
          <a class="bar-phone" href="${C.phoneHref}" aria-label="Anrufen: ${C.phone}">${icon('phone')}</a>
          <a class="btn btn--brand bar-cta" href="${ask(r)}"${cur === 'anfrage' ? ' aria-current="page"' : ''}>Mietanfrage</a>
          <button class="burger" type="button" aria-expanded="false" aria-controls="drawer" data-burger><span class="sr">Menü öffnen</span><span class="burger-lines" aria-hidden="true"><i></i><i></i><i></i></span></button>
        </div>
      </div>
    </div>
    <div class="scrim" data-scrim hidden></div>
  </header>
  <div class="drawer" id="drawer" data-drawer hidden>
    <nav class="drawer-nav" aria-label="Navigation">
      <details${isM || cur === 'mietpark' ? ' open' : ''}>
        <summary>Mietpark${icon('down')}</summary>
        <ul>
          ${M.map(m => `<li><a href="${machineUrl(r, m.id)}"${cur === m.id ? ' aria-current="page"' : ''}>${full(m)}<small>${m.typeShort}, ${m2(m.workHeight)}&nbsp;m</small></a></li>`).join('\n          ')}
          <li><a href="${r}mietpark/">Alle Hebebühnen</a></li>
          <li><a href="${r}mietpark/#finder">Bühnenfinder</a></li>
          <li><a href="${r}mietpark/#vergleich">Technische Daten im Vergleich</a></li>
        </ul>
      </details>
      <details${cur === 'einsatzbereiche' ? ' open' : ''}>
        <summary>Einsatzbereiche${icon('down')}</summary>
        <ul>
          ${APPS.map(a => `<li><a href="${r}einsatzbereiche/#${a.id}">${a.title}</a></li>`).join('\n          ')}
        </ul>
      </details>
      <a class="drawer-link" href="${r}preise/">Preise</a>
      <details${cur === 'service' || cur === 'faq' ? ' open' : ''}>
        <summary>Service${icon('down')}</summary>
        <ul>
          ${NAV_SERVICE.map(s => `<li><a href="${r}${s[0]}">${s[2]}</a></li>`).join('\n          ')}
        </ul>
      </details>
      <a class="drawer-link" href="${r}unternehmen/">Unternehmen</a>
      <a class="drawer-link" href="${r}kontakt/">Kontakt</a>
    </nav>
    <div class="drawer-cta">
      <a class="btn btn--brand btn--l btn--block" href="${ask(r)}">Mietanfrage stellen</a>
      <a class="btn btn--line btn--l btn--block" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
    </div>
  </div>`;
}

/* ---------- Fuss ---------- */
function footer(r) {
  const col = (title, links) => `<div class="ft-col">
          <h2>${title}</h2>
          <ul>
            ${links.map(l => `<li><a href="${l[0]}">${l[1]}</a></li>`).join('\n            ')}
          </ul>
        </div>`;
  return `<footer class="ft">
    <div class="wrap ft-top">
      <div class="ft-brand">
        <a class="ft-logo" href="${home(r)}" aria-label="Zur Startseite"><img src="${r}assets/keller-logo.png" alt="Keller" width="560" height="175" loading="lazy"></a>
        <p>Hebebühnen-Vermietung der ${C.company}. Abholung und Rückgabe bei der ${C.operator} in Sirnach TG.</p>
        <a class="ft-phone" href="${C.phoneHref}">${C.phone}</a>
        <a class="ft-mail" href="mailto:${C.email}">${C.email}</a>
        <address>${C.operator}<br>${C.street}<br>${C.city}</address>
      </div>
      <nav class="ft-cols" aria-label="Fusszeile">
        ${col('Mietpark', M.map(m => [machineUrl(r, m.id), full(m)]).concat([[r + 'mietpark/', 'Alle Hebebühnen'], [r + 'mietpark/#finder', 'Bühnenfinder'], [r + 'mietpark/#vergleich', 'Vergleich']]))}
        ${col('Einsatzbereiche', APPS.slice(0, 6).map(a => [r + 'einsatzbereiche/#' + a.id, a.title]).concat([[r + 'einsatzbereiche/', 'Alle Einsatzbereiche']]))}
        ${col('Service', [[r + 'preise/', 'Preise und Konditionen'], [r + 'service/#lieferung', 'Lieferung & Transport'], [r + 'service/#ablauf', 'Ablauf der Miete'], [r + 'service/#sicherheit', 'Sicherheit'], [r + 'service/#downloads', 'Datenblätter'], [r + 'faq/', 'Häufige Fragen']])}
        ${col('Unternehmen', [[r + 'unternehmen/', 'Über uns'], [r + 'unternehmen/#standort', 'Standort'], [r + 'kontakt/', 'Kontakt'], [ask(r), 'Mietanfrage']])}
      </nav>
    </div>
    <div class="wrap ft-base">
      <p>© <span data-year>2026</span> ${C.company}. Alle Preise in Schweizer Franken, exkl. MwSt.</p>
      <ul>
        <li><a href="${r}impressum/">Impressum</a></li>
        <li><a href="${r}datenschutz/">Datenschutz</a></li>
        <li>Keine Cookies, kein Tracking</li>
      </ul>
    </div>
  </footer>`;
}

function callbar(r, mid) {
  return `<nav class="callbar" aria-label="Schnellkontakt" data-callbar>
    <a class="btn btn--line" href="${C.phoneHref}">${icon('phone')}Anrufen</a>
    <a class="btn btn--brand" href="${ask(r, mid)}">Mietanfrage</a>
  </nav>`;
}

function crumbs(r, items) {
  return `<nav class="crumbs" aria-label="Sie sind hier">
          <ol>
            <li><a href="${home(r)}">Startseite</a></li>
            ${items.map((it, i) => i === items.length - 1 ? `<li aria-current="page">${it[0]}</li>` : `<li><a href="${it[1]}">${it[0]}</a></li>`).join('\n            ')}
          </ol>
        </nav>`;
}

/* Seitenkopf: dunkles Band, optional mit Foto rechts (Ausschnitt per object-position) */
function pageHero(o) {
  const media = o.photo ? `<div class="phero-media" style="--pos:${o.pos || '50% 50%'}">
        ${img(o.r, o.photo, o.alt || cap(o.photo), '(max-width: 1023px) 100vw, min(50vw, 780px)', { eager: true })}
      </div>` : (o.media || '');
  return `<section class="phero${o.photo || o.media ? ' phero--media' : ''}${o.cls ? ' ' + o.cls : ''}" aria-labelledby="ph-title">
      ${media}
      <div class="wrap phero-in">
        ${crumbs(o.r, o.crumbs)}
        <div class="phero-copy">
          <p class="eyebrow">${o.eyebrow}</p>
          <h1 id="ph-title">${o.title}</h1>
          ${o.lead ? `<p class="phero-lead">${o.lead}</p>` : ''}
          ${o.extra || ''}
        </div>
      </div>
    </section>`;
}

function ctaBand(r, m) {
  return `<section class="cta" aria-labelledby="cta-title">
      <div class="wrap cta-in">
        <div>
          <p class="eyebrow">Mietanfrage</p>
          <h2 id="cta-title">${m ? full(m) + ' mieten' : 'Bereit für die Höhe?'}</h2>
          <p>Senden Sie uns Ihre Anfrage. Wir prüfen die Verfügbarkeit und melden uns mit einer Offerte – unverbindlich.</p>
        </div>
        <div class="cta-act">
          <a class="btn btn--light btn--l" href="${ask(r, m && m.id)}">${m ? 'Diese Bühne anfragen' : 'Mietanfrage stellen'}${icon('arrow')}</a>
          <a class="btn btn--ghost btn--l" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
        </div>
      </div>
    </section>`;
}

function secHead(o) {
  return `<header class="sec-head${o.cls ? ' ' + o.cls : ''}">
          <div>
            ${o.eyebrow ? `<p class="eyebrow">${o.eyebrow}</p>` : ''}
            <h2 id="${o.id}">${o.title}</h2>
            ${o.lead ? `<p class="lead">${o.lead}</p>` : ''}
          </div>
          ${o.link ? `<a class="more" href="${o.link[0]}">${o.link[1]}${icon('arrow')}</a>` : ''}
        </header>`;
}

/* ---------- Seitengerüst ---------- */
const ADDRESS = { '@type': 'PostalAddress', streetAddress: C.street, postalCode: '8370', addressLocality: 'Sirnach', addressRegion: 'TG', addressCountry: 'CH' };
const ORG = {
  '@type': 'LocalBusiness', '@id': SITE + '#firma', name: C.company + ' – Hebebühnen-Vermietung', url: SITE,
  logo: SITE + 'assets/icon-512.png', image: SITE + 'assets/og-image.jpg', telephone: PHONE_INTL, email: C.email,
  priceRange: 'CHF 200–350 pro Tag', address: ADDRESS, areaServed: 'Ostschweiz'
};

function layout(o) {
  const r = o.root;
  const css = (o.css || []).concat(['css/site.css']);
  const js = ['js/data.js', 'js/kit.js'].concat(o.js || [], ['js/site.js']);
  const canonical = SITE + o.path;
  return `<!doctype html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(o.title)}</title>
  <meta name="description" content="${esc(o.desc)}">
  <meta name="robots" content="${LIVE && !o.noindex ? 'index, follow' : 'noindex, nofollow'}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#FFFFFF">
  <meta name="format-detection" content="telephone=no">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_CH">
  <meta property="og:site_name" content="Keller Hebebühnen-Vermietung">
  <meta property="og:title" content="${esc(o.title)}">
  <meta property="og:description" content="${esc(o.desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE}assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  ${o.base ? `<base href="${SITE}">\n  ` : ''}<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png">
  <link rel="manifest" href="${r}site.webmanifest">
  <link rel="preload" href="${r}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
  ${o.preload || ''}
  ${css.map(f => `<link rel="stylesheet" href="${r}${f}">`).join('\n  ')}
  ${(o.ld || []).map(d => `<script type="application/ld+json">${JSON.stringify(d)}</script>`).join('\n  ')}
  <script>document.documentElement.className += ' js';</script>
</head>
<body class="${o.cls}">
  <a class="skip" href="#inhalt">Zum Inhalt springen</a>
  ${header(r, o.cur)}
  <main id="inhalt" tabindex="-1">
${o.body}
  </main>
  ${footer(r)}
  ${o.callbar === false ? '' : callbar(r, K.byId(o.cur) ? o.cur : null)}
  ${js.map(f => `<script src="${r}${f}" defer></script>`).join('\n  ')}
</body>
</html>
`;
}

const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Startseite', '']].concat(items).map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })) });

/* ---------- Bausteine ---------- */
function specList(m, cls) {
  return `<dl class="specs${cls ? ' ' + cls : ''}">
              <div><dt>Arbeitshöhe</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
              <div><dt>Seitliche Reichweite</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
              <div><dt>Korblast</dt><dd>${m.payload}&nbsp;kg, ${m.persons}&nbsp;Personen</dd></div>
              <div><dt>Breite</dt><dd>${m2(m.width)}&nbsp;m</dd></div>
              <div><dt>Gewicht</dt><dd>${m.id === 'goldlift' ? 'ca. ' : ''}${kg(m.weight)}&nbsp;kg</dd></div>
              <div><dt>Antrieb</dt><dd>${m.drive}</dd></div>
            </dl>`;
}

function machineCard(r, m, sizes) {
  return `<article class="mcard">
            <a class="mcard-media" href="${machineUrl(r, m.id)}" tabindex="-1" aria-hidden="true">
              ${img(r, T.FLEET[m.id][0], '', sizes || '(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 420px')}
              <span class="badge">${X[m.id].badge}</span>
            </a>
            <div class="mcard-body">
              <p class="mcard-type">${m.type} · ${m.heightClass}</p>
              <h3><a href="${machineUrl(r, m.id)}">${full(m)}</a></h3>
              <p class="mcard-claim">${X[m.id].card}</p>
              <dl class="mcard-specs">
                <div><dt>${icon('height')}Arbeitshöhe</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
                <div><dt>${icon('reach')}Reichweite</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
                <div><dt>${icon('weight')}Korblast</dt><dd>${m.payload}&nbsp;kg</dd></div>
                <div><dt>${icon('narrow')}Breite</dt><dd>${m2(m.width)}&nbsp;m</dd></div>
              </dl>
              <div class="mcard-foot">
                <p class="price"><b>${chf(m.priceDay)}</b><span>pro Tag</span><small>ab ${C.longRentDays} Tagen ${chf(m.priceLong)} pro Tag</small></p>
                <div class="mcard-act">
                  <a class="btn btn--line btn--s" href="${machineUrl(r, m.id)}">Details<span class="sr"> ${full(m)}</span></a>
                  <a class="btn btn--brand btn--s" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
                </div>
              </div>
            </div>
          </article>`;
}

/* Bühnenfinder: Vorschlag ohne JavaScript für die Startwerte vorberechnet */
const FD_DEFAULT = { h: 10, d: 3, access: 'wide', place: 'out', persons: 1 };
function finder(r) {
  const res = T.recommend({ h: FD_DEFAULT.h, d: FD_DEFAULT.d, access: 'wide', persons: 1 });
  const best = res.best ? res.best.id : null;
  const cards = M.map(m => {
    const f = res.all[m.id];
    const st = m.id === best ? 'is-best is-ok' : (f.ok ? 'is-ok' : 'is-no');
    const why = f.ok ? (f.reach > 0 ? `Reicht bis ${m2(f.top)}&nbsp;m, auf ${FD_DEFAULT.h.toFixed(1)}&nbsp;m Höhe bis ${(Math.floor(f.reach * 10) / 10).toFixed(1)}&nbsp;m zur Seite.` : f.why) : f.why;
    return `<article class="fd-card ${st}" data-fd-card="${m.id}">
              <img class="fd-img" src="${src(r, T.FLEET[m.id][0], 400)}" srcset="${src(r, T.FLEET[m.id][0], 400)} 400w, ${src(r, T.FLEET[m.id][0], 600)} 600w" sizes="(max-width: 760px) 30vw, 200px" width="1200" height="1500" alt="" loading="lazy" decoding="async">
              <div class="fd-body">
                <p class="fd-state" data-fd-state>${m.id === best ? 'Unsere Empfehlung' : (f.ok ? 'Passt auch' : 'Passt nicht')}</p>
                <h3>${full(m)}</h3>
                <p class="fd-why" data-fd-why>${why}</p>
                <p class="fd-price">${chf(m.priceDay)} pro Tag<span> · ab ${C.longRentDays} Tagen ${chf(m.priceLong)}</span></p>
                <div class="fd-act">
                  <a class="btn btn--brand btn--s" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
                  <a class="more more--s" href="${machineUrl(r, m.id)}">Details${icon('arrow')}<span class="sr"> ${full(m)}</span></a>
                </div>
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
          <div class="fd-result" data-fd-result>
            <div class="fd-cards" aria-live="polite">
            ${cards}
            </div>
            <div class="fd-none" data-fd-none hidden>
              <p><b>Für diesen Arbeitspunkt reicht keine unserer Bühnen.</b> Rufen Sie uns an, wir beraten Sie gerne: <a href="${C.phoneHref}">${C.phone}</a></p>
            </div>
            <p class="fd-note">Richtwerte nach den Lastdiagrammen der Hersteller. Im Zweifel beraten wir Sie gerne.</p>
          </div>
        </div>`;
}

/* Arbeitsdiagramm einer Maschine (statisches SVG, gleicher Massstab auf allen Seiten) */
function diagram(m) {
  const S = 34, XM = 12, YM = 20, L = 50, Tp = 14, B = 44, R = 12;
  const W = L + XM * S + R, H = Tp + YM * S + B;
  const px = x => +(L + x * S).toFixed(1), py = y => +(Tp + (YM - y) * S).toFixed(1);
  const d = poly => Array.from(poly).map((p, i) => (i ? 'L' : 'M') + px(p[0]) + ' ' + py(p[1])).join(' ') + ' Z';
  let g = '';
  for (let x = 0; x <= XM; x++) g += `<line class="dg-g${x % 2 ? '' : ' dg-g2'}" x1="${px(x)}" x2="${px(x)}" y1="${py(0)}" y2="${py(YM)}"/>`;
  for (let y = 1; y <= YM; y++) g += `<line class="dg-g${y % 2 ? '' : ' dg-g2'}" x1="${px(0)}" x2="${px(XM)}" y1="${py(y)}" y2="${py(y)}"/>`;
  for (let y = 2; y < YM; y += 2) g += `<text class="dg-t" x="${L - 8}" y="${py(y) + 4}" text-anchor="end">${y}</text>`;
  for (let x = 0; x <= XM; x += 2) g += `<text class="dg-t" x="${px(x)}" y="${py(0) + 21}" text-anchor="middle">${x}</text>`;
  g += `<text class="dg-t dg-tt" x="${L - 8}" y="${py(YM) + 4}" text-anchor="end">m</text>`;
  g += `<text class="dg-t dg-tt" x="${px(XM)}" y="${py(0) + 40}" text-anchor="end">Seitlicher Abstand ab Drehmitte in m</text>`;
  const maxX = Math.max.apply(null, Array.from(m.envelope).map(p => p[0]));
  let marks = `<line class="dg-m" x1="${px(0)}" x2="${px(XM)}" y1="${py(m.workHeight)}" y2="${py(m.workHeight)}"/><text class="dg-l" x="${px(XM) - 4}" y="${py(m.workHeight) - 7}" text-anchor="end">Arbeitshöhe ${m2(m.workHeight)} m</text>`;
  if (Math.abs(maxX - m.reach) < 0.05) marks += `<line class="dg-m" x1="${px(m.reach)}" x2="${px(m.reach)}" y1="${py(0)}" y2="${py(m.workHeight)}"/><text class="dg-l" x="${px(m.reach) + 6}" y="${py(0) - 8}">${m2(m.reach)} m</text>`;
  const two = m.envelope2 ? `<path class="dg-e2" d="${d(m.envelope2)}"/>` : '';
  return `<svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Arbeitsdiagramm ${full(m)}: Arbeitshöhe bis ${m2(m.workHeight)} m, seitliche Reichweite bis ${m2(m.reach)} m">
              ${g}
              <path class="dg-e" d="${d(m.envelope)}"/>${two}
              ${marks}
              <line class="dg-ground" x1="${px(0) - 20}" x2="${px(XM)}" y1="${py(0)}" y2="${py(0)}"/>
              <rect class="dg-base" x="${px(0) - 15}" y="${py(0) - 14}" width="30" height="11" rx="2.5"/><circle class="dg-wheel" cx="${px(0) - 8}" cy="${py(0) - 3.5}" r="3.5"/><circle class="dg-wheel" cx="${px(0) + 8}" cy="${py(0) - 3.5}" r="3.5"/>
            </svg>`;
}

/* ======================================================================
   Startseite
   ====================================================================== */
function pageHome() {
  const r = '';
  const HERO = '180-dach';
  const apps = APPS.filter(a => ['fassade', 'hindernisse', 'mehrfamilienhaus', 'halle', 'zufahrt', 'events'].indexOf(a.id) >= 0);
  const body = `    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-media">
        ${img(r, HERO, 'Rote Manitou 180 ATJ, seitlich weit ausgefahren, der Arbeitskorb mit dem Banner «Miete mich!» an der Dachuntersicht eines Gebäudes', '(max-width: 1023px) 100vw, 50vw', { eager: true })}
        <p class="hero-cap">${icon('pin')}Manitou 180 ATJ an einer Dachuntersicht</p>
      </div>
      <div class="wrap hero-in">
        <div class="hero-copy">
          <p class="eyebrow">Hebebühnen-Vermietung · Sirnach TG</p>
          <h1 id="hero-title">Hebebühnen mieten.<span>Bis 18&nbsp;Meter hoch.</span></h1>
          <p class="hero-lead">Zwei geländegängige Gelenk-Teleskopbühnen von Manitou und eine schmale Raupenbühne von Hinowa. Ab ${chf(200)} pro Tag – abholen in Sirnach oder auf die Baustelle liefern lassen.</p>
          <div class="hero-act">
            <a class="btn btn--brand btn--l" href="${ask(r)}">Mietanfrage stellen${icon('arrow')}</a>
            <a class="btn btn--ghost btn--l" href="${r}mietpark/">Mietpark ansehen</a>
          </div>
          <ul class="hero-ticks">
            <li>${icon('check')}Anfrage unverbindlich</li>
            <li>${icon('check')}Abholen oder liefern lassen</li>
            <li>${icon('check')}Versichert</li>
          </ul>
        </div>
      </div>
    </section>

    <div class="wrap quick-wrap">
      <form class="quick" action="${r}anfrage/" method="get" data-quick aria-labelledby="quick-title">
        <p class="quick-title" id="quick-title">${icon('calendar')}Verfügbarkeit anfragen</p>
        <div class="quick-field quick-field--m">
          <label for="q-m">Hebebühne</label>
          <select id="q-m" name="maschine">
            <option value="">Noch offen</option>
            ${M.map(m => `<option value="${m.id}">${full(m)} · ${m.heightClass}</option>`).join('\n            ')}
          </select>
        </div>
        <div class="quick-field">
          <label for="q-von">Erster Miettag</label>
          <input id="q-von" name="von" type="date">
        </div>
        <div class="quick-field">
          <label for="q-bis">Letzter Miettag</label>
          <input id="q-bis" name="bis" type="date">
        </div>
        <button class="btn btn--brand btn--l" type="submit">Weiter${icon('arrow')}</button>
      </form>
    </div>

    <section class="figs" aria-labelledby="figs-title">
      <h2 class="sr" id="figs-title">Unser Mietpark in Zahlen</h2>
      <div class="wrap figs-in">
        <div class="fig" data-reveal><p class="fig-num">18.19<span>m</span></p><p class="fig-lbl">Arbeitshöhe</p><p class="fig-src">Manitou 180 ATJ</p></div>
        <div class="fig" data-reveal><p class="fig-num">10.51<span>m</span></p><p class="fig-lbl">Seitliche Reichweite</p><p class="fig-src">Manitou 180 ATJ</p></div>
        <div class="fig" data-reveal><p class="fig-num">408<span>kg</span></p><p class="fig-lbl">Korblast für 3 Personen</p><p class="fig-src">Manitou 160 ATJ</p></div>
        <div class="fig" data-reveal><p class="fig-num">78<span>cm</span></p><p class="fig-lbl">Breite eingefahren</p><p class="fig-src">Hinowa Goldlift 14.70</p></div>
      </div>
    </section>

    <section class="sec sec--paper" id="mietpark" aria-labelledby="t-park">
      <div class="wrap">
        ${secHead({ id: 't-park', eyebrow: 'Mietpark', title: 'Drei Hebebühnen.<br>Jede mit eigener Stärke.', lead: 'Für grosse Höhen, schwere Lasten oder enge Zufahrten: Wählen Sie die Bühne, die zu Ihrer Arbeit passt.', link: [r + 'mietpark/#vergleich', 'Technische Daten vergleichen'] })}
        <div class="mgrid">
          ${M.map(m => machineCard(r, m)).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="sec sec--night sec--grid" id="finder" aria-labelledby="t-finder">
      <div class="wrap">
        ${secHead({ id: 't-finder', eyebrow: 'Bühnenfinder', title: 'Welche Bühne passt zu Ihrem Einsatz?', lead: 'Fünf Angaben genügen. Wir zeigen Ihnen die günstigste Bühne, die Ihren Arbeitspunkt erreicht.', link: [r + 'mietpark/#reichweite', 'Arbeitsbereiche im Diagramm'], cls: 'sec-head--light' })}
        ${finder(r)}
      </div>
    </section>

    <section class="sec" id="einsatz" aria-labelledby="t-apps">
      <div class="wrap">
        ${secHead({ id: 't-apps', eyebrow: 'Einsatzbereiche', title: 'Von der Fassade bis unters Festzeltdach.', lead: 'An Fassaden und Dächern, über Hindernisse hinweg, in Hallen und Hinterhöfen.', link: [r + 'einsatzbereiche/', 'Alle Einsatzbereiche'] })}
        <ul class="agrid">
          ${apps.map(a => `<li class="acard" data-reveal>
            <a href="${r}einsatzbereiche/#${a.id}">
              <span class="acard-media">${img(r, a.photo, '', '(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 420px')}</span>
              <span class="acard-body">
                <span class="acard-ic">${icon(a.icon)}</span>
                <b>${a.title}</b>
                <span>${a.short}</span>
                <small>${a.machines.map(id => X[id].nav).join(' · ')}</small>
              </span>
            </a>
          </li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="sec sec--paper" aria-labelledby="t-why">
      <div class="wrap">
        ${secHead({ id: 't-why', eyebrow: 'Warum Keller', title: 'Mieten ohne Umwege.' })}
        <ul class="usps">
          <li data-reveal>${icon('star')}<h3>Eigene Maschinen</h3><p>Sie mieten direkt bei uns. Die Fotos auf dieser Website zeigen genau die Bühnen, die Sie erhalten.</p></li>
          <li data-reveal>${icon('tag')}<h3>Klare Tagespreise</h3><p>Alle Preise stehen online. Ab dem sechsten Tag gilt der tiefere Tagespreis für die ganze Mietdauer.</p></li>
          <li data-reveal>${icon('truck')}<h3>Abholen oder liefern</h3><p>Abholung an der ${C.street} in Sirnach oder Lieferung auf Ihre Baustelle. Transport nach Aufwand.</p></li>
          <li data-reveal>${icon('chat')}<h3>Persönliche Beratung</h3><p>Unsicher, welche Bühne passt? Rufen Sie an: <a href="${C.phoneHref}">${C.phone}</a>. Wir helfen bei der Wahl.</p></li>
        </ul>
      </div>
    </section>

    <section class="sec" id="ablauf" aria-labelledby="t-steps">
      <div class="wrap">
        ${secHead({ id: 't-steps', eyebrow: 'Ablauf', title: 'In vier Schritten zur Bühne.', link: [r + 'service/#ablauf', 'Ablauf im Detail'] })}
        <ol class="steps">
          <li data-reveal><span class="steps-n">01</span><h3>Anfrage senden</h3><p>Bühne und Mietzeitraum wählen. Den Richtpreis sehen Sie sofort.</p></li>
          <li data-reveal><span class="steps-n">02</span><h3>Offerte erhalten</h3><p>Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte.</p></li>
          <li data-reveal><span class="steps-n">03</span><h3>Bestätigen</h3><p>Mit Ihrer Bestätigung ist die Bühne für Sie reserviert.</p></li>
          <li data-reveal><span class="steps-n">04</span><h3>Abholen und arbeiten</h3><p>In Sirnach abholen oder liefern lassen. Verrechnet werden Miettage, Treibstoff und ein allfälliger Transport.</p></li>
        </ol>
        <p class="steps-cta"><a class="btn btn--brand btn--l" href="${ask(r)}">Jetzt anfragen${icon('arrow')}</a><span>Unverbindlich · Antwort mit Offerte</span></p>
      </div>
    </section>

    <section class="sec sec--night" id="galerie" aria-labelledby="t-gal">
      <div class="wrap">
        ${secHead({ id: 't-gal', eyebrow: 'Im Einsatz', title: 'Unsere Bühnen bei der Arbeit.', lead: 'Alle Fotos zeigen unsere eigenen Maschinen. Zum Vergrössern antippen.', cls: 'sec-head--light' })}
        ${jrows(r, [['einsatz-wohnhaus', 'einsatz-bauernhaus', '180-holzlager', 'einsatz-hinterhof'], ['einsatz-festzelt', 'einsatz-buero', 'einsatz-halle', 'einsatz-holzbau']], 'einsatz', '(max-width: 760px) 50vw, 360px')}
      </div>
    </section>

    <section class="sec" aria-labelledby="t-faq">
      <div class="wrap split">
        <div class="split-side">
          ${secHead({ id: 't-faq', eyebrow: 'Fragen', title: 'Häufige Fragen' })}
          <p class="lead">Ihre Frage ist nicht dabei? Rufen Sie uns an oder schreiben Sie uns.</p>
          <p class="split-act"><a class="btn btn--line" href="${r}faq/">Alle Fragen${icon('arrow')}</a><a class="more" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        </div>
        <div class="faq">
          ${FAQ_TOP.map(q => `<details class="faq-item"><summary>${q[0]}<span class="faq-ic">${icon('plus')}</span></summary><div class="faq-a"><p>${q[1]}</p></div></details>`).join('\n          ')}
        </div>
      </div>
    </section>

${ctaBand(r)}`;

  const ld = [Object.assign({ '@context': 'https://schema.org' }, ORG, {
    makesOffer: M.map(m => ({ '@type': 'Offer', name: 'Miete ' + full(m) + ' – ' + m.type + ', ' + m2(m.workHeight) + ' m Arbeitshöhe', url: SITE + 'mietpark/' + SLUG[m.id] + '/', price: String(m.priceDay), priceCurrency: 'CHF', description: 'Pro Tag, ab ' + C.longRentDays + ' Tagen CHF ' + m.priceLong + ' pro Tag, exkl. MwSt.' }))
  }), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Keller Hebebühnen-Vermietung', url: SITE, inLanguage: 'de-CH' }];

  return layout({
    root: r, path: '', cur: 'home', cls: 'p-home',
    title: 'Hebebühnen mieten in Sirnach TG – bis 18 m | ' + C.company,
    desc: 'Hebebühne mieten in Sirnach TG: zwei Manitou-Gelenkteleskopbühnen bis 18.19 m und eine schmale Hinowa-Raupenbühne. Ab CHF 200.– pro Tag, Abholung oder Lieferung.',
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, HERO, 800)}" imagesrcset="${srcset(r, HERO)}" imagesizes="(max-width: 1023px) 100vw, 50vw">`,
    ld: ld, body: body
  });
}

/* ======================================================================
   Mietpark
   ====================================================================== */
function pageFleet() {
  const r = '../';
  const ROW = { atj180: '180-dach', atj160: '160-wohnblock', goldlift: 'einsatz-wohnhaus' };
  const trip = `<div class="phero-fleet" aria-hidden="true">
        ${M.map(m => `<img src="${src(r, T.FLEET[m.id][0], 400)}" srcset="${src(r, T.FLEET[m.id][0], 400)} 400w, ${src(r, T.FLEET[m.id][0], 600)} 600w, ${src(r, T.FLEET[m.id][0], 1000)} 1000w" sizes="(max-width: 1023px) 33vw, 19vw" width="1200" height="1500" alt="" fetchpriority="high">`).join('\n        ')}
      </div>`;
  const rows = M.map((m, i) => `<article class="frow${i % 2 ? ' frow--rev' : ''}" id="${SLUG[m.id]}" aria-labelledby="fr-${m.id}">
          <figure class="frow-media">
            ${zoom(r, ROW[m.id], 'park-' + m.id, '(max-width: 1023px) 100vw, 640px')}
            <figcaption>${cap(ROW[m.id])}</figcaption>
          </figure>
          <div class="frow-body">
            <p class="eyebrow">${m.type} · ${m.heightClass}</p>
            <h2 id="fr-${m.id}">${full(m)}</h2>
            <p class="lead">${X[m.id].sub}</p>
            ${specList(m)}
            <div class="frow-foot">
              <p class="price price--l"><b>${chf(m.priceDay)}</b><span>pro Tag</span><small>ab ${C.longRentDays} Tagen ${chf(m.priceLong)} pro Tag</small></p>
              <div class="frow-act">
                <a class="btn btn--brand" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
                <a class="btn btn--line" href="${machineUrl(r, m.id)}">Alle Details<span class="sr"> ${full(m)}</span>${icon('arrow')}</a>
              </div>
            </div>
          </div>
        </article>`).join('\n        ');

  const body = `${pageHero({ r, cls: 'phero--fleet', eyebrow: 'Mietpark', title: 'Unsere Hebebühnen', lead: 'Zwei Gelenk-Teleskopbühnen von Manitou und eine Raupen-Arbeitsbühne von Hinowa – von 14 bis 18&nbsp;m Arbeitshöhe, ab ' + chf(200) + ' pro Tag.', crumbs: [['Mietpark']], media: trip,
    extra: `<nav aria-label="Auf dieser Seite"><ul class="chips">
            ${M.map(m => `<li><a href="#${SLUG[m.id]}">${X[m.id].nav}</a></li>`).join('')}
            <li><a href="#finder">Bühnenfinder</a></li><li><a href="#reichweite">Reichweite</a></li><li><a href="#vergleich">Vergleich</a></li>
          </ul></nav>` })}

    <section class="sec" aria-label="Die drei Hebebühnen">
      <div class="wrap frows">
        ${rows}
      </div>
    </section>

    <section class="sec sec--night sec--grid" id="finder" aria-labelledby="t-finder">
      <div class="wrap">
        ${secHead({ id: 't-finder', eyebrow: 'Bühnenfinder', title: 'Welche Bühne passt zu Ihrem Einsatz?', lead: 'Fünf Angaben genügen. Wir zeigen Ihnen die günstigste Bühne, die Ihren Arbeitspunkt erreicht.', cls: 'sec-head--light' })}
        ${finder(r)}
      </div>
    </section>

    <section class="sec sec--paper" id="reichweite" aria-labelledby="t-reach">
      <div class="wrap">
        ${secHead({ id: 't-reach', eyebrow: 'Reichweite', title: 'Reicht die Bühne bis zu Ihrem Arbeitspunkt?', lead: 'Stellen Sie Arbeitshöhe und seitlichen Abstand ein oder ziehen Sie den Punkt im Diagramm. Die Flächen zeigen den Arbeitsbereich jeder Bühne nach dem Lastdiagramm des Herstellers.' })}
        <div class="reach-box" data-reach></div>
        <noscript><p class="fine">Das Diagramm braucht JavaScript. Die Reichweiten finden Sie auch in den technischen Daten jeder Bühne.</p></noscript>
      </div>
    </section>

    <section class="sec" id="vergleich" aria-labelledby="t-cmp">
      <div class="wrap">
        ${secHead({ id: 't-cmp', eyebrow: 'Vergleich', title: 'Technische Daten im Vergleich', lead: 'Angaben der Hersteller. Der beste Wert jeder Zeile ist hervorgehoben.' })}
        <div class="cmp-wrap">
          ${T.compareTable().replace('<div class="cmp-scroll">', '<div class="cmp-scroll" tabindex="0" role="region" aria-label="Technische Daten im Vergleich, seitlich scrollbar">')}
        </div>
        <p class="fine">Alle Preise in CHF pro Tag, exkl. 8.1&nbsp;% MwSt., Treibstoff und Transport.</p>
      </div>
    </section>

${ctaBand(r)}`;

  return layout({
    root: r, path: 'mietpark/', cur: 'mietpark', cls: 'p-fleet',
    title: 'Mietpark: drei Hebebühnen von 14 bis 18 m | ' + C.company,
    desc: 'Unser Mietpark: Manitou 180 ATJ (18.19 m), Manitou 160 ATJ (408 kg Korblast) und Hinowa Goldlift 14.70 (78 cm schmal). Bühnenfinder, Reichweiten-Diagramm und Vergleich.',
    css: ['css/kit.css', 'css/reach.css'], js: ['js/reach.js'],
    ld: [crumbLd([['Mietpark', 'mietpark/']])], body: body
  });
}

/* ======================================================================
   Maschinenseite
   ====================================================================== */
function pageMachine(m) {
  const r = '../../', x = X[m.id];
  const others = M.filter(o => o.id !== m.id);
  const est = K.estimate(m.id, 3);
  const lead = x.photos[0];
  const thumbs = x.photos.length > 1 ? `<div class="pd-thumbs" data-thumbs>
              ${x.photos.map((n, i) => `<button class="pd-thumb${i ? '' : ' is-current'}" type="button" data-lb="fotos" data-src="${largest(r, n)}" data-cap="${esc(cap(n))}" data-thumb="${n}" data-srcset="${srcset(r, n)}" data-w="${PH[n][0]}" data-h="${PH[n][1]}" aria-label="Foto ${i + 1}: ${esc(CAP[n][1])}"${i ? '' : ' aria-current="true"'}><img src="${src(r, n, 400)}" width="${PH[n][0]}" height="${PH[n][1]}" alt="" loading="lazy" decoding="async"></button>`).join('\n              ')}
            </div>` : '';

  const body = `    <div class="pd-crumbs wrap">
      ${crumbs(r, [['Mietpark', r + 'mietpark/'], [full(m)]])}
    </div>

    <section class="pd-top wrap" aria-labelledby="pd-title">
      <img class="print-only print-logo" src="${r}assets/keller-logo.png" alt="" width="560" height="175">
      <div class="pd-gallery" data-gallery>
        <div class="pd-stage">
          <button class="zoom pd-main" type="button"${thumbs ? '' : ` data-lb="fotos" data-src="${largest(r, lead)}" data-cap="${esc(cap(lead))}"`} aria-label="${esc(cap(lead))} – Foto vergrössern" data-main>
            ${img(r, lead, cap(lead), '(max-width: 1023px) 100vw, 760px', { eager: true })}
            <span class="zoom-ic">${icon('zoom')}</span>
          </button>
        </div>
        <p class="pd-cap" data-main-cap>${esc(CAP[lead][1])}</p>
        ${thumbs}
      </div>

      <aside class="pd-box" aria-label="Preis und Anfrage">
        <p class="eyebrow">${m.type} · ${m.heightClass}</p>
        <h1 id="pd-title">${full(m)}</h1>
        <p class="pd-claim">${x.card}</p>
        <div class="pd-prices">
          <p><b>${chf(m.priceDay)}</b><span>pro Tag<br>1 bis 5 Tage</span></p>
          <p><b>${chf(m.priceLong)}</b><span>pro Tag<br>ab ${C.longRentDays} Tagen</span></p>
        </div>
        <div class="calc" data-calc="${m.id}">
          <div class="calc-row">
            <span class="calc-label" id="calc-l">Mietdauer</span>
            <div class="stepper" role="group" aria-labelledby="calc-l">
              <button type="button" data-step="-1" aria-label="Einen Tag weniger">${icon('minus')}</button>
              <output data-calc-days>3 Tage</output>
              <button type="button" data-step="1" aria-label="Einen Tag mehr">${icon('plus')}</button>
            </div>
          </div>
          <div class="calc-row calc-row--out" aria-live="polite">
            <span class="calc-label">Richtpreis<small data-calc-sub>3 × ${chf(est.rate)}, exkl. MwSt.</small></span>
            <strong data-calc-price>${chf(est.net)}</strong>
          </div>
          <p class="calc-tip" data-calc-tip hidden></p>
        </div>
        <a class="btn btn--brand btn--l btn--block" href="${ask(r, m.id)}" data-calc-go>Diese Bühne anfragen${icon('arrow')}</a>
        <ul class="pd-trust">
          <li>${icon('check')}Unverbindliche Anfrage, Offerte von uns</li>
          <li>${icon('shield')}Versichert, Selbstbehalt ${chf(C.deductible)}</li>
          <li>${icon('truck')}Abholung in Sirnach oder Lieferung</li>
        </ul>
        <p class="pd-call">Fragen zur Bühne? <a href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
      </aside>
    </section>

    <nav class="subnav" aria-label="Auf dieser Seite" data-subnav>
      <div class="wrap subnav-in">
        <ul>
          <li><a href="#uebersicht">Übersicht</a></li>
          <li><a href="#einsatz">Einsatz</a></li>
          <li><a href="#arbeitsbereich">Arbeitsbereich</a></li>
          <li><a href="#daten">Technische Daten</a></li>
          <li><a href="#weitere">Weitere Bühnen</a></li>
        </ul>
        <a class="btn btn--brand btn--s" href="${ask(r, m.id)}">Anfragen</a>
      </div>
    </nav>

    <section class="sec sec--night pd-facts" id="uebersicht" aria-labelledby="t-ov">
      <div class="wrap">
        <div class="pd-ov">
          <div>
            <p class="eyebrow">Übersicht</p>
            <h2 id="t-ov">${x.badge}.</h2>
            <p class="lead">${x.sub}</p>
          </div>
          <dl class="bigfacts">
            ${x.facts.map(f => `<div><dd>${f[0]}<span>${f[1]}</span></dd><dt>${f[2]}</dt></div>`).join('\n            ')}
          </dl>
        </div>
      </div>
    </section>

    <section class="sec" id="einsatz" aria-labelledby="t-use">
      <div class="wrap duo">
        <div>
          <p class="eyebrow">Einsatz</p>
          <h2 id="t-use">Dafür eignet sich die ${m.name}</h2>
          <ul class="list list--check">
            ${x.good.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('\n            ')}
          </ul>
        </div>
        <div class="duo-box">
          <h2 class="h3">Gut zu wissen</h2>
          <ul class="list list--info">
            ${x.know(r).map(t => `<li>${icon('info')}<span>${t}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="arbeitsbereich" aria-labelledby="t-area">
      <div class="wrap work">
        <div>
          <p class="eyebrow">Arbeitsbereich</p>
          <h2 id="t-area">So hoch und so weit reicht der Korb</h2>
          <p class="lead">Das Diagramm zeigt, wie hoch und wie weit zur Seite der Arbeitskorb reicht, gemessen ab der Drehmitte der Bühne.</p>
          <dl class="kv">
            <div><dt>Arbeitshöhe max.</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
            <div><dt>Plattformhöhe max.</dt><dd>${m2(m.platformHeight)}&nbsp;m</dd></div>
            <div><dt>Seitliche Reichweite max.</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
            ${m.id === 'goldlift' ? '<div><dt>Mit 2 Personen (200&nbsp;kg)</dt><dd>12.60&nbsp;m hoch, 5.70&nbsp;m seitlich</dd></div>\n            <div><dt>Drehbereich</dt><dd>ca. 360°</dd></div>' : '<div><dt>Drehung des Oberwagens</dt><dd>350°</dd></div>'}
          </dl>
          <p class="fine">Richtwerte nach dem Lastdiagramm des Herstellers. Arbeitshöhe = Plattformhöhe + 2&nbsp;m.</p>
          <a class="btn btn--line" href="${r}mietpark/#reichweite">Arbeitspunkt im Vergleich prüfen${icon('arrow')}</a>
        </div>
        <figure class="work-fig">
          ${diagram(m)}
          ${m.envelope2 ? '<figcaption><span class="dg-key"></span>1 Person (120&nbsp;kg) <span class="dg-key dg-key--2"></span>2 Personen (200&nbsp;kg)</figcaption>' : ''}
        </figure>
      </div>
    </section>

    <section class="sec" id="daten" aria-labelledby="t-data">
      <div class="wrap">
        <header class="sec-head sec-head--row">
          <div>
            <p class="eyebrow">Technische Daten</p>
            <h2 id="t-data">Datenblatt ${full(m)}</h2>
            <p class="lead">Vollständige Angaben nach Datenblatt des Herstellers.</p>
          </div>
          <button class="btn btn--line" type="button" data-print>${icon('print')}Datenblatt drucken</button>
        </header>
        <div class="spec-cols">
          ${T.specTables(m).replace(/<td>< /g, '<td>&lt; ')}
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="weitere" aria-labelledby="t-more">
      <div class="wrap">
        ${secHead({ id: 't-more', eyebrow: 'Mietpark', title: 'Weitere Bühnen', link: [r + 'mietpark/#vergleich', 'Alle Bühnen vergleichen'] })}
        <div class="mgrid mgrid--2">
          ${others.map(o => machineCard(r, o, '(max-width: 760px) 100vw, 400px')).join('\n          ')}
        </div>
      </div>
    </section>

${ctaBand(r, m)}`;

  const ld = [{
    '@context': 'https://schema.org', '@type': 'Product', name: full(m), category: m.type,
    brand: { '@type': 'Brand', name: m.brand }, description: plain(x.sub),
    image: SITE + 'assets/img/' + lead + '-' + PH[lead][2][PH[lead][2].length - 1] + '.webp',
    offers: { '@type': 'Offer', url: SITE + 'mietpark/' + SLUG[m.id] + '/', price: String(m.priceDay), priceCurrency: 'CHF', availability: 'https://schema.org/InStock', description: 'Mietpreis pro Tag, ab ' + C.longRentDays + ' Tagen CHF ' + m.priceLong + ' pro Tag, exkl. MwSt.', seller: { '@id': SITE + '#firma' } }
  }, crumbLd([['Mietpark', 'mietpark/'], [full(m), 'mietpark/' + SLUG[m.id] + '/']])];

  return layout({
    root: r, path: 'mietpark/' + SLUG[m.id] + '/', cur: m.id, cls: 'p-machine',
    title: full(m) + ' mieten in Sirnach | ' + C.company,
    desc: x.desc,
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, lead, 800)}" imagesrcset="${srcset(r, lead)}" imagesizes="(max-width: 1023px) 100vw, 760px">`,
    css: ['css/kit.css'], ld: ld, body: body
  });
}

/* ======================================================================
   Einsatzbereiche
   ====================================================================== */
function pageApps() {
  const r = '../';
  const sections = APPS.map((a, i) => `<article class="app${i % 2 ? ' app--rev' : ''}" id="${a.id}" aria-labelledby="ap-${a.id}">
          <figure class="app-media">
            ${zoom(r, a.photo, 'apps', '(max-width: 1023px) 100vw, 620px')}
            <figcaption>${cap(a.photo)}</figcaption>
          </figure>
          <div class="app-body">
            <p class="eyebrow"><span class="app-ic">${icon(a.icon)}</span>Einsatzbereich ${String(i + 1).padStart(2, '0')}</p>
            <h2 id="ap-${a.id}">${a.title}</h2>
            <p class="lead">${a.text}</p>
            <ul class="list list--check">
              ${a.points.map(p => `<li>${icon('check')}<span>${p}</span></li>`).join('\n              ')}
            </ul>
            <p class="app-label">Passende Bühnen</p>
            <ul class="app-machines">
              ${a.machines.map(id => { const m = K.byId(id); return `<li><a href="${machineUrl(r, id)}"><img src="${src(r, T.FLEET[id][0], 160)}" width="160" height="200" alt="" loading="lazy" decoding="async"><span><b>${full(m)}</b><small>${m2(m.workHeight)}&nbsp;m · ${chf(m.priceDay)} pro Tag</small></span>${icon('arrow')}</a></li>`; }).join('\n              ')}
            </ul>
            ${a.link ? `<a class="more" href="${r}${a.link[0]}">${a.link[1]}${icon('arrow')}</a>` : ''}
          </div>
        </article>`).join('\n        ');

  const body = `${pageHero({ r, eyebrow: 'Einsatzbereiche', title: 'Für jede Aufgabe die passende Bühne', lead: 'Fassaden, Dächer, Hallen, Hinterhöfe: So setzen Sie unsere Hebebühnen ein – und darauf kommt es an.', crumbs: [['Einsatzbereiche']], photo: 'einsatz-festzelt', pos: '45% 40%',
    extra: `<nav aria-label="Einsatzbereiche auf dieser Seite"><ul class="chips">${APPS.map(a => `<li><a href="#${a.id}">${a.title}</a></li>`).join('')}</ul></nav>` })}

    <section class="sec" aria-label="Einsatzbereiche im Detail">
      <div class="wrap apps">
        ${sections}
      </div>
    </section>

    <section class="sec sec--paper" aria-labelledby="t-more">
      <div class="wrap split">
        <div class="split-side">
          ${secHead({ id: 't-more', eyebrow: 'Und vieles mehr', title: 'Weitere Einsätze' })}
          <p class="lead">Ihre Arbeit ist nicht dabei? Beschreiben Sie uns Ihren Einsatz – wir sagen Ihnen, welche Bühne passt.</p>
          <p class="split-act"><a class="btn btn--brand" href="${r}mietpark/#finder">Zum Bühnenfinder${icon('arrow')}</a><a class="more" href="${C.phoneHref}">${icon('phone')}${C.phone}</a></p>
        </div>
        <ul class="tiles">
          ${MORE_JOBS.map(j => `<li>${icon('check')}${j}</li>`).join('\n          ')}
        </ul>
      </div>
    </section>

${ctaBand(r)}`;

  return layout({
    root: r, path: 'einsatzbereiche/', cur: 'einsatzbereiche', cls: 'p-apps',
    title: 'Einsatzbereiche: Fassade, Dach, Halle, Hinterhof | ' + C.company,
    desc: 'Wofür sich unsere Hebebühnen eignen: Fassaden, Dachuntersichten, Hallen, enge Zufahrten, Holzbau und Festzelte – mit der jeweils passenden Bühne.',
    css: ['css/kit.css'], ld: [crumbLd([['Einsatzbereiche', 'einsatzbereiche/']])], body: body
  });
}

/* ======================================================================
   Preise
   ====================================================================== */
function pagePrices() {
  const r = '../';
  const DAYS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21];
  const cards = M.map(m => `<article class="pcard${m.id === 'goldlift' ? '' : ''}">
          <div class="pcard-head">
            <img src="${src(r, T.FLEET[m.id][0], 160)}" srcset="${src(r, T.FLEET[m.id][0], 160)} 160w, ${src(r, T.FLEET[m.id][0], 400)} 400w" sizes="72px" width="1200" height="1500" alt="" loading="lazy" decoding="async">
            <div><h3>${full(m)}</h3><p>${m.typeShort} · ${m2(m.workHeight)}&nbsp;m</p></div>
          </div>
          <div class="pcard-tiers">
            <div><span>1 bis 5 Tage</span><b>${chf(m.priceDay)}</b><small>pro Tag</small></div>
            <div class="is-long"><span>ab ${C.longRentDays} Tagen</span><b>${chf(m.priceLong)}</b><small>pro Tag, für alle Tage</small></div>
          </div>
          <p class="pcard-ex">Beispiel: 1 Woche (7 Tage) ${chf(K.estimate(m.id, 7).net)}</p>
          <a class="btn btn--brand btn--block" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
        </article>`).join('\n        ');
  const table = `<table class="table table--prices">
            <caption class="sr">Richtpreise nach Mietdauer, exkl. MwSt.</caption>
            <thead><tr><th scope="col">Mietdauer</th>${M.map(m => `<th scope="col">${full(m)}</th>`).join('')}</tr></thead>
            <tbody>
              ${DAYS.map(d => `<tr${d === C.longRentDays ? ' class="is-switch"' : ''}><th scope="row">${d} ${d === 1 ? 'Tag' : 'Tage'}${d === C.longRentDays ? '<small>tieferer Tagespreis</small>' : ''}</th>${M.map(m => `<td>${chf(K.estimate(m.id, d).net)}</td>`).join('')}</tr>`).join('\n              ')}
            </tbody>
          </table>`;
  const seg = M.map((m, i) => `<label><input type="radio" name="pc-m" value="${m.id}"${i ? '' : ' checked'}><span>${X[m.id].nav}</span></label>`).join('');
  const e5 = K.estimate('atj180', 5);

  const body = `${pageHero({ r, cls: 'phero--price', eyebrow: 'Preise und Konditionen', title: 'Klare Tagespreise.<br>Ab dem sechsten Tag günstiger.', lead: 'Sie bezahlen pro Miettag. Ab sechs Tagen gilt der tiefere Tagespreis für die ganze Mietdauer.', crumbs: [['Preise']],
    media: `<div class="phero-price" aria-hidden="true"><span>ab</span><b>${K.chf(200).replace('.–', '')}.–</b><small>CHF pro Tag, exkl. MwSt.</small></div>` })}

    <section class="sec" aria-labelledby="t-cards">
      <div class="wrap">
        ${secHead({ id: 't-cards', eyebrow: 'Tagespreise', title: 'Ein Preis pro Tag. Ohne Kleingedrucktes.' })}
        <div class="pgrid">
        ${cards}
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="rechner" aria-labelledby="t-calc">
      <div class="wrap pcalc-wrap">
        <div>
          ${secHead({ id: 't-calc', eyebrow: 'Preisrechner', title: 'Was kostet meine Miete?', lead: 'Wählen Sie Bühne und Mietdauer. Der Richtpreis gilt für Kalendertage inklusive erstem und letztem Miettag.' })}
          <p class="fine">Ohne Treibstoff und Transport. Verbindlich ist unsere Offerte.</p>
        </div>
        <div class="pcalc" data-pcalc>
          <fieldset class="pcalc-f">
            <legend>Hebebühne</legend>
            <div class="seg seg--3 seg--light">${seg}</div>
          </fieldset>
          <div class="pcalc-f">
            <div class="pcalc-top"><label for="pc-d">Mietdauer</label><output for="pc-d" data-pc-out>5 Tage</output></div>
            <input class="range range--light" id="pc-d" type="range" min="1" max="30" step="1" value="5" data-pc-days>
          </div>
          <dl class="pcalc-out">
            <div><dt>Tagespreis</dt><dd data-pc="rate">${chf(e5.rate)}</dd></div>
            <div><dt>Miete exkl. MwSt.</dt><dd data-pc="net">${chf(e5.net)}</dd></div>
            <div><dt>MwSt. 8.1&nbsp;%</dt><dd data-pc="vat">CHF&nbsp;${K.chf(e5.vat, true)}</dd></div>
            <div class="is-total"><dt>Total inkl. MwSt.</dt><dd data-pc="gross">CHF&nbsp;${K.chf(e5.gross, true)}</dd></div>
          </dl>
          <p class="pcalc-tip" data-pc="tip">${icon('info')}<span>6 Tage kosten ${chf(K.estimate('atj180', 6).net)} und damit weniger als 5 Tage.</span></p>
          <a class="btn btn--brand btn--l btn--block" href="${ask(r, 'atj180', '&tage=5')}" data-pc-go>Mit diesen Angaben anfragen${icon('arrow')}</a>
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="t-table">
      <div class="wrap">
        ${secHead({ id: 't-table', eyebrow: 'Übersicht', title: 'Richtpreise nach Mietdauer', lead: 'Miete exkl. 8.1&nbsp;% MwSt., Treibstoff und Transport.' })}
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabelle der Richtpreise, seitlich scrollbar">
          ${table}
        </div>
      </div>
    </section>

    <section class="sec sec--paper" aria-labelledby="t-cond">
      <div class="wrap">
        ${secHead({ id: 't-cond', eyebrow: 'Konditionen', title: 'Was inbegriffen ist – und was nicht' })}
        <div class="conds">
          <div class="cond">
            <h3>${icon('check')}Im Mietpreis inbegriffen</h3>
            <ul>
              <li>Die Hebebühne für die vereinbarten Miettage</li>
              <li>Versicherung der Maschine, Selbstbehalt ${chf(C.deductible)}</li>
            </ul>
          </div>
          <div class="cond">
            <h3>${icon('plus')}Zusätzlich verrechnet</h3>
            <ul>
              <li>Treibstoff</li>
              <li>Transport nach Aufwand, wenn wir liefern</li>
              <li>8.1&nbsp;% Mehrwertsteuer</li>
            </ul>
          </div>
          <div class="cond">
            <h3>${icon('info')}Gut zu wissen</h3>
            <ul>
              <li>Die Anfrage ist unverbindlich</li>
              <li>Reserviert ist die Bühne mit Ihrer Bestätigung unserer Offerte</li>
              <li>Die Preise auf dieser Website sind Richtpreise</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

${ctaBand(r)}`;

  return layout({
    root: r, path: 'preise/', cur: 'preise', cls: 'p-prices',
    title: 'Preise: Hebebühne mieten ab CHF 200.– pro Tag | ' + C.company,
    desc: 'Mietpreise unserer Hebebühnen: Manitou 180 ATJ und 160 ATJ CHF 350.– pro Tag, Hinowa Goldlift CHF 250.–. Ab 6 Tagen CHF 250.– bzw. 200.– pro Tag. Mit Preisrechner.',
    ld: [crumbLd([['Preise', 'preise/']])], body: body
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
    ['users', 'Nur mit Ausbildung', `Hubarbeitsbühnen dürfen nur Personen bedienen, die für die jeweilige Gerätekategorie ausgebildet sind. So verlangt es die <a href="${SUVA}" target="_blank" rel="noopener">Suva${icon('ext', 'ic-ext')}</a>.`],
    ['gauge', 'Untergrund prüfen', 'Der Boden muss die Last tragen. Bodendruck: 180 ATJ 10&nbsp;daN/cm², 160 ATJ 11.60&nbsp;daN/cm², Goldlift-Raupe 0.50&nbsp;daN/cm², Goldlift-Stütze max. 1.9&nbsp;daN/cm².'],
    ['level', 'Neigung beachten', 'Die Manitou-Bühnen arbeiten bis 5° Neigung. Die Goldlift lässt sich bis 10° (18&nbsp;%) Geländeneigung abstützen und wird dabei waagrecht ausgerichtet.'],
    ['wind', 'Wind und Wetter', 'Für die Goldlift gilt im Betrieb eine zulässige Windgeschwindigkeit von 12.5&nbsp;m/s (45&nbsp;km/h). Massgebend ist die Betriebsanleitung jeder Bühne.'],
    ['weight', 'Korblast einhalten', '180 ATJ: 230&nbsp;kg, 2 Personen. 160 ATJ: 408&nbsp;kg, 3 Personen. Goldlift: 200&nbsp;kg, 2 Personen – für die volle Höhe 120&nbsp;kg.'],
    ['warn', 'Arbeitsbereich sichern', 'Den Bereich unter und um die Bühne absperren, Freileitungen und Hindernisse beachten. Die Checkliste der Suva hilft bei der Kontrolle am Einsatzort.']
  ];
  const STEPS = [
    ['Anfrage senden', 'Wählen Sie Bühne und Mietzeitraum und geben Sie den Einsatzort an. Den Richtpreis sehen Sie bereits im Formular.'],
    ['Offerte erhalten', 'Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte mit allen Kosten.'],
    ['Bestätigen', 'Mit Ihrer Bestätigung ist die Bühne für den vereinbarten Zeitraum reserviert.'],
    ['Übergabe', `Sie holen die Bühne an der ${C.street} in Sirnach ab, oder wir liefern sie auf Ihre Baustelle. Den Zeitpunkt vereinbaren wir mit Ihnen.`],
    ['Rückgabe und Abrechnung', 'Nach dem Einsatz geben Sie die Bühne zurück. Verrechnet werden die Miettage, der Treibstoff und ein allfälliger Transport.']
  ];

  const body = `${pageHero({ r, eyebrow: 'Service', title: 'Rund um Ihre Miete', lead: 'Transport, Ablauf und Sicherheit: Was Sie für einen reibungslosen Einsatz wissen sollten.', crumbs: [['Service']], photo: 'transport', pos: '50% 40%',
    extra: `<nav aria-label="Auf dieser Seite"><ul class="chips"><li><a href="#lieferung">Lieferung &amp; Transport</a></li><li><a href="#ablauf">Ablauf</a></li><li><a href="#sicherheit">Sicherheit</a></li><li><a href="#versicherung">Versicherung</a></li><li><a href="#downloads">Datenblätter</a></li></ul></nav>` })}

    <section class="sec" id="lieferung" aria-labelledby="t-del">
      <div class="wrap duo duo--media">
        <div>
          <p class="eyebrow">Lieferung &amp; Transport</p>
          <h2 id="t-del">Abholen in Sirnach – oder wir liefern.</h2>
          <p class="lead">Sie holen die Bühne auf dem Werkhof der ${C.operator} an der ${C.street} in Sirnach ab. Auf Wunsch liefern wir sie auf Ihre Baustelle und verrechnen den Transport nach Aufwand.</p>
          <p>Die beiden Manitou-Bühnen wiegen rund 7.5&nbsp;Tonnen und werden auf dem Tieflader transportiert. Die Goldlift wiegt rund 1.7&nbsp;Tonnen. Für die Planung von Transport und Zufahrt:</p>
          <div class="table-wrap" tabindex="0" role="region" aria-label="Gewicht und Abmessungen">
            <table class="table">
              <thead><tr><th scope="col">Hebebühne</th>${dims.map(d => `<th scope="col">${d[0]}</th>`).join('')}</tr></thead>
              <tbody>
                ${M.map(m => `<tr><th scope="row">${full(m)}</th>${dims.map(d => `<td>${d[1](m)}</td>`).join('')}</tr>`).join('\n                ')}
              </tbody>
            </table>
          </div>
          <p class="fine">Angaben der Hersteller. Die Goldlift fährt durch Durchgänge ab 85&nbsp;cm Breite.</p>
        </div>
        <div class="stack">
          <figure>${zoom(r, 'transport', 'lieferung', '(max-width: 1023px) 100vw, 560px')}<figcaption>${cap('transport')}</figcaption></figure>
          <figure>${zoom(r, 'goldlift-transport', 'lieferung', '(max-width: 1023px) 100vw, 560px')}<figcaption>${cap('goldlift-transport')}</figcaption></figure>
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="ablauf" aria-labelledby="t-flow">
      <div class="wrap">
        ${secHead({ id: 't-flow', eyebrow: 'Ablauf der Miete', title: 'Von der Anfrage bis zur Rückgabe' })}
        <ol class="timeline">
          ${STEPS.map((s, i) => `<li data-reveal><span class="timeline-n">${i + 1}</span><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('\n          ')}
        </ol>
        <p class="steps-cta"><a class="btn btn--brand btn--l" href="${ask(r)}">Mietanfrage stellen${icon('arrow')}</a><span>Unverbindlich · Antwort mit Offerte</span></p>
      </div>
    </section>

    <section class="sec sec--night sec--grid" id="sicherheit" aria-labelledby="t-safe">
      <div class="wrap">
        ${secHead({ id: 't-safe', eyebrow: 'Sicherheit', title: 'Sicher arbeiten in der Höhe', lead: 'Hubarbeitsbühnen sind sichere Arbeitsmittel, wenn die Rahmenbedingungen stimmen. Darauf kommt es an:', cls: 'sec-head--light' })}
        <ul class="safe">
          ${SAFE.map(s => `<li data-reveal>${icon(s[0])}<h3>${s[1]}</h3><p>${s[2]}</p></li>`).join('\n          ')}
        </ul>
        <p class="safe-more"><a class="more more--light" href="https://www.suva.ch/67064/2.d" target="_blank" rel="noopener">Suva-Checkliste «Hubarbeitsbühnen: Kontrolle am Einsatzort»${icon('ext')}</a></p>
      </div>
    </section>

    <section class="sec" id="versicherung" aria-labelledby="t-ins">
      <div class="wrap duo">
        <div>
          <p class="eyebrow">Versicherung</p>
          <h2 id="t-ins">Versichert – mit klarem Selbstbehalt.</h2>
          <p class="lead">Unsere Hebebühnen sind versichert. Im Schadenfall beträgt der Selbstbehalt ${chf(C.deductible)}. Die Versicherung ist im Mietpreis inbegriffen.</p>
        </div>
        <div class="duo-box">
          <h3>${icon('info')}Bei der Übergabe</h3>
          <p>Bitte melden Sie uns allfällige Schäden sofort. Fragen zur Versicherung beantworten wir Ihnen gerne: <a href="${C.phoneHref}">${C.phone}</a>.</p>
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="downloads" aria-labelledby="t-dl">
      <div class="wrap">
        ${secHead({ id: 't-dl', eyebrow: 'Downloads', title: 'Datenblätter', lead: 'Alle technischen Daten jeder Bühne auf einer Seite – zum Ansehen, Drucken oder als PDF speichern.' })}
        <ul class="dl">
          ${M.map(m => `<li><a href="${machineUrl(r, m.id)}#daten">${icon('file')}<span><b>Datenblatt ${full(m)}</b><small>${m.type}, ${m2(m.workHeight)}&nbsp;m Arbeitshöhe</small></span>${icon('arrow')}</a></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

${ctaBand(r)}`;

  return layout({
    root: r, path: 'service/', cur: 'service', cls: 'p-service',
    title: 'Service: Lieferung, Ablauf und Sicherheit | ' + C.company,
    desc: 'Hebebühne abholen in Sirnach oder liefern lassen, Ablauf der Miete, Sicherheit nach Suva und Versicherung mit Selbstbehalt CHF 1’000.–.',
    css: ['css/kit.css'], ld: [crumbLd([['Service', 'service/']])], body: body
  });
}

/* ======================================================================
   Häufige Fragen
   ====================================================================== */
function pageFaq() {
  const r = '../';
  const body = `${pageHero({ r, eyebrow: 'Hilfe', title: 'Häufige Fragen', lead: 'Antworten rund um Miete, Technik, Transport und Sicherheit.', crumbs: [['Häufige Fragen']],
    extra: `<nav aria-label="Themen"><ul class="chips">${FAQS.map((g, i) => `<li><a href="#faq-${i + 1}">${g[0]}</a></li>`).join('')}</ul></nav>` })}

    <section class="sec" aria-label="Fragen und Antworten">
      <div class="wrap split split--faq">
        <div class="faq-groups">
          ${FAQS.map((g, i) => `<div class="faq-group" id="faq-${i + 1}">
            <h2>${g[0]}</h2>
            <div class="faq">
              ${g[1].map(q => `<details class="faq-item"><summary>${q[0]}<span class="faq-ic">${icon('plus')}</span></summary><div class="faq-a"><p>${q[1]}</p></div></details>`).join('\n              ')}
            </div>
          </div>`).join('\n          ')}
        </div>
        <aside class="help-card">
          <p class="eyebrow">Persönlich</p>
          <h2 class="h3">Ihre Frage ist nicht dabei?</h2>
          <p>Wir beraten Sie gerne zur passenden Bühne und zu freien Terminen.</p>
          <a class="help-phone" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
          <a class="more" href="mailto:${C.email}">${icon('mail')}${C.email}</a>
          <a class="btn btn--brand btn--block" href="${r}kontakt/">Zum Kontaktformular</a>
        </aside>
      </div>
    </section>

${ctaBand(r)}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.flatMap(g => g[1]).map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) }, crumbLd([['Häufige Fragen', 'faq/']])];
  return layout({
    root: r, path: 'faq/', cur: 'faq', cls: 'p-faq',
    title: 'Häufige Fragen zur Hebebühnen-Miete | ' + C.company,
    desc: 'Antworten zu Mietpreis, Arbeitshöhe, Reichweite, Transport, Halleneinsatz und Sicherheit bei der Miete unserer Hebebühnen in Sirnach TG.',
    ld: ld, body: body
  });
}

/* ======================================================================
   Unternehmen
   ====================================================================== */
function pageCompany() {
  const r = '../';
  const body = `${pageHero({ r, eyebrow: 'Unternehmen', title: 'Hebebühnen aus Sirnach', lead: `Die ${C.company} vermietet drei eigene Hebebühnen – direkt ab dem Werkhof an der ${C.street} in Sirnach TG.`, crumbs: [['Unternehmen']] })}

    <section class="sec" aria-labelledby="t-about">
      <div class="wrap duo duo--media duo--top">
        <div>
          <p class="eyebrow">Über uns</p>
          <h2 id="t-about">Wer wir sind</h2>
          <p class="lead">Die ${C.company} ist eine Aktiengesellschaft mit Sitz in Sirnach im Kanton Thurgau. Wir vermieten Hebebühnen für Arbeiten in der Höhe.</p>
          <p>Unser Mietpark umfasst drei eigene Maschinen: zwei geländegängige Gelenk-Teleskopbühnen von Manitou und eine schmale Raupen-Arbeitsbühne von Hinowa. Damit decken wir Arbeitshöhen von 14 bis 18&nbsp;Metern ab – für Fassaden, Dächer, Hallen und enge Zufahrten.</p>
          <p>Abholung und Rückgabe erfolgen auf dem Werkhof der ${C.operator} an der ${C.street} in Sirnach. Auf Wunsch liefern wir die Bühne auf Ihre Baustelle.</p>
          <dl class="kv kv--company">
            <div><dt>Firma</dt><dd>${C.company}</dd></div>
            <div><dt>Rechtsform</dt><dd>Aktiengesellschaft</dd></div>
            <div><dt>Sitz</dt><dd>Sirnach TG</dd></div>
            <div><dt>UID</dt><dd>CHE-145.302.573</dd></div>
            <div><dt>Handelsregister</dt><dd>Kanton Thurgau</dd></div>
          </dl>
        </div>
        <figure>
          ${zoom(r, 'werkhof-schild', 'werkhof', '(max-width: 1023px) 100vw, 520px')}
          <figcaption>${cap('werkhof-schild')}</figcaption>
        </figure>
      </div>
    </section>

    <section class="sec sec--night" aria-labelledby="t-facts">
      <div class="wrap">
        ${secHead({ id: 't-facts', eyebrow: 'Auf einen Blick', title: 'Zahlen und Fakten', cls: 'sec-head--light' })}
        <dl class="bigfacts bigfacts--4">
          <div><dd>3</dd><dt>Eigene Hebebühnen im Mietpark</dt></div>
          <div><dd>14–18<span>m</span></dd><dt>Arbeitshöhe</dt></div>
          <div><dd>408<span>kg</span></dd><dt>Höchste Korblast</dt></div>
          <div><dd>200<span>CHF</span></dd><dt>Tagespreis ab, exkl. MwSt.</dt></div>
        </dl>
      </div>
    </section>

    <section class="sec" aria-labelledby="t-values">
      <div class="wrap">
        ${secHead({ id: 't-values', eyebrow: 'Grundsätze', title: 'Worauf Sie sich verlassen können' })}
        <ul class="usps">
          <li data-reveal>${icon('star')}<h3>Eigene Maschinen</h3><p>Wir vermieten ausschliesslich unsere eigenen Bühnen. Alle Fotos auf dieser Website zeigen genau diese Maschinen.</p></li>
          <li data-reveal>${icon('tag')}<h3>Offene Preise</h3><p>Tagespreise und Konditionen stehen online. Den Richtpreis sehen Sie, bevor Sie anfragen.</p></li>
          <li data-reveal>${icon('pin')}<h3>Kurze Wege</h3><p>Ein Standort in Sirnach, eine Telefonnummer, direkte Ansprechpartner.</p></li>
          <li data-reveal>${icon('chat')}<h3>Ehrliche Beratung</h3><p>Wir empfehlen die Bühne, die zu Ihrer Arbeit passt – nicht die teuerste.</p></li>
        </ul>
      </div>
    </section>

    <section class="sec sec--paper" id="standort" aria-labelledby="t-loc">
      <div class="wrap duo duo--media">
        <div>
          <p class="eyebrow">Standort</p>
          <h2 id="t-loc">Abholung und Rückgabe in Sirnach</h2>
          <address class="addr">${C.operator}<br>${C.street}<br>${C.city}<br>Schweiz</address>
          <p>Den Zeitpunkt der Übergabe vereinbaren wir mit Ihnen. Bitte melden Sie sich vorher telefonisch oder per Anfrage.</p>
          <div class="btn-row">
            <a class="btn btn--brand" href="${C.mapsUrl}" target="_blank" rel="noopener">${icon('route')}Route in Google Maps</a>
            <a class="btn btn--line" href="${APPLE_MAPS}" target="_blank" rel="noopener">Apple Karten</a>
          </div>
        </div>
        <figure>
          ${zoom(r, '180-werkhof', 'werkhof', '(max-width: 1023px) 100vw, 520px')}
          <figcaption>${cap('180-werkhof')}</figcaption>
        </figure>
      </div>
    </section>

${ctaBand(r)}`;
  return layout({
    root: r, path: 'unternehmen/', cur: 'unternehmen', cls: 'p-company',
    title: 'Unternehmen: Keller Immo AG, Sirnach TG | Hebebühnen-Vermietung',
    desc: 'Die Keller Immo AG vermietet drei eigene Hebebühnen ab Sirnach TG. Abholung und Rückgabe bei der Keller Holzbau AG, Wilerstrasse 82.',
    css: ['css/kit.css'], ld: [Object.assign({ '@context': 'https://schema.org' }, ORG), crumbLd([['Unternehmen', 'unternehmen/']])], body: body
  });
}

/* ======================================================================
   Kontakt
   ====================================================================== */
function pageContact() {
  const r = '../';
  const body = `${pageHero({ r, eyebrow: 'Kontakt', title: 'Wir sind für Sie da', lead: 'Telefonisch, per E-Mail oder mit dem Formular: Wir beraten Sie zur passenden Bühne und zu freien Terminen.', crumbs: [['Kontakt']] })}

    <section class="sec sec--tight" aria-label="Kontaktwege">
      <div class="wrap">
        <ul class="ccards">
          <li class="ccard">
            ${icon('phone')}
            <h2>Telefon</h2>
            <a class="ccard-big" href="${C.phoneHref}">${C.phone}</a>
            <p>Beratung zur passenden Bühne und zu freien Terminen.</p>
          </li>
          <li class="ccard">
            ${icon('mail')}
            <h2>E-Mail</h2>
            <a class="ccard-big ccard-big--s" href="mailto:${C.email}">${C.email}</a>
            <p>Wir antworten so rasch wie möglich.</p>
          </li>
          <li class="ccard">
            ${icon('pin')}
            <h2>Standort</h2>
            <address>${C.operator}<br>${C.street}, ${C.city}</address>
            <p><a class="more more--s" href="${C.mapsUrl}" target="_blank" rel="noopener">Route planen${icon('ext')}</a></p>
          </li>
          <li class="ccard ccard--brand">
            ${icon('calendar')}
            <h2>Mietanfrage</h2>
            <p>Bühne und Zeitraum wählen, Richtpreis sofort sehen.</p>
            <a class="btn btn--light btn--block" href="${ask(r)}">Anfrage stellen${icon('arrow')}</a>
          </li>
        </ul>
      </div>
    </section>

    <section class="sec sec--paper" id="formular" aria-labelledby="t-form">
      <div class="wrap split split--form">
        <div class="split-side">
          ${secHead({ id: 't-form', eyebrow: 'Nachricht', title: 'Schreiben Sie uns', lead: 'Für Fragen, Beratung oder Rückmeldungen. Für eine konkrete Miete nutzen Sie am besten die Mietanfrage.' })}
          <figure class="split-fig">
            ${zoom(r, '180-werkhof', 'kontakt', '(max-width: 1023px) 100vw, 420px')}
            <figcaption>${cap('180-werkhof')}</figcaption>
          </figure>
        </div>
        <div>
          <noscript><p class="notice">Das Formular braucht JavaScript. Schreiben Sie uns direkt an <a href="mailto:${C.email}">${C.email}</a>.</p></noscript>
          <form class="form box" data-contact novalidate autocomplete="on">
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
              <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung der Nachricht per E-Mail übermittelt werden. Mehr dazu in der <a href="${r}datenschutz/" target="_blank" rel="noopener">Datenschutzerklärung</a>.</span></label>
            </div>
            <div class="send">
              <button class="btn btn--brand btn--l" type="submit"><span>Nachricht senden</span><span class="spinner" aria-hidden="true"></span></button>
              <div class="bk-status" data-cstatus role="status" aria-live="polite"></div>
            </div>
          </form>
          <div class="thanks box" data-csuccess hidden tabindex="-1">
            <svg class="thanks-ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="m14 25 7 7 14-15"/></svg>
            <h2>Danke für Ihre Nachricht.</h2>
            <p data-csuccess-text>Wir melden uns so rasch wie möglich bei Ihnen.</p>
            <button class="btn btn--line" type="button" data-creset>Weitere Nachricht senden</button>
          </div>
        </div>
      </div>
    </section>`;
  return layout({
    root: r, path: 'kontakt/', cur: 'kontakt', cls: 'p-contact',
    title: 'Kontakt | Keller Hebebühnen-Vermietung, Sirnach TG',
    desc: 'Kontakt zur Hebebühnen-Vermietung der Keller Immo AG: Telefon 071 966 26 11, info@keller-holzbau.ch, Wilerstrasse 82, 8370 Sirnach TG.',
    css: ['css/kit.css'], ld: [Object.assign({ '@context': 'https://schema.org' }, ORG), crumbLd([['Kontakt', 'kontakt/']])], body: body
  });
}

/* ======================================================================
   Mietanfrage
   ====================================================================== */
function pageInquiry() {
  const r = '../';
  const picks = M.map(m => `<label class="pick">
                  <input type="radio" name="maschine" value="${m.id}">
                  <span class="pick-card">
                    <img src="${src(r, T.FLEET[m.id][0], 160)}" srcset="${src(r, T.FLEET[m.id][0], 160)} 160w, ${src(r, T.FLEET[m.id][0], 400)} 400w" sizes="80px" width="1200" height="1500" alt="">
                    <span class="pick-text"><b>${full(m)}</b><small>${m.typeShort}, ${m2(m.workHeight)}&nbsp;m, ${m.payload}&nbsp;kg</small><small class="pick-price">${chf(m.priceDay)} pro Tag · ab ${C.longRentDays} Tagen ${chf(m.priceLong)}</small></span>
                    <span class="pick-dot" aria-hidden="true">${icon('check')}</span>
                  </span>
                </label>`).join('\n                ');

  const body = `    <section class="phero phero--compact" aria-labelledby="ph-title">
      <div class="wrap phero-in">
        ${crumbs(r, [['Mietanfrage']])}
        <div class="phero-copy">
          <p class="eyebrow">Mietanfrage</p>
          <h1 id="ph-title">Hebebühne anfragen</h1>
          <p class="phero-lead">Wählen Sie Bühne und Mietzeitraum. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Die Anfrage ist unverbindlich.</p>
        </div>
        <ol class="progress" data-progress>
          <li data-step="maschine"><span class="progress-n">1</span><span>Hebebühne</span></li>
          <li data-step="zeitraum"><span class="progress-n">2</span><span>Zeitraum</span></li>
          <li data-step="uebergabe"><span class="progress-n">3</span><span>Übergabe</span></li>
          <li data-step="angaben"><span class="progress-n">4</span><span>Ihre Angaben</span></li>
        </ol>
      </div>
    </section>

    <div class="sec sec--paper sec--req">
      <div class="wrap">
        <noscript><p class="notice">Das Anfrageformular braucht JavaScript. Sie erreichen uns auch telefonisch unter <a href="${C.phoneHref}">${C.phone}</a> oder per E-Mail an <a href="mailto:${C.email}">${C.email}</a>.</p></noscript>
        <div class="req" data-req>
          <form class="form rform" data-form novalidate autocomplete="on">
            <fieldset class="box" data-field="maschine" data-part="maschine">
              <legend><span class="n">1</span>Hebebühne</legend>
              <div class="picks">
                ${picks}
              </div>
              <p class="hint">Nicht sicher, welche passt? <a href="${r}mietpark/#finder">Zum Bühnenfinder</a></p>
            </fieldset>

            <fieldset class="box" data-field="zeitraum" data-part="zeitraum">
              <legend><span class="n">2</span>Mietzeitraum</legend>
              <p class="hint" data-cal-hint>Ersten und letzten Miettag anklicken. Für einen einzelnen Tag genügt ein Klick.</p>
              <div data-calendar></div>
            </fieldset>

            <fieldset class="box" data-part="uebergabe">
              <legend><span class="n">3</span>Übergabe</legend>
              <div class="toggles">
                <label class="toggle"><input type="radio" name="transport" value="Abholung in Sirnach" checked><span>${icon('pin')}<b>Ich hole die Bühne ab</b><small>${C.street}, Sirnach</small></span></label>
                <label class="toggle"><input type="radio" name="transport" value="Lieferung an Einsatzort (nach Aufwand)"><span>${icon('truck')}<b>Bitte liefern</b><small>Transport nach Aufwand</small></span></label>
              </div>
              <div class="field" data-field="einsatzort">
                <label for="f-ort">Einsatzort (PLZ und Ort)</label>
                <input id="f-ort" name="einsatzort" type="text" autocomplete="address-level2" placeholder="z. B. 9500 Wil">
              </div>
            </fieldset>

            <fieldset class="box" data-part="angaben">
              <legend><span class="n">4</span>Ihre Angaben</legend>
              <div class="fields">
                <div class="field" data-field="name"><label for="f-name">Vor- und Nachname</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
                <div class="field"><label for="f-firma">Firma <em>optional</em></label><input id="f-firma" name="firma" type="text" autocomplete="organization"></div>
                <div class="field" data-field="email"><label for="f-email">E-Mail</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email"></div>
                <div class="field" data-field="telefon"><label for="f-tel">Telefon</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
                <div class="field field--wide"><label for="f-msg">Nachricht <em>optional</em></label><textarea id="f-msg" name="nachricht" rows="4" placeholder="Was ist geplant? Angaben zu Zufahrt und Untergrund helfen uns bei der Offerte."></textarea></div>
              </div>
              <div class="hp" aria-hidden="true"><label>Bitte leer lassen <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>
              <div class="field check" data-field="datenschutz">
                <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage per E-Mail übermittelt werden. Mehr dazu in der <a href="${r}datenschutz/" target="_blank" rel="noopener">Datenschutzerklärung</a>.</span></label>
              </div>
            </fieldset>

            <div class="send">
              <button class="btn btn--brand btn--l" type="submit"><span>Anfrage senden</span><span class="spinner" aria-hidden="true"></span></button>
              <p class="send-note">Unverbindlich. Reserviert ist die Bühne erst, wenn Sie unsere Offerte bestätigen.</p>
              <div class="bk-status" data-status role="status" aria-live="polite"></div>
            </div>
          </form>

          <div class="req-side">
            <aside class="sum" data-est-state="empty" aria-label="Zusammenfassung Ihrer Anfrage">
              <h2>Ihre Anfrage</h2>
              <dl>
                <div><dt>Bühne</dt><dd><span data-est="brand"></span> <span data-est="machine">–</span></dd></div>
                <div><dt>Zeitraum</dt><dd data-est="period">Noch kein Datum</dd></div>
                <div><dt>Mietdauer</dt><dd data-est="days">–</dd></div>
                <div><dt>Tagespreis</dt><dd data-est="rate">–</dd></div>
              </dl>
              <p class="sum-total"><span>Richtpreis exkl. MwSt.</span><strong data-est="net">Noch offen</strong><small>inkl. 8.1&nbsp;% MwSt.: <span data-est="gross">–</span></small></p>
              <p class="sum-tier" data-est="tier"></p>
              <p class="sum-note">Ohne Treibstoff und Transport. Die verbindliche Offerte erhalten Sie von uns.</p>
            </aside>
            <div class="help">
              <b>Lieber telefonisch?</b>
              <a href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
              <span>Wir beraten Sie zur passenden Bühne und zu freien Terminen.</span>
            </div>
          </div>
        </div>

        <div class="thanks box" data-success hidden tabindex="-1">
          <svg class="thanks-ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="m14 25 7 7 14-15"/></svg>
          <h2>Danke, Ihre Anfrage ist bei uns eingegangen.</h2>
          <p data-success-text>Wir melden uns so rasch wie möglich bei Ihnen.</p>
          <h3>So geht es weiter</h3>
          <ol class="next">
            <li>Wir prüfen, ob die Bühne im gewünschten Zeitraum frei ist.</li>
            <li>Sie erhalten von uns eine Offerte.</li>
            <li>Mit Ihrer Bestätigung ist die Bühne für Sie reserviert.</li>
          </ol>
          <div class="btn-row">
            <a class="btn btn--brand" href="${home(r)}">Zur Startseite</a>
            <button class="btn btn--line" type="button" data-success-reset>Weitere Anfrage stellen</button>
          </div>
        </div>
      </div>
    </div>`;

  return layout({
    root: r, path: 'anfrage/', cur: 'anfrage', cls: 'p-inquiry', callbar: false,
    title: 'Mietanfrage Hebebühne | ' + C.company,
    desc: 'Hebebühne unverbindlich anfragen: Bühne und Mietzeitraum wählen, Richtpreis sofort sehen. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte.',
    css: ['css/kit.css'], js: ['js/booking.js'], body: body
  });
}

/* ======================================================================
   Impressum und Datenschutz
   ====================================================================== */
function pageLegal(slug, title, lead, desc, html) {
  const r = '../';
  return layout({
    root: r, path: slug + '/', cur: slug, cls: 'p-legal',
    title: title + ' | ' + C.company, desc: desc,
    body: `    <section class="phero phero--compact" aria-labelledby="ph-title">
      <div class="wrap phero-in">
        ${crumbs(r, [[title]])}
        <div class="phero-copy">
          <p class="eyebrow">Rechtliches</p>
          <h1 id="ph-title">${title}</h1>
          ${lead ? `<p class="phero-lead">${lead}</p>` : ''}
        </div>
      </div>
    </section>
    <section class="sec">
      <div class="wrap">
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
          <h2>Handelsregister</h2>
          <p>Rechtsform: Aktiengesellschaft, Sitz in Sirnach<br>Unternehmens-Identifikationsnummer (UID): CHE-145.302.573<br>Eingetragen im Handelsregister des Kantons Thurgau</p>
          <h2>Abholung und Rückgabe</h2>
          <p>${C.operator}, ${C.street}, ${C.city}</p>
          <h2>Preise und technische Daten</h2>
          <p>Alle Preise in Schweizer Franken, exkl. 8.1&nbsp;% Mehrwertsteuer. Die Preise auf dieser Website sind Richtpreise. Verbindlich ist die Offerte, die Sie nach Ihrer Anfrage von uns erhalten.</p>
          <p>Die technischen Daten stammen von den Herstellern Manitou und Hinowa und sind ohne Gewähr. Die Arbeitsbereiche in den Diagrammen und im Bühnenfinder sind aus den Lastdiagrammen der Hersteller abgelesen und gelten als Richtwerte.</p>
          <h2>Haftung</h2>
          <p>Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen aber keine Gewähr für Richtigkeit, Vollständigkeit und Aktualität. Für die Inhalte verlinkter Websites sind deren Betreiber verantwortlich.</p>
          <h2>Urheberrecht und Bildnachweis</h2>
          <p>Texte und Fotos dieser Website gehören der ${C.company} und der ${C.operator}. Alle Fotos zeigen unsere eigenen Maschinen. Eine Verwendung ist nur mit unserer Zustimmung erlaubt.</p>
          <p>Schrift: Archivo von Omnibus-Type, lizenziert unter der SIL Open Font License 1.1. Symbole: zum Teil Feather Icons (MIT-Lizenz).</p>`;

const DATENSCHUTZ = `          <p class="lead">Mit dieser Datenschutzerklärung informieren wir Sie, welche Personendaten wir im Zusammenhang mit dieser Website bearbeiten. Massgebend ist das Schweizer Datenschutzgesetz (DSG).</p>
          <h2>1. Verantwortliche Stelle</h2>
          <p>${C.company}, c/o ${C.operator}, ${C.street}, ${C.city}<br>E-Mail: <a href="mailto:${C.email}">${C.email}</a>, Telefon: <a href="${C.phoneHref}">${C.phone}</a></p>
          <h2>2. Besuch der Website</h2>
          <p>Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, zuvor besuchte Seite und Angaben zum Browser. Diese Daten dienen dem Betrieb und der Sicherheit der Website. Die Website liegt bei GitHub Pages (GitHub Inc., USA).</p>
          <h2>3. Keine Cookies, kein Tracking</h2>
          <p>Diese Website setzt keine Cookies und verwendet keine Analyse-, Werbe- oder Social-Media-Dienste. Schriften, Bilder und Programmcode werden von dieser Website selbst geladen; es bestehen keine Verbindungen zu Google Fonts oder ähnlichen Diensten.</p>
          <h2>4. Mietanfrage und Kontaktformular</h2>
          <p>Wenn Sie die Mietanfrage oder das Kontaktformular absenden, bearbeiten wir die Angaben, die Sie eingeben: Name, Firma, E-Mail-Adresse, Telefonnummer, Einsatzort, gewählte Hebebühne, Mietzeitraum und Ihre Nachricht. Wir verwenden sie, um Ihre Anfrage zu beantworten, Ihnen eine Offerte zu senden und einen allfälligen Mietvertrag abzuwickeln.</p>
          <p>Die Formulare werden über den Dienst FormSubmit (formsubmit.co) als E-Mail an uns übermittelt. Die E-Mails gehen an Postfächer bei unserem E-Mail-Anbieter und bei Google (Gmail). Sie erhalten eine automatische Eingangsbestätigung per E-Mail.</p>
          <h2>5. Bekanntgabe ins Ausland</h2>
          <p>Die Dienstleister GitHub, FormSubmit und Google können Daten auch in den USA bearbeiten. Soweit ein Empfänger nicht nach dem Swiss-U.S. Data Privacy Framework zertifiziert ist, erfolgt die Bekanntgabe, weil sie für die Bearbeitung Ihrer Anfrage notwendig ist oder gestützt auf Ihre Einwilligung.</p>
          <h2>6. Karten und externe Links</h2>
          <p>Die Links «Route planen» öffnen Google Maps oder Apple Karten, weitere Links führen zum Beispiel zur Suva. Erst mit dem Klick gelangen Sie auf diese Websites; dort gelten die Datenschutzbestimmungen der jeweiligen Anbieter.</p>
          <h2>7. Aufbewahrung</h2>
          <p>Wir bewahren Anfragen so lange auf, wie es für die Bearbeitung nötig ist und gesetzliche Aufbewahrungspflichten es verlangen, zum Beispiel für die Buchführung.</p>
          <h2>8. Datensicherheit</h2>
          <p>Die Website wird verschlüsselt über HTTPS übertragen. Wir schützen Ihre Daten mit angemessenen technischen und organisatorischen Massnahmen.</p>
          <h2>9. Ihre Rechte</h2>
          <p>Sie können jederzeit Auskunft über Ihre bei uns gespeicherten Daten verlangen, sie berichtigen oder löschen lassen und einer Bearbeitung widersprechen. Schreiben Sie an <a href="mailto:${C.email}">${C.email}</a>. Sie haben zudem das Recht, sich beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu beschweren.</p>
          <h2>10. Änderungen</h2>
          <p>Wir können diese Datenschutzerklärung anpassen. Es gilt die jeweils auf dieser Website veröffentlichte Fassung.</p>
          <p class="fine">Stand: ${STAND}</p>`;

/* ======================================================================
   Seite nicht gefunden
   ====================================================================== */
function page404() {
  const r = '';
  const body = `    <section class="phero phero--404" aria-labelledby="ph-title">
      <div class="wrap phero-in">
        <div class="phero-copy">
          <p class="eyebrow">Fehler 404</p>
          <h1 id="ph-title">Diese Seite gibt es nicht.</h1>
          <p class="phero-lead">Vielleicht hat sich die Adresse geändert. Hier geht es weiter:</p>
          <div class="btn-row">
            <a class="btn btn--brand btn--l" href="./">Zur Startseite</a>
            <a class="btn btn--ghost btn--l" href="mietpark/">Mietpark</a>
            <a class="btn btn--ghost btn--l" href="kontakt/">Kontakt</a>
          </div>
        </div>
      </div>
    </section>`;
  return layout({ root: r, path: '404.html', cur: '404', cls: 'p-404', base: true, noindex: true, title: 'Seite nicht gefunden | ' + C.company, desc: 'Diese Seite gibt es nicht.', body: body });
}

/* ======================================================================
   Schreiben
   ====================================================================== */
const written = [];
function finalize(html) {
  return html.split(/(<script[\s\S]*?<\/script>)/).map((part, i) => i % 2 ? part : part
    .replace(/&(?![a-zA-Z]+;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;')
    .split(C.phone).join(C.phone.replace(/ /g, '&nbsp;'))).join('');
}
function write(rel, content) {
  if (/\.html$/.test(rel)) content = finalize(content);
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
  written.push(rel);
  console.log(' ', rel.padEnd(46), (content.length / 1024).toFixed(1) + ' kB');
}

console.log('Version 20 wird erzeugt' + (LIVE ? ' (LIVE: ' + SITE + ')' : ' (Vorschau, noindex)') + ':');
write('index.html', pageHome());
write('mietpark/index.html', pageFleet());
M.forEach(m => write('mietpark/' + SLUG[m.id] + '/index.html', pageMachine(m)));
write('einsatzbereiche/index.html', pageApps());
write('preise/index.html', pagePrices());
write('service/index.html', pageService());
write('faq/index.html', pageFaq());
write('unternehmen/index.html', pageCompany());
write('kontakt/index.html', pageContact());
write('anfrage/index.html', pageInquiry());
write('impressum/index.html', pageLegal('impressum', 'Impressum', '', 'Impressum der Keller Immo AG, Vermietung Hebebühnen, Sirnach TG.', IMPRESSUM));
write('datenschutz/index.html', pageLegal('datenschutz', 'Datenschutzerklärung', 'Wie wir mit Ihren Daten umgehen.', 'Datenschutzerklärung der Hebebühnen-Vermietung der Keller Immo AG, Sirnach TG.', DATENSCHUTZ));
write('404.html', page404());

const PAGES = ['', 'mietpark/'].concat(M.map(m => 'mietpark/' + SLUG[m.id] + '/'), ['einsatzbereiche/', 'preise/', 'service/', 'faq/', 'unternehmen/', 'kontakt/', 'anfrage/', 'impressum/', 'datenschutz/']);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', LIVE ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` : `# Vorschau: nicht indexieren. Für den Livegang mit LIVE=1 neu erzeugen.\nUser-agent: *\nDisallow: /\n`);
write('site.webmanifest', JSON.stringify({
  name: 'Keller Hebebühnen-Vermietung', short_name: 'Hebebühnen', lang: 'de-CH', start_url: './', display: 'browser',
  background_color: '#FFFFFF', theme_color: '#FFFFFF',
  icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
}, null, 2) + '\n');
console.log('Fertig: ' + written.length + ' Dateien.');
