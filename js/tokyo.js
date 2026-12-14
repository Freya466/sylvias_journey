// Tokyo, 東京: sakura morning. Mt Fuji far behind the left page and a pale skyline behind the right; Tokyo Tower in
// orange-and-white lattice; tall apartment towers; an elevated line whose silver train shuttles along its viaduct; a
// shrine hall behind a vermilion torii; small shops; sakura trees shedding petals; a scramble crossing whose walkers
// cross when the signal turns. Rows run tallest at the back to smallest at the front; every piece folds forward
// inside its page. The hero carries shopping bags.
import * as P2 from '../lib/paperkit-2d.js';
import { printText, CJK } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { roundTree, pine, traffic } from './common.js';

const D = P2.draw2;
export const C = {
  sakura: '#f2b8c6', sakuraD: '#df8fa6', sakuraL: '#fbdfe6', orange: '#e0602e', orangeD: '#b84a24', white: '#f4efe6',
  torii: '#d0482e', toriiD: '#9c3220', ink: '#2e2420', roofG: '#5a6a62', concrete: '#ddd5cc', concreteD: '#bfb4a8',
  glass: '#aebfc6', glassD: '#7f949c', silver: '#d8d6d0', green: '#6fa86a', fuji: '#8ea4c2', fujiD: '#6f86a6', snow: '#f6f2ec',
  sky0: '#e9c8d2', sky1: '#d8b8c8', trunk: '#5e4036', road: '#b9b0aa', stripe: '#f3eee6', skin: '#f0cfb0',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];

// ---- the ground: a road band along the page, a scramble crossing on the right page ------------------------------
export function groundTokyo(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 71 : 73);
  // asphalt band (z 0.4 .. 4.6) with a faint grain and kerb lines
  g.fillStyle = P2.rgba(C.road, 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#a69c96' : '#cbc3bc', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#efe8de', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  const zebra = (xa, xb) => { g.fillStyle = C.stripe; for (let z = 0.7; z < 4.4; z += 0.55) g.fillRect(X(xa), Z(z), (xb - xa) * ppu, 0.3 * ppu); };
  if (side > 0) {
    zebra(7.5, 12.5); zebra(22.5, 27.5);
    // the scramble: two diagonal bands of stripes between the crossings
    g.save(); g.strokeStyle = P2.rgba(C.stripe, 0.85); g.lineWidth = 0.28 * ppu;
    for (const [a, b] of [[[12.8, 0.7], [22.2, 4.3]], [[12.8, 4.3], [22.2, 0.7]]]) {
      const n = 14; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; g.beginPath(); g.moveTo(X(x - 0.5), Z(z)); g.lineTo(X(x + 0.5), Z(z)); g.stroke(); }
    }
    g.restore();
  } else {
    g.fillStyle = P2.rgba(C.stripe, 0.8); for (let x = x0 + 1; x < x1 - 1; x += 2.2) g.fillRect(X(x), Z(2.45), 1.2 * ppu, 0.12 * ppu);   // the centre line
    zebra(-9.5, -5.5);
  }
}

// ---- far: Mt Fuji with a cloud band; a pale skyline --------------------------------------------------------------
export function fuji(rnd) {
  const sail = []; for (let i = 0; i <= 40; i++) { const t = i / 40, x = -13 + t * 26, d = Math.abs(x) / 13; sail.push([x, d < 0.07 ? 6.4 : 6.4 * Math.pow(1 - (d - 0.07) / 0.93, 1.55) + 0.25]); }
  const mt = [[13, 0], ...sail.reverse(), [-13, 0]];
  const paint = (P) => {
    P.gradient(C.fuji, C.fujiD, 0); P.felt(0.35);
    P.layer((g) => { g.beginPath(); g.moveTo(-4.2, 3.2); for (let x = -4.2; x <= 4.2; x += 0.35) g.lineTo(x, 3.6 + (Math.abs(Math.sin(x * 2.3)) * 0.7) + 0.6 * (1 - Math.abs(x) / 4.2)); g.lineTo(1.0, 6.8); g.lineTo(-1.0, 6.8); g.closePath(); g.fill(); }, C.snow, { depth: 0.7 });
    P.layer((g) => { g.beginPath(); g.arc(-9, 9.6, 1.5, 0, 7); g.fill(); }, '#fbe6d6', { depth: 0.4 });
    P.innerShade('#3a3a5a', { alpha: 0.22, blurPx: 10 });
  };
  const hills = (h, ph, col) => { const p = [[15, 0]]; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([15 - t * 30, h * (0.6 + 0.25 * Math.sin(t * 6 + ph) + 0.15 * Math.sin(t * 13 + ph))]); } p.push([-15, 0]);
    return { pts: p, paint: (P) => { P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.08), 0); P.felt(0.3); P.innerShade('#4a3040', { alpha: 0.2, blurPx: 8 }); } }; };
  const cloud = []; for (let i = 0; i <= 50; i++) { const t = i / 50, x = 14 - t * 28; cloud.push([x, 1.7 + 0.35 * Math.abs(Math.sin(t * 17))]); } const cl = [[14, 0], ...cloud, [-14, 0]];
  return [{ pts: mt, paint, z: 0 }, { pts: cl, paint: (P) => { P.fill('#f6e8ea'); P.felt(0.3); P.innerShade('#a08090', { alpha: 0.15, blurPx: 8 }); }, z: 0.3 },
    { ...hills(2.6, 1.3, '#c9aab8'), z: 0.6 }];
}
export function skyline(rnd) {
  const block = (h0, col, seed) => { const r = P2.rng(seed), p = [[15, 0]]; let x = 15; while (x > -15) { const w = 1.2 + r() * 2.2, h = h0 * (0.45 + r() * 0.6); p.push([x, h], [Math.max(-15, x - w), h]); x -= w; } p.push([-15, 0]);
    return p; };
  const flat = (col, dot) => (P) => { P.fill(col); P.felt(0.3); P.marks('window', { color: dot, alpha: 0.35, size: 0.18, density: 0.5 }); P.innerShade('#4a3a50', { alpha: 0.18, blurPx: 8 }); };
  return [{ pts: block(6.4, 0, 5), paint: flat('#d6c2cc', '#f6e8ea'), z: 0 }, { pts: block(4.4, 0, 9), paint: flat('#c2aebd', '#efe0e6'), z: 0.4 }];
}

