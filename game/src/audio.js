// Tiny WebAudio synth for Double Take: no audio files, everything is
// oscillators and gain envelopes created on the first user gesture.

let ctx = null;
let muted = false;

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { dur = 0.18, type = 'sine', gain = 0.16, delay = 0, slide = null } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  if (muted && ctx) ctx.suspend();
  if (!muted && ctx) ctx.resume();
}
export function isMuted() { return muted; }

/** A bright two-note chime that climbs a pentatonic ladder as you find more. */
export function findSound(foundCount) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const base = ladder[Math.min(foundCount - 1, ladder.length - 1)] || 523.25;
  tone(base, { dur: 0.22, type: 'triangle', gain: 0.2 });
  tone(base * 1.5, { dur: 0.3, type: 'sine', gain: 0.14, delay: 0.07 });
}

export function missSound() {
  tone(196, { dur: 0.22, type: 'sawtooth', gain: 0.06, slide: 147 });
}

export function clickSound() {
  tone(740, { dur: 0.07, type: 'triangle', gain: 0.08 });
}

export function hintSound() {
  tone(1318.51, { dur: 0.35, type: 'sine', gain: 0.1 });
  tone(1760, { dur: 0.45, type: 'sine', gain: 0.08, delay: 0.1 });
  tone(2093, { dur: 0.5, type: 'sine', gain: 0.05, delay: 0.2 });
}

export function winSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
  notes.forEach((n, i) => tone(n, { dur: 0.34, type: 'triangle', gain: 0.16, delay: i * 0.13 }));
  tone(261.63, { dur: 0.9, type: 'sine', gain: 0.1, delay: 0.1 });
  tone(392, { dur: 0.9, type: 'sine', gain: 0.08, delay: 0.1 });
}
