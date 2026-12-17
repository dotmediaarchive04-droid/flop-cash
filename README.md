# Flop Cash

Aplikasi arsip harian pribadi untuk keuangan, kampus, dan job **dotmedia**. Setiap uang masuk langsung dibagi ke kantong (Harian, Tabungan, Investasi, Bebas, Operasional dotmedia, Cadangan pajak), lalu status anggaran bulanan ditampilkan sebagai **Seimbang / Waspada / Over budget**.

- Aplikasi: https://dotmediaarchive04-droid.github.io/flop-cash/
- APK Android: tab **Releases** › *Flop Cash APK terbaru* › `FlopCash.apk`

## Cara kerja update
```
Claude / Claude Code ubah kode di folder site/  →  push ke main
  →  GitHub Actions deploy ke GitHub Pages
  →  Flop Cash di HP (PWA atau APK) memuat versi baru saat dibuka
```
APK hanya pembungkus yang membuka situs di atas, jadi tidak perlu dipasang ulang untuk update biasa.

## Data
Data tersimpan di HP (offline tetap jalan) dan disinkron ke Google Sheet milikmu lewat Google Apps Script (`apps-script/Code.gs`). Sheet punya tab:
- `_data` — penyimpanan mentah (satu baris per item, JSON)
- `Transaksi` — tabel rapi untuk dibaca, Excel, Looker Studio, dan Claude
- `News` — kabar keuangan harian yang diisi tugas terjadwal Claude

Token rahasia hanya ada di Apps Script dan di HP. **Jangan pernah commit token ke repo ini.**

## Pasang di HP
1. Buka URL aplikasi di Chrome Android › menu ⋮ › **Instal aplikasi** (paling disarankan, update otomatis), atau
2. Unduh `FlopCash.apk` dari Releases dan pasang (izinkan "sumber tidak dikenal").
