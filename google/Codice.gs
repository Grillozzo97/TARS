/**
 * TARS – Diario di BOTO su Google Sheet.
 * Incollare in: Foglio Google > Estensioni > Apps Script. Poi eseguire setup() una volta
 * e pubblicare come app web (vedi google/LEGGIMI.md).
 *
 * Il foglio "Appunti" ha una riga per appunto. Si può modificare a mano categoria, tag e testo:
 * l'app riprende le modifiche alla sincronizzazione successiva. Cancellare una riga la toglie anche dall'app.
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
