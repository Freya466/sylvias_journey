// Dubrovnik: early afternoon inside the walls, fresh and bright. The city wall runs along the back of both pages,
// with the round Minčeta tower, square towers and the harbour fortress, and red roofs peeking over it. People stroll
// along the rampart. On the left page the Pile Gate has a drawbridge: click it and the bridge lowers onto the
// ground, click again and it rises. On the right page sailboats bob in the turquoise Old Port; click one and it
// sails along. The street is polished limestone (no cars), lined with red-roofed houses, a bell tower, a baroque
// church, palms and cypresses, bougainvillea, cats and gulls. Click the gelato shop and its scoop stack grows. The
// hero carries a gelato.
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { palm } from './common.js';
import { cafeTable } from './budapest.js';

const D = P2.draw2;
export const C = {
  stone: '#e2d4b4', stoneD: '#c9b58e', stoneL: '#efe6d2', lime: '#eee7d6', roof: '#c8643c', roofD: '#a64e2e', roofL: '#d97a48',
  shutter: '#5f7a4e', sea: '#6fbcb8', seaD: '#4f9e9e', seaL: '#a8dcd4', wood: '#7a5a3e', woodD: '#5a3e2a', bougain: '#c8407a',
  win: '#56606a', ink: '#2e2420', hill: '#a3ae84',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const arch = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h - w / 2); D.ell(g, x, y + h - w / 2, w / 2, w / 2); };
const merlons = (g, x0, x1, y, w = 0.42, gap = 0.36, h = 0.45) => { for (let x = x0; x < x1 - w * 0.5; x += w + gap) D.rect(g, x, y - 0.02, Math.min(w, x1 - x), h); };
export const WALL_TOP = 5.0;

// ---- the ground: polished limestone slabs, worn smooth (a pedestrian street, no road) ---------------------------
export function groundDubrovnik(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 95 : 97);
  g.fillStyle = P2.rgba('#efe9da', 0.9); g.fillRect(X(x0), Z(0.3), (x1 - x0) * ppu, 4.4 * ppu);
  for (let z = 0.3, row = 0; z < 4.7; z += 0.9, row++) for (let x = x0 - (row % 2) * 0.7; x < x1; x += 1.4 + r() * 0.5) {
    g.fillStyle = P2.rgba(r() < 0.5 ? '#e6dfcc' : '#f4efe2', 0.85); g.fillRect(X(x) + 1, Z(z) + 1, 1.3 * ppu - 2, 0.85 * ppu - 2);
  }
  g.fillStyle = P2.rgba('#fbf8f0', 0.35); g.fillRect(X(x0), Z(2.2), (x1 - x0) * ppu, 0.9 * ppu);   // the polished sheen
}

// ---- far: the sea, Mount Srđ behind, Lokrum island; Fort Lovrijenac on its rock ------------------------------------
export function seaHills(rnd, island = false) {
  const hill = []; for (let i = 0; i <= 44; i++) { const t = i / 44, x = 15 - t * 30; hill.push([x, (island ? 1.6 : 4.6) * (0.65 + 0.22 * Math.sin(t * 4 + 1) + 0.1 * Math.sin(t * 11))]); }
  const hp = [[15, 0], ...hill, [-15, 0]];
  const paintHill = (P) => { P.gradient(P2.shade(C.hill, 0.06), P2.shade(C.hill, -0.08), 0); P.felt(0.35);
    P.layer((g) => { const { box } = P; for (let i = 0; i < 30; i++) P2.fillLeaf(g, box.x0 + rnd() * box.w, box.y0 + rnd() * box.h * 0.8, 0.45, rnd() * 6.28, 0.5); }, P2.shade(C.hill, 0.14), { depth: 0.5 }); P.innerShade('#2e3a2a', { alpha: 0.18, blurPx: 8 }); };
  const sea = [[15, 0], [15, 1.4], [-15, 1.4], [-15, 0]];
  const paintSea = (P) => { P.gradient(C.seaL, C.sea, 0); P.felt(0.25); P.marks('tick', { color: '#f2fbf8', alpha: 0.5, size: 0.2 }); P.innerShade('#2e5a5a', { alpha: 0.12, blurPx: 8 }); };
  return [{ pts: hp, paint: paintHill, z: 0 }, { pts: sea, paint: paintSea, z: 0.35 }];
}
export const lovrijenac = () => piece((g, ink) => {
  g.fillStyle = ink('#b8a88a'); D.poly(g, [[-2.6, 0], [2.6, 0], [2.0, 1.6], [0.8, 2.2], [-1.4, 2.0], [-2.2, 1.2]]);
  g.fillStyle = ink(C.stone); D.poly(g, [[-1.6, 1.8], [1.7, 1.8], [1.5, 4.2], [-1.4, 4.2]]);
  g.fillStyle = ink(C.stone); merlons(g, -1.4, 1.5, 4.2, 0.3, 0.25, 0.35);
  g.fillStyle = ink(C.win, 'print'); arch(g, 0, 2.6, 0.4, 0.8); D.rect(g, -0.9, 3.2, 0.18, 0.3); D.rect(g, 0.8, 3.2, 0.18, 0.3);
  g.fillStyle = ink('#c8402e'); D.rect(g, 0.02, 4.55, 0.05, 0.7); D.rect(g, 0.07, 5.0, 0.45, 0.22);
}, 5.4, 5.4, 40, 'lovrijenac');

