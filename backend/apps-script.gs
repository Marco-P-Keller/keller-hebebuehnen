/**
 * Keller Immo AG – Hebebühnen-Vermietung
 * Google Apps Script Web-App für die Formulare auf https://keller-hebebuehnen.ch/
 *
 *  - Mietanfrage (kind «anfrage») und Kontaktformular (kind «kontakt»)
 *  - Mail an Stefan, Kopie an Marco; «Antworten» geht direkt an den Kunden
 *  - Eingangsbestätigung an den Kunden; «Antworten» geht an Stefan
 *
 * Bereitstellen: Bereitstellen → Neue Bereitstellung → Web-App,
 *   Ausführen als: Ich, Zugriff: Jeder. Die /exec-URL in shared/data.js bei
 *   appsScriptUrl eintragen.
 * Nach Änderungen am Code: Bereitstellen → Bereitstellungen verwalten →
 *   Bearbeiten (Stift) → Version: Neue Version → Bereitstellen. Die URL bleibt.
 *
 * Vermietung nur an Firmen und Gewerbetreibende: Preise exkl. MwSt., bei der
 * Mietanfrage ist die Firma Pflicht.
 *
 * Schutz vor Missbrauch: Spam-Falle (honey), Prüfung aller Felder,
 * höchstens CONFIG.maxPerHour Sendungen pro Stunde, Reserve beim
 * Tageskontingent von Gmail. Die Bestätigung an den Kunden wiederholt
 * keinen frei eingegebenen Text ausser dem Namen.
 */
var CONFIG = {
  to: 'stefan@keller-holzbau.ch',
  cc: 'marco.p.keller@gmail.com',
  replyTo: 'stefan@keller-holzbau.ch',
  senderName: 'Keller Hebebühnen',
  company: 'Keller Immo AG',
  operator: 'Keller Holzbau AG',
  address: 'Wilerstrasse 82, 8370 Sirnach',
  phone: '071 966 26 11',
  phoneHref: 'tel:+41719662611',
  site: 'https://keller-hebebuehnen.ch/',
  logo: 'https://keller-hebebuehnen.ch/assets/keller-logo.png',
  maxPerHour: 30
};

var ANLIEGEN = ['Beratung zur passenden Bühne', 'Frage zu Preisen und Konditionen', 'Frage zu Lieferung und Transport', 'Allgemeine Frage'];
var C = { ink: '#1D1D1F', ink2: '#6E6E73', ink3: '#86868B', line: '#E8E8ED', grey: '#F5F5F7', rust: '#A03402' };

function doGet() {
  return json({ ok: true, service: 'keller-hebebuehnen' });
}

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.honey) return json({ success: true });

    var err = check(d);
    if (err) return json({ success: false, message: err });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var cache = CacheService.getScriptCache();
      var count = Number(cache.get('count') || 0);
      if (count >= CONFIG.maxPerHour) return json({ success: false, message: 'Zu viele Anfragen – bitte später erneut versuchen.' });
      if (MailApp.getRemainingDailyQuota() < 3) return json({ success: false, message: 'Tageskontingent erschöpft' });
      cache.put('count', String(count + 1), 3600);
    } finally {
      lock.releaseLock();
    }

    if (d.kind === 'kontakt') { contactOwner(d); contactCustomer(d); }
    else { inquiryOwner(d); inquiryCustomer(d); }
    return json({ success: true });
  } catch (x) {
    return json({ success: false, message: String(x && x.message || x) });
  }
}

/* ---------- Prüfung ---------- */
var LIMITS = { name: 80, firma: 120, email: 120, telefon: 40, einsatzort: 120, transport: 60, nachricht: 4000,
  machine: 40, brand: 40, type: 60, workHeight: 10, period: 40, start: 60, end: 60, days: 4,
  gross: 30, grossRate: 30, net: 30, netRate: 30, vat: 10, anliegen: 60, page: 300, consent: 4, kind: 10 };

function check(d) {
  for (var k in d) {
    if (typeof d[k] !== 'string' && typeof d[k] !== 'number') return 'Ungültiges Feld: ' + k;
    d[k] = String(d[k]).trim();
    if (d[k].length > (LIMITS[k] || 200)) return 'Eingabe zu lang: ' + k;
  }
  if (d.kind !== 'anfrage' && d.kind !== 'kontakt') return 'Unbekanntes Formular';
  if (d.consent !== 'ja') return 'Einwilligung fehlt';
  if (!d.name || d.name.length < 2) return 'Name fehlt';
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(d.email)) return 'E-Mail ungültig';
  var req = d.kind === 'kontakt'
    ? ['anliegen', 'nachricht']
    : ['machine', 'brand', 'type', 'workHeight', 'period', 'start', 'end', 'days', 'gross', 'net', 'netRate', 'vat', 'firma', 'telefon', 'einsatzort'];
  for (var i = 0; i < req.length; i++) if (!d[req[i]]) return 'Feld fehlt: ' + req[i];
  if (d.kind === 'kontakt' && ANLIEGEN.indexOf(d.anliegen) < 0) return 'Unbekanntes Anliegen';
  if (d.kind === 'anfrage' && !/^\d{1,3}$/.test(d.days)) return 'Mietdauer ungültig';
  if (d.page && !/^https:\/\/(keller-hebebuehnen\.ch|marco-p-keller\.github\.io)\//.test(d.page)) d.page = '';
  return null;
}

