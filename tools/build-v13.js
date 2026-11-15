#!/usr/bin/env node
/* =========================================================================
   Version 13 – erzeugt die statischen Seiten aus den gemeinsamen Daten.

   Aufruf:  node tools/build-v13.js

   Liest shared/data.js (Maschinen, Preise, Kontakt) und shared/kit.js
   (Fotos, Vergleichstabelle, Datenblätter, häufige Fragen) und schreibt
   die fertigen HTML-Seiten nach version-13/. Preise, technische Daten und
   Texte stehen damit als normales HTML in den Seiten (für Suchmaschinen
   und ohne JavaScript lesbar). Von Hand gepflegt werden nur
   version-13/css/site.css und version-13/js/site.js.
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..');
const OUT = path.join(REPO, 'version-13');
const SITE = 'https://marco-p-keller.github.io/keller-hebebuehnen/version-13/';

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
const esc = s => String(s).replace(/&(?!(nbsp|amp|shy);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = s => String(s).replace(/&nbsp;/g, ' ').replace(/&shy;/g, '').replace(/<[^>]+>/g, '');
const chf = n => 'CHF ' + K.chf(n);
const m2 = n => n.toFixed(2);
const full = m => m.brand + ' ' + m.name;
const SLUG = { atj180: 'manitou-180-atj', atj160: 'manitou-160-atj', goldlift: 'hinowa-goldlift-14-70' };
const home = r => r || './';
const sec = (r, id) => r + '#' + id;
const page = (r, slug) => r + slug + '/';
const ask = (r, id) => page(r, 'anfrage') + (id ? '?maschine=' + id : '');

/* Symbole: Feather Icons (MIT-Lizenz), als Inline-SVG */
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>'
};
const icon = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

/* Fotos: Name -> [Breite, Höhe, verfügbare Breiten] */
const PH = {};
Object.keys(T.PH).forEach(n => { if (n !== 'hero-gruppe') PH[n] = [T.PH[n][0], T.PH[n][1], [400].concat(Array.from(T.PH[n][2]))]; });
const CAP = {}, MACH = {};
Object.keys(T.PHOTOS).forEach(id => T.PHOTOS[id].forEach(p => { CAP[p[0]] = p[1]; MACH[p[0]] = full(K.byId(id)); }));
T.WORK.forEach(w => { if (!CAP[w[0]]) CAP[w[0]] = w[1]; if (!MACH[w[0]]) MACH[w[0]] = 'Hinowa Goldlift 14.70'; });
const cap = n => MACH[n] + ': ' + CAP[n];

