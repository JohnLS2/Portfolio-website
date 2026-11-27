// John's room as lit pixel art. The scene is painted into a 320×180 albedo buffer (base colours,
// textures, object ids), then lit every frame by real point lights (monitor, lamp, string bulbs,
// window moonlight) and dithered into pixel-art colour steps. The window stays transparent so the
// live 3D universe shows through it.

export const W = 320, H = 180;
const N = W * H;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const IDS = { gallery: 1, faves: 2, now: 3, quests: 4, save: 5, bonus: 6 };

const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

const P = {
  ceil: '#140C26', wall: '#2C1C4A', stripe: '#311F53', base: '#1A1030',
  floor: '#4E3624', plank: '#35251A', wood: '#6E4B2E', woodHi: '#8F6744', woodLo: '#4A3220',
  ink: '#120A20', cyan: '#38E1FF', orange: '#FFB347', pink: '#FF5D8F', gold: '#FFD23F',
};
const BULBS = ['#FFD23F', '#FF5D8F', '#7AE582', '#B996FF'];
const sag = (x) => 9 + Math.round(2.5 * Math.abs(Math.sin((Math.PI * x) / 64)));

// Builds the albedo, emission, id, window-hole and shade buffers for the whole room.
export function buildScene({ art = {}, bonus = false } = {}) {
  const alb = new Float32Array(N * 3), emi = new Float32Array(N), ids = new Uint8Array(N);
  const hole = new Uint8Array(N), shade = new Float32Array(N).fill(1);
  const blink = []; // [pixel index, group] for pixels that blink (bulbs, phone)

  const put = (i, c, o) => {
    const a = o.a ?? 1;
    alb[i * 3] = alb[i * 3] * (1 - a) + c[0] * a;
    alb[i * 3 + 1] = alb[i * 3 + 1] * (1 - a) + c[1] * a;
    alb[i * 3 + 2] = alb[i * 3 + 2] * (1 - a) + c[2] * a;
    if (o.id !== undefined) ids[i] = o.id;
    if (o.emit !== undefined) emi[i] = o.emit;
    if (o.blink !== undefined) blink.push([i, o.blink]);
    hole[i] = 0;
  };
  // Filled rectangle. tex: brightness noise amount (fabric, paint); grain: horizontal wood grain.
  const rect = (x, y, w, h, col, o = {}) => {
    const c = typeof col === 'string' ? hex(col) : col;
    for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(H, Math.floor(y + h)); yy++) {
      for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(W, Math.floor(x + w)); xx++) {
        let k = 1;
        if (o.tex) k += (noise(xx, yy) - 0.5) * o.tex;
        if (o.grain) k += (noise(Math.floor(xx / 5), yy) - 0.5) * o.grain;
        put(yy * W + xx, k === 1 ? c : [c[0] * k, c[1] * k, c[2] * k], o);
      }
    }
  };
  const shadow = (x, y, w, h, amount) => {
    const cx = x + w / 2, cy = y + h / 2;
    for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) {
      const d = Math.hypot((xx - cx) / (w / 2), (yy - cy) / (h / 2));
      if (d < 1) shade[yy * W + xx] *= 1 - amount * (1 - d * d);
    }
  };

  // ---- Room shell ----
  rect(0, 0, W, 128, P.wall, { tex: 0.08 });
  for (let i = 0; i < 20; i++) rect(i * 16 + 8, 0, 8, 124, P.stripe, { tex: 0.08 });
  for (let i = 0; i < 20; i++) rect(i * 16 + 8, 0, 1, 124, '#26183F');
  rect(0, 0, W, 5, P.ceil); rect(0, 5, W, 1, '#0C0718');
  for (const vx of [64, 232]) { rect(vx, 0, 22, 4, '#211638'); for (let k = 0; k < 5; k++) rect(vx + 2 + k * 4, 1, 2, 2, '#0C0718'); }
  rect(0, 122, W, 2, '#3A2A5C'); rect(0, 124, W, 4, P.base);
  // Floor: planks with their own tone, grain and staggered seams.
  for (let row = 0; row < 7; row++) {
    const y = 128 + row * 8;
    rect(0, y, W, 8, P.floor, { grain: 0.22 });
    for (let k = 0; k < 6; k++) {
      const x0 = (row * 37 + k * 64) % W, tone = 0.88 + noise(row, k) * 0.24;
      rect(x0, y, 64, 8, [hex(P.floor)[0] * tone, hex(P.floor)[1] * tone, hex(P.floor)[2] * tone], { grain: 0.22 });
      rect(x0, y, 1, 7, P.plank);
    }
    rect(0, y + 7, W, 1, P.plank);
  }

  // ---- Window (the glass area is a hole onto the live universe) ----
  for (let y = 18; y < 60; y++) for (let x = 204; x < 288; x++) hole[y * W + x] = 1;
  rect(188, 12, 116, 2, P.gold);
  rect(200, 14, 92, 4, P.ink); rect(200, 60, 92, 4, P.ink); rect(200, 14, 4, 50, P.ink); rect(288, 14, 4, 50, P.ink);
  rect(245, 18, 2, 42, P.ink); rect(204, 38, 84, 2, P.ink);
  rect(196, 64, 100, 3, P.wood, { grain: 0.2 }); rect(196, 64, 100, 1, P.woodHi);
  for (const cx of [190, 292]) {
    rect(cx, 13, 10, 56, '#D9558A', { tex: 0.12 });
    rect(cx + 2, 13, 2, 56, '#AE3F6B'); rect(cx + 6, 13, 1, 56, '#F07AA6'); rect(cx + 8, 13, 1, 56, '#AE3F6B');
    rect(cx, 66, 10, 3, '#C24B7B');
  }

  // ---- Ceiling fan and string lights ----
  // The blades are painted each frame (see fanBlades) so the fan can turn.
  rect(164, 5, 2, 3, '#0C0718'); rect(160, 8, 10, 3, '#3B2F66'); rect(161, 8, 8, 1, '#4F4384');
  rect(163, 11, 4, 2, '#FFF1C2', { emit: 0.9 });
  for (let x = 0; x < W; x += 4) rect(x, sag(x), 4, 1, '#0C0718');
  for (let b = 0; b < 18; b++) {
    const x = 8 + b * 18, y = sag(x) + 1, g = b % 4;
    rect(x, y, 2, 1, '#0C0718');
    rect(x, y + 1, 2, 3, BULBS[g], { emit: 1, blink: g });
    rect(x, y + 1, 1, 1, '#FFF6E0', { emit: 1, blink: g });
  }

  // ---- Left wall: guitar, framed art (Gallery), pinned sketches ----
  rect(6, 36, 4, 5, P.woodLo); rect(5, 37, 1, 1, '#C9C2D8'); rect(10, 37, 1, 1, '#C9C2D8');
  rect(7, 41, 2, 27, P.wood, { grain: 0.2 }); rect(7, 41, 1, 27, P.woodHi);
  rect(3, 66, 10, 10, '#B5713A', { grain: 0.18 }); rect(2, 75, 12, 15, '#B5713A', { grain: 0.18 }); rect(3, 89, 10, 2, '#B5713A');
  rect(3, 66, 10, 1, '#D48E50'); rect(2, 75, 1, 14, '#D48E50'); rect(13, 76, 1, 14, '#8E5428');
  rect(6, 78, 4, 4, '#2A1A12'); rect(5, 85, 6, 1, P.woodLo);
  for (let s = 0; s < 3; s++) rect(7 + (s % 2), 41, 1, 44, '#E9E2FF', { a: 0.25 });
  shadow(0, 88, 16, 8, 0.4);

  const frame = (x, y, w, h, piece, scene) => {
    rect(x + w / 2 - 0.5, y - 5, 1, 5, P.ink);
    rect(x, y, w, h, P.gold, { id: IDS.gallery }); rect(x, y, w, 1, '#FFE680', { id: IDS.gallery });
    rect(x + 1, y + 1, w - 2, h - 2, '#7A4A00', { id: IDS.gallery });
    const iw = w - 4, ih = h - 4;
    if (piece) {
      for (let yy = 0; yy < ih; yy++) for (let xx = 0; xx < iw; xx++) {
        const j = (yy * iw + xx) * 4;
        put((y + 2 + yy) * W + x + 2 + xx, [piece[j] / 255, piece[j + 1] / 255, piece[j + 2] / 255], { id: IDS.gallery, emit: 0.42 });
      }
    } else {
      rect(x + 2, y + 2, iw, ih, scene[0], { id: IDS.gallery, tex: 0.1 });
      rect(x + 2, y + 2 + Math.round(ih * 0.55), iw, Math.round(ih * 0.45), scene[1], { id: IDS.gallery, tex: 0.1 });
    }
    shadow(x - 1, y + h - 1, w + 4, 4, 0.35);
  };
  frame(22, 26, 44, 34, art[1], ['#FF8BD8', '#4F3BA3']);
  frame(72, 30, 30, 24, art[2], ['#7FB8FF', '#3EA24A']);
  frame(45, 63, 16, 22, art[3], ['#FFD23F', '#FF5D8F']);
  const note = (x, y, w, h) => {
    rect(x, y, w, h, '#E8DCC0', { tex: 0.06 }); rect(x, y + h - 1, w, 1, '#C9BB9C'); rect(x + Math.floor(w / 2) - 1, y - 1, 2, 2, P.pink);
    for (let l = 0; l < 4; l++) rect(x + 2, y + 3 + l * 3, w - 4 - (l % 2) * 3, 1, '#8C7E62', { a: 0.8 });
    shadow(x, y + h - 1, w + 2, 3, 0.3);
  };
  note(74, 62, 13, 16); note(92, 66, 14, 17); note(106, 30, 11, 14);

  // ---- Bed ----
  shadow(6, 118, 112, 18, 0.6);
  rect(10, 90, 6, 40, P.wood, { grain: 0.2 }); rect(10, 88, 6, 2, P.woodHi); rect(10, 90, 1, 40, P.woodHi);
  rect(16, 104, 94, 14, '#E2DCF0', { tex: 0.05 }); rect(16, 104, 94, 1, '#FFFFFF');
  rect(18, 98, 22, 8, '#F4EFFF', { tex: 0.05 }); rect(19, 98, 20, 1, '#FFFFFF'); rect(18, 105, 22, 1, '#C9C2D8');
  rect(42, 101, 68, 18, '#5B3F86', { tex: 0.14 }); rect(42, 101, 68, 2, '#7A5BB0');
  for (let i = 0; i < 9; i++) rect(46 + i * 7, 106 + (i % 3) * 4, 3, 2, '#7A5BB0');
  rect(42, 117, 68, 2, '#4A3270');
  rect(42, 101, 8, 18, '#D9D2E8', { tex: 0.05 }); rect(42, 101, 8, 1, '#FFFFFF');
  rect(16, 118, 94, 6, P.wood, { grain: 0.2 }); rect(16, 118, 94, 1, P.woodHi);
  rect(18, 124, 3, 5, P.woodLo); rect(104, 124, 3, 5, P.woodLo);

  // ---- Cactus ----
  rect(111, 115, 10, 9, '#B5653A', { tex: 0.1 }); rect(110, 113, 12, 2, '#C97848'); rect(111, 115, 2, 9, '#C97848');
  rect(114, 100, 4, 13, '#3E9A4A'); rect(115, 100, 1, 13, '#5CCF5A');
  rect(111, 104, 3, 2, '#3E9A4A'); rect(111, 101, 2, 4, '#3E9A4A'); rect(118, 106, 3, 2, '#3E9A4A'); rect(119, 103, 2, 4, '#3E9A4A');
  shadow(108, 122, 18, 5, 0.4);

  // ---- Woven oval rug: rose, cream and plum bands, a diamond in the middle, fringe at both ends ----
  {
    const cx = 158, cy = 161, rx = 50, ry = 11;
    const bands = ['#B8436F', '#E8D2B8', '#6A3D8C', '#E8D2B8', '#4E2C6E'];
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d > 1) continue;
      const band = d > 0.86 ? 0 : d > 0.78 ? 1 : d > 0.6 ? 2 : d > 0.53 ? 3 : 4;
      rect(x, y, 1, 1, bands[band], { tex: 0.12 });
    }
    // Diamond motif and a few woven dots.
    for (let k = 0; k <= 5; k++) { rect(cx - k, cy - 5 + k, 1, 1, '#E8D2B8'); rect(cx + k, cy - 5 + k, 1, 1, '#E8D2B8'); rect(cx - k, cy + 5 - k, 1, 1, '#E8D2B8'); rect(cx + k, cy + 5 - k, 1, 1, '#E8D2B8'); }
    rect(cx - 1, cy - 1, 3, 3, '#B8436F');
    for (const dx of [-24, -16, 16, 24]) rect(cx + dx, cy, 2, 1, '#E8D2B8');
    // Fringe.
    for (let y = cy - 6; y <= cy + 6; y += 2) { rect(cx - rx - 4, y, 4, 1, '#E8D2B8'); rect(cx + rx + 1, y, 4, 1, '#E8D2B8'); }
    shadow(cx - rx - 4, cy - ry + 2, rx * 2 + 8, ry * 2 + 2, 0.25);
  }

  // ---- Bookcase (Faves) ----
  const F = { id: IDS.faves };
  shadow(116, 120, 62, 10, 0.55);
  rect(125, 37, 44, 84, '#1E1230', { ...F, tex: 0.06 });
  rect(122, 34, 3, 90, P.wood, { ...F, grain: 0.2 }); rect(169, 34, 3, 90, P.wood, { ...F, grain: 0.2 }); rect(122, 34, 50, 3, P.woodHi, F); rect(122, 34, 1, 90, P.woodHi, F);
  for (const y of [62, 90, 121]) { rect(125, y, 44, 3, P.wood, { ...F, grain: 0.2 }); rect(125, y, 44, 1, P.woodHi, F); shadow(125, y - 4, 44, 5, 0.35); }
  rect(127, 44, 6, 18, '#C9384C', F); rect(128, 46, 4, 2, '#FFF6E0', F); rect(127, 44, 1, 18, '#E0566A', F);
  rect(134, 44, 6, 18, '#3F6B3A', F); rect(135, 46, 4, 2, '#FFF6E0', F); rect(134, 44, 1, 18, '#5A8A54', F);
  rect(143, 50, 11, 12, '#B996FF', F); rect(147, 55, 2, 2, '#1E1230', F); rect(143, 50, 11, 1, '#D3BCFF', F);
  rect(156, 50, 11, 12, P.gold, F); rect(160, 55, 2, 2, '#1E1230', F); rect(156, 50, 11, 1, '#FFE680', F);
  ['#F28C28', '#C9692A', '#1E1E2A', '#2B2B3A', '#E9E9F2', '#C9C9D6', '#3DB36B', '#2E8F55', '#FF5D8F', '#4F5BD6'].forEach((c, i) => {
    rect(127 + i * 4, 69 + (i % 3), 3, 21 - (i % 3), c, F); rect(127 + i * 4, 69 + (i % 3), 1, 21 - (i % 3), '#FFFFFF', { ...F, a: 0.15 });
  });
  rect(128, 104, 12, 17, P.ink, F); rect(131, 108, 6, 6, '#3B2F66', F); rect(133, 110, 2, 2, '#B996FF', F);
  rect(144, 115, 18, 6, '#1E1E2A', F); rect(144, 115, 18, 1, '#3A3A4E', F); rect(158, 117, 2, 1, '#7AE582', { ...F, emit: 1 });
  rect(126, 27, 12, 7, '#B5653A', { ...F, tex: 0.1 }); rect(125, 26, 14, 2, '#C97848', F);
  [[127, 22], [131, 20], [135, 23], [129, 24], [133, 25]].forEach(([x, y], i) => rect(x, y, 3, 4, i % 2 ? '#5CCF5A' : '#3E9A4A', F));
  [[125, 34], [124, 40], [123, 46], [124, 52], [125, 58]].forEach(([x, y], i) => rect(x, y, 2, 4, i % 2 ? '#5CCF5A' : '#3E9A4A', F));
  if (bonus) {
    const B = { id: IDS.bonus };
    rect(153, 20, 12, 4, P.gold, B); rect(151, 20, 2, 5, '#E0A800', B); rect(165, 20, 2, 5, '#E0A800', B);
    rect(155, 24, 8, 4, P.gold, B); rect(158, 28, 2, 3, '#E0A800', B); rect(155, 31, 8, 3, '#7A4A00', B); rect(156, 21, 1, 5, '#FFF6E0', { ...B, emit: 0.6 });
  }

  // ---- Desk, lamp, pencil cup, mug ----
  shadow(190, 120, 122, 16, 0.6);
  rect(196, 96, 110, 4, P.wood, { grain: 0.25 }); rect(196, 96, 110, 1, P.woodHi);
  rect(198, 100, 3, 24, P.woodLo); rect(302, 100, 3, 24, P.woodLo);
  rect(272, 100, 30, 10, '#5A3C25', { grain: 0.2 }); rect(272, 100, 30, 1, '#6E4C31'); rect(285, 104, 4, 1, P.gold);
  rect(198, 89, 5, 7, '#2E5A8A'); rect(198, 86, 1, 3, P.gold); rect(200, 85, 1, 4, P.pink); rect(202, 87, 1, 2, '#7AE582');
  rect(252, 90, 5, 6, '#E9E4F5'); rect(257, 92, 2, 2, '#E9E4F5');
  rect(296, 93, 8, 3, P.ink); rect(299, 80, 2, 13, P.ink);
  rect(295, 74, 11, 6, P.orange, { emit: 0.85 }); rect(295, 74, 11, 1, '#FFD9A0', { emit: 1 }); rect(297, 80, 7, 1, '#FFF1C2', { emit: 1 });

  // ---- Monitor (Now) ----
  const M = { id: IDS.now };
  rect(206, 64, 46, 30, P.ink, M);
  rect(208, 66, 42, 25, '#0A3343', { ...M, emit: 0.9 });
  rect(211, 69, 14, 2, '#7AE582', { ...M, emit: 1 }); rect(211, 73, 24, 1, P.cyan, { ...M, emit: 1 }); rect(214, 76, 20, 1, P.cyan, { ...M, emit: 0.9 });
  rect(214, 79, 16, 1, P.cyan, { ...M, emit: 0.9 }); rect(211, 82, 22, 1, P.cyan, { ...M, emit: 0.8 }); rect(211, 86, 8, 1, '#7AE582', { ...M, emit: 1 });
  rect(220, 86, 2, 1, '#E9FFFF', { ...M, emit: 1, blink: 5 });
  rect(208, 66, 42, 1, '#5FF0FF', { ...M, emit: 0.8 });
  rect(226, 94, 6, 2, P.ink, M); rect(221, 95, 16, 1, P.ink, M);

  // ---- Notebook (Quest log) and phone (Save point) ----
  const Q = { id: IDS.quests };
  rect(258, 91, 20, 5, '#F4EFFF', Q); rect(267, 91, 2, 5, '#B996FF', Q);
  rect(260, 92, 5, 1, '#A99BC4', Q); rect(270, 92, 6, 1, '#A99BC4', Q); rect(260, 94, 4, 1, '#A99BC4', Q); rect(264, 89, 10, 1, P.gold, Q);
  const S = { id: IDS.save };
  rect(283, 87, 8, 9, P.ink, S); rect(284, 88, 6, 7, '#4F5BD6', { ...S, emit: 0.5 }); rect(289, 86, 3, 3, P.pink, { ...S, emit: 1, blink: 6 });

  // ---- Pixel John at the desk (hoodie, headphones), then the chair in front of him ----
  rect(217, 98, 27, 10, '#B83A68', { tex: 0.08 }); rect(217, 98, 27, 1, '#E05A8C');
  rect(223, 96, 15, 5, '#9A2F57'); rect(224, 100, 13, 1, '#7E2547');
  rect(228, 95, 5, 2, '#C98E66');
  rect(226, 84, 9, 1, '#3A2418'); rect(225, 85, 11, 1, '#3A2418'); rect(224, 86, 13, 9, '#3A2418'); rect(225, 95, 11, 1, '#3A2418');
  rect(227, 88, 2, 1, '#4E3222'); rect(231, 90, 3, 1, '#4E3222'); rect(228, 92, 2, 1, '#4E3222');
  rect(225, 83, 11, 1, '#1E1E2A'); rect(223, 84, 2, 4, '#1E1E2A'); rect(236, 84, 2, 4, '#1E1E2A');
  rect(221, 87, 4, 7, '#1E1E2A'); rect(236, 87, 4, 7, '#1E1E2A');
  rect(216, 104, 29, 17, '#3F4BC4', { tex: 0.06 }); rect(218, 106, 25, 13, '#3340AA', { tex: 0.06 }); rect(216, 104, 29, 1, '#6A78FF');
  rect(228, 121, 5, 7, P.ink); rect(220, 128, 21, 2, P.ink); rect(219, 130, 3, 2, '#1E1E2A'); rect(239, 130, 3, 2, '#1E1E2A');
  shadow(208, 128, 46, 10, 0.6);

  return { alb, emi, ids, hole, shade, blink };
}

