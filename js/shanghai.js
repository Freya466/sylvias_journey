// Shanghai: a luminous blue evening on the Bund. Across the Huangpu, the Pudong skyline: the Oriental Pearl Tower
// with its pink spheres, Jin Mao's stepped tiers, the World Financial Center with the opening at its top and the
// twisting Shanghai Tower, among tall glass towers. Their windows light up building by building as the page opens;
// click the skyline and the light show runs again. Ferries drift on the river. On the near bank, the stone Bund
// buildings (a clock tower, a green pyramid roof, a dome), malls with glowing signs, a coffee shop, a dumpling house
// and shikumen lane houses with varied roofs. Red lanterns sway, a steamer stall puffs steam, people stroll.
// The traveller's family meets her here and follows her (main.js).
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { roundTree, traffic } from './common.js';
import { lamp } from './budapest.js';

const D = P2.draw2;
export const C = {
  river: '#34406e', riverL: '#5a6aa0', glass: '#8c9cb4', glassD: '#6c7a94', glassL: '#b4c2d4', pearl: '#d8709e', pearlD: '#b0507c',
  stone: '#d8ccb4', stoneD: '#b8a888', stoneL: '#e8dec8', copper: '#6e9a88', brick: '#8a8a8e', red: '#c8342c', gold: '#e8c060', win: '#3c4460', warm: '#ffe6b0',
  roofs: ['#4a4c52', '#8a4a3a', '#3f5e60'],   // shikumen roofs: charcoal tile, red-brown, deep teal
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const lit = ([pts, paint], glow, text = null) => [pts, (P) => { paint(P); if (text) text(P); P.glow((g) => glow(g, P2.rng(pts.length * 13))); }];
const winGrid = (g, rnd, x0, x1, y0, y1, { cw = 0.22, ch = 0.18, gx = 0.34, gy = 0.42, p = 0.7 } = {}) => { for (let y = y0; y < y1 - ch; y += gy) for (let x = x0; x < x1 - cw; x += gx) if (rnd() < p) D.rect(g, x, y, cw, ch); };

// ---- the ground: the road (both pages) and the Bund promenade ---------------------------------------------------------
export function groundShanghai(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 135 : 137);
  g.fillStyle = P2.rgba('#a8a6ac', 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#98969e' : '#c2c0c6', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#eeeaf0', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  g.fillStyle = P2.rgba('#f2eef0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.5), 1.2 * ppu, 0.1 * ppu);
  g.fillStyle = P2.rgba('#e8d070', 0.85); g.fillRect(X(x0), Z(2.42), (x1 - x0) * ppu, 0.05 * ppu);
  const zx = side < 0 ? -12.0 : 10.0; g.fillStyle = P2.rgba('#f4f0f4', 0.95); for (let x = zx; x < zx + 3.0; x += 0.55) g.fillRect(X(x), Z(0.7), 0.3 * ppu, 3.7 * ppu);
  g.fillStyle = P2.rgba(C.river, 0.7); g.fillRect(X(x0), Z(-10.6), (x1 - x0) * ppu, 2.0 * ppu);
}

// ---- Pudong: the skyline across the river, each tower with a glow mask for its windows ---------------------------------
export const pearlTower = () => lit(piece((g, ink) => {
  g.fillStyle = ink('#c8c4cc'); for (const s of [-1, 0, 1]) D.poly(g, [[s * 1.7 - 0.25, 0], [s * 1.7 + 0.25, 0], [s * 0.5 + 0.18, 5.0], [s * 0.5 - 0.18, 5.0]]);   // the legs
  g.fillStyle = ink('#c8c4cc'); D.rect(g, -0.32, 0, 0.64, 16.0); D.rect(g, -0.08, 15.9, 0.16, 1.5);
  g.fillStyle = ink(C.pearl); D.ell(g, 0, 5.4, 1.7, 1.7); D.ell(g, 0, 11.4, 1.2, 1.2); D.ell(g, 0, 14.4, 0.48, 0.48);
  g.fillStyle = ink('#e8a0c0'); for (const [y, r] of [[2.4, 0.42], [8.2, 0.3], [9.0, 0.3]]) D.ell(g, 0, y, r, r);
  g.fillStyle = ink(P2.shade(C.pearl, 0.25), 'print'); D.ell(g, -0.6, 6.0, 0.5, 0.45); D.ell(g, -0.4, 11.8, 0.32, 0.3);
  g.fillStyle = ink(C.pearlD, 'print'); D.rect(g, -1.7, 5.3, 3.4, 0.12); D.rect(g, -1.2, 11.3, 2.4, 0.1);
}, 4.0, 17.6, 26, 'oriental pearl tower'), (g) => {
  g.fillStyle = '#fff'; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; D.ell(g, Math.cos(a) * 1.35, 5.4 + Math.sin(a) * 0.25, 0.07, 0.07); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; D.ell(g, Math.cos(a) * 0.95, 11.4 + Math.sin(a) * 0.2, 0.06, 0.06); }
  D.ell(g, 0, 14.4, 0.2, 0.2); D.ell(g, 0, 17.3, 0.08, 0.08);
});
export const shanghaiTower = () => lit(piece((g, ink) => {
  const H = 17.8, w = (y) => 1.8 - 0.9 * (y / H) ** 1.2;
  const pts = []; for (let i = 0; i <= 20; i++) { const y = H * i / 20; pts.push([-w(y) + 0.18 * Math.sin(y * 0.4), y]); }
  for (let i = 20; i >= 0; i--) { const y = H * i / 20; pts.push([w(y) - (i === 20 ? 0.55 : 0), y]); }
  g.fillStyle = ink(C.glass); D.poly(g, pts);
  g.fillStyle = ink(C.glassL, 'print'); for (let i = 0; i < 18; i++) { const y = i * 1.0; D.poly(g, [[-w(y), y], [-w(y) + 0.25, y], [w(y + 1) - 0.1, y + 1.0], [w(y + 1) - 0.35, y + 1.0]]); }   // the twist
  g.fillStyle = ink(C.glassD, 'print'); for (let y = 0.8; y < H - 0.5; y += 1.4) D.rect(g, -w(y), y, 2 * w(y), 0.06);
}, 4.0, 18.0, 26, 'shanghai tower'), (g, r) => { g.fillStyle = '#fff'; for (let y = 0.6; y < 17.0; y += 0.45) { const w = 1.8 - 0.9 * (y / 17.8) ** 1.2; for (let x = -w + 0.3; x < w - 0.3; x += 0.3) if (r() < 0.5) D.rect(g, x, y, 0.14, 0.12); } D.ell(g, 0.5, 17.4, 0.1, 0.1); });
export const jinMao = () => lit(piece((g, ink) => {
  g.fillStyle = ink('#9aa0aa');
  let y = 0, w = 1.6; for (const h of [4.0, 2.6, 2.0, 1.6, 1.3, 1.0, 0.8, 0.6]) { D.rect(g, -w, y, 2 * w, h + 0.05); y += h; w *= 0.86; }
  D.poly(g, [[-w, y], [w, y], [0.12, y + 1.4], [0, y + 2.6], [-0.12, y + 1.4]]);
  g.fillStyle = ink('#c8ccd4', 'print'); y = 0; w = 1.6; for (const h of [4.0, 2.6, 2.0, 1.6, 1.3, 1.0, 0.8, 0.6]) { D.rect(g, -w - 0.12, y + h - 0.1, 2 * w + 0.24, 0.12); y += h; w *= 0.86; }
  g.fillStyle = ink('#7a808c', 'print'); for (let x = -1.4; x < 1.5; x += 0.35) D.rect(g, x, 0.2, 0.05, 3.7);
}, 3.8, 16.6, 26, 'jin mao'), (g, r) => { g.fillStyle = '#fff'; let y = 0, w = 1.6; for (const h of [4.0, 2.6, 2.0, 1.6, 1.3, 1.0, 0.8, 0.6]) { for (let yy = y + 0.25; yy < y + h - 0.25; yy += 0.4) for (let x = -w + 0.25; x < w - 0.25; x += 0.32) if (r() < 0.55) D.rect(g, x, yy, 0.14, 0.12); y += h; w *= 0.86; } g.fillStyle = '#fff'; D.ell(g, 0, 14.6, 0.15, 0.3); });
export function swfc() {
  const H = 16.6, w = (y) => 1.9 - 1.0 * (y / H);
  const [pts, paint] = lit(piece((g, ink) => {
    g.fillStyle = ink('#a8b4c4'); D.poly(g, [[-w(0), 0], [w(0), 0], [w(H), H], [-w(H), H]]);
    g.fillStyle = ink('#c4ccd8', 'print'); D.poly(g, [[-w(0), 0], [-w(0) + 0.5, 0], [-w(H) + 0.2, H], [-w(H), H]]);
    g.fillStyle = ink('#8a96a8', 'print'); for (let y = 0.9; y < H - 2; y += 1.2) D.rect(g, -w(y), y, 2 * w(y), 0.05);
  }, 4.0, 16.8, 26, 'world financial center'), (g, r) => { g.fillStyle = '#fff'; for (let y = 0.5; y < H - 2.6; y += 0.45) for (let x = -w(y) + 0.25; x < w(y) - 0.25; x += 0.3) if (r() < 0.5) D.rect(g, x, y, 0.13, 0.12); });
  const hole = [[-0.62, H - 2.3], [0.62, H - 2.3], [0.62, H - 0.7], [-0.62, H - 0.7]];   // the trapezoid opening at the top
  return { pts, paint, holes: [hole] };
}
export const glassTower = (rnd, { h = 11, w = 2.6, col = C.glass, top = 'flat' } = {}) => lit(piece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -w / 2, 0, w, h);
  if (top === 'slant') D.poly(g, [[-w / 2, h - 0.05], [w / 2, h - 0.05], [w / 2, h + 1.2], [-w / 2, h + 0.2]]);
  if (top === 'crown') { D.rect(g, -w / 2 + 0.3, h - 0.05, w - 0.6, 0.8); D.rect(g, -0.05, h + 0.7, 0.1, 1.0); }
  if (top === 'round') D.ell(g, 0, h, w / 2, 0.9);
  g.fillStyle = ink(P2.shade(col, 0.18), 'print'); D.rect(g, -w / 2, 0, 0.3, h); g.fillStyle = ink(P2.shade(col, -0.15), 'print'); for (let y = 1.0; y < h; y += 1.6) D.rect(g, -w / 2, y, w, 0.05);
}, w + 0.3, h + 1.8, 26, 'glass tower'), (g, r) => { g.fillStyle = '#fff'; winGrid(g, r, -w / 2 + 0.2, w / 2 - 0.1, 0.4, h - 0.3, { p: 0.55 }); if (top === 'crown') D.rect(g, -w / 2 + 0.4, h + 0.1, w - 0.8, 0.5); });