const src = (r, n, w) => `${r}assets/img/${n}-${w}.webp`;
function img(r, n, alt, sizes, eager) {
  const d = PH[n];
  return `<img src="${src(r, n, d[2][1])}" srcset="${d[2].map(w => `${src(r, n, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
function zoom(r, n, caption, group, sizes, eager) {
  const d = PH[n];
  return `<button class="zoom" type="button" data-lb="${group}" data-src="${src(r, n, d[2][d[2].length - 1])}" data-cap="${esc(caption)}" aria-label="${esc(caption)} – Foto vergrössern">${img(r, n, caption, sizes, eager)}</button>`;
}
/* Fotoreihen im Blocksatz: jede Reihe füllt die Breite, kein Foto wird beschnitten */
function jrows(r, rows, group, sizes) {
  return '<div class="jrows">' + rows.map(row => '<div class="jrow">' + row.map(n =>
    `<div class="jitem" style="--ar:${(PH[n][0] / PH[n][1]).toFixed(4)}">${zoom(r, n, cap(n), group, sizes)}</div>`).join('') + '</div>').join('') + '</div>';
}

/* ---------- Inhalte je Maschine ---------- */
const X = {
  atj180: {
    card: 'Kommt am höchsten und am weitesten zur Seite.',
    sub: 'Gelenk-Teleskopbühne mit 18.19&nbsp;m Arbeitshöhe und 10.51&nbsp;m seitlicher Reichweite. Die höchste unserer drei Bühnen, mit Allradantrieb für Baustelle und Gelände.',
    desc: 'Manitou 180 ATJ mieten in Sirnach TG: Gelenk-Teleskopbühne, 18.19 m Arbeitshöhe, 10.51 m Reichweite, Allrad. CHF 350.– pro Tag, ab 6 Tagen CHF 250.–.',
    lead: '180-dach',
    rows: [['180-holzlager', '180-werkhof', 'transport']],
    good: [
      'Dachuntersichten, Dachrinnen und Kamine bis 18&nbsp;m Arbeitshöhe',
      'Fassaden hinter Vordächern, Anbauten und Balkonen: 10.51&nbsp;m seitliche Reichweite',
      'Baum- und Heckenpflege',
      'Baustellen und unbefestigtes Gelände: Allradantrieb, Allradlenkung, 45&nbsp;% Steigfähigkeit'
    ],
    know: r => [
      'Die Bühne ist 2.32&nbsp;m breit und 7’430&nbsp;kg schwer. Zufahrt und Untergrund müssen dafür ausgelegt sein.',
      'Im Korb (1.80 × 0.80&nbsp;m) arbeiten bis zu zwei Personen, die Tragfähigkeit beträgt 230&nbsp;kg.',
      'Im Arbeitsbetrieb darf die Bühne höchstens 5° geneigt stehen.',
      `Dieselantrieb. Für Arbeiten in der Halle eignet sich die <a href="${page(r, SLUG.goldlift)}">Hinowa Goldlift 14.70</a> mit Elektromotor.`,
      'Transport auf dem Tieflader. Auf Wunsch liefern wir die Bühne, der Transport wird nach Aufwand verrechnet.'
    ]
  },
  atj160: {
    card: 'Trägt am meisten: drei Personen samt Material.',
    sub: 'Gelenk-Teleskopbühne mit 408&nbsp;kg Korblast für bis zu drei Personen. 16.21&nbsp;m Arbeitshöhe, 8.52&nbsp;m seitliche Reichweite, Allradantrieb.',
    desc: 'Manitou 160 ATJ mieten in Sirnach TG: Gelenk-Teleskopbühne, 408 kg Korblast, 3 Personen, 16.21 m Arbeitshöhe. CHF 350.– pro Tag, ab 6 Tagen CHF 250.–.',
    lead: '160-wohnblock',
    rows: [],
    good: [
      'Arbeiten zu dritt: Der Korb misst 2.30 × 0.90&nbsp;m und trägt 408&nbsp;kg',
      'Montagen, bei denen Material mit nach oben muss',
      'Fassaden, Balkone und Dachränder bis 16&nbsp;m Arbeitshöhe',
      'Baustellen und unbefestigtes Gelände: Allradantrieb, 45&nbsp;% Steigfähigkeit'
    ],
    know: r => [
      'Die Bühne ist 2.45&nbsp;m breit und 7’500&nbsp;kg schwer. Zufahrt und Untergrund müssen dafür ausgelegt sein.',
      'Im Arbeitsbetrieb darf die Bühne höchstens 5° geneigt stehen.',
      `Dieselmotor nach Abgasstufe&nbsp;V. Für Arbeiten in der Halle eignet sich die <a href="${page(r, SLUG.goldlift)}">Hinowa Goldlift 14.70</a> mit Elektromotor.`,
      `Für Arbeiten über 16&nbsp;m Höhe oder weiter als 8.5&nbsp;m zur Seite nehmen Sie die <a href="${page(r, SLUG.atj180)}">Manitou 180 ATJ</a>.`,
      'Transport auf dem Tieflader. Auf Wunsch liefern wir die Bühne, der Transport wird nach Aufwand verrechnet.'
    ]
  },
  goldlift: {
    card: 'Passt durchs Gartentor und arbeitet auch in der Halle.',
    sub: 'Raupen-Arbeitsbühne mit 14&nbsp;m Arbeitshöhe. Eingefahren 78&nbsp;cm breit, 1’700&nbsp;kg leicht und mit Elektromotor für Arbeiten in der Halle.',
    desc: 'Hinowa Goldlift 14.70 mieten in Sirnach TG: Raupenbühne, 14 m Arbeitshöhe, Durchfahrt ab 85 cm, Elektromotor 230 V. CHF 250.– pro Tag, ab 6 Tagen CHF 200.–.',
    lead: 'einsatz-wohnhaus',
    rows: [['goldlift-halle', 'goldlift-fassade', 'goldlift-stuetzen'], ['einsatz-altbau', 'goldlift-transport', 'einsatz-hinterhof', 'einsatz-buero'], ['einsatz-festzelt', 'einsatz-halle', 'einsatz-holzbau']],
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
      `Für grössere Höhen oder mehr Korblast: <a href="${page(r, SLUG.atj180)}">Manitou 180 ATJ</a> und <a href="${page(r, SLUG.atj160)}">Manitou 160 ATJ</a>.`
    ]
  }
};

/* Entscheidungshilfe: [Situation, Erklärung, Maschinen, Begründung] */
const GUIDE = [
  ['Hoch hinaus: Dach, Kamin oder Fassade bis 18&nbsp;m', 'Auch weit zur Seite, über Vordach und Anbau hinweg.', ['atj180'], '18.19&nbsp;m Arbeitshöhe, 10.51&nbsp;m seitliche Reichweite'],
  ['Zu dritt im Korb oder mit schwerem Material', 'Zum Beispiel für Montagen an Fassade und Dachrand.', ['atj160'], '408&nbsp;kg Korblast, Korb 2.30 × 0.90&nbsp;m'],
  ['Enge Zufahrt: Gartentor, Hinterhof, Türe', 'Durchgänge ab 85&nbsp;cm Breite.', ['goldlift'], 'Eingefahren 78&nbsp;cm breit, fährt auf Raupen'],
  ['Arbeiten in der Halle', 'Ohne Abgase, am Stromanschluss.', ['goldlift'], 'Elektromotor 230&nbsp;V'],
  ['Rasen, Platten, empfindliche Böden', 'Wenig Gewicht, verteilt auf Raupen und Stützteller.', ['goldlift'], '1’700&nbsp;kg, Bodendruck der Raupe 0.50&nbsp;daN/cm²'],
  ['Baustelle, Kiesplatz oder Gefälle', 'Unbefestigter Untergrund und Steigungen.', ['atj180', 'atj160'], 'Allradantrieb, 45&nbsp;% Steigfähigkeit']
];

const HOME_GALLERY = [['einsatz-wohnhaus', 'einsatz-altbau', '180-holzlager', 'einsatz-hinterhof'], ['einsatz-festzelt', 'einsatz-buero', 'einsatz-halle', 'einsatz-holzbau']];

/* ---------- Bausteine ---------- */
function header(r, cur) {
  const sub = M.map(m =>
    `<a href="${page(r, SLUG[m.id])}"${cur === m.id ? ' aria-current="page"' : ''}><img src="${r}assets/img/${T.FLEET[m.id][0]}-160.webp" width="160" height="200" alt="" loading="lazy" decoding="async"><span><b>${full(m)}</b><small>${m.typeShort}, ${m2(m.workHeight)}&nbsp;m Arbeitshöhe</small></span></a>`).join('');
  const links = [['preise', 'Preise'], ['ablauf', 'Ablauf'], ['fragen', 'Fragen'], ['kontakt', 'Kontakt']];
  return `<header class="head" data-head>
    <div class="wrap head-in">
      <a class="brand" href="${home(r)}" aria-label="Keller Hebebühnen-Vermietung, zur Startseite">
        <img src="${r}assets/keller-logo.png" alt="Keller" width="560" height="175">
        <span>Hebebühnen-<br>Vermietung</span>
      </a>
      <nav class="nav" aria-label="Hauptnavigation">
        <ul class="nav-list">
          <li class="nav-sub${K.byId(cur) ? ' is-current' : ''}">
            <a href="${sec(r, 'hebebuehnen')}">Hebebühnen${icon('down')}</a>
            <div class="sub">${sub}</div>
          </li>
          ${links.map(l => `<li><a href="${sec(r, l[0])}">${l[1]}</a></li>`).join('\n          ')}
        </ul>
      </nav>
      <a class="head-phone" href="${C.phoneHref}" aria-label="Anrufen: ${C.phone}">${icon('phone')}<span>${C.phone}</span></a>
      <a class="btn btn--primary head-cta" href="${ask(r)}"${cur === 'anfrage' ? ' aria-current="page"' : ''}>Mietanfrage</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span class="sr">Menü</span>${icon('menu', 'ic-open')}${icon('close', 'ic-close')}</button>
    </div>
  </header>
  <div class="mmenu" id="menu" data-menu hidden>
    <nav aria-label="Navigation">
      <p>Hebebühnen</p>
      <ul>
        ${M.map(m => `<li><a href="${page(r, SLUG[m.id])}"${cur === m.id ? ' aria-current="page"' : ''}>${full(m)}<small>${m.heightClass}</small></a></li>`).join('\n        ')}
      </ul>
      <p>Informationen</p>
      <ul>
        ${links.map(l => `<li><a href="${sec(r, l[0])}">${l[1]}</a></li>`).join('\n        ')}
      </ul>
    </nav>
    <div class="mmenu-cta">
      <a class="btn btn--primary btn--l" href="${ask(r)}">Mietanfrage stellen</a>
      <a class="btn btn--secondary btn--l" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
    </div>
  </div>`;
}

function footer(r) {
  return `<footer class="foot">
    <div class="wrap foot-grid">
      <div class="foot-brand">
        <a class="foot-logo" href="${home(r)}" aria-label="Zur Startseite"><img src="${r}assets/keller-logo.png" alt="Keller" width="560" height="175" loading="lazy"></a>
        <p>Vermietung von Hebebühnen der ${C.company}. Abholung und Rückgabe bei der ${C.operator} in Sirnach.</p>
      </div>
      <nav aria-labelledby="foot-m">
        <h2 id="foot-m">Hebebühnen</h2>
        <ul>
          ${M.map(m => `<li><a href="${page(r, SLUG[m.id])}">${full(m)}</a></li>`).join('\n          ')}
        </ul>
      </nav>
      <nav aria-labelledby="foot-i">
        <h2 id="foot-i">Informationen</h2>
        <ul>
          <li><a href="${sec(r, 'preise')}">Preise und Konditionen</a></li>
          <li><a href="${sec(r, 'ablauf')}">Ablauf der Miete</a></li>
          <li><a href="${sec(r, 'fragen')}">Häufige Fragen</a></li>
          <li><a href="${ask(r)}">Mietanfrage</a></li>
        </ul>
      </nav>
      <div>
        <h2>Kontakt</h2>
        <address>${C.operator}<br>${C.street}<br>${C.city}</address>
        <ul>
          <li><a href="${C.phoneHref}">${C.phone}</a></li>
          <li><a href="mailto:${C.email}">${C.email}</a></li>
        </ul>
      </div>
    </div>
    <div class="wrap foot-base">
      <p>© <span data-year>2026</span> ${C.company}</p>
      <ul>
        <li><a href="${page(r, 'impressum')}">Impressum</a></li>
        <li><a href="${page(r, 'datenschutz')}">Datenschutz</a></li>
      </ul>
    </div>
  </footer>`;
}

function callbar(r, mid) {
  return `<div class="callbar" data-callbar hidden>
    <a class="btn btn--secondary" href="${C.phoneHref}">${icon('phone')}Anrufen</a>
    <a class="btn btn--primary" href="${ask(r, mid)}">Mietanfrage</a>
  </div>`;
}

function ctaBand(r, m) {
  return `<section class="band" aria-labelledby="band-title">
    <div class="wrap band-in">
      <div>
        <h2 id="band-title">${m ? full(m) + ' mieten' : 'Hebebühne mieten'}</h2>
        <p>Senden Sie uns Ihre Anfrage. Wir prüfen die Verfügbarkeit und melden uns mit einer Offerte.</p>
      </div>
      <div class="band-cta">
        <a class="btn btn--primary btn--l" href="${ask(r, m && m.id)}">${m ? 'Diese Bühne anfragen' : 'Mietanfrage stellen'}</a>
        <a class="btn btn--onnavy btn--l" href="${C.phoneHref}">${icon('phone')}${C.phone}</a>
      </div>
    </div>
  </section>`;
}

function layout(o) {
  const r = o.root;
  const css = (o.css || []).concat(['css/site.css']);
  const js = (o.js || []).concat(['js/site.js']);
  return `<!doctype html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(o.title)}</title>
  <meta name="description" content="${esc(o.desc)}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#FFFFFF">
  <meta name="format-detection" content="telephone=no">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_CH">
  <meta property="og:site_name" content="${C.company} – Hebebühnen-Vermietung">
  <meta property="og:title" content="${esc(o.title)}">
  <meta property="og:description" content="${esc(o.desc)}">
  <meta property="og:url" content="${SITE}${o.path}">
  <meta property="og:image" content="${SITE}assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png">
  <link rel="preload" href="${r}fonts/ibm-plex-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  ${o.preload || ''}
  ${css.map(f => `<link rel="stylesheet" href="${r}${f}">`).join('\n  ')}
  ${(o.ld || []).map(d => `<script type="application/ld+json">${JSON.stringify(d)}</script>`).join('\n  ')}
</head>
<body${o.cls ? ` class="${o.cls}"` : ''}>
  <a class="skip" href="#inhalt">Zum Inhalt springen</a>
  ${header(r, o.cur)}
  <main id="inhalt">
${o.body}
  </main>
  ${footer(r)}
  ${o.callbar === false ? '' : callbar(r, K.byId(o.cur) ? o.cur : null)}
  ${js.map(f => `<script src="${r}${f}" defer></script>`).join('\n  ')}
</body>
</html>
`;
}

const ADDRESS = { '@type': 'PostalAddress', streetAddress: C.street, postalCode: '8370', addressLocality: 'Sirnach', addressRegion: 'TG', addressCountry: 'CH' };

/* ---------- Startseite ---------- */
function pageHome() {
  const r = '';
  const cards = M.map(m => `<article class="mcard">
          <a class="mcard-photo" href="${page(r, SLUG[m.id])}" tabindex="-1" aria-hidden="true">
            ${img(r, T.FLEET[m.id][0], '', '(max-width: 640px) 100vw, (max-width: 1000px) 260px, 380px')}
          </a>
          <div class="mcard-body">
            <p class="mcard-type">${m.type}, ${m.heightClass}</p>
            <h3><a href="${page(r, SLUG[m.id])}">${full(m)}</a></h3>
            <p class="mcard-claim">${X[m.id].card}</p>
            <dl class="kv">
              <div><dt>Arbeitshöhe</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
              <div><dt>Seitliche Reichweite</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
              <div><dt>Korblast</dt><dd>${m.payload}&nbsp;kg, ${m.persons} Personen</dd></div>
              <div><dt>Breite</dt><dd>${m2(m.width)}&nbsp;m</dd></div>
              <div><dt>Antrieb</dt><dd>${m.drive}</dd></div>
            </dl>
            <div class="mcard-foot">
              <p class="price"><b>${chf(m.priceDay)}</b> pro Tag<small>ab ${C.longRentDays} Tagen ${chf(m.priceLong)} pro Tag</small></p>
              <div class="mcard-actions">
                <a class="btn btn--primary" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a>
                <a class="btn btn--secondary" href="${page(r, SLUG[m.id])}">Details<span class="sr"> ${full(m)}</span></a>
              </div>
            </div>
          </div>
        </article>`).join('\n        ');

  const guide = GUIDE.map(g => `<tr>
              <th scope="row">${g[0]}<small>${g[1]}</small></th>
              <td>${g[2].map(id => `<a href="${page(r, SLUG[id])}">${full(K.byId(id))}</a>`).join(' oder ')}<small>${g[3]}</small></td>
            </tr>`).join('\n            ');

  const prices = M.map(m => `<tr>
              <th scope="row"><a href="${page(r, SLUG[m.id])}">${full(m)}</a><small>${m.type}, ${m2(m.workHeight)}&nbsp;m</small></th>
              <td data-label="1 bis 5 Tage"><b>${chf(m.priceDay)}</b> <span>pro Tag</span></td>
              <td data-label="ab ${C.longRentDays} Tagen"><b>${chf(m.priceLong)}</b> <span>pro Tag</span></td>
              <td data-label="Beispiel 1 Woche"><b>${chf(m.priceLong * 7)}</b> <span>für 7 Tage</span></td>
              <td class="ptable-act"><a class="btn btn--secondary btn--s" href="${ask(r, m.id)}">Anfragen<span class="sr"> ${full(m)}</span></a></td>
            </tr>`).join('\n            ');

  const man = K.byId('atj180');
  const faq = T.FAQ.map(q => `<details>
            <summary>${q[0]}${icon('plus')}</summary>
            <p>${q[1]}</p>
          </details>`).join('\n          ');

  const body = `    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1>Hebebühnen mieten in Sirnach bei&nbsp;Wil</h1>
          <p class="lead">Drei Arbeitsbühnen mit 14 bis 18&nbsp;m Arbeitshöhe für Fassade, Dach, Halle und enge Zufahrten. Sie holen die Bühne in Sirnach ab, oder wir liefern sie auf Ihre Baustelle.</p>
          <ul class="ticks">
            <li>${icon('check')}Miete ab ${chf(200)} pro Tag</li>
            <li>${icon('check')}Anfrage unverbindlich, Offerte von uns</li>
            <li>${icon('check')}Versichert mit Selbstbehalt ${chf(C.deductible)}</li>
          </ul>
          <p class="hero-call">Lieber telefonisch? <a href="${C.phoneHref}">${C.phone}</a></p>
        </div>
        <figure class="hero-photo">
          ${img(r, '180-dach', 'Rote Manitou 180 ATJ, seitlich weit ausgefahren, mit dem Arbeitskorb an der Dachuntersicht eines Gebäudes', '(max-width: 900px) 100vw, 600px', true)}
          <figcaption>Unsere Manitou 180 ATJ bei Arbeiten an einer Dachuntersicht</figcaption>
        </figure>
      </div>
      <div class="wrap">
        <form class="quick" action="${page(r, 'anfrage')}" method="get" data-quick aria-label="Verfügbarkeit anfragen">
          <div class="quick-field quick-field--wide">
            <label for="q-m">Hebebühne</label>
            <select id="q-m" name="maschine">
              <option value="">Noch offen</option>
              ${M.map(m => `<option value="${m.id}">${full(m)} (${m.heightClass})</option>`).join('\n              ')}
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
          <button class="btn btn--primary btn--l" type="submit">Verfügbarkeit anfragen</button>
        </form>
      </div>
    </section>

    <section class="sec sec--first" id="hebebuehnen" aria-labelledby="t-buehnen">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-buehnen">Unsere drei Hebebühnen</h2>
          <p class="lead">Zwei geländegängige Gelenk-Teleskopbühnen von Manitou für grosse Höhen und schwere Lasten. Dazu eine schmale Raupenbühne von Hinowa für Hinterhof, Garten und Halle.</p>
        </header>
        <div class="mgrid">
        ${cards}
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="auswahl" aria-labelledby="t-auswahl">
      <div class="wrap">
        <div class="split">
          <header class="sec-head sec-head--side">
            <h2 id="t-auswahl">Welche Bühne passt zu Ihrer Arbeit?</h2>
            <p class="lead">Die häufigsten Situationen und die Bühne, die dafür gebaut ist.</p>
            <p class="side-note">Unsicher? Rufen Sie an, wir beraten Sie: <a href="${C.phoneHref}">${C.phone}</a></p>
          </header>
          <table class="guide">
            <thead><tr><th scope="col">Ihre Situation</th><th scope="col">Passende Bühne</th></tr></thead>
            <tbody>
            ${guide}
            </tbody>
          </table>
        </div>
        <details class="more">
          <summary>Alle technischen Daten im Vergleich${icon('down')}</summary>
          <div class="more-body">
            ${T.compareTable()}
            <p class="fine">Angaben der Hersteller. Der beste Wert jeder Zeile ist hervorgehoben.</p>
          </div>
        </details>
      </div>
    </section>

    <section class="sec" id="reichweite" aria-labelledby="t-reich">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-reich">Reicht die Bühne bis zu Ihrem Arbeitspunkt?</h2>
          <p class="lead">Stellen Sie Arbeitshöhe und seitlichen Abstand ein, oder ziehen Sie den Punkt im Diagramm. Die Flächen zeigen den Arbeitsbereich jeder Bühne nach dem Lastdiagramm des Herstellers.</p>
        </header>
        <div data-reach></div>
        <noscript><p class="fine">Das Diagramm braucht JavaScript. Die Reichweiten finden Sie auch in den technischen Daten jeder Bühne.</p></noscript>
      </div>
    </section>

    <section class="sec sec--paper" id="preise" aria-labelledby="t-preise">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-preise">Preise und Konditionen</h2>
          <p class="lead">Sie zahlen pro Miettag. Ab dem sechsten Tag gilt der tiefere Tagespreis für die ganze Mietdauer.</p>
        </header>
        <div class="tcard">
          <table class="ptable">
            <thead><tr><th scope="col">Hebebühne</th><th scope="col">1 bis 5 Tage</th><th scope="col">ab ${C.longRentDays} Tagen</th><th scope="col">Beispiel 1 Woche</th><th scope="col"><span class="sr">Anfragen</span></th></tr></thead>
            <tbody>
            ${prices}
            </tbody>
          </table>
        </div>
        <div class="conds">
          <div>
            <h3>Im Mietpreis inbegriffen</h3>
            <ul class="list list--check">
              <li>${icon('check')}Die Hebebühne für die vereinbarten Miettage</li>
              <li>${icon('check')}Versicherung der Maschine, Selbstbehalt ${chf(C.deductible)}</li>
            </ul>
          </div>
          <div>
            <h3>Zusätzlich verrechnet</h3>
            <ul class="list list--plus">
              <li>${icon('plus')}Treibstoff</li>
              <li>${icon('plus')}Transport nach Aufwand, wenn wir liefern</li>
              <li>${icon('plus')}8.1&nbsp;% Mehrwertsteuer</li>
            </ul>
          </div>
          <div>
            <h3>Sechs Tage kosten weniger als fünf</h3>
            <p>Ab sechs Tagen gilt der tiefere Preis für alle Tage. Sechs Tage mit einer Manitou-Bühne kosten ${chf(man.priceLong * 6)}, fünf Tage ${chf(man.priceDay * 5)}.</p>
          </div>
        </div>
        <p class="fine">Alle Preise in Schweizer Franken, exkl. MwSt. Die Angaben sind Richtpreise. Verbindlich ist die Offerte, die Sie nach Ihrer Anfrage erhalten.</p>
      </div>
    </section>

    <section class="sec" id="ablauf" aria-labelledby="t-ablauf">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-ablauf">So läuft die Miete ab</h2>
        </header>
        <ol class="steps">
          <li><h3>Anfrage senden</h3><p>Bühne und Mietzeitraum wählen. Den Richtpreis sehen Sie sofort.</p></li>
          <li><h3>Offerte erhalten</h3><p>Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Erst mit Ihrer Bestätigung ist die Bühne reserviert.</p></li>
          <li><h3>Abholen oder liefern lassen</h3><p>Abholung an der Wilerstrasse&nbsp;82 in Sirnach oder Lieferung auf Ihre Baustelle.</p></li>
          <li><h3>Zurückgeben</h3><p>Verrechnet werden die Miettage, der Treibstoff und ein allfälliger Transport.</p></li>
        </ol>
        <div class="haul">
          <figure>
            ${zoom(r, 'transport', cap('transport'), 'transport', '(max-width: 900px) 100vw, 600px')}
          </figure>
          <div>
            <h3>So kommt die Bühne auf Ihre Baustelle</h3>
            <p>Sie holen die Bühne in Sirnach ab, oder wir bringen sie zu Ihnen. Den Transport verrechnen wir nach Aufwand. Für die Planung zählt vor allem das Gewicht:</p>
            <dl class="kv">
              ${M.map(m => `<div><dt>${full(m)}</dt><dd>${m.id === 'goldlift' ? 'ca. ' : ''}${K.chf(m.weight).replace('.–', '')}&nbsp;kg</dd></div>`).join('\n              ')}
            </dl>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="einsatz" aria-labelledby="t-einsatz">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-einsatz">Unsere Bühnen im Einsatz</h2>
          <p class="lead">Aufnahmen unserer eigenen Maschinen an Fassaden, Dachrändern, in Hallen und Hinterhöfen. Zum Vergrössern antippen.</p>
        </header>
        ${jrows(r, HOME_GALLERY, 'einsatz', '(max-width: 760px) 60vw, 380px')}
      </div>
    </section>

    <section class="sec" id="fragen" aria-labelledby="t-fragen">
      <div class="wrap">
        <div class="split">
          <header class="sec-head sec-head--side">
            <h2 id="t-fragen">Häufige Fragen</h2>
            <p class="side-note">Ihre Frage ist nicht dabei? Rufen Sie an: <a href="${C.phoneHref}">${C.phone}</a></p>
          </header>
          <div class="faq">
          ${faq}
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--paper" id="kontakt" aria-labelledby="t-kontakt">
      <div class="wrap contact">
        <div>
          <h2 id="t-kontakt">Standort und Kontakt</h2>
          <p class="lead">Die Bühnen stehen auf dem Werkhof der ${C.operator} in Sirnach. Dort holen Sie Ihre Bühne ab und bringen sie zurück.</p>
          <ul class="clist">
            <li>${icon('pin')}<div><b>Abholung und Rückgabe</b><address>${C.operator}<br>${C.street}, ${C.city}</address><a href="${C.mapsUrl}" target="_blank" rel="noopener">Route planen (Google Maps)</a></div></li>
            <li>${icon('phone')}<div><b>Telefon</b><a class="clist-big" href="${C.phoneHref}">${C.phone}</a><span>Für Fragen zur passenden Bühne und zu freien Terminen</span></div></li>
            <li>${icon('mail')}<div><b>E-Mail</b><a href="mailto:${C.email}">${C.email}</a></div></li>
          </ul>
          <a class="btn btn--primary btn--l" href="${ask(r)}">Mietanfrage stellen</a>
        </div>
        <figure>
          ${zoom(r, '180-werkhof', cap('180-werkhof'), 'werkhof', '(max-width: 900px) 100vw, 440px')}
          <figcaption>Die Manitou 180 ATJ vor unserem Werkhof an der Wilerstrasse in Sirnach</figcaption>
        </figure>
      </div>
    </section>`;

  const ld = [{
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': SITE + '#firma',
    name: C.company + ' – Vermietung Hebebühnen',
    url: SITE,
    image: SITE + 'assets/og-image.jpg',
    telephone: '+41719662611',
    email: C.email,
    priceRange: 'CHF 200–350 pro Tag',
    address: ADDRESS,
    makesOffer: M.map(m => ({ '@type': 'Offer', name: 'Miete ' + full(m) + ' – ' + m.type + ', ' + m2(m.workHeight) + ' m Arbeitshöhe', url: SITE + SLUG[m.id] + '/', price: String(m.priceDay), priceCurrency: 'CHF', description: 'Pro Tag, ab ' + C.longRentDays + ' Tagen CHF ' + m.priceLong + ' pro Tag, exkl. MwSt.' }))
  }, {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: Array.from(T.FAQ).map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }))
  }];

  return layout({
    root: r, path: '', cur: 'home', cls: 'p-home',
    title: 'Hebebühnen mieten in Sirnach bei Wil | ' + C.company,
    desc: 'Hebebühne mieten in Sirnach TG: drei Arbeitsbühnen mit 14 bis 18 m Arbeitshöhe, ab CHF 200.– pro Tag. Abholung oder Lieferung. Unverbindlich anfragen.',
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, '180-dach', 800)}" imagesrcset="${PH['180-dach'][2].map(w => `${src(r, '180-dach', w)} ${w}w`).join(', ')}" imagesizes="(max-width: 900px) 100vw, 600px">`,
    css: ['css/kit.css', 'css/reach.css'], js: ['js/data.js', 'js/kit.js', 'js/reach.js'],
    ld: ld, body: body
  });
}

