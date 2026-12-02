#!/usr/bin/env node
/* =========================================================================
   Version 14 – «Weniger»: eine Seite, drei Bühnen, eine Anfrage.
   Erzeugt version-14/index.html aus shared/data.js und shared/kit.js.
   Aufruf:  node tools/build-v14.js
   Von Hand gepflegt: version-14/css/site.css und version-14/js/site.js.
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '..');
const OUT = path.join(REPO, 'version-14');
const SITE = 'https://marco-p-keller.github.io/keller-hebebuehnen/version-14/';

const win = {};
const ctx = vm.createContext({ window: win });
['data.js', 'kit.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(REPO, 'shared', f), 'utf8'), ctx, { filename: f }));
const K = win.KELLER, T = win.KKit, C = K.CONFIG, M = K.MACHINES;

[['data.js', 'js'], ['kit.js', 'js'], ['booking.js', 'js'], ['kit.css', 'css']].forEach(([f, dir]) => {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'shared', f), path.join(OUT, dir, f));
});

const esc = s => String(s).replace(/&(?!(nbsp|amp);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chf = n => 'CHF ' + K.chf(n);
const m2 = n => n.toFixed(2);
const full = m => m.brand + ' ' + m.name;
const kg = m => (m.id === 'goldlift' ? 'ca. ' : '') + K.chf(m.weight).replace('.–', '') + '&nbsp;kg';

const PH = {};
Object.keys(T.PH).forEach(n => { if (n !== 'hero-gruppe') PH[n] = [T.PH[n][0], T.PH[n][1], [400].concat(Array.from(T.PH[n][2]))]; });
const CAP = {}, MACH = {};
Object.keys(T.PHOTOS).forEach(id => T.PHOTOS[id].forEach(p => { CAP[p[0]] = p[1]; MACH[p[0]] = full(K.byId(id)); }));
T.WORK.forEach(w => { if (!CAP[w[0]]) CAP[w[0]] = w[1]; if (!MACH[w[0]]) MACH[w[0]] = 'Hinowa Goldlift 14.70'; });
const cap = n => MACH[n] + ': ' + CAP[n];
const src = (n, w) => `assets/img/${n}-${w}.webp`;
function img(n, alt, sizes, eager) {
  const d = PH[n];
  return `<img src="${src(n, d[2][1])}" srcset="${d[2].map(w => `${src(n, w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
function zoom(n, group, sizes) {
  const d = PH[n];
  return `<button class="zoom" type="button" data-lb="${group}" data-src="${src(n, d[2][d[2].length - 1])}" data-cap="${esc(cap(n))}" aria-label="${esc(cap(n))} – Foto vergrössern">${img(n, cap(n), sizes)}</button>`;
}

/* Die drei Kapitel: wenig Worte, eine Stärke, vier Zahlen */
const X = {
  atj180: {
    nav: '180 ATJ', title: 'Die Höchste.',
    sub: 'Bis unter den First. Und über zehn Meter zur Seite.',
    photo: '180-dach', thumbs: ['180-holzlager', 'transport'],
    facts: [['18.19', 'm', 'Arbeitshöhe'], ['10.51', 'm', 'zur Seite'], ['230', 'kg', 'im Korb, 2 Personen'], ['4×4', '', 'Allrad, Diesel']]
  },
  atj160: {
    nav: '160 ATJ', title: 'Die Stärkste.',
    sub: 'Drei Personen. Und alles, was mit hinauf muss.',
    photo: '160-wohnblock', thumbs: [],
    facts: [['408', 'kg', 'im Korb, 3 Personen'], ['16.21', 'm', 'Arbeitshöhe'], ['8.52', 'm', 'zur Seite'], ['4×4', '', 'Allrad, Diesel']]
  },
  goldlift: {
    nav: 'Goldlift', title: 'Die Schmale.',
    sub: 'Durchs Gartentor. Über den Rasen. In die Halle.',
    photo: 'goldlift-halle', thumbs: ['goldlift-fassade', 'goldlift-stuetzen', 'goldlift-transport', 'einsatz-wohnhaus', 'einsatz-hinterhof', 'einsatz-festzelt'],
    facts: [['78', 'cm', 'breit, eingefahren'], ['14.00', 'm', 'Arbeitshöhe'], ['1’700', 'kg', 'leicht, auf Raupen'], ['230', 'V', 'Elektromotor für innen']]
  }
};

