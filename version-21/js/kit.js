/* =========================================================================
   KKit – gemeinsame Bausteine der Versionen 10 bis 12:
   Fotos (Masse, srcset), Fotoansicht, Eignungsprüfung, Vergleichstabelle,
   Datenblätter, häufige Fragen. Benötigt data.js (window.KELLER).
   ========================================================================= */
(function () {
  'use strict';

  var K = window.KELLER;
  var IMG = 'assets/img/';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Name: [Breite, Höhe, verfügbare Breiten als WebP] – alle Fotos: Keller Holzbau AG */
  var PH = {
    'hero-gruppe': [2400, 3200, [800, 1400]],
    '180-werkhof': [2400, 3200, [800, 1400]], '180-dach': [2400, 1800, [800, 1600]], '180-holzlager': [2400, 1800, [800, 1600]], 'transport': [2400, 1800, [800, 1600]],
    '160-wohnblock': [2400, 1800, [800, 1600]],
    'goldlift-fassade': [2400, 3200, [800, 1400]], 'goldlift-halle': [2400, 1800, [800, 1600]], 'goldlift-stuetzen': [2400, 1800, [800, 1600]], 'goldlift-transport': [2400, 1800, [800, 1600]],
    'einsatz-altbau': [2400, 3200, [800, 1400]], 'einsatz-wohnhaus': [2400, 1800, [800, 1600]], 'einsatz-holzbau': [2400, 1800, [800, 1600]],
    'einsatz-hinterhof': [2400, 3200, [800, 1400]], 'einsatz-buero': [2400, 3200, [800, 1400]], 'einsatz-festzelt': [2400, 1800, [800, 1600]], 'einsatz-halle': [2400, 3200, [800, 1400]],
    'fleet-180': [1200, 1500, [600, 1000]], 'fleet-160': [1200, 1500, [600, 1000]], 'fleet-goldlift': [1200, 1500, [600, 1000]]
  };

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function srcset(n) { return PH[n][2].map(function (w) { return IMG + n + '-' + w + '.webp ' + w + 'w'; }).join(', '); }
  function large(n) { var z = PH[n][2]; return IMG + n + '-' + z[z.length - 1] + '.webp'; }
  function ratio(n) { return PH[n][0] / PH[n][1]; }
  function img(n, alt, sizes, eager) {
    var d = PH[n];
    return '<img src="' + IMG + n + '-' + d[2][0] + '.webp" srcset="' + srcset(n) + '" sizes="' + (sizes || '100vw') + '" width="' + d[0] + '" height="' + d[1] + '" alt="' + esc(alt || '') + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
  }
  /* Foto als Knopf, der die Fotoansicht öffnet */
  function zoom(n, cap, group, sizes, cls) {
    return '<button class="zoom' + (cls ? ' ' + cls : '') + '" type="button" data-lb="' + group + '" data-src="' + large(n) + '" data-cap="' + esc(cap) + '" aria-label="' + esc(cap) + ' – Foto vergrössern">' + img(n, cap, sizes) + '</button>';
  }

  /* Fotos je Maschine: [Name, Bildunterschrift] */
  var PHOTOS = {
    atj180: [['180-dach', 'Arbeiten an der Dachuntersicht, seitlich weit ausgefahren'], ['180-holzlager', 'Über das Holzlager hinweg bis zur Terrasse'], ['180-werkhof', '«Miete mich!» – voll ausgefahren vor unserem Werkhof in Sirnach'], ['transport', 'Verladen auf dem Tieflader']],
    atj160: [['160-wohnblock', 'Über die Balkone hinweg bis an die Dachkante']],
    goldlift: [['goldlift-fassade', 'Bis unters Dach eines Mehrfamilienhauses'], ['goldlift-halle', 'In der Halle – auf Raupen über den Industrieboden'], ['goldlift-stuetzen', 'Abgestützt auf vier Tellern, die Raupen heben vom Boden ab'], ['goldlift-transport', 'Eingefahren nur 78 cm breit']]
  };
  var FLEET = {
    atj180: ['fleet-180', 'Unsere Manitou 180 ATJ an der Dachuntersicht eines Gebäudes'],
    atj160: ['fleet-160', 'Unsere Manitou 160 ATJ vor einem Mehrfamilienhaus, der Korb über den Balkonen'],
    goldlift: ['fleet-goldlift', 'Unsere Hinowa Goldlift 14.70 an der Fassade eines Mehrfamilienhauses']
  };
  /* Im Einsatz: [Name, Titel, Maschine] */
  var WORK = [
    ['einsatz-wohnhaus', 'Dachrand und Fenster am Wohnhaus', 'Goldlift 14.70'], ['einsatz-altbau', 'Fassade am Altbau', 'Goldlift 14.70'],
    ['180-dach', 'Dachuntersicht, seitlich ausgefahren', '180 ATJ'], ['einsatz-hinterhof', 'Enger Hinterhof', 'Goldlift 14.70'],
    ['einsatz-holzbau', 'Auf dem Holzbau-Rohbau', 'Goldlift 14.70'], ['160-wohnblock', 'Über die Balkone bis zur Dachkante', '160 ATJ'],
    ['einsatz-buero', 'Bürogebäude, Fensterfront', 'Goldlift 14.70'], ['einsatz-festzelt', 'Montage unter dem Festzeltdach', 'Goldlift 14.70'],
    ['einsatz-halle', 'Innenausbau in der Halle', 'Goldlift 14.70'], ['180-holzlager', 'Über das Holzlager bis zur Terrasse', '180 ATJ']
  ];
  var JOBS = ['Fassaden streichen und reinigen', 'Dachrinnen, Dachuntersichten und Kamine', 'Fenster und Glasfassaden', 'Baum- und Heckenpflege', 'Montage von Storen, Leuchten und Schildern', 'Innenausbau in Hallen'];

  var FAQ = [
    ['Wie wird der Preis berechnet?', 'Pro Miettag. Die Manitou-Bühnen kosten CHF 350.–, die Goldlift CHF 250.–. Ab sechs Tagen gilt für alle Tage der günstigere Preis: CHF 250.– bzw. CHF 200.–. Alle Preise exkl. 8.1 % MwSt.'],
    ['Was ist nicht inbegriffen?', 'Treibstoff und Transport. Der Transport wird nach Aufwand verrechnet. Die Maschinen sind versichert, der Selbstbehalt beträgt CHF 1’000.–.'],
    ['Ist die Anfrage verbindlich?', 'Nein. Mit der Anfrage reservieren Sie noch nichts. Wir prüfen die Verfügbarkeit und senden Ihnen eine Offerte – erst wenn Sie diese bestätigen, ist die Bühne für Sie reserviert.'],
    ['Kommt eine Bühne durch ein Gartentor?', 'Die Hinowa Goldlift 14.70 ist eingefahren nur 78 cm breit und passt durch Durchgänge ab 85 cm. Mit 0.50 daN/cm² Bodendruck schont sie Rasen und Platten.'],
    ['Kann ich in einer Halle arbeiten?', 'Ja, mit der Goldlift. Sie hat neben dem Benzinmotor einen 230-V-Elektromotor und arbeitet damit abgasfrei. Die beiden Manitou-Bühnen fahren mit Diesel.'],
    ['Wie viel Material darf in den Korb?', 'Am meisten trägt die Manitou 160 ATJ: 408 kg in einem Korb von 2.30 × 0.90 m, genug für drei Personen. Die 180 ATJ trägt 230 kg, die Goldlift 200 kg.'],
    ['Wo hole ich die Bühne ab?', 'An der Wilerstrasse 82 in Sirnach, bei der Keller Holzbau AG. Auf Wunsch liefern wir die Bühne auf Ihre Baustelle. Für den Transport: 180 ATJ rund 7’430 kg, 160 ATJ rund 7’500 kg, Goldlift rund 1’700 kg.']
  ];

  /* ---------- Eignung: erreicht die Bühne den Arbeitspunkt? ---------- */
  /* grösste seitliche Reichweite auf Arbeitshöhe y gemäss Lastdiagramm */
  function reachAt(poly, y) {
    var best = -1;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[j], b = poly[i];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) {
        var x = a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
        if (x > best) best = x;
      } else if (a[1] === y && b[1] === y) best = Math.max(best, a[0], b[0]);
    }
    return best;
  }
  /* need: { h: Arbeitshöhe m, d: seitlicher Abstand m (optional), access: 'wide'|'narrow', persons: 1..3 } */
  function fit(id, need) {
    var m = K.byId(id);
    var two = id === 'goldlift' && need.persons >= 2;
    var top = two ? 12.6 : m.workHeight;
    if (need.access === 'narrow' && id !== 'goldlift') return { ok: false, top: top, why: 'Zu breit für enge Zufahrten (' + m.width.toFixed(2) + ' m)' };
    if (need.persons > m.persons) return { ok: false, top: top, why: 'Höchstens ' + m.persons + ' Personen im Korb' };
    if (need.h > top) return { ok: false, top: top, why: two ? 'Mit 2 Personen nur bis 12.60 m' : 'Reicht nur bis ' + top.toFixed(2) + ' m' };
    var r = reachAt(two ? m.envelope2 : m.envelope, need.h);
    if (need.d > 0 && r < need.d) return { ok: false, top: top, reach: r, why: 'Auf ' + need.h.toFixed(1) + ' m Höhe nur ' + Math.max(0, r).toFixed(1) + ' m seitlich' };
    return { ok: true, top: top, reach: r, why: 'Reicht bis ' + top.toFixed(2) + ' m' };
  }
  /* günstigste passende Bühne; bei gleichem Preis die kleinere */
  function recommend(need) {
    var all = {}, fits = [];
    K.MACHINES.forEach(function (m) { all[m.id] = fit(m.id, need); if (all[m.id].ok) fits.push(m); });
    fits.sort(function (a, b) { return a.priceDay - b.priceDay || a.workHeight - b.workHeight; });
    return { best: fits[0] || null, fits: fits, all: all };
  }

  /* ---------- Vergleichstabelle ---------- */
  var CMP = [
    ['Kapazität'],
    ['Arbeitshöhe', ['18.19 m', '16.21 m', '14.00 m|12.60 m mit 2 Personen'], [18.19, 16.21, 14]],
    ['Plattformhöhe', ['16.19 m', '14.21 m', '12.00 m|10.60 m mit 2 Personen'], [16.19, 14.21, 12]],
    ['Seitliche Reichweite', ['10.51 m', '8.52 m', '7.00 m|5.70 m mit 2 Personen'], [10.51, 8.52, 7]],
    ['Tragfähigkeit Korb', ['230 kg', '408 kg', '200 kg|120 kg bei max. Höhe'], [230, 408, 200]],
    ['Personen im Korb', ['2', '3', '2|1 bei max. Höhe'], [2, 3, 2]],
    ['Arbeitskorb', ['1.80 × 0.80 m', '2.30 × 0.90 m', '1.40 × 0.70 m']],
    ['Drehung Oberwagen', ['350°', '350°', 'ca. 360°']],
    ['Abmessungen und Gewicht'],
    ['Gewicht', ['7’430 kg', '7’500 kg', 'ca. 1’700 kg'], [7430, 7500, 1700], 'min'],
    ['Gesamtbreite', ['2.32 m', '2.45 m', '0.78 m|ausgefahren 1.08 m'], [2.32, 2.45, .78], 'min'],
    ['Durchfahrtsbreite min.', ['–', '–', 'ca. 0.85 m']],
    ['Gesamtlänge', ['7.79 m', '7.09 m', 'ca. 3.98 m']],
    ['Länge eingefahren', ['5.56 m', '4.89 m', '–']],
    ['Gesamthöhe', ['2.47 m', '2.47 m', 'ca. 1.98 m']],
    ['Wenderadius innen / aussen', ['1.38 / 3.75 m', '1.28 / 4.09 m', '–']],
    ['Fahren und Gelände'],
    ['Antrieb', ['Allrad, 4 Räder', 'Allrad, 4 Räder', 'Raupe']],
    ['Fahrgeschwindigkeit', ['5 km/h|Arbeitsmodus 1 km/h', '5 km/h|Arbeitsmodus 1 km/h', '0 – 1.5 km/h']],
    ['Steigfähigkeit', ['45 %', '45 %', 'ca. 43 %|ca. 24°']],
    ['Zulässige Neigung im Betrieb', ['5°', '5°', '1°|abstützbar bis 10° / 18 %']],
    ['Abstützung', ['–', '–', '2.7 × 2.7 m|Teller Ø 300 mm']],
    ['Bodendruck', ['10 daN/cm²', '11.60 daN/cm²', 'Raupe 0.50 daN/cm²|Stütze max. 1.9 daN/cm²']],
    ['Motor'],
    ['Motor', ['Kubota D1105-E4B|Diesel, 18.5 kW', 'Kubota D1105-E4B|Diesel, 18.5 kW', 'Honda iGX 440|Benzin, 15 PS']],
    ['Elektromotor', ['–', '–', '230 V, 2.2 kW']],
    ['Kraftstofftank', ['52 l', '51 l', '–']],
    ['Täglicher Verbrauch', ['4.26 l', '7 l', '–']],
    ['Miete'],
    ['1 bis 5 Tage, pro Tag', ['CHF 350.–', 'CHF 350.–', 'CHF 250.–']],
    ['ab 6 Tagen, pro Tag', ['CHF 250.–', 'CHF 250.–', 'CHF 200.–']]
  ];
  function compareTable() {
    var ids = ['atj180', 'atj160', 'goldlift'];
    var head = '<thead><tr><th scope="col">Modell</th>' + ids.map(function (id) { var m = K.byId(id); return '<th scope="col"><b>' + m.name + '</b><small>' + m.brand + '</small></th>'; }).join('') + '</tr></thead>';
    var body = CMP.map(function (r) {
      if (r.length === 1) return '<tr class="cmp-group"><th colspan="4" scope="colgroup">' + r[0] + '</th></tr>';
      var best = r[2] ? (r[3] === 'min' ? Math.min.apply(null, r[2]) : Math.max.apply(null, r[2])) : null;
      return '<tr><th scope="row">' + r[0] + '</th>' + r[1].map(function (v, k) {
        var p = v.split('|');
        return '<td class="' + (p[0] === '–' ? 'is-na' : '') + (r[2] && r[2][k] === best ? ' is-max' : '') + '">' + p[0] + (p[1] ? '<small>' + p[1] + '</small>' : '') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="cmp-scroll"><table class="cmp">' + head + '<tbody>' + body + '</tbody></table></div>';
  }
  /* Vollständiges Datenblatt einer Maschine (Broschüre) */
  function specTables(m) {
    return m.specs.map(function (g) {
      return '<table class="spec"><caption>' + g.group + '</caption><tbody>' + g.rows.map(function (r) {
        return '<tr><th scope="row">' + r[0] + '</th><td>' + r[2] + '</td></tr>';
      }).join('') + '</tbody></table>';
    }).join('') + '<p class="spec-note">' + m.footnote + '</p>';
  }

  /* ---------- Fotoansicht ---------- */
  var lb = null;
  function lightbox() {
    if (lb) return;
    lb = document.createElement('dialog');
    lb.className = 'lb';
    lb.setAttribute('aria-label', 'Fotoansicht');
    lb.innerHTML = '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap"><span></span><small></small></figcaption></figure>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Schliessen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Vorheriges Foto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Nächstes Foto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    document.body.appendChild(lb);
    var im = lb.querySelector('.lb-img'), cap = lb.querySelector('.lb-cap span'), count = lb.querySelector('.lb-cap small');
    var items = [], idx = 0, back = null, byPointer = false;
    /* Nach Tippen oder Klicken bekommt das Foto den Fokus zurück, aber ohne Fokusrahmen;
       wer mit der Tastatur arbeitet, sieht den Rahmen weiterhin. */
    function quiet(el) {
      el.classList.add('is-pfocus');
      el.addEventListener('blur', function () { el.classList.remove('is-pfocus'); }, { once: true });
    }
    function show(k) {
      idx = (k + items.length) % items.length;
      im.classList.remove('is-loaded');
      im.onload = function () { im.classList.add('is-loaded'); };
      im.src = items[idx].src; im.alt = items[idx].cap;
      cap.textContent = items[idx].cap;
      count.textContent = items.length > 1 ? (idx + 1) + ' / ' + items.length : '';
      lb.classList.toggle('is-single', items.length < 2);
    }
    function close() { if (lb.close) lb.close(); else { lb.removeAttribute('open'); after(); } }
    function after() {
      document.documentElement.style.overflow = '';
      if (back) { if (byPointer) quiet(back); back.focus({ preventScroll: true }); }
    }
    lb.addEventListener('close', after);
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-fig')) close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1); });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50 && items.length > 1) show(idx + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('click', function (e) {
      var z = e.target.closest('[data-lb]'); if (!z) return;
      var seen = {}, k = 0, at = 0, src = z.getAttribute('data-src');
      items = [];
      Array.prototype.forEach.call(document.querySelectorAll('[data-lb="' + z.getAttribute('data-lb') + '"]'), function (el) {
        var s = el.getAttribute('data-src'); if (seen[s]) return; seen[s] = 1;
        if (s === src) at = k; k++;
        items.push({ src: s, cap: el.getAttribute('data-cap') || '' });
      });
      back = z; byPointer = e.detail > 0; show(at);
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      if (byPointer && lb.contains(document.activeElement)) quiet(document.activeElement);
      document.documentElement.style.overflow = 'hidden';
    });
  }

  /* ---------- Kleine Helfer ---------- */
  /* instant: ohne weichen Bildlauf springen (auch gegen «scroll-behavior: smooth»
     im CSS) – nötig, wenn sich die Seitenhöhe gerade stark ändert. */
  function scrollToEl(el, off, instant) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - (off == null ? 80 : off);
    if (!instant) { window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); return; }
    var h = document.documentElement, prev = h.style.scrollBehavior;
    h.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    h.style.scrollBehavior = prev;
  }
  /* Mobiles Menü: Knopf mit aria-expanded, Fläche mit [hidden] */
  function menu(btn, panel) {
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      document.documentElement.style.overflow = open ? 'hidden' : '';
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    return set;
  }
  function days(n) { return n + (n === 1 ? ' Tag' : ' Tage'); }

  window.KKit = {
    PH: PH, PHOTOS: PHOTOS, FLEET: FLEET, WORK: WORK, JOBS: JOBS, FAQ: FAQ,
    esc: esc, img: img, zoom: zoom, large: large, ratio: ratio,
    fit: fit, recommend: recommend, reachAt: reachAt,
    compareTable: compareTable, specTables: specTables,
    lightbox: lightbox, scrollToEl: scrollToEl, menu: menu, days: days, reduce: reduce
  };
})();
