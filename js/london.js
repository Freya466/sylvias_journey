// London: a soft, light, rainy dusk. On the left page the London Eye turns slowly over the roofs and the Palace of
// Westminster runs to the Elizabeth Tower (Big Ben): click it and its hands spin round to the hour while it chimes.
// On the right page Tower Bridge spans the Thames: click it and the bascules lift for a red-sailed barge, then close.
// Brick terraces with white sashes, black doors and richer red-brown, dark jade and blue-grey roofs (picked at random,
// never two alike side by side), a pub with hanging baskets, red phone boxes, a red double-decker, black cabs, lamps.
// Gentle paper rain falls; click a cloud and it stops, umbrellas fold and the hero closes hers; click again for rain.
import * as THREE from 'three';
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { roundTree, traffic } from './common.js';
import { lamp } from './budapest.js';
import { pigeon } from './milan.js';

const D = P2.draw2;
export const C = {
  stone: '#dcc8a2', stoneD: '#bca47c', stoneL: '#ecdcbc', gold: '#c9a44a', brick: ['#b8664e', '#c9a274', '#a8604e', '#e9e1d4'], stucco: '#efe8dc',
  roofs: ['#8a4a3a', '#3d6b5c', '#5b6878'],   // richer red-brown, dark jade, blue-grey
  win: '#4e5864', trim: '#f4f0e8', door: '#1f2224', red: '#b8302a', redD: '#8e2420', steel: '#6f8aa8', thames: '#8a9ea4', thamesD: '#6c8288', thamesL: '#b4c4c6',
  eye: '#f2f0ec', eyeD: '#c8ccd0', ink: '#2e2420',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const gothic = (g, x, y, w, h) => D.poly(g, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h - w * 0.7], [x, y + h], [x - w / 2, y + h - w * 0.7]]);
const spireAt = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h * 0.4); D.poly(g, [[x - w / 2, y + h * 0.4], [x + w / 2, y + h * 0.4], [x, y + h]]); };

// ---- the ground: wet road with puddles; the river's edge printed under the Thames on the right page ----------------
export function groundLondon(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 125 : 127);
  g.fillStyle = P2.rgba('#aeaaa8', 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#9a9696' : '#c4c2c0', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#f0ece4', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  g.fillStyle = P2.rgba('#f2ece0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.5), 1.2 * ppu, 0.1 * ppu);
  g.fillStyle = P2.rgba('#e8d070', 0.8); g.fillRect(X(x0), Z(4.3), (x1 - x0) * ppu, 0.06 * ppu); g.fillRect(X(x0), Z(4.42), (x1 - x0) * ppu, 0.06 * ppu);   // double yellow lines
  const zx = side < 0 ? -11.0 : 9.0; g.fillStyle = P2.rgba('#f4efe4', 0.95); for (let x = zx; x < zx + 3.0; x += 0.55) g.fillRect(X(x), Z(0.7), 0.3 * ppu, 3.7 * ppu);
  for (let k = 0; k < 16; k++) {   // puddles, catching the pale sky
    const x = x0 + 1 + r() * (x1 - x0 - 2), z = r() < 0.5 ? 0.6 + r() * 3.8 : -6.0 + r() * 5.4, w = 0.6 + r() * 1.1;
    g.fillStyle = P2.rgba('#c8d4dc', 0.55); g.beginPath(); g.ellipse(X(x), Z(z), w * ppu, w * 0.32 * ppu, 0, 0, 7); g.fill();
    g.fillStyle = P2.rgba('#eef4f6', 0.5); g.beginPath(); g.ellipse(X(x - w * 0.25), Z(z - 0.05), w * 0.35 * ppu, w * 0.08 * ppu, 0, 0, 7); g.fill();
  }
  if (side > 0) { g.fillStyle = P2.rgba(C.thamesD, 0.6); g.fillRect(X(x0), Z(-9.9), (x1 - x0) * ppu, 1.6 * ppu); }
}

