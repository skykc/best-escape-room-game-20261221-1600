// Render "tinta pasang": indigo dalam, kuning lentera, garis kapur putih,
// air tembus pandang berlapis. Satu ruang dalam satu frame, 2–3 gembok
// terlihat, petunjuk kapur di depan mata, keypad + dial, inventory temuan.

import { ROOMS, WINGS, KEEPERS, ENDINGS, PUZZLE_TYPES, TRAPS, MAP_NODES, SCALE, FOOTER_SCALE, TITLE_LINE } from './data.js';
import { forecast, totalDebt, pickEnding } from './engine.js';

export const W = 1280;
export const H = 720;

const INK = '#101736';
const INDIGO = '#1b2450';
const PANEL = '#232d63';
const CHALK = '#f4f1e4';
const LAMP = '#f2c14e';
const WATER = 'rgba(64,156,196,0.55)';
const RED = '#e4572e';
const GREEN = '#7fc97f';

function panel(ctx, x, y, w, h, fill = PANEL) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(244,241,228,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, s, x, y, size = 18, color = CHALK, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(s, x, y);
}

function wrap(ctx, s, x, y, maxW, size = 17, color = CHALK, lh = 22) {
  ctx.font = `${size}px Georgia, serif`;
  const words = String(s).split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      text(ctx, line, x, yy, size, color);
      yy += lh;
      line = word;
    } else line = trial;
  }
  if (line) { text(ctx, line, x, yy, size, color); yy += lh; }
  return yy;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, 66);
  text(ctx, TITLE_LINE, 24, 10, 20, LAMP, true);
  text(ctx, '2.304 percobaan kunci · 216 hotspot · 144 puzzle · 132 rute · 36 jebakan', 24, 38, 17, CHALK);
  const f = forecast(state);
  panel(ctx, 872, 6, 190, 54, '#3a1f3f');
  text(ctx, 'JAM PASANG', 886, 10, 15, LAMP, true);
  text(ctx, f.clock, 886, 27, 30, RED, true);
  panel(ctx, 1074, 6, 182, 54, '#173d2c');
  text(ctx, `Solved ${state.solved.size} of 144`, 1088, 12, 21, GREEN, true);
  text(ctx, `re-read ${state.reread}x · giliran ${state.turns}`, 1088, 38, 14, CHALK);
}

function drawFooter(ctx) {
  ctx.fillStyle = '#0a0f2a';
  ctx.fillRect(0, H - 38, W, 38);
  text(ctx, FOOTER_SCALE, W / 2, H - 30, 19, LAMP, true, 'center');
}

function drawPadlock(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.42, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - s / 2, y, s, s * 0.85, 6);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x, y + s * 0.38, s * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 2, y + s * 0.38, 4, s * 0.3);
}