// ---- the wall, the towers, the gate and its drawbridge --------------------------------------------------------------
export const wall = (w) => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.poly(g, [[-w / 2, 0], [w / 2, 0], [w / 2, WALL_TOP], [-w / 2, WALL_TOP]]);
  g.fillStyle = ink(C.stone); merlons(g, -w / 2, w / 2, WALL_TOP);
  g.fillStyle = ink(C.stoneD, 'print'); D.poly(g, [[-w / 2, 0], [w / 2, 0], [w / 2, 1.2], [-w / 2, 1.6]]);   // the sloping batter
  const r = P2.rng(w * 3);
  g.fillStyle = ink(P2.shade(C.stone, -0.08), 'print'); for (let i = 0; i < w * 3; i++) D.rect(g, -w / 2 + r() * w, 1.7 + r() * 3.0, 0.5 + r() * 0.5, 0.06);   // coursing
  g.fillStyle = ink(C.stoneL, 'print'); D.rect(g, -w / 2, WALL_TOP - 0.2, w, 0.12);
}, w + 0.2, WALL_TOP + 0.5, 22, 'city wall');
export const minceta = () => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.poly(g, [[-2.6, 0], [2.6, 0], [2.3, 6.2], [-2.3, 6.2]]);
  g.fillStyle = ink(C.stoneL); D.rect(g, -2.55, 6.1, 5.1, 0.6);                                                          // the machicolation band
  g.fillStyle = ink(C.stoneD, 'print'); for (let x = -2.4; x < 2.4; x += 0.42) D.rect(g, x, 6.1, 0.2, 0.28);
  g.fillStyle = ink(C.stone); D.rect(g, -1.5, 6.7, 3.0, 1.6); merlons(g, -2.55, 2.55, 6.7, 0.36, 0.32, 0.42); merlons(g, -1.5, 1.5, 8.3, 0.32, 0.28, 0.42);
  g.fillStyle = ink(P2.shade(C.stone, -0.14), 'print'); D.rect(g, 1.2, 0.2, 1.0, 5.8);                                     // the round shadow
  g.fillStyle = ink(P2.shade(C.stone, 0.06), 'print'); D.rect(g, -2.1, 0.2, 0.6, 5.8);
  g.fillStyle = ink(C.win, 'print'); for (const [x, y] of [[-0.6, 2.2], [0.6, 3.8], [-0.2, 7.2]]) D.rect(g, x - 0.07, y, 0.14, 0.6);
  g.fillStyle = ink('#c8402e'); D.rect(g, -0.03, 8.7, 0.06, 1.0); D.rect(g, 0.03, 9.3, 0.6, 0.32);                         // a flag
}, 5.6, 9.8, 34, 'minceta tower');
export const squareTower = (h = 7.0) => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.poly(g, [[-1.7, 0], [1.7, 0], [1.55, h], [-1.55, h]]); merlons(g, -1.6, 1.6, h, 0.36, 0.3, 0.42);
  g.fillStyle = ink(C.stoneD, 'print'); D.poly(g, [[-1.7, 0], [1.7, 0], [1.65, 1.0], [-1.65, 1.0]]); D.rect(g, -1.55, h - 0.35, 3.1, 0.12);
  g.fillStyle = ink(C.win, 'print'); D.rect(g, -0.08, h * 0.45, 0.16, 0.6); D.rect(g, -0.9, h * 0.7, 0.14, 0.45); D.rect(g, 0.76, h * 0.7, 0.14, 0.45);
}, 3.8, h + 0.5, 34, 'wall tower');
export const fortress = () => piece((g, ink) => {   // St John's fortress over the harbour mouth
  g.fillStyle = ink(C.stone); D.poly(g, [[-3.4, 0], [3.4, 0], [3.1, 5.6], [-3.1, 5.6]]); merlons(g, -3.1, 3.1, 5.6, 0.4, 0.34, 0.42);
  g.fillStyle = ink(C.stone); D.rect(g, -1.2, 5.5, 2.6, 2.0); merlons(g, -1.2, 1.4, 7.5, 0.34, 0.28, 0.4);
  g.fillStyle = ink(C.stoneD, 'print'); D.poly(g, [[-3.4, 0], [3.4, 0], [3.3, 1.2], [-3.3, 1.2]]); D.rect(g, -3.1, 4.4, 6.2, 0.12);
  g.fillStyle = ink(C.win, 'print'); for (const x of [-2.2, -0.8, 0.6, 2.0]) arch(g, x, 2.6, 0.32, 0.8); D.rect(g, 0.0, 6.2, 0.2, 0.6);
}, 7.2, 8.0, 34, 'st john fortress');
export const gate = () => piece((g, ink) => {
  g.fillStyle = ink(C.stoneL); D.rect(g, -2.4, 0, 4.8, 5.6); merlons(g, -2.4, 2.4, 5.6, 0.4, 0.34, 0.42);
  g.fillStyle = ink(C.stoneD, 'print'); D.rect(g, -2.4, 0, 4.8, 0.5); D.rect(g, -2.4, 4.8, 4.8, 0.12);
  g.fillStyle = ink('#3a2e28', 'print'); arch(g, 0, 0.5, 1.9, 2.9);                                                       // the dark gateway
  g.fillStyle = ink('#e8c8a0', 'print'); D.rect(g, -0.9, 0.5, 1.8, 0.12);
  g.fillStyle = ink(C.stoneD, 'print'); arch(g, 0, 3.7, 0.7, 1.0);                                                         // St Blaise's niche
  g.fillStyle = ink('#f2ece0', 'print'); D.ell(g, 0, 4.25, 0.14, 0.15); D.rect(g, -0.16, 3.75, 0.32, 0.45);
  g.fillStyle = ink('#4a4440', 'print'); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) D.ell(g, s * (1.3 - k * 0.05), 3.4 - k * 0.32, 0.06, 0.09);   // the chains
}, 5.2, 6.1, 40, 'pile gate');
export const drawbridge = () => piece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -1.05, 0, 2.1, 3.0, 0.06);
  g.fillStyle = ink(C.woodD, 'print'); for (let x = -0.75; x < 1.0; x += 0.38) D.rect(g, x, 0.05, 0.05, 2.9);
  g.fillStyle = ink('#4a4440', 'print'); for (const y of [0.5, 1.5, 2.5]) D.rect(g, -1.05, y, 2.1, 0.12); D.ell(g, -0.85, 2.8, 0.1, 0.1); D.ell(g, 0.85, 2.8, 0.1, 0.1);
}, 2.4, 3.1, 50, 'drawbridge');