/* ---------- Mietanfrage ---------- */
function inquiryOwner(d) {
  var tel = telHref(d.telefon);
  var reply = 'mailto:' + d.email + '?subject=' + encodeURIComponent('Ihre Anfrage ' + d.brand + ' ' + d.machine + ' (' + d.period + ')');
  var html = shell('Neue Anfrage: ' + d.brand + ' ' + d.machine + ', ' + d.period + ', ' + (d.firma || d.name),
    card(head('Neue Mietanfrage über die Website', d.brand + ' ' + d.machine,
      esc(d.start) + ' – ' + esc(d.end) + '<br>' + esc(daysText(d.days)) + ' · ' + esc(d.type) + ', ' + esc(d.workHeight) + ' m Arbeitshöhe') + price(d)) +
    card(title('Kunde') + rows([
      ['Name', d.name], ['Firma', d.firma], ['Telefon', link(tel, d.telefon), true], ['E-Mail', link('mailto:' + d.email, d.email), true],
      ['Einsatzort', d.einsatzort], ['Übergabe', d.transport], ['Nachricht', d.nachricht]
    ]) + '<div style="margin-top:18px;">' + button(tel, 'Kunde anrufen', true) + button(reply, 'Per E-Mail antworten') + '</div>') +
    card(small('Der Kunde hat automatisch eine Eingangsbestätigung erhalten. Einwilligung zur Übermittlung der Angaben: erteilt. ' +
      'Gesendet am ' + esc(now()) + ' Uhr' + (d.page ? ' von ' + esc(d.page) : '') + '.')));
  var text = 'Neue Mietanfrage über die Website\n\n' +
    'Hebebühne: ' + d.brand + ' ' + d.machine + ' (' + d.type + ', ' + d.workHeight + ' m Arbeitshöhe)\n' +
    'Zeitraum: ' + d.start + ' – ' + d.end + ' (' + daysText(d.days) + ')\n' +
    'Richtpreis: ' + d.net + ' exkl. MwSt. (' + d.days + ' × ' + d.netRate + '), inkl. ' + d.vat + ' MwSt. ' + d.gross + ', ohne Treibstoff und Transport\n\n' +
    'Name: ' + d.name + '\nFirma: ' + (d.firma || '–') + '\nTelefon: ' + d.telefon + '\nE-Mail: ' + d.email + '\n' +
    'Einsatzort: ' + d.einsatzort + '\nÜbergabe: ' + (d.transport || '–') + '\nNachricht: ' + (d.nachricht || '–') + '\n\n' +
    'Einwilligung zur Übermittlung: erteilt\nGesendet am ' + now() + ' Uhr' + (d.page ? ' von ' + d.page : '');
  MailApp.sendEmail({
    to: CONFIG.to, cc: CONFIG.cc, replyTo: d.email, name: CONFIG.senderName,
    subject: 'Anfrage ' + d.brand + ' ' + d.machine + ' · ' + d.period + ' · ' + (d.firma || d.name),
    htmlBody: html, body: text
  });
}