function drawBell(ctx, x, y, s) {
  const grad = ctx.createLinearGradient(x - s, y, x + s, y);
  grad.addColorStop(0, '#8a6a1f');
  grad.addColorStop(0.5, '#f2c14e');
  grad.addColorStop(1, '#8a6a1f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 0.6, x + s * 0.75, y + s * 0.4, x + s, y + s * 0.75);
  ctx.lineTo(x - s, y + s * 0.75);
  ctx.bezierCurveTo(x - s * 0.75, y + s * 0.4, x - s * 0.7, y - s * 0.6, x, y - s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,23,54,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#6e5416';
  ctx.beginPath();
  ctx.arc(x, y + s * 0.95, s * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CHALK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y - s - 46);
  ctx.stroke();
}

function drawFigure(ctx, x, y, s, coat, label) {
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x, y - s * 1.55, s * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y);
  ctx.lineTo(x - s * 0.28, y - s * 1.2);
  ctx.lineTo(x + s * 0.28, y - s * 1.2);
  ctx.lineTo(x + s * 0.42, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat;
  ctx.lineWidth = s * 0.16;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.25, y - s * 1.05);
  ctx.lineTo(x + s * 0.75, y - s * 0.62);
  ctx.stroke();
  // lentera di tangan
  ctx.fillStyle = LAMP;
  ctx.beginPath(); ctx.arc(x + s * 0.82, y - s * 0.5, s * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + s * 0.82, y - s * 0.5, s * 0.42, 0, Math.PI * 2); ctx.stroke();
  text(ctx, label, x, y + 6, 15, CHALK, true, 'center');
}

function drawRoom(ctx, state, zones) {
  const room = ROOMS[state.room];
  const wing = WINGS[room.wing];
  const x = 24, y = 76, w = 756, h = 468;
  // dinding indigo + lengkung jendela badai
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#2a3468');
  grad.addColorStop(1, '#161e42');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = wing.hue; ctx.lineWidth = 4; ctx.stroke();
  // garis bata kapur tipis
  ctx.strokeStyle = 'rgba(244,241,228,0.10)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 9; r++) {
    ctx.beginPath(); ctx.moveTo(x + 8, y + 44 + r * 48); ctx.lineTo(x + w - 8, y + 44 + r * 48); ctx.stroke();
  }
  // jendela lengkung + hujan + bulan
  ctx.fillStyle = '#0d2b45';
  ctx.beginPath();
  ctx.moveTo(x + 470, y + 250); ctx.lineTo(x + 470, y + 110);
  ctx.arc(x + 565, y + 110, 95, Math.PI, 0);
  ctx.lineTo(x + 660, y + 250); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LAMP; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#f7e8b0';
  ctx.beginPath(); ctx.arc(x + 612, y + 84, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,210,240,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const rx = x + 482 + ((i * 53) % 166);
    const ry = y + 40 + ((i * 37) % 190);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 18); ctx.stroke();
  }
  // judul ruang
  text(ctx, `${room.name} — ${wing.name}`, x + 20, y + 14, 27, LAMP, true);
  text(ctx, wing.modifier, x + 20, y + 46, 15, CHALK);
  // petunjuk kapur di depan mata (clue hidden in plain sight)
  ctx.save();
  ctx.rotate(-0.02);
  ctx.strokeStyle = 'rgba(244,241,228,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(x + 28, y + 82, 300, 96);
  ctx.setLineDash([]);
  text(ctx, 'PETUNJUK KAPUR DI DINDING:', x + 42, y + 92, 15, CHALK, true);
  text(ctx, 'urutan lonceng  3 – 1 – 4', x + 42, y + 114, 30, '#ffffff', true);
  text(ctx, '↑ tersembunyi di depan mata ↑', x + 42, y + 150, 14, LAMP);
  ctx.restore();
  // lonceng besar / roda katup menurut wing
  if (room.wing === 3) drawBell(ctx, x + 565, y + 300, 74);
  else {
    ctx.strokeStyle = '#c96f2e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(x + 565, y + 318, 58, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + 565, y + 318);
      ctx.lineTo(x + 565 + Math.cos(a) * 58, y + 318 + Math.sin(a) * 58);
      ctx.stroke();
    }
    text(ctx, 'RODA KATUP', x + 565, y + 388, 15, LAMP, true, 'center');
  }
  // pintu dengan 3 gembok terlihat
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.roundRect(x + 356, y + 196, 118, 228, 8); ctx.fill();
  ctx.strokeStyle = '#2c1d10'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 356 + i * 29, y + 200); ctx.lineTo(x + 356 + i * 29, y + 420); ctx.stroke();
  }
  drawPadlock(ctx, x + 386, y + 252, 34, '#f2c14e');
  drawPadlock(ctx, x + 415, y + 318, 34, '#c0c8d8');
  drawPadlock(ctx, x + 444, y + 252, 34, '#e4572e');
  text(ctx, '3 GEMBOK', x + 415, y + 392, 15, CHALK, true, 'center');
  // keypad yang bisa dipakai
  panel(ctx, x + 36, y + 206, 128, 196, '#141c40');
  text(ctx, 'KEYPAD', x + 100, y + 214, 16, LAMP, true, 'center');
  panel(ctx, x + 52, y + 238, 96, 34, '#0a2e1f');
  text(ctx, state.keypad || '• • •', x + 100, y + 243, 22, GREEN, true, 'center');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  keys.forEach((k, i) => {
    const kx = x + 52 + (i % 3) * 34;
    const ky = y + 282 + Math.floor(i / 3) * 36;
    panel(ctx, kx, ky, 28, 30, '#2c3770');
    text(ctx, k, kx + 14, ky + 4, 18, CHALK, true, 'center');
    zones.push({ x: kx, y: ky, w: 28, h: 30, action: 'key', value: k });
  });
  // dial pasang
  const dx = x + 236, dy = y + 300;
  ctx.fillStyle = '#141c40';
  ctx.beginPath(); ctx.arc(dx, dy, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = LAMP; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, String(i), dx + Math.cos(a) * 46, dy + Math.sin(a) * 46 - 8, 14, CHALK, true, 'center');
  }
  const da = (state.dial / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = RED; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(dx, dy);
  ctx.lineTo(dx + Math.cos(da) * 40, dy + Math.sin(da) * 40); ctx.stroke();
  text(ctx, 'DIAL PASANG', dx, dy + 68, 14, LAMP, true, 'center');
  zones.push({ x: dx - 62, y: dy - 62, w: 124, h: 124, action: 'dial' });
  // air banjir berlapis
  const waterH = 20 + state.tideLevel * 15 + (room.floor === 0 ? 26 : 0);
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = `rgba(64,156,196,${0.30 + layer * 0.14})`;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h - waterH + layer * 12);
    for (let px = 0; px <= w - 8; px += 24) {
      ctx.lineTo(x + 4 + px, y + h - waterH + layer * 12 + Math.sin(px / 46 + layer * 2) * 6);
    }
    ctx.lineTo(x + w - 4, y + h - 4);
    ctx.lineTo(x + 4, y + h - 4);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, `AIR TINGKAT ${state.tideLevel} — ${['Surut Penuh','Surut','Air Naik Pelan','Pasang Separuh','Pasang Kuat','Pasang Tinggi','Pasang Puncak','Pasang Menelan'][state.tideLevel]}`,
    x + 486, y + h - waterH - 28, 16, '#bfe6ff', true);
  // tokoh: pemain + penjaga bernama
  const keeper = KEEPERS[state.room % KEEPERS.length];
  drawFigure(ctx, x + 688, y + h - 96, 52, '#c94f2e', 'KAU');
  drawFigure(ctx, x + 96, y + h - 96, 48, '#2e7a5b', keeper.name);
  // hotspot berlabel kata kerja (9 per ruang, 3 label besar ditampilkan + sisanya titik)
  room.hotspots.forEach((hs, i) => {
    const hx = x + 180 + (i % 3) * 190;
    const hy = y + 96 + Math.floor(i / 3) * 0; // label baris atas di bawah judul? diganti di bawah
    void hx; void hy;
  });
  const shown = [room.hotspots[0], room.hotspots[2], room.hotspots[5]];
  shown.forEach((hs, i) => {
    const hx = x + 24 + i * 248;
    const hy = y + h - 118;
    panel(ctx, hx, hy, 236, 34, 'rgba(10,15,42,0.88)');
    text(ctx, `▸ ${hs.label}`, hx + 8, hy + 8, 13, LAMP, true);
    zones.push({ x: hx, y: hy, w: 236, h: 34, action: 'hotspot', value: hs });
  });
  // navigasi ruang
  panel(ctx, x + 560, y + 14, 84, 36, '#141c40');
  text(ctx, '◀ RUANG', x + 602, y + 22, 15, CHALK, true, 'center');
  zones.push({ x: x + 560, y: y + 14, w: 84, h: 36, action: 'prev' });
  panel(ctx, x + 654, y + 14, 84, 36, '#141c40');
  text(ctx, 'RUANG ▶', x + 696, y + 22, 15, CHALK, true, 'center');
  zones.push({ x: x + 654, y: y + 14, w: 84, h: 36, action: 'next' });
}

