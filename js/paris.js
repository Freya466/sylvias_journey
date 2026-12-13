// Paris: early evening, soft and light. On the left page the Eiffel Tower rises over the far bank with Haussmann roofs
// beside it; the Seine runs in front with a river boat, and the green book stalls line the near quay (click one and it
// pops open with books on show). Click the tower and it sparkles with twinkling paper stars. The right page is a packed
// boulevard: cream-stone Haussmann blocks with slate mansards and iron balconies, a café, luxury shops with black
// awnings and blank gold signs, a macaron shop (click it and a tower of macarons stacks up) and a boulangerie with
// baguettes in the window. Cars on the street, pigeons, plane trees, a flower cart. The hero carries a baguette.
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { roundTree, traffic } from './common.js';
import { cafeTable, lamp } from './budapest.js';
import { pigeon } from './milan.js';

const D = P2.draw2;
export const C = {
  stone: '#ece2d0', stoneD: '#d4c6ae', slate: '#7d8796', slateD: '#5f6878', roofs: ['#7d8796', '#c9a3aa', '#94a9c4', '#8db0a6'], /* grey slate, muted pink, blue, teal-green */ iron: '#2e3134', tower: '#8a6c52', towerD: '#6a5040', towerL: '#a8886a',
  river: '#8fb0b8', riverD: '#6f929c', riverL: '#b8d0d4', green: '#3f5e4a', navy: '#2f4b7a', gold: '#c9a44a', win: '#5a6470', ink: '#2e2420',
  road: '#bab4ae', mint: '#bfe0cf', pink: '#f2c4cc',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const line = (g, x1, y1, x2, y2, t = 0.06) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * t / 2, ny = dx / l * t / 2; D.poly(g, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]); };

// ---- the ground: the street (both pages), the stone quay and the river's edge on the left page --------------------
export function groundParis(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 115 : 117);
  g.fillStyle = P2.rgba(C.road, 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#a6a09a' : '#cdc8c2', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#efe8dc', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  g.fillStyle = P2.rgba('#f2ece0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.5), 1.2 * ppu, 0.1 * ppu);
  g.fillStyle = P2.rgba('#f4efe4', 0.95); const zx = side < 0 ? -8.6 : 9.6; for (let x = zx; x < zx + 3.0; x += 0.55) g.fillRect(X(x), Z(0.7), 0.3 * ppu, 3.7 * ppu);
  if (side < 0) {   // the quay: pale stone setts, and the water's edge printed under the river card
    g.fillStyle = P2.rgba('#e4dccf', 0.8); g.fillRect(X(x0), Z(-7.6), (x1 - x0) * ppu, 7.6 * ppu);
    g.strokeStyle = P2.rgba('#bdb2a2', 0.4); g.lineWidth = 0.04 * ppu;
    for (let z = -7.4; z < 0; z += 0.7) { g.beginPath(); g.moveTo(X(x0), Z(z)); g.lineTo(X(x1), Z(z)); g.stroke(); }
    g.fillStyle = P2.rgba(C.riverD, 0.6); g.fillRect(X(x0), Z(-9.4), (x1 - x0) * ppu, 1.8 * ppu);
  }
}

