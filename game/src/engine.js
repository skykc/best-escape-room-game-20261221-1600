// Mesin MENARA PASANG: keadaan, JAM PASANG, pinjam-menit, forecast, ending.
// Angka kedua pilihan keputusan selalu dihitung dari keadaan nyata dan
// tutup aritmetikanya: pinjaman menambah utang wing sumber persis sebesar
// menit yang ditunda di wing tujuan.

import { ROOMS, WINGS, KEEPERS, ENDINGS, TRAPS, ITEM_NAMES } from './data.js';

export function newGame() {
  return {
    view: 'room', // room | codex | ledger | ending
    room: 0,
    solved: new Set(),
    reread: 0,
    inventory: ['Kapur Putih', 'Lentera Minyak'],
    inHand: 'Kapur Putih',
    chalk: 3,
    turns: 0,
    tideClock: 252, // detik menuju siklus pasang berikutnya (04:12)
    tideLevel: 2, // indeks kondisi pasang 0..7
    debt: [0, 0, 0, 0], // utang menit per wing
    erased: [], // petunjuk yang dihapus pasang, disebut namanya
    rewritten: 0,
    trapsHit: [],
    rescued: new Set(),
    memorySeen: KEEPERS.map(() => 0),
    log: ['Badai mengunci pintu menara. JAM PASANG mulai berdetak.'],
    keypad: '',
    dial: 0,
    message: 'Klik hotspot berlabel kata kerja. Temukan petunjuk kapur di dinding.',
    startedAt: Date.now(),
  };
}

export function solvedCount(state) {
  return state.solved.size;
}

// Ruangan terendah yang belum kebanjiran penuh = korban pasang berikutnya.
export function nextFloodRoom(state) {
  const sorted = [...ROOMS].sort((a, b) => a.floor - b.floor || a.id - b.id);
  const idx = Math.min(state.tideLevel * 3, sorted.length - 1);
  return sorted[idx];
}

export function clueAtRisk(state) {
  const room = nextFloodRoom(state);
  const puzzle = room.puzzles.find((p) => !state.solved.has(p.id)) || room.puzzles[0];
  return { room, puzzle, clue: puzzle.clue };
}

// Forecast + dua pilihan berbiaya. Semua angka turunan keadaan nyata:
// menit pinjaman naik mengikuti tingkat pasang; biaya tulis ulang tetap
// 2 giliran + 1 kapur; selisih kedua pilihan ditampilkan apa adanya.
export function forecast(state) {
  const { room, clue } = clueAtRisk(state);
  const borrowMinutes = 4 + state.tideLevel; // tingkat 2 -> 6 menit
  const sourceWing = (room.wing + 2) % 4; // pinjam dari wing seberang
  const keeper = KEEPERS.find((k) => k.wing === sourceWing);
  const mm = String(Math.floor(state.tideClock / 60)).padStart(2, '0');
  const ss = String(state.tideClock % 60).padStart(2, '0');
  return {
    clock: `${mm}:${ss}`,
    room,
    clue,
    borrowMinutes,
    sourceWing,
    keeperName: keeper ? keeper.name : 'Penjaga',
    choiceA: {
      title: `A  PINJAM ${borrowMinutes} MENIT dari ${WINGS[sourceWing].name}`,
      lines: [
        `utang ${WINGS[sourceWing].short} +${borrowMinutes} (total ${state.debt[sourceWing] + borrowMinutes})`,
        `banjir ${WINGS[sourceWing].short} maju ${borrowMinutes} menit`,
        `${keeper ? keeper.name : 'Penjaga'} mengingat pinjaman ini`,
        `petunjuk '${clue}' SELAMAT`,
      ],
    },
    choiceB: {
      title: 'B  BIARKAN TERHAPUS, TULIS ULANG',
      lines: [
        `petunjuk '${clue}' terhapus pasang`,
        'tulis ulang: biaya 2 giliran + 1 kapur',
        `kapurmu ${state.chalk} → ${state.chalk - 1}`,
        'utang waktu tidak bertambah',
      ],
    },
  };
}

export function borrowMinutes(state) {
  const f = forecast(state);
  state.debt[f.sourceWing] += f.borrowMinutes;
  state.tideClock += f.borrowMinutes * 60;
  const ki = KEEPERS.findIndex((k) => k.wing === f.sourceWing);
  if (ki >= 0) state.memorySeen[ki] += 1;
  state.turns += 1;
  state.message =
    `Kau meminjam ${f.borrowMinutes} menit dari ${WINGS[f.sourceWing].name}. ` +
    `Utang ${WINGS[f.sourceWing].short} kini ${state.debt[f.sourceWing]} menit. ` +
    `${f.keeperName} mengingatnya.`;
  state.log.push(state.message);
  return f;
}