function drawDecision(ctx, state, zones) {
  const x = 796, y = 76, w = 460, h = 468;
  const f = forecast(state);
  panel(ctx, x, y, w, h, '#1d2652');
  text(ctx, 'FORECAST PASANG', x + 18, y + 12, 20, LAMP, true);
  let yy = wrap(ctx,
    `Pasang berikutnya ${f.clock} — ${f.room.name} banjir, petunjuk '${f.clue}' terhapus.`,
    x + 18, y + 40, w - 36, 18, '#ffd9d0', 23);
  yy += 4;
  // pilihan A
  panel(ctx, x + 14, yy, w - 28, 108, '#173d2c');
  text(ctx, f.choiceA.title, x + 28, yy + 8, 18, GREEN, true);
  f.choiceA.lines.forEach((line, i) => text(ctx, `· ${line}`, x + 28, yy + 34 + i * 19, 15.5, CHALK));
  zones.push({ x: x + 14, y: yy, w: w - 28, h: 108, action: 'borrow' });
  yy += 118;
  // pilihan B
  panel(ctx, x + 14, yy, w - 28, 108, '#3f2430');
  text(ctx, f.choiceB.title, x + 28, yy + 8, 18, '#ff9d8a', true);
  f.choiceB.lines.forEach((line, i) => text(ctx, `· ${line}`, x + 28, yy + 34 + i * 19, 15.5, CHALK));
  zones.push({ x: x + 14, y: yy, w: w - 28, h: 108, action: 'erase' });
  yy += 120;
  // penjaga mengingat
  const keeper = KEEPERS[state.room % KEEPERS.length];
  const seen = state.memorySeen[state.room % KEEPERS.length];
  text(ctx, `${keeper.name} — REMEMBERS ${seen} THINGS YOU DID`, x + 18, yy, 17, LAMP, true);
  yy = wrap(ctx, `"${keeper.quote}"`, x + 18, yy + 24, w - 36, 16, CHALK, 20);
  yy += 2;
  wrap(ctx, `Objektif: bunyikan Lonceng Puncak · utang total ${totalDebt(state)} menit · penjaga selamat ${state.rescued.size}/9`,
    x + 18, yy, w - 36, 15, '#bfe6ff', 19);
  // tombol codex / ledger
  panel(ctx, x + 14, y + h - 48, 210, 38, '#141c40');
  text(ctx, 'CODEX [C]', x + 119, y + h - 39, 17, CHALK, true, 'center');
  zones.push({ x: x + 14, y: y + h - 48, w: 210, h: 38, action: 'codex' });
  panel(ctx, x + 236, y + h - 48, 210, 38, '#141c40');
  text(ctx, 'LEDGER UTANG [L]', x + 341, y + h - 39, 17, CHALK, true, 'center');
  zones.push({ x: x + 236, y: y + h - 48, w: 210, h: 38, action: 'ledger' });
}