function inquiryCustomer(d) {
  var html = shell('Ihre Anfrage für die ' + d.brand + ' ' + d.machine + ' ist bei uns eingegangen.',
    card(head('Ihre Anfrage ist bei uns', 'Guten Tag ' + d.name,
      'Vielen Dank für Ihre Anfrage. Wir prüfen die Verfügbarkeit und melden uns so rasch wie möglich mit einer Offerte bei Ihnen.')) +
    card(title('Ihre Anfrage') + rows([
      ['Hebebühne', d.brand + ' ' + d.machine], ['Zeitraum', d.start + ' – ' + d.end + ' (' + daysText(d.days) + ')'],
      ['Einsatzort', d.einsatzort], ['Übergabe', d.transport]
    ]) + price(d) +
      '<div style="margin-top:14px;">' + small('Diese E-Mail bestätigt den Eingang Ihrer Anfrage und ist noch keine Reservation. Reserviert ist die Bühne erst, wenn Sie unsere Offerte bestätigen.') + '</div>') +
    card(title('Fragen?') + '<div style="font-size:15px;line-height:22px;color:' + C.ink2 + ';margin:4px 0 16px;">Antworten Sie einfach auf diese E-Mail oder rufen Sie uns an.</div>' +
      button(CONFIG.phoneHref, CONFIG.phone + ' anrufen', true) + button(CONFIG.site, 'Website öffnen')));
  var text = 'Guten Tag ' + d.name + '\n\nVielen Dank für Ihre Anfrage. Wir prüfen die Verfügbarkeit und melden uns so rasch wie möglich mit einer Offerte bei Ihnen.\n\n' +
    'Hebebühne: ' + d.brand + ' ' + d.machine + '\nZeitraum: ' + d.start + ' – ' + d.end + ' (' + daysText(d.days) + ')\n' +
    'Einsatzort: ' + d.einsatzort + '\nÜbergabe: ' + (d.transport || '–') + '\n' +
    'Richtpreis: ' + d.net + ' exkl. MwSt. (inkl. ' + d.vat + ' MwSt. ' + d.gross + '), ohne Treibstoff und Transport\n\n' +
    'Diese E-Mail bestätigt den Eingang Ihrer Anfrage und ist noch keine Reservation. Reserviert ist die Bühne erst, wenn Sie unsere Offerte bestätigen.\n\n' +
    footerText();
  MailApp.sendEmail({
    to: d.email, replyTo: CONFIG.replyTo, name: CONFIG.senderName,
    subject: 'Ihre Anfrage: ' + d.brand + ' ' + d.machine + ' · ' + d.period,
    htmlBody: html, body: text
  });
}

/* ---------- Kontaktformular ---------- */
function contactOwner(d) {
  var tel = d.telefon ? telHref(d.telefon) : '';
  var reply = 'mailto:' + d.email + '?subject=' + encodeURIComponent('Ihre Nachricht: ' + d.anliegen);
  var html = shell('Neue Nachricht: ' + d.anliegen + ', ' + (d.firma || d.name),
    card(head('Neue Nachricht über die Website', d.anliegen, '') +
      '<div style="font-size:16px;line-height:24px;margin-top:14px;">' + esc(d.nachricht) + '</div>') +
    card(title('Absender') + rows([
      ['Name', d.name], ['Firma', d.firma], ['Telefon', tel ? link(tel, d.telefon) : '', true], ['E-Mail', link('mailto:' + d.email, d.email), true]
    ]) + '<div style="margin-top:18px;">' + button(reply, 'Per E-Mail antworten', true) + (tel ? button(tel, 'Anrufen') : '') + '</div>') +
    card(small('Der Absender hat automatisch eine Eingangsbestätigung erhalten. Einwilligung zur Übermittlung der Angaben: erteilt. ' +
      'Gesendet am ' + esc(now()) + ' Uhr' + (d.page ? ' von ' + esc(d.page) : '') + '.')));
  var text = 'Neue Nachricht über die Website\n\nAnliegen: ' + d.anliegen + '\n\n' + d.nachricht + '\n\n' +
    'Name: ' + d.name + '\nFirma: ' + (d.firma || '–') + '\nTelefon: ' + (d.telefon || '–') + '\nE-Mail: ' + d.email + '\n\n' +
    'Einwilligung zur Übermittlung: erteilt\nGesendet am ' + now() + ' Uhr' + (d.page ? ' von ' + d.page : '');
  MailApp.sendEmail({
    to: CONFIG.to, cc: CONFIG.cc, replyTo: d.email, name: CONFIG.senderName,
    subject: 'Kontakt Website: ' + d.anliegen + ' · ' + (d.firma || d.name),
    htmlBody: html, body: text
  });
}

function contactCustomer(d) {
  var html = shell('Ihre Nachricht ist bei uns eingegangen.',
    card(head('Ihre Nachricht ist bei uns', 'Guten Tag ' + d.name,
      'Vielen Dank für Ihre Nachricht zum Thema «' + esc(d.anliegen) + '». Wir melden uns so rasch wie möglich bei Ihnen.')) +
    card(title('Fragen?') + '<div style="font-size:15px;line-height:22px;color:' + C.ink2 + ';margin:4px 0 16px;">Antworten Sie einfach auf diese E-Mail oder rufen Sie uns an.</div>' +
      button(CONFIG.phoneHref, CONFIG.phone + ' anrufen', true) + button(CONFIG.site, 'Website öffnen')));
  var text = 'Guten Tag ' + d.name + '\n\nVielen Dank für Ihre Nachricht zum Thema «' + d.anliegen + '». Wir melden uns so rasch wie möglich bei Ihnen.\n\n' + footerText();
  MailApp.sendEmail({
    to: d.email, replyTo: CONFIG.replyTo, name: CONFIG.senderName,
    subject: 'Ihre Nachricht an Keller Hebebühnen',
    htmlBody: html, body: text
  });
}