// ---- the Huangpu and its ferries ----------------------------------------------------------------------------------------
export const huangpu = (w, h = 1.3) => lit(piece((g, ink) => {
  g.fillStyle = ink(C.river); D.rect(g, -w / 2, 0, w, h);
  g.fillStyle = ink('#9a98a0'); D.rect(g, -w / 2, h - 0.2, w, 0.3);
  const r = P2.rng(w * 11);
  g.fillStyle = ink(C.riverL, 'print'); for (let i = 0; i < w * 1.5; i++) D.rect(g, -w / 2 + r() * w, 0.12 + r() * (h - 0.45), 0.4 + r() * 0.8, 0.05);
}, w + 0.2, h + 0.15, 24, 'huangpu'), (g, r) => { for (let i = 0; i < w * 1.4; i++) { g.fillStyle = r() < 0.5 ? '#fff' : '#ffd8f0'; D.rect(g, -w / 2 + r() * w, 0.1 + r() * (1.3 - 0.45), 0.06 + r() * 0.12, 0.25 + r() * 0.4); } });   // the skyline's reflections
export const ferry = (col = '#f2eef0') => lit(piece((g, ink) => {
  g.fillStyle = ink('#2e3448'); D.poly(g, [[-2.4, 0.45], [2.6, 0.45], [2.2, 0], [-2.1, 0]]);
  g.fillStyle = ink(col); D.rect(g, -1.9, 0.42, 3.8, 0.75, 0.08); D.rect(g, -1.2, 1.12, 2.2, 0.55, 0.08);
  g.fillStyle = ink(C.win, 'print'); for (let x = -1.7; x < 1.7; x += 0.42) D.rect(g, x, 0.6, 0.3, 0.35); for (let x = -1.0; x < 0.9; x += 0.42) D.rect(g, x, 1.25, 0.28, 0.28);
  g.fillStyle = ink(C.red); D.rect(g, 0.6, 1.62, 0.25, 0.45);
}, 5.4, 2.2, 46, 'ferry'), (g) => { g.fillStyle = '#fff'; for (let x = -1.7; x < 1.7; x += 0.42) D.rect(g, x, 0.6, 0.3, 0.35); for (let x = -1.0; x < 0.9; x += 0.42) D.rect(g, x, 1.25, 0.28, 0.28); });