function drawInventory(ctx, state, zones) {
  const x = 24, y = 556, w = 1232, h = 66;
  panel(ctx, x, y, w, h, '#141c40');
  text(ctx, `INVENTORY ${state.inventory.length} barang temuan · IN HAND: ${state.inHand} · kapur ${state.chalk}`,
    x + 16, y + 6, 16, LAMP, true);
  state.inventory.slice(0, 12).forEach((item, i) => {
    const ix = x + 16 + i * 100;
    panel(ctx, ix, y + 30, 94, 30, item === state.inHand ? '#5a4712' : '#232d63');
    const label = item.length > 15 ? `${item.slice(0, 14)}…` : item;
    text(ctx, label, ix + 47, y + 37, 12.5, CHALK, true, 'center');
    zones.push({ x: ix, y: y + 30, w: 94, h: 30, action: 'item', value: item });
  });
}

function drawMessage(ctx, state) {
  panel(ctx, 24, 630, 1232, 44, 'rgba(58,31,63,0.92)');
  wrap(ctx, state.message, 40, 638, 1200, 17, '#ffe9b0', 21);
}

function drawCodex(ctx, state, zones) {
  panel(ctx, 24, 76, 1232, 468, '#1d2652');
  text(ctx, 'CODEX MENARA PASANG — taksonomi, jebakan, peta kampanye', 44, 90, 26, LAMP, true);
  text(ctx, '12 JENIS PUZZLE (tiap jenis 12 puzzle bernama = 144)', 44, 128, 18, GREEN, true);
  PUZZLE_TYPES.forEach((t, i) => {
    const cx = 44 + (i % 3) * 270;
    const cy = 156 + Math.floor(i / 3) * 52;
    panel(ctx, cx, cy, 258, 44, '#232d63');
    text(ctx, `${t.name} ×12`, cx + 12, cy + 5, 16, CHALK, true);
    text(ctx, `${t.verb} — '${t.clue}'`, cx + 12, cy + 24, 13, '#bfe6ff');
  });
  text(ctx, '36 JEBAKAN BERNAMA (akibat berangka)', 44, 376, 18, '#ff9d8a', true);
  TRAPS.slice(0, 12).forEach((t, i) => {
    text(ctx, `${t.name} ${t.effect.split(',')[0]}`, 44 + (i % 3) * 270, 404 + Math.floor(i / 3) * 24, 14, CHALK);
  });
  text(ctx, '…dan 24 jebakan lain di codex penuh. Terpicu run ini: ' + state.trapsHit.length, 44, 504, 15, LAMP);
  // peta 12 simpul + 132 rute
  const mx = 880, my = 140;
  text(ctx, 'PETA 12 SIMPUL · 132 RUTE', mx, 128, 18, GREEN, true);
  const pos = MAP_NODES.map((_, i) => ({
    x: mx + 40 + (i % 3) * 130,
    y: my + 40 + Math.floor(i / 3) * 86,
  }));
  ctx.strokeStyle = 'rgba(160,210,240,0.28)';
  ctx.lineWidth = 1;
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
    if (a === b) continue;
    ctx.beginPath(); ctx.moveTo(pos[a].x, pos[a].y); ctx.lineTo(pos[b].x, pos[b].y); ctx.stroke();
  }
  MAP_NODES.forEach((name, i) => {
    ctx.fillStyle = i === 11 ? LAMP : '#2e6f8e';
    ctx.beginPath(); ctx.arc(pos[i].x, pos[i].y, i === 11 ? 13 : 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, name, pos[i].x, pos[i].y + 14, 12, CHALK, true, 'center');
  });
  text(ctx, '4 wing · 4 modifier beda', 880, 500, 14, '#bfe6ff', true);
  panel(ctx, 1050, 496, 190, 38, '#141c40');
  text(ctx, 'KEMBALI [Esc]', 1145, 505, 16, CHALK, true, 'center');
  zones.push({ x: 1050, y: 496, w: 190, h: 38, action: 'room' });
}

