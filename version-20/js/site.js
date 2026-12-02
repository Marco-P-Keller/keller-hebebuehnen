/* =========================================================================
   Keller Hebebühnen-Vermietung – Version 20: Verhalten der Seiten.
   Alle Inhalte stehen bereits im HTML. Dieses Skript ergänzt Menüs,
   Bühnenfinder, Reichweiten-Diagramm, Preisrechner, Fotogalerie, Kalender,
   den Versand von Mietanfrage und Kontaktformular sowie kleine Effekte.
   Benötigt data.js (window.KELLER) und kit.js (window.KKit).
   ========================================================================= */
(function () {
  'use strict';

  var d = document, html = d.documentElement;
  var K = window.KELLER, T = window.KKit;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var NB = ' ';
  var me = d.currentScript && d.currentScript.src;
  var ROOT = me ? me.replace(/js\/site\.js(\?.*)?$/, '') : '';

  function days(n) { return n + (n === 1 ? ' Tag' : ' Tage'); }
  function chf(n, dec) { return 'CHF' + NB + K.chf(n, dec); }
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return x.getMonth() === +m[2] - 1 ? x : null;
  }
  function today() { var x = new Date(); x.setHours(0, 0, 0, 0); return x; }
  function barH() { var b = $('.bar'); return b ? b.getBoundingClientRect().height : 0; }
  function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- Kopf: Schatten, sobald er oben klebt ---------- */
  var hd = $('[data-hd]'), topbar = $('.topbar');
  function stuck() { hd.classList.toggle('is-stuck', window.scrollY > (topbar && topbar.offsetHeight ? topbar.offsetHeight : 0) + 2); }
  if (hd) { window.addEventListener('scroll', stuck, { passive: true }); stuck(); }

  /* ---------- Mega-Menüs ---------- */
  var megas = $$('[data-mega]'), scrim = $('[data-scrim]');
  var openItem = null, timer = null, openedAt = 0;
  function setMega(item, open) {
    var btn = $('.nav-link', item), panel = $('[data-mega-panel]', item);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.hidden = !open;
  }
  function openMega(item) {
    if (openItem === item) return;
    if (openItem) setMega(openItem, false);
    setMega(item, true); openItem = item; openedAt = Date.now();
    if (scrim) scrim.hidden = false;
  }
  function closeMega(focus) {
    if (!openItem) return;
    var item = openItem;
    setMega(item, false); openItem = null;
    if (scrim) scrim.hidden = true;
    if (focus) $('.nav-link', item).focus();
  }
  megas.forEach(function (item) {
    var btn = $('.nav-link', item);
    btn.addEventListener('click', function () {
      if (openItem === item) { if (Date.now() - openedAt > 600) closeMega(); }
      else openMega(item);
    });
    if (fine) {
      item.addEventListener('mouseenter', function () { clearTimeout(timer); timer = setTimeout(function () { openMega(item); }, openItem ? 0 : 140); });
      item.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(function () { if (openItem === item) closeMega(); }, 240); });
    }
    item.addEventListener('focusout', function (e) { if (openItem === item && e.relatedTarget && !item.contains(e.relatedTarget)) closeMega(); });
    $('[data-mega-panel]', item).addEventListener('click', function (e) { if (e.target.closest('a')) closeMega(); });
  });
  if (scrim) scrim.addEventListener('click', function () { closeMega(); });
  d.addEventListener('click', function (e) { if (openItem && !e.target.closest('[data-mega]')) closeMega(); });

  /* ---------- Menü auf schmalen Bildschirmen ---------- */
  var burger = $('[data-burger]'), drawer = $('[data-drawer]');
  function setDrawer(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.sr', burger).textContent = open ? 'Menü schliessen' : 'Menü öffnen';
    drawer.hidden = !open;
    html.style.overflow = open ? 'hidden' : '';
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () { setDrawer(burger.getAttribute('aria-expanded') !== 'true'); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1200 && !drawer.hidden) setDrawer(false);
      if (window.innerWidth < 1200) closeMega();
    });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (openItem) closeMega(true);
    if (burger && burger.getAttribute('aria-expanded') === 'true') { setDrawer(false); burger.focus(); }
  });

  /* ---------- Schieberegler: Füllung der Spur ---------- */
  function fill(r) { var min = +r.min || 0, max = +r.max || 100; r.style.setProperty('--p', ((r.value - min) / (max - min) * 100) + '%'); }
  $$('.range').forEach(function (r) { fill(r); r.addEventListener('input', function () { fill(r); }); });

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
    quick.addEventListener('submit', function (e) {
      if (!von.value && !bis.value && !sel.value) { e.preventDefault(); location.href = quick.getAttribute('action'); return; }
      [von, bis, sel].forEach(function (f) { if (!f.value) f.disabled = true; });
      setTimeout(function () { von.disabled = bis.disabled = sel.disabled = false; }, 0);
    });
    window.addEventListener('pageshow', function () { von.disabled = bis.disabled = sel.disabled = false; });
  }

  /* ---------- Bühnenfinder ---------- */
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
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    run();
  });

  /* ---------- Reichweiten-Diagramm ---------- */
  var reach = $('[data-reach]');
  if (reach && window.KReach) {
    window.KReach.create(reach, { onRequest: function (id) { location.href = ROOT + 'anfrage/?maschine=' + id; } });
  }

  /* ---------- Maschinenseite: Fotogalerie ---------- */
  var gal = $('[data-gallery]');
  if (gal) {
    var main = $('[data-main]', gal), mainImg = main && $('img', main), mainCap = $('[data-main-cap]', gal), thumbs = $('[data-thumbs]', gal);
    if (thumbs && main) {
      thumbs.addEventListener('click', function (e) {
        var t = e.target.closest('[data-thumb]');
        if (!t) return;
        if (t._open) { t._open = false; return; } /* weiter an die Fotoansicht */
        e.stopPropagation();
        if (t.classList.contains('is-current')) return;
        $$('[data-thumb]', thumbs).forEach(function (b) {
          b.classList.toggle('is-current', b === t);
          if (b === t) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        var capText = t.getAttribute('data-cap');
        main.classList.add('is-loading');
        mainImg.onload = mainImg.onerror = function () { main.classList.remove('is-loading'); };
        mainImg.width = +t.getAttribute('data-w'); mainImg.height = +t.getAttribute('data-h');
        mainImg.srcset = t.getAttribute('data-srcset');
        mainImg.src = t.getAttribute('data-src');
        mainImg.alt = capText;
        main.setAttribute('aria-label', capText + ' – Foto vergrössern');
        if (mainCap) mainCap.textContent = capText.split(': ').slice(1).join(': ') || capText;
      });
      main.addEventListener('click', function () {
        var cur = $('[data-thumb].is-current', thumbs) || $('[data-thumb]', thumbs);
        if (cur) { cur._open = true; cur.click(); }
      });
    }
  }

  /* ---------- Maschinenseite: Preisrechner ---------- */
  var calc = $('[data-calc]');
  if (calc && K) {
    var cid = calc.getAttribute('data-calc'), n = 3;
    var outDays = $('[data-calc-days]', calc), outPrice = $('[data-calc-price]', calc), outSub = $('[data-calc-sub]', calc), tip = $('[data-calc-tip]', calc);
    var go = $('[data-calc-go]'), minus = $('[data-step="-1"]', calc), plus = $('[data-step="1"]', calc);
    var draw = function () {
      var e = K.estimate(cid, n), six = K.estimate(cid, K.CONFIG.longRentDays);
      outDays.textContent = days(n);
      outPrice.textContent = chf(e.net);
      outSub.textContent = n + ' × ' + chf(e.rate) + ', exkl. MwSt.';
      minus.disabled = n <= 1; plus.disabled = n >= 60;
      var cheaper = !e.long && six.net < e.net;
      tip.hidden = !cheaper;
      if (cheaper) tip.textContent = days(six.days) + ' kosten ' + chf(six.net) + ' und damit weniger als ' + days(n) + '.';
      if (go) go.href = ROOT + 'anfrage/?maschine=' + cid + '&tage=' + n;
    };
    calc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]'); if (!b) return;
      n = Math.max(1, Math.min(60, n + (+b.getAttribute('data-step'))));
      draw();
    });
    draw();
  }

  /* ---------- Maschinenseite: Unternavigation ---------- */
  var sub = $('[data-subnav]');
  if (sub) {
    var links = $$('a[href^="#"]', sub).filter(function (a) { return !a.classList.contains('btn'); });
    var secs = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var ticking = false;
    var spy = function () {
      ticking = false;
      var line = barH() + sub.offsetHeight + 40, cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-current', i === cur); });
      sub.classList.toggle('is-stuck', sub.getBoundingClientRect().top <= barH() + 2);
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* ---------- Preisrechner (Preise) ---------- */
  var pc = $('[data-pcalc]');
  if (pc && K) {
    var pr = $('[data-pc-days]', pc), pout = $('[data-pc-out]', pc), pgo = $('[data-pc-go]', pc), ptip = $('[data-pc="tip"]', pc);
    var pset = function (k, v) { var el = $('[data-pc="' + k + '"]', pc); if (el) el.textContent = v; };
    var pdraw = function () {
      var r = pc.querySelector('input[name="pc-m"]:checked'), id = r ? r.value : 'atj180', nd = +pr.value;
      var e = K.estimate(id, nd), six = K.estimate(id, K.CONFIG.longRentDays);
      pout.textContent = days(nd);
      pset('rate', chf(e.rate) + (e.long ? ' (ab ' + K.CONFIG.longRentDays + ' Tagen)' : ''));
      pset('net', chf(e.net));
      pset('vat', chf(e.vat, true));
      pset('gross', chf(e.gross, true));
      var cheaper = !e.long && six.net < e.net;
      ptip.hidden = !cheaper;
      if (cheaper) $('span', ptip).textContent = days(six.days) + ' kosten ' + chf(six.net) + ' und damit weniger als ' + days(nd) + '.';
      pgo.href = ROOT + 'anfrage/?maschine=' + id + '&tage=' + nd;
      fill(pr);
    };
    pc.addEventListener('input', pdraw);
    pc.addEventListener('change', pdraw);
    pdraw();
  }

  /* ---------- Mietanfrage ---------- */
  var form = $('[data-form]');
  if (form && window.KBooking && K) {
    var B = window.KBooking;
    var req = $('[data-req]'), thanks = $('[data-success]'), hint = $('[data-cal-hint]');
    var HINT = hint.textContent, pending = 0;
    var cal = B.calendar($('[data-calendar]'), { twoMonthsFrom: 560 });
    var bf = B.form(form, {
      calendar: cal, scrollOffset: barH() + 24,
      onSuccess: function (p) {
        $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + escHtml(p['Maschine'].split(' (')[0]) + '</b> vom ' + escHtml(p['Mietbeginn']) + ' bis ' + escHtml(p['Mietende']) +
          ' ist bei uns. Eine Bestätigung geht an ' + escHtml(p['email']) + '. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a>';
        req.hidden = true; thanks.hidden = false;
        $$('[data-progress] [data-step]').forEach(function (li) { li.classList.add('is-done'); });
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        thanks.focus({ preventScroll: true });
      }
    });
    $('[data-success-reset]').addEventListener('click', function () {
      bf.reset(); thanks.hidden = true; req.hidden = false; progress();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });

    /* Fortschritt oben */
    var progress = function () {
      var r = cal.get(), el = form.elements;
      var st = {
        maschine: !!form.querySelector('input[name="maschine"]:checked'),
        zeitraum: r.days > 0,
        uebergabe: el.einsatzort.value.trim().length >= 2,
        angaben: el.name.value.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.email.value.trim()) && el.telefon.value.replace(/[^\d+]/g, '').length >= 9 && el.datenschutz.checked
      };
      $$('[data-progress] [data-step]').forEach(function (li) { li.classList.toggle('is-done', !!st[li.getAttribute('data-step')]); });
    };
    form.addEventListener('input', progress);
    form.addEventListener('change', progress);

    /* Mietdauer aus dem Preisrechner: beim ersten Klick im Kalender eintragen */
    cal.el.addEventListener('bk:change', function (e) {
      var c = e.detail;
      if (pending > 1 && c.start && !c.complete) {
        var k = pending, end = new Date(c.start); pending = 0; hint.textContent = HINT;
        end.setDate(end.getDate() + k - 1);
        cal.set(c.start, end);
      } else if (c.complete) { pending = 0; hint.textContent = HINT; }
      progress();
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
    progress();
  }

  /* ---------- Kontaktformular ---------- */
  var cf = $('[data-contact]');
  if (cf && K) {
    var cfg = K.CONFIG, cst = $('[data-cstatus]'), cdone = $('[data-csuccess]'), cbtn = cf.querySelector('[type="submit"]');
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
        'Nachricht': cval('nachricht'), 'Gesendet von': location.href.split('#')[0]
      };
      var done = function () {
        $('[data-csuccess-text]').textContent = 'Wir melden uns so rasch wie möglich. Eine Bestätigung geht an ' + payload.email + '.';
        cf.hidden = true; cdone.hidden = false; cdone.focus({ preventScroll: true });
        cdone.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      };
      if (payload._honey) { done(); return; }
      var mailto = 'mailto:' + cfg.inquiryTo + '?cc=' + encodeURIComponent(cfg.inquiryCc) + '&subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(payload.Nachricht + '\n\n' + name + '\n' + payload.email + '\n' + payload.Telefon);
      cbtn.disabled = true; cf.classList.add('is-sending'); cbtn.setAttribute('aria-busy', 'true');
      var ctrl = window.AbortController ? new AbortController() : null;
      var timeout = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      fetch(cfg.formEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, j: j }; });
      }).then(function (r) {
        clearTimeout(timeout);
        if (!(r.ok && (r.j.success === true || r.j.success === 'true'))) throw new Error('Versand fehlgeschlagen');
        cf.classList.remove('is-sending'); cbtn.disabled = false; cbtn.removeAttribute('aria-busy');
        done();
      }).catch(function () {
        clearTimeout(timeout);
        cf.classList.remove('is-sending'); cbtn.disabled = false; cbtn.removeAttribute('aria-busy');
        status('error', 'Die Nachricht konnte gerade nicht gesendet werden. <a href="' + mailto + '">Per E-Mail-Programm senden</a> oder rufen Sie uns an: <a href="' + cfg.phoneHref + '">' + cfg.phone + '</a>.');
      });
    });
    $('[data-creset]').addEventListener('click', function () {
      cf.reset(); status('', ''); $$('.is-invalid', cf).forEach(clrErr);
      cdone.hidden = true; cf.hidden = false;
      var f0 = $('select, input', cf); if (f0) f0.focus();
    });
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  var rev = $$('[data-reveal]');
  if (rev.length) {
    if (reduce || !('IntersectionObserver' in window)) rev.forEach(function (n) { n.classList.add('is-in'); });
    else {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
      rev.forEach(function (n) { io.observe(n); });
    }
  }

  /* ---------- Leiste unten auf dem Handy ---------- */
  var bar = $('[data-callbar]'), foot = $('.ft');
  if (bar && foot) {
    var tk = false;
    var place = function () {
      tk = false;
      var hide = window.scrollY < 240 || foot.getBoundingClientRect().top < window.innerHeight - 20;
      bar.classList.toggle('is-hidden', hide);
    };
    window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(place); } }, { passive: true });
    place();
  }
})();