// ---- the Bund: stone buildings with a clock tower, a green pyramid roof, a dome ---------------------------------------
export const bund = (rnd, { kind = 'plain', h = 7.0, w = 4.4 } = {}) => lit(piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.rect(g, -w / 2, 0, w, h);
  g.fillStyle = ink(C.stoneL); D.rect(g, -w / 2 - 0.1, h - 0.1, w + 0.2, 0.35);
  if (kind === 'clock') { g.fillStyle = ink(C.stone); D.rect(g, -0.9, h, 1.8, 3.0); D.rect(g, -0.6, h + 2.9, 1.2, 0.9); D.poly(g, [[-0.4, h + 3.7], [0.4, h + 3.7], [0, h + 4.8]]); g.fillStyle = ink('#f6f0e0', 'print'); D.ell(g, 0, h + 1.9, 0.55, 0.55); g.fillStyle = ink('#3a3634', 'print'); D.rect(g, -0.03, h + 1.9, 0.06, 0.45); D.rect(g, -0.03, h + 1.88, 0.35, 0.06); }
  if (kind === 'pyramid') { g.fillStyle = ink(C.stone); D.rect(g, -1.1, h, 2.2, 1.6); g.fillStyle = ink(C.copper); D.poly(g, [[-1.25, h + 1.55], [1.25, h + 1.55], [0, h + 3.6]]); }
  if (kind === 'dome') { g.fillStyle = ink(C.stone); D.rect(g, -1.3, h, 2.6, 0.9); g.fillStyle = ink('#8a9ea0'); D.ell(g, 0, h + 0.9, 1.25, 1.3); D.rect(g, -0.06, h + 2.1, 0.12, 0.5); }
  g.fillStyle = ink(C.stoneD, 'print'); D.rect(g, -w / 2, 1.9, w, 0.1); D.rect(g, -w / 2, h - 0.5, w, 0.08);
  for (let x = -w / 2 + 0.55; x < w / 2 - 0.3; x += 0.9) D.rect(g, x - 0.1, 2.0, 0.2, h - 2.6);                          // pilasters
  g.fillStyle = ink(C.win, 'print'); for (let y = 2.3; y < h - 0.8; y += 1.2) for (let x = -w / 2 + 1.0; x < w / 2 - 0.4; x += 0.9) D.rect(g, x - 0.18, y, 0.36, 0.7);
  g.fillStyle = ink('#4a4240', 'print'); D.rect(g, -0.55, 0, 1.1, 1.6); D.ell(g, 0, 1.6, 0.55, 0.3);
}, w + 0.4, h + (kind === 'clock' ? 5.0 : kind === 'plain' ? 0.4 : 3.8), 30, 'bund building'), (g, r) => {
  g.fillStyle = '#fff'; for (let y = 2.3; y < h - 0.8; y += 1.2) for (let x = -w / 2 + 1.0; x < w / 2 - 0.4; x += 0.9) if (r() < 0.6) D.rect(g, x - 0.18, y, 0.36, 0.7);
  if (kind === 'clock') D.ell(g, 0, h + 1.9, 0.55, 0.55);
  D.rect(g, -w / 2 + 0.05, h - 0.06, w - 0.1, 0.06);   // the floodlit cornice
});