function drawLedger(ctx, state, zones) {
  panel(ctx, 24, 76, 1232, 468, '#1d2652');
  text(ctx, 'LEDGER UTANG WAKTU — siapa mengingat apa, ending mana yang menunggumu', 44, 90, 25, LAMP, true);
  WINGS.forEach((wing, i) => {
    const bx = 44 + i * 200;
    panel(ctx, bx, 130, 188, 86, '#232d63');
    text(ctx, wing.name, bx + 14, 140, 16, CHALK, true);
    text(ctx, `utang ${state.debt[i]} menit`, bx + 14, 164, 22, state.debt[i] ? '#ff9d8a' : GREEN, true);
    text(ctx, `banjir maju ${state.debt[i]} menit`, bx + 14, 192, 13, '#bfe6ff');
  });
  panel(ctx, 852, 130, 384, 86, '#3a1f3f');
  text(ctx, `UTANG TOTAL ${totalDebt(state)} MENIT`, 870, 140, 22, LAMP, true);
  text(ctx, `petunjuk terhapus ${state.erased.length} · ditulis ulang ${state.rewritten} · jebakan terpicu ${state.trapsHit.length}`, 870, 172, 15, CHALK);
  text(ctx, `Solved ${state.solved.size} of 144 · penjaga selamat ${state.rescued.size}/9 · kapur ${state.chalk}`, 870, 194, 15, CHALK);
  text(ctx, '9 PENJAGA MENGINGAT 216 PERBUATAN', 44, 232, 18, GREEN, true);
  KEEPERS.forEach((k, i) => {
    const kx = 44 + (i % 3) * 408;
    const ky = 262 + Math.floor(i / 3) * 56;
    panel(ctx, kx, ky, 396, 48, '#232d63');
    text(ctx, `${k.name} — REMEMBERS ${state.memorySeen[i]} THINGS YOU DID`, kx + 12, ky + 5, 15, LAMP, true);
    text(ctx, `"${k.quote}"`, kx + 12, ky + 26, 13.5, CHALK);
  });
  text(ctx, '6 ENDING', 44, 438, 18, GREEN, true);
  const current = pickEnding(state);
  ENDINGS.forEach((e, i) => {
    const ex = 44 + (i % 3) * 408;
    const ey = 466 + Math.floor(i / 3) * 34;
    text(ctx, `${e.name === current.name ? '▶' : '·'} ${e.name} — ${e.need}`, ex, ey, 14.5,
      e.name === current.name ? LAMP : CHALK, e.name === current.name);
  });
  panel(ctx, 1050, 496, 190, 38, '#141c40');
  text(ctx, 'KEMBALI [Esc]', 1145, 505, 16, CHALK, true, 'center');
  zones.push({ x: 1050, y: 496, w: 190, h: 38, action: 'room' });
}