// ---- Tokyo Tower: an orange-and-white lattice, the gaps between braces cut out -----------------------------------
const TW = (y) => 3.7 * Math.pow(Math.max(0, 1 - y / 14.4), 1.7) + 0.28;   // half width of the frame at y
const LW = (y) => 0.62 * (1 - y / 16) + 0.12;                               // a leg's width at y
const LEVELS = [1.7, 3.3, 4.9, 6.4, 7.3, 8.8, 10.2, 11.5, 12.2, 13.2, 14.2];
const DECKS = new Set([6.4, 11.5]);
export function tower() {
  const env = (y0, y1, pad = 0) => [[-TW(y0) - pad, y0], [TW(y0) + pad, y0], [TW(y1) + pad, y1], [-TW(y1) - pad, y1]];
  const draw = (g, ink) => {
    g.fillStyle = ink(C.concrete); D.rect(g, -4.6, 0, 9.2, 1.75, 0.08);                      // the foot building
    g.fillStyle = ink(C.glassD, 'print'); for (let x = -4.2; x < 4.3; x += 0.7) D.rect(g, x, 0.5, 0.45, 0.8);
    g.fillStyle = ink(C.orange);   // the legs down to the foot
    D.poly(g, [[-TW(0) - 0.1, 0.9], [-TW(0) + LW(0) + 0.2, 0.9], [-TW(3.3) + LW(3.3), 3.3], [-TW(3.3), 3.3]]);
    D.poly(g, [[TW(0) + 0.1, 0.9], [TW(0) - LW(0) - 0.2, 0.9], [TW(3.3) - LW(3.3), 3.3], [TW(3.3), 3.3]]);
    for (let i = 1; i < LEVELS.length; i++) {
      const y0 = LEVELS[i - 1], y1 = LEVELS[i];
      g.fillStyle = ink(DECKS.has(y0) ? C.white : (i % 2 ? C.orange : C.white)); D.poly(g, env(y0, y1));
    }
    for (const y of DECKS) { g.fillStyle = ink(C.white); D.poly(g, env(y - 0.05, y + 0.95, 0.45)); g.fillStyle = ink(C.glassD, 'print'); for (let x = -TW(y) - 0.2; x < TW(y) + 0.2; x += 0.42) D.rect(g, x, y + 0.25, 0.26, 0.45); }
    // the antenna mast, banded
    for (let k = 0; k < 6; k++) { g.fillStyle = ink(k % 2 ? C.white : C.orange); const y = 14.2 + k * 0.42, w = 0.3 - k * 0.03; D.rect(g, -w, y, w * 2, 0.44); }
    g.fillStyle = ink(C.orangeD); D.rect(g, -0.05, 16.7, 0.1, 0.5);
    // the leg seams (print) so the frame reads as four legs
    g.fillStyle = ink(C.orangeD, 'print');
    for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { const y = 1.7 + i * 0.42; D.rect(g, s * (TW(y) - LW(y) / 2) - 0.03, y, 0.06, 0.42); }
  };
  const [pts, paint] = piece(draw, 9.6, 17.3, 22, 'tokyo tower');
  // holes: four triangles in every lattice panel (not the decks), leaving the X braces as paper
  const holes = [];
  const shrink = (tri, k) => { const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3; return tri.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
  for (let i = 1; i < LEVELS.length; i++) {
    const y0 = LEVELS[i - 1] + 0.14, y1 = LEVELS[i] - 0.14;
    if (DECKS.has(LEVELS[i - 1]) || y1 - y0 < 0.5) continue;
    const BL = [-TW(y0) + LW(y0), y0], BR = [TW(y0) - LW(y0), y0], TR = [TW(y1) - LW(y1), y1], TL = [-TW(y1) + LW(y1), y1];
    if (BR[0] - BL[0] < 0.7) continue;
    const Cc = [(BL[0] + BR[0] + TR[0] + TL[0]) / 4, (y0 + y1) / 2], k = 0.56;
    for (const tri of [[BL, BR, Cc], [BR, TR, Cc], [TR, TL, Cc], [TL, BL, Cc]]) holes.push(shrink(tri, k));
  }
  holes.push([[-TW(1.75) + LW(1.75) + 0.15, 1.8], [TW(1.75) - LW(1.75) - 0.15, 1.8], [0.9, 2.9], [0, 3.15], [-0.9, 2.9]]);   // the arch over the foot
  return { pts, paint, holes };
}

// ---- tall apartment towers ---------------------------------------------------------------------------------------
export const apartment = (rnd, { body = C.concrete, h = 11.5, w = 6.4, glass = false, top = 'tank' } = {}) => piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, h - 0.6);
  g.fillStyle = ink(P2.shade(body, -0.12)); D.rect(g, -w / 2 - 0.12, h - 0.8, w + 0.24, 0.3);
  if (top === 'tank') { g.fillStyle = ink('#c8c0b8'); D.rect(g, -w / 4, h - 0.6, w / 2.4, 0.6, 0.1); }
  else { g.fillStyle = ink('#9a9290'); D.rect(g, w / 5, h - 0.6, 0.12, 1.2); D.rect(g, -w / 3, h - 0.6, 1.4, 0.35); }
  g.fillStyle = ink('#4a4440'); D.rect(g, -0.8, 0, 1.6, 1.6, 0.05);
  g.fillStyle = ink(C.glass, 'print'); D.rect(g, -0.7, 0.1, 1.4, 1.4);
  const floors = Math.floor((h - 2.4) / 0.95);
  for (let f = 0; f < floors; f++) {
    const y = 2.0 + f * 0.95;
    if (glass) { g.fillStyle = ink(f % 2 ? C.glass : P2.shade(C.glass, 0.08), 'print'); D.rect(g, -w / 2 + 0.3, y, w - 0.6, 0.62); g.fillStyle = ink(C.glassD, 'print'); for (let x = -w / 2 + 0.3; x < w / 2 - 0.3; x += 0.9) D.rect(g, x, y, 0.06, 0.62); }
    else {
      g.fillStyle = ink('#3e3a3a', 'print'); for (let x = -w / 2 + 0.45; x < w / 2 - 0.6; x += 1.15) D.rect(g, x, y + 0.12, 0.8, 0.5);
      g.fillStyle = ink(P2.shade(body, 0.08), 'print'); D.rect(g, -w / 2 + 0.15, y - 0.06, w - 0.3, 0.14);   // balcony slabs
      if (rnd() < 0.35) { g.fillStyle = ink(['#f2b8c6', '#a9c4a8', '#f4e4b8'][Math.floor(rnd() * 3)], 'print'); D.rect(g, -w / 2 + 0.45 + Math.floor(rnd() * 4) * 1.15, y + 0.05, 0.8, 0.18); }   // laundry, futons
    }
  }
}, w + 0.4, h + (top === 'tank' ? 0.1 : 0.7), 26, 'apartment');

