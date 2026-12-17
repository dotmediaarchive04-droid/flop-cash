/**
 * Flop Cash — database di Google Sheet.
 * Cara pakai: buka Sheet "Flop Cash — Database" › Ekstensi › Apps Script,
 * hapus isi Code.gs, tempel file ini, isi TOKEN, lalu Deploy › Deployment baru
 * › jenis "Aplikasi web", Jalankan sebagai: Saya, Yang memiliki akses: Siapa saja.
 * Salin URL yang berakhiran /exec ke Flop Cash (tab Uang › Sambungkan Google Sheet).
 */
const TOKEN = 'GANTI_DENGAN_TOKEN_RAHASIA'; // jangan dibagikan; jangan di-commit ke GitHub
const COLLS = ['tx', 'jobs', 'tasks', 'notes', 'goals', 'cfg'];
const NEWS_HEAD = ['id', 'date', 'kind', 'title', 'body', 'impact', 'source', 'url'];
const POCKET = {harian: 'Harian', tabungan: 'Tabungan', investasi: 'Investasi', main: 'Bebas', dotmedia: 'Operasional dotmedia', pajak: 'Cadangan pajak'};
const SRC = {job: 'Job dotmedia', saku: 'Uang saku', lain: 'Lainnya'};

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    if (head) { s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1); }
    if (name === '_data') s.getRange('A:B').setNumberFormat('@');
    if (name === 'News') s.getRange('A:B').setNumberFormat('@');
  }
  return s;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  if (String(e.parameter.token || '') !== TOKEN) return out_({ok: false, error: 'Token salah'});
  const d = sheet_('_data', ['coll', 'id', 'json', 'updated']);
  const n = d.getLastRow() - 1, items = {}; let cfg = null;
  COLLS.forEach(c => { if (c !== 'cfg') items[c] = []; });
  if (n > 0) d.getRange(2, 1, n, 3).getValues().forEach(r => {
    try { const v = JSON.parse(r[2]); if (r[0] === 'cfg') cfg = v; else if (items[r[0]]) items[r[0]].push(v); } catch (x) {}
  });
  const ns = sheet_('News', NEWS_HEAD), nn = ns.getLastRow() - 1, news = [];
  if (nn > 0) ns.getRange(2, 1, nn, NEWS_HEAD.length).getValues().forEach(r => {
    if (!r[0]) return; const o = {}; NEWS_HEAD.forEach((h, i) => o[h] = r[i] instanceof Date ? Utilities.formatDate(r[i], 'Asia/Jakarta', 'yyyy-MM-dd') : String(r[i])); news.push(o);
  });
  return out_({ok: true, items, cfg, news: news.slice(-30), sheetUrl: SpreadsheetApp.getActive().getUrl()});
}

function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ok: false, error: 'Data tidak valid'}); }
  if (String(b.token || '') !== TOKEN) return out_({ok: false, error: 'Token salah'});
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = sheet_('_data', ['coll', 'id', 'json', 'updated']);
    const n = d.getLastRow() - 1, idx = {};
    if (n > 0) d.getRange(2, 1, n, 2).getValues().forEach((r, i) => idx[r[0] + '|' + r[1]] = i + 2);
    const del = [];
    (b.ops || []).forEach(op => {
      if (COLLS.indexOf(op.coll) < 0) return;
      const k = op.coll + '|' + String(op.id);
      if (op.op === 'put') {
        const row = [op.coll, String(op.id), JSON.stringify(op.data), new Date()];
        if (idx[k]) d.getRange(idx[k], 1, 1, 4).setValues([row]);
        else { d.appendRow(row); idx[k] = d.getLastRow(); }
      } else if (op.op === 'del' && idx[k]) { del.push(idx[k]); delete idx[k]; }
    });
    del.sort((a, b) => b - a).forEach(r => d.deleteRow(r));
    rebuildViews_(d);
    return out_({ok: true});
  } finally { lock.releaseLock(); }
}

/** Tab "Transaksi" yang enak dibaca manusia, Excel, Looker Studio, dan Claude. */
function rebuildViews_(d) {
  const n = d.getLastRow() - 1, tx = [];
  if (n > 0) d.getRange(2, 1, n, 3).getValues().forEach(r => { if (r[0] === 'tx') try { tx.push(JSON.parse(r[2])); } catch (x) {} });
  tx.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0));
  const head = ['Tanggal', 'Jenis', 'Keterangan', 'Kategori / sumber', 'Kantong', 'Nominal', 'Harian', 'Tabungan', 'Investasi', 'Bebas', 'Operasional dotmedia', 'Cadangan pajak', 'ID'];
  const rows = tx.map(t => { const a = t.alloc || {}; return [
    t.date, {in: 'Masuk', out: 'Keluar', move: 'Pindah'}[t.type] || t.type,
    t.note || (t.type === 'in' ? SRC[t.source] : t.type === 'out' ? t.cat : 'Pindah kantong'),
    t.type === 'in' ? (SRC[t.source] || '') : t.type === 'out' ? (t.cat || '') : '',
    t.type === 'out' ? POCKET[t.pocket] : t.type === 'move' ? POCKET[t.from] + ' → ' + POCKET[t.to] : '',
    t.type === 'out' ? -t.amount : t.type === 'in' ? t.amount : 0,
    a.harian || 0, a.tabungan || 0, a.investasi || 0, a.main || 0, a.dotmedia || 0, a.pajak || 0, t.id]; });
  const s = sheet_('Transaksi', head);
  if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, head.length).clearContent();
  if (rows.length) { s.getRange(2, 1, rows.length, head.length).setValues(rows); s.getRange(2, 6, rows.length, 7).setNumberFormat('#,##0'); }
}

/** Jalankan sekali dari editor untuk membuat semua tab. */
function setup() { sheet_('_data', ['coll', 'id', 'json', 'updated']); sheet_('News', NEWS_HEAD); rebuildViews_(sheet_('_data')); }
