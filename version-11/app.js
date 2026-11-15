/* Version 11 – «Miete mich!»: die Sprache des Banners am Arbeitskorb, Anfrage als Mietschein */
(function () {
  'use strict';

  var K = window.KELLER, T = window.KKit;
  var reduce = T.reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  T.lightbox();
  T.menu($('[data-menu-btn]'), $('[data-menu]'));

  /* Die Bühnen sprechen selbst */
  var SAY = {
    atj180: ['Ich komme am höchsten.', '18.19 m Arbeitshöhe und 10.51 m zur Seite. Dach, Fassade, Baumkrone: Dafür bin ich gebaut.'],
    atj160: ['Ich trage am meisten.', '408 kg im grössten Korb, Platz für drei Personen. Wenn Material mit hinauf muss, nehmen Sie mich.'],
    goldlift: ['Ich passe durchs Gartentor.', 'Eingefahren 78 cm schmal, 1’700 kg leicht, auf Raupen. In der Halle arbeite ich abgasfrei mit Strom.']
  };

  /* ---------- Bühnen als Plakate ---------- */
  $('[data-posters]').innerHTML = K.MACHINES.map(function (m) {
    var f = T.FLEET[m.id];
    return '<article class="poster" id="m-' + m.id + '">' +
      '<header><h3>' + m.name + '</h3><p>' + m.type + ' von ' + m.brand + '</p></header>' +
      '<div class="poster-photo">' + T.zoom(f[0], f[1], 'm-' + m.id, '(max-width: 900px) 100vw, 33vw') + '</div>' +
      '<p class="poster-say">«' + SAY[m.id][0] + '»</p>' +
      '<p class="poster-text">' + SAY[m.id][1] + '</p>' +
      '<dl class="poster-facts">' +
        '<div><dt>Arbeitshöhe</dt><dd>' + m.workHeight.toFixed(2) + ' m</dd></div>' +
        '<div><dt>Seitliche Reichweite</dt><dd>' + m.reach.toFixed(2) + ' m</dd></div>' +
        '<div><dt>Korblast</dt><dd>' + m.payload + ' kg, ' + m.persons + ' Personen</dd></div>' +
        '<div><dt>Breite</dt><dd>' + m.width.toFixed(2) + ' m</dd></div>' +
        '<div><dt>Antrieb</dt><dd>' + m.drive + '</dd></div>' +
      '</dl>' +
      '<div class="poster-thumbs">' + T.PHOTOS[m.id].map(function (p) { return T.zoom(p[0], p[1], 'm-' + m.id, '120px'); }).join('') + '</div>' +
      '<div class="poster-buy"><p><b>CHF ' + K.chf(m.priceDay) + '</b> pro Tag<small>ab 6 Tagen CHF ' + K.chf(m.priceLong) + '</small></p>' +
      '<button class="btn" type="button" data-request="' + m.id + '">Miete mich!</button></div>' +
    '</article>';
  }).join('');

  /* ---------- Wie hoch? ---------- */
  var range = $('[data-need]'), out = $('[data-need-out]'), answers = $('[data-answers]');
  function opt(name) { var r = $('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  function updateAsk() {
    var need = Math.round(parseFloat(range.value) * 10) / 10;
    range.style.setProperty('--p', ((need - range.min) / (range.max - range.min) * 100) + '%');
    out.textContent = need.toFixed(1) + ' m';
    var rec = T.recommend({ h: need, access: opt('access'), persons: +opt('persons') });
    answers.innerHTML = K.MACHINES.map(function (m) {
      var r = rec.all[m.id], best = rec.best && rec.best.id === m.id;
      return '<li class="' + (r.ok ? 'is-ok' : 'is-no') + (best ? ' is-best' : '') + '">' +
        '<p class="answer-name">' + m.name + '</p>' +
        '<p class="answer-say">«' + (best ? 'Nehmen Sie mich.' : r.ok ? 'Da komme ich auch hin.' : 'Das ist nichts für mich.') + '»</p>' +
        '<p class="answer-why">' + (best ? 'Günstigste passende Bühne: CHF ' + K.chf(m.priceDay) + ' pro Tag, reicht bis ' + r.top.toFixed(2) + ' m.' : r.ok ? r.why + ', CHF ' + K.chf(m.priceDay) + ' pro Tag.' : r.why + '.') + '</p>' +
        (r.ok ? '<button class="btn ' + (best ? 'btn--inv' : 'btn--ghost') + ' btn--s" type="button" data-request="' + m.id + '">Miete mich!</button>' : '') +
      '</li>';
    }).join('') + (rec.best ? '' : '<li class="is-none">Für diese Kombination passt keine unserer Bühnen. Rufen Sie an: <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a></li>');
  }
  range.addEventListener('input', updateAsk);
  $('.ask-ctrl').addEventListener('change', function (e) { if (e.target.name === 'access' || e.target.name === 'persons') updateAsk(); });
  updateAsk();

  /* ---------- Reichweite ---------- */
  KReach.create($('[data-reach]'), { onRequest: function (id) { requestMachine(id); } });

  /* ---------- Im Einsatz: Fotostreifen, alle Fotos im Originalformat ---------- */
  var strip = $('[data-strip]');
  strip.innerHTML = T.WORK.map(function (w) {
    return '<figure style="--ar:' + T.ratio(w[0]).toFixed(3) + '">' + T.zoom(w[0], w[1], 'einsatz', '(max-width: 760px) 80vw, 560px') + '<figcaption><b>' + w[1] + '</b>' + w[2] + '</figcaption></figure>';
  }).join('');
  function slide(dir) { strip.scrollBy({ left: dir * Math.max(320, strip.clientWidth * .7), behavior: reduce ? 'auto' : 'smooth' }); }
  $('[data-strip-prev]').addEventListener('click', function () { slide(-1); });
  $('[data-strip-next]').addEventListener('click', function () { slide(1); });

  /* ---------- Preistafel ---------- */
  $('[data-board]').innerHTML = K.MACHINES.map(function (m) {
    return '<article><h3>' + m.name + '</h3>' +
      '<p class="board-big">' + K.chf(m.priceDay) + '<small>CHF pro Tag, 1 bis 5 Tage</small></p>' +
      '<p class="board-big board-big--long">' + K.chf(m.priceLong) + '<small>CHF pro Tag, ab 6 Tagen</small></p>' +
      '<p class="board-ex">Eine Woche: CHF ' + K.chf(m.priceLong * 7) + '</p>' +
      '<button class="btn btn--inv btn--s" type="button" data-request="' + m.id + '">Miete mich!</button></article>';
  }).join('');

  /* ---------- Mietschein ---------- */
  var d = new Date();
  $('[data-today]').textContent = ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear();
  var picks = $('[data-picks]'), minis = {};
  K.MACHINES.forEach(function (m) {
    var l = document.createElement('label'); l.className = 'pick';
    l.innerHTML = '<input type="radio" name="maschine" value="' + m.id + '"><span class="pick-card"><span class="pick-art"></span><span class="pick-name">' + m.name + '</span>' +
      '<span class="pick-meta">' + m.heightClass + ', ab CHF ' + K.chf(m.priceLong) + '</span></span>';
    picks.appendChild(l);
    minis[m.id] = KLift.create($('.pick-art', l), { model: m.id, crew: false, viewBox: [-215, -330, 890, 350] });
  });
  picks.addEventListener('change', function (e) { Object.keys(minis).forEach(function (id) { minis[id].animateTo(e.target.value === id ? .1 : 0, reduce ? 0 : 900); }); });

  var form = $('[data-form]'), thanks = $('[data-success]');
  var cal = KBooking.calendar($('[data-calendar]'), { twoMonthsFrom: 560 });
  var bf = KBooking.form(form, {
    calendar: cal, scrollOffset: 100,
    onSuccess: function (p) {
      $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + p['Maschine'].split(' (')[0] + '</b> vom ' + p['Mietbeginn'] + ' bis ' + p['Mietende'] + ' ist eingegangen.' +
        ' Wir melden uns so rasch wie möglich bei Ihnen. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a> oder <a href="mailto:' + K.CONFIG.inquiryTo + '">' + K.CONFIG.inquiryTo + '</a>.';
      form.hidden = true; thanks.hidden = false;
      T.scrollToEl($('#mietschein'), 70); thanks.focus({ preventScroll: true });
    }
  });
  $('[data-success-reset]').addEventListener('click', function () {
    bf.reset(); thanks.hidden = true; form.hidden = false;
    Object.keys(minis).forEach(function (id) { minis[id].setProgress(0); });
  });
  function requestMachine(id) { bf.selectMachine(id); T.scrollToEl($('#mietschein'), 60); }
  document.addEventListener('click', function (e) { var r = e.target.closest('[data-request]'); if (r) requestMachine(r.getAttribute('data-request')); });

  /* ---------- Ablauf, Fragen, Technik ---------- */
  $('[data-haul-photo]').innerHTML = T.zoom('transport', 'Die Manitou 180 ATJ verladen auf dem Tieflader', 'haul', '(max-width: 900px) 100vw, 55vw');
  $('[data-faq]').innerHTML = T.FAQ.map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('');
  $('[data-compare]').innerHTML = T.compareTable();
  $('[data-sheets]').innerHTML = K.MACHINES.map(function (m) {
    return '<details class="tech"><summary>Datenblatt ' + m.brand + ' ' + m.name + '</summary><div class="spec-cols">' + T.specTables(m) + '</div></details>';
  }).join('');

  /* ---------- Leiste unten (nur schmale Bildschirme) ---------- */
  var bar = $('[data-callbar]'), zones = [$('#mietschein'), $('.foot')];
  function placeBar() {
    var vh = window.innerHeight, show = window.scrollY > 500;
    zones.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top < vh - 40 && r.bottom > 80) show = false; });
    bar.hidden = !show;
  }
  var tick = false;
  window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; placeBar(); }); }, { passive: true });
  placeBar();
})();
