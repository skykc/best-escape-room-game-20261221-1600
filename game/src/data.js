// MENARA PASANG — data dunia: 24 ruang, 12 jenis puzzle, 8 kondisi pasang.
// Semua angka skala dihitung dari tabel ini oleh tools/verify.mjs dan oleh
// panel codex di dalam game, bukan ditulis sebagai klaim kosong.

export const WINGS = [
  { id: 'karang', name: 'Sayap Karang', short: 'KARANG', hue: '#2e6f8e', modifier: 'karang tajam: langkah basah melukai −2 menit', keeper: 'Pak Darma' },
  { id: 'arsip', name: 'Sayap Arsip', short: 'ARSIP', hue: '#8e6f2e', modifier: 'kertas basah: petunjuk kapur luntur 2x lebih cepat', keeper: 'Bu Sinta' },
  { id: 'mesin', name: 'Sayap Mesin', short: 'MESIN', hue: '#7a4a8e', modifier: 'uap panas: katup terbuka menambah +1 tingkat air', keeper: 'Pak Bimo' },
  { id: 'lonceng', name: 'Sayap Lonceng', short: 'LONCENG', hue: '#b08a2e', modifier: 'gema lonceng: kode bunyi terbaca dari dua ruang jauhnya', keeper: 'Nyai Laras' },
];

export const ROOM_NAMES = [
  // Sayap Karang (lantai terendah, banjir duluan)
  'Dermaga Karang', 'Gudang Tali Basah', 'Bilik Jaring', 'Tangga Lumut', 'Ruang Jangkar', 'Lorong Kerang',
  // Sayap Arsip
  'Arsip Bawah', 'Bilik Peta Kuning', 'Ruang Cap Lilin', 'Galeri Foto Penjaga', 'Bilik Surat Badai', 'Tangga Indeks',
  // Sayap Mesin
  'Ruang Katup Utama', 'Bilik Roda Gigi', 'Dapur Uap', 'Ruang Pompa Tangan', 'Bilik Minyak Lentera', 'Menara Pipa',
  // Sayap Lonceng
  'Bilik Tali Lonceng', 'Ruang Jam Pasang', 'Galeri Angin', 'Bilik Merpati Pos', 'Teras Sinyal', 'Lonceng Puncak',
];

export const PUZZLE_TYPES = [
  { id: 'lonceng', name: 'Kode Lonceng', verb: 'RING', clue: 'urutan lonceng 3-1-4' },
  { id: 'cermin', name: 'Cermin Pasang', verb: 'ANGLE', clue: 'sudut cermin 45° ke lentera' },
  { id: 'timbangan', name: 'Timbangan Air', verb: 'WEIGH', clue: 'ember kiri 7 liter, kanan 4' },
  { id: 'katup', name: 'Roda Katup', verb: 'TURN', clue: 'katup merah dua putaran searah jarum' },
  { id: 'bendera', name: 'Sandi Bendera', verb: 'RAISE', clue: 'bendera kuning di atas biru' },
  { id: 'magnet', name: 'Kunci Magnet', verb: 'DRAG', clue: 'magnet menyeret kunci di balik kaca' },
  { id: 'lentera', name: 'Urutan Lentera', verb: 'LIGHT', clue: 'nyalakan lentera timur dulu' },
  { id: 'bintang', name: 'Peta Bintang', verb: 'TRACE', clue: 'tiga bintang sejajar di atas muara' },
  { id: 'pipa', name: 'Tekanan Pipa', verb: 'PUMP', clue: 'tekanan aman di angka 6' },
  { id: 'bayangan', name: 'Bayangan Jam', verb: 'READ', clue: 'bayangan jatuh di angka IX' },
  { id: 'tali', name: 'Anyaman Tali', verb: 'WEAVE', clue: 'simpul karang, bukan simpul mati' },
  { id: 'gema', name: 'Gema Ruangan', verb: 'LISTEN', clue: 'gema ketiga adalah yang asli' },
];

export const TIDE_STATES = [
  'Surut Penuh', 'Surut', 'Air Naik Pelan', 'Pasang Separuh',
  'Pasang Kuat', 'Pasang Tinggi', 'Pasang Puncak', 'Pasang Menelan',
];

