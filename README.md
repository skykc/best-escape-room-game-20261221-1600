# MENARA PASANG — pinjam menit dari ruang lain, pasang menghapus petunjukmu: 2.304 percobaan kunci, 216 hotspot, 144 puzzle, 132 rute, 36 jebakan

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/skykc/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/skykc/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Escape room menara mercusuar di muara sungai Nusantara yang perlahan
tenggelam oleh pasang. Verb intinya bukan sekadar klik hotspot mencari
kunci: kau **meminjam menit dari ruangan lain** — menunda banjir di
ruangan ini dengan mempercepat banjir di ruangan sumber. Setiap pinjaman
tercatat di ledger utang waktu dan diingat penjaga ruangan sumber.
Sementara itu **JAM PASANG** berdetak: tiap siklus, ruangan terendah
kebanjiran dan satu petunjuk kapur yang sudah kau temukan **terhapus,
disebut namanya**. Menang = mencapai Lonceng Puncak dan membunyikannya
sebelum pasang menelan lantai dasar; 6 ending menurut utang waktu dan
siapa yang diselamatkan.

## Skala (terhitung dari data, `node tools/verify.mjs`)

- 2.304 percobaan kunci (24 ruang × 12 jenis puzzle × 8 kondisi pasang)
- 216 hotspot berlabel kata kerja "USE X with Y"
- 144 puzzle bernama, progres "Solved X of 144"
- 132 rute berarah di peta 12 simpul
- 36 jebakan bernama berakibat berangka
- 48 kunci/item, inventory + IN HAND
- 9 penjaga NPC mengingat total 216 perbuatan ("REMEMBERS N THINGS YOU DID")
- 6 ending bernama

Contoh aritmetika yang tutup: cover menunjukkan Solved 112 of 144,
utang per wing 6 + 12 + 18 + 0 = 36 menit, dan forecast "Pasang
berikutnya 04:12" dengan pilihan pinjam 9 menit (utang wing sumber naik
persis 9) versus biarkan terhapus (tulis ulang 2 giliran + 1 kapur).

## Cara main

Buka `game/index.html` di browser desktop (offline, tanpa jaringan).
Klik hotspot berlabel kata kerja, keypad, dan dial pasang; tombol panah
berpindah ruang; `B` pinjam menit, `E` biarkan petunjuk terhapus,
`C` codex, `L` ledger utang, `Esc` kembali, angka 1–9 memasukkan kode.
Petunjuk kapur tersembunyi di depan mata di dinding tiap ruang — baca
sebelum pasang menghapusnya.

## Struktur

- `main.ts` — menyerahkan `game/` + `screenshots/` dan menulis `dossier.json`
- `game/` — game statis (index.html + modul ES di `game/src/`)
- `screenshots/` — 4 frame render nyata game (`?shot=cover|play|codex|ledger`)
- `tools/verify.mjs` — verifikasi hitungan skala dari data
- `vendor/makefun-game.ts` — pustaka kit make.fun, disalin apa adanya

Jalankan penyerahan lokal: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

Lisensi MIT.

Entered on [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600?ref=6en97dxm)