// Light sources. pos in grid units, col 0..1, r = falloff radius, k = strength.
const STATIC_LIGHTS = [
  { pos: [300, 77], col: hex('#FFA84D'), r: 56, k: 1.8 },   // desk lamp
  { pos: [246, 40], col: hex('#8C78FF'), r: 85, k: 0.7 },   // moonlight from the window
  { pos: [80, 40], col: hex('#C79BFF'), r: 95, k: 0.42 },    // soft violet fill from the string lights
  { pos: [165, 13], col: hex('#FFE2A8'), r: 26, k: 0.35 },  // fan light
];
const MONITOR = { pos: [229, 79], col: hex('#3EE4FF'), r: 62, k: 1.6 };
const AMBIENT = hex('#6A5AA8').map((v) => v * 0.78);

// Precomputes the light that doesn't change frame to frame, plus the monitor and bulb falloff maps.
export function buildLights(scene) {
  const base = new Float32Array(N * 3), mon = new Float32Array(N);
  const bulbs = [];
  for (let b = 0; b < 18; b++) { const x = 8 + b * 18; bulbs.push({ pos: [x + 1, sag(x) + 3], col: hex(BULBS[b % 4]), group: b % 4 }); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    let r = AMBIENT[0], g = AMBIENT[1], b = AMBIENT[2];
    for (const L of STATIC_LIGHTS) {
      const d2 = (x - L.pos[0]) ** 2 + (y - L.pos[1]) ** 2, f = L.k * Math.exp(-d2 / (L.r * L.r));
      r += L.col[0] * f; g += L.col[1] * f; b += L.col[2] * f;
    }
    base[i * 3] = r; base[i * 3 + 1] = g; base[i * 3 + 2] = b;
    mon[i] = MONITOR.k * Math.exp(-((x - MONITOR.pos[0]) ** 2 + (y - MONITOR.pos[1]) ** 2) / (MONITOR.r * MONITOR.r));
  }
  // Each bulb lights a small patch of wall around it.
  const patches = bulbs.map((B) => {
    const R = 16, pix = [];
    for (let y = Math.max(0, B.pos[1] - R); y < Math.min(H, B.pos[1] + R); y++) for (let x = Math.max(0, B.pos[0] - R); x < Math.min(W, B.pos[0] + R); x++) {
      const f = 0.75 * Math.exp(-((x - B.pos[0]) ** 2 + (y - B.pos[1]) ** 2) / 70);
      if (f > 0.01) pix.push(y * W + x, f);
    }
    return { ...B, pix };
  });
  return { base, mon, patches, scene };
}