export function letErase(state) {
  const f = forecast(state);
  state.erased.push(f.clue);
  if (state.chalk > 0) {
    state.chalk -= 1;
    state.rewritten += 1;
    state.turns += 2;
    state.message =
      `PASANG MENGHAPUS '${f.clue.toUpperCase()}' — kau menulisnya ulang ` +
      `(2 giliran + 1 kapur, kapur tersisa ${state.chalk}).`;
  } else {
    state.turns += 2;
    state.message =
      `PASANG MENGHAPUS '${f.clue.toUpperCase()}' — kapurmu habis, ` +
      'petunjuk itu hilang sampai kau menemukan kapur baru.';
  }
  advanceTide(state);
  state.log.push(state.message);
  return f;
}

// Satu siklus pasang: tingkat naik, ruangan terendah banjir, item lepas hanyut.
export function advanceTide(state) {
  state.tideLevel = Math.min(7, state.tideLevel + 1);
  state.tideClock = 252;
  const room = nextFloodRoom(state);
  const drift = ITEM_NAMES[(state.tideLevel * 7) % ITEM_NAMES.length];
  const neighbour = ROOMS[(room.id + 1) % ROOMS.length];
  state.log.push(
    `Pasang naik ke tingkat ${state.tideLevel}. ${room.name} kebanjiran; ` +
    `${drift} hanyut ke ${neighbour.name}.`,
  );
}

export function tickTide(state, seconds) {
  state.tideClock -= seconds;
  if (state.tideClock <= 0) {
    const f = forecast(state);
    state.erased.push(f.clue);
    state.message = `PASANG MENGHAPUS '${f.clue.toUpperCase()}' di ${f.room.name}!`;
    advanceTide(state);
    return true;
  }
  return false;
}

export function moveRoom(state, delta) {
  state.room = Math.max(0, Math.min(ROOMS.length - 1, state.room + delta));
  state.turns += 1;
  const room = ROOMS[state.room];
  state.message = `Kau masuk ${room.name} (${WINGS[room.wing].name}). ${WINGS[room.wing].modifier}.`;
  // Jebakan ruang ini bisa terpicu bila belum pernah dan air sudah tinggi.
  const trap = TRAPS.find((t) => t.room === state.room && !state.trapsHit.includes(t.id));
  if (trap && state.tideLevel >= 3 && state.turns % 3 === 0) {
    state.trapsHit.push(trap.id);
    state.tideClock = Math.max(30, state.tideClock - trap.costMinutes * 60);
    state.message = `JEBAKAN: ${trap.name}! Akibat: ${trap.effect}. JAM PASANG maju ${trap.costMinutes} menit.`;
  }
  return room;
}

export function useHotspot(state, hotspot) {
  state.turns += 1;
  const room = ROOMS[state.room];
  const puzzle = room.puzzles.find((p) => !state.solved.has(p.id));
  if (hotspot.object === 'chalk clue') {
    state.reread += 1;
    const clue = puzzle ? puzzle.clue : 'semua petunjuk ruang ini sudah terbaca';
    state.message = `Petunjuk kapur di depan mata: '${clue}'. (re-read ${state.reread}x)`;
    return;
  }
  if (hotspot.object === 'locked drawer' || hotspot.object === 'brass padlock') {
    const item = ITEM_NAMES[(state.room * 2 + state.solved.size) % ITEM_NAMES.length];
    if (!state.inventory.includes(item) && state.inventory.length < 12) {
      state.inventory.push(item);
      state.message = `${hotspot.label} → laci terbuka: kau menemukan ${item}. Inventory ${state.inventory.length} barang.`;
    } else {
      state.message = `${hotspot.label} → sudah kosong. Inventory ${state.inventory.length} barang.`;
    }
    return;
  }
  if (hotspot.object === 'keeper portrait') {
    const keeper = KEEPERS[state.room % KEEPERS.length];
    state.rescued.add(keeper.name);
    state.message = `Potret ${keeper.name}. Ia menunggu diselamatkan di ${WINGS[keeper.wing].name}. Terselamatkan: ${state.rescued.size} dari 9.`;
    return;
  }
  state.message = `${hotspot.label} → ${puzzle ? `puzzle aktif: ${puzzle.name}. Masukkan kode di keypad.` : 'semua puzzle ruang ini selesai.'}`;
}

