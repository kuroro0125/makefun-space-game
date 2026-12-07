// sfx.js — tiny WebAudio synth for STARWARD ATLAS. No external files.
// All calls are guarded: if AudioContext is blocked or unavailable, sounds
// simply do not play and the game never crashes.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }
export function toggleMuted() { muted = !muted; return muted; }

function ac() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

function tone(freq, t0, dur, type = 'sine', gain = 0.08, slideTo = null) {
  const c = ac(); if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    const start = c.currentTime + t0;
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(start); o.stop(start + dur + 0.05);
  } catch { /* guarded */ }
}

export const sfx = {
  blip() { tone(660, 0, 0.07, 'square', 0.04); },
  scan() { tone(220, 0, 0.55, 'sine', 0.07, 1320); tone(440, 0.08, 0.45, 'triangle', 0.04, 1760); },
  harvest() { tone(523, 0, 0.12, 'triangle', 0.07); tone(784, 0.1, 0.16, 'triangle', 0.07); },
  sell() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.06)); },
  error() { tone(160, 0, 0.22, 'sawtooth', 0.06, 110); },
  fanfare() { [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.07)); tone(1047, 0.38, 0.34, 'triangle', 0.07); },
  jump() { tone(180, 0, 0.3, 'sine', 0.06, 520); },
};
export default sfx;
