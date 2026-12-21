// MENARA PASANG — penyerahan entry escape room (Node 22, pustaka standar saja).
//
// Game-nya sendiri tinggal di folder game/ di samping berkas ini: halaman
// statis yang dibuka browser desktop secara offline, tanpa permintaan
// jaringan. Tugas program ini sempit dan membosankan dengan sengaja:
// menyalin game/ dan screenshots/ ke folder keluaran, lalu menulis
// dossier.json memakai buildDossier dari vendor/makefun-game.ts supaya
// ringkasan yang dibaca juri persis sama dengan yang dihitung penilai.
//
// Di luar kontainer penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Catatan yang kupelajari dari edisi-edisi sebelumnya dan kupegang di sini:
// - Semua jalur dihitung dari lokasi berkas ini (import.meta.url), bukan
//   dari direktori kerja, jadi program jalan dari cwd mana pun.
// - Folder keluaran tidak pernah dihapus; ia dibuat bila belum ada dan
//   isinya ditimpa seperlunya. Menghapus folder yang mungkin sedang
//   dipasang (mount) oleh penilai adalah cara klasik menggagalkan run.
// - Batas-batas dossier mengikuti caps penilai: teks 160 KiB, maksimal
//   4 screenshot masing-masing 256 KiB, game/ maksimal 993 entri dan
//   48 MiB. Melewati salah satunya berarti entry ditolak sebelum dinilai.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(sourceName: string): void {
  const source = join(repoRoot, sourceName);
  if (!existsSync(source)) {
    throw new Error(`folder ${sourceName}/ tidak ditemukan di samping main.ts`);
  }
  mkdirSync(join(outputDir, sourceName), { recursive: true });
  cpSync(source, join(outputDir, sourceName), { recursive: true });
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyInto('game');
  copyInto('screenshots');
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const kib = (Buffer.byteLength(dossier) / 1024).toFixed(1);
  console.log(`MENARA PASANG: game/ + screenshots/ disalin, dossier.json ${kib} KiB tertulis.`);
  console.log('Skala: 2.304 percobaan kunci · 216 hotspot · 144 puzzle · 132 rute · 36 jebakan · 9 penjaga mengingat 216 perbuatan · 6 ending');
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier ditolak: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