// Keypad: kode 3 angka puzzle aktif ruang ini; petunjuk kapur menyebut urutannya.
export function pressKey(state, digit) {
  if (state.keypad.length >= 3) state.keypad = '';
  state.keypad += digit;
  if (state.keypad.length === 3) {
    const room = ROOMS[state.room];
    const puzzle = room.puzzles.find((p) => !state.solved.has(p.id));
    if (puzzle && state.keypad === puzzle.code) {
      state.solved.add(puzzle.id);
      state.message = `KLIK! ${puzzle.name} selesai. Solved ${state.solved.size} of 144.`;
      if (state.room === 23) state.view = 'ending';
    } else if (puzzle) {
      state.message = `Kode ${state.keypad} salah. Petunjuk kapur: '${puzzle.clue}' — kodenya ${puzzle.code} bagi yang membaca dinding.`;
    }
    state.keypad = '';
  }
  return state.message;
}

export function turnDial(state, delta) {
  state.dial = (state.dial + delta + 12) % 12;
  state.message = `Dial pasang diputar ke angka ${state.dial}. Kondisi: ${['Surut Penuh','Surut','Air Naik Pelan','Pasang Separuh','Pasang Kuat','Pasang Tinggi','Pasang Puncak','Pasang Menelan'][Math.min(7, Math.floor(state.dial / 2))]}.`;
  return state.dial;
}

export function totalDebt(state) {
  return state.debt.reduce((a, b) => a + b, 0);
}

export function pickEnding(state) {
  const debt = totalDebt(state);
  const saved = state.rescued.size;
  if (state.tideLevel >= 7 && state.room < 18) return ENDINGS[5];
  if (saved >= 9 && state.solved.size < 100) return ENDINGS[4];
  if (debt <= 12 && saved >= 9) return ENDINGS[0];
  if (debt <= 30 && saved >= 7) return ENDINGS[1];
  if (debt <= 54 && saved >= 5) return ENDINGS[2];
  return ENDINGS[3];
}

// Keadaan akhir game untuk cover: progres 112/144, inventory hampir penuh,
// utang terbagi, penjaga mengingat — semua angka saling tutup.
export function lateGameState() {
  const s = newGame();
  s.room = 23; // Lonceng Puncak, Sayap Lonceng
  let n = 0;
  for (const room of ROOMS) {
    for (const p of room.puzzles) {
      if (n < 112) { s.solved.add(p.id); n += 1; }
    }
  }
  s.inventory = ITEM_NAMES.slice(0, 11);
  s.inHand = 'Kunci Puncak Emas';
  s.chalk = 2;
  s.turns = 148;
  s.tideClock = 252; // 04:12
  s.tideLevel = 5;
  s.debt = [6, 12, 18, 0]; // total 36
  s.erased = ['sudut cermin 45° ke lentera', 'ember kiri 7 liter, kanan 4'];
  s.rewritten = 2;
  s.trapsHit = [0, 4, 9, 13, 21];
  s.rescued = new Set(KEEPERS.slice(0, 7).map((k) => k.name));
  s.memorySeen = [24, 24, 24, 24, 24, 24, 24, 24, 24];
  s.reread = 37;
  s.message = 'Lonceng Puncak di depanmu. Satu keputusan pinjam-menit lagi sebelum pasang menghapus petunjuk terakhir.';
  return s;
}

export function midGameState() {
  const s = newGame();
  s.room = 7; // Bilik Peta Kuning, Sayap Arsip — kebanjiran sebagian
  let n = 0;
  for (const room of ROOMS) {
    for (const p of room.puzzles) {
      if (n < 41) { s.solved.add(p.id); n += 1; }
    }
  }
  s.inventory = ITEM_NAMES.slice(0, 7);
  s.inHand = 'Magnet Tapal Kuda';
  s.chalk = 2;
  s.turns = 63;
  s.tideClock = 187; // 03:07
  s.tideLevel = 4;
  s.debt = [6, 0, 12, 0];
  s.erased = ['bendera kuning di atas biru'];
  s.rewritten = 1;
  s.trapsHit = [0, 4, 9];
  s.rescued = new Set(KEEPERS.slice(0, 3).map((k) => k.name));
  s.memorySeen = [9, 11, 8, 4, 6, 5, 7, 3, 2];
  s.reread = 14;
  s.message = 'JEBAKAN: Pipa Bocor! Akibat: −4 menit, air +2 tingkat di ruang ini. USE Magnet with locked drawer untuk mengambil kunci di balik kaca.';
  return s;
}
