/* =========================================================================
   Version 13 – Verhalten der Seiten.
   Alle Inhalte stehen bereits im HTML; dieses Skript ergänzt nur:
   Menü, Fotoansicht, Schnellanfrage, Reichweiten-Diagramm, Preisrechner
   der Maschinenseiten, Kalender und Versand der Mietanfrage.
   ========================================================================= */
(function () {
  'use strict';

  var d = document;
  var K = window.KELLER, T = window.KKit;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return x.getMonth() === +m[2] - 1 ? x : null;
  }
  function today() { var x = new Date(); x.setHours(0, 0, 0, 0); return x; }
  function days(n) { return n + (n === 1 ? ' Tag' : ' Tage'); }
  /* Seiten liegen in Unterordnern, die Startseite nicht */
  var root = d.body.classList.contains('p-home') ? '' : '../';

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- Kopf: Schatten beim Scrollen ---------- */
  var head = $('[data-head]');
  function stuck() { head.classList.toggle('is-stuck', window.scrollY > 8); }
  if (head) { window.addEventListener('scroll', stuck, { passive: true }); stuck(); }

  /* ---------- Menü auf schmalen Bildschirmen ---------- */
  var mb = $('[data-menu-btn]'), mp = $('[data-menu]');
  function menu(open) {
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mp.hidden = !open;
    d.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (mb && mp) {
    mb.addEventListener('click', function () { menu(mb.getAttribute('aria-expanded') !== 'true'); });
    mp.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080 && !mp.hidden) menu(false); });
  }

  /* ---------- Untermenü «Hebebühnen»: Escape schliesst, Klick auf einen Eintrag ebenfalls ---------- */
  var sub = $('.nav-sub');
  if (sub) {
    sub.addEventListener('mouseleave', function () { sub.classList.remove('is-closed'); });
    sub.addEventListener('focusout', function () { sub.classList.remove('is-closed'); });
    sub.addEventListener('click', function (e) { if (e.target.closest('a')) sub.classList.add('is-closed'); });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (mb && mb.getAttribute('aria-expanded') === 'true') { menu(false); mb.focus(); }
    if (sub && sub.contains(d.activeElement)) { sub.classList.add('is-closed'); }
  });

  /* ---------- Fotoansicht ---------- */
  if (T && $('[data-lb]')) T.lightbox();

  /* ---------- Schnellanfrage auf der Startseite ---------- */
  var quick = $('[data-quick]');
  if (quick) {
    var von = quick.elements.von, bis = quick.elements.bis, sel = quick.elements.maschine;
    var t0 = iso(today());
    von.min = t0; bis.min = t0;
    von.addEventListener('change', function () {
      bis.min = von.value || t0;
      if (bis.value && von.value && bis.value < von.value) bis.value = von.value;
    });
    /* leere Felder nicht in die Adresse schreiben */
    quick.addEventListener('submit', function (e) {
      if (!von.value && !bis.value && !sel.value) { e.preventDefault(); location.href = quick.getAttribute('action'); return; }
      [von, bis, sel].forEach(function (f) { if (!f.value) f.disabled = true; });
      setTimeout(function () { von.disabled = bis.disabled = sel.disabled = false; }, 0);
    });
    window.addEventListener('pageshow', function () { von.disabled = bis.disabled = sel.disabled = false; });
  }

  /* ---------- Reichweiten-Diagramm ---------- */
  var reach = $('[data-reach]');
  if (reach && window.KReach) {
    window.KReach.create(reach, { onRequest: function (id) { location.href = root + 'anfrage/?maschine=' + id; } });
  }

  /* ---------- Preisrechner der Maschinenseite ---------- */
  var calc = $('[data-calc]');
  if (calc && K) {
    var cid = calc.getAttribute('data-calc'), n = 3;
    var outDays = $('[data-calc-days]', calc), outPrice = $('[data-calc-price]', calc), outSub = $('[data-calc-sub]', calc), tip = $('[data-calc-tip]', calc);
    var go = $('[data-calc-go]'), minus = $('[data-step="-1"]', calc), plus = $('[data-step="1"]', calc);
    var draw = function () {
      var e = K.estimate(cid, n), six = K.estimate(cid, K.CONFIG.longRentDays);
      outDays.textContent = days(n);
      outPrice.textContent = 'CHF ' + K.chf(e.net);
      outSub.textContent = n + ' × CHF ' + K.chf(e.rate);
      minus.disabled = n <= 1; plus.disabled = n >= 60;
      var cheaper = !e.long && six.net < e.net;
      tip.hidden = !cheaper;
      if (cheaper) tip.textContent = days(six.days) + ' kosten CHF ' + K.chf(six.net) + ' und damit weniger als ' + days(n) + '.';
      if (go) go.href = root + 'anfrage/?maschine=' + cid + '&tage=' + n;
    };
    calc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]'); if (!b) return;
      n = Math.max(1, Math.min(60, n + (+b.getAttribute('data-step'))));
      draw();
    });
    draw();
  }

  /* ---------- Datenblatt drucken ---------- */
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* ---------- Mietanfrage ---------- */
  var form = $('[data-form]');
  if (form && window.KBooking && K) {
    var B = window.KBooking;
    var req = $('[data-req]'), thanks = $('[data-success]'), hint = $('[data-cal-hint]');
    var HINT = hint.textContent, pending = 0;
    var cal = B.calendar($('[data-calendar]'), { twoMonthsFrom: 560 });
    var bf = B.form(form, {
      calendar: cal, scrollOffset: 100,
      onSuccess: function (p) {
        $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + p['Maschine'].split(' (')[0] + '</b> vom ' + p['Mietbeginn'] + ' bis ' + p['Mietende'] +
          ' ist bei uns. Eine Bestätigung geht an ' + p['email'].replace(/</g, '&lt;') + '. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a>';
        req.hidden = true; thanks.hidden = false;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        thanks.focus({ preventScroll: true });
      }
    });
    $('[data-success-reset]').addEventListener('click', function () {
      bf.reset(); thanks.hidden = true; req.hidden = false;
      window.scrollTo({ top: 0, behavior: 'auto' });
    });

    /* Mietdauer aus dem Preisrechner: beim ersten Klick im Kalender eintragen */
    cal.el.addEventListener('bk:change', function (e) {
      var c = e.detail;
      if (pending > 1 && c.start && !c.complete) {
        var k = pending, end = new Date(c.start); pending = 0; hint.textContent = HINT;
        end.setDate(end.getDate() + k - 1);
        cal.set(c.start, end);
      } else if (c.complete) { pending = 0; hint.textContent = HINT; }
    });

    /* Vorauswahl aus der Adresse: ?maschine=…&von=…&bis=… oder &tage=… */
    var q = new URLSearchParams(location.search);
    var mid = q.get('maschine');
    if (mid && K.byId(mid)) bf.selectMachine(mid);
    var a = parse(q.get('von')), b = parse(q.get('bis')), tage = parseInt(q.get('tage'), 10);
    var max = today(); max.setDate(max.getDate() + 730);
    if (a && a >= today() && a <= max) {
      if (b && b >= a && b <= max) cal.set(a, b); else cal.set(a, null);
    } else if (tage > 1 && tage <= 60) {
      pending = tage;
      hint.textContent = 'Ersten Miettag anklicken. Die ' + days(tage) + ' aus dem Preisrechner tragen wir automatisch ein.';
    }
  }

  /* ---------- Leiste unten auf schmalen Bildschirmen ---------- */
  var bar = $('[data-callbar]'), foot = $('.foot');
  if (bar && foot) {
    var tick = false;
    var place = function () {
      tick = false;
      var show = foot.getBoundingClientRect().top > window.innerHeight - 40;
      if (bar.hidden === show) bar.hidden = !show;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(place); } }, { passive: true });
    place();
  }
})();