// Pixels that move: the ceiling fan's four blades (seen from slightly below, so the blades
// behind the hub sit a pixel higher and darker) and steam curling up from the mug.
// Returns [pixel index, r, g, b, alpha, emit] entries painted over the scene for one frame.
function movingPixels(t, still) {
  const out = [];
  const paint = (x, y, col, a = 1, e = 0) => { if (x >= 0 && x < W && y >= 0 && y < H) out.push([y * W + x, ...col, a, e]); };
  const hub = (x, y) => x >= 159 && x < 171 && y >= 7 && y < 13; // fan motor and its light stay on top
  const turn = still ? 0.4 : t * 1.9;
  const blades = [0, 1, 2, 3].map((k) => turn + (k * Math.PI) / 2).sort((a, b) => Math.sin(a) - Math.sin(b)); // back to front
  const BACK = hex('#241C44'), FRONT = hex('#3D3266'), EDGE = hex('#55488C');
  for (const a of blades) {
    const front = Math.sin(a) > 0, len = 20, ex = Math.cos(a) * len, dy = Math.sin(a) * 1.6;
    for (let s = 3; s <= len; s++) {
      const x = Math.round(165 + (ex * s) / len), y = Math.round(9.5 + (dy * s) / len);
      if (hub(x, y) || hub(x, y + 1)) continue;
      paint(x, y, front ? FRONT : BACK); paint(x, y + 1, front ? hex('#2C2350') : BACK);
      if (front && Math.abs(ex) > 6 && !hub(x, y - 1)) paint(x, y - (dy < 0 ? 1 : 0), EDGE, 0.6);
    }
  }
  if (!still) {
    const STEAM = hex('#EDE6FF');
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.45 + k / 3) % 1, y = Math.round(89 - ph * 10), x = Math.round(254 + Math.sin(ph * 7 + k * 2) * 1.4);
      paint(x, y, STEAM, 0.75 * (1 - ph), 0.45);
      if (ph < 0.6) paint(x + 1, y, STEAM, 0.4 * (1 - ph), 0.45);
    }
  }
  return out;
}

