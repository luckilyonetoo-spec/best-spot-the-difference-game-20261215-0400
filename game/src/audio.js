// WebAudio synth sound effects: no audio files, every tone is an oscillator.
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, duration, type = 'sine', volume = 0.5, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A find chimes higher the longer the streak runs.
export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.5);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.42);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.3);
}

export function playWrong() {
  tone(196, 0, 0.22, 'square', 0.16, 147);
  tone(147, 0.05, 0.26, 'square', 0.13, 110);
}

export function playHint() {
  tone(1175, 0, 0.4, 'sine', 0.3, 1568);
  tone(1568, 0.12, 0.45, 'sine', 0.22, 2093);
}

export function playClick() {
  tone(880, 0, 0.08, 'triangle', 0.25);
}

export function playTick() {
  tone(1047, 0, 0.07, 'sine', 0.22);
}

export function playWin() {
  const notes = [523, 659, 784, 1047, 784, 1047, 1319];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'triangle', 0.42));
}

export function playLose() {
  const notes = [392, 370, 349, 311];
  notes.forEach((freq, i) => tone(freq, i * 0.18, 0.4, 'triangle', 0.36));
}