// ---- the Eiffel Tower: a toy-scale bronze lattice, its arch cut through between the legs ---------------------------
const TW = (y) => 3.4 * Math.exp(-y / 4.2) + 0.16;
export function eiffel() {
  const H = 15.4, prof = [];
  for (let i = 0; i <= 40; i++) { const y = H * i / 40; prof.push([-TW(y), y]); }
  const arch = []; for (let i = 0; i <= 16; i++) { const t = Math.PI * i / 16; arch.push([2.35 * Math.cos(t), 2.45 * Math.sin(t)]); }
  const [pts, paint] = piece((g, ink) => {
    g.fillStyle = ink(C.tower);
    D.poly(g, [[-TW(0) - 0.1, 0], ...prof, [0.05, H + 0.1], ...prof.slice().reverse().map(([x, y]) => [-x, y]), [TW(0) + 0.1, 0], [2.35, 0], ...arch, [-2.35, 0]]);
    D.rect(g, -0.06, H, 0.12, 1.3);                                                                                        // the antenna
    // the three platforms
    g.fillStyle = ink(C.towerD); for (const [y, e] of [[2.6, 0.45], [6.7, 0.3], [12.4, 0.18]]) D.rect(g, -TW(y) - e, y, 2 * (TW(y) + e), y < 3 ? 0.42 : 0.3);
    g.fillStyle = ink(C.towerD); D.rect(g, -0.32, H - 0.3, 0.64, 0.5);
    // the lattice: cross-bracing printed between the edges, lighter struts catching the light
    g.fillStyle = ink(C.towerD, 'print');
    for (let y = 0.2; y < H - 0.4; y += y < 3 ? 0.6 : y < 7 ? 0.8 : 1.0) {
      const y2 = y + (y < 3 ? 0.6 : y < 7 ? 0.8 : 1.0), a = TW(y), b = TW(Math.min(H, y2));
      if (y < 2.5) { for (const s of [-1, 1]) { const ia = Math.max(0.3, 2.35 * Math.sqrt(Math.max(0, 1 - (y / 2.45) ** 2))), ib = Math.max(0.3, 2.35 * Math.sqrt(Math.max(0, 1 - (Math.min(y2, 2.45) / 2.45) ** 2))); line(g, s * a, y, s * ib, y2, 0.05); line(g, s * ia, y, s * b, y2, 0.05); } }
      else { line(g, -a, y, b, y2, 0.05); line(g, a, y, -b, y2, 0.05); }
    }
    g.fillStyle = ink(C.towerL, 'print'); for (const s of [-1, 1]) for (let i = 0; i < 39; i++) { const y = H * i / 40, y2 = H * (i + 1) / 40; line(g, s * (TW(y) - 0.12), y, s * (TW(y2) - 0.12), y2, 0.05); }
    g.fillStyle = ink('#f6e8c8', 'print'); D.ell(g, 0, H + 0.2, 0.12, 0.12);
  }, 7.4, 16.9, 26, 'eiffel tower');
  // windows of sky through the lattice between the first and second platforms, and under the third
  const holes = [];
  const panel = (y0, y1, k) => { const a = TW(y0) * k, b = TW(y1) * k; holes.push([[-a, y0], [a, y0], [b, y1], [-b, y1]]); };
  panel(3.3, 6.4, 0.42); panel(7.3, 9.4, 0.36); panel(9.9, 12.0, 0.3);
  return { pts, paint, holes };
}