// ---- the elevated line: a concrete viaduct and a silver train that shuttles along it ------------------------------
export const viaduct = (w) => piece((g, ink) => {
  // a solid lower wall with shopfronts in its arches (Tokyo's under-track izakaya), the deck, catenary posts
  g.fillStyle = ink(C.concreteD); D.rect(g, -w / 2, 0, w, 2.5);
  for (let x = -w / 2 + 0.5, i = 0; x < w / 2 - 2.6; x += 3.6, i++) {
    g.fillStyle = ink('#4a3e38', 'print'); D.poly(g, [[x + 0.45, 0], [x + 2.95, 0], [x + 2.95, 1.6], [x + 1.7, 2.15], [x + 0.45, 1.6]]);
    g.fillStyle = ink(['#c8452d', '#2e4a6a', '#e6c46a', '#f1e3c6'][i % 4], 'print'); for (let k = 0; k < 4; k++) D.rect(g, x + 0.55 + k * 0.6, 1.0, 0.52, 0.55);
    g.fillStyle = ink('#f6e2b8', 'print'); D.ell(g, x + 1.7, 1.85, 0.16, 0.2);
  }
  g.fillStyle = ink(C.concrete); D.rect(g, -w / 2, 2.4, w, 0.85, 0.05);
  g.fillStyle = ink('#8a8480', 'print'); D.rect(g, -w / 2, 3.12, w, 0.07);
  g.fillStyle = ink('#9a948e'); for (let x = -w / 2 + 0.3; x < w / 2; x += 2.4) { D.rect(g, x, 3.2, 0.09, 1.7); D.rect(g, x - 0.3, 4.75, 0.7, 0.08); }
}, w + 0.8, 5.1, 24, 'viaduct');
export const train = (cars = 3) => piece((g, ink) => {
  const cw = 3.4, x0 = -cars * cw / 2;
  g.fillStyle = ink('#8a8480'); D.rect(g, -0.3, 0, 0.6, 3.25);                              // the hidden stalk behind the viaduct
  g.fillStyle = ink('#6a6460'); D.rect(g, x0 + 0.2, 3.25, cars * cw - 0.4, 0.32);          // couplings and bogies join the cars
  for (let i = 0; i < cars; i++) {
    const x = x0 + i * cw + 0.08;
    g.fillStyle = ink(C.silver); D.rect(g, x, 3.25, cw - 0.16, 1.5, i === 0 || i === cars - 1 ? 0.3 : 0.08);
    g.fillStyle = ink(C.green); D.rect(g, x, 3.75, cw - 0.16, 0.18);
    for (const d of [0.55, 2.3]) { g.fillStyle = ink(C.green); D.rect(g, x + d, 3.35, 0.5, 1.22); g.fillStyle = ink('#3e4a50', 'print'); D.rect(g, x + d + 0.08, 4.0, 0.34, 0.45); }
    g.fillStyle = ink('#3e4a50', 'print'); D.rect(g, x + 1.2, 4.0, 0.9, 0.45, 0.05);
    g.fillStyle = ink('#9a948e'); D.rect(g, x + 1.1, 4.75, 1.0, 0.12);
  }
  g.fillStyle = ink('#9a948e'); D.poly(g, [[-0.6, 4.85], [0.6, 4.85], [0.2, 5.2], [-0.2, 5.2]]);   // the pantograph
}, 3 * 3.4 + 0.3, 5.3, 34, 'train');

