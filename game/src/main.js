// Titik masuk MENARA PASANG: input keyboard + mouse, loop JAM PASANG,
// mode screenshot ?shot=cover|play|codex|ledger untuk 4 frame bukti.

import { newGame, lateGameState, midGameState, borrowMinutes, letErase, moveRoom, useHotspot, pressKey, turnDial, tickTide } from './engine.js';
import { draw, W, H } from './render.js';
import { blip, bellTone } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state;
if (shot === 'cover' || shot === 'start') state = lateGameState();
else if (shot === 'play') state = midGameState();
else if (shot === 'codex') { state = lateGameState(); state.view = 'codex'; }
else if (shot === 'ledger' || shot === 'end') { state = lateGameState(); state.view = 'ledger'; }
else state = newGame();

let zones = draw(ctx, state);

function refresh() {
  zones = draw(ctx, state);
  const status = document.getElementById('status');
  if (status) status.textContent = state.message;
}

function act(action, value) {
  if (action === 'borrow') { borrowMinutes(state); bellTone(520); }
  else if (action === 'erase') { letErase(state); blip(180); }
  else if (action === 'prev') { moveRoom(state, -1); blip(320); }
  else if (action === 'next') { moveRoom(state, 1); blip(360); }
  else if (action === 'hotspot') { useHotspot(state, value); blip(440); }
  else if (action === 'key') { pressKey(state, value); blip(660); }
  else if (action === 'dial') { turnDial(state, 1); blip(240); }
  else if (action === 'item') {
    state.inHand = value;
    state.message = `IN HAND: ${value}. Klik hotspot untuk memakainya.`;
  } else if (action === 'codex') state.view = 'codex';
  else if (action === 'ledger') state.view = 'ledger';
  else if (action === 'room') state.view = 'room';
  else if (action === 'restart') state = newGame();
  refresh();
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  const zone = [...zones].reverse().find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
  if (zone) act(zone.action, zone.value);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') act('prev');
  else if (k === 'arrowright' || k === 'd') act('next');
  else if (k === 'c') act('codex');
  else if (k === 'l') act('ledger');
  else if (k === 'escape') act('room');
  else if (k === 'r' && state.view === 'ending') act('restart');
  else if (k === 'b') act('borrow');
  else if (k === 'e') act('erase');
  else if (/^[1-9]$/.test(k)) act('key', k);
});

// JAM PASANG berjalan nyata saat bermain (bukan saat screenshot).
if (!shot) {
  setInterval(() => {
    if (state.view === 'room') {
      tickTide(state, 1);
      refresh();
    }
  }, 1000);
}

refresh();