/* ---------- Bausteine ---------- */
function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '<br>');
}

function now() { return Utilities.formatDate(new Date(), 'Europe/Zurich', 'dd.MM.yyyy, HH:mm'); }
function daysText(n) { return Number(n) === 1 ? '1 Miettag' : n + ' Miettage'; }
function telHref(t) { var n = String(t).replace(/[^\d+]/g, ''); if (/^0\d{9}$/.test(n)) n = '+41' + n.slice(1); return 'tel:' + n; }
function footerText() { return 'Freundliche Grüsse\n' + CONFIG.company + ' – Hebebühnen-Vermietung\n' + CONFIG.operator + ', ' + CONFIG.address + '\nTel. ' + CONFIG.phone + ' · ' + CONFIG.site; }

function shell(preheader, inner) {
  return '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"></head>' +
    '<body style="margin:0;padding:0;background:' + C.grey + ';">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">' + esc(preheader) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.grey + ';"><tr><td align="center" style="padding:28px 12px;">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;font-family:-apple-system,BlinkMacSystemFont,\'Helvetica Neue\',Helvetica,Arial,sans-serif;color:' + C.ink + ';">' +
    '<tr><td style="padding:4px 4px 18px;"><img src="' + CONFIG.logo + '" width="120" alt="KELLER" style="display:block;width:120px;height:auto;border:0;"></td></tr>' +
    inner +
    '<tr><td style="padding:20px 6px 6px;font-size:12px;line-height:18px;color:' + C.ink3 + ';">' + esc(CONFIG.company) + ' – Hebebühnen-Vermietung<br>' +
    esc(CONFIG.operator + ', ' + CONFIG.address) + '<br><a href="' + CONFIG.phoneHref + '" style="color:' + C.ink3 + ';">' + CONFIG.phone + '</a> · ' +
    '<a href="' + CONFIG.site + '" style="color:' + C.ink3 + ';">keller-hebebuehnen.ch</a></td></tr>' +
    '</table></td></tr></table></body></html>';
}

function card(inner) {
  return '<tr><td style="background:#ffffff;border-radius:18px;padding:26px 26px 24px;">' + inner + '</td></tr>' +
    '<tr><td style="height:12px;line-height:12px;font-size:0;">&nbsp;</td></tr>';
}

function head(kicker, big, sub) {
  return '<div style="font-size:13px;line-height:18px;font-weight:bold;color:' + C.rust + ';">' + esc(kicker) + '</div>' +
    '<div style="font-size:26px;line-height:31px;font-weight:bold;margin-top:6px;">' + esc(big) + '</div>' +
    (sub ? '<div style="font-size:16px;line-height:23px;color:' + C.ink2 + ';margin-top:8px;">' + sub + '</div>' : '');
}

function title(t) { return '<div style="font-size:18px;line-height:24px;font-weight:bold;margin-bottom:4px;">' + esc(t) + '</div>'; }
function small(t) { return '<div style="font-size:13px;line-height:19px;color:' + C.ink2 + ';">' + t + '</div>'; }
function link(href, label) { return '<a href="' + esc(href) + '" style="color:' + C.rust + ';text-decoration:none;">' + esc(label) + '</a>'; }

function price(d) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr><td style="background:' + C.grey + ';border-radius:12px;padding:14px 16px;">' +
    '<div style="font-size:12px;line-height:16px;color:' + C.ink2 + ';">Richtpreis exkl. MwSt.</div>' +
    '<div style="font-size:24px;line-height:30px;font-weight:bold;">' + esc(d.net) + '</div>' +
    '<div style="font-size:12px;line-height:17px;color:' + C.ink2 + ';">' + esc(d.days) + ' × ' + esc(d.netRate) + ' · inkl. ' + esc(d.vat) + ' MwSt. ' + esc(d.gross) + ' · ohne Treibstoff und Transport</div>' +
    '</td></tr></table>';
}

function rows(list) {
  var h = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:21px;">';
  list.forEach(function (r) {
    if (!r[1] || r[1] === '–') return;
    h += '<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid ' + C.line + ';color:' + C.ink2 + ';width:34%;vertical-align:top;">' + esc(r[0]) + '</td>' +
      '<td style="padding:10px 0;border-bottom:1px solid ' + C.line + ';vertical-align:top;">' + (r[2] ? r[1] : esc(r[1])) + '</td></tr>';
  });
  return h + '</table>';
}

function button(href, label, primary) {
  return '<a href="' + esc(href) + '" style="display:inline-block;background:' + (primary ? C.rust : C.grey) + ';color:' + (primary ? '#ffffff' : C.ink) +
    ';text-decoration:none;font-weight:bold;font-size:15px;line-height:20px;padding:12px 20px;border-radius:999px;margin:0 8px 8px 0;">' + esc(label) + '</a>';
}
