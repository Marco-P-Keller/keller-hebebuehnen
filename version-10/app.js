/* Version 10 – «Direkt»: Preisrechner im Titelbereich, Auswahl begleitet die ganze Seite */
(function () {
  'use strict';

  var K = window.KELLER, T = window.KKit;
  var reduce = T.reduce;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;
  function onView(el, fn, th) {
    if (!hasIO || reduce) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: th == null ? .3 : th });
    io.observe(el);
  }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); x.setHours(0, 0, 0, 0); return x; }

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  T.lightbox();
  T.menu($('[data-menu-btn]'), $('[data-menu]'));

  var TAG = { atj180: 'Grösste Arbeitshöhe', atj160: 'Grösste Korblast', goldlift: 'Schmalste Bauweise' };
  var PITCH = {
    atj180: '18 Meter Arbeitshöhe und über 10 Meter seitliche Reichweite. Für Dach, Fassade und Baumpflege.',
    atj160: '408 kg Korblast und Platz für drei Personen im grössten Arbeitskorb. Geeignet, wenn Material mit nach oben muss.',
    goldlift: 'Auf Raupen, rund 1’700 kg leicht und mit Durchfahrt ab 85 cm. Kommt durch Gartentore und Türen, auf Wunsch abgasfrei mit 230-V-Elektromotor.'
  };

  /* ---------- Preisrechner ---------- */
  var calc = { id: 'atj180', days: 3 };
  var cm = $('[data-calc-machines]');
  cm.innerHTML = K.MACHINES.map(function (m) {
    return '<label><input type="radio" name="calc-m" value="' + m.id + '"' + (m.id === calc.id ? ' checked' : '') + '><span><b>' + m.name + '</b><small>' + m.heightClass + ' Arbeitshöhe</small><small>CHF ' + K.chf(m.priceDay) + ' pro Tag</small></span></label>';
  }).join('');
  var cDays = $('[data-calc-days]'), cPrice = $('[data-calc-price]'), cSub = $('[data-calc-sub]'), cTip = $('[data-calc-tip]');
  function updateCalc() {
    var e = K.estimate(calc.id, calc.days);
    cDays.textContent = T.days(calc.days);
    cPrice.textContent = 'CHF ' + K.chf(e.net);
    cSub.textContent = T.days(calc.days) + ' × CHF ' + K.chf(e.rate) + (e.long ? ', Tarif ab 6 Tagen' : '');
    $$('[data-calc-chips] button').forEach(function (b) { b.classList.toggle('is-on', +b.getAttribute('data-days') === calc.days); });
    if (calc.days === K.CONFIG.longRentDays - 1) {
      var six = K.estimate(calc.id, K.CONFIG.longRentDays);
      cTip.hidden = false;
      cTip.innerHTML = 'Tipp: <b>6 Tage kosten CHF ' + K.chf(six.net) + '</b>, also CHF ' + K.chf(e.net - six.net) + ' weniger als 5 Tage. Ab dem sechsten Tag gilt der günstigere Tagespreis.';
    } else cTip.hidden = true;
    updateDock();
  }
  cm.addEventListener('change', function (e) { calc.id = e.target.value; updateCalc(); });
  $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { calc.days = Math.min(60, Math.max(1, calc.days + (+b.getAttribute('data-step')))); updateCalc(); }); });
  $('[data-calc-chips]').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { calc.days = +b.getAttribute('data-days'); updateCalc(); } });

  /* ---------- Bühnen ---------- */
  $('[data-fleet]').innerHTML = K.MACHINES.map(function (m) {
    var f = T.FLEET[m.id];
    return '<article class="mrow" id="m-' + m.id + '">' +
      '<div class="mrow-photo">' + T.zoom(f[0], f[1], 'fleet', '(max-width: 760px) 100vw, 300px') + '</div>' +
      '<div class="mrow-main">' +
        '<p class="mrow-tag">' + TAG[m.id] + '</p>' +
        '<h3>' + m.name + '<small>' + m.type + ' von ' + m.brand + '</small></h3>' +
        '<p class="mrow-pitch">' + PITCH[m.id] + '</p>' +
        '<dl class="mrow-stats">' +
          '<div><dt>Arbeitshöhe</dt><dd>' + m.workHeight.toFixed(2) + ' m</dd></div>' +
          '<div><dt>Seitliche Reichweite</dt><dd>' + m.reach.toFixed(2) + ' m</dd></div>' +
          '<div><dt>Korblast</dt><dd>' + m.payload + ' kg</dd></div>' +
          '<div><dt>Breite</dt><dd>' + m.width.toFixed(2) + ' m</dd></div>' +
        '</dl>' +
      '</div>' +
      '<div class="mrow-buy">' +
        '<p class="mrow-price"><b>CHF ' + K.chf(m.priceDay) + '</b> pro Tag</p>' +
        '<p class="mrow-long">ab 6 Tagen CHF ' + K.chf(m.priceLong) + ' pro Tag</p>' +
        '<button class="btn btn--go" type="button" data-request="' + m.id + '">Anfragen</button>' +
      '</div>' +
      '<details class="mrow-more" data-more="' + m.id + '"><summary>Fotos, Massstab und Datenblatt</summary>' +
        '<div class="more-grid">' +
          '<div class="more-photos">' + T.PHOTOS[m.id].map(function (p) {
            return '<figure>' + T.zoom(p[0], p[1], 'm-' + m.id, '(max-width: 760px) 90vw, 420px') + '<figcaption>' + p[1] + '</figcaption></figure>';
          }).join('') + '</div>' +
          '<div class="more-scale"><h4>Voll ausgefahren, neben einer Person</h4><div data-scale></div></div>' +
          '<div class="more-specs"><h4>Datenblatt ' + m.brand + ' ' + m.name + '</h4><div class="spec-cols">' + T.specTables(m) + '</div></div>' +
        '</div>' +
      '</details>' +
    '</article>';
  }).join('');
  $$('[data-more]').forEach(function (d) {
    var L = null;
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      if (!L) L = KLift.create($('[data-scale]', d), { model: d.getAttribute('data-more'), ruler: true, person: true });
      L.setProgress(0); L.animateTo(1, reduce ? 0 : 2400);
    });
  });

  /* ---------- Finder: Bühnen fahren auf die gewünschte Höhe ---------- */
  var VB = [-200, -1900, 860, 1930];
  var canvas = $('[data-lineup]');
  var gridLayer = document.createElement('div'); gridLayer.className = 'lineup-grid'; gridLayer.setAttribute('aria-hidden', 'true');
  var cols = document.createElement('div'); cols.className = 'lineup-cols';
  var hl = document.createElement('div'); hl.className = 'lineup-hl'; hl.setAttribute('aria-hidden', 'true');
  var hlTag = document.createElement('span'); hl.appendChild(hlTag);
  canvas.appendChild(gridLayer); canvas.appendChild(cols); canvas.appendChild(hl);
  var verdicts = $('[data-verdicts]'), F = {};
  K.MACHINES.forEach(function (m) {
    var c = document.createElement('div'); c.className = 'lineup-col'; cols.appendChild(c);
    var cur = 0;
    var L = KLift.create(c, { model: m.id, viewBox: VB, label: m.brand + ' ' + m.name, onUpdate: function (u) { cur = u.work; } });
    /* Tabelle Fortschritt → Arbeitshöhe, um gezielt eine Höhe anzufahren */
    var table = [], max = 0;
    for (var s = 0; s <= 160; s++) { L.setProgress(s / 160); max = Math.max(max, cur); table.push(max); }
    L.setProgress(0);
    var v = document.createElement('article'); v.className = 'verdict';
    v.innerHTML = '<h3>' + m.name + '<small>' + m.brand + '</small></h3><p class="verdict-state" data-state></p>' +
      '<p class="verdict-price">CHF ' + K.chf(m.priceDay) + ' pro Tag</p>' +
      '<button class="btn btn--line btn--s" type="button" data-request="' + m.id + '">Anfragen</button>';
    verdicts.appendChild(v);
    F[m.id] = { m: m, col: c, lift: L, table: table, card: v, state: $('[data-state]', v) };
  });
  function tFor(id, h) {
    var tb = F[id].table;
    if (h <= tb[0]) return 0;
    for (var k = 1; k < tb.length; k++) if (tb[k] >= h) { var a = tb[k - 1], b = tb[k]; return (k - 1 + (b > a ? (h - a) / (b - a) : 0)) / (tb.length - 1); }
    return 1;
  }
  function yFor(meters) {
    var s = F.atj180.lift.svg, ctm = s.getScreenCTM(); if (!ctm) return 0;
    var pt = s.createSVGPoint(); pt.x = 0; pt.y = -meters * 100;
    return pt.matrixTransform(ctm).y - canvas.getBoundingClientRect().top;
  }
  var range = $('[data-need]'), needOut = $('[data-need-out]'), result = $('[data-finder-result]');
  var need = 10, seen = false;
  function drawGrid() {
    gridLayer.innerHTML = '';
    for (var mm = 0; mm <= 18; mm += 2) {
      var gl = document.createElement('div'); gl.className = 'lineup-gl' + (mm ? '' : ' lineup-gl--ground');
      gl.style.top = yFor(mm) + 'px';
      if (mm) { var sp = document.createElement('span'); sp.textContent = mm + ' m'; gl.appendChild(sp); }
      gridLayer.appendChild(gl);
    }
    hl.style.top = yFor(need) + 'px';
  }
  function opt(name) { var r = $('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  function updateFinder() {
    need = Math.round(parseFloat(range.value) * 10) / 10;
    range.style.setProperty('--p', ((need - range.min) / (range.max - range.min) * 100) + '%');
    needOut.textContent = need.toFixed(1) + ' m';
    hlTag.textContent = need.toFixed(1) + ' m';
    hl.style.top = yFor(need) + 'px';
    var rec = T.recommend({ h: need, access: opt('access'), persons: +opt('persons') });
    Object.keys(F).forEach(function (id) {
      var f = F[id], r = rec.all[id], best = rec.best && rec.best.id === id;
      f.state.textContent = r.ok ? 'Passt – ' + r.why.charAt(0).toLowerCase() + r.why.slice(1) : r.why;
      f.state.className = 'verdict-state ' + (r.ok ? 'is-ok' : 'is-no');
      f.col.classList.toggle('is-out', !r.ok);
      f.card.classList.toggle('is-best', !!best);
      $('[data-request]', f.card).className = 'btn btn--s ' + (best ? 'btn--go' : 'btn--line');
      if (seen) { var t = tFor(id, Math.min(need, r.top)); if (reduce) f.lift.setProgress(t); else f.lift.animateTo(t, 650); }
    });
    result.innerHTML = rec.best
      ? 'Für <b>' + need.toFixed(1) + ' m</b> empfehlen wir die <b>' + rec.best.brand + ' ' + rec.best.name + '</b>, ab CHF ' + K.chf(rec.best.priceLong) + ' pro Tag.'
      : 'Für diese Kombination passt keine unserer Bühnen. Rufen Sie uns an: <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a>';
  }
  range.addEventListener('input', updateFinder);
  $('.finder-ctrl').addEventListener('change', function (e) { if (e.target.name === 'access' || e.target.name === 'persons') updateFinder(); });
  updateFinder();
  requestAnimationFrame(drawGrid);
  window.addEventListener('resize', drawGrid);
  if (window.ResizeObserver) new ResizeObserver(drawGrid).observe(canvas);
  onView(canvas, function () { seen = true; updateFinder(); }, .3);

  /* ---------- Reichweite ---------- */
  KReach.create($('[data-reach]'), { onRequest: function (id) { requestMachine(id); } });

  /* ---------- Im Einsatz: Zeilen gleicher Höhe, Fotos im Originalformat ---------- */
  var gal = $('[data-gallery]'), at = 0;
  [3, 3, 4].forEach(function (n) {
    gal.insertAdjacentHTML('beforeend', '<div class="gallery-row">' + T.WORK.slice(at, at + n).map(function (w) {
      return '<figure style="--ar:' + T.ratio(w[0]).toFixed(3) + '">' + T.zoom(w[0], w[1], 'einsatz', '(max-width: 760px) 50vw, 33vw') + '<figcaption><b>' + w[1] + '</b>' + w[2] + '</figcaption></figure>';
    }).join('') + '</div>');
    at += n;
  });
  $('[data-jobs]').innerHTML = T.JOBS.map(function (j) { return '<li>' + j + '</li>'; }).join('');

  /* ---------- Preise ---------- */
  $('[data-tarif]').innerHTML = K.MACHINES.map(function (m) {
    return '<tr><th scope="row">' + m.name + '<small>' + m.brand + ', ' + m.heightClass + '</small></th>' +
      '<td><b>CHF ' + K.chf(m.priceDay) + '</b></td><td><b>CHF ' + K.chf(m.priceLong) + '</b></td>' +
      '<td>7 Tage: CHF ' + K.chf(m.priceLong * 7) + '</td>' +
      '<td><button class="btn btn--line btn--s" type="button" data-request="' + m.id + '">Anfragen</button></td></tr>';
  }).join('');

  /* ---------- Anfrage ---------- */
  var picks = $('[data-picks]'), minis = {};
  K.MACHINES.forEach(function (m) {
    var l = document.createElement('label'); l.className = 'pick';
    l.innerHTML = '<input type="radio" name="maschine" value="' + m.id + '"><span class="pick-card"><span class="pick-art"></span><span class="pick-name">' + m.name + '</span>' +
      '<span class="pick-meta">' + m.brand + ', ' + m.heightClass + ', ab CHF ' + K.chf(m.priceLong) + '</span></span>';
    picks.appendChild(l);
    minis[m.id] = KLift.create($('.pick-art', l), { model: m.id, crew: false, viewBox: [-215, -330, 890, 350] });
  });
  picks.addEventListener('change', function (e) { Object.keys(minis).forEach(function (id) { minis[id].animateTo(e.target.value === id ? .1 : 0, reduce ? 0 : 900); }); });

  var form = $('[data-form]'), req = $('[data-req]'), thanks = $('[data-success]'), calHint = $('[data-cal-hint]');
  var HINT = calHint.textContent, pending = 0, lastEst = null;
  var cal = KBooking.calendar($('[data-calendar]'), { twoMonthsFrom: 600 });
  var bf = KBooking.form(form, {
    calendar: cal, scrollOffset: 100,
    onEstimate: function (est, rangeNow, m) { lastEst = { est: est, m: m, days: rangeNow.days }; updateDock(); },
    onSuccess: function (p) {
      $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + p['Maschine'].split(' (')[0] + '</b> vom ' + p['Mietbeginn'] + ' bis ' + p['Mietende'] + ' ist eingegangen.' +
        ' Wir melden uns so rasch wie möglich bei Ihnen. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a> oder <a href="mailto:' + K.CONFIG.inquiryTo + '">' + K.CONFIG.inquiryTo + '</a>.';
      req.hidden = true; thanks.hidden = false;
      T.scrollToEl($('#anfrage'), 70); thanks.focus({ preventScroll: true });
    }
  });
  /* Dauer aus dem Preisrechner: nach dem Klick auf den ersten Miettag automatisch eintragen */
  cal.el.addEventListener('bk:change', function (e) {
    var d = e.detail;
    if (pending > 1 && d.start && !d.complete) { var n = pending; pending = 0; calHint.textContent = HINT; cal.set(d.start, addDays(d.start, n - 1)); }
    else if (d.complete) { pending = 0; calHint.textContent = HINT; }
  });
  $('[data-calc-go]').addEventListener('click', function () {
    bf.selectMachine(calc.id);
    var now = cal.get();
    if (now.start) cal.set(now.start, calc.days > 1 ? addDays(now.start, calc.days - 1) : null);
    else if (calc.days > 1) { pending = calc.days; calHint.textContent = 'Ersten Miettag anklicken, die ' + T.days(calc.days) + ' aus dem Preisrechner tragen wir automatisch ein.'; }
    T.scrollToEl($('#anfrage'), 60);
  });
  $('[data-success-reset]').addEventListener('click', function () {
    bf.reset(); thanks.hidden = true; req.hidden = false;
    Object.keys(minis).forEach(function (id) { minis[id].setProgress(0); });
  });
  var sum = $('.sum'), send = $('.send', form), mq = window.matchMedia('(max-width: 1024px)');
  function placeSum() { if (mq.matches) form.insertBefore(sum, send); else if (sum.parentNode !== req) req.appendChild(sum); }
  if (mq.addEventListener) mq.addEventListener('change', placeSum); else mq.addListener(placeSum);
  placeSum();
  function requestMachine(id) { bf.selectMachine(id); T.scrollToEl($('#anfrage'), 60); }
  document.addEventListener('click', function (e) { var r = e.target.closest('[data-request]'); if (r) requestMachine(r.getAttribute('data-request')); });

  /* ---------- Ablauf, Technik, Fragen ---------- */
  $('[data-haul-photo]').innerHTML = T.zoom('transport', 'Die Manitou 180 ATJ verladen auf dem Tieflader', 'haul', '(max-width: 960px) 100vw, 55vw');
  $('[data-compare]').innerHTML = T.compareTable();
  $('[data-faq]').innerHTML = T.FAQ.map(function (q) { return '<details><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('');

  /* ---------- Leiste mit der aktuellen Auswahl ---------- */
  var dock = $('[data-dock]'), dockText = $('[data-dock-text]'), hero = $('.hero'), zones = [$('#anfrage'), $('.foot')];
  function updateDock() {
    if (!dockText) return;
    var s;
    if (lastEst && lastEst.est) s = '<b>' + lastEst.m.name + '</b>, ' + T.days(lastEst.days) + ': CHF ' + K.chf(lastEst.est.net);
    else if (lastEst && lastEst.m) s = '<b>' + lastEst.m.name + '</b>, ab CHF ' + K.chf(lastEst.m.priceLong) + ' pro Tag';
    else { var e = K.estimate(calc.id, calc.days); s = '<b>' + e.machine.name + '</b>, ' + T.days(calc.days) + ': CHF ' + K.chf(e.net); }
    dockText.innerHTML = s + ' <small>exkl. MwSt.</small>';
  }
  function placeDock() {
    var vh = window.innerHeight, show = hero.getBoundingClientRect().bottom < 60;
    zones.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top < vh - 40 && r.bottom > 80) show = false; });
    dock.hidden = !show;
  }
  var tick = false;
  window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; placeDock(); }); }, { passive: true });
  updateCalc(); placeDock();
})();