/* ---------- Arbeitsdiagramm einer Maschine (statisches SVG, gleicher Massstab auf allen Seiten) ---------- */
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

/* ---------- Maschinenseite ---------- */
function pageMachine(m) {
  const r = '../', x = X[m.id];
  const others = M.filter(o => o.id !== m.id);
  const est3 = K.estimate(m.id, 3);
  const gallery = `<div class="p-gallery">
          <div class="p-lead">${zoom(r, x.lead, cap(x.lead), 'fotos', '(max-width: 900px) 100vw, 700px', true)}</div>
          ${x.rows.length ? jrows(r, x.rows, 'fotos', '(max-width: 900px) 34vw, 240px') : ''}
          <p class="fine">${x.rows.length ? 'Alle Fotos zeigen unsere eigene Maschine. Zum Vergrössern antippen.' : 'Das Foto zeigt unsere eigene Maschine. Zum Vergrössern antippen.'}</p>
        </div>`;

  const body = `    <div class="wrap">
      <nav class="crumbs" aria-label="Sie sind hier">
        <ol>
          <li><a href="${home(r)}">Startseite</a></li>
          <li><a href="${sec(r, 'hebebuehnen')}">Hebebühnen</a></li>
          <li aria-current="page">${full(m)}</li>
        </ol>
      </nav>
      <header class="p-head">
        <h1>${full(m)} mieten</h1>
        <p class="lead">${x.sub}</p>
      </header>

      <div class="p-top">
        ${gallery}
        <aside class="buy" aria-label="Preis und Anfrage">
          <div class="buy-prices">
            <p><b>${chf(m.priceDay)}</b><span>pro Tag, 1 bis 5 Tage</span></p>
            <p><b>${chf(m.priceLong)}</b><span>pro Tag, ab ${C.longRentDays} Tagen</span></p>
          </div>
          <dl class="kv">
            <div><dt>Arbeitshöhe</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
            <div><dt>Seitliche Reichweite</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
            <div><dt>Korblast</dt><dd>${m.payload}&nbsp;kg, ${m.persons} Personen</dd></div>
            <div><dt>Breite</dt><dd>${m2(m.width)}&nbsp;m</dd></div>
            <div><dt>Gewicht</dt><dd>${m.id === 'goldlift' ? 'ca. ' : ''}${K.chf(m.weight).replace('.–', '')}&nbsp;kg</dd></div>
            <div><dt>Antrieb</dt><dd>${m.drive}</dd></div>
          </dl>
          <div class="calc" data-calc="${m.id}">
            <div class="calc-row">
              <span class="calc-label" id="calc-l">Mietdauer</span>
              <div class="stepper" role="group" aria-labelledby="calc-l">
                <button type="button" data-step="-1" aria-label="Einen Tag weniger">−</button>
                <output data-calc-days>3 Tage</output>
                <button type="button" data-step="1" aria-label="Einen Tag mehr">+</button>
              </div>
            </div>
            <div class="calc-row calc-row--out" aria-live="polite">
              <span class="calc-label">Richtpreis<small data-calc-sub>3 × ${chf(est3.rate)}</small></span>
              <strong data-calc-price>${chf(est3.net)}</strong>
            </div>
            <p class="calc-tip" data-calc-tip hidden></p>
          </div>
          <a class="btn btn--primary btn--l btn--block" href="${ask(r, m.id)}" data-calc-go>Diese Bühne anfragen</a>
          <p class="buy-note">Exkl. 8.1&nbsp;% MwSt., Treibstoff und Transport. Die Anfrage ist unverbindlich.</p>
          <p class="buy-call">Fragen? <a href="${C.phoneHref}">${C.phone}</a></p>
        </aside>
      </div>
    </div>

    <section class="sec sec--paper" id="eignung" aria-labelledby="t-eignung">
      <div class="wrap duo">
        <div>
          <h2 id="t-eignung">Dafür eignet sich die ${m.name}</h2>
          <ul class="list list--check">
            ${x.good.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('\n            ')}
          </ul>
        </div>
        <div>
          <h2>Das sollten Sie wissen</h2>
          <ul class="list list--info">
            ${x.know(r).map(t => `<li>${icon('info')}<span>${t}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </div>
    </section>

    <section class="sec" id="arbeitsbereich" aria-labelledby="t-bereich">
      <div class="wrap work">
        <div>
          <h2 id="t-bereich">Arbeitsbereich</h2>
          <p class="lead">Das Diagramm zeigt, wie hoch und wie weit zur Seite der Arbeitskorb reicht, gemessen ab der Drehmitte der Bühne.</p>
          <dl class="kv">
            <div><dt>Arbeitshöhe max.</dt><dd>${m2(m.workHeight)}&nbsp;m</dd></div>
            <div><dt>Plattformhöhe max.</dt><dd>${m2(m.platformHeight)}&nbsp;m</dd></div>
            <div><dt>Seitliche Reichweite max.</dt><dd>${m2(m.reach)}&nbsp;m</dd></div>
            ${m.id === 'goldlift' ? '<div><dt>Mit 2 Personen (200&nbsp;kg)</dt><dd>12.60&nbsp;m hoch, 5.70&nbsp;m seitlich</dd></div>\n            <div><dt>Drehbereich</dt><dd>ca. 360°</dd></div>' : '<div><dt>Drehung des Oberwagens</dt><dd>350°</dd></div>'}
          </dl>
          <p class="fine">Richtwerte nach dem Lastdiagramm des Herstellers. Arbeitshöhe = Plattformhöhe + 2&nbsp;m.</p>
          <a class="btn btn--secondary" href="${sec(r, 'reichweite')}">Arbeitspunkt im Vergleich prüfen</a>
        </div>
        <figure class="work-fig">
          ${diagram(m)}
          ${m.envelope2 ? '<figcaption><span class="dg-key"></span>1 Person (120&nbsp;kg) <span class="dg-key dg-key--2"></span>2 Personen (200&nbsp;kg)</figcaption>' : ''}
        </figure>
      </div>
    </section>

    <section class="sec sec--paper" id="daten" aria-labelledby="t-daten">
      <div class="wrap">
        <header class="sec-head sec-head--row">
          <div>
            <h2 id="t-daten">Technische Daten</h2>
            <p class="lead">Vollständiges Datenblatt der ${full(m)} nach Angaben des Herstellers.</p>
          </div>
          <button class="btn btn--secondary" type="button" data-print>${icon('print')}Datenblatt drucken</button>
        </header>
        <div class="spec-cols">
          ${T.specTables(m)}
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="t-andere">
      <div class="wrap">
        <header class="sec-head">
          <h2 id="t-andere">Unsere anderen Bühnen</h2>
        </header>
        <div class="others">
          ${others.map(o => `<a class="ocard" href="${page(r, SLUG[o.id])}">
            <img src="${r}assets/img/${T.FLEET[o.id][0]}-400.webp" width="400" height="500" alt="" loading="lazy" decoding="async">
            <span class="ocard-body">
              <small>${o.type}, ${o.heightClass}</small>
              <b>${full(o)}</b>
              <span>${X[o.id].card}</span>
              <span class="ocard-price">${chf(o.priceDay)} pro Tag, ab ${C.longRentDays} Tagen ${chf(o.priceLong)}</span>
            </span>
          </a>`).join('\n          ')}
        </div>
      </div>
    </section>

${ctaBand(r, m)}`;

  const ld = [{
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: full(m),
    category: m.type,
    brand: { '@type': 'Brand', name: m.brand },
    description: plain(x.sub),
    image: SITE + 'assets/img/' + x.lead + '-' + PH[x.lead][2][PH[x.lead][2].length - 1] + '.webp',
    offers: { '@type': 'Offer', url: SITE + SLUG[m.id] + '/', price: String(m.priceDay), priceCurrency: 'CHF', description: 'Mietpreis pro Tag, ab ' + C.longRentDays + ' Tagen CHF ' + m.priceLong + ' pro Tag, exkl. MwSt.', seller: { '@id': SITE + '#firma' } }
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Startseite', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Hebebühnen', item: SITE + '#hebebuehnen' },
      { '@type': 'ListItem', position: 3, name: full(m), item: SITE + SLUG[m.id] + '/' }
    ]
  }];

  return layout({
    root: r, path: SLUG[m.id] + '/', cur: m.id, cls: 'p-machine',
    title: full(m) + ' mieten in Sirnach | ' + C.company,
    desc: x.desc,
    preload: `<link rel="preload" as="image" type="image/webp" href="${src(r, x.lead, 800)}" imagesrcset="${PH[x.lead][2].map(w => `${src(r, x.lead, w)} ${w}w`).join(', ')}" imagesizes="(max-width: 900px) 100vw, 700px">`,
    css: ['css/kit.css'], js: ['js/data.js', 'js/kit.js'],
    ld: ld, body: body
  });
}

/* ---------- Mietanfrage ---------- */
function pageInquiry() {
  const r = '../';
  const picks = M.map(m => `<label class="pick">
                  <input type="radio" name="maschine" value="${m.id}">
                  <span class="pick-card">
                    <img src="${r}assets/img/${T.FLEET[m.id][0]}-160.webp" width="160" height="200" alt="">
                    <span class="pick-text"><b>${full(m)}</b><small>${m.typeShort}, ${m2(m.workHeight)}&nbsp;m</small><small>${chf(m.priceDay)} pro Tag</small></span>
                  </span>
                </label>`).join('\n                ');

  const body = `    <div class="wrap">
      <nav class="crumbs" aria-label="Sie sind hier">
        <ol>
          <li><a href="${home(r)}">Startseite</a></li>
          <li aria-current="page">Mietanfrage</li>
        </ol>
      </nav>
      <header class="p-head">
        <h1>Mietanfrage</h1>
        <p class="lead">Wählen Sie Bühne und Mietzeitraum. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte. Die Anfrage ist unverbindlich.</p>
      </header>
      <noscript><p class="notice">Das Anfrageformular braucht JavaScript. Sie erreichen uns auch telefonisch unter <a href="${C.phoneHref}">${C.phone}</a> oder per E-Mail an <a href="mailto:${C.email}">${C.email}</a>.</p></noscript>

      <div class="req" data-req>
        <form class="rform" data-form novalidate autocomplete="on">
          <fieldset class="box" data-field="maschine">
            <legend><span class="n">1</span>Hebebühne</legend>
            <div class="picks">
                ${picks}
            </div>
            <p class="hint">Nicht sicher, welche passt? <a href="${sec(r, 'auswahl')}">Zur Entscheidungshilfe</a></p>
          </fieldset>

          <fieldset class="box" data-field="zeitraum">
            <legend><span class="n">2</span>Mietzeitraum</legend>
            <p class="hint" data-cal-hint>Ersten und letzten Miettag anklicken. Für einen einzelnen Tag genügt ein Klick.</p>
            <div data-calendar></div>
          </fieldset>

          <fieldset class="box">
            <legend><span class="n">3</span>Übergabe</legend>
            <div class="toggles" role="radiogroup" aria-label="Abholung oder Lieferung">
              <label class="toggle"><input type="radio" name="transport" value="Abholung in Sirnach" checked><span><b>Ich hole die Bühne ab</b><small>${C.street}, Sirnach</small></span></label>
              <label class="toggle"><input type="radio" name="transport" value="Lieferung an Einsatzort (nach Aufwand)"><span><b>Bitte liefern</b><small>Transport nach Aufwand</small></span></label>
            </div>
            <div class="field" data-field="einsatzort">
              <label for="f-ort">Einsatzort (PLZ und Ort)</label>
              <input id="f-ort" name="einsatzort" type="text" autocomplete="address-level2" placeholder="z. B. 9500 Wil">
            </div>
          </fieldset>

          <fieldset class="box">
            <legend><span class="n">4</span>Ihre Angaben</legend>
            <div class="fields">
              <div class="field" data-field="name"><label for="f-name">Vor- und Nachname</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
              <div class="field"><label for="f-firma">Firma <em>optional</em></label><input id="f-firma" name="firma" type="text" autocomplete="organization"></div>
              <div class="field" data-field="email"><label for="f-email">E-Mail</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email"></div>
              <div class="field" data-field="telefon"><label for="f-tel">Telefon</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
              <div class="field field--wide"><label for="f-msg">Nachricht <em>optional</em></label><textarea id="f-msg" name="nachricht" rows="4" placeholder="Was ist geplant? Angaben zu Zufahrt und Untergrund helfen uns bei der Offerte."></textarea></div>
            </div>
            <div class="hp" aria-hidden="true"><label>Bitte leer lassen <input name="_honey" tabindex="-1" autocomplete="off"></label></div>
            <div class="field check" data-field="datenschutz">
              <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage per E-Mail übermittelt werden. Mehr dazu in der <a href="${page(r, 'datenschutz')}" target="_blank" rel="noopener">Datenschutzerklärung</a>.</span></label>
            </div>
          </fieldset>

          <div class="send">
            <button class="btn btn--primary btn--l" type="submit"><span>Anfrage senden</span><span class="spinner" aria-hidden="true"></span></button>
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

      <div class="thanks" data-success hidden tabindex="-1">
        <svg class="thanks-ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="m14 25 7 7 14-15"/></svg>
        <h2>Danke, Ihre Anfrage ist bei uns eingegangen.</h2>
        <p data-success-text>Wir melden uns so rasch wie möglich bei Ihnen.</p>
        <h3>So geht es weiter</h3>
        <ol class="next">
          <li>Wir prüfen, ob die Bühne im gewünschten Zeitraum frei ist.</li>
          <li>Sie erhalten von uns eine Offerte.</li>
          <li>Mit Ihrer Bestätigung ist die Bühne für Sie reserviert.</li>
        </ol>
        <div class="thanks-cta">
          <a class="btn btn--primary" href="${home(r)}">Zur Startseite</a>
          <button class="btn btn--secondary" type="button" data-success-reset>Weitere Anfrage stellen</button>
        </div>
      </div>
    </div>`;

  return layout({
    root: r, path: 'anfrage/', cur: 'anfrage', cls: 'p-inquiry', callbar: false,
    title: 'Mietanfrage Hebebühne | ' + C.company,
    desc: 'Hebebühne unverbindlich anfragen: Bühne und Mietzeitraum wählen, Richtpreis sofort sehen. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte.',
    css: ['css/kit.css'], js: ['js/data.js', 'js/booking.js'],
    body: body
  });
}

/* ---------- Impressum und Datenschutz ---------- */
function pageLegal(slug, title, desc, html) {
  const r = '../';
  return layout({
    root: r, path: slug + '/', cur: slug, cls: 'p-legal',
    title: title + ' | ' + C.company, desc: desc,
    body: `    <div class="wrap">
      <nav class="crumbs" aria-label="Sie sind hier">
        <ol>
          <li><a href="${home(r)}">Startseite</a></li>
          <li aria-current="page">${title}</li>
        </ol>
      </nav>
      <article class="prose">
        <h1>${title}</h1>
${html}
      </article>
    </div>`
  });
}

const IMPRESSUM = `        <h2>Anbieterin</h2>
        <p>${C.company}<br>Vermietung Hebebühnen<br>c/o ${C.operator}<br>${C.street}<br>${C.city}<br>Schweiz</p>
        <h2>Kontakt</h2>
        <p>Telefon: <a href="${C.phoneHref}">${C.phone}</a><br>E-Mail: <a href="mailto:${C.email}">${C.email}</a></p>
        <h2>Handelsregister</h2>
        <p>Rechtsform: Aktiengesellschaft, Sitz in Sirnach<br>Unternehmens-Identifikationsnummer (UID): CHE-145.302.573<br>Eingetragen im Handelsregister des Kantons Thurgau</p>
        <h2>Abholung und Rückgabe</h2>
        <p>${C.operator}, ${C.street}, ${C.city}</p>
        <h2>Preise und technische Daten</h2>
        <p>Alle Preise in Schweizer Franken, exkl. 8.1&nbsp;% Mehrwertsteuer. Die Preise auf dieser Website sind Richtpreise. Verbindlich ist die Offerte, die Sie nach Ihrer Anfrage von uns erhalten.</p>
        <p>Die technischen Daten stammen von den Herstellern Manitou und Hinowa und sind ohne Gewähr. Die Arbeitsbereiche in den Diagrammen sind aus den Lastdiagrammen der Hersteller abgelesen und gelten als Richtwerte.</p>
        <h2>Haftung</h2>
        <p>Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen aber keine Gewähr für Richtigkeit, Vollständigkeit und Aktualität. Für die Inhalte verlinkter Websites sind deren Betreiber verantwortlich.</p>
        <h2>Urheberrecht</h2>
        <p>Texte und Fotos dieser Website gehören der ${C.company} und der ${C.operator}. Alle Fotos zeigen unsere eigenen Maschinen. Eine Verwendung ist nur mit unserer Zustimmung erlaubt.</p>`;

const DATENSCHUTZ = `        <p class="lead">Wir bearbeiten Personendaten nur, soweit es für den Betrieb dieser Website und für die Bearbeitung Ihrer Mietanfrage nötig ist.</p>
        <h2>Verantwortliche Stelle</h2>
        <p>${C.company}, c/o ${C.operator}, ${C.street}, ${C.city}<br>E-Mail: <a href="mailto:${C.email}">${C.email}</a>, Telefon: <a href="${C.phoneHref}">${C.phone}</a></p>
        <h2>Besuch der Website</h2>
        <p>Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite und Angaben zum Browser. Die Website liegt bei GitHub Pages (GitHub Inc., USA).</p>
        <h2>Keine Cookies, kein Tracking</h2>
        <p>Diese Website setzt keine Cookies und verwendet keine Analyse- oder Werbedienste. Schriften und Bilder werden von dieser Website selbst geladen. Es bestehen keine Verbindungen zu Google Fonts oder ähnlichen Diensten.</p>
        <h2>Mietanfrage</h2>
        <p>Wenn Sie das Anfrageformular absenden, bearbeiten wir folgende Angaben: Name, Firma, E-Mail-Adresse, Telefonnummer, Einsatzort, gewählte Hebebühne, Mietzeitraum und Ihre Nachricht. Wir verwenden sie, um Ihre Anfrage zu beantworten und Ihnen eine Offerte zu senden.</p>
        <p>Das Formular wird über den Dienst FormSubmit (formsubmit.co) als E-Mail an uns übermittelt. Die E-Mails gehen an Postfächer bei unserem E-Mail-Anbieter und bei Google (Gmail). Dabei können Daten ins Ausland übermittelt werden, insbesondere in die USA. Sie erhalten eine automatische Eingangsbestätigung per E-Mail.</p>
        <h2>Aufbewahrung</h2>
        <p>Wir bewahren Anfragen so lange auf, wie es für die Bearbeitung und aus gesetzlichen Gründen nötig ist, zum Beispiel für die Buchführung.</p>
        <h2>Links auf andere Websites</h2>
        <p>Der Link «Route planen» öffnet Google Maps. Erst mit dem Klick gelten die Datenschutzbestimmungen von Google.</p>
        <h2>Ihre Rechte</h2>
        <p>Sie können jederzeit Auskunft über Ihre bei uns gespeicherten Daten verlangen, sie berichtigen oder löschen lassen. Schreiben Sie an <a href="mailto:${C.email}">${C.email}</a>.</p>
        <p class="fine">Stand: November 2026</p>`;

/* ---------- Schreiben ---------- */
function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
  console.log(' ', rel.padEnd(44), (html.length / 1024).toFixed(1) + ' kB');
}

console.log('Version 13 wird erzeugt:');
write('index.html', pageHome());
M.forEach(m => write(SLUG[m.id] + '/index.html', pageMachine(m)));
write('anfrage/index.html', pageInquiry());
write('impressum/index.html', pageLegal('impressum', 'Impressum', 'Impressum der Keller Immo AG, Vermietung Hebebühnen, Sirnach TG.', IMPRESSUM));
write('datenschutz/index.html', pageLegal('datenschutz', 'Datenschutzerklärung', 'Datenschutzerklärung der Hebebühnen-Vermietung der Keller Immo AG, Sirnach TG.', DATENSCHUTZ));