// ---- the port: turquoise water, sailboats --------------------------------------------------------------------------
export const harbour = (w, h = 1.5, near = false) => piece((g, ink) => {
  g.fillStyle = ink(near ? C.seaL : C.sea); D.rect(g, -w / 2, 0, w, h);
  if (!near) { g.fillStyle = ink(C.stoneD); D.rect(g, -w / 2, h - 0.2, w, 0.32); }                                       // the quay
  const r = P2.rng(w * 5 + h);
  g.fillStyle = ink('#f2fbf8', 'print'); for (let i = 0; i < w * 2.2; i++) D.rect(g, -w / 2 + r() * w, 0.12 + r() * (h - 0.45), 0.35 + r() * 0.7, 0.06);
  g.fillStyle = ink(C.seaD, 'print'); for (let i = 0; i < w; i++) D.rect(g, -w / 2 + r() * w, 0.1 + r() * (h - 0.45), 0.4 + r() * 0.6, 0.05);
}, w + 0.2, h + (near ? 0.05 : 0.15), 24, 'old port');
export const sailboat = (hull = '#f4efe4', sail = '#f6f1e6', stripe = '#3e6a8a') => piece((g, ink) => {
  g.fillStyle = ink(hull); D.poly(g, [[-1.7, 0.6], [1.9, 0.6], [1.5, 0], [-1.4, 0]]);
  g.fillStyle = ink(stripe, 'print'); D.rect(g, -1.65, 0.42, 3.5, 0.08);
  g.fillStyle = ink(C.woodD); D.rect(g, -0.05, 0.55, 0.1, 3.9);
  g.fillStyle = ink(sail); D.poly(g, [[0.08, 0.85], [0.08, 4.3], [1.6, 0.85]]); D.poly(g, [[0.0, 1.0], [0.0, 3.6], [-1.3, 1.0]]);
  g.fillStyle = ink(P2.shade(sail, -0.1), 'print'); D.rect(g, 0.1, 2.2, 0.8, 0.04); D.rect(g, -0.7, 1.9, 0.6, 0.04);
  g.fillStyle = ink('#c8402e'); D.poly(g, [[0.05, 4.4], [0.6, 4.25], [0.05, 4.1]]);
}, 4.0, 4.6, 46, 'sailboat');
export const dinghy = (col = '#3e6a8a') => piece((g, ink) => {
  g.fillStyle = ink(col); D.poly(g, [[-1.3, 0.55], [1.4, 0.55], [1.1, 0], [-1.0, 0]]);
  g.fillStyle = ink('#f4efe4', 'print'); D.rect(g, -1.25, 0.4, 2.6, 0.08);
  g.fillStyle = ink(C.wood); D.rect(g, -0.5, 0.5, 0.9, 0.35, 0.05);
}, 3.0, 1.0, 50, 'dinghy');