// ---- Westminster: the Palace front and the Elizabeth Tower, its clock hands on their own cards ----------------------
export const BB = { clockY: 10.9, clockR: 0.95 };
export const bigBen = () => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.rect(g, -1.15, 0, 2.3, 9.7);
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.4, 9.6, 2.8, 2.6);                                                           // the clock stage
  g.fillStyle = ink(C.stone); D.rect(g, -1.2, 12.1, 2.4, 1.3);                                                             // the belfry
  g.fillStyle = ink('#4e5a5e'); D.poly(g, [[-1.3, 13.35], [1.3, 13.35], [0.5, 15.6], [0.12, 16.4], [-0.12, 16.4], [-0.5, 15.6]]);   // the spire
  g.fillStyle = ink(C.gold); D.rect(g, -0.05, 16.3, 0.1, 0.6); D.ell(g, 0, 16.95, 0.1, 0.1);
  g.fillStyle = ink(C.stoneL); for (const x of [-1.3, 1.3]) spireAt(g, x, 12.1, 0.3, 1.9);
  g.fillStyle = ink(C.stoneD, 'print'); for (const x of [-0.75, -0.25, 0.25, 0.75]) D.rect(g, x - 0.06, 0.4, 0.12, 9.0); for (let y = 1.6; y < 9.6; y += 1.6) D.rect(g, -1.15, y, 2.3, 0.08);
  g.fillStyle = ink(C.win, 'print'); for (let y = 2.0; y < 9.4; y += 1.6) for (const x of [-0.5, 0, 0.5]) gothic(g, x, y, 0.22, 0.9);
  g.fillStyle = ink(C.gold, 'print'); D.ell(g, 0, BB.clockY, BB.clockR + 0.15, BB.clockR + 0.15);                         // the gilt surround
  g.fillStyle = ink('#f6f1e2', 'print'); D.ell(g, 0, BB.clockY, BB.clockR, BB.clockR);
  g.fillStyle = ink('#3a3634', 'print'); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; D.rect(g, Math.cos(a) * 0.78 - 0.04, BB.clockY + Math.sin(a) * 0.78 - 0.04, 0.08, 0.08); }
  g.fillStyle = ink(C.win, 'print'); for (const x of [-0.6, 0, 0.6]) gothic(g, x, 12.3, 0.32, 0.9);
  g.fillStyle = ink(C.gold, 'print'); for (const x of [-0.9, 0.9]) D.rect(g, x - 0.04, 13.6, 0.08, 0.5);
}, 3.0, 17.2, 30, 'elizabeth tower');
export const hand = (len, w) => piece((g, ink) => {
  g.fillStyle = ink('#2a2624'); D.poly(g, [[-w / 2, 0.12], [w / 2, 0.12], [w * 0.2, 0.12 + len], [-w * 0.2, 0.12 + len]]); D.ell(g, 0, 0.12, 0.1, 0.1);
}, 0.4, len + 0.3, 140, 'clock hand');
export const parliament = () => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.rect(g, -6.4, 0, 12.8, 5.2);
  g.fillStyle = ink(C.stone); D.rect(g, -6.6, 0, 2.6, 10.4); merlonsTop(g, -6.6, -4.0, 10.4);                            // the Victoria Tower
  for (const x of [-6.5, -4.1]) { g.fillStyle = ink(C.stoneL); spireAt(g, x, 10.3, 0.28, 1.5); }
  g.fillStyle = ink(C.red); D.rect(g, -5.35, 11.8, 0.06, 1.1); D.rect(g, -5.29, 12.4, 0.7, 0.42);                        // the flag
  g.fillStyle = ink(C.stone); D.rect(g, 0.6, 5.1, 1.6, 2.0); D.poly(g, [[0.5, 7.0], [2.3, 7.0], [1.4, 9.2]]);           // the central spire
  for (let x = -3.6; x < 6.4; x += 0.95) { g.fillStyle = ink(C.stoneL); spireAt(g, x, 5.1, 0.2, 1.0); }                  // pinnacles along the roof
  g.fillStyle = ink('#5e6a70'); D.poly(g, [[-3.9, 5.15], [6.4, 5.15], [6.0, 5.7], [-3.5, 5.7]]);                          // the lead roof
  g.fillStyle = ink(C.stoneD, 'print'); for (let x = -3.6; x < 6.4; x += 0.95) D.rect(g, x - 0.05, 0.3, 0.1, 4.7); D.rect(g, -6.4, 2.6, 12.8, 0.08); for (let y = 1.8; y < 10.2; y += 1.6) D.rect(g, -6.6, y, 2.6, 0.08);
  g.fillStyle = ink(C.win, 'print'); for (let x = -3.15; x < 6.2; x += 0.95) { gothic(g, x, 0.8, 0.32, 1.3); gothic(g, x, 3.1, 0.32, 1.4); }
  for (let y = 2.2; y < 10; y += 1.6) for (const x of [-5.9, -5.3, -4.7]) gothic(g, x, y, 0.24, 0.9);
  g.fillStyle = ink('#4a4240', 'print'); gothic(g, -5.3, 0, 1.2, 1.8);
}, 13.6, 13.0, 24, 'palace of westminster');
function line4(g, x1, y1, x2, y2, t) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * t / 2, ny = dx / l * t / 2; D.poly(g, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]); D.ell(g, x2, y2, t / 2, t / 2); }
function merlonsTop(g, x0, x1, y) { for (let x = x0; x < x1 - 0.2; x += 0.5) D.rect(g, x, y - 0.02, 0.28, 0.32); }

// ---- the London Eye: a white rim on spokes, an A-frame leg, capsules that stay level -----------------------------------
export const EYE = { R: 5.8, hub: 7.4 };
export function eyeWheel() {
  const R = EYE.R, spokes = 32;
  const draw = (g, ink) => {
    g.fillStyle = ink(C.eye); D.ell(g, 0, R, R, R);
    g.fillStyle = ink(C.eyeD, 'print'); D.ell(g, 0, R, 0.55, 0.55);
    g.fillStyle = ink('#9aa4ac', 'print'); for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; D.rect(g, Math.cos(a) * (R - 0.2) - 0.03, R + Math.sin(a) * (R - 0.2) - 0.03, 0.06, 0.06); }
  };
  const [pts, paint] = piece(draw, 2 * R + 0.4, 2 * R + 0.2, 24, 'london eye rim');
  const holes = [], seg = (r0, r1, a0, a1) => { const p = []; for (let i = 0; i <= 4; i++) { const a = a0 + (a1 - a0) * i / 4; p.push([Math.cos(a) * r1, R + Math.sin(a) * r1]); } for (let i = 4; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 4; p.push([Math.cos(a) * r0, R + Math.sin(a) * r0]); } return p; };
  for (let k = 0; k < spokes; k++) { const a0 = k / spokes * Math.PI * 2, a1 = (k + 1) / spokes * Math.PI * 2, gap = 0.045 / (R - 0.5); holes.push(seg(0.8, R - 0.42, a0 + gap * 1.6 + 0.02, a1 - gap * 1.6 - 0.02)); }
  return { pts, paint, holes };
}
export const eyeLeg = () => piece((g, ink) => {   // the A-frame leg leaning in from the right, and the boarding pier
  g.fillStyle = ink(C.eye); D.poly(g, [[3.2, 0], [3.7, 0], [0.35, EYE.hub + 0.2], [0.05, EYE.hub + 0.2]]); D.poly(g, [[5.0, 0], [5.5, 0], [0.45, EYE.hub - 0.1], [0.2, EYE.hub + 0.1]]);
  g.fillStyle = ink(C.eyeD); D.rect(g, -0.3, EYE.hub - 0.3, 0.6, 0.6);
  g.fillStyle = ink('#c8ccd0'); D.rect(g, -3.0, 0, 6.0, 0.7, 0.05);
  g.fillStyle = ink(C.eyeD, 'print'); D.rect(g, 3.4, 0.6, 0.1, 2.0);
}, 11.4, EYE.hub + 0.6, 30, 'london eye leg');
export const capsule = () => piece((g, ink) => {
  g.fillStyle = ink('#dfe8ee'); D.ell(g, 0, 0.32, 0.55, 0.3);
  g.fillStyle = ink('#9fb4c4', 'print'); D.ell(g, 0, 0.32, 0.42, 0.18);
  g.fillStyle = ink('#b8c2ca'); D.rect(g, -0.04, 0.55, 0.08, 0.25);
}, 1.3, 0.85, 90, 'capsule');

