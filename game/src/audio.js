// Tiny WebAudio paper sounds: rustles, snaps and soft chimes, all synthesized
// so the game ships no audio files and stays offline.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
function rustle(dur = 0.12, gain = 0.05) {
  const c = ac(); if (!c) return;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 2400;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  draw: () => rustle(0.09, 0.035),
  play: () => { rustle(0.14, 0.06); tone(520, 0.1, 'triangle', 0.05, 240); },
  hit: () => tone(180, 0.16, 'square', 0.06, -110),
  block: () => tone(340, 0.14, 'triangle', 0.07, -60),
  hurt: () => tone(140, 0.22, 'sawtooth', 0.06, -70),
  heal: () => { tone(660, 0.16, 'sine', 0.06); setTimeout(() => tone(880, 0.2, 'sine', 0.05), 90); },
  coin: () => { tone(1180, 0.09, 'square', 0.04); setTimeout(() => tone(1560, 0.14, 'square', 0.04), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.07), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.07), i * 160)),
  turn: () => tone(440, 0.1, 'triangle', 0.05, 120),
};