// ---- the town: red-roofed stone houses, the bell tower, St Blaise's church -----------------------------------------
export const stoneHouse = (rnd, { body = C.stone, roof = C.roof, h = 6.0, w = 3.8, floors = 3 } = {}) => piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, h - 1.0);
  g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.25, h - 1.05], [w / 2 + 0.25, h - 1.05], [w / 4, h], [-w / 4, h]]);
  g.fillStyle = ink(P2.shade(roof, -0.18), 'print'); for (let x = -w / 2; x < w / 2; x += 0.26) D.rect(g, x, h - 1.0, 0.05, 0.85);
  if (rnd() < 0.5) { g.fillStyle = ink(C.stoneD); D.rect(g, w / 4 - 0.15, h - 0.6, 0.3, 0.75); }                                  // a chimney
  const fh = (h - 1.0 - 1.6) / floors, nx = Math.max(2, Math.round((w - 0.6) / 1.1));
  for (let f = 0; f < floors; f++) for (let i = 0; i < nx; i++) {
    const x = -w / 2 + 0.3 + (i + 0.5) * (w - 0.6) / nx, y = 1.7 + f * fh + 0.1, wh = fh * 0.66;
    g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.18, y, 0.36, wh);
    if (rnd() < 0.75) { g.fillStyle = ink(rnd() < 0.8 ? C.shutter : '#7a8a6a', 'print'); D.rect(g, x - 0.42, y, 0.22, wh); D.rect(g, x + 0.2, y, 0.22, wh); }   // green shutters
    if (rnd() < 0.2) { g.fillStyle = ink(C.bougain, 'print'); for (let k = 0; k < 7; k++) D.ell(g, x - 0.4 + k * 0.13 + (rnd() - 0.5) * 0.05, y - 0.02 + (k % 2) * 0.09 - Math.abs(k - 3) * 0.05, 0.07, 0.07); }   // bougainvillea spilling under a sill
  }
  g.fillStyle = ink('#6a4a38', 'print'); arch(g, -w / 2 + 0.9, 0, 0.8, 1.4);
  g.fillStyle = ink(P2.shade(body, -0.1), 'print'); D.rect(g, -w / 2, 1.5, w, 0.08);
}, w + 0.6, h + 0.25, 32, 'stone house');
export const bellTower = () => piece((g, ink) => {
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.2, 0, 2.4, 7.8);
  g.fillStyle = ink(C.stoneD, 'print'); D.rect(g, -1.2, 2.6, 2.4, 0.1); D.rect(g, -1.2, 5.2, 2.4, 0.1);
  g.fillStyle = ink('#f6efe0'); D.ell(g, 0, 4.0, 0.62, 0.62); g.fillStyle = ink(C.ink, 'print'); D.rect(g, -0.03, 4.0, 0.06, 0.45); D.rect(g, -0.03, 3.98, 0.38, 0.06);   // the clock
  g.fillStyle = ink(C.win, 'print'); arch(g, 0, 6.0, 0.8, 1.5); arch(g, 0, 1.0, 0.6, 1.2);
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.35, 7.7, 2.7, 0.3); merlons(g, -1.3, 1.3, 8.0, 0.32, 0.26, 0.36);
  g.fillStyle = ink('#7aa08e'); D.ell(g, 0, 8.4, 0.7, 0.55); D.rect(g, -0.05, 8.9, 0.1, 0.45);                               // the green dome
  g.fillStyle = ink('#c9a44a'); D.ell(g, 0, 6.6, 0.3, 0.32);                                                                  // the bell
}, 3.0, 9.4, 40, 'bell tower');
export const church = () => piece((g, ink) => {
  g.fillStyle = ink(C.stoneL); D.rect(g, -2.8, 0, 5.6, 4.4);
  g.fillStyle = ink(C.stoneL); D.poly(g, [[-2.2, 4.4], [2.2, 4.4], [1.2, 5.2], [-1.2, 5.2]]);
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.1, 5.1, 2.2, 1.0);
  g.fillStyle = ink('#8aa898'); D.ell(g, 0, 6.2, 1.25, 1.05); D.rect(g, -0.18, 7.1, 0.36, 0.4); D.ell(g, 0, 7.6, 0.16, 0.16);   // the dome
  g.fillStyle = ink(C.stoneD, 'print'); for (const x of [-2.2, -1.1, 1.1, 2.2]) D.rect(g, x - 0.12, 0.6, 0.24, 3.4); D.rect(g, -2.8, 4.0, 5.6, 0.12);
  g.fillStyle = ink('#5a4a3e', 'print'); arch(g, 0, 0, 1.1, 2.2);
  g.fillStyle = ink(C.win, 'print'); D.ell(g, 0, 3.2, 0.35, 0.35); for (const x of [-1.65, 1.65]) arch(g, x, 1.3, 0.45, 1.3);
  for (const s of [-1, 1]) { g.fillStyle = ink('#f2ece0'); D.ell(g, s * 1.9, 4.65, 0.16, 0.18); D.rect(g, s * 1.9 - 0.12, 4.4, 0.24, 0.3); }   // statues
}, 6.2, 7.9, 34, 'st blaise church');

