/* Version 14 – «Weniger». Menüleiste, Fotoansicht, Anfrage. */
(function () {
  'use strict';

  var d = document, K = window.KELLER, T = window.KKit, B = window.KBooking;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  T.lightbox();

  /* Leiste oben: Trennlinie erst beim Scrollen */
  var nav = $('[data-nav]');
  function stuck() { nav.classList.toggle('is-stuck', window.scrollY > 4); }
  window.addEventListener('scroll', stuck, { passive: true }); stuck();

  /* Anfrage */
  var form = $('[data-form]'), thanks = $('[data-success]'), section = $('#anfrage');
  var cal = B.calendar($('[data-calendar]'), { twoMonthsFrom: 600 });
  var bf = B.form(form, {
    calendar: cal, scrollOffset: 90,
    onSuccess: function (p) {
      $('[data-success-text]').innerHTML = 'Ihre Anfrage für die <b>' + p['Maschine'].split(' (')[0] + '</b> vom ' + p['Mietbeginn'] + ' bis ' + p['Mietende'] +
        ' ist bei uns. Wir melden uns mit der Offerte. Fragen? <a href="' + K.CONFIG.phoneHref + '">' + K.CONFIG.phone + '</a>';
      form.hidden = true; thanks.hidden = false;
      T.scrollToEl(section, 48); thanks.focus({ preventScroll: true });
    }
  });
  $('[data-success-reset]').addEventListener('click', function () { bf.reset(); thanks.hidden = true; form.hidden = false; });

  /* «Anfragen» bei einer Bühne: Bühne vorwählen, zum Formular */
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-request]'); if (!b) return;
    if (form.hidden) { thanks.hidden = true; form.hidden = false; }
    bf.selectMachine(b.getAttribute('data-request'));
    T.scrollToEl(section, 48);
  });
})();
