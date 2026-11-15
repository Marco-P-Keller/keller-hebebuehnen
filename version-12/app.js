/* Version 12 – «Berater»: ein Satz zum Ausfüllen empfiehlt die passende Bühne, Anfrage in drei Schritten */
(function () {
  'use strict';

  var K = window.KELLER, T = window.KKit;
  var reduce = T.reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function onView(el, fn, th) {
    if (!('IntersectionObserver' in window) || reduce) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: th == null ? .3 : th });
    io.observe(el);
  }

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  T.lightbox();
  T.menu($('[data-menu-btn]'), $('[data-menu]'));

  /* ---------- Berater: ein Satz mit vier Angaben ---------- */
  var sel = {};
  $$('[data-need]').forEach(function (s) { sel[s.getAttribute('data-need')] = s; });
  var o = '';
  for (var h = 3; h <= 18; h += .5) o += '<option value="' + h + '">' + (h % 1 ? h.toFixed(1) : h) + ' m</option>';
  sel.h.innerHTML = o; sel.h.value = '10';
  o = '';
  for (var d = 0; d <= 10; d++) o += '<option value="' + d + '">' + d + ' m</option>';
  sel.d.innerHTML = o; sel.d.value = '3';
  var res = $('[data-res]');
  function updateRes() {
    var need = { h: +sel.h.value, d: +sel.d.value, access: sel.access.value, persons: +sel.persons.value };
    var rec = T.recommend(need), b = rec.best;
    if (!b) {
      res.className = 'res res--none';
      res.innerHTML = '<h2>Dafür reicht keine unserer drei Bühnen.</h2><p>Prüfen Sie Höhe und Abstand – oft hilft ein näherer Standplatz. Oder rufen Sie an, wir beraten Sie gerne.</p>' +
        '<a class="res-phone" href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a>' +
        '<ul class="res-others">' + K.MACHINES.map(function (m) { return '<li class="is-no"><b>' + m.name + '</b> ' + rec.all[m.id].why + '</li>'; }).join('') + '</ul>';
      return;
    }
    var r = rec.all[b.id], f = T.FLEET[b.id], two = b.id === 'goldlift' && need.persons >= 2;
    res.className = 'res';
    res.innerHTML = '<div class="res-photo">' + T.img(f[0], f[1], '(max-width: 760px) 38vw, 230px', true) +
      '<dl><div><dt>Arbeitshöhe</dt><dd>' + r.top.toFixed(2) + ' m</dd></div><div><dt>Reichweite</dt><dd>' + (two ? '5.70' : b.reach.toFixed(2)) + ' m</dd></div>' +
      '<div><dt>Korblast</dt><dd>' + b.payload + ' kg</dd></div><div><dt>Breite</dt><dd>' + b.width.toFixed(2) + ' m</dd></div></dl></div>' +
      '<div class="res-body"><p class="res-pre">Dafür passt die</p><h2>' + b.name + '</h2><p class="res-type">' + b.type + ' von ' + b.brand + '</p>' +
      '<p class="res-why">Auf ' + need.h.toFixed(1).replace('.0', '') + ' m Höhe kommt sie ' + r.reach.toFixed(1) + ' m zur Seite. Maximale Arbeitshöhe' + (two ? ' mit 2 Personen' : '') + ': ' + r.top.toFixed(2) + ' m.</p>' +
      '<p class="res-price"><b>CHF ' + K.chf(b.priceDay) + '</b> pro Tag<small>ab 6 Tagen CHF ' + K.chf(b.priceLong) + ' pro Tag, exkl. MwSt.</small></p>' +
      '<button class="btn" type="button" data-request="' + b.id + '">Diese Bühne anfragen</button></div>' +
      '<ul class="res-others">' + K.MACHINES.filter(function (m) { return m.id !== b.id; }).map(function (m) {
        var x = rec.all[m.id];
        return x.ok ? '<li class="is-ok"><b>' + m.name + '</b> reicht auch, CHF ' + K.chf(m.priceDay) + ' pro Tag <button class="linkbtn" type="button" data-request="' + m.id + '">anfragen</button></li>'
          : '<li class="is-no"><b>' + m.name + '</b> ' + x.why + '</li>';
      }).join('') + '</ul>';
  }
  $('[data-say]').addEventListener('change', updateRes);
  updateRes();

  /* ---------- Alle drei massstabsgetreu ---------- */
  var scale = $('[data-scale]'), labels = $('[data-scale-labels]');
  var POS = { atj180: 1540, atj160: 770, goldlift: 0 };
  var GX0 = -440, GX1 = 2250, GY0 = -2200, GY1 = 70, GH = GY1 - GY0, GW = GX1 - GX0;
  var art = document.createElement('div'); art.className = 'scale-art';
  scale.insertBefore(art, scale.firstChild); art.appendChild(labels);
  var gsvg = svgEl('svg', { viewBox: [GX0, GY0, GW, GH].join(' '), 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMax meet' });
  art.insertBefore(gsvg, labels);
  svgEl('rect', { x: GX0, y: 0, width: GW, height: GY1, 'class': 'g-floor' }, gsvg);
  svgEl('line', { x1: -380, x2: -380, y1: 0, y2: -1800, 'class': 'g-tick' }, gsvg);
  for (var m = 0; m <= 18; m++) {
    svgEl('line', { x1: -380, x2: m % 2 ? -362 : -350, y1: -m * 100, y2: -m * 100, 'class': 'g-tick' }, gsvg);
    if (m % 2 === 0) { var tx = svgEl('text', { x: -396, y: -m * 100 + 10, 'text-anchor': 'end', 'class': 'klift-label' }, gsvg); tx.textContent = m + ' m'; }
  }
  var lifts = {};
  ['atj180', 'atj160', 'goldlift'].forEach(function (id) {
    var mm = K.byId(id);
    var lab = document.createElement('div'); lab.className = 'slabel';
    lab.style.left = ((POS[id] + 70 - GX0) / GW * 100) + '%';
    lab.style.bottom = ((GY1 + mm.workHeight * 100 + 50) / GH * 100) + '%';
    lab.innerHTML = '<b><i>0.00</i> m</b><em>' + mm.name + '</em>';
    labels.appendChild(lab);
    var num = $('i', lab);
    var L = KLift.create(gsvg, { model: id, onUpdate: function (u) { num.textContent = u.work.toFixed(2); } });
    var vb = L.svg.getAttribute('viewBox').split(' ').map(Number);
    L.svg.setAttribute('x', POS[id] + vb[0]); L.svg.setAttribute('y', vb[1]); L.svg.setAttribute('width', vb[2]); L.svg.setAttribute('height', vb[3]);
    lifts[id] = L;
  });
  onView(art, function () {
    if (reduce) Object.keys(lifts).forEach(function (k) { lifts[k].setProgress(1); });
    else ['goldlift', 'atj160', 'atj180'].forEach(function (id, k) { setTimeout(function () { lifts[id].animateTo(1, 2600); }, 150 + k * 350); });
  }, .35);

  /* ---------- Katalog ---------- */
  var CAP = {};
  Object.keys(T.PHOTOS).forEach(function (id) { T.PHOTOS[id].forEach(function (p) { CAP[p[0]] = p[1]; }); });
  T.WORK.forEach(function (w) { if (!CAP[w[0]]) CAP[w[0]] = w[1]; });
  var CAT = {
    atj180: { tag: 'Grösste Arbeitshöhe', main: '180-dach', more: ['180-holzlager', '180-werkhof', 'transport'],
      pitch: '18 Meter Arbeitshöhe und über 10 Meter seitliche Reichweite. Die Bühne für Dach, Fassade und Baumpflege – mit Allradantrieb auch auf unebenem Gelände.' },
    atj160: { tag: 'Grösste Korblast', main: '160-wohnblock', more: [],
      pitch: '408 kg Korblast und Platz für drei Personen im grössten Arbeitskorb. Die richtige Wahl, wenn Material mit nach oben muss.' },
    goldlift: { tag: 'Schmalste Bauweise', main: 'einsatz-wohnhaus', more: ['goldlift-fassade', 'goldlift-halle', 'goldlift-stuetzen', 'goldlift-transport'],
      pitch: 'Auf Raupen, rund 1’700 kg leicht und mit Durchfahrt ab 85 cm. Kommt durch Gartentore und Türen und arbeitet in der Halle abgasfrei mit 230-V-Elektromotor.' }
  };
  $('[data-cats]').innerHTML = K.MACHINES.map(function (mm) {
    var c = CAT[mm.id], g = 'm-' + mm.id;
    var rows = [['Arbeitshöhe', mm.workHeight.toFixed(2) + ' m'], ['Seitliche Reichweite', mm.reach.toFixed(2) + ' m'], ['Korblast', mm.payload + ' kg'], ['Personen im Korb', mm.persons],
      ['Arbeitskorb', mm.basket], ['Breite', mm.width.toFixed(2) + ' m' + (mm.id === 'goldlift' ? ' eingefahren' : '')], ['Gewicht', (mm.id === 'goldlift' ? 'ca. ' : '') + K.chf(mm.weight).replace('.–', '') + ' kg'], ['Antrieb', mm.drive]];
    return '<article class="cat" id="' + g + '">' +
      '<div class="cat-media"><figure>' + T.zoom(c.main, CAP[c.main], g, '(max-width: 900px) 100vw, 55vw') + '<figcaption>' + CAP[c.main] + '</figcaption></figure>' +
        (c.more.length ? '<div class="cat-more">' + c.more.map(function (n) { return T.zoom(n, CAP[n], g, '140px'); }).join('') + '</div>' : '') + '</div>' +
      '<div class="cat-body">' +
        '<p class="cat-tag">' + c.tag + '</p><h3>' + mm.brand + ' ' + mm.name + '</h3><p class="cat-type">' + mm.type + '</p>' +
        '<p class="cat-pitch">' + c.pitch + '</p>' +
        '<dl class="leaders">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
        '<div class="cat-buy"><p><b>CHF ' + K.chf(mm.priceDay) + '</b> pro Tag<small>ab 6 Tagen CHF ' + K.chf(mm.priceLong) + '</small></p>' +
        '<button class="btn" type="button" data-request="' + mm.id + '">Anfragen</button></div>' +
        '<details class="sheet"><summary>Vollständiges Datenblatt</summary><div class="spec-cols">' + T.specTables(mm) + '</div></details>' +
      '</div></article>';
  }).join('');

  /* ---------- Reichweite ---------- */
  KReach.create($('[data-reach]'), { onRequest: function (id) { requestMachine(id); } });

  /* ---------- Fotoalbum ---------- */
  $('[data-album]').innerHTML = T.WORK.map(function (w) {
    return '<figure>' + T.zoom(w[0], w[1], 'einsatz', '(max-width: 760px) 50vw, 33vw') + '<figcaption><b>' + w[1] + '</b>' + w[2] + '</figcaption></figure>';
  }).join('');

  /* ---------- Preisliste ---------- */
  $('[data-plist]').innerHTML = K.MACHINES.map(function (mm) {
    return '<article><h3>' + mm.name + '<small>' + mm.brand + ', ' + mm.heightClass + ' Arbeitshöhe</small></h3>' +
      '<dl class="leaders">' +
        '<div><dt>1 bis 5 Tage, pro Tag</dt><dd>CHF ' + K.chf(mm.priceDay) + '</dd></div>' +
        '<div><dt>ab 6 Tagen, pro Tag</dt><dd>CHF ' + K.chf(mm.priceLong) + '</dd></div>' +
        '<div><dt>Beispiel: eine Woche</dt><dd>CHF ' + K.chf(mm.priceLong * 7) + '</dd></div>' +
      '</dl><button class="btn btn--line btn--s" type="button" data-request="' + mm.id + '">Anfragen</button></article>';
  }).join('');

  /* ---------- Anfrage in drei Schritten ---------- */
  var picks = $('[data-picks]'), minis = {};
  K.MACHINES.forEach(function (mm) {
    var l = document.createElement('label'); l.className = 'pick';
    l.innerHTML = '<input type="radio" name="maschine" value="' + mm.id + '"><span class="pick-card"><span class="pick-art"></span><span class="pick-name">' + mm.name + '</span>' +
      '<span class="pick-meta">' + mm.brand + ', ' + mm.heightClass + ', ab CHF ' + K.chf(mm.priceLong) + '</span></span>';
    picks.appendChild(l);
    minis[mm.id] = KLift.create($('.pick-art', l), { model: mm.id, crew: false, viewBox: [-215, -330, 890, 350] });
  });
  picks.addEventListener('change', function (e) { Object.keys(minis).forEach(function (id) { minis[id].animateTo(e.target.value === id ? .1 : 0, reduce ? 0 : 900); }); });

  var form = $('[data-form]'), req = $('[data-req]'), thanks = $('[data-success]');
  var steps = $$('[data-step]', form), navBtns = $$('[data-go]', form), cur = 0;
  var cal = KBooking.calendar($('[data-calendar]'), { twoMonthsFrom: 600 });
  var bf = KBooking.form(form, {
    calendar: cal, scrollOffset: 100,
    onSuccess: function (p) {
      $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + p['Maschine'].split(' (')[0] + '</b> vom ' + p['Mietbeginn'] + ' bis ' + p['Mietende'] + ' ist eingegangen.' +
        ' Wir melden uns so rasch wie möglich bei Ihnen. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a> oder <a href="mailto:' + K.CONFIG.inquiryTo + '">' + K.CONFIG.inquiryTo + '</a>.';
      req.hidden = true; thanks.hidden = false;
      T.scrollToEl($('#anfrage'), 70); thanks.focus({ preventScroll: true });
    }
  });
  function show(n, move) {
    cur = n;
    steps.forEach(function (s, k) { s.hidden = k !== n; });
    navBtns.forEach(function (b, k) {
      if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('is-done', k < n);
    });
    if (move) { T.scrollToEl(form, 96); steps[n].focus({ preventScroll: true }); }
  }
  /* vorwärts nur, wenn alle Schritte davor vollständig sind */
  function go(n) {
    for (var k = 0; k < n; k++) {
      if (!bf.check(steps[k])) { if (cur !== k) { show(k, true); bf.check(steps[k]); } return; }
    }
    show(n, true);
  }
  steps.forEach(function (s) { s.tabIndex = -1; });
  navBtns.forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-go')); }); });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) go(cur + 1);
    else if (e.target.closest('[data-back]')) show(cur - 1, true);
  });
  $('[data-success-reset]').addEventListener('click', function () {
    bf.reset(); msg.removeAttribute('data-auto'); thanks.hidden = true; req.hidden = false; show(0);
    Object.keys(minis).forEach(function (id) { minis[id].setProgress(0); });
  });
  function requestMachine(id) { bf.selectMachine(id); show(0); T.scrollToEl($('#anfrage'), 60); }
  /* Angaben aus dem Berater als Vorschlag in die Nachricht übernehmen */
  var msg = $('#f-msg');
  msg.addEventListener('input', function () { msg.removeAttribute('data-auto'); });
  function noteNeed() {
    if (msg.value && !msg.hasAttribute('data-auto')) return;
    msg.value = 'Geplanter Einsatz: Arbeitshöhe ' + sel.h.options[sel.h.selectedIndex].text + ', seitlicher Abstand ' + sel.d.options[sel.d.selectedIndex].text +
      ', Zufahrt ' + sel.access.options[sel.access.selectedIndex].text + ', ' + sel.persons.value + (sel.persons.value === '1' ? ' Person' : ' Personen') + ' im Korb.';
    msg.setAttribute('data-auto', '');
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest('[data-request]'); if (!r) return;
    if (r.closest('[data-res]')) noteNeed();
    requestMachine(r.getAttribute('data-request'));
  });

  /* ---------- Ablauf, Fragen, Technik ---------- */
  $('[data-haul-photo]').innerHTML = T.zoom('transport', 'Die Manitou 180 ATJ verladen auf dem Tieflader', 'haul', '(max-width: 900px) 100vw, 55vw');
  $('[data-faq]').innerHTML = T.FAQ.map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('');
  $('[data-compare]').innerHTML = T.compareTable();

  /* ---------- Leiste unten (nur schmale Bildschirme) ---------- */
  var bar = $('[data-callbar]'), zones = [$('#anfrage'), $('.foot')];
  function placeBar() {
    var vh = window.innerHeight, on = window.scrollY > 600;
    zones.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top < vh - 40 && r.bottom > 80) on = false; });
    bar.hidden = !on;
  }
  var tick = false;
  window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; placeBar(); }); }, { passive: true });
  placeBar();
})();