const tiles = M.map((m, i) => {
  const x = X[m.id];
  return `    <section class="tile${i % 2 ? '' : ' tile--grey'}" id="${m.id}" aria-labelledby="t-${m.id}">
      <div class="wrap">
        <p class="name">${full(m)}</p>
        <h2 id="t-${m.id}">${x.title}</h2>
        <p class="sub">${x.sub}</p>
        <p class="actions"><button class="pill" type="button" data-request="${m.id}">Anfragen<span class="sr"> ${full(m)}</span></button><span class="from">${chf(m.priceDay)} pro Tag</span></p>
        <figure class="shot">${zoom(x.photo, m.id, '(max-width: 1040px) 100vw, 980px')}</figure>
        ${x.thumbs.length ? `<div class="thumbs">${x.thumbs.map(n => zoom(n, m.id, '160px')).join('')}</div>` : ''}
        <dl class="facts">
          ${x.facts.map(f => `<div><dd>${f[0]}${f[1] ? `<span>${f[1]}</span>` : ''}</dd><dt>${f[2]}</dt></div>`).join('\n          ')}
        </dl>
        <details class="specs">
          <summary>Technische Daten</summary>
          <div class="spec-cols">${T.specTables(m)}</div>
        </details>
      </div>
    </section>`;
}).join('\n\n');

const CMP = [
  ['Arbeitshöhe', m => m2(m.workHeight) + '&nbsp;m'],
  ['Zur Seite', m => m2(m.reach) + '&nbsp;m'],
  ['Im Korb', m => m.payload + '&nbsp;kg'],
  ['Personen', m => String(m.persons)],
  ['Breite', m => m2(m.width) + '&nbsp;m'],
  ['Gewicht', kg],
  ['Antrieb', m => m.drive]
];
const compare = M.map(m => `<div class="col">
            <img src="assets/img/${T.FLEET[m.id][0]}-400.webp" srcset="assets/img/${T.FLEET[m.id][0]}-400.webp 400w, assets/img/${T.FLEET[m.id][0]}-600.webp 600w" sizes="(max-width: 760px) 30vw, 280px" width="1200" height="1500" alt="${esc(T.FLEET[m.id][1])}" loading="lazy" decoding="async">
            <h3>${X[m.id].nav}</h3>
            <p class="col-title">${X[m.id].title}</p>
            <dl>
              ${CMP.map(r => `<div><dd>${r[1](m)}</dd><dt>${r[0]}</dt></div>`).join('\n              ')}
            </dl>
            <button class="pill pill--s" type="button" data-request="${m.id}">Anfragen<span class="sr"> ${full(m)}</span></button>
          </div>`).join('\n          ');

const prices = M.map(m => `<div class="price">
            <h3>${X[m.id].nav}</h3>
            <p class="price-big">${K.chf(m.priceDay).replace('.–', '')}</p>
            <p class="price-unit">Franken pro Tag</p>
            <p class="price-long">Ab ${C.longRentDays} Tagen ${chf(m.priceLong)} pro Tag.</p>
          </div>`).join('\n          ');

const picks = M.map(m => `<label><input type="radio" name="maschine" value="${m.id}"><span>${X[m.id].nav}</span></label>`).join('');

const ld = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness',
  name: C.company + ' – Vermietung Hebebühnen', url: SITE, telephone: '+41719662611', email: C.email,
  address: { '@type': 'PostalAddress', streetAddress: C.street, postalCode: '8370', addressLocality: 'Sirnach', addressRegion: 'TG', addressCountry: 'CH' },
  makesOffer: M.map(m => ({ '@type': 'Offer', name: 'Miete ' + full(m) + ' – ' + m.type + ', ' + m2(m.workHeight) + ' m Arbeitshöhe', price: String(m.priceDay), priceCurrency: 'CHF', description: 'Pro Tag, ab ' + C.longRentDays + ' Tagen CHF ' + m.priceLong + ' pro Tag, exkl. MwSt.' }))
};