// ---- street life: the gelato shop and its growing scoops, cypress, cats, laundry ---------------------------------
export const gelatoShop = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.stoneL); D.rect(g, -2.9, 0, 5.8, 3.9);
  g.fillStyle = ink(P2.shade(C.stoneL, -0.1)); D.rect(g, -3.05, 3.75, 6.1, 0.35);
  g.fillStyle = ink('#f6efe0'); D.rect(g, -2.4, 2.4, 4.8, 0.55, 0.05);
  g.fillStyle = ink('#4a3a30', 'print'); D.rect(g, -2.5, 0, 5.0, 1.95);
  g.fillStyle = ink('#f1e6d2', 'print'); D.rect(g, -2.3, 0.2, 4.6, 0.75);                                                     // the counter
  const cols = ['#f2b8c6', '#a9c98a', '#f6e8b0', '#8a5a3e', '#f4efe4', '#e27a6a', '#c9b8e2', '#f0c060'];
  cols.forEach((c, i) => { g.fillStyle = ink(c, 'print'); D.ell(g, -2.0 + i * 0.57, 1.05, 0.24, 0.14); });                   // the tubs
  const n = 12, y0 = 1.95, y1 = 2.3;
  for (let i = 0; i < n; i++) { const x = -3.1 + i * 6.2 / n; g.fillStyle = ink(i % 2 ? '#f6efe0' : '#e889a0'); D.rect(g, x, y0, 6.2 / n, y1 - y0 + 0.02); D.ell(g, x + 6.2 / n / 2, y0, 6.2 / n / 2, 0.13); }
}, 6.6, 4.2, 40, 'gelato shop'), (P) => printText(P, 'GELATO', 0, 2.67, { size: 0.42, color: '#a64e6a', weight: '600' }));
export const coneSign = () => piece((g, ink) => {
  g.fillStyle = ink(C.woodD); D.rect(g, -0.08, 0, 0.16, 1.1); D.rect(g, -0.45, 0, 0.9, 0.12);
  g.fillStyle = ink('#d9a660'); D.poly(g, [[-0.42, 1.9], [0.42, 1.9], [0, 0.95]]);
  g.fillStyle = ink('#b8823e', 'print'); for (let k = 0; k < 4; k++) { D.rect(g, -0.3 + k * 0.15, 1.2 + k * 0.1, 0.04, 0.5); }
}, 1.1, 2.0, 70, 'cone sign');
export const scoop = (k, col) => piece((g, ink) => {
  const y = 2.15 + k * 0.5;
  g.fillStyle = ink(col); D.ell(g, 0, y, 0.44, 0.36);   // a floating ball on its own hinge
  g.fillStyle = ink(P2.shade(col, 0.2), 'print'); D.ell(g, -0.14, y + 0.1, 0.12, 0.08);
}, 1.1, 2.15 + k * 0.5 + 0.45, 70, `scoop ${k}`);
export const cypress = (rnd) => piece((g, ink) => {
  g.fillStyle = ink('#5e4036'); D.rect(g, -0.1, 0, 0.2, 0.9);
  g.fillStyle = ink('#4f6a46'); g.beginPath(); g.moveTo(0, 6.4); g.bezierCurveTo(0.75, 5.0, 0.8, 2.0, 0.55, 0.7); g.lineTo(-0.55, 0.7); g.bezierCurveTo(-0.8, 2.0, -0.75, 5.0, 0, 6.4); g.closePath(); g.fill();
  g.fillStyle = ink('#6f8a5e', 'print'); for (let i = 0; i < 12; i++) D.ell(g, (rnd() - 0.5) * 0.7, 1.2 + rnd() * 4.4, 0.12, 0.25);
}, 1.9, 6.5, 50, 'cypress');
export const cat = (col = '#d98a4a', sitting = true) => piece((g, ink) => {
  g.fillStyle = ink(col);
  D.ell(g, 0, 0.42, 0.38, 0.42); D.ell(g, 0.08, 0.98, 0.26, 0.24);                                                            // body, head
  D.poly(g, [[-0.12, 1.12], [-0.06, 1.38], [0.06, 1.16]]); D.poly(g, [[0.12, 1.16], [0.26, 1.36], [0.3, 1.08]]);             // ears
  g.beginPath(); g.moveTo(-0.3, 0.12); g.quadraticCurveTo(-0.8, 0.1, -0.7, 0.55); g.lineTo(-0.6, 0.55); g.quadraticCurveTo(-0.66, 0.2, -0.3, 0.24); g.closePath(); g.fill();   // tail
  g.fillStyle = ink(P2.shade(col, -0.22), 'print'); for (const y of [0.3, 0.55, 0.8]) D.rect(g, -0.25, y, 0.3, 0.05);
  g.fillStyle = ink('#2a2010', 'print'); D.ell(g, 0.02, 1.0, 0.035, 0.04); D.ell(g, 0.2, 1.0, 0.035, 0.04);
  void sitting;
}, 1.7, 1.45, 90, 'cat');
export const laundry = (rnd) => piece((g, ink) => {
  g.fillStyle = ink('#6a5a4e'); D.rect(g, -2.2, 0, 0.1, 3.0); D.rect(g, 2.1, 0, 0.1, 3.0);
  g.fillStyle = ink('#8a7a6e'); const sag = (x) => 2.85 - 0.25 * (1 - (x / 2.15) ** 2);
  for (let x = -2.15; x < 2.15; x += 0.1) D.rect(g, x, sag(x) - 0.02, 0.11, 0.05);
  const cols = ['#f4efe4', '#9fc4d8', '#f2b8c6', '#f6e8b0', '#a9c98a'];
  for (let i = 0, x = -1.8; x < 1.7; i++, x += 0.72) { const w = 0.5, h = 0.5 + (i % 2) * 0.25; g.fillStyle = ink(cols[(i + Math.floor(rnd() * 5)) % 5]); D.rect(g, x, sag(x + w / 2) - h, w, h); }
}, 4.6, 3.05, 50, 'laundry line');
/** The hero's Dubrovnik prop: a gelato cone, pistachio and strawberry. */
export const gelato = () => piece((g, ink) => {
  g.fillStyle = ink('#d9a660'); D.poly(g, [[-0.2, 0.62], [0.2, 0.62], [0, 0]]);
  g.fillStyle = ink('#b8823e', 'print'); D.rect(g, -0.1, 0.3, 0.03, 0.25); D.rect(g, 0.06, 0.3, 0.03, 0.25);
  g.fillStyle = ink('#a9c98a'); D.ell(g, 0, 0.74, 0.22, 0.17);
  g.fillStyle = ink('#f2b8c6'); D.ell(g, 0.01, 0.98, 0.18, 0.15);
  g.fillStyle = ink('#f6efe0', 'print'); D.ell(g, -0.06, 1.03, 0.05, 0.03);
}, 0.6, 1.2, 180, 'gelato');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildDubrovnik(K) {
  const rnd = P2.rng(1358), { pop, card, layered, cross } = K;
  const L = -1, R = 1;
  pop(L, layered(seaHills(rnd), { seed: 11 }), { x: -16, z: -11.4, layer: 8.0, size: 0.9 });
  pop(R, layered(seaHills(rnd, true), { seed: 13 }), { x: 16, z: -11.4, layer: 8.0, size: 0.9 });
  pop(L, card(...lovrijenac(), { seed: 15, ppu: 40 }), { x: -29.0, z: -11.1, layer: 7.95 });
  // red roofs peeking over the wall
  const H = (o, sd) => card(...stoneHouse(P2.rng(sd), o), { seed: sd });
  for (const [side, x, o, sd] of [[L, -27.6, { h: 7.0, w: 3.6 }, 201], [L, -19.4, { h: 7.6, w: 4.0, roof: C.roofL }, 203], [L, -15.6, { h: 6.8, w: 3.6 }, 205], [L, -11.4, { h: 7.4, w: 4.0, roof: C.roofD }, 207],
    [L, -3.4, { h: 7.0, w: 4.2 }, 209], [R, 3.6, { h: 7.2, w: 4.0, roof: C.roofL }, 211], [R, 12.6, { h: 6.8, w: 3.8 }, 213], [R, 16.6, { h: 7.6, w: 4.0, roof: C.roofD }, 215], [R, 20.6, { h: 7.0, w: 3.6 }, 217]])
    pop(side, H(o, sd), { x, z: -10.8, layer: 7.7 });
  // the wall along both pages, its towers; walkers on the rampart
  for (const s of [L, R]) pop(s, card(...wall(30.8), { seed: 21 + s, ppu: 30 }), { x: s * 16, z: -10.1, layer: 7.4, size: 0.9 });
  const mt = pop(L, card(...minceta(), { seed: 25, ppu: 40 }), { x: -23.4, z: -9.6, layer: 7.5, size: 0.9 });
  K.delight(mt, (p) => K.bursts.spawn(p.world(0, 9.2, 0.4), { count: 22, colors: ['#c8402e', '#f4efe4', C.stone], speed: [0.9, 1.8] }), 'pop');
  for (const [s, x, h, sd] of [[L, -6.8, 7.0, 27], [R, 8.6, 6.6, 29]]) pop(s, card(...squareTower(h), { seed: sd, ppu: 40 }), { x, z: -9.6, layer: 7.5, size: 0.9 });
  const ft = pop(R, card(...fortress(), { seed: 31, ppu: 40 }), { x: 26.8, z: -9.6, layer: 7.5, size: 0.9 });
  K.delight(ft, (p) => K.bursts.spawn(p.world(0, 7.8, 0.4), { count: 18, colors: [C.sea, '#f4efe4'], speed: [0.8, 1.6] }), 'water');
  const walls = [];
  for (const [s, lo, hi, i] of [[L, -20.0, -9.0, 2], [L, -17.0, -4.0, 5], [R, 2.0, 7.0, 0], [R, 10.6, 22.6, 3]]) {
    const w = pop(s, card(...person(rnd, i), { seed: 230 + i, ppu: 40 }), { x: lo, z: -10.05, layer: 7.45, size: 0.2 });
    w.node.scale.setScalar(0.42); walls.push({ w, lo, hi, u: rnd() * 10, v: 0.35 + rnd() * 0.2 });
  }
  const wallRef = mt;
  K.onStep((t, dt) => {
    const k = Math.max(0, Math.min(1, wallRef.h.p));
    for (const q of walls) { if (K.isUp() && k > 0.95) q.u += dt * q.v; const span = q.hi - q.lo, m = q.u % (2 * span), x = q.lo + (m < span ? m : 2 * span - m);
      q.w.h.group.position.set(x, q.w.base + WALL_TOP * k + Math.abs(Math.sin(t * 6 + q.lo)) * 0.03 * k, -10.05); }
  });
  // the Pile Gate and its drawbridge (raised; a click lowers it onto the ground, another raises it)
  const gt = pop(L, card(...gate(), { seed: 33, ppu: 44 }), { x: -14.4, z: -9.0, layer: 7.0, size: 0.9 });
  const db = pop(L, card(...drawbridge(), { seed: 35, ppu: 50 }), { x: -14.4, z: -8.55, layer: 7.05, size: 0.5 });
  let lowered = false;
  const toggle = (p) => { if (!K.isUp()) return; lowered = !lowered; db.h.set(lowered ? 0 : 1, 0); K.bursts.spawn(p.world(0, 1.5, 0.5), { count: 10, colors: [C.wood, C.stone], speed: [0.4, 0.9] }); };
  K.delight(gt, toggle, 'creak'); K.delight(db, toggle, 'creak');
  K.onStep(() => { if (!K.isUp()) lowered = false; else if (lowered && db.h.open !== 0) db.h.set(0, 0); });
  // the Old Port on the right page: water, sailboats that bob, one sails when clicked
  pop(R, card(...harbour(22.6, 1.5), { seed: 41 }), { x: 19.4, z: -8.0, layer: 6.6 });
  const boats = [];
  for (const [x, mk, sd] of [[11.2, () => sailboat('#f4efe4', '#f6f1e6', '#3e6a8a'), 43], [17.2, () => dinghy('#c8643c'), 44], [21.6, () => sailboat('#3e6a8a', '#f4efe4', '#f4efe4'), 45], [26.4, () => dinghy('#5f7a4e'), 46]]) {
    const b = pop(R, card(...mk(), { seed: sd, ppu: 46 }), { x, z: -7.6, layer: 6.7, size: 0.3 });
    const q = { b, x0: x, u: 0, sail: 0, ph: rnd() * 6 }; boats.push(q);
    K.delight(b, () => { if (q.sail <= 0) q.sail = 1; }, 'boat');
  }
  K.onStep((t, dt) => {
    for (const q of boats) {
      if (q.b.h.p < 0.9) continue;
      if (q.sail > 0) { q.u += dt * 0.12; if (q.u >= 1) { q.u = 0; q.sail = 0; } }
      const off = q.sail > 0 ? Math.sin(q.u * Math.PI * 2) * Math.min(q.x0 - 9.2, 29.6 - q.x0) * 0.9 : 0;
      q.b.h.group.position.x = q.x0 + off; q.b.h.group.position.y = q.b.base + Math.sin(t * 1.4 + q.ph) * 0.05; q.b.node.rotation.z = Math.sin(t * 1.1 + q.ph) * 0.04;
    }
  });
  pop(R, card(...harbour(22.6, 0.5, true), { seed: 47 }), { x: 19.4, z: -7.2, layer: 6.8, size: 0.2 });
  // the town inside the walls: two bands of houses (the gate's lane stays clear), the bell tower, St Blaise
  for (const [side, x, z, o, sd] of [[L, -29.6, -6.6, { h: 6.4, w: 3.4 }, 101], [L, -26.0, -6.6, { h: 5.6, w: 3.6, roof: C.roofL }, 103], [L, -21.6, -6.6, { h: 6.8, w: 3.8, floors: 4, roof: C.roofD }, 105],
    [L, -9.6, -6.6, { h: 6.2, w: 3.6 }, 107], [L, -5.8, -6.6, { h: 5.4, w: 3.4, roof: C.roofL }, 109],
    [L, -28.0, -4.8, { h: 4.8, w: 3.4, floors: 2, roof: C.roofD }, 111], [L, -24.0, -4.8, { h: 5.2, w: 3.6, floors: 2 }, 113], [L, -19.8, -4.8, { h: 4.6, w: 3.2, floors: 2, roof: C.roofL }, 115],
    [L, -8.4, -4.8, { h: 4.8, w: 3.4, floors: 2 }, 117], [R, 2.6, -5.4, { h: 5.4, w: 3.4, roof: C.roofD }, 119], [R, 29.8, -5.0, { h: 5.8, w: 3.4 }, 121]])
    pop(side, H(o, sd), { x, z, layer: z < -6 ? 5.4 : 4.8 });
  const bt = pop(L, card(...bellTower(), { seed: 51, ppu: 40 }), { x: -2.4, z: -6.0, layer: 5.2 });
  K.delight(bt, (p) => K.bursts.spawn(p.world(0, 6.6, 0.4), { count: 18, colors: ['#c9a44a', '#f6efe0'], speed: [0.8, 1.6] }), 'bell');
  pop(R, card(...church(), { seed: 53, ppu: 40 }), { x: 6.2, z: -6.8, layer: 5.8 });
  // the gelato shop; a big cone sign whose scoops pile up with each click
  const gs = pop(L, card(...gelatoShop(), { seed: 61, ppu: 44 }), { x: -22.6, z: -2.8, layer: 3.6, sway: 0.1 });
  const cs = pop(L, card(...coneSign(), { seed: 63, ppu: 70 }), { x: -18.6, z: -2.0, layer: 3.0, size: 0.25 });
  const flav = ['#f2b8c6', '#a9c98a', '#f6e8b0', '#8a5a3e', '#c9b8e2'];
  const scoops = flav.map((c, k) => pop(L, card(...scoop(k, c), { seed: 65 + k, ppu: 70 }), { x: -18.6, z: -1.98 + k * 0.01, layer: 3.01 + k * 0.01, size: 0.25 }));
  let count = 1;
  const grow = (p) => { if (!K.isUp()) return; count += 1; if (count > scoops.length) { count = 1; K.bursts.spawn(cs.world(0, 3.6, 0.3), { count: 26, colors: flav, speed: [0.8, 1.7], upBoost: 0.5 }); } };
  for (const p of [gs, cs, ...scoops]) K.delight(p, grow, 'yum');
  K.onStep(() => { if (!K.isUp()) count = 1; scoops.forEach((s, k) => { const on = k < count; if (!on && s.h.open !== 0) s.h.set(0, 0); if (on && K.isUp() && s.h.open !== 1 && cs.h.p > 0.9) s.h.set(1, 0); s.node.visible = on || s.h.p > 0.03; }); });
  // café tables on the right page's quay, under umbrellas; laundry between the houses
  for (const [side, x, col] of [[R, 10.8, '#f4efe4'], [R, 14.8, '#c8643c'], [R, 19.0, '#3e6a8a'], [R, 23.4, '#f4efe4'], [L, -11.6, '#c8643c']])
    pop(side, card(...cafeTable(col), { seed: Math.round(x * 9) & 255, ppu: 60 }), { x, z: -2.6, layer: 3, size: 0.3, sway: 0.2 });
  for (const [side, x, z, sd] of [[L, -26.2, -3.6, 251], [R, 27.4, -3.4, 253]]) pop(side, card(...laundry(P2.rng(sd)), { seed: sd, ppu: 50 }), { x, z, layer: 4.0, size: 0.3, sway: 0.5 });
  // palms and cypresses; people strolling; cats; bougainvillea
  for (const [side, x, z, kind, sd] of [[L, -30.2, -0.8, 'palm', 141], [L, -16.8, -0.4, 'cypress', 143], [L, -12.2, -0.4, 'cypress', 145], [L, -4.2, -0.8, 'palm', 147],
    [R, 1.8, -0.6, 'cypress', 149], [R, 8.6, -0.9, 'palm', 151], [R, 16.8, -0.6, 'cypress', 153], [R, 25.4, -0.8, 'palm', 155], [R, 30.6, -0.6, 'cypress', 157]]) {
    const r = P2.rng(sd);
    if (kind === 'palm') pop(side, cross(...palm(r, { h: 5.8 + r() * 1.0, lean: (r() - 0.5) * 1.2 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.35 });
    else pop(side, card(...cypress(r), { seed: sd, ppu: 44 }), { x, z, layer: 2.8, size: 0.45, sway: 0.25 });
  }
  for (const [side, x, z, i] of [[L, -28.4, -1.4, 3], [L, -20.6, -1.2, 6], [L, -9.0, -1.4, 1], [L, -6.2, 1.4, 4], [L, -24.8, 2.0, 2], [R, 4.6, -1.4, 5], [R, 12.6, -1.2, 0], [R, 21.0, -1.4, 7], [R, 28.6, -1.2, 2], [R, 14.0, 2.2, 8], [R, 23.0, 1.8, 3]])
    pop(side, card(...person(rnd, i), { seed: 70 + i + (side > 0 ? 20 : 0) + Math.round(z), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  for (const [side, x, z, col] of [[L, -14.2, -0.2, '#d98a4a'], [L, -1.8, 3.6, '#8a8a8e'], [R, 6.6, 3.8, '#f2ece0'], [R, 18.4, -0.2, '#4a4440']]) {
    const c = pop(side, card(...cat(col), { seed: Math.round(x * 17) & 255, ppu: 90 }), { x, z, layer: 1.6, size: 0.12 });
    const ph = rnd() * 6; K.onStep((t) => { c.node.rotation.z = Math.sin(t * 0.8 + ph) > 0.92 ? 0.08 : 0; });   // the occasional head tilt
    K.delight(c, (p) => K.bursts.spawn(p.world(0, 1.2, 0.2), { count: 8, colors: ['#f2b8c6', '#f6efe0'], speed: [0.3, 0.7], upBoost: 0.4 }), 'pop');
  }
  // the kerb: bougainvillea pots, bushes, grass
  for (const [s, x] of [[L, -29.8], [L, -17.8], [L, -3.0], [R, 3.4], [R, 16.2], [R, 30.0]]) pop(s, layered(bush(rnd, '#5e7a4a'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x] of [[L, -24.4], [L, -10.4], [L, -6.4], [R, 9.4], [R, 20.6], [R, 26.6]]) pop(s, card(...pot(rnd, C.bougain), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -14.0], [R, 6.4], [R, 12.6], [R, 23.6]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  K.life.flock({ size: 3, every: 11, cross: 14, height: 4.6, span: 22, colors: ['#f4f2ec', '#c8ccd0'] });   // gulls
}