// ---- the shrine: a hall behind a torii, stone lanterns ------------------------------------------------------------
export const shrineHall = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.concrete); D.rect(g, -3.8, 0, 7.6, 0.5, 0.06);
  g.fillStyle = ink('#e9dcc4'); D.rect(g, -3.0, 0.5, 6.0, 2.6);
  g.fillStyle = ink(C.torii); for (const x of [-2.9, -1.0, 0.8, 2.6]) D.rect(g, x, 0.5, 0.32, 2.6);
  g.fillStyle = ink('#3a2e28', 'print'); D.rect(g, -0.6, 0.55, 1.2, 1.9);
  g.fillStyle = ink(C.roofG); D.poly(g, [[-4.6, 2.9], [4.6, 2.9], [3.6, 3.5], [2.2, 4.6], [-2.2, 4.6], [-3.6, 3.5]]);
  g.fillStyle = ink(P2.shade(C.roofG, -0.2), 'print'); for (let x = -3.6; x < 3.7; x += 0.32) D.rect(g, x, 3.0, 0.06, 1.0);
  g.fillStyle = ink(P2.shade(C.roofG, -0.25)); D.rect(g, -2.4, 4.55, 4.8, 0.3);
  D.poly(g, [[-2.4, 4.6], [-2.9, 5.3], [-2.6, 5.35], [-2.1, 4.8]]); D.poly(g, [[2.4, 4.6], [2.9, 5.3], [2.6, 5.35], [2.1, 4.8]]);
  g.fillStyle = ink('#f1e3c6'); D.rect(g, -0.55, 2.2, 1.1, 0.55);                          // the plaque
  g.fillStyle = ink('#e8dfcc'); D.rect(g, -0.08, 1.45, 0.16, 0.75); D.ell(g, 0, 1.4, 0.22, 0.12);   // the bell rope
}, 9.6, 5.5, 30, 'shrine'), (P) => printText(P, '神社', 0, 2.47, { size: 0.36, font: CJK, color: '#3a2414' }));
export const torii = () => piece((g, ink) => {
  g.fillStyle = ink(C.toriiD); D.rect(g, -2.55, 0, 0.6, 0.35, 0.05); D.rect(g, 1.95, 0, 0.6, 0.35, 0.05);
  g.fillStyle = ink(C.torii); D.poly(g, [[-2.45, 0.3], [-2.05, 0.3], [-1.85, 5.0], [-2.25, 5.0]]); D.poly(g, [[2.45, 0.3], [2.05, 0.3], [1.85, 5.0], [2.25, 5.0]]);
  D.rect(g, -2.9, 4.2, 5.8, 0.36);                                                         // nuki
  D.rect(g, -0.18, 4.5, 0.36, 0.7);
  g.fillStyle = ink(C.torii); D.poly(g, [[-3.5, 5.15], [3.5, 5.15], [3.7, 5.55], [-3.7, 5.55]]);   // shimaki
  g.fillStyle = ink(C.ink); D.poly(g, [[-3.9, 5.5], [3.9, 5.5], [4.2, 6.05], [0, 5.85], [-4.2, 6.05]]);   // kasagi, upswept
}, 8.6, 6.2, 34, 'torii');
export const lantern = () => piece((g, ink) => {
  g.fillStyle = ink(C.concreteD); D.rect(g, -0.45, 0, 0.9, 0.3, 0.05); D.rect(g, -0.16, 0.3, 0.32, 0.9);
  g.fillStyle = ink(C.concrete); D.rect(g, -0.45, 1.15, 0.9, 0.18); D.rect(g, -0.33, 1.3, 0.66, 0.6);
  g.fillStyle = ink('#f6e2b8', 'print'); D.rect(g, -0.18, 1.42, 0.36, 0.36);
  g.fillStyle = ink(C.concreteD); D.poly(g, [[-0.62, 1.88], [0.62, 1.88], [0.15, 2.3], [-0.15, 2.3]]); D.ell(g, 0, 2.36, 0.12, 0.12);
}, 1.4, 2.5, 60, 'stone lantern');

