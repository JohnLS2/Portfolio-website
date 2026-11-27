import { useSyncExternalStore } from 'react';

// Hidden coins across the portfolio and the universe. Found coins are remembered on the
// visitor's device; finding them all unlocks the creative world's bonus stage.

export const COIN_IDS = ['about', 'stack', 'journey', 'footer', 'pro', 'fun'];
export const COIN_TOTAL = COIN_IDS.length;
const KEY = 'jls-coins';

let found = new Set();
try { found = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter((id) => COIN_IDS.includes(id))); } catch { /* storage blocked */ }
const listeners = new Set();
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch { /* not saved: lasts this visit */ }
  listeners.forEach((l) => l());
};

// Returns how many coins are found after collecting this one.
export function collectCoin(id) {
  if (!found.has(id)) { found = new Set(found).add(id); save(); }
  return found.size;
}
export function resetCoins() { found = new Set(); save(); }
export function useCoins() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => found);
}