// ---- Tower Bridge: two towers, the high walkways, the side spans; the bascules lift on their own pivots --------------
export const TB = { x: 13.0, half: 3.6, deck: 2.1, leaf: 2.2 };
export const bridgeTower = () => piece((g, ink) => {
  g.fillStyle = ink('#d8ccb6'); D.rect(g, -1.4, 0, 2.8, 9.8);
  g.fillStyle = ink('#d8ccb6'); for (const x of [-1.25, 1.25]) { D.rect(g, x - 0.35, 9.0, 0.7, 1.8); D.poly(g, [[x - 0.4, 10.75], [x + 0.4, 10.75], [x, 12.2]]); }   // corner turrets
  g.fillStyle = ink('#5e6a74'); D.poly(g, [[-0.9, 9.7], [0.9, 9.7], [0.3, 11.6], [-0.3, 11.6]]); D.rect(g, -0.04, 11.5, 0.08, 0.6);
  g.fillStyle = ink(C.gold); D.ell(g, 0, 12.15, 0.08, 0.08);
  g.fillStyle = ink('#b8a88e', 'print'); D.rect(g, -1.4, 0, 2.8, 1.6); D.rect(g, -1.4, 4.6, 2.8, 0.1);
  g.fillStyle = ink(C.win, 'print'); gothic(g, 0, 2.6, 1.2, 2.4); for (const y of [5.4, 7.2]) for (const x of [-0.45, 0.45]) gothic(g, x, y, 0.4, 1.2);
  g.fillStyle = ink('#f2ece0', 'print'); D.rect(g, -0.6, 2.6, 1.2, 0.06);
}, 3.2, 12.4, 34, 'tower bridge tower');
export const walkways = () => piece((g, ink) => {
  const w = TB.half * 2 - 2.8;
  g.fillStyle = ink(C.steel); D.rect(g, -w / 2 - 0.1, 0, w + 0.2, 1.1);
  g.fillStyle = ink('#eef0f2', 'print'); for (let x = -w / 2; x < w / 2; x += 0.36) { D.poly(g, [[x, 0.1], [x + 0.05, 0.1], [x + 0.36, 1.0], [x + 0.31, 1.0]]); }
  g.fillStyle = ink('#eef0f2', 'print'); D.rect(g, -w / 2, 0.5, w, 0.06);
}, TB.half * 2 - 2.4, 1.2, 40, 'walkways');
export const sideSpan = (dir = 1) => piece((g, ink) => {   // from the tower top down to the bank, a blue suspension chain over a deck
  const L = 5.2, sx = (x) => dir * x;
  g.fillStyle = ink(C.steel); D.poly(g, [[sx(-L / 2), TB.deck], [sx(L / 2), TB.deck], [sx(L / 2), TB.deck + 0.4], [sx(-L / 2), TB.deck + 0.4]]);
  g.fillStyle = ink(C.steel); const cy = (t) => TB.deck + 0.3 + 4.6 * (1 - t) ** 1.8;
  for (let i = 0; i < 24; i++) { const t0 = i / 24, t1 = (i + 1) / 24, xa = -L / 2 + t0 * L, xb = -L / 2 + t1 * L; line4(g, sx(xa), cy(t0), sx(xb), cy(t1), 0.26); }
  g.fillStyle = ink(C.steel, 'print'); for (let i = 0; i < 24; i += 3) { const t = i / 24, x = -L / 2 + t * L; D.rect(g, sx(x) - 0.03, TB.deck + 0.3, 0.06, cy(t) - TB.deck - 0.3); }   // hangers printed, so the sky shows through
  g.fillStyle = ink('#d8ccb6'); D.rect(g, -0.3, 0, 0.6, TB.deck + 0.05);                                                    // a pier
  g.fillStyle = ink('#eef0f2', 'print'); D.rect(g, -L / 2, TB.deck + 0.12, L, 0.05);
}, 5.6, TB.deck + 5.4, 36, 'side span');
export const leaf = () => piece((g, ink) => {
  g.fillStyle = ink(C.steel); D.rect(g, -TB.leaf / 2, 0, TB.leaf, 0.42);
  g.fillStyle = ink('#eef0f2', 'print'); D.rect(g, -TB.leaf / 2, 0.3, TB.leaf, 0.05); for (let x = -TB.leaf / 2 + 0.1; x < TB.leaf / 2; x += 0.25) D.rect(g, x, 0.05, 0.04, 0.25);
}, TB.leaf + 0.1, 0.5, 70, 'bascule');
export const thames = (w, h = 1.4) => piece((g, ink) => {
  g.fillStyle = ink(C.thames); D.rect(g, -w / 2, 0, w, h);
  g.fillStyle = ink('#c8bca8'); D.rect(g, -w / 2, h - 0.22, w, 0.34);
  const r = P2.rng(w * 3);
  g.fillStyle = ink('#e8eef0', 'print'); for (let i = 0; i < w * 2; i++) D.rect(g, -w / 2 + r() * w, 0.12 + r() * (h - 0.5), 0.4 + r() * 0.8, 0.05);
  g.fillStyle = ink(C.thamesD, 'print'); for (let i = 0; i < w; i++) D.rect(g, -w / 2 + r() * w, 0.1 + r() * (h - 0.5), 0.5 + r() * 0.6, 0.05);
}, w + 0.2, h + 0.15, 24, 'thames');
export const barge = () => piece((g, ink) => {   // a Thames sailing barge, red-brown sails
  g.fillStyle = ink('#2e2a28'); D.poly(g, [[-2.2, 0.55], [2.4, 0.55], [2.0, 0], [-1.9, 0]]);
  g.fillStyle = ink('#e8dcc4', 'print'); D.rect(g, -2.1, 0.4, 4.4, 0.08);
  g.fillStyle = ink('#5a3e2a'); D.rect(g, -0.05, 0.5, 0.1, 5.2); D.rect(g, -1.6, 0.5, 0.06, 2.6);
  g.fillStyle = ink('#a24a32'); D.poly(g, [[0.0, 0.9], [0.0, 5.4], [1.9, 4.6], [2.0, 0.9]]); D.poly(g, [[0.0, 1.2], [0.0, 4.4], [-1.5, 1.2]]);
  g.fillStyle = ink('#8a3a28', 'print'); D.rect(g, 0.1, 3.0, 1.9, 0.05); D.rect(g, -1.2, 2.2, 1.0, 0.05);
}, 4.8, 5.8, 46, 'thames barge');