const html = `<!doctype html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Hebebühnen mieten in Sirnach | ${C.company}</title>
  <meta name="description" content="Drei Hebebühnen zum Mieten, bis 18 m Arbeitshöhe, ab CHF 200.– pro Tag. Abholung in Sirnach TG oder Lieferung. Unverbindlich anfragen.">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#FFFFFF">
  <meta name="format-detection" content="telephone=no">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Hebebühnen mieten in Sirnach | ${C.company}">
  <meta property="og:description" content="Drei Hebebühnen zum Mieten, bis 18 m Arbeitshöhe, ab CHF 200.– pro Tag.">
  <meta property="og:image" content="${SITE}assets/og-image.jpg">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
  <link rel="preload" as="image" type="image/webp" href="${src('180-werkhof', 800)}" imagesrcset="${PH['180-werkhof'][2].map(w => `${src('180-werkhof', w)} ${w}w`).join(', ')}" imagesizes="(max-width: 600px) 86vw, 520px">
  <link rel="stylesheet" href="css/kit.css">
  <link rel="stylesheet" href="css/site.css">
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
  <a class="skip" href="#inhalt">Zum Inhalt springen</a>

  <header class="nav" data-nav>
    <div class="nav-in">
      <a class="nav-logo" href="#top" aria-label="Keller Hebebühnen-Vermietung, zum Seitenanfang"><img src="assets/keller-logo.png" alt="Keller" width="560" height="175"></a>
      <nav aria-label="Hauptnavigation">
        ${M.map(m => `<a href="#${m.id}">${X[m.id].nav}</a>`).join('')}<a href="#vergleich">Vergleich</a><a href="#preise">Preise</a><a href="#kontakt">Kontakt</a>
      </nav>
      <a class="pill pill--s" href="#anfrage">Anfragen</a>
    </div>
  </header>

  <main id="inhalt">
    <section class="hero" id="top">
      <div class="wrap">
        <h1>Hoch hinaus.</h1>
        <p class="sub">Drei Hebebühnen zum Mieten. Bis 18&nbsp;Meter. Ab Sirnach.</p>
        <p class="actions"><a class="pill" href="#anfrage">Anfragen</a><a class="more" href="#${M[0].id}">Die Bühnen ansehen</a></p>
        <figure class="hero-shot">
          ${img('180-werkhof', 'Rote Manitou 180 ATJ, hoch ausgefahren vor dem Werkhof in Sirnach. Am Arbeitskorb hängen ein Banner «Miete mich!» und eine Schweizer Fahne.', '(max-width: 600px) 86vw, 520px', true)}
        </figure>
      </div>
    </section>

${tiles}

    <section class="tile tile--grey" id="vergleich" aria-labelledby="t-vergleich">
      <div class="wrap">
        <h2 id="t-vergleich">Welche passt?</h2>
        <p class="sub">Drei Bühnen. Jede kann eine Sache am besten.</p>
        <div class="cols">
          ${compare}
        </div>
      </div>
    </section>

    <section class="tile tile--black" id="preise" aria-labelledby="t-preise">
      <div class="wrap">
        <h2 id="t-preise">Ein Preis pro Tag.</h2>
        <p class="sub">Ab sechs Tagen wird jeder Tag günstiger.</p>
        <div class="prices">
          ${prices}
        </div>
        <p class="small">Preise exkl. 8.1&nbsp;% MwSt. und Treibstoff. Die Bühnen sind versichert, der Selbstbehalt beträgt ${chf(C.deductible)}. Transport nach Aufwand.</p>
      </div>
    </section>

    <section class="tile" id="ablauf" aria-labelledby="t-ablauf">
      <div class="wrap">
        <h2 id="t-ablauf">Anfragen. Abholen. Arbeiten.</h2>
        <ol class="steps">
          <li><h3>Anfragen</h3><p>Bühne und Tage wählen. Wir prüfen den Termin und senden die Offerte.</p></li>
          <li><h3>Abholen</h3><p>An der ${C.street} in Sirnach. Oder wir liefern auf die Baustelle.</p></li>
          <li><h3>Arbeiten</h3><p>Danach zurückbringen. Abgerechnet werden die Miettage und der Treibstoff.</p></li>
        </ol>
      </div>
    </section>

    <section class="tile tile--grey" id="anfrage" aria-labelledby="t-anfrage">
      <div class="wrap wrap--form">
        <h2 id="t-anfrage">Anfragen.</h2>
        <p class="sub">Unverbindlich. Die Offerte kommt von uns.</p>
        <noscript><p class="note">Das Formular braucht JavaScript. Rufen Sie an: <a href="${C.phoneHref}">${C.phone}</a></p></noscript>

        <form class="form" data-form novalidate autocomplete="on">
          <fieldset data-field="maschine">
            <legend>Welche Bühne?</legend>
            <div class="seg seg--3">${picks}</div>
          </fieldset>

          <fieldset data-field="zeitraum">
            <legend>Wann?</legend>
            <div class="card"><div data-calendar></div></div>
          </fieldset>

          <div class="total" data-est-state="empty" aria-live="polite">
            <p class="total-label">Richtpreis</p>
            <p class="total-big" data-est="net">Noch offen</p>
            <p class="total-sub"><span data-est="days">–</span>, <span data-est="rate">–</span>. Exkl. MwSt., Treibstoff und Transport.</p>
          </div>

          <fieldset>
            <legend>Wie kommt die Bühne zu Ihnen?</legend>
            <div class="seg seg--2"><label><input type="radio" name="transport" value="Abholung in Sirnach" checked><span>Ich hole sie ab</span></label><label><input type="radio" name="transport" value="Lieferung an Einsatzort (nach Aufwand)"><span>Bitte liefern</span></label></div>
          </fieldset>

          <fieldset>
            <legend>Wer fragt an?</legend>
            <div class="fields">
              <div class="field" data-field="name"><label for="f-name">Vor- und Nachname</label><input id="f-name" name="name" type="text" autocomplete="name"></div>
              <div class="field"><label for="f-firma">Firma <em>optional</em></label><input id="f-firma" name="firma" type="text" autocomplete="organization"></div>
              <div class="field" data-field="email"><label for="f-email">E-Mail</label><input id="f-email" name="email" type="email" autocomplete="email" inputmode="email"></div>
              <div class="field" data-field="telefon"><label for="f-tel">Telefon</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
              <div class="field field--wide" data-field="einsatzort"><label for="f-ort">Einsatzort (PLZ und Ort)</label><input id="f-ort" name="einsatzort" type="text" autocomplete="address-level2"></div>
              <div class="field field--wide"><label for="f-msg">Nachricht <em>optional</em></label><textarea id="f-msg" name="nachricht" rows="3"></textarea></div>
            </div>
            <div class="hp" aria-hidden="true"><label>Bitte leer lassen <input name="_honey" tabindex="-1" autocomplete="off"></label></div>
            <div class="field check" data-field="datenschutz">
              <label class="checkbox"><input type="checkbox" name="datenschutz" value="ja"><span>Meine Angaben dürfen zur Bearbeitung der Anfrage per E-Mail übermittelt werden (siehe <a href="#datenschutz">Datenschutz</a>).</span></label>
            </div>
          </fieldset>

          <button class="pill pill--l" type="submit"><span>Anfrage senden</span><span class="spinner" aria-hidden="true"></span></button>
          <div class="bk-status" data-status role="status" aria-live="polite"></div>
        </form>

        <div class="thanks" data-success hidden tabindex="-1">
          <h3>Danke.</h3>
          <p data-success-text>Wir melden uns so rasch wie möglich.</p>
          <button class="more" type="button" data-success-reset>Weitere Anfrage stellen</button>
        </div>
      </div>
    </section>

    <section class="tile call" id="kontakt" aria-labelledby="t-kontakt">
      <div class="wrap">
        <h2 id="t-kontakt">Oder einfach anrufen.</h2>
        <p class="call-num"><a href="${C.phoneHref}">${C.phone}</a></p>
        <p class="sub">${C.operator}, ${C.street}, ${C.city}</p>
        <p class="actions"><a class="more" href="${C.mapsUrl}" target="_blank" rel="noopener">Route planen</a><a class="more" href="mailto:${C.email}">${C.email}</a></p>
      </div>
    </section>
  </main>

  <footer class="foot">
    <div class="wrap">
      <p>Alle Preise in Schweizer Franken, exkl. 8.1&nbsp;% MwSt. Die Preise auf dieser Seite sind Richtpreise, verbindlich ist unsere Offerte. Technische Daten nach Angaben der Hersteller, ohne Gewähr. Alle Fotos zeigen unsere eigenen Maschinen.</p>
      <p id="impressum"><b>Impressum.</b> ${C.company}, Vermietung Hebebühnen, c/o ${C.operator}, ${C.street}, ${C.city}, Schweiz. Aktiengesellschaft mit Sitz in Sirnach, UID CHE-145.302.573, Handelsregister des Kantons Thurgau. Telefon ${C.phone}, ${C.email}.</p>
      <p id="datenschutz"><b>Datenschutz.</b> Diese Seite setzt keine Cookies, lädt keine Schriften von Dritten und verwendet keine Analysedienste. Die Angaben aus dem Anfrageformular übermitteln wir per E-Mail an uns (Dienst FormSubmit, Postfächer bei unserem E-Mail-Anbieter und bei Google; Daten können dabei ins Ausland gelangen) und verwenden sie nur für Ihre Anfrage. Sie erhalten eine Eingangsbestätigung. Die Seite liegt bei GitHub Pages. Auskunft und Löschung: ${C.email}.</p>
      <div class="foot-base">
        <span>© <span data-year>2026</span> ${C.company}</span>
        <span>${C.street}, ${C.city}</span>
      </div>
    </div>
  </footer>

  <script src="js/data.js" defer></script>
  <script src="js/kit.js" defer></script>
  <script src="js/booking.js" defer></script>
  <script src="js/site.js" defer></script>
</body>
</html>
`;

fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log('version-14/index.html', (html.length / 1024).toFixed(1) + ' kB');
