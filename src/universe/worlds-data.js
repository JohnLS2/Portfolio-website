// The two worlds orbiting the black hole, as in the hero card: the professional world on the
// inner orbit and the creative world further out. Distances are in scene units.
export const WORLDS = [
  { key: 'pro', label: 'My professional side', orbit: 7.05, speed: 0.07, phase: 2.4, tilt: 0.1, hit: 2.0, labelY: 2.3 },
  { key: 'fun', label: 'My creative side', orbit: 11.5, speed: 0.045, phase: -0.6, tilt: -0.06, hit: 1.7, labelY: 2.1 },
];

// What orbits the professional world. Each opens a panel built from src/data/content.js.
// radius/tilt/speed/phase shape its orbit around the planet (planet radius is about 1).
export const PRO_OBJECTS = [
  { key: 'work', label: 'Job ACcess', radius: 2.5, tilt: 0.22, speed: 0.34, phase: 0.3 },
  { key: 'stack', label: 'Stack', radius: 3.15, tilt: -0.28, speed: 0.24, phase: 1.9 },
  { key: 'journey', label: 'Journey', radius: 2.8, tilt: 0.34, speed: 0.29, phase: 3.5 },
  { key: 'contact', label: 'Contact', radius: 3.5, tilt: -0.12, speed: 0.2, phase: 5.0 },
];