// ---- terraces: brick or stucco, white sashes, black doors, roofs from the richer palette ---------------------------
export const terrace = (rnd, { brick = C.brick[0], roof = C.roofs[0], h = 6.6, w = 3.6, floors = 3, stucco = false, pub = null, shop = null } = {}) => {
  const [pts, paint] = piece((g, ink) => {
    const top = h - 1.3;
    g.fillStyle = ink(brick); D.rect(g, -w / 2, 0, w, top);
    g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.1, top - 0.05], [w / 2 + 0.1, top - 0.05], [w / 2 - 0.55, h], [-w / 2 + 0.55, h]]);
    g.fillStyle = ink(P2.shade(roof, -0.22), 'print'); for (let y = top + 0.2; y < h - 0.05; y += 0.22) D.rect(g, -w / 2 + 0.2, y, w - 0.4, 0.03);
    g.fillStyle = ink(brick); for (const x of [-w / 2 + 0.2, w / 2 - 0.75]) D.rect(g, x, h - 0.4, 0.55, 0.85);                  // chimney stacks
    g.fillStyle = ink('#b8643e'); for (const x of [-w / 2 + 0.26, w / 2 - 0.69]) for (let k = 0; k < 3; k++) D.rect(g, x + k * 0.17, h + 0.42, 0.1, 0.22);
    g.fillStyle = ink(roof); D.rect(g, -0.38, top + 0.2, 0.76, 0.75); g.fillStyle = ink(C.win, 'print'); D.rect(g, -0.22, top + 0.32, 0.44, 0.5);   // a dormer
    g.fillStyle = ink(P2.shade(roof, -0.22), 'print'); D.rect(g, -0.42, top + 0.92, 0.84, 0.08);
    if (!stucco && brick !== C.stucco) { g.fillStyle = ink(P2.shade(brick, -0.12), 'print'); for (let y = 0.3; y < top; y += 0.22) D.rect(g, -w / 2, y, w, 0.025); }
    if (stucco || pub || shop) { g.fillStyle = ink(pub ? '#2f4a3a' : shop ? '#3a3e48' : C.stucco, 'print'); D.rect(g, -w / 2, 0, w, 2.1); }
    g.fillStyle = ink('#f4f0e8', 'print'); D.rect(g, -w / 2, 2.05, w, 0.12); D.rect(g, -w / 2, top - 0.18, w, 0.14);
    const nx = w > 3.2 ? 2 : 1, fh = (top - 2.3) / (floors - 1);
    for (let f = 1; f < floors; f++) for (let i = 0; i < nx; i++) {
      const x = nx === 1 ? 0.5 : -w / 2 + (i + 0.5) * w / nx + (i === 0 ? 0.35 : 0), y = 2.35 + (f - 1) * fh + 0.12, wh = fh * 0.7;
      g.fillStyle = ink(C.trim, 'print'); D.rect(g, x - 0.38, y - 0.06, 0.76, wh + 0.12);
      g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.3, y, 0.6, wh);
      g.fillStyle = ink(C.trim, 'print'); D.rect(g, x - 0.3, y + wh / 2 - 0.03, 0.6, 0.06); D.rect(g, x - 0.02, y, 0.04, wh); D.rect(g, x - 0.44, y - 0.1, 0.88, 0.08);
      if (f === 1 && rnd() < 0.45) { g.fillStyle = ink('#1f2224', 'print'); D.rect(g, x - 0.45, y - 0.08, 0.9, 0.05); for (let k = 0; k < 6; k++) D.rect(g, x - 0.43 + k * 0.17, y - 0.08, 0.025, 0.28); }   // a little balcony rail
      if (rnd() < 0.25) { g.fillStyle = ink(rnd() < 0.5 ? '#d9607a' : '#e8a040', 'print'); for (let k = 0; k < 4; k++) D.ell(g, x - 0.28 + k * 0.19, y - 0.02, 0.09, 0.07); }   // a window box
    }
    if (pub || shop) {
      g.fillStyle = ink('#f3e0b0', 'print'); for (let x = -w / 2 + 0.3; x < w / 2 - 0.7; x += 1.0) D.rect(g, x, 0.35, 0.75, 1.1);
      g.fillStyle = ink(C.door, 'print'); D.rect(g, w / 2 - 0.75, 0, 0.55, 1.5);
      g.fillStyle = ink(pub ? '#2f4a3a' : '#3a3e48', 'print'); D.rect(g, -w / 2 + 0.15, 1.55, w - 0.3, 0.42);
      if (pub) { for (const x of [-w / 2 + 0.25, w / 2 - 0.25]) { g.fillStyle = ink('#3a3634', 'print'); D.rect(g, x - 0.02, 1.95, 0.04, 0.3); g.fillStyle = ink('#5e8a4a'); D.ell(g, x, 1.85, 0.32, 0.22); g.fillStyle = ink('#d9607a', 'print'); for (let k = 0; k < 5; k++) D.ell(g, x - 0.22 + k * 0.11, 1.8 + (k % 2) * 0.1, 0.06, 0.06); } }   // hanging baskets
    } else {
      const dx = w > 3.2 ? -w / 2 + 0.85 : -0.6;
      g.fillStyle = ink(C.trim, 'print'); D.rect(g, dx - 0.42, 0.2, 0.84, 1.75); D.ell(g, dx, 1.95, 0.42, 0.3);
      g.fillStyle = ink(C.door, 'print'); D.rect(g, dx - 0.3, 0.2, 0.6, 1.5); g.fillStyle = ink('#c9a44a', 'print'); D.ell(g, dx + 0.18, 0.9, 0.04, 0.04);
      g.fillStyle = ink(C.win, 'print'); D.ell(g, dx, 1.83, 0.28, 0.14);
      g.fillStyle = ink('#d8d2c6', 'print'); D.rect(g, dx - 0.5, 0, 1.0, 0.2);
      const bx = w > 3.2 ? w / 4 + 0.15 : 0.55;
      g.fillStyle = ink(C.trim, 'print'); D.rect(g, bx - 0.55, 0.45, 1.1, 1.3); g.fillStyle = ink(C.win, 'print'); D.rect(g, bx - 0.46, 0.52, 0.92, 1.15); g.fillStyle = ink(C.trim, 'print'); D.rect(g, bx - 0.03, 0.52, 0.06, 1.15); D.rect(g, bx - 0.46, 1.08, 0.92, 0.05);
      g.fillStyle = ink('#1f2224', 'print'); D.rect(g, -w / 2, 0.55, w, 0.04); for (let x = -w / 2 + 0.05; x < w / 2; x += 0.16) if (Math.abs(x - dx) > 0.5) D.rect(g, x, 0, 0.025, 0.58);   // front railings
    }
  }, w + 0.3, h + 0.7, 30, 'terrace');
  const label = pub || shop;
  return label ? withText([pts, paint], (P) => printText(P, label, 0, 1.76, { size: 0.24, color: '#e8c96a', weight: '600' })) : [pts, paint];
};

