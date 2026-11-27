import { useSyncExternalStore } from 'react';

// 8-bit sound effects, synthesised with the Web Audio API (no audio files).
// Off by default. The visitor's choice is remembered on their device.

const KEY = 'jls-sound';
let on = false;
try { on = localStorage.getItem(KEY) === 'on'; } catch { /* storage blocked: stay off */ }
let ctx = null;
const listeners = new Set();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One square-wave note: frequency (Hz), start offset and length (seconds).
function note(freq, at = 0, len = 0.08, vol = 0.05, type = 'square') {
  const a = audio(); if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + len + 0.02);
}

export const isSoundOn = () => on;
export function setSound(next) {
  on = next;
  try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch { /* not saved */ }
  if (next) note(880, 0, 0.06); // a little confirmation blip (also unlocks audio on iOS)
  listeners.forEach((l) => l());
}
export function useSound() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, isSoundOn);
}

let lastBlip = 0;
export const sfx = {
  blip() {
    if (!on) return;
    const now = performance.now(); if (now - lastBlip < 70) return; lastBlip = now;
    note(1046, 0, 0.035, 0.03);
  },
  select() { if (on) { note(659, 0, 0.07); note(988, 0.07, 0.12); } },
  fanfare() { if (on) [523, 659, 784, 1046].forEach((f, i) => note(f, i * 0.1, i === 3 ? 0.35 : 0.1, 0.05)); },
  coin() { if (on) { note(988, 0, 0.08, 0.05); note(1319, 0.08, 0.3, 0.05); } },
};