// ---- the near bank: malls, a coffee shop, a dumpling house, shikumen lane houses ---------------------------------------
export const mall = (rnd, { w = 5.0, h = 7.2, sign = '百货', col = '#c8ccd8', neon = '#f070a8' } = {}) => lit(piece((g, ink) => {
  g.fillStyle = ink(col); D.rect(g, -w / 2, 0, w, h);
  g.fillStyle = ink(P2.shade(col, -0.25)); D.rect(g, -w / 2 + 0.4, h - 1.6, w - 0.8, 1.0, 0.1);
  g.fillStyle = ink(C.win, 'print'); D.rect(g, -w / 2 + 0.3, 0.2, w - 0.6, 2.2); winGrid(g, rnd, -w / 2 + 0.3, w / 2 - 0.2, 2.8, h - 1.8, { cw: 0.5, ch: 0.5, gx: 0.7, gy: 0.75, p: 1 });
  g.fillStyle = ink(neon, 'print'); D.rect(g, -w / 2, 2.45, w, 0.12);
}, w + 0.3, h + 0.1, 30, 'mall'), (g, r) => {
  g.fillStyle = '#fff'; D.rect(g, -w / 2 + 0.3, 0.2, w - 0.6, 2.2); winGrid(g, r, -w / 2 + 0.3, w / 2 - 0.2, 2.8, h - 1.8, { cw: 0.5, ch: 0.5, gx: 0.7, gy: 0.75, p: 0.6 });
  D.rect(g, -w / 2, 2.45, w, 0.12); D.rect(g, -w / 2 + 0.4, h - 1.6, w - 0.8, 1.0);
}, (P) => printText(P, sign, 0, h - 1.42, { size: 0.62, color: neon, weight: '700' }));
export const shikumen = (rnd, { w = 3.4, h = 5.8, roof = C.roofs[0], shop = null, awn = C.red } = {}) => lit(piece((g, ink) => {
  g.fillStyle = ink(C.brick); D.rect(g, -w / 2, 0, w, h - 1.0);
  g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.15, h - 1.05], [w / 2 + 0.15, h - 1.05], [w / 2 - 0.3, h], [-w / 2 + 0.3, h]]);
  g.fillStyle = ink(P2.shade(roof, -0.25), 'print'); for (let x = -w / 2; x < w / 2; x += 0.22) D.rect(g, x, h - 1.0, 0.04, 0.9);
  g.fillStyle = ink('#c8483a', 'print'); for (let y = 0.4; y < h - 1.1; y += 0.5) D.rect(g, -w / 2, y, w, 0.05);   // red-brick courses in the grey
  g.fillStyle = ink(C.stoneL); D.poly(g, [[-0.85, 2.6], [0.85, 2.6], [1.0, 3.0], [0.6, 3.5], [-0.6, 3.5], [-1.0, 3.0]]);   // the carved stone lintel
  g.fillStyle = ink(C.stoneL, 'print'); D.rect(g, -0.75, 0, 1.5, 2.65);
  g.fillStyle = ink('#2a2020', 'print'); D.rect(g, -0.55, 0, 1.1, 2.3);                                                        // the black lacquer doors
  g.fillStyle = ink(C.gold, 'print'); D.ell(g, -0.12, 1.2, 0.06, 0.06); D.ell(g, 0.12, 1.2, 0.06, 0.06);
  g.fillStyle = ink(C.win, 'print'); for (const x of [-w / 2 + 0.55, w / 2 - 0.55]) { D.rect(g, x - 0.3, 3.0, 0.6, 1.0); D.rect(g, x - 0.3, 1.0, 0.6, 1.0); }
  g.fillStyle = ink('#2a2828', 'print'); for (const x of [-w / 2 + 0.55, w / 2 - 0.55]) D.rect(g, x - 0.38, 2.9, 0.76, 0.06);
  if (shop) { g.fillStyle = ink(awn); D.poly(g, [[-w / 2, 2.4], [w / 2, 2.4], [w / 2 + 0.2, 1.95], [-w / 2 - 0.2, 1.95]]); }
}, w + 0.5, h + 0.05, 32, 'shikumen'), (g, r) => { g.fillStyle = '#fff'; for (const x of [-w / 2 + 0.55, w / 2 - 0.55]) { if (r() < 0.7) D.rect(g, x - 0.3, 3.0, 0.6, 1.0); if (r() < 0.7) D.rect(g, x - 0.3, 1.0, 0.6, 1.0); } },
  shop ? (P) => printText(P, shop, 0, 2.08, { size: 0.28, color: '#fff4d8', weight: '700' }) : null);