// ---- the Seine, its quay wall, a river boat, the bouquinistes' green boxes ------------------------------------------
export const seine = (w, h = 1.6) => piece((g, ink) => {
  g.fillStyle = ink(C.river); D.rect(g, -w / 2, 0, w, h);
  g.fillStyle = ink(C.stoneD); D.rect(g, -w / 2, h - 0.25, w, 0.4);                                                     // the far quay
  const r = P2.rng(w * 7);
  g.fillStyle = ink('#eef6f6', 'print'); for (let i = 0; i < w * 2; i++) D.rect(g, -w / 2 + r() * w, 0.12 + r() * (h - 0.5), 0.4 + r() * 0.8, 0.05);
  g.fillStyle = ink(C.riverD, 'print'); for (let i = 0; i < w; i++) D.rect(g, -w / 2 + r() * w, 0.1 + r() * (h - 0.5), 0.5 + r() * 0.6, 0.05);
}, w + 0.2, h + 0.2, 24, 'seine');
export const quayWall = (w) => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.rect(g, -w / 2, 0, w, 1.0); D.rect(g, -w / 2 - 0.05, 0.95, w + 0.1, 0.22);
  g.fillStyle = ink(C.stoneD, 'print'); for (let x = -w / 2 + 0.6; x < w / 2; x += 1.2) D.rect(g, x, 0.05, 0.04, 0.9); D.rect(g, -w / 2, 0.5, w, 0.04);
}, w + 0.3, 1.25, 26, 'quay wall');
export const riverBoat = () => piece((g, ink) => {
  g.fillStyle = ink('#f2ede4'); D.poly(g, [[-3.4, 0.5], [3.6, 0.5], [3.1, 0], [-3.0, 0]]);
  g.fillStyle = ink(C.navy, 'print'); D.rect(g, -3.3, 0.3, 6.8, 0.1);
  g.fillStyle = ink(C.riverL); D.rect(g, -2.8, 0.45, 5.4, 0.85, 0.2);                                                    // the glass cabin
  g.fillStyle = ink('#f2ede4', 'print'); for (let x = -2.5; x < 2.6; x += 0.62) D.rect(g, x, 0.5, 0.06, 0.78);
  g.fillStyle = ink('#f2ede4'); D.rect(g, -2.9, 1.25, 5.6, 0.12);
  g.fillStyle = ink('#c8402e'); D.rect(g, -3.0, 0.5, 0.05, 1.2); D.rect(g, -2.95, 1.4, 0.4, 0.22);
}, 7.4, 1.8, 40, 'river boat');
export const stall = (open = false, rnd = Math.random) => piece((g, ink) => {
  g.fillStyle = ink(C.green); D.rect(g, -1.1, 0, 2.2, 1.35);                                                             // the box on its parapet
  g.fillStyle = ink(P2.shade(C.green, -0.2), 'print'); D.rect(g, -1.1, 0.9, 2.2, 0.06); D.rect(g, -0.04, 0.05, 0.08, 0.85);
  if (!open) { g.fillStyle = ink(P2.shade(C.green, 0.1)); D.poly(g, [[-1.2, 1.3], [1.2, 1.3], [1.1, 1.55], [-1.1, 1.55]]); g.fillStyle = ink('#c9b07a', 'print'); D.rect(g, -0.08, 1.05, 0.16, 0.16); return; }
  g.fillStyle = ink(C.green); D.poly(g, [[-1.1, 1.3], [1.1, 1.3], [1.2, 2.9], [-1.2, 2.9]]);                              // the lid propped up
  g.fillStyle = ink('#f2ece0', 'print'); D.rect(g, -0.95, 1.5, 1.9, 1.25);
  const cols = ['#b0503e', '#5d7fa6', '#e8d4a4', '#7aa088', '#8f6aa0', '#d9a660', '#f2ece0'];
  for (let i = 0; i < 9; i++) { g.fillStyle = ink(cols[Math.floor(rnd() * cols.length)], 'print'); D.rect(g, -0.85 + i * 0.2, 1.6 + rnd() * 0.15, 0.16, 0.55 + rnd() * 0.25); }   // spines on a shelf
  for (let i = 0; i < 3; i++) { g.fillStyle = ink(cols[(i * 3 + 1) % cols.length], 'print'); D.rect(g, -0.85 + i * 0.6, 2.25, 0.45, 0.4); }                              // posters, prints
  g.fillStyle = ink(cols[Math.floor(rnd() * 6)], 'print'); for (let i = 0; i < 4; i++) D.rect(g, -0.9 + i * 0.48, 1.38, 0.4, 0.12);   // books laid flat on the box's edge
}, 2.6, open ? 3.0 : 1.65, 60, open ? 'book stall open' : 'book stall');

