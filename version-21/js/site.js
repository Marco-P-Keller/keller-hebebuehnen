/* =========================================================================
   Version 21 – «Weniger», vollständig: Verhalten der Seiten.
   Alle Inhalte stehen bereits im HTML. Dieses Skript ergänzt Menü,
   Abschnitte der Bühnenseiten, Reichweiten-Diagramm, Bühnenfinder, Preisrechner,
   Fotoansicht, Kalender und den Versand von Anfrage und Kontaktformular.
   Speichert nichts im Browser (keine Cookies, kein localStorage).
   Benötigt data.js (window.KELLER) und kit.js (window.KKit).
   ========================================================================= */
(function () {
  'use strict';

  var d = document, html = d.documentElement;
  var K = window.KELLER, T = window.KKit, cfg = K.CONFIG;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NB = '\u00A0';
  var me = d.currentScript && d.currentScript.src;
  var ROOT = me ? me.replace(/js\/site\.js(\?.*)?$/, '') : '';
  var VAT = (cfg.vatRate * 100).toFixed(1) + NB + '%';

  function days(n) { return n + (n === 1 ? ' Tag' : ' Tage'); }
  function gross(n) { return Math.round(n * (1 + cfg.vatRate) * 20) / 20; }
  function chfD(n) { return 'CHF' + NB + K.chf(n, true); }
  function chfN(n) { return 'CHF' + NB + K.chf(n); }
  function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return x.getMonth() === +m[2] - 1 ? x : null;
  }
  function today() { var x = new Date(); x.setHours(0, 0, 0, 0); return x; }
  function topBars() {
    var h = 0;
    [$('.gn'), $('.ln')].forEach(function (b) {
      if (!b) return;
      var st = getComputedStyle(b).position;
      if (st === 'sticky' || st === 'fixed') h = Math.max(h, b.getBoundingClientRect().height);
    });
    return h;
  }

  /* Nach dem Senden: Formular weg, Danke zeigen. Die Seite wird dabei viel
     kürzer; iOS Safari bricht einen weichen Bildlauf dann ab und bleibt weit
     unten stehen. Darum direkt springen, nach dem nächsten Bild und kurz
     danach noch einmal. */
  function showThanks(el) {
    el.focus({ preventScroll: true });
    var go = function () { T.scrollToEl(el, topBars() + 24, true); };
    go();
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    setTimeout(go, 400);
  }

  /* Übergang vom Senden zur Danke-Meldung: Knopf zeigt kurz «Gesendet» mit
     Häkchen, das Formular blendet aus, dann Sprung (während nichts zu sehen
     ist) und die Meldung blendet mit gezeichnetem Häkchen ein. Bei «Bewegung
     reduzieren» ohne Pausen und Animationen. */
  function toThanks(formEl, thanksEl, btn) {
    var label = btn.querySelector('span:not(.spinner)'), text = label ? label.textContent : '';
    var calm = T.reduce;
    btn.disabled = true; btn.classList.add('is-sent');
    if (label) label.textContent = 'Gesendet';
    setTimeout(function () {
      formEl.classList.add('is-leaving');
      setTimeout(function () {
        formEl.hidden = true; formEl.classList.remove('is-leaving');
        btn.disabled = false; btn.classList.remove('is-sent');
        if (label) label.textContent = text;
        thanksEl.classList.remove('is-in');
        thanksEl.classList.add('is-entering');
        thanksEl.hidden = false;
        showThanks(thanksEl);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { thanksEl.classList.remove('is-entering'); thanksEl.classList.add('is-in'); });
        });
      }, calm ? 0 : 300);
    }, calm ? 0 : 650);
  }

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  if (T && $('[data-lb]')) T.lightbox();
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* ---------- Leiste oben: Trennlinie erst beim Scrollen ---------- */
  var gn = $('[data-gn]');
  if (gn && !gn.classList.contains('gn--static')) {
    var stuck = function () { gn.classList.toggle('is-stuck', window.scrollY > 4); };
    window.addEventListener('scroll', stuck, { passive: true }); stuck();
  }

  /* ---------- Menü auf schmalen Bildschirmen ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function setMenu(open) {
    if (open) menu.style.top = Math.max(0, gn.getBoundingClientRect().bottom) + 'px';
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.sr', burger).textContent = open ? 'Menü schliessen' : 'Menü öffnen';
    menu.hidden = !open;
    html.style.overflow = open ? 'hidden' : '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && !menu.hidden) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
    });
  }

  /* ---------- Leiste einer Bühnenseite: Abschnitte und Liste auf dem Handy ---------- */
  var ln = $('[data-ln]');
  if (ln) {
    var tog = $('[data-ln-toggle]', ln);
    var setLn = function (open) { ln.classList.toggle('is-open', open); tog.setAttribute('aria-expanded', open ? 'true' : 'false'); $('.sr', tog).textContent = open ? 'Abschnitte verbergen' : 'Abschnitte zeigen'; };
    tog.addEventListener('click', function () { setLn(!ln.classList.contains('is-open')); });
    ln.addEventListener('click', function (e) { if (e.target.closest('.ln-list a')) setLn(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ln.classList.contains('is-open')) { setLn(false); tog.focus(); } });
    d.addEventListener('click', function (e) { if (ln.classList.contains('is-open') && !ln.contains(e.target)) setLn(false); });
    var links = $$('.ln-list a', ln);
    var secs = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var tk = false;
    var spy = function () {
      tk = false;
      var line = ln.getBoundingClientRect().bottom + 60, at = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) at = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-current', i === at); if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }

  /* ---------- Schieberegler: Füllung der Spur ---------- */
  function fill(r) { var min = +r.min || 0, max = +r.max || 100; r.style.setProperty('--p', ((r.value - min) / (max - min) * 100) + '%'); }
  $$('.range').forEach(function (r) { fill(r); r.addEventListener('input', function () { fill(r); }); });

  /* ---------- Reichweiten-Diagramm ---------- */
  if (window.KReach) {
    $$('[data-reach]').forEach(function (box) {
      var ids = box.getAttribute('data-ids'), st = box.getAttribute('data-start');
      window.KReach.create(box, {
        ids: ids ? ids.split(',') : null,
        start: st ? st.split(',').map(Number) : null,
        onRequest: function (id) { location.href = ROOT + '?maschine=' + id + '#anfrage'; }
      });
    });
  }

  /* ---------- Bühnenfinder (aus Version 20) ---------- */
  $$('[data-finder]').forEach(function (box) {
    var form = $('[data-fd-form]', box), none = $('[data-fd-none]', box);
    var inH = $('[data-fd="h"]', box), inD = $('[data-fd="d"]', box);
    var outH = $('[data-fd-out="h"]', box), outD = $('[data-fd-out="d"]', box);
    var cards = {};
    $$('[data-fd-card]', box).forEach(function (c) { cards[c.getAttribute('data-fd-card')] = c; });
    function radio(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }
    function run() {
      var need = { h: +inH.value, d: +inD.value, access: radio('fd-access'), persons: +radio('fd-persons') };
      var inside = radio('fd-place') === 'in';
      outH.textContent = need.h.toFixed(1) + NB + 'm';
      outD.textContent = need.d.toFixed(1) + NB + 'm';
      var res = {}, fits = [];
      K.MACHINES.forEach(function (m) {
        var f = T.fit(m.id, need);
        if (f.ok && inside && m.id !== 'goldlift') f = { ok: false, why: 'Dieselmotor: Für die Halle die Goldlift mit Elektromotor wählen' };
        res[m.id] = f;
        if (f.ok) fits.push(m);
      });
      fits.sort(function (a, b) { return a.priceDay - b.priceDay || a.workHeight - b.workHeight; });
      var best = fits[0] ? fits[0].id : null;
      K.MACHINES.forEach(function (m) {
        var c = cards[m.id], f = res[m.id];
        if (!c) return;
        c.classList.toggle('is-best', m.id === best);
        c.classList.toggle('is-ok', f.ok);
        c.classList.toggle('is-no', !f.ok);
        $('[data-fd-state]', c).textContent = m.id === best ? 'Unsere Empfehlung' : (f.ok ? 'Passt auch' : 'Passt nicht');
        var why = f.why;
        if (f.ok) {
          why = 'Reicht bis ' + f.top.toFixed(2) + NB + 'm Arbeitshöhe' + (f.reach > 0 ? ', auf ' + need.h.toFixed(1) + NB + 'm Höhe bis ' + (Math.floor(f.reach * 10) / 10).toFixed(1) + NB + 'm zur Seite.' : '.');
          if (inside && m.id === 'goldlift') why += ' Mit Elektromotor ohne Abgase.';
        }
        $('[data-fd-why]', c).textContent = why;
      });
      none.hidden = !!best;
    }
    form.addEventListener('input', run);
    form.addEventListener('change', run);
    run();
  });

  /* ---------- Bühnenseite: Preisrechner mit Tagen ---------- */
  var calc = $('[data-calc]');
  if (calc) {
    var cid = calc.getAttribute('data-calc'), n = 3;
    var outDays = $('[data-calc-days]', calc), outPrice = $('[data-calc-price]', calc), outSub = $('[data-calc-sub]', calc), tip = $('[data-calc-tip]', calc);
    var go = $('[data-calc-go]', calc), minus = $('[data-step="-1"]', calc), plus = $('[data-step="1"]', calc);
    var draw = function () {
      var e = K.estimate(cid, n), six = K.estimate(cid, cfg.longRentDays);
      outDays.textContent = days(n);
      outPrice.textContent = chfD(e.gross);
      outSub.textContent = n + ' × ' + chfD(gross(e.rate)) + ' inkl. MwSt. · exkl. MwSt. ' + chfN(e.net);
      minus.disabled = n <= 1; plus.disabled = n >= 60;
      var cheaper = !e.long && six.gross < e.gross;
      tip.hidden = !cheaper;
      if (cheaper) tip.textContent = days(six.days) + ' kosten ' + chfD(six.gross) + ' und damit weniger als ' + days(n) + '.';
      go.href = ROOT + '?maschine=' + cid + '&tage=' + n + '#anfrage';
      go.textContent = 'Mit ' + days(n) + ' anfragen';
    };
    calc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]'); if (!b) return;
      n = Math.max(1, Math.min(60, n + (+b.getAttribute('data-step'))));
      draw();
    });
    draw();
  }

  /* ---------- Preise: Rechner ---------- */
  var pc = $('[data-pcalc]');
  if (pc) {
    var pr = $('[data-pc-days]', pc), pout = $('[data-pc-out]', pc), pgo = $('[data-pc-go]', pc), ptip = $('[data-pc="tip"]', pc);
    var pset = function (k, v) { var el = $('[data-pc="' + k + '"]', pc); if (el) el.textContent = v; };
    var pdraw = function () {
      var r = pc.querySelector('input[name="pc-m"]:checked'), id = r ? r.value : 'atj180', nd = +pr.value;
      var e = K.estimate(id, nd), six = K.estimate(id, cfg.longRentDays);
      pout.textContent = days(nd);
      pset('rate', chfD(gross(e.rate)) + (e.long ? ' (ab ' + cfg.longRentDays + ' Tagen)' : ''));
      pset('net', chfN(e.net));
      pset('vat', chfD(e.vat));
      pset('gross', chfD(e.gross));
      var cheaper = !e.long && six.gross < e.gross;
      ptip.hidden = !cheaper;
      if (cheaper) $('span', ptip).textContent = days(six.days) + ' kosten ' + chfD(six.gross) + ' und damit weniger als ' + days(nd) + '.';
      pgo.href = ROOT + '?maschine=' + id + '&tage=' + nd + '#anfrage';
      fill(pr);
    };
    pc.addEventListener('input', pdraw);
    pc.addEventListener('change', pdraw);
    pdraw();
  }

  /* ---------- Anfrage (Startseite) ---------- */
  var form = $('[data-form]');
  if (form && window.KBooking) {
    var B = window.KBooking;
    var section = $('#anfrage'), thanks = $('[data-success]'), hint = $('[data-cal-hint]');
    var big = $('[data-total]'), sub = $('[data-total-sub]');
    var HINT = hint.textContent, pending = 0;
    var cal = B.calendar($('[data-calendar]'), { twoMonthsFrom: 600 });
    var bf = B.form(form, {
      calendar: cal, scrollOffset: topBars() + 24,
      onEstimate: function (est) {
        if (!big) return;
        big.textContent = est ? chfD(est.gross) : 'Noch offen';
        sub.textContent = est ? days(est.days) + ' × ' + chfD(gross(est.rate)) + ', inkl. ' + VAT + ' MwSt. · exkl. MwSt. ' + chfN(est.net) + '. Ohne Treibstoff und Transport.' : '–';
      },
      onSuccess: function (p) {
        $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + escHtml(p['Maschine'].split(' (')[0]) + '</b> vom ' + escHtml(p['Mietbeginn']) + ' bis ' + escHtml(p['Mietende']) +
          ' ist bei uns. Eine Eingangsbestätigung geht an ' + escHtml(p['email']) + ', die Offerte folgt. Fragen? <a href="' + cfg.phoneHref + '">' + cfg.phone + '</a>';
        toThanks(form, thanks, form.querySelector('[type="submit"]'));
      }
    });
    bf.update();
    $('[data-success-reset]').addEventListener('click', function () { bf.reset(); thanks.hidden = true; thanks.classList.remove('is-in'); form.hidden = false; });

    /* «Anfragen» bei einer Bühne: Bühne vorwählen, zum Formular */
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-request]'); if (!b) return;
      e.preventDefault();
      if (form.hidden) { thanks.hidden = true; form.hidden = false; }
      bf.selectMachine(b.getAttribute('data-request'));
      T.scrollToEl(section, topBars() + 8);
    });

    /* Mietdauer aus einem Preisrechner: beim ersten Tipp im Kalender eintragen */
    cal.el.addEventListener('bk:change', function (e) {
      var c = e.detail;
      if (pending > 1 && c.start && !c.complete) {
        var k = pending, end = new Date(c.start); pending = 0; hint.textContent = HINT;
        end.setDate(end.getDate() + k - 1);
        cal.set(c.start, end);
      } else if (c.complete) { pending = 0; hint.textContent = HINT; }
    });

    /* Vorauswahl aus der Adresse: ?maschine=…&tage=… oder &von=…&bis=… */
    var q = new URLSearchParams(location.search);
    var mid = q.get('maschine');
    if (mid && K.byId(mid)) bf.selectMachine(mid);
    var a = parse(q.get('von')), b = parse(q.get('bis')), tage = parseInt(q.get('tage'), 10);
    var max = today(); max.setDate(max.getDate() + 730);
    if (a && a >= today() && a <= max) {
      if (b && b >= a && b <= max) cal.set(a, b); else cal.set(a, null);
    } else if (tage > 1 && tage <= 60) {
      pending = tage;
      hint.textContent = 'Ersten Miettag antippen. Die ' + days(tage) + ' aus dem Preisrechner tragen wir automatisch ein.';
    }
    if (location.hash === '#anfrage') {
      window.addEventListener('load', function () { setTimeout(function () { T.scrollToEl(section, topBars() + 8); }, 60); });
    }
  }

  /* ---------- Kontaktformular ---------- */
  var cf = $('[data-contact]');
  if (cf) {
    var cst = $('[data-cstatus]'), cdone = $('[data-csuccess]'), cbtn = cf.querySelector('[type="submit"]');
    var clabel = cbtn.querySelector('span:not(.spinner)'), clabelText = clabel ? clabel.textContent : '', cjob = null;
    var cval = function (nm) { var el = cf.elements[nm]; return el ? String(el.value || '').trim() : ''; };
    var setErr = function (w, msg) {
      w.classList.add('is-invalid');
      var m = $('.bk-error', w);
      if (!m) { m = d.createElement('div'); m.className = 'bk-error'; m.setAttribute('role', 'alert'); w.appendChild(m); }
      m.textContent = msg;
      var inp = $('input, textarea, select', w); if (inp) inp.setAttribute('aria-invalid', 'true');
    };
    var clrErr = function (w) {
      w.classList.remove('is-invalid');
      var m = $('.bk-error', w); if (m) m.remove();
      var inp = $('[aria-invalid]', w); if (inp) inp.removeAttribute('aria-invalid');
    };
    var check = function (w) {
      var nm = w.getAttribute('data-cfield'), ok = true, msg = '';
      if (nm === 'name') { ok = cval('name').length >= 2; msg = 'Bitte geben Sie Ihren Namen an.'; }
      else if (nm === 'email') { ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cval('email')); msg = cval('email') ? 'Diese E-Mail-Adresse scheint nicht zu stimmen.' : 'Bitte geben Sie Ihre E-Mail-Adresse an.'; }
      else if (nm === 'nachricht') { ok = cval('nachricht').length >= 5; msg = 'Bitte schreiben Sie uns Ihre Nachricht.'; }
      else if (nm === 'datenschutz') { ok = cf.elements.datenschutz.checked; msg = 'Bitte bestätigen Sie die Datenschutzhinweise.'; }
      if (ok) clrErr(w); else setErr(w, msg);
      return ok;
    };
    var status = function (type, h) { cst.className = 'bk-status' + (type ? ' bk-status--' + type : ''); cst.innerHTML = h || ''; };
    cf.addEventListener('input', function (e) { var w = e.target.closest('[data-cfield]'); if (w && w.classList.contains('is-invalid')) check(w); });
    cf.addEventListener('change', function (e) { var w = e.target.closest('[data-cfield]'); if (w && w.classList.contains('is-invalid')) check(w); });
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cjob) return;
      status('', '');
      var first = null;
      $$('[data-cfield]', cf).forEach(function (w) { if (!check(w) && !first) first = w; });
      if (first) {
        status('error', 'Bitte ergänzen Sie die markierten Angaben.');
        var inp = $('input, textarea, select', first); if (inp) inp.focus();
        return;
      }
      var name = cval('name'), anl = cval('anliegen');
      var payload = {
        _subject: 'Kontakt Website: ' + anl + ' · ' + (cval('firma') || name),
        _cc: cfg.formCc, _template: 'box', _captcha: 'false',
        _honey: cval('_honey'), _replyto: cval('email'),
        _autoresponse: 'Guten Tag ' + name + '\n\nVielen Dank für Ihre Nachricht – sie ist bei uns eingegangen. Wir melden uns so rasch wie möglich bei Ihnen.\n\nIhre Nachricht:\n' + cval('nachricht') +
          '\n\nFreundliche Grüsse\n' + cfg.company + ' – ' + cfg.tagline + '\n' + cfg.operator + ', ' + cfg.street + ', ' + cfg.city + '\nTel. ' + cfg.phone + ' · ' + cfg.email,
        'Anliegen': anl, 'Name': name, 'Firma': cval('firma') || '–', 'email': cval('email'), 'Telefon': cval('telefon') || '–',
        'Nachricht': cval('nachricht'), 'Datenschutz': 'Einwilligung erteilt', 'Gesendet von': location.href.split('#')[0]
      };
      var done = function () {
        $('[data-csuccess-text]').textContent = 'Wir melden uns so rasch wie möglich. Eine Eingangsbestätigung geht an ' + payload.email + '.';
        toThanks(cf, cdone, cbtn);
      };
      if (payload._honey) { done(); return; }
      var mailto = 'mailto:' + cfg.inquiryTo + '?cc=' + encodeURIComponent(cfg.inquiryCc) + '&subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(payload.Nachricht + '\n\n' + name + '\n' + payload.email + '\n' + payload.Telefon);
      /* Versand über das Google-Apps-Script (cfg.appsScriptUrl), sonst über
         FormSubmit. Hinweis nach cfg.sendHint, aufgeben nach cfg.sendLimit,
         Sendezustand in jedem Fall beenden. */
      var job = cjob = {};
      cbtn.disabled = true; cf.classList.add('is-sending'); cbtn.setAttribute('aria-busy', 'true');
      if (clabel) clabel.textContent = 'Wird gesendet …';
      var ctrl = window.AbortController ? new AbortController() : null;
      var hint = setTimeout(function () {
        if (cjob === job) status('wait', 'Einen Moment bitte, die Nachricht wird übermittelt. Bitte lassen Sie diese Seite offen.');
      }, cfg.sendHint || 3000);
      var timeout = setTimeout(function () { if (ctrl) ctrl.abort(); fail(new Error('Zeitlimit erreicht')); }, cfg.sendLimit || 90000);
      var end = function () {
        if (cjob !== job) return false;
        cjob = null;
        clearTimeout(hint); clearTimeout(timeout);
        cf.classList.remove('is-sending'); cbtn.disabled = false; cbtn.removeAttribute('aria-busy');
        if (clabel) clabel.textContent = clabelText;
        status('', '');
        return true;
      };
      var fail = function (err) {
        if (!end()) return;
        if (window.console && err) console.warn('Nachricht nicht gesendet:', err.message || err);
        status('error', 'Die Nachricht konnte gerade nicht gesendet werden. <a href="' + mailto + '">Per E-Mail-Programm senden</a> oder rufen Sie uns an: <a href="' + cfg.phoneHref + '">' + cfg.phone + '</a>.');
      };
      var useScript = !!cfg.appsScriptUrl;
      fetch(useScript ? cfg.appsScriptUrl : cfg.formEndpoint, useScript ? {
        method: 'POST', /* text/plain: kein CORS-Preflight */
        body: JSON.stringify({
          kind: 'kontakt', anliegen: anl, name: name, firma: cval('firma'), email: cval('email'), telefon: cval('telefon'),
          nachricht: cval('nachricht'), consent: cf.elements.datenschutz.checked ? 'ja' : '',
          page: location.href.split('#')[0], honey: cval('_honey')
        }),
        signal: ctrl ? ctrl.signal : undefined
      } : {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, j: j }; });
      }).then(function (r) {
        if (!(r.ok && (r.j.success === true || r.j.success === 'true'))) throw new Error(r.j && r.j.message ? r.j.message : 'Versand fehlgeschlagen');
        if (end()) done();
      }).catch(fail);
    });
    $('[data-creset]').addEventListener('click', function () {
      cf.reset(); status('', ''); $$('.is-invalid', cf).forEach(clrErr);
      cdone.hidden = true; cdone.classList.remove('is-in'); cf.hidden = false;
      var f0 = $('select, input', cf); if (f0) f0.focus();
    });
  }
})();
