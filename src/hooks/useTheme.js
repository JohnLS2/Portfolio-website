import { useEffect, useState } from 'react';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function current() {
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return media().matches ? 'dark' : 'light';
}

// Returns the active theme and a toggle. A manual choice is saved and wins over
// the device setting; without one, the page keeps following the device.
export function useTheme() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    // Stay in sync with the device setting and with toggles made by any other component.
    const m = media();
    const sync = () => setTheme(current());
    m.addEventListener('change', sync);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { m.removeEventListener('change', sync); mo.disconnect(); };
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage blocked: choice lasts this visit only */ }
    setTheme(next);
  };

  return [theme, toggle];
}