// ---- Haussmann blocks: cream stone, slate mansard with dormers, iron balconies on the 2nd and 5th floors -------------
export const haussmann = (rnd, { roof = C.slate, h = 9.0, w = 4.6, floors = 5, shop = null, awn = '#2e3134', sign = null, window: shopWin = null } = {}) => {
  const [pts, paint] = piece((g, ink) => {
    const mh = 1.5, top = h - mh;
    g.fillStyle = ink(C.stone); D.rect(g, -w / 2, 0, w, top);
    g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.05, top - 0.05], [w / 2 + 0.05, top - 0.05], [w / 2 - 0.45, h], [-w / 2 + 0.45, h]]);   // the mansard
    g.fillStyle = ink(C.stone); for (const x of [-w / 2 + 0.6, w / 2 - 0.95]) D.rect(g, x, h - 0.1, 0.35, 0.55);                                  // chimney stacks
    g.fillStyle = ink('#c46a48'); for (const x of [-w / 2 + 0.68, w / 2 - 0.87]) { D.rect(g, x, h + 0.42, 0.08, 0.2); D.rect(g, x + 0.12, h + 0.42, 0.08, 0.16); }
    g.fillStyle = ink(P2.shade(roof, -0.16), 'print'); for (let x = -w / 2 + 0.2; x < w / 2; x += 0.22) D.rect(g, x, top, 0.03, mh - 0.1);
    const nx = Math.max(2, Math.round((w - 0.4) / 1.05)), fh = (top - 2.2) / floors;
    for (let i = 0; i < nx; i++) { const x = -w / 2 + 0.2 + (i + 0.5) * (w - 0.4) / nx; g.fillStyle = ink(C.stone, 'print'); D.rect(g, x - 0.24, top + 0.25, 0.48, 0.8); D.ell(g, x, top + 1.05, 0.24, 0.16); g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.14, top + 0.35, 0.28, 0.6); }   // dormers
    g.fillStyle = ink(C.stoneD, 'print'); D.rect(g, -w / 2, 2.15, w, 0.1); D.rect(g, -w / 2, top - 0.15, w, 0.14);
    for (let f = 0; f < floors; f++) for (let i = 0; i < nx; i++) {
      const x = -w / 2 + 0.2 + (i + 0.5) * (w - 0.4) / nx, y = 2.3 + f * fh + 0.1, wh = fh * 0.7;
      g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.22, y, 0.44, wh);
      g.fillStyle = ink('#f4ede0', 'print'); D.rect(g, x - 0.02, y, 0.04, wh); D.rect(g, x - 0.3, y + wh, 0.6, 0.08);
      if (f !== 1 && f !== floors - 1) { g.fillStyle = ink(C.iron, 'print'); D.rect(g, x - 0.3, y, 0.6, 0.05); for (let k = 0; k < 5; k++) D.rect(g, x - 0.28 + k * 0.14, y, 0.025, 0.26); D.rect(g, x - 0.3, y + 0.24, 0.6, 0.03); }   // window rails
      if (f === 1 || f === floors - 1) { g.fillStyle = ink(P2.shade(C.stone, -0.06), 'print'); D.rect(g, -w / 2 + 0.05, y - 0.1, w - 0.1, 0.08); }
    }
    for (const f of [1, floors - 1]) { const y = 2.3 + f * fh; g.fillStyle = ink(C.iron, 'print'); D.rect(g, -w / 2 + 0.1, y, w - 0.2, 0.05); D.rect(g, -w / 2 + 0.1, y + 0.32, w - 0.2, 0.04); for (let x = -w / 2 + 0.15; x < w / 2 - 0.1; x += 0.13) D.rect(g, x, y, 0.022, 0.34);   // continuous balconies
      if (rnd() < 0.5) { g.fillStyle = ink(rnd() < 0.5 ? '#d9607a' : '#e8a0b0', 'print'); for (let x = -w / 2 + 0.4; x < w / 2 - 0.3; x += 0.7) if (rnd() < 0.6) D.ell(g, x, y + 0.4, 0.16, 0.1); } }
    if (shop || sign) {
      g.fillStyle = ink('#2a2624', 'print'); D.rect(g, -w / 2 + 0.25, 0, w - 0.5, 1.5);
      g.fillStyle = ink(shopWin || '#f1e2c0', 'print'); for (let x = -w / 2 + 0.45; x < w / 2 - 0.6; x += 1.05) D.rect(g, x, 0.25, 0.8, 1.0);
      g.fillStyle = ink(awn); D.poly(g, [[-w / 2 + 0.15, 2.0], [w / 2 - 0.15, 2.0], [w / 2 + 0.15, 1.5], [-w / 2 - 0.15, 1.5]]);
      if (sign) { g.fillStyle = ink(sign, 'print'); D.rect(g, -w / 2 + 0.8, 1.6, w - 1.6, 0.28); }                                                   // a blank gold sign
    } else { g.fillStyle = ink('#4a4e56', 'print'); D.rect(g, -0.55, 0, 1.1, 1.9); g.fillStyle = ink(C.win, 'print'); D.rect(g, -w / 2 + 0.4, 0.4, 0.6, 1.2); D.rect(g, w / 2 - 1.0, 0.4, 0.6, 1.2); }
  }, w + 0.4, h + 0.75, 30, 'haussmann block');
  return shop ? withText([pts, paint], (P) => printText(P, shop, 0, 1.68, { size: 0.26, color: '#f6efe0', weight: '600' })) : [pts, paint];
};
export const baguettesInWindow = (paint) => (P) => { paint(P); };
export const macaron = (k, col) => piece((g, ink) => {
  const y = 1.45 + k * 0.44;
  g.fillStyle = ink(col); D.ell(g, 0, y + 0.1, 0.46, 0.11); D.ell(g, 0, y + 0.3, 0.46, 0.11); D.rect(g, -0.4, y + 0.08, 0.8, 0.24);
  g.fillStyle = ink('#f8f2e8', 'print'); D.rect(g, -0.42, y + 0.17, 0.84, 0.06);                                       // the cream filling
  g.fillStyle = ink(P2.shade(col, 0.18), 'print'); D.ell(g, -0.12, y + 0.34, 0.16, 0.04);
  g.fillStyle = ink(P2.shade(col, -0.12), 'print'); for (let x = -0.38; x < 0.4; x += 0.1) D.rect(g, x, y + 0.04, 0.05, 0.05);   // the frilly foot
}, 1.1, 1.45 + k * 0.44 + 0.46, 80, `macaron ${k}`);
export const cakeStand = () => piece((g, ink) => {
  g.fillStyle = ink('#f2ece0'); D.rect(g, -0.08, 0, 0.16, 1.4); D.rect(g, -0.5, 0, 1.0, 0.1); D.rect(g, -0.65, 1.35, 1.3, 0.1);
  g.fillStyle = ink(C.mint); D.ell(g, 0, 0.08, 0.5, 0.06);
}, 1.5, 1.5, 80, 'cake stand');
export const flowerCart = (rnd) => piece((g, ink) => {
  g.fillStyle = ink('#5a7a8a'); D.rect(g, -1.4, 0.55, 2.8, 0.9, 0.08);
  g.fillStyle = ink('#3a3634'); D.ell(g, -0.9, 0.35, 0.35, 0.35); D.ell(g, 0.9, 0.35, 0.35, 0.35); D.rect(g, 1.3, 1.0, 0.7, 0.08);
  const cols = ['#d9607a', '#f2c4cc', '#f6e8b0', '#c8402e', '#b8a0d8', '#f4efe4'];
  for (let i = 0; i < 16; i++) { g.fillStyle = ink(cols[i % cols.length]); D.ell(g, -1.25 + (i % 8) * 0.36, 1.55 + Math.floor(i / 8) * 0.3 + rnd() * 0.08, 0.2, 0.18); }
  g.fillStyle = ink('#6f8a5e', 'print'); for (let i = 0; i < 8; i++) D.rect(g, -1.2 + i * 0.36, 1.35, 0.04, 0.25);
}, 3.6, 2.4, 60, 'flower cart');
/** The hero's Paris prop: a baguette in a paper sleeve, held upright. */
export const baguette = () => piece((g, ink) => {
  g.fillStyle = ink('#d8a25a'); D.rect(g, -0.11, 0, 0.22, 1.5, 0.11);
  g.fillStyle = ink('#f0c888', 'print'); for (let y = 0.85; y < 1.4; y += 0.18) D.poly(g, [[-0.08, y], [0.08, y + 0.08], [0.08, y + 0.12], [-0.08, y + 0.04]]);
  g.fillStyle = ink('#f2ece0'); D.poly(g, [[-0.15, 0], [0.15, 0], [0.17, 0.75], [-0.17, 0.7]]);
  g.fillStyle = ink(C.navy, 'print'); D.rect(g, -0.15, 0.35, 0.31, 0.05);
}, 0.5, 1.55, 180, 'baguette');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildParis(K) {
  const rnd = P2.rng(1789), { pop, card, cross } = K;
  const L = -1, R = 1;
  // roofs: a random pick from the muted palette, never the same as a block beside it or the one just behind/in front
  const rr = P2.rng(1871), placed = [];
  const roofFor = (side, x) => {
    const near = new Set(placed.filter((q) => q.side === side && Math.abs(q.x - x) < 5.2).map((q) => q.col));
    const ok = C.roofs.filter((c) => !near.has(c)), pool = ok.length ? ok : C.roofs, col = pool[Math.floor(rr() * pool.length)];
    placed.push({ side, x, col }); return col;
  };
  const HB = (o, sd, side, x) => card(...haussmann(P2.rng(sd), { ...o, roof: roofFor(side, x) }), { seed: sd, ppu: 30 });
  // the far bank on the left: Haussmann roofs beside the tower
  for (const [x, o, sd] of [[-29.8, { h: 8.6, w: 4.2 }, 501], [-25.6, { h: 9.2, w: 4.2, floors: 6 }, 503], [-12.4, { h: 8.8, w: 4.4 }, 505], [-8.0, { h: 9.4, w: 4.2, floors: 6 }, 507], [-3.6, { h: 8.4, w: 4.4 }, 509]])
    pop(L, HB(o, sd, L, x), { x, z: -10.9, layer: 7.9, size: 0.9 });
  const ef = eiffel();
  const tw = pop(L, card(ef.pts, ef.paint, { seed: 511, ppu: 30, holes: ef.holes, glow: 1.0 }), { x: -19.0, z: -11.2, layer: 8.0, size: 0.9 });
  tw.node.scale.setScalar(1.18);
  let sparkle = 0;
  K.delight(tw, () => { if (K.isUp()) sparkle = 4.0; }, 'sparkle');
  K.onStep((t, dt) => {
    if (!K.isUp()) { sparkle = 0; return; }
    const auto = (t % 40) < 0.02;                                   // it sparkles on its own now and then, like the hourly show
    if (auto && sparkle <= 0) sparkle = 3.0;
    if (sparkle > 0) {
      sparkle -= dt;
      if (rnd() < dt * 14) { const y = 1.0 + rnd() * 14.8, x = (rnd() * 2 - 1) * TW(y) * 0.9; K.bursts.spawn(tw.world(x, y, 0.3), { count: 3, colors: ['#fffaf0', '#fff2c8', '#f6e8c8'], speed: [0.15, 0.45], upBoost: 0.1 }); }
    }
  });
  // the Seine on the left page, its far quay, a river boat; the near quay wall with the book stalls on it
  pop(L, card(...seine(31.2, 1.6), { seed: 513 }), { x: -16.2, z: -9.0, layer: 7.0 });
  const bt = pop(L, card(...riverBoat(), { seed: 515, ppu: 40 }), { x: -12, z: -8.6, layer: 7.1, size: 0.3 });
  let bu = 0.3, bv = 1;
  K.delight(bt, (p) => { bv = 2.6; K.bursts.spawn(p.world(-3, 1.6, 0.2), { count: 10, colors: ['#f2ede4', C.riverL], speed: [0.4, 0.9] }); }, 'boat');
  K.onStep((t, dt) => {
    if (bt.h.p < 0.95 || !K.isUp()) return;
    bv += (1 - bv) * dt * 0.5; bu += dt * bv;
    const k = (bu % 30) / 30, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
    bt.h.group.position.x = -27.8 + 23.4 * e; bt.node.scale.x = k < 0.5 ? 1 : -1;
    bt.h.group.position.y = bt.base + Math.sin(t * 1.3) * 0.04;
  });
  pop(L, card(...quayWall(31.2), { seed: 517, ppu: 30 }), { x: -16.2, z: -8.0, layer: 6.8, size: 0.4 });
  for (const [x, sd] of [[-29.4, 521], [-25.6, 523], [-21.8, 525], [-13.0, 527], [-9.2, 529], [-5.4, 531], [-1.8, 533]]) {
    const shut = pop(L, card(...stall(false), { seed: sd, ppu: 60 }), { x, z: -7.7, layer: 6.6, size: 0.25 });
    const open = pop(L, card(...stall(true, P2.rng(sd)), { seed: sd + 1, ppu: 60 }), { x, z: -7.65, layer: 6.65, size: 0.25 });
    let isOpen = x === -25.6 || x === -9.2;                                                     // two are open to begin with
    const flip = () => { if (!K.isUp()) return; isOpen = !isOpen; K.bursts.spawn(open.world(0, 2.2, 0.2), { count: 8, colors: ['#f2ece0', '#b0503e', '#5d7fa6'], speed: [0.3, 0.7], upBoost: 0.4 }); };
    K.delight(shut, flip, 'creak'); K.delight(open, flip, 'creak');
    K.onStep(() => {
      const up = K.isUp() && shut.h.p > 0.9;
      if (!up && open.h.open !== 0) open.h.set(0, 0);
      if (up) open.h.set(isOpen ? 1 : 0, 0);
      open.node.visible = open.h.p > 0.03; shut.node.visible = !(open.h.p > 0.97);
    });
  }
  // the right page: the boulevard. A back row of blocks, then the shop fronts
  for (const [x, o, sd] of [[2.6, { h: 9.8, w: 4.4, floors: 6 }, 541], [7.2, { h: 10.2, w: 4.4, floors: 6 }, 543], [11.8, { h: 9.6, w: 4.4, floors: 6 }, 545], [16.4, { h: 10.4, w: 4.4, floors: 6 }, 547],
    [21.0, { h: 9.8, w: 4.4, floors: 6 }, 549], [25.6, { h: 10.2, w: 4.4, floors: 6 }, 551], [29.8, { h: 9.6, w: 4.0, floors: 6 }, 553]])
    pop(R, HB(o, sd, R, x), { x, z: -10.8, layer: 7.9, size: 0.9 });
  const shops = [[3.0, { h: 7.2, w: 4.6, shop: 'CAFÉ', awn: '#8e2a3a' }, 561], [7.8, { h: 7.6, w: 4.6, awn: '#2a2828', sign: C.gold, window: '#e8dcc8' }, 563],
    [12.6, { h: 7.0, w: 4.6, shop: 'MACARONS', awn: '#8fc4ae', window: '#f6dde0' }, 565], [17.4, { h: 7.4, w: 4.6, shop: 'BOULANGERIE', awn: C.navy, window: '#f0d6a0' }, 567],
    [22.2, { h: 7.8, w: 4.6, awn: '#2a2828', sign: C.gold, window: '#e8dcc8' }, 569], [27.0, { h: 7.2, w: 4.6, shop: 'BISTROT', awn: '#3f5e4a' }, 571], [30.8, { h: 6.8, w: 2.4, floors: 4 }, 573]];
  const front = {};
  for (const [x, o, sd] of shops) front[x] = pop(R, HB(o, sd, R, x), { x, z: -6.6, layer: 5.8 });
  // baguettes leaning in the boulangerie's window, on their own little card
  pop(R, card(...piece((g, ink) => { for (let i = 0; i < 7; i++) { g.fillStyle = ink(i % 2 ? '#d8a25a' : '#c8904a'); D.poly(g, [[-1.6 + i * 0.5, 0], [-1.42 + i * 0.5, 0], [-1.1 + i * 0.5, 1.3], [-1.28 + i * 0.5, 1.3]]); } g.fillStyle = ink('#8a6a4a'); D.rect(g, -1.8, 0, 3.6, 0.12); }, 3.8, 1.4, 60, 'baguette basket'), { seed: 575, ppu: 60 }),
    { x: 17.4, z: -6.0, layer: 5.0, size: 0.2 });
  // the macaron tower: each click on the shop or the stand adds one; past the top it sparkles and starts over
  const ms = pop(R, card(...cakeStand(), { seed: 577, ppu: 80 }), { x: 13.4, z: -4.6, layer: 4.6, size: 0.2 });
  const mcols = [C.pink, C.mint, '#f6e8b0', '#c9b8e2', '#f0b890', '#b8d8e8', '#e8a0b0', '#d8e8b0'];
  const macs = mcols.map((c, k) => pop(R, card(...macaron(k, c), { seed: 580 + k, ppu: 80 }), { x: 13.4, z: -4.58 + k * 0.005, layer: 4.61 + k * 0.01, size: 0.2 }));
  let mcount = 2;
  const stack = () => { if (!K.isUp()) return; mcount += 1; if (mcount > macs.length) { mcount = 1; K.bursts.spawn(ms.world(0, 4.6, 0.3), { count: 26, colors: mcols, speed: [0.8, 1.7], upBoost: 0.5 }); } };
  for (const p of [front[12.6], ms, ...macs]) K.delight(p, stack, 'yum');
  K.onStep(() => { if (!K.isUp()) mcount = 2; macs.forEach((s, k) => { const on = k < mcount; if (!on && s.h.open !== 0) s.h.set(0, 0); if (on && K.isUp() && s.h.open !== 1 && ms.h.p > 0.9) s.h.set(1, 0); s.node.visible = on || s.h.p > 0.03; }); });
  // the boulangerie and the café: a click puffs flour / steam
  K.delight(front[17.4], (p) => K.bursts.spawn(p.world(0, 1.2, 0.4), { count: 14, colors: ['#f6efe4', '#e8d0a0'], speed: [0.4, 0.9], upBoost: 0.6 }), 'yum');
  K.delight(front[3.0], (p) => K.bursts.spawn(p.world(0, 1.4, 0.4), { count: 12, colors: ['#f6efe4', '#8e2a3a'], speed: [0.4, 0.9], upBoost: 0.6 }), 'yum');
  // café tables, a flower cart, lamps, people, plane trees
  for (const [x, col] of [[1.8, '#8e2a3a'], [4.6, '#f4efe4'], [25.8, '#3f5e4a'], [28.6, '#f4efe4']])
    pop(R, card(...cafeTable(col), { seed: Math.round(x * 9) & 255, ppu: 60 }), { x, z: -3.6, layer: 3, size: 0.3, sway: 0.2 });
  pop(R, card(...flowerCart(P2.rng(591)), { seed: 591, ppu: 60 }), { x: 19.8, z: -3.0, layer: 3.2, size: 0.3 });
  pop(L, card(...flowerCart(P2.rng(593)), { seed: 593, ppu: 60 }), { x: -16.8, z: -3.4, layer: 3.2, size: 0.3 });
  for (const [side, x, z] of [[L, -27.6, -5.6], [L, -20.6, -5.6], [L, -11.2, -5.6], [L, -3.6, -5.6], [R, 5.6, -1.4], [R, 15.0, -1.4], [R, 29.0, -1.4]])
    K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.6 }), { x, z, layer: 2.6, size: 0.25 }));
  for (const [side, x, z, i] of [[L, -28.8, -3.4, 3], [L, -23.6, -4.8, 6], [L, -19.4, -2.0, 1], [L, -13.8, -4.6, 4], [L, -7.0, -2.6, 2], [L, -2.8, -4.4, 7],
    [R, 6.4, -2.2, 5], [R, 10.8, -3.0, 0], [R, 15.6, -2.4, 8], [R, 22.6, -2.0, 3], [R, 30.0, -2.6, 1]])
    pop(side, card(...person(rnd, i), { seed: 90 + i + (side > 0 ? 20 : 0) + Math.round(z * 3), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  for (const [side, x, z, sd] of [[L, -31.0, -1.2, 601], [L, -25.0, -1.0, 603], [L, -9.8, -1.0, 605], [L, -1.8, -1.2, 607], [R, 1.8, -0.8, 609], [R, 10.2, -0.6, 611], [R, 24.6, -0.6, 612], [R, 31.0, -0.8, 613]]) {
    const r = P2.rng(sd); pop(side, cross(...roundTree(r, { col: '#8a9a5e', h: 5.6, r: 1.6 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.3 });
  }
  // pigeons pecking on the quay and the pavement
  for (let i = 0; i < 9; i++) {
    const side = i < 6 ? L : R, x = side < 0 ? -28 + rnd() * 25 : 4 + rnd() * 24, z = side < 0 ? -2.6 + rnd() * 2.2 : -1.6 + rnd() * 1.0;
    const b = pop(side, card(...pigeon(rnd() < 0.7 ? '#9a9ea6' : '#b8b2aa'), { seed: 620 + i, ppu: 120 }), { x, z, layer: 1.2, size: 0.08 });
    if (rnd() < 0.5) b.node.scale.x = -1;
    const ph = rnd() * 6; let fly = 0;
    K.delight(b, () => { if (fly <= 0) fly = 1; }, 'birds');
    K.onStep((t, dt) => { let y = b.base; if (fly > 0) { fly = Math.max(0, fly - dt * 0.4); const a = Math.sin((1 - fly) * Math.PI); y += a * 3.4; b.node.rotation.z = Math.sin(t * 30) * 0.25 * a; } else { y += Math.max(0, Math.sin(t * 3 + ph)) * 0.04; b.node.rotation.z = Math.sin(t * 2.2 + ph) > 0.9 ? 0.25 : 0; } b.h.group.position.y = y; });
  }
  // traffic in Paris colours on both pages
  const fleet = [{ col: '#f1e6d2', kind: 'kei' }, { col: C.navy, kind: 'sedan' }, { col: '#8e2a3a', kind: 'kei' }, { col: '#c8ccd0', kind: 'sedan' }, { col: '#3f5e4a', kind: 'van' }, { col: '#2e3134', kind: 'taxi', roof: '#9fd0a0' }, { col: '#e8d4a4', kind: 'kei' }];
  traffic(K, R, [{ z: 1.7, dir: -1, from: 29.6, to: 2.6 }, { z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { seed: 631 });
  traffic(K, L, [{ z: 1.7, dir: -1, from: -2.6, to: -29.6 }, { z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet.slice(3).concat(fleet.slice(0, 3)), { seed: 641 });
  // the kerb: box bushes, geranium boxes, grass
  for (const [s, x] of [[L, -29.8], [L, -18.0], [L, -6.0], [R, 3.6], [R, 18.0], [R, 30.0]]) pop(s, K.layered(bush(rnd, '#5e7a4a'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x] of [[L, -24.0], [L, -12.6], [L, -2.4], [R, 8.6], [R, 23.0], [R, 27.0]]) pop(s, card(...pot(rnd, '#c8402e'), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -15.0], [R, 6.2], [R, 15.6], [R, 21.0]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  K.life.flock({ size: 4, every: 14, cross: 12, height: 5.0, span: 20, colors: ['#8a8e96', '#b8bcc4'] });
}