// ---- small shops with noren, a vending machine, the crossing signal -----------------------------------------------
export const shops = () => withText(piece((g, ink) => {
  const unit = (x, body, noren, roof) => {
    g.fillStyle = ink(body); D.rect(g, x - 1.9, 0, 3.8, 4.6);
    g.fillStyle = ink(roof); D.poly(g, [[x - 2.1, 2.5], [x + 2.1, 2.5], [x + 1.8, 3.0], [x - 1.8, 3.0]]);
    g.fillStyle = ink('#3e3430', 'print'); D.rect(g, x - 1.5, 0, 3.0, 2.4);
    g.fillStyle = ink(noren); for (let i = 0; i < 4; i++) D.rect(g, x - 1.45 + i * 0.74, 1.6, 0.66, 0.85);
    g.fillStyle = ink('#4a4440', 'print'); D.rect(g, x - 1.4, 3.3, 1.1, 0.9); D.rect(g, x + 0.3, 3.3, 1.1, 0.9);
    g.fillStyle = ink('#f4ecdc'); D.rect(g, x - 1.6, 4.35, 3.2, 0.6, 0.05);
  };
  unit(-4.0, '#e8d6c6', '#2e4a6a', '#6a5a52'); unit(0, '#efe4d0', '#c8452d', '#5a6a62'); unit(4.0, '#dcd2cc', '#e6c46a', '#6a5a52');
}, 12.4, 5.0, 30, 'shops'), (P) => {
  printText(P, 'ラーメン', -4.0, 4.65, { size: 0.38, font: CJK, color: '#2e4a6a' });
  printText(P, '喫茶', 0, 4.65, { size: 0.4, font: CJK, color: '#a0302a' });
  printText(P, '本屋', 4.0, 4.65, { size: 0.4, font: CJK, color: '#5a4a2a' });
});
export const vending = () => piece((g, ink) => {
  g.fillStyle = ink('#e8eef0'); D.rect(g, -0.6, 0, 1.2, 2.3, 0.08);
  g.fillStyle = ink('#3f86b8'); D.rect(g, -0.6, 1.9, 1.2, 0.4, 0.05);
  g.fillStyle = ink('#c9d8de', 'print'); D.rect(g, -0.48, 0.95, 0.96, 0.9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ink(['#d84a3a', '#f0c04a', '#5aa06a', '#3f86b8'][(r + c) % 4], 'print'); D.rect(g, -0.42 + c * 0.23, 1.02 + r * 0.28, 0.14, 0.2); }
  g.fillStyle = ink('#4a4440', 'print'); D.rect(g, -0.4, 0.2, 0.8, 0.28);
}, 1.4, 2.4, 60, 'vending');
export const signal = () => {
  const [pts, paint] = piece((g, ink) => {
    g.fillStyle = ink('#6a6460'); D.rect(g, -0.1, 0, 0.2, 4.4);
    g.fillStyle = ink('#3a3634'); D.rect(g, 0.05, 3.0, 0.75, 1.4, 0.08);
    g.fillStyle = ink('#c8402e'); D.rect(g, 0.15, 3.75, 0.55, 0.55, 0.06);                  // the red man (printed)
    g.fillStyle = ink('#4aa06a'); D.rect(g, 0.15, 3.1, 0.55, 0.55, 0.06);                   // the green walker (lit)
    g.fillStyle = ink('#f4f0e6', 'print'); D.ell(g, 0.42, 3.53, 0.07, 0.07); D.rect(g, 0.38, 3.2, 0.08, 0.28); D.ell(g, 0.42, 4.18, 0.07, 0.07); D.rect(g, 0.38, 3.84, 0.08, 0.28);
  }, 2.0, 4.6, 60, 'signal');
  return [pts, (P) => { paint(P); P.glow((g) => D.rect(g, 0.15, 3.1, 0.55, 0.55, 0.06)); }];
};

export const sakura = (rnd) => {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: 4.4, rx: 2.4, ry: 2.0, lobes: 10, depth: 0.12, stalk: { w: 0.55, base: 0 } });
  const paint = (P) => {
    P.fill(C.trunk);
    P.layer((g) => { g.fillRect(-0.9, 2.6, 0.12, 1.2); g.fillRect(0.6, 2.7, 0.12, 1.1); }, '#4e342c', { depth: 0.4 });
    P.layer((g) => { g.beginPath(); g.ellipse(0, 4.4, 2.4, 2.0, 0, 0, 7); g.fill(); }, C.sakuraD, { depth: 0.6 });
    for (const col of [C.sakura, C.sakuraL]) P.layer((g) => { for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.0; g.beginPath(); g.arc(Math.cos(a) * r, 4.5 + Math.sin(a) * r * 0.85, 0.32 + rnd() * 0.2, 0, 7); g.fill(); } }, col, { depth: 0.7 });
    P.innerShade('#7a3a50', { alpha: 0.25, blurPx: 8 });
  };
  return [pts, paint];
};
export const azalea = (rnd) => bush(rnd, '#5e7a4a').map((L, i) => i ? { ...L, paint: (P) => { L.paint(P); P.marks('dot', { color: '#e8709a', alpha: 0.85, size: 0.16, density: 0.7 }); } } : L);
export const pigeon = () => piece((g, ink) => {
  g.fillStyle = ink('#8a8a92'); D.poly(g, [[-0.25, 0.34], [-0.66, 0.44], [-0.62, 0.3], [-0.25, 0.26]]);
  g.fillStyle = ink('#9a9aa4'); D.ell(g, -0.05, 0.32, 0.32, 0.2);
  g.fillStyle = ink('#7e8a8e'); D.ell(g, 0.22, 0.5, 0.15, 0.15);
  g.fillStyle = ink('#6a8a7a', 'print'); D.ell(g, 0.18, 0.38, 0.1, 0.06);
  g.fillStyle = ink('#c07a6a'); D.poly(g, [[0.35, 0.51], [0.46, 0.47], [0.35, 0.45]]); D.rect(g, -0.07, 0, 0.04, 0.2); D.rect(g, 0.04, 0, 0.04, 0.2);
  g.fillStyle = ink('#1a120c', 'print'); D.ell(g, 0.27, 0.53, 0.025, 0.025);
}, 1.4, 0.75, 90, 'pigeon');