function drawEnding(ctx, state, zones) {
  panel(ctx, 24, 76, 1232, 468, '#1d2652');
  const ending = pickEnding(state);
  drawBell(ctx, 640, 250, 110);
  text(ctx, `ENDING: ${ending.name}`, 640, 380, 38, LAMP, true, 'center');
  text(ctx, ending.need, 640, 428, 20, CHALK, false, 'center');
  text(ctx, `Solved ${state.solved.size} of 144 · utang total ${totalDebt(state)} menit · penjaga selamat ${state.rescued.size}/9 · jebakan ${state.trapsHit.length}`,
    640, 462, 18, '#bfe6ff', true, 'center');
  panel(ctx, 540, 496, 200, 38, '#173d2c');
  text(ctx, 'MAIN LAGI [R]', 640, 505, 17, GREEN, true, 'center');
  zones.push({ x: 540, y: 496, w: 200, h: 38, action: 'restart' });
}

export function draw(ctx, state) {
  const zones = [];
  ctx.fillStyle = INDIGO;
  ctx.fillRect(0, 0, W, H);
  // tekstur tinta: titik bintang / percik pasang deterministik
  for (let i = 0; i < 260; i++) {
    const px = (i * 173) % W;
    const py = (i * 97) % H;
    ctx.fillStyle = `rgba(244,241,228,${0.04 + (i % 5) * 0.02})`;
    ctx.fillRect(px, py, 2, 2);
  }
  drawTopBar(ctx, state);
  if (state.view === 'codex') drawCodex(ctx, state, zones);
  else if (state.view === 'ledger') drawLedger(ctx, state, zones);
  else if (state.view === 'ending') drawEnding(ctx, state, zones);
  else {
    drawRoom(ctx, state, zones);
    drawDecision(ctx, state, zones);
  }
  drawInventory(ctx, state, zones);
  drawMessage(ctx, state);
  drawFooter(ctx);
  void SCALE;
  return zones;
}