// ---- street pieces: phone box, double-decker, umbrellas, clouds ----------------------------------------------------
export const phoneBox = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.red); D.rect(g, -0.62, 0, 1.24, 2.9); D.ell(g, 0, 2.9, 0.62, 0.22); D.rect(g, -0.7, 0, 1.4, 0.15);
  g.fillStyle = ink(C.redD, 'print'); D.rect(g, -0.62, 2.45, 1.24, 0.06);
  g.fillStyle = ink('#f2ece0', 'print'); D.rect(g, -0.5, 2.52, 1.0, 0.24);
  g.fillStyle = ink('#c8d4dc', 'print'); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) D.rect(g, -0.42 + c * 0.29, 0.5 + r * 0.3, 0.24, 0.25);
  g.fillStyle = ink('#c9a44a', 'print'); D.ell(g, 0, 3.0, 0.1, 0.07);
}, 1.6, 3.25, 80, 'phone box'), (P) => printText(P, 'TELEPHONE', 0, 2.64, { size: 0.12, color: '#2e2420', weight: '600' }));
export const bus = () => piece((g, ink) => {
  g.fillStyle = ink(C.red); D.rect(g, -3.3, 0.4, 6.6, 3.9, 0.3);
  g.fillStyle = ink(C.redD, 'print'); D.rect(g, -3.3, 2.2, 6.6, 0.12); D.rect(g, -3.3, 0.4, 6.6, 0.35);
  g.fillStyle = ink('#c6d2da', 'print'); for (let x = -3.0; x < 2.6; x += 0.95) { D.rect(g, x, 2.5, 0.8, 1.2); D.rect(g, x, 0.95, 0.8, 1.05); }
  g.fillStyle = ink('#2a2624', 'print'); D.rect(g, 2.6, 2.5, 0.55, 1.2); D.rect(g, 2.6, 0.8, 0.55, 1.2);
  g.fillStyle = ink('#f2d27a', 'print'); D.rect(g, -3.0, 3.85, 2.2, 0.3);
  g.fillStyle = ink('#2e2a2a'); for (const x of [-2.0, 2.0]) D.ell(g, x, 0.38, 0.4, 0.38);
  g.fillStyle = ink('#9a9696', 'print'); for (const x of [-2.0, 2.0]) D.ell(g, x, 0.38, 0.15, 0.15);
}, 7.0, 4.4, 40, 'double-decker');
export const umbrellaOpen = (col = '#2a2a2e', h = 2.9) => piece((g, ink) => {
  g.fillStyle = ink('#3a3634'); D.rect(g, -0.03, 1.5, 0.06, h - 1.2);
  g.fillStyle = ink(col); g.beginPath(); g.moveTo(-1.0, h - 0.05); g.quadraticCurveTo(0, h + 0.75, 1.0, h - 0.05);
  for (let k = 4; k >= 0; k--) g.quadraticCurveTo(-1.0 + (k + 0.5) * 0.4, h + 0.1, -1.0 + k * 0.4, h - 0.05); g.closePath(); g.fill();
  g.fillStyle = ink(P2.shade(col, 0.2), 'print'); for (const x of [-0.5, 0, 0.5]) D.rect(g, x - 0.01, h, 0.02, 0.5 - Math.abs(x) * 0.5);
}, 2.3, h + 0.85, 80, 'umbrella');
export const cloud = (rnd) => piece((g, ink) => {
  g.fillStyle = ink('#e8eaee'); for (let i = 0; i < 6; i++) D.ell(g, -2.4 + i * 0.95, 0.9 + rnd() * 0.5, 0.9 + rnd() * 0.4, 0.75 + rnd() * 0.3); D.rect(g, -2.6, 0.2, 5.2, 0.8, 0.4);
  g.fillStyle = ink('#d2d6dc', 'print'); D.rect(g, -2.6, 0.2, 5.2, 0.3);
}, 7.2, 2.9, 30, 'cloud');
/** The hero's London props: the open red umbrella over her head, and the same umbrella furled when the rain stops. */
export const redUmbrella = () => piece((g, ink) => {
  g.fillStyle = ink('#3a2a22'); g.beginPath(); g.arc(-0.12, 0.2, 0.14, Math.PI, 2 * Math.PI, true); g.lineTo(0.04, 0.2); g.arc(-0.12, 0.2, 0.08, 0, Math.PI, false); g.closePath(); g.fill();
  D.rect(g, 0.0, 0.18, 0.06, 4.5);
  g.fillStyle = ink('#c8302c'); g.beginPath(); g.moveTo(-2.3, 4.5); g.quadraticCurveTo(0.03, 6.2, 2.36, 4.5);
  for (let k = 5; k >= 0; k--) g.quadraticCurveTo(-2.3 + (k + 0.5) * 0.777, 4.75, -2.3 + k * 0.777, 4.5); g.closePath(); g.fill();
  g.fillStyle = ink('#e05a50', 'print'); for (const x of [-1.15, 0.03, 1.2]) D.rect(g, x - 0.02, 4.6, 0.04, 0.9 - Math.abs(x) * 0.3);
  g.fillStyle = ink('#3a2a22'); D.rect(g, 0.0, 5.3, 0.06, 0.4);
}, 5.0, 5.8, 110, 'red umbrella');
export const redUmbrellaClosed = () => piece((g, ink) => {
  g.fillStyle = ink('#3a2a22'); D.rect(g, -0.02, 0, 0.04, 0.2); g.beginPath(); g.arc(0.12, 1.9, 0.14, Math.PI, 0, true); g.lineTo(0.2, 1.9); g.arc(0.12, 1.9, 0.08, 0, Math.PI, false); g.closePath(); g.fill();
  D.rect(g, -0.02, 1.6, 0.04, 0.32);
  g.fillStyle = ink('#c8302c'); D.poly(g, [[-0.02, 0.18], [0.02, 0.18], [0.12, 1.2], [0.06, 1.62], [-0.06, 1.62], [-0.12, 1.2]]);
  g.fillStyle = ink('#8e2420', 'print'); D.rect(g, -0.1, 1.15, 0.2, 0.06);
}, 0.7, 2.15, 160, 'red umbrella furled');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildLondon(K) {
  const rnd = P2.rng(1066), { pop, card, cross } = K;
  const L = -1, R = 1;
  // roofs: richer red-brown, dark jade, blue-grey, at random, never the same as a house beside, behind or in front
  const rr = P2.rng(1215), placed = [];
  const roofFor = (side, x) => {
    const near = new Set(placed.filter((q) => q.side === side && Math.abs(q.x - x) < 4.6).map((q) => q.col));
    const ok = C.roofs.filter((c) => !near.has(c)), pool = ok.length ? ok : C.roofs, col = pool[Math.floor(rr() * pool.length)];
    placed.push({ side, x, col }); return col;
  };
  const TH = (side, x, z, o, sd, layer) => pop(side, card(...terrace(P2.rng(sd), { brick: C.brick[Math.floor(P2.rng(sd + 7)() * C.brick.length)], ...o, roof: roofFor(side, x) }), { seed: sd, ppu: 32 }), { x, z, layer, size: 0.9 });

  // clouds over both pages: click one and the rain stops (or starts again)
  const rain = K.life.fallers({ count: 160, cut: 'streak', streak: true, colors: ['#c4ced6', '#dde4ea', '#b4c0ca'], size: [0.22, 0.34], fall: [3.4, 4.2], sway: 0, tumble: 0, land: 0.25, wind: 0.25 });
  let raining = true;
  const umbrellas = [];
  const setRain = (on) => { raining = on; if (K.sfx) K.sfx.rain(on); rain.day = rain.night = on ? 1 : 0; if (K.setProp) K.setProp(on ? 'umbrella' : 'umbrellaClosed'); };
  for (const [side, x, y, sd] of [[L, -27.0, 13.6, 701], [L, -10.0, 14.4, 703], [R, 6.0, 13.8, 705], [R, 22.0, 14.6, 707]]) {
    const outer = new THREE.Group(), c = card(...cloud(P2.rng(sd)), { seed: sd, ppu: 30 }); c.position.y = y; outer.add(c);
    const cp = pop(side, outer, { x, z: -11.6, layer: 8.1, size: 0.9 });
    const ph = rnd() * 6; K.onStep((t) => { c.position.x = Math.sin(t * 0.12 + ph) * 0.8; });
    K.delight(cp, () => { if (!K.isUp()) return; setRain(!raining); K.bursts.spawn(cp.world(c.position.x, y + 1, 0.3), { count: 16, colors: raining ? ['#c4ced6', '#e8eaee'] : ['#fff6d8', '#f6efe4'], speed: [0.5, 1.1] }); }, 'rain');
  }
  K.onStep(() => { if (!K.isUp() && !raining) { raining = true; rain.day = rain.night = 1; if (K.sfx) K.sfx.rain(true); } });

  // the London Eye, turning slowly; a click speeds it up
  const EX = -24.0, EZ = -11.0;
  pop(L, card(...eyeLeg(), { seed: 711, ppu: 36 }), { x: EX, z: EZ - 0.35, layer: 7.6, size: 0.9 });
  const ew = eyeWheel(), spin = new THREE.Group(), outer = new THREE.Group(), wc = card(ew.pts, ew.paint, { seed: 713, ppu: 30, holes: ew.holes });
  wc.position.y = -EYE.R; spin.position.y = EYE.hub; spin.add(wc); outer.add(spin);
  const wp = pop(L, outer, { x: EX, z: EZ, layer: 7.7, size: 0.9 });
  const caps = [];
  for (let k = 0; k < 16; k++) caps.push(pop(L, card(...capsule(), { seed: 720 + k, ppu: 90 }), { x: EX, z: EZ + 0.25, layer: 7.8, size: 0.15 }));
  let ang = 0, av = 0.04;
  K.delight(wp, () => { av = 1.2; }, 'creak');
  K.onStep((t, dt) => {
    if (K.isUp() && wp.h.p > 0.95) { av += (0.04 - av) * dt * 0.5; ang += av * dt; }
    spin.rotation.z = ang;
    const k = Math.max(0, Math.min(1, wp.h.p));
    caps.forEach((c, i) => { const a = ang + i / caps.length * Math.PI * 2, x = Math.cos(a) * (EYE.R + 0.1), y = EYE.hub + Math.sin(a) * (EYE.R + 0.1) - 0.32;
      c.h.group.position.set(EX + x * k, c.base + Math.max(0, y) * k, EZ + 0.25); c.node.visible = k > 0.9; });
  });
  // Westminster: the Palace and the Elizabeth Tower with its turning hands
  pop(L, card(...parliament(), { seed: 731, ppu: 28 }), { x: -10.6, z: -10.2, layer: 7.4, size: 0.9 });
  const BX = -2.6, BZ = -9.8;
  const bb = pop(L, card(...bigBen(), { seed: 733, ppu: 34 }), { x: BX, z: BZ, layer: 7.5, size: 0.9 });
  const hands = [[0.78, 0.1], [0.52, 0.14]].map(([len, w], i) => {
    const hc = card(...hand(len, w), { seed: 735 + i, ppu: 140 }), sp = new THREE.Group(), og = new THREE.Group();
    hc.position.y = -0.12; sp.position.y = BB.clockY; sp.add(hc); og.add(sp);
    const hp = pop(L, og, { x: BX, z: BZ + 0.05 + i * 0.02, layer: 7.52 + i * 0.01, size: 0.9 });
    return { hp, sp };
  });
  let mAng = -1.2, hAng = -2.6, chime = 0;
  const ring = () => K.bursts.spawn(bb.world(0, BB.clockY + 2.2, 0.3), { count: 14, colors: [C.gold, '#f6efe4', '#e8d8a8'], speed: [0.7, 1.4], upBoost: 0.2 });
  for (const p of [bb, ...hands.map((h) => h.hp)]) K.delight(p, () => { if (K.isUp() && chime <= 0) chime = 3.2; }, 'bigben');
  K.onStep((t, dt) => {
    if (!K.isUp()) { chime = 0; }
    else if (chime > 0) {
      const before = chime; chime -= dt; mAng -= dt * 5.5;
      for (const at of [2.4, 1.6, 0.8]) if (before > at && chime <= at) ring();
      if (chime <= 0) { const turn = Math.PI * 2; mAng = Math.ceil(mAng / turn) * turn; hAng -= Math.PI / 6; ring(); }
    } else mAng -= dt * 0.02;
    hands[0].sp.rotation.z = mAng; hands[1].sp.rotation.z = hAng;
    for (const h of hands) h.hp.node.visible = bb.h.p > 0.95;
  });

  // the Thames on the right page and Tower Bridge; a click lifts the bascules for the barge
  for (const [x, o, sd] of [[2.4, { h: 6.4, w: 3.4 }, 741], [24.4, { h: 7.2, w: 3.4 }, 743], [27.8, { h: 6.8, w: 3.4 }, 745], [31.0, { h: 7.4, w: 2.4, floors: 3 }, 747]]) TH(R, x, -11.2, o, sd, 7.9);
  const tws = [-1, 1].map((s, i) => pop(R, card(...bridgeTower(), { seed: 751 + i, ppu: 34 }), { x: TB.x + s * TB.half, z: -9.8, layer: 7.3, size: 0.9 }));
  pop(R, card(...walkways(), { seed: 753, ppu: 40 }), { x: TB.x, z: -9.85, layer: 7.28, size: 0.9 })
    .node.position.y += 8.3;
  for (const s of [-1, 1]) pop(R, card(...sideSpan(s), { seed: 755 + s, ppu: 36 }), { x: TB.x + s * (TB.half + 1.4 + 2.6), z: -9.85, layer: 7.25, size: 0.9 });
  const leaves = [-1, 1].map((s, i) => {
    const lc = card(...leaf(), { seed: 761 + i, ppu: 70 }), pv = new THREE.Group(), og = new THREE.Group();
    lc.position.x = -s * TB.leaf / 2; pv.position.set(0, TB.deck, 0); pv.add(lc); og.add(pv);
    const lp = pop(R, og, { x: TB.x + s * (TB.half - 1.4), z: -9.78, layer: 7.32, size: 0.9 });
    return { lp, pv, s };
  });
  const bg = pop(R, card(...barge(), { seed: 765, ppu: 46 }), { x: 4.6, z: -9.6, layer: 7.2, size: 0.3 });
  pop(R, card(...thames(30.4, 1.4), { seed: 767 }), { x: 16.6, z: -9.0, layer: 7.0 });
  let lift = 0, phase = 'idle', bx = 4.6, bdir = 1, wait = 12;
  const open = () => { if (phase === 'idle' && K.isUp()) { phase = 'lift'; K.bursts.spawn(tws[0].world(0, 10, 0.3), { count: 10, colors: [C.steel, '#f2ece0'], speed: [0.5, 1.0] }); } };
  for (const p of [...tws, ...leaves.map((l) => l.lp), bg]) K.delight(p, open, 'creak');
  K.onStep((t, dt) => {
    if (!K.isUp()) { phase = 'idle'; lift = 0; wait = 12; }
    else {
      if (phase === 'idle') { wait -= dt; if (wait <= 0) { wait = 30; open(); } }
      if (phase === 'lift') { lift = Math.min(1, lift + dt * 0.6); if (lift >= 1) phase = 'sail'; }
      if (phase === 'sail') { bx += bdir * dt * 3.2; const end = bdir > 0 ? 27.6 : 4.6; if ((bdir > 0 && bx >= end) || (bdir < 0 && bx <= end)) { bx = end; bdir = -bdir; phase = 'lower'; } }
      if (phase === 'lower') { lift = Math.max(0, lift - dt * 0.6); if (lift <= 0) phase = 'idle'; }
    }
    const e = lift * lift * (3 - 2 * lift);
    for (const l of leaves) l.pv.rotation.z = -l.s * e * 1.15;   // the left leaf swings up anticlockwise, the right one clockwise
    bg.h.group.position.x = bx; bg.node.scale.x = bdir; bg.h.group.position.y = bg.base + 0.5 + Math.sin(t * 1.3) * 0.04;
  });

  // the middle row: terraces and a pub on both pages; Westminster and the bridge stay in view
  for (const [side, x, o, sd] of [[L, -30.4, { h: 6.8, w: 3.2 }, 771], [L, -27.0, { h: 6.4, w: 3.4, stucco: true }, 773], [L, -23.4, { h: 7.0, w: 3.6 }, 775], [L, -19.6, { h: 6.6, w: 3.8, pub: "THE KING'S ARMS" }, 777],
    [R, 2.8, { h: 6.6, w: 3.4 }, 779], [R, 20.4, { h: 6.8, w: 3.8, pub: 'THE OLD BELL' }, 781], [R, 24.2, { h: 6.2, w: 3.4, stucco: true }, 783], [R, 27.6, { h: 7.0, w: 3.4, shop: 'TEA ROOM' }, 785], [R, 30.8, { h: 6.4, w: 2.4, floors: 3 }, 787]])
    TH(side, x, -6.6, o, sd, 5.8);
  // phone boxes, lamps (lit), trees, people under umbrellas, pigeons
  for (const [side, x, z] of [[L, -15.4, -3.4], [L, -13.8, -3.4], [R, 7.4, -3.0]]) { const pb = pop(side, card(...phoneBox(), { seed: Math.round(x * 11) & 255, ppu: 80 }), { x, z, layer: 3.2, size: 0.3 });
    K.delight(pb, (p) => K.bursts.spawn(p.world(0, 3.0, 0.3), { count: 10, colors: [C.red, '#f6efe4', C.gold], speed: [0.4, 0.9], upBoost: 0.4 }), 'phone'); }
  for (const [side, x, z] of [[L, -28.4, -1.6], [L, -17.0, -1.6], [L, -6.4, -1.6], [R, 4.6, -1.4], [R, 14.0, -1.4], [R, 25.8, -1.4]])
    K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.9 }), { x, z, layer: 2.6, size: 0.25 }));
  for (const [side, x, z, sd] of [[L, -31.2, -0.8, 791], [L, -10.6, -2.2, 793], [R, 11.0, -1.2, 795], [R, 17.4, -1.0, 797], [R, 31.0, -0.6, 799]]) {
    const r = P2.rng(sd); pop(side, cross(...roundTree(r, { col: '#6f8a5a', h: 5.4, r: 1.5 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.3 });
  }
  const ucols = ['#2a2a2e', '#2f3e5a', '#3d6b5c', '#7a2e34', '#2a2a2e', '#5b6878'];
  for (const [side, x, z, i] of [[L, -29.4, -3.0, 3], [L, -25.0, -2.0, 6], [L, -21.6, -0.6, 1], [L, -12.0, -0.8, 4], [L, -8.4, -3.2, 2], [L, -4.6, -1.0, 7],
    [R, 5.6, -2.2, 5], [R, 9.6, -3.4, 0], [R, 15.6, -2.6, 8], [R, 22.6, -2.2, 3], [R, 28.8, -2.8, 1]]) {
    pop(side, card(...person(rnd, i), { seed: 110 + i + (side > 0 ? 20 : 0) + Math.round(z * 3), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
    if (rnd() < 0.75) umbrellas.push(pop(side, card(...umbrellaOpen(ucols[(i + (side > 0 ? 2 : 0)) % ucols.length], 3.35), { seed: 140 + i + (side > 0 ? 20 : 0), ppu: 80 }), { x: x + 0.45, z: z + 0.08, layer: 2.05, size: 0.3 }));
  }
  K.onStep(() => { for (const u of umbrellas) { const want = raining && K.isUp() ? 1 : 0; if (u.h.open !== want && (want === 0 || u.h.p > -1)) u.h.set(want, 0); u.node.visible = u.h.p > 0.03; } });
  for (let i = 0; i < 7; i++) {
    const side = i < 4 ? L : R, x = side < 0 ? -29 + rnd() * 26 : 4 + rnd() * 25, z = -1.4 + rnd() * 1.2;
    const b = pop(side, card(...pigeon(rnd() < 0.7 ? '#9a9ea6' : '#b8b2aa'), { seed: 820 + i, ppu: 120 }), { x, z, layer: 1.2, size: 0.08 });
    const ph = rnd() * 6; let fly = 0; K.delight(b, () => { if (fly <= 0) fly = 1; }, 'birds');
    K.onStep((t, dt) => { let y = b.base; if (fly > 0) { fly = Math.max(0, fly - dt * 0.4); const a = Math.sin((1 - fly) * Math.PI); y += a * 3.4; b.node.rotation.z = Math.sin(t * 30) * 0.25 * a; } else { y += Math.max(0, Math.sin(t * 3 + ph)) * 0.04; b.node.rotation.z = Math.sin(t * 2.2 + ph) > 0.9 ? 0.25 : 0; } b.h.group.position.y = y; });
  }
  // the red bus up and down the right page's far lane; black cabs and cars elsewhere
  const bs = pop(R, card(...bus(), { seed: 831, ppu: 40 }), { x: 6, z: 1.7, layer: 2.4, size: 0.3 });
  let bu = 0, bv = 1;
  K.delight(bs, (p) => { bv = 2.4; K.bursts.spawn(p.world(0, 4.2, 0.3), { count: 12, colors: [C.red, '#f6efe4'], speed: [0.5, 1.1] }); }, 'bus');
  K.onStep((t, dt) => { if (bs.h.p < 0.95 || !K.isUp()) return; bv += (1 - bv) * dt * 0.5; bu += dt * bv; const k = (bu % 22) / 22, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri); bs.h.group.position.x = 5.8 + 20.6 * e; bs.node.scale.x = k < 0.5 ? 1 : -1; });
  const fleet = [{ col: '#232426', kind: 'taxi', roof: '#f2d27a' }, { col: '#5b6878', kind: 'sedan' }, { col: '#7a2e34', kind: 'kei' }, { col: '#232426', kind: 'taxi', roof: '#f2d27a' }, { col: '#d8d2c6', kind: 'van' }, { col: '#3d6b5c', kind: 'sedan' }];
  traffic(K, R, [{ z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { seed: 841 });
  traffic(K, L, [{ z: 1.7, dir: -1, from: -2.6, to: -29.6 }, { z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet.slice(2).concat(fleet.slice(0, 2)), { seed: 851 });
  // the kerb: box hedges, flowers, grass
  for (const [s, x] of [[L, -29.8], [L, -18.0], [L, -6.0], [R, 3.6], [R, 18.0], [R, 30.0]]) pop(s, K.layered(bush(rnd, '#4f6a48'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x] of [[L, -24.0], [L, -12.6], [L, -2.4], [R, 8.6], [R, 23.0], [R, 27.0]]) pop(s, card(...pot(rnd, '#c8402e'), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -15.0], [R, 6.2], [R, 15.6], [R, 21.0]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
}