// Renders one frame into an ImageData. t in seconds; hover: id of the hovered object (0 for none).
export function renderFrame(lights, img, t, hover = 0, still = false) {
  const { base, mon, patches, scene } = lights;
  const { alb, emi, ids, hole, shade, blink } = scene;
  // Paint this frame's moving pixels into the scene; they're restored after rendering.
  const saved = [];
  for (const [i, r, g, b, a, e] of movingPixels(t, still)) {
    saved.push([i, alb[i * 3], alb[i * 3 + 1], alb[i * 3 + 2], emi[i]]);
    alb[i * 3] = alb[i * 3] * (1 - a) + r * a; alb[i * 3 + 1] = alb[i * 3 + 1] * (1 - a) + g * a; alb[i * 3 + 2] = alb[i * 3 + 2] * (1 - a) + b * a;
    emi[i] = Math.max(emi[i], e * a);
  }
  const on = (g) => (still ? 1 : (Math.floor(t * 1.2 + g * 0.37) % 4 === 0 ? 0.35 : 1));
  const flick = still ? 1 : 0.94 + 0.06 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  const light = new Float32Array(base);
  for (let i = 0; i < N; i++) {
    const m = mon[i] * flick;
    light[i * 3] += MONITOR.col[0] * m; light[i * 3 + 1] += MONITOR.col[1] * m; light[i * 3 + 2] += MONITOR.col[2] * m;
  }
  for (const P2 of patches) {
    const k = on(P2.group);
    for (let j = 0; j < P2.pix.length; j += 2) {
      const i = P2.pix[j], f = P2.pix[j + 1] * k;
      light[i * 3] += P2.col[0] * f; light[i * 3 + 1] += P2.col[1] * f; light[i * 3 + 2] += P2.col[2] * f;
    }
  }
  const blinkOff = new Uint8Array(N);
  if (!still) for (const [i, g] of blink) {
    if (g < 4 && on(g) < 1) blinkOff[i] = 1;
    if (g === 5 && Math.floor(t * 2) % 2) blinkOff[i] = 1; // screen cursor
    if (g === 6 && Math.floor(t * 1.4) % 2) blinkOff[i] = 1; // phone notification
  }
  const d = img.data, levels = 26;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = i * 4;
    if (hole[i]) { d[o + 3] = 0; continue; }
    const th = BAYER[(y & 3) * 4 + (x & 3)];
    const e = blinkOff[i] ? emi[i] * 0.25 : emi[i], s = shade[i];
    let px = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      // Glowing surfaces (screen, bulbs, lamp) mostly show their own light rather than the room's.
      let v = alb[i * 3 + c] * (light[i * 3 + c] * s * (1 - e * 0.85) + e * 1.15);
      if (hover && ids[i] === hover) v *= 1.18;
      v = v / (1 + v * 0.18); // soft roll-off so bright spots don't clip harshly
      // Quantise in perceptual (square-root) space, so dark areas get fine steps instead of grainy dither.
      const q = Math.floor(Math.sqrt(Math.max(0, v)) * levels + (th - 0.5) * 0.75 + 0.5) / levels;
      px[c] = Math.min(1, q * q);
    }
    // A crisp pixel outline around the hovered object.
    if (hover && ids[i] === hover) {
      const edge = (x > 0 && ids[i - 1] !== hover) || (x < W - 1 && ids[i + 1] !== hover) || (y > 0 && ids[i - W] !== hover) || (y < H - 1 && ids[i + W] !== hover);
      if (edge) px = [1, 0.82, 0.25];
    }
    d[o] = px[0] * 255; d[o + 1] = px[1] * 255; d[o + 2] = px[2] * 255; d[o + 3] = 255;
  }
  for (let k = saved.length - 1; k >= 0; k--) {
    const [i, r, g, b, e] = saved[k];
    alb[i * 3] = r; alb[i * 3 + 1] = g; alb[i * 3 + 2] = b; emi[i] = e;
  }
  return img;
}

// Loads an image and returns its pixels cropped to fill a w×h frame (for paintings on the wall).
export function framePixels(src, w, h) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d');
      const s = Math.max(w / im.width, h / im.height), dw = im.width * s, dh = im.height * s;
      x.imageSmoothingQuality = 'high';
      x.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
      resolve(x.getImageData(0, 0, w, h).data);
    };
    im.onerror = () => resolve(null);
    im.src = src;
  });
}
