# Catatan untuk Claude / Claude Code

Flop Cash adalah satu file `site/index.html` (HTML+CSS+JS tanpa framework) plus PWA (`site/manifest.webmanifest`, `site/sw.js`).

## Aturan saat mengubah
- Semua UI dan logika ada di `site/index.html`. Pertahankan gaya dotmedia: font Inter, biru `#0a63d6`, gradasi merah `#ff453a` → biru, kartu putih/kaca, bahasa Indonesia.
- Setiap perubahan isi `site/`, **naikkan `VERSION` di `site/sw.js`** (mis. `flopcash-v2`) supaya HP mengambil versi baru.
- Jangan ubah bentuk data yang sudah tersimpan (key localStorage `dm-arsip-v1`, `fc-queue-v1`, `fc-sync-v1`; koleksi `tx, jobs, tasks, notes, goals, news`, dokumen `cfg`). Kalau perlu, tambahkan field baru yang opsional.
- Transaksi: `{id,type:'in'|'out'|'move',amount,date:'YYYY-MM-DD',note,at, source+alloc (in) | pocket+cat (out) | from+to (move)}`.
- Sinkron: `put/drop` → antrean `queue` → POST ke Apps Script `{token, ops:[{op:'put'|'del',coll,id,data}]}`; GET mengembalikan `{ok,items,cfg,news,sheetUrl}`. Kalau `apps-script/Code.gs` diubah, pengguna harus men-deploy ulang (Deploy › Kelola deployment › versi baru).
- Jangan pernah menaruh token, URL web app, atau data keuangan pengguna di repo.
- `capacitor.config.json` + `.github/workflows/apk.yml` membangun APK pembungkus; APK hanya perlu dibangun ulang kalau nama, ikon, atau URL berubah.
- Saran keuangan di aplikasi bersifat edukasi: jangan menambahkan sinyal beli/jual.

## Cek cepat sebelum push
`node --check` pada isi `<script>` di `site/index.html`, lalu buka di browser dan coba tombol + (catat cepat).
