// Suara kecil WebAudio, tanpa berkas: blip hotspot, nada lonceng pinjaman.
let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  return ctx;
}
export function blip(freq = 440) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.frequency.value = freq;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.2);
}
export function bellTone(freq = 520) {
  blip(freq);
  setTimeout(() => blip(freq * 1.5), 140);
  setTimeout(() => blip(freq * 2), 300);
}
