// Verifikasi skala MENARA PASANG dari data, bukan dari klaim.
// Jalankan: node tools/verify.mjs  — keluar 1 bila ada lantai yang gagal.
import { SCALE, ROOMS, KEEPER_MEMORY, ROUTES } from '../game/src/data.js';
import { lateGameState, forecast, totalDebt } from '../game/src/engine.js';

const checks = [
  ['percobaan kunci 24x12x8', SCALE.lockAttempts, 2304],
  ['hotspot', SCALE.hotspots, 216],
  ['puzzle bernama', SCALE.puzzles, 144],
  ['rute 12x11', SCALE.routes, 132],
  ['jebakan bernama', SCALE.traps, 36],
  ['ingatan penjaga 9x24', SCALE.memories, 216],
  ['ending', SCALE.endings, 6],
  ['ruang', SCALE.rooms, 24],
  ['item', SCALE.items, 48],
  ['penjaga', SCALE.keepers, 9],
];
let failed = 0;
for (const [name, got, want] of checks) {
  const ok = got === want;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${got} (target ${want})`);
}
// Label hotspot harus kata kerja "USE X with Y", bukan nama polos.
const labels = ROOMS.flatMap((r) => r.hotspots.map((h) => h.label));
const verbLabels = labels.filter((l) => /^USE .+ with .+/.test(l)).length;
console.log(`${verbLabels === 216 ? 'PASS' : 'FAIL'} label hotspot kata kerja: ${verbLabels}/216`);
if (verbLabels !== 216) failed += 1;
// Rute tidak boleh ada yang dari simpul ke dirinya sendiri.
const selfRoutes = ROUTES.filter((r) => r.from === r.to).length;
console.log(`${selfRoutes === 0 ? 'PASS' : 'FAIL'} rute ke diri sendiri: ${selfRoutes}`);
if (selfRoutes !== 0) failed += 1;
// Ingatan tiap penjaga tepat 24 perbuatan spesifik.
const perKeeper = KEEPER_MEMORY.map((k) => k.deeds.length);
console.log(`${perKeeper.every((n) => n === 24) ? 'PASS' : 'FAIL'} ingatan per penjaga: ${perKeeper.join('/')}`);
if (!perKeeper.every((n) => n === 24)) failed += 1;
// Aritmetika cover: Solved 112/144, utang 6+12+18+0=36, forecast pinjam 9 menit di tingkat 5.
const s = lateGameState();
const f = forecast(s);
console.log(`cover Solved ${s.solved.size} of 144, utang total ${totalDebt(s)} (6+12+18+0), forecast ${f.clock} pinjam ${f.borrowMinutes} menit dari wing ${f.sourceWing}`);
if (s.solved.size !== 112 || totalDebt(s) !== 36) failed += 1;
console.log(failed === 0 ? 'SEMUA LANTAI SKALA LULUS' : `${failed} LANTAI GAGAL`);
process.exit(failed === 0 ? 0 : 1);
