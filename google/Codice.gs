/**
 * TARS – Diario di BOTO su Google Sheet.
 * Incollare in: Foglio Google > Estensioni > Apps Script. Poi eseguire setup() una volta
 * e pubblicare come app web (vedi google/LEGGIMI.md).
 *
 * Il foglio "Appunti" ha una riga per appunto. Si può modificare a mano categoria, tag e testo:
 * l'app riprende le modifiche alla sincronizzazione successiva. Cancellare una riga la toglie anche dall'app.
 *
 * Il foglio "Movimenti" (sezione Finanze) funziona allo stesso modo: una riga per spesa o entrata.
 * Le righe aggiunte a mano bastano di data, tipo e importo: l'id viene creato alla prima sincronizzazione.
 */
var SHEET = 'Appunti';
var COLS = ['id', 'quando', 'giorno', 'ora', 'categoria', 'tag', 'testo', 'fonte', 'aggiornato'];

/** Da eseguire una volta: crea il foglio e la chiave segreta (la trovi nel log). */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold');
    sh.setColumnWidth(7, 480);
  }
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('TOKEN')) p.setProperty('TOKEN', Utilities.getUuid().replace(/-/g, ''));
  Logger.log('Chiave segreta da incollare in TARS: ' + p.getProperty('TOKEN'));
}

function sheet_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET); }
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function okToken_(t) {
  var k = PropertiesService.getScriptProperties().getProperty('TOKEN');
  return k && t === k;
}
function rows_(sh) {
  var n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, COLS.length).getValues() : [];
}
function toNote_(r) {
  var q = r[1] instanceof Date ? r[1].toISOString() : String(r[1]);
  return { id: String(r[0]), at: q, cat: String(r[4]), tags: String(r[5]).split(/[,\s]+/).filter(String),
           text: String(r[6]), src: String(r[7]) };
}
function toRow_(n) {
  var d = new Date(n.at), tz = Session.getScriptTimeZone();
  return [n.id, n.at, Utilities.formatDate(d, tz, 'yyyy-MM-dd'), Utilities.formatDate(d, tz, 'HH:mm'),
          n.cat || '', (n.tags || []).join(', '), n.text || '', n.src || '', new Date().toISOString()];
}

/** Lettura: GET ?token=...  → { ok, notes: [...] } */
function doGet(e) {
  if (!okToken_(e.parameter.token)) return out_({ ok: false, error: 'chiave non valida' });
  return out_({ ok: true, notes: rows_(sheet_()).filter(function (r) { return r[0]; }).map(toNote_) });
}

/** Scrittura: POST { token, ops: [{op:'put', note:{...}} | {op:'del', id}] } */
function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'JSON non valido' }); }
  if (!okToken_(b.token)) return out_({ ok: false, error: 'chiave non valida' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (b.fin) return out_({ ok: true, fin: finSync_(b.fin.ops || []) });
    var sh = sheet_(), ids = rows_(sh).map(function (r) { return String(r[0]); }), done = 0;
    (b.ops || []).forEach(function (o) {
      var i = ids.indexOf(String(o.op === 'del' ? o.id : o.note && o.note.id));
      if (o.op === 'put' && o.note && o.note.id) {
        if (i < 0) { sh.appendRow(toRow_(o.note)); ids.push(String(o.note.id)); }
        else sh.getRange(i + 2, 1, 1, COLS.length).setValues([toRow_(o.note)]);
        done++;
      } else if (o.op === 'del' && i >= 0) {
        sh.deleteRow(i + 2); ids.splice(i, 1); done++;
      }
    });
    return out_({ ok: true, done: done });
  } finally { lock.releaseLock(); }
}

// ---------- Finanze: foglio "Movimenti" ----------
var FSHEET = 'Movimenti';
var FCOLS = ['id', 'data', 'tipo', 'importo', 'categoria', 'descrizione', 'fonte', 'creato'];

function finSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(FSHEET);
  if (!sh) {
    sh = ss.insertSheet(FSHEET);
    sh.appendRow(FCOLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, FCOLS.length).setFontWeight('bold');
    sh.getRange('B:B').setNumberFormat('dd/mm/yyyy');
    sh.getRange('D:D').setNumberFormat('#,##0.00');
    sh.setColumnWidth(6, 280);
  }
  return sh;
}
function finRows_(sh) {
  var n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, FCOLS.length).getValues() : [];
}
/** Un testo che inizia con = + - @ non deve diventare una formula. */
function finText_(v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function finToRow_(m) {
  var p = String(m.date).split('-');
  return [m.id, new Date(+p[0], p[1] - 1, +p[2], 12), m.k === 'in' ? 'entrata' : 'spesa', m.amt / 100,
          finText_(m.cat), finText_(m.desc), finText_(m.src), m.at || ''];
}
function finDate_(v, tz) {
  if (v instanceof Date) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
  var s = String(v).trim(), m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : s.slice(0, 10);
}
function finCents_(v) {
  if (typeof v === 'number') return Math.round(Math.abs(v) * 100);
  var s = String(v).replace(/[^\d.,]/g, '');
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  return Math.round(parseFloat(s) * 100) || 0;
}
/** Applica le modifiche dell'app e restituisce tutti i movimenti. */
function finSync_(ops) {
  var sh = finSheet_(), tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  var ids = finRows_(sh).map(function (r) { return String(r[0]); }), add = [];
  ops.forEach(function (o) {
    var id = String(o.id), i = ids.indexOf(id);
    if (o.op === 'put' && o.mov) {
      if (i >= 0) sh.getRange(i + 2, 1, 1, FCOLS.length).setValues([finToRow_(o.mov)]);
      else add.push(finToRow_(o.mov));
    } else if (o.op === 'del' && i >= 0) { sh.deleteRow(i + 2); ids.splice(i, 1); }
  });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, FCOLS.length).setValues(add);
  SpreadsheetApp.flush();
  var out = [];
  finRows_(sh).forEach(function (r, i) {
    var c = finCents_(r[3]);
    if (!c || !r[1]) return;
    if (!r[0]) { r[0] = Utilities.getUuid(); sh.getRange(i + 2, 1).setValue(r[0]); }
    out.push({ id: String(r[0]), date: finDate_(r[1], tz), k: /entrat/i.test(r[2]) ? 'in' : 'out', amt: c,
               cat: String(r[4]), desc: String(r[5]), src: String(r[6]),
               at: r[7] instanceof Date ? r[7].toISOString() : String(r[7]) });
  });
  return out;
}