export const ITEM_NAMES = [
  'Kunci Kuningan', 'Kunci Karang', 'Kunci Arsip', 'Kunci Mesin', 'Kunci Lonceng', 'Kunci Magnet Kecil',
  'Kapur Putih', 'Kapur Biru', 'Lentera Minyak', 'Korek Api Badai', 'Tali Rami 6m', 'Pengait Jangkar',
  'Ember Seng', 'Botol Pesan', 'Peta Muara', 'Kompas Retak', 'Roda Katup Cadangan', 'Bendera Kuning',
  'Bendera Biru', 'Cermin Kecil', 'Magnet Tapal Kuda', 'Palu Kayu', 'Obeng Pipih', 'Minyak Pelumas',
  'Sarung Tangan Kulit', 'Sepatu Bot Karet', 'Jas Hujan Kuning', 'Peluit Penjaga', 'Buku Ledger Kecil',
  'Pena Tinta Pasang', 'Lilin Segel', 'Cap Menara', 'Foto Penjaga 1962', 'Surat Badai Terakhir',
  'Gigi Roda Kecil', 'Pegas Jam', 'Jarum Jam Cadangan', 'Tali Lonceng Cadangan', 'Palu Lonceng',
  'Kaca Pembesar', 'Sendok Perak', 'Koin Muara', 'Kerang Berbisik', 'Batu Karang Berlubang',
  'Jaring Ikan Kecil', 'Senter Engkol', 'Baterai Kering', 'Kunci Puncak Emas',
];

export const TRAP_NAMES = [
  'Lantai Rapuh', 'Katup Balik', 'Tali Putus', 'Papan Licin Lumut', 'Pintu Mengunci Sendiri',
  'Arus Samping', 'Lentera Padam', 'Tangga Berderit', 'Jaring Jatuh', 'Ember Tumpah',
  'Cermin Berembun', 'Magnet Menempel', 'Bendera Sobek', 'Pipa Bocor', 'Uap Menyembur',
  'Gigi Roda Macet', 'Minyak Tumpah', 'Kapur Patah', 'Kunci Berkarat', 'Gembok Membeku',
  'Air Berputar', 'Kerang Tajam', 'Tali Kusut', 'Lonceng Kecil Berbunyi', 'Merpati Panik',
  'Bayangan Palsu', 'Gema Menyesatkan', 'Peta Basah', 'Kompas Berputar', 'Lilin Mati',
  'Segel Retak', 'Foto Terbalik', 'Surat Hanyut', 'Jangkar Bergeser', 'Roda Selip', 'Jam Mundur',
];

export const KEEPERS = [
  { name: 'Pak Darma', wing: 0, quote: 'Kau meminjam 6 menit dari Karangku. Aku ingat.' },
  { name: 'Bu Sinta', wing: 1, quote: 'Kau menulis ulang urutan lonceng 3-1-4. Aku ingat.' },
  { name: 'Pak Bimo', wing: 2, quote: 'Kau memutar katup merah dua kali. Aku ingat.' },
  { name: 'Nyai Laras', wing: 3, quote: 'Kau membunyikan lonceng kecil sekali. Aku ingat.' },
  { name: 'Pak Wirya', wing: 0, quote: 'Kau mengeringkan peta di lentera. Aku ingat.' },
  { name: 'Bu Ratna', wing: 1, quote: 'Kau menyelamatkan surat badai. Aku ingat.' },
  { name: 'Pak Jaka', wing: 2, quote: 'Kau memompa sampai tekanan 6. Aku ingat.' },
  { name: 'Bu Maya', wing: 3, quote: 'Kau memberi makan merpati pos. Aku ingat.' },
  { name: 'Pak Tua Senja', wing: 3, quote: 'Kau kembali untuk kapur biru. Aku ingat.' },
];

export const ENDINGS = [
  { name: 'Lonceng Emas', need: 'utang ≤ 12 menit, 9 penjaga selamat' },
  { name: 'Lonceng Perak', need: 'utang ≤ 30 menit, ≥ 7 penjaga selamat' },
  { name: 'Lonceng Perunggu', need: 'utang ≤ 54 menit, ≥ 5 penjaga selamat' },
  { name: 'Pasang Menang, Kau Hidup', need: 'capai puncak, utang > 54 menit' },
  { name: 'Penjaga Terakhir', need: 'selamatkan 9 penjaga, lonceng tak berbunyi' },
  { name: 'Menara Diam', need: 'pasang menelan lantai dasar lebih dulu' },
];

const HOTSPOT_OBJECTS = [
  'brass padlock', 'tide dial', 'chalk clue', 'oil lantern', 'iron valve',
  'locked drawer', 'bell rope', 'water gauge', 'keeper portrait',
];
const HOTSPOT_TOOLS = [
  'Brass Key', 'Chalk', 'Lantern', 'Valve Wheel', 'Magnet',
  'Rope', 'Bucket', 'Mirror', 'Bell Hammer',
];