export const laneGate = () => lit(piece((g, ink) => {   // a lilong lane gate with its name over the arch
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.8, 0, 3.6, 4.6); D.poly(g, [[-2.0, 4.5], [2.0, 4.5], [1.4, 5.4], [-1.4, 5.4]]); D.ell(g, 0, 5.4, 0.5, 0.35);
  g.fillStyle = ink('#3a3238', 'print'); D.rect(g, -1.1, 0, 2.2, 3.0); D.ell(g, 0, 3.0, 1.1, 0.6);
  g.fillStyle = ink(C.stoneD, 'print'); D.rect(g, -1.5, 3.85, 3.0, 0.55);
  g.fillStyle = ink(C.red); D.ell(g, -0.6, 2.6, 0.24, 0.3); D.ell(g, 0.6, 2.6, 0.24, 0.3);
}, 4.2, 5.9, 40, 'lane gate'), (g) => { g.fillStyle = '#fff'; D.ell(g, -0.6, 2.6, 0.2, 0.26); D.ell(g, 0.6, 2.6, 0.2, 0.26); D.rect(g, -0.9, 0.1, 1.8, 0.6); },
  (P) => printText(P, '步高里', 0, 3.98, { size: 0.34, color: '#4a3a30', weight: '700' }));
export const lanternPost = () => lit(piece((g, ink) => {
  g.fillStyle = ink('#3a3034'); D.rect(g, -0.06, 0, 0.12, 3.4); D.rect(g, -1.0, 3.3, 2.0, 0.1);
  for (const x of [-0.8, 0.8]) { g.fillStyle = ink('#3a3034'); D.rect(g, x - 0.02, 2.85, 0.04, 0.5); g.fillStyle = ink(C.red); D.ell(g, x, 2.55, 0.34, 0.4); g.fillStyle = ink(C.gold); D.rect(g, x - 0.18, 2.12, 0.36, 0.08); D.rect(g, x - 0.04, 1.85, 0.08, 0.3); }
}, 2.3, 3.6, 60, 'lantern post'), (g) => { g.fillStyle = '#fff'; for (const x of [-0.8, 0.8]) D.ell(g, x, 2.55, 0.26, 0.32); });
export const steamerStall = () => lit(piece((g, ink) => {
  g.fillStyle = ink('#6a4a3a'); D.rect(g, -1.4, 0, 2.8, 1.2); D.rect(g, -1.5, 1.15, 3.0, 0.12);
  g.fillStyle = ink('#5a3e32'); D.rect(g, -1.42, 1.0, 2.84, 2.2);                                                        // the stall's back board
  g.fillStyle = ink('#c8a878'); for (let k = 0; k < 3; k++) D.rect(g, -0.7, 1.25 + k * 0.42, 1.4, 0.4, 0.12);              // bamboo steamers
  g.fillStyle = ink('#b89868'); D.ell(g, 0, 2.55, 0.72, 0.16);
  g.fillStyle = ink(C.red); D.poly(g, [[-1.6, 3.4], [1.6, 3.4], [1.4, 3.0], [-1.4, 3.0]]); D.rect(g, -1.42, 1.0, 0.16, 2.3); D.rect(g, 1.26, 1.0, 0.16, 2.3);
  g.fillStyle = ink('#a0784a', 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.7, 1.45 + k * 0.42, 1.4, 0.04);
}, 3.6, 3.5, 60, 'steamer stall'), (g) => { g.fillStyle = '#fff'; D.rect(g, -1.3, 0.1, 2.6, 0.5); }, (P) => printText(P, '小笼包', 0, 3.1, { size: 0.24, color: '#fff4d8', weight: '700' }));

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildShanghai(K) {
  const rnd = P2.rng(1843), { pop, card, cross } = K;
  const L = -1, R = 1;
  // the skyline: each tower keeps its own light level; on rise and on a click, they light up one after another
  const lights = [];
  const sky = (side, x, piece2, sd, o = {}) => { const p = pop(side, card(...piece2, { seed: sd, ppu: o.ppu ?? 26, glow: 0, holes: o.holes ?? null }), { x, z: o.z ?? -11.3, layer: o.layer ?? 8.0, size: 0.9 }); lights.push({ p, cur: 0, target: 0, at: 0 }); return p; };
  for (const [side, x, o, sd] of [[L, -30.4, { h: 9.4, w: 2.4, top: 'slant' }, 901], [L, -27.6, { h: 11.6, w: 2.6, top: 'crown', col: '#8e9cb8' }, 903], [L, -24.4, { h: 8.6, w: 2.8, col: '#96a0b8' }, 905],
    [L, -14.6, { h: 10.4, w: 2.6, top: 'round', col: '#94a2bc' }, 907], [L, -11.6, { h: 12.4, w: 2.4, top: 'crown' }, 909], [L, -8.4, { h: 9.0, w: 2.8, top: 'slant', col: '#9aa8c0' }, 911], [L, -5.2, { h: 11.0, w: 2.6, col: '#8e9cb8' }, 913], [L, -2.2, { h: 8.2, w: 2.6, top: 'round' }, 915],
    [R, 2.4, { h: 10.6, w: 2.6, top: 'crown', col: '#94a2bc' }, 917], [R, 5.4, { h: 8.4, w: 2.6, top: 'slant' }, 919], [R, 20.4, { h: 12.0, w: 2.6, top: 'crown', col: '#8e9cb8' }, 921], [R, 23.6, { h: 9.6, w: 2.8, col: '#96a0b8' }, 923],
    [R, 26.8, { h: 11.2, w: 2.6, top: 'round' }, 925], [R, 30.0, { h: 8.8, w: 2.8, top: 'slant', col: '#9aa8c0' }, 927]])
    sky(side, x, glassTower(P2.rng(sd), o), sd, { z: -11.5, layer: 7.95 });
  const pearl = sky(L, -19.4, pearlTower(), 931, { ppu: 30 });
  sky(R, 9.4, jinMao(), 933);
  const sw = swfc(); sky(R, 13.2, [sw.pts, sw.paint], 935, { holes: sw.holes });
  sky(R, 17.0, shanghaiTower(), 937);
  let wasUp = false;
  const show = (on) => { lights.forEach((l, i) => { const order = Math.abs(l.p.x + 19.4) / 52; l.at = (on ? 0.3 : 0) + order * 3.4 + (on ? 0 : 0); l.target = on ? 1 : 0.15; }); };
  const lightShow = () => { if (!K.isUp()) return; lights.forEach((l) => { l.cur = 0.1; }); show(true); K.bursts.spawn(pearl.world(0, 11.4, 0.4), { count: 24, colors: [C.pearl, '#fff0f8', C.gold], speed: [0.8, 1.7] }); };
  for (const l of lights) K.delight(l.p, lightShow, 'sparkle');
  K.onStep((t, dt) => {
    const up = K.isUp() && lights[0].p.h.p > 0.95;
    if (up && !wasUp) { lights.forEach((l) => { l.cur = 0; }); show(true); }
    if (!up) lights.forEach((l) => { l.cur = 0; l.target = 0; l.at = 0; });
    wasUp = up;
    for (const l of lights) {
      if (l.at > 0) { l.at -= dt; continue; }
      l.cur += (l.target - l.cur) * Math.min(1, dt * 3);
      const v = l.cur * 2.4 * (0.93 + 0.07 * Math.sin(t * 2 + l.p.x));
      l.p.node.traverse((o) => o.userData.setGlow && o.userData.setGlow(v));
    }
  });
  // the Huangpu, ferries drifting
  for (const s of [L, R]) pop(s, card(...huangpu(31.0, 1.3), { seed: 941 + s, glow: 1.2 }), { x: s * 16.2, z: -9.6, layer: 7.2 });
  for (const [side, x0, lo, hi, col, sd] of [[L, -12, -28.4, -3.6, '#f2eef0', 945], [R, 20, 3.6, 28.4, '#e8d8a8', 947]]) {
    const f = pop(side, card(...ferry(col), { seed: sd, ppu: 46, glow: 1.6 }), { x: x0, z: -9.9, layer: 7.1, size: 0.3 });
    K.glowing(f);
    let u = rnd() * 10, v = 1;
    K.delight(f, (p) => { v = 3; K.bursts.spawn(p.world(0, 2.0, 0.2), { count: 10, colors: ['#f2eef0', C.gold], speed: [0.4, 0.9] }); }, 'boat');
    K.onStep((t, dt) => { if (f.h.p < 0.95 || !K.isUp()) return; v += (1 - v) * dt * 0.5; u += dt * v; const k = (u % 40) / 40, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
      f.h.group.position.x = lo + (hi - lo) * e; f.node.scale.x = k < 0.5 ? 1 : -1; f.h.group.position.y = f.base + 0.45 + Math.sin(t * 1.2 + x0) * 0.04; });
  }
  // the near bank. Left page: the Bund's stone fronts. Right page: malls, shikumen lane houses (varied roofs), a lane gate
  for (const [x, o, sd] of [[-30.2, { kind: 'plain', h: 6.4, w: 3.4 }, 951], [-26.4, { kind: 'dome', h: 6.2, w: 4.0 }, 953], [-22.0, { kind: 'plain', h: 6.8, w: 4.2 }, 955],
    [-12.4, { kind: 'pyramid', h: 7.0, w: 4.2 }, 957], [-7.8, { kind: 'clock', h: 6.6, w: 4.4 }, 959], [-3.2, { kind: 'plain', h: 6.0, w: 3.6 }, 961]])
    K.glowing(pop(L, card(...bund(P2.rng(sd), o), { seed: sd, ppu: 30, glow: 1.4 }), { x, z: -6.8, layer: 5.8 }));
  const rr = P2.rng(1921), placed = [];
  const roofFor = (x) => { const near = new Set(placed.filter((q) => Math.abs(q.x - x) < 4.2).map((q) => q.col)); const ok = C.roofs.filter((c) => !near.has(c)), pool = ok.length ? ok : C.roofs, col = pool[Math.floor(rr() * pool.length)]; placed.push({ x, col }); return col; };
  const shops = [];
  for (const [kind, x, o, sd] of [['shik', 2.4, { w: 3.2 }, 963], ['mall', 6.8, { w: 5.0, sign: '百货', neon: '#f070a8' }, 965], ['shik', 11.4, { w: 3.4, shop: '咖啡 COFFEE', awn: '#3f5e4a' }, 967], ['shik', 14.8, { w: 3.2, h: 6.2 }, 969],
    ['gate', 18.6, {}, 971], ['shik', 22.4, { w: 3.4, shop: '小笼包', awn: C.red }, 973], ['mall', 26.8, { w: 4.8, sign: '商场', neon: '#60c8e8', col: '#c0c8d8' }, 975], ['shik', 30.6, { w: 2.6, h: 5.4 }, 977]]) {
    const pc = kind === 'mall' ? mall(P2.rng(sd), o) : kind === 'gate' ? laneGate() : shikumen(P2.rng(sd), { ...o, roof: roofFor(x) });
    const p = pop(R, card(...pc, { seed: sd, ppu: 32, glow: 1.4 }), { x, z: -6.6, layer: 5.8 }); K.glowing(p); shops.push(p);
    K.delight(p, (q) => { q.flare(1.6); K.bursts.spawn(q.world(0, 3.0, 0.4), { count: 10, colors: [C.gold, '#fff4d8', C.red], speed: [0.4, 0.9] }); }, 'lantern');
  }
  // lanterns swaying, lamps, the steamer stall puffing steam
  const lanterns = [];
  for (const [side, x, z] of [[L, -28.4, -3.6], [L, -17.4, -3.0], [L, -5.4, -3.6], [R, 4.6, -3.4], [R, 16.6, -3.2], [R, 28.8, -3.4]]) {
    const lp = pop(side, card(...lanternPost(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.9 }), { x, z, layer: 3.0, size: 0.25, sway: 0.6 }); K.glowing(lp); lanterns.push(lp);
  }
  for (const [side, x, z] of [[L, -23.4, -1.4], [L, -10.0, -1.4], [R, 9.4, -1.2], [R, 24.6, -1.2]]) K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 1.2 }), { x, z, layer: 2.6, size: 0.25 }));
  const st = pop(R, card(...steamerStall(), { seed: 981, ppu: 60, glow: 1.4 }), { x: 20.4, z: -2.6, layer: 3.4, size: 0.3 }); K.glowing(st);
  let steam = 0;
  K.delight(st, (p) => { K.bursts.spawn(p.world(0, 2.8, 0.2), { count: 22, colors: ['#f6f2f4', '#e8e4ea'], speed: [0.3, 0.8], upBoost: 1.2 }); }, 'yum');
  K.onStep((t, dt) => { if (!K.isUp() || st.h.p < 0.95) return; steam -= dt; if (steam <= 0) { steam = 0.9; K.bursts.spawn(st.world((rnd() - 0.5) * 0.6, 2.7, 0.2), { count: 3, colors: ['#f6f2f4', '#e8e4ea'], speed: [0.15, 0.35], upBoost: 1.0 }); } });
  // people, trees, the kerb
  for (const [side, x, z, i] of [[L, -30.6, -2.4, 3], [L, -25.0, -1.8, 6], [L, -20.6, -3.0, 1], [L, -14.6, -1.6, 4], [L, -8.6, -2.8, 2], [L, -2.8, -1.4, 7],
    [R, 2.2, -2.2, 5], [R, 7.4, -3.0, 0], [R, 12.6, -2.4, 8], [R, 14.8, -1.0, 3], [R, 23.6, -2.0, 1], [R, 27.4, -2.8, 6], [R, 31.0, -1.8, 4]])
    pop(side, card(...person(rnd, i), { seed: 160 + i + (side > 0 ? 20 : 0) + Math.round(z * 3), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  for (const [side, x, z, sd] of [[L, -31.0, -0.6, 991], [L, -19.8, -0.8, 993], [L, -12.6, -0.6, 995], [L, -1.6, -0.8, 997], [R, 1.6, -0.6, 999], [R, 11.0, -0.4, 1001], [R, 18.6, -0.8, 1003], [R, 30.8, -0.6, 1005]]) {
    const r = P2.rng(sd); pop(side, cross(...roundTree(r, { col: '#5f7a5a', h: 5.2, r: 1.5 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.3 });
  }
  const fleet = [{ col: '#e8e4ec', kind: 'sedan' }, { col: '#3a3e52', kind: 'sedan' }, { col: '#c8342c', kind: 'taxi', roof: '#f2d27a' }, { col: '#6ab0c8', kind: 'taxi', roof: '#f2eef0' }, { col: '#8a8e9a', kind: 'van' }, { col: '#2e3448', kind: 'kei' }];
  traffic(K, R, [{ z: 1.7, dir: -1, from: 29.6, to: 2.6 }, { z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { seed: 1011 });
  traffic(K, L, [{ z: 1.7, dir: -1, from: -2.6, to: -29.6 }, { z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet.slice(3).concat(fleet.slice(0, 3)), { seed: 1021 });
  for (const [s, x] of [[L, -29.8], [L, -18.0], [L, -6.0], [R, 3.6], [R, 18.0], [R, 30.0]]) pop(s, K.layered(bush(rnd, '#4f6a4e'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x] of [[L, -24.0], [L, -12.6], [L, -2.4], [R, 8.6], [R, 23.0], [R, 27.0]]) pop(s, card(...pot(rnd, '#e05a8a'), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -15.0], [R, 6.2], [R, 15.6], [R, 21.0]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  K.life.motes({ count: 30, colors: ['#fff4d8', '#ffe0f0'], cut: 'disc', size: [0.03, 0.05], height: [0.6, 2.8], glow: 1.5 });   // a few glints in the evening air
}