/** A narrow two-storey Tokyo house: tiled eave, sliding windows, an AC unit, a potted plant by the door. */
export const house = (rnd, { body = '#e8dccb', roof = '#6a6a72', h = 5.6, w = 3.8 } = {}) => piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, h - 0.9);
  g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.35, h - 1.0], [w / 2 + 0.35, h - 1.0], [w / 2 - 0.2, h], [-w / 2 + 0.2, h]]);
  g.fillStyle = ink(P2.shade(roof, -0.25), 'print'); for (let x = -w / 2; x < w / 2; x += 0.3) D.rect(g, x, h - 0.95, 0.05, 0.85);
  g.fillStyle = ink(roof); D.rect(g, -w / 2 - 0.15, 2.2, w + 0.3, 0.22);
  g.fillStyle = ink('#4a3e38', 'print'); D.rect(g, -w / 2 + 0.35, 0, 0.95, 1.8, 0.05);
  g.fillStyle = ink('#c9d2d0', 'print'); D.rect(g, -w / 2 + 1.6, 0.6, w - 2.0, 1.1); D.rect(g, -w / 2 + 0.4, 2.8, w - 0.8, 1.1);
  g.fillStyle = ink('#8a8480', 'print'); D.rect(g, -0.02, 2.8, 0.04, 1.1); D.rect(g, -w / 2 + 1.6 + (w - 2.0) / 2 - 0.02, 0.6, 0.04, 1.1);
  if (rnd() < 0.6) { g.fillStyle = ink('#e2ded6'); D.rect(g, w / 2 - 0.95, 2.45, 0.7, 0.4, 0.04); }
}, w + 0.8, h + 0.05, 32, 'house');
/** The hero's Tokyo prop: two paper shopping bags with rope handles. */
export const bags = () => piece((g, ink) => {
  const bag = (x, w, h, col, band) => {
    g.fillStyle = ink(P2.shade(col, -0.25)); g.beginPath(); g.moveTo(x - w * 0.3, h - 0.02); g.quadraticCurveTo(x, h + 0.5, x + w * 0.3, h - 0.02); g.lineTo(x + w * 0.22, h - 0.02); g.quadraticCurveTo(x, h + 0.36, x - w * 0.22, h - 0.02); g.closePath(); g.fill();
    g.fillStyle = ink(col); D.rect(g, x - w / 2, 0, w, h, 0.03);
    g.fillStyle = ink(band, 'print'); D.rect(g, x - w / 2, h * 0.55, w, h * 0.14);
  };
  bag(-0.18, 0.62, 0.72, '#f2b8c6', '#f4efe6'); bag(0.2, 0.56, 0.6, '#f1e6d2', '#2e4a6a');
}, 1.1, 1.3, 140, 'bags');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildTokyo(K) {
  const rnd = P2.rng(1964), { pop, card, layered, cross } = K;
  const L = -1, R = 1;
  pop(L, layered(fuji(rnd), { seed: 11 }), { x: -16, z: -10.9, layer: 7.5, size: 0.9 });
  pop(R, layered(skyline(rnd), { seed: 13 }), { x: 16, z: -10.9, layer: 7.5, size: 0.9 });
  const tw = tower();
  const tt = pop(R, card(tw.pts, tw.paint, { seed: 21, ppu: 40, holes: tw.holes, glow: 0 }), { x: 12.5, z: -10.2, layer: 7, size: 0.9 });
  K.delight(tt, (p) => { K.bursts.spawn(p.world(0, 15, 0.4), { count: 30, colors: ['#e0602e', '#f4efe6', '#f6c6d2'], speed: [1.2, 2.4] }); }, 'sparkle');
  pop(L, card(...apartment(rnd, { h: 11.0, body: '#e4dcd2' }), { seed: 31 }), { x: -27.2, z: -9.6, layer: 6.5 });
  pop(L, card(...apartment(rnd, { h: 12.4, w: 5.6, glass: true, top: 'mast' }), { seed: 33 }), { x: -4.6, z: -9.6, layer: 6.5 });
  pop(R, card(...apartment(rnd, { h: 12.0, body: '#d9cfc6' }), { seed: 35 }), { x: 27.0, z: -9.6, layer: 6.5 });
  pop(R, card(...apartment(rnd, { h: 9.4, w: 5.2, glass: true, top: 'mast' }), { seed: 37 }), { x: 4.0, z: -9.4, layer: 6.4 });
  // denser back rows: lower towers in the gaps (Fuji's peak stays clear between x -19 and -12)
  pop(L, card(...apartment(rnd, { h: 8.4, w: 4.6, body: '#d6ccc4' }), { seed: 38 }), { x: -22.4, z: -9.0, layer: 6.3 });
  pop(L, card(...apartment(rnd, { h: 9.0, w: 4.6, glass: true, top: 'mast' }), { seed: 39 }), { x: -9.8, z: -9.0, layer: 6.3 });
  pop(R, card(...apartment(rnd, { h: 10.6, w: 4.8, body: '#e6ddd0' }), { seed: 40 }), { x: 21.0, z: -9.0, layer: 6.3 });
  pop(R, card(...apartment(rnd, { h: 7.8, w: 4.2, body: '#cfc6be', top: 'mast' }), { seed: 36 }), { x: 29.6, z: -8.8, layer: 6.2 });
  // the elevated line: viaduct on both pages, a train shuttling on each (it never crosses the gutter)
  for (const [side, cx, lo, hi, ph] of [[L, -16, -25.2, -7.0, 0], [R, 16, 7.0, 25.2, 4.5]]) {
    pop(side, card(...viaduct(30), { seed: 41 + side }), { x: cx, z: -7.6, layer: 5 });
    const tr = pop(side, card(...train(3), { seed: 45 + side, ppu: 40 }), { x: lo, z: -8.0, layer: 5.5 });
    let speed = 1;
    K.delight(tr, (p) => { speed = 2.4; K.bursts.spawn(p.world(0, 5.4, 0.3), { count: 14, colors: ['#f4efe6', '#d8d6d0'], speed: [0.6, 1.2] }); }, 'train');
    let u = ph;
    K.onStep((t, dt) => {
      if (tr.h.p < 0.95) return;
      speed += (1 - speed) * dt * 0.5; u += dt * speed;
      const period = 9, k = (u % period) / period, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);   // ease into each platform, dwell, back
      tr.x = lo + (hi - lo) * e; tr.h.group.position.x = tr.x;
    });
  }
  // the shrine on the left, shops and the crossing on the right
  const sh = pop(L, card(...shrineHall(), { seed: 51 }), { x: -15.0, z: -5.6, layer: 4.5 });
  const tg = pop(L, card(...torii(), { seed: 53 }), { x: -15.0, z: -3.0, layer: 4 });
  for (const p of [sh, tg]) K.delight(p, (q) => K.bursts.spawn(q.world(0, 5, 0.4), { count: 22, colors: ['#f2b8c6', '#fbdfe6', '#df8fa6'], speed: [0.8, 1.8], upBoost: 0.6 }), 'bell');
  pop(L, card(...lantern(), { seed: 55, ppu: 60 }), { x: -19.4, z: -1.6, layer: 2.5, size: 0.2 });
  pop(L, card(...lantern(), { seed: 57, ppu: 60 }), { x: -10.6, z: -1.6, layer: 2.5, size: 0.2 });
  pop(R, card(...shops(), { seed: 61 }), { x: 19.0, z: -4.4, layer: 4 });
  // narrow houses packed into the middle row
  for (const [side, x, o, sd] of [[L, -28.4, { body: '#e8dccb', h: 5.8 }, 101], [L, -23.6, { body: '#dfe2dc', roof: '#5a6a62', h: 5.0, w: 3.4 }, 103],
    [L, -6.6, { body: '#f0e2d0', roof: '#7a5a52', h: 5.4 }, 105], [L, -2.2, { body: '#e0d4c8', h: 6.0, w: 3.2 }, 107],
    [R, 3.6, { body: '#eadfd2', roof: '#5a6a62', h: 5.6 }, 109], [R, 8.2, { body: '#e2d8ce', roof: '#7a5a52', h: 4.8, w: 3.4 }, 111], [R, 28.6, { body: '#efe4d6', h: 5.6, w: 4.2 }, 113]])
    pop(side, card(...house(P2.rng(sd), o), { seed: sd }), { x, z: -5.2, layer: 4.2 });
  // mixed street trees between the rows
  for (const [side, x, z, kind, sd] of [[L, -29.8, -0.8, 'round', 121], [L, -21.8, -0.6, 'pine', 123], [L, -12.6, -0.2, 'round', 125], [L, -8.4, -0.8, 'pine', 127],
    [R, 9.4, -0.6, 'round', 129], [R, 17.4, -0.9, 'pine', 131], [R, 24.4, -0.8, 'round', 133]]) {
    const r = P2.rng(sd), tr = kind === 'pine' ? pine(r) : roundTree(r, { col: sd % 4 === 1 ? '#8fa05a' : '#7d9156', h: 4.2 + r() * 0.8, r: 1.3 + r() * 0.4 });
    pop(side, cross(...tr, { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.35 });
  }
  pop(R, card(...vending(), { seed: 63, ppu: 60 }), { x: 26.6, z: -2.4, layer: 3, size: 0.3 });
  const sig = pop(R, card(...signal(), { seed: 65, ppu: 60, glow: 0 }), { x: 13.6, z: 0.2, layer: 2.6, size: 0.3 });
  const sig2 = pop(R, card(...signal(), { seed: 67, ppu: 60, glow: 0 }), { x: 21.6, z: 0.2, layer: 2.6, size: 0.3 });
  // sakura, shedding petals
  for (const [side, x, z, s] of [[L, -25.8, -1.4, 71], [L, -4.2, -1.0, 73], [R, 4.6, -1.6, 75], [R, 29.0, -0.6, 77]]) {
    const t = pop(side, cross(...sakura(P2.rng(s)), { seed: s }), { x, z, layer: 3, size: 0.5, sway: 0.4 });
    K.delight(t, (p) => K.bursts.spawn(p.world(0, 4.4, 0), { count: 30, colors: ['#f6c6d2', '#fbdfe6', '#f2b0c2'], speed: [0.6, 1.4], upBoost: 0.3 }), 'leaves');
  }
  // the scramble crossing: walkers wait at the kerbs, cross when the signal turns green
  const walkers = [];
  const spots = [[8.8, 0], [10.4, 1], [11.8, 0], [23.4, 1], [25.0, 0], [26.6, 1], [9.6, 1], [24.2, 0], [27.2, 0], [11.0, 0], [14.6, 0], [20.6, 1], [15.8, 1], [19.4, 0]];   // x, starting side (0 = far kerb)
  spots.forEach(([x, s], i) => {
    const z = s ? 4.7 : 0.35, diag = i >= 10, dz = -i * 0.035;   // dz: every walker keeps a depth of its own, so two never share one
    const w = pop(R, card(...person(rnd, i + 3), { seed: 80 + i, ppu: 56 }), { x, z: z + dz, layer: 2, size: 0.3 });
    walkers.push({ w, x0: x, x1: diag ? (x < 17 ? 21.4 : 13.8) : x + (rnd() - 0.5) * 0.8, z0: z + dz, z1: (s ? 0.35 : 4.7) + dz, v: 0.22 + rnd() * 0.08, t: 0, at: 0 });
  });
  pop(L, card(...person(rnd, 11), { seed: 99, ppu: 56 }), { x: -7.4, z: 0.3, layer: 2, size: 0.3 });   // waiting at the left crossing
  let phase = 'wait', clock = 4;
  const go = () => { phase = 'walk'; clock = 7; for (const k of walkers) k.t = 0; };
  for (const s of [sig, sig2]) K.delight(s, () => { if (phase === 'wait') go(); }, 'crossing');
  K.onStep((t, dt) => {
    if (sig.h.p < 0.95) return;
    clock -= dt;
    if (phase === 'wait' && clock <= 0) go();
    else if (phase === 'walk' && clock <= 0) { phase = 'wait'; clock = 5; for (const k of walkers) { [k.x0, k.x1] = [k.x1, k.x0]; [k.z0, k.z1] = [k.z1, k.z0]; } }
    const lit = phase === 'walk' ? 1.6 + 0.2 * Math.sin(t * 6) : 0;
    for (const s of [sig, sig2]) s.node.userData.setGlow && s.node.userData.setGlow(lit);
    for (const k of walkers) {
      if (phase === 'walk') k.t = Math.min(1, k.t + dt * k.v);
      const e = k.t * k.t * (3 - 2 * k.t), bob = phase === 'walk' && k.t < 1 ? Math.abs(Math.sin(t * 9 + k.x0)) * 0.08 : 0;
      k.w.h.group.position.set(k.x0 + (k.x1 - k.x0) * e, k.w.base + bob, k.z0 + (k.z1 - k.z0) * e);
    }
  });
  // traffic on the road band, in Tokyo's palette; on the right page it waits while people are on the scramble
  const fleet = [{ col: '#f4efe6', kind: 'kei' }, { col: '#2e4a6a', kind: 'taxi' }, { col: '#f2b8c6', kind: 'kei' }, { col: '#e6c46a', kind: 'van' },
    { col: '#efe4d0', kind: 'sedan' }, { col: '#8fb08a', kind: 'sedan' }, { col: '#9fb0c0', kind: 'kei' }];
  const inZone = (x) => x > 7.0 && x < 28.0;
  const stopAt = (x, dir) => phase === 'walk' && inZone(x + dir * 2.3) && !inZone(x);
  traffic(K, R, [{ z: 1.7, dir: -1, from: 29.6, to: 2.6 }, { z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { stopAt, seed: 141 });
  traffic(K, L, [{ z: 1.7, dir: -1, from: -2.6, to: -29.6 }, { z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet.slice(3).concat(fleet.slice(0, 3)), { seed: 151 });
  // the kerb: azaleas, pots, grass, pigeons
  for (const [s, x] of [[L, -30.2], [L, -17.0], [L, -2.2], [R, 3.0], [R, 16.0], [R, 30.0]]) pop(s, layered(azalea(rnd), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x, f] of [[L, -24.0, '#f2b8c6'], [L, -9.6, '#f0c04a'], [R, 9.4, '#e8e0f0'], [R, 23.0, '#f2b8c6']]) pop(s, card(...pot(rnd, f), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -13.0], [R, 6.4], [R, 19.8], [R, 26.6]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  for (const [s, x] of [[L, -20.4], [L, -6.4], [R, 12.2], [R, 27.8]]) {
    const b = pop(s, card(...pigeon(), { seed: Math.round(x * 11) & 255, ppu: 90 }), { x, z: 7.35, layer: 1, size: 0.1 });
    const ph = rnd() * 5;
    K.onStep((t) => { const k = (t + ph) % 3.4; b.h.group.position.y = b.base + (k < 0.25 ? Math.sin(k / 0.25 * Math.PI) * 0.22 : 0); b.node.rotation.z = k > 1.6 && k < 2.0 ? -0.18 : 0; });   // hop, peck
  }
  K.life.fallers({ count: 26, colors: ['#f6c6d2', '#fbdfe6', '#f2b0c2'], cut: 'petal', size: [0.12, 0.2], fall: [0.35, 0.6], sway: 0.7, land: 6 });
}