// 24 ruang; tiap ruang 9 hotspot berlabel kata kerja, 6 puzzle bernama.
export const ROOMS = ROOM_NAMES.map((name, i) => {
  const wing = Math.floor(i / 6);
  const floor = wing; // Karang paling rendah, Lonceng paling tinggi
  const hotspots = HOTSPOT_OBJECTS.map((obj, h) => ({
    id: `r${i}h${h}`,
    label: `USE ${HOTSPOT_TOOLS[(h + i) % 9]} with ${obj}`,
    object: obj,
    x: 0.08 + (h % 3) * 0.16 + ((i * 7 + h * 3) % 5) * 0.012,
    y: 0.30 + Math.floor(h / 3) * 0.20,
  }));
  const puzzles = Array.from({ length: 6 }, (_, p) => {
    const type = PUZZLE_TYPES[(i * 5 + p * 2) % 12];
    return {
      id: `r${i}p${p}`,
      name: `${type.name} — ${name}`,
      type: type.id,
      clue: type.clue,
      // Kode lonceng selalu 3-1-4, persis petunjuk kapur di dinding.
      code: type.id === 'lonceng' ? '314' : String(100 + ((i * 37 + p * 91) % 900)),
    };
  });
  return { id: i, name, wing, floor, hotspots, puzzles };
});

// 36 jebakan bernama, tersebar 1–2 per ruang, akibat berangka.
export const TRAPS = TRAP_NAMES.map((name, i) => ({
  id: i,
  name,
  room: i % 24,
  costMinutes: 2 + (i % 5),
  effect: `−${2 + (i % 5)} menit, air +${1 + (i % 3)} tingkat di ruang ini`,
}));

// Peta kampanye 12 simpul pos wing; rute berarah 12 × 11 = 132.
export const MAP_NODES = [
  'Pos Karang A', 'Pos Karang B', 'Pos Karang C',
  'Pos Arsip A', 'Pos Arsip B', 'Pos Arsip C',
  'Pos Mesin A', 'Pos Mesin B', 'Pos Mesin C',
  'Pos Lonceng A', 'Pos Lonceng B', 'Lonceng Puncak',
];
export const ROUTES = [];
for (let a = 0; a < MAP_NODES.length; a++) {
  for (let b = 0; b < MAP_NODES.length; b++) {
    if (a !== b) ROUTES.push({ from: a, to: b, minutes: 2 + Math.abs(a - b) });
  }
}

// Ingatan penjaga: 9 penjaga × 24 perbuatan = 216, tiap perbuatan spesifik.
const DEEDS = [
  'meminjam menit dari wing ini', 'menulis ulang petunjuk kapur', 'memutar katup merah',
  'membunyikan lonceng kecil', 'mengeringkan peta di lentera', 'menyelamatkan surat badai',
  'memompa sampai tekanan 6', 'memberi makan merpati pos', 'kembali untuk kapur biru',
  'menyalakan lentera timur', 'mengikat simpul karang', 'mendengar gema ketiga',
];
export const KEEPER_MEMORY = KEEPERS.map((k, ki) => ({
  keeper: k.name,
  deeds: Array.from({ length: 24 }, (_, d) => ({
    text: `Kau ${DEEDS[(ki + d) % DEEDS.length]} di ${ROOM_NAMES[(ki * 3 + d) % 24]}.`,
    room: (ki * 3 + d) % 24,
  })),
}));

export const SCALE = {
  rooms: ROOMS.length,
  puzzleTypes: PUZZLE_TYPES.length,
  tideStates: TIDE_STATES.length,
  lockAttempts: ROOMS.length * PUZZLE_TYPES.length * TIDE_STATES.length,
  hotspots: ROOMS.reduce((s, r) => s + r.hotspots.length, 0),
  puzzles: ROOMS.reduce((s, r) => s + r.puzzles.length, 0),
  routes: ROUTES.length,
  traps: TRAPS.length,
  items: ITEM_NAMES.length,
  keepers: KEEPERS.length,
  memories: KEEPER_MEMORY.reduce((s, k) => s + k.deeds.length, 0),
  endings: ENDINGS.length,
};

export const FOOTER_SCALE =
  '2.304 percobaan kunci · 216 hotspot · 144 puzzle · 132 rute · 36 jebakan · 9 penjaga mengingat 216 perbuatan · 6 ending';
export const TITLE_LINE =
  'MENARA PASANG — pinjam menit dari ruang lain, pasang menghapus petunjukmu';
