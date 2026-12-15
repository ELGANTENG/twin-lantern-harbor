// Tiny WebAudio sound kit: every effect is synthesized, no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start); osc.stop(start + dur + 0.05);
}

export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 10)); // rises with the streak
  tone(base, 0, 0.16, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.22, 'triangle', 0.18);
  tone(base * 2, 0.14, 0.3, 'sine', 0.12);
}

export function playWrong() {
  tone(196, 0, 0.2, 'sawtooth', 0.07);
  tone(147, 0.08, 0.26, 'sawtooth', 0.07);
}

export function playHint() {
  tone(1046, 0, 0.18, 'sine', 0.14);
  tone(1568, 0.1, 0.26, 'sine', 0.12);
}

export function playClick() { tone(520, 0, 0.07, 'triangle', 0.08); }

export function playTick() { tone(1180, 0, 0.06, 'square', 0.045); }

export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.17));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle', 0.15));
}
