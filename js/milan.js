// Milan: late afternoon, fresh and light. The left page is Piazza del Duomo: the white marble cathedral with its
// forest of spires and the gold Madonnina, the equestrian statue, pigeons that scatter when someone walks by and
// settle again. The right page is the Galleria's triumphal arch with its glass vault, ochre and sienna palazzi with
// shutters and iron balconies, restaurants with tables out front (click one and a waiter comes out with a plate),
// an orange tram and cars. The bull mosaic is set into the sidewalk in front of the Galleria: stop on it (or click
// it, which walks her there) and the hero does the good-luck heel spin. The hero carries luxury shopping bags.
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { roundTree, traffic } from './common.js';
import { cafeTable, lamp } from './budapest.js';

const D = P2.draw2;
export const C = {
  marble: '#f3ede6', marbleP: '#eee1da', marbleD: '#d6cbc2', ochre: '#e6c38e', sienna: '#d49a72', cream: '#efdfc4', rose: '#e2b3a0',
  shutter: '#5f7a5a', iron: '#3e3a38', gold: '#d8b04e', bronze: '#6a7466', tram: '#e8a43c', tramD: '#c4832a', road: '#bcb4aa', rail: '#8a8178',
  win: '#58606a', ink: '#2e2420', glass: '#c9dade',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const gothic = (g, x, y, w, h) => D.poly(g, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h - w * 0.8], [x, y + h], [x - w / 2, y + h - w * 0.8]]);
const spireAt = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h * 0.45); D.poly(g, [[x - w / 2, y + h * 0.45], [x + w / 2, y + h * 0.45], [x, y + h]]); };
const roundArch = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h - w / 2); D.ell(g, x, y + h - w / 2, w / 2, w / 2); };

// ---- the ground: the piazza's patterned paving (left); a street with tram rails (right); the bull in the sidewalk --
export function groundMilan(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 105 : 107);
  if (side < 0) {   // Piazza del Duomo: pale slabs with a grey-rose lattice
    g.fillStyle = P2.rgba('#ece4da', 0.85); g.fillRect(X(x0), Z(-8.4), (x1 - x0) * ppu, 13.0 * ppu);
    g.strokeStyle = P2.rgba('#b9aaa4', 0.45); g.lineWidth = 0.08 * ppu;
    for (let k = -40; k < 40; k += 2.4) { g.beginPath(); g.moveTo(X(k), Z(-8.4)); g.lineTo(X(k + 13), Z(4.6)); g.stroke(); g.beginPath(); g.moveTo(X(k + 13), Z(-8.4)); g.lineTo(X(k), Z(4.6)); g.stroke(); }
    g.fillStyle = P2.rgba('#d8c4bc', 0.5); for (let x = x0 + 1.2; x < x1; x += 2.4) for (let z = -7.2; z < 4.6; z += 2.4) { g.beginPath(); g.arc(X(x), Z(z), 0.18 * ppu, 0, 7); g.fill(); }
    return;
  }
  g.fillStyle = P2.rgba(C.road, 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#aaa298' : '#cec8bc', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#efe6d8', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  g.fillStyle = P2.rgba('#a89e94', 0.55); g.fillRect(X(x0), Z(0.8), (x1 - x0) * ppu, 1.5 * ppu);
  g.fillStyle = P2.rgba(C.rail, 0.9); for (const z of [1.15, 1.95]) g.fillRect(X(x0), Z(z), (x1 - x0) * ppu, 0.07 * ppu);
  g.fillStyle = P2.rgba('#f2ece0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.6), 1.2 * ppu, 0.1 * ppu);
  g.fillStyle = P2.rgba('#f4efe4', 0.95); for (let z = 0.7; z < 4.4; z += 0.55) g.fillRect(X(6.6), Z(z), 3.0 * ppu, 0.3 * ppu);   // a zebra
}
export const BULL = { x: 12.8, w: 2.6 };
groundMilan.after = (F, side) => {   // the bull mosaic, set into the sidewalk on top of the bricks
  if (side < 0) return;
  const { g, X, Z, ppu } = F, cx = BULL.x, cz = 9.15, w = BULL.w, h = 1.7, r = P2.rng(31);
  g.fillStyle = '#e9e2d4'; g.fillRect(X(cx - w / 2 - 0.25), Z(cz - h / 2 - 0.2), (w + 0.5) * ppu, (h + 0.4) * ppu);
  for (let x = cx - w / 2 - 0.2; x < cx + w / 2 + 0.2; x += 0.16) for (const z of [cz - h / 2 - 0.15, cz + h / 2 + 0.03]) { g.fillStyle = r() < 0.5 ? '#b0503e' : '#c8a060'; g.fillRect(X(x), Z(z), 0.12 * ppu, 0.12 * ppu); }
  g.fillStyle = '#4f6f9a'; g.beginPath(); g.roundRect(X(cx - w / 2), Z(cz - h / 2), w * ppu, h * ppu, 0.3 * ppu); g.fill();
  for (let k = 0; k < 120; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#3e5c86' : '#6a88b0', 0.6); g.fillRect(X(cx - w / 2 + r() * w), Z(cz - h / 2 + r() * h), 0.1 * ppu, 0.1 * ppu); }
  // the bull: a cream silhouette, head to the right (the page is seen from the front, so it reads as standing)
  const B = (x, z) => [X(cx + x), Z(cz - z)];
  g.fillStyle = '#f3ead6'; g.beginPath();
  for (const [i, [x, z]] of [[-0.75, 0.0], [-0.6, 0.28], [0.35, 0.3], [0.55, 0.45], [0.82, 0.42], [0.86, 0.22], [0.6, 0.1], [0.52, -0.3], [0.42, -0.62], [0.32, -0.62],
    [0.34, -0.25], [-0.42, -0.25], [-0.46, -0.62], [-0.56, -0.62], [-0.62, -0.2], [-0.95, 0.15], [-0.9, 0.22]].entries()) { const [px, pz] = B(x, z); i ? g.lineTo(px, pz) : g.moveTo(px, pz); }
  g.closePath(); g.fill();
  g.strokeStyle = '#f3ead6'; g.lineWidth = 0.07 * ppu; g.beginPath(); g.moveTo(...B(0.62, 0.44)); g.quadraticCurveTo(...B(0.58, 0.62), ...B(0.72, 0.66)); g.stroke();   // the horn
  g.fillStyle = P2.rgba('#fff8e8', 0.2); g.fillRect(X(cx - w / 2), Z(cz - h / 2), w * ppu, 0.25 * ppu);
};

// ---- the Duomo: the white facade with its buttress spires, the forest of spires behind, the Madonnina -------------
export const duomo = () => piece((g, ink) => {
  const W = 10.2;
  g.fillStyle = ink(C.marble); D.rect(g, -W, 0, 2 * W, 6.6);
  g.fillStyle = ink(C.marble); D.poly(g, [[-W, 6.5], [-3.6, 6.5], [-3.6, 7.6], [0, 9.4], [3.6, 7.6], [3.6, 6.5], [W, 6.5], [W, 7.0], [-W, 7.0]]);   // the stepped gable
  // six buttresses, each running up into a spire with a statue
  for (const [x, top] of [[-W + 0.35, 9.6], [-6.4, 10.2], [-3.4, 11.2], [3.4, 11.2], [6.4, 10.2], [W - 0.35, 9.6]]) {
    g.fillStyle = ink(C.marbleP); D.rect(g, x - 0.42, 0, 0.84, top - 2.2);
    g.fillStyle = ink(C.marbleP); spireAt(g, x, top - 2.3, 0.5, 2.4);
    g.fillStyle = ink(C.marbleD, 'print'); D.rect(g, x - 0.1, 0.4, 0.2, top - 2.8); for (let y = 1.6; y < top - 2.4; y += 1.2) D.rect(g, x - 0.42, y, 0.84, 0.08);
  }
  // little pinnacles along the gable's edge
  g.fillStyle = ink(C.marbleP); for (const [x, y] of [[-8.0, 7.0], [-5.0, 7.0], [-2.4, 8.1], [-1.2, 8.8], [1.2, 8.8], [2.4, 8.1], [5.0, 7.0], [8.0, 7.0]]) spireAt(g, x, y - 0.1, 0.22, 1.1);
  g.fillStyle = ink(C.marbleP); spireAt(g, 0, 9.2, 0.3, 1.2);
  // five portals, pointed windows above them, the round rose of tracery
  g.fillStyle = ink('#6a5a52', 'print'); for (const [x, w, h] of [[-8.0, 1.0, 2.2], [-4.9, 1.2, 2.6], [0, 1.7, 3.3], [4.9, 1.2, 2.6], [8.0, 1.0, 2.2]]) roundArch(g, x, 0, w, h);
  g.fillStyle = ink(C.marbleD, 'print'); for (const [x, w, h] of [[-8.0, 1.4, 2.6], [-4.9, 1.6, 3.0], [0, 2.2, 3.8], [4.9, 1.6, 3.0], [8.0, 1.4, 2.6]]) D.rect(g, x - w / 2, h, w, 0.14);
  g.fillStyle = ink(C.win, 'print'); for (const [x, y, h] of [[-8.0, 3.4, 2.2], [-4.9, 3.8, 2.4], [4.9, 3.8, 2.4], [8.0, 3.4, 2.2]]) gothic(g, x, y, 0.6, h);
  gothic(g, 0, 4.4, 1.6, 3.4);
  g.fillStyle = ink(C.marbleD, 'print'); D.rect(g, -0.04, 4.6, 0.08, 2.6); D.rect(g, -0.75, 5.8, 1.5, 0.06);
  g.fillStyle = ink(P2.shade(C.marbleP, -0.04), 'print'); for (let x = -W + 1; x < W - 0.5; x += 0.55) if (Math.abs(x) > 1.4) D.rect(g, x, 2.95, 0.06, 0.4);   // a statue frieze
  g.fillStyle = ink(P2.rgba('#e8c6b8', 0.4), 'print'); D.rect(g, -W, 0, 2 * W, 0.4);
}, 21.0, 11.4, 24, 'duomo facade');
export const spireForest = (rnd) => piece((g, ink) => {
  g.fillStyle = ink(C.marbleD); D.rect(g, -9.6, 0, 19.2, 8.6);
  g.fillStyle = ink(C.marbleD); D.poly(g, [[-9.6, 8.5], [9.6, 8.5], [6.0, 9.6], [-6.0, 9.6]]);
  for (let i = 0; i < 26; i++) { const x = -9.2 + i * 18.4 / 25 + (rnd() - 0.5) * 0.2, top = 9.4 + 2.2 * Math.cos(x / 9.6 * 1.3) + rnd() * 0.8; g.fillStyle = ink(i % 2 ? C.marbleD : P2.shade(C.marbleD, 0.06)); spireAt(g, x, 8.0, 0.32, top - 8.0); }
  // the tiburio: the lantern over the crossing, and its tall spire
  g.fillStyle = ink(C.marbleP); D.rect(g, -1.8, 8.4, 3.6, 3.4); D.poly(g, [[-1.8, 11.7], [1.8, 11.7], [0.8, 12.6], [-0.8, 12.6]]);
  for (const x of [-1.8, 1.8]) { g.fillStyle = ink(C.marbleP); spireAt(g, x, 11.0, 0.32, 2.4); }
  g.fillStyle = ink(C.marbleP); D.rect(g, -0.5, 12.5, 1.0, 1.4); spireAt(g, 0, 13.8, 0.6, 2.2);
  g.fillStyle = ink(C.win, 'print'); for (const x of [-1.0, 0, 1.0]) gothic(g, x, 9.2, 0.42, 1.6);
  g.fillStyle = ink(P2.shade(C.marbleD, -0.1), 'print'); for (let x = -9.2; x < 9.2; x += 1.2) D.rect(g, x, 5.0, 0.12, 3.2);
}, 19.8, 16.2, 22, 'duomo spires');
export const madonnina = () => piece((g, ink) => {   // the small gold statue at the tip, on its own card so it can shine
  g.fillStyle = ink(C.gold); D.poly(g, [[-0.22, 0], [0.22, 0], [0.14, 0.62], [0.1, 0.78], [-0.1, 0.78], [-0.14, 0.62]]);
  D.ell(g, 0, 0.9, 0.11, 0.12); D.poly(g, [[0.06, 0.62], [0.42, 0.9], [0.38, 0.96], [0.02, 0.7]]); D.rect(g, 0.38, 0.8, 0.04, 0.4);
}, 0.9, 1.3, 120, 'madonnina');

// ---- the piazza: the equestrian statue, pigeons, a news kiosk ------------------------------------------------------
export const statue = () => piece((g, ink) => {
  g.fillStyle = ink('#dcd2c6'); D.rect(g, -2.0, 0, 4.0, 0.5); D.rect(g, -1.6, 0.45, 3.2, 2.4); D.rect(g, -1.9, 2.8, 3.8, 0.35);
  g.fillStyle = ink(P2.shade('#dcd2c6', -0.12), 'print'); D.rect(g, -1.2, 0.9, 2.4, 1.5); D.rect(g, -1.6, 2.7, 3.2, 0.08);
  g.fillStyle = ink(C.bronze);
  D.ell(g, -0.1, 4.15, 1.15, 0.5);                                                                     // the barrel
  D.ell(g, 0.85, 4.3, 0.5, 0.48); D.ell(g, -0.95, 4.2, 0.45, 0.45);                                    // chest, haunch
  for (const [x, a] of [[-1.15, 0.05], [-0.7, -0.05], [0.65, 0.04], [1.05, -0.02]]) D.poly(g, [[x - 0.13, 3.95], [x + 0.13, 3.95], [x + 0.08 + a, 3.12], [x - 0.08 + a, 3.12]]);   // straight legs
  D.poly(g, [[0.85, 4.55], [1.2, 4.2], [1.55, 5.0], [1.4, 5.35], [1.05, 5.1]]);                        // a short arched neck
  D.poly(g, [[1.32, 5.38], [1.55, 5.35], [2.05, 4.75], [1.92, 4.6], [1.4, 4.98]]);                     // the head, nose down
  D.poly(g, [[1.38, 5.32], [1.45, 5.55], [1.52, 5.33]]);                                               // an ear
  D.poly(g, [[-1.3, 4.4], [-1.55, 4.1], [-1.6, 3.35], [-1.42, 3.35], [-1.38, 3.95]]);                  // the tail
  D.poly(g, [[-0.3, 4.55], [0.25, 4.55], [0.2, 5.6], [-0.25, 5.6]]); D.ell(g, 0, 5.72, 0.22, 0.24);  // the rider
  D.poly(g, [[-0.22, 5.92], [0.22, 5.92], [0.16, 6.2], [-0.16, 6.2]]);                                 // his hat
  D.poly(g, [[0.15, 5.3], [0.95, 5.75], [0.9, 5.86], [0.1, 5.45]]); D.rect(g, -0.06, 4.0, 0.14, 0.6);  // an arm forward, a boot
  g.fillStyle = ink(P2.shade(C.bronze, 0.18), 'print'); D.ell(g, -0.1, 4.4, 0.75, 0.12); D.poly(g, [[1.0, 4.75], [1.45, 5.3], [1.38, 5.36], [0.95, 4.85]]);
}, 4.8, 6.5, 44, 'equestrian statue');
export const pigeon = (col = '#9a9ea6') => piece((g, ink) => {
  g.fillStyle = ink(col); D.ell(g, 0, 0.3, 0.32, 0.2); D.ell(g, 0.26, 0.48, 0.12, 0.12); D.poly(g, [[-0.25, 0.3], [-0.55, 0.42], [-0.5, 0.24]]);
  D.rect(g, -0.04, 0, 0.04, 0.14); D.rect(g, 0.06, 0, 0.04, 0.14);
  g.fillStyle = ink('#7a9a8a', 'print'); D.ell(g, 0.2, 0.36, 0.09, 0.07);
  g.fillStyle = ink(P2.shade(col, -0.2), 'print'); D.ell(g, -0.06, 0.34, 0.18, 0.08);
  g.fillStyle = ink('#c8806a'); D.poly(g, [[0.36, 0.5], [0.46, 0.47], [0.36, 0.44]]);
}, 1.1, 0.7, 120, 'pigeon');
export const kiosk = () => withText(piece((g, ink) => {
  g.fillStyle = ink('#4f6a58'); D.rect(g, -1.5, 0, 3.0, 2.6); D.poly(g, [[-1.8, 2.5], [1.8, 2.5], [1.3, 3.1], [-1.3, 3.1]]);
  g.fillStyle = ink('#f2ece0', 'print'); D.rect(g, -1.2, 0.5, 2.4, 1.4);
  const cols = ['#d97a6a', '#5d7fa6', '#e8d4a4', '#8f6aa0', '#7aa088', '#e0a46e'];
  for (let i = 0; i < 12; i++) { g.fillStyle = ink(cols[i % 6], 'print'); D.rect(g, -1.1 + (i % 6) * 0.38, 0.6 + Math.floor(i / 6) * 0.65, 0.32, 0.55); }
}, 3.8, 3.2, 44, 'news kiosk'), (P) => printText(P, 'EDICOLA', 0, 2.2, { size: 0.3, color: '#f2ece0', weight: '600' }));

// ---- the Galleria: the triumphal arch and the glass vault behind it --------------------------------------------------
export const galleria = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.cream); D.rect(g, -5.8, 0, 11.6, 8.4);
  g.fillStyle = ink(C.cream); D.rect(g, -6.0, 8.3, 12.0, 0.45); for (let x = -5.6; x < 5.6; x += 0.5) D.rect(g, x, 8.7, 0.24, 0.5); D.rect(g, -6.0, 9.15, 12.0, 0.3);   // the balustrade
  g.fillStyle = ink('#4a4240', 'print'); roundArch(g, 0, 0, 4.4, 6.6);                                                         // the great arch
  g.fillStyle = ink(C.glass, 'print'); D.ell(g, 0, 4.4, 2.0, 2.0); g.fillStyle = ink('#4a4240', 'print'); D.rect(g, -2.2, 0, 4.4, 4.4);
  g.fillStyle = ink('#6a5e58', 'print'); for (let a = 0.3; a < 3.0; a += 0.45) D.rect(g, Math.cos(a) * 1.0 - 0.03, 4.4 + Math.sin(a) * 1.0, 0.06, 1.0);
  g.fillStyle = ink('#f6e8c8', 'print'); D.rect(g, -1.8, 0, 3.6, 0.12);
  g.fillStyle = ink(C.ochre, 'print'); for (const x of [-4.8, -2.8, 2.8, 4.8]) D.rect(g, x - 0.22, 0, 0.44, 7.6);               // paired columns
  g.fillStyle = ink(C.win, 'print'); for (const x of [-4.0, 4.0]) { roundArch(g, x, 0.4, 0.9, 2.4); roundArch(g, x, 3.6, 0.8, 1.8); D.rect(g, x - 0.35, 6.2, 0.7, 0.9); }
  g.fillStyle = ink(P2.shade(C.cream, -0.12), 'print'); D.rect(g, -5.8, 7.6, 11.6, 0.14); D.rect(g, -5.8, 3.2, 11.6, 0.1);
  g.fillStyle = ink('#f2ece0', 'print'); for (const s of [-1, 1]) { D.ell(g, s * 3.8, 8.0, 0.0, 0); }
}, 12.4, 9.6, 32, 'galleria arch'), (P) => printText(P, 'GALLERIA', 0, 7.0, { size: 0.42, color: '#8a6a4a', weight: '600' }));
export const vault = () => piece((g, ink) => {   // the iron-and-glass barrel vault and its dome, seen over the arch
  g.fillStyle = ink(C.glass); D.ell(g, 0, 6.6, 5.4, 3.2); D.rect(g, -5.4, 0, 10.8, 6.6);
  g.fillStyle = ink('#6a6e70', 'print'); for (let a = 0.15; a < 3.0; a += 0.22) D.rect(g, Math.cos(a) * 5.2 - 0.03, 6.6 + Math.sin(a) * 3.0 - 1.2, 0.06, 1.2);
  g.fillStyle = ink('#6a6e70', 'print'); for (let y = 6.8; y < 9.6; y += 0.7) D.rect(g, -Math.sqrt(Math.max(0, 1 - ((y - 6.6) / 3.2) ** 2)) * 5.2, y, 2 * Math.sqrt(Math.max(0, 1 - ((y - 6.6) / 3.2) ** 2)) * 5.2, 0.05);
  g.fillStyle = ink(P2.shade(C.glass, 0.12), 'print'); D.ell(g, -1.6, 8.4, 1.2, 0.5);
  g.fillStyle = ink(C.cream); D.rect(g, -0.4, 9.6, 0.8, 0.7);
}, 11.2, 10.4, 26, 'galleria vault');

// ---- palazzi: ochre and sienna walls, green shutters, iron balconies; some with a restaurant on the ground floor ----
export const palazzo = (rnd, { body = C.ochre, h = 7.0, w = 4.4, floors = 4, shop = null, awn = '#3f5a48' } = {}) => {
  const [pts, paint] = piece((g, ink) => {
    g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, h);
    g.fillStyle = ink(P2.shade(body, 0.08)); D.rect(g, -w / 2 - 0.15, h - 0.05, w + 0.3, 0.35);                         // the cornice
    g.fillStyle = ink('#c46a48'); D.poly(g, [[-w / 2 - 0.1, h + 0.3], [w / 2 + 0.1, h + 0.3], [w / 2 - 0.3, h + 0.75], [-w / 2 + 0.3, h + 0.75]]);   // a shallow tiled roof
    g.fillStyle = ink(P2.shade(body, -0.12), 'print'); D.rect(g, -w / 2, 1.9, w, 0.1);
    const fh = (h - 2.3) / floors, nx = Math.max(2, Math.round((w - 0.4) / 1.15));
    for (let f = 0; f < floors; f++) for (let i = 0; i < nx; i++) {
      const x = -w / 2 + 0.2 + (i + 0.5) * (w - 0.4) / nx, y = 2.25 + f * fh + 0.12, wh = fh * 0.62;
      g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.2, y, 0.4, wh);
      g.fillStyle = ink(P2.shade(body, 0.14), 'print'); D.rect(g, x - 0.3, y + wh, 0.6, 0.1);
      if (rnd() < 0.8) { g.fillStyle = ink(rnd() < 0.85 ? C.shutter : '#8a7a5e', 'print'); D.rect(g, x - 0.44, y, 0.22, wh); D.rect(g, x + 0.22, y, 0.22, wh); }
      if (f > 0 && f < floors - 0 && rnd() < 0.45) { g.fillStyle = ink(C.iron, 'print'); D.rect(g, x - 0.5, y - 0.02, 1.0, 0.06); for (let k = 0; k < 6; k++) D.rect(g, x - 0.48 + k * 0.19, y - 0.02, 0.03, 0.34); D.rect(g, x - 0.5, y + 0.3, 1.0, 0.04);
        if (rnd() < 0.4) { g.fillStyle = ink(rnd() < 0.5 ? '#d9607a' : '#e8b0b8', 'print'); for (let k = 0; k < 4; k++) D.ell(g, x - 0.35 + k * 0.23, y + 0.38, 0.1, 0.08); } }
    }
    if (shop) {
      g.fillStyle = ink('#3a3230', 'print'); D.rect(g, -w / 2 + 0.3, 0, w - 0.6, 1.35);
      g.fillStyle = ink('#f3dfa8', 'print'); for (let x = -w / 2 + 0.5; x < w / 2 - 0.6; x += 0.9) D.rect(g, x, 0.35, 0.6, 0.7);   // warm-lit windows
      g.fillStyle = ink(awn); D.poly(g, [[-w / 2 + 0.1, 1.85], [w / 2 - 0.1, 1.85], [w / 2 + 0.15, 1.35], [-w / 2 - 0.15, 1.35]]);
      g.fillStyle = ink(P2.shade(awn, 0.25), 'print'); for (let x = -w / 2; x < w / 2; x += 0.5) D.rect(g, x, 1.36, 0.25, 0.08);
    } else { g.fillStyle = ink('#5a4a40', 'print'); roundArch(g, 0, 0, 1.2, 1.8); g.fillStyle = ink(C.win, 'print'); D.rect(g, -w / 2 + 0.4, 0.4, 0.5, 0.9); D.rect(g, w / 2 - 0.9, 0.4, 0.5, 0.9); }
  }, w + 0.5, h + 0.8, 30, 'palazzo');
  return shop ? withText([pts, paint], (P) => printText(P, shop, 0, 1.55, { size: 0.26, color: '#f6efe0', weight: '600' })) : [pts, paint];
};
export const waiter = () => piece((g, ink) => {
  g.fillStyle = ink('#2e2a2a'); D.rect(g, -0.2, 0, 0.16, 0.9); D.rect(g, 0.04, 0, 0.16, 0.9);
  g.fillStyle = ink('#f4f0e8'); D.rect(g, -0.3, 0.85, 0.6, 0.85, 0.08);
  g.fillStyle = ink('#2e2a2a'); D.rect(g, -0.3, 0.85, 0.6, 0.5);                                                         // the long apron
  g.fillStyle = ink('#f4f0e8'); D.poly(g, [[0.25, 1.6], [0.9, 1.75], [0.88, 1.88], [0.2, 1.72]]);                        // the arm out
  g.fillStyle = ink('#e8c4a0'); D.ell(g, 0, 1.95, 0.24, 0.26);
  g.fillStyle = ink('#3a2a20'); D.ell(g, 0, 2.08, 0.25, 0.14);
  g.fillStyle = ink('#f6f2ea'); D.ell(g, 1.0, 1.9, 0.42, 0.08);                                                          // the plate
  g.fillStyle = ink('#e0a040'); D.ell(g, 1.0, 2.0, 0.24, 0.12);                                                          // risotto alla milanese
  g.fillStyle = ink('#c86a48', 'print'); D.ell(g, 0.94, 2.04, 0.06, 0.04);
  g.fillStyle = ink('#2e2420', 'print'); D.ell(g, -0.07, 1.98, 0.03, 0.03); D.ell(g, 0.08, 1.98, 0.03, 0.03);
}, 3.0, 2.4, 90, 'waiter');
export const citrus = (rnd) => piece((g, ink) => {
  g.fillStyle = ink('#c8826a'); D.poly(g, [[-0.5, 0], [0.5, 0], [0.62, 0.8], [-0.62, 0.8]]);
  g.fillStyle = ink('#6a4a38'); D.rect(g, -0.06, 0.75, 0.12, 0.8);
  g.fillStyle = ink('#5f7a4a'); D.ell(g, 0, 2.05, 0.8, 0.75);
  g.fillStyle = ink('#7d9a5a', 'print'); for (let i = 0; i < 8; i++) D.ell(g, (rnd() - 0.5) * 1.1, 1.7 + rnd() * 0.7, 0.14, 0.09);
  g.fillStyle = ink('#f0c84a', 'print'); for (let i = 0; i < 6; i++) D.ell(g, (rnd() - 0.5) * 1.1, 1.6 + rnd() * 0.8, 0.09, 0.09);
}, 1.9, 2.9, 70, 'citrus tree');

// ---- the orange tram ----------------------------------------------------------------------------------------------
export const tram = () => piece((g, ink) => {
  g.fillStyle = ink(C.tram); D.rect(g, -4.4, 0.35, 8.8, 2.3, 0.25);
  g.fillStyle = ink('#f2e6cc'); D.rect(g, -4.4, 1.0, 8.8, 0.18);
  g.fillStyle = ink(P2.shade(C.tram, 0.08)); D.rect(g, -4.0, 2.6, 8.0, 0.35, 0.12);
  g.fillStyle = ink('#4a4644'); D.rect(g, -0.05, 2.9, 0.1, 0.6); D.rect(g, -0.9, 3.45, 1.8, 0.08);                          // the pantograph
  g.fillStyle = ink('#c6d6da', 'print'); for (let x = -3.9; x < 3.7; x += 0.95) D.rect(g, x, 1.4, 0.75, 0.95);
  g.fillStyle = ink(C.tramD, 'print'); D.rect(g, -4.4, 0.35, 8.8, 0.3); D.rect(g, -2.0, 0.4, 0.7, 0.9); D.rect(g, 1.5, 0.4, 0.7, 0.9);
  g.fillStyle = ink('#3a3634'); for (const x of [-2.8, -1.9, 1.9, 2.8]) D.ell(g, x, 0.3, 0.3, 0.3);
  g.fillStyle = ink('#f2e6cc', 'print'); D.ell(g, 4.2, 0.9, 0.12, 0.12); D.ell(g, -4.2, 0.9, 0.12, 0.12);
}, 9.2, 3.6, 40, 'tram');

/** The hero's Milan prop: two luxury shopping bags, black and blush, with ribbon handles and a gold trim (no names). */
export const luxuryBags = () => piece((g, ink) => {
  const bag = (x, w, h, col, trim) => {
    g.fillStyle = ink(trim); g.beginPath(); g.moveTo(x - w * 0.28, h - 0.02); g.quadraticCurveTo(x, h + 0.45, x + w * 0.28, h - 0.02); g.lineTo(x + w * 0.2, h - 0.02); g.quadraticCurveTo(x, h + 0.32, x - w * 0.2, h - 0.02); g.closePath(); g.fill();
    g.fillStyle = ink(col); D.rect(g, x - w / 2, 0, w, h, 0.02);
    g.fillStyle = ink(trim, 'print'); D.rect(g, x - w / 2, h - 0.1, w, 0.05); D.rect(g, x - 0.08, h * 0.45, 0.16, 0.06);
  };
  bag(-0.12, 0.62, 0.66, '#2e2a2c', '#d8b04e');
  bag(0.22, 0.5, 0.52, '#e8c2c0', '#f6efe6');
  g.fillStyle = ink('#f6efe6', 'print'); D.poly(g, [[0.12, 0.52], [0.32, 0.52], [0.22, 0.42]]);                           // a ribbon bow
}, 1.1, 1.15, 180, 'luxury bags');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildMilan(K) {
  const rnd = P2.rng(1442), { pop, card, cross } = K;
  const L = -1, R = 1;
  const PZ = (o, sd) => card(...palazzo(P2.rng(sd), o), { seed: sd, ppu: 32 });
  // back row on the right page: tall palazzi around the Galleria's vault
  for (const [x, o, sd] of [[3.6, { h: 8.6, w: 4.4, floors: 5, body: C.sienna }, 301], [21.4, { h: 8.8, w: 4.2, floors: 5, body: C.cream }, 303], [25.6, { h: 8.2, w: 4.0, floors: 5, body: C.rose }, 305], [29.6, { h: 9.0, w: 4.0, floors: 5 }, 307]])
    pop(R, PZ(o, sd), { x, z: -10.8, layer: 7.9, size: 0.9 });
  pop(R, card(...vault(), { seed: 309, ppu: 28 }), { x: 12.8, z: -10.9, layer: 8.0, size: 0.9 });
  // the Duomo: the spire forest behind, the facade in front, the gold Madonnina on the top spire
  const sf = pop(L, card(...spireForest(P2.rng(311)), { seed: 311, ppu: 24 }), { x: -15.6, z: -11.0, layer: 8.0, size: 0.9 });
  const md = pop(L, card(...madonnina(), { seed: 313, ppu: 120, glow: 1.2 }), { x: -15.6, z: -10.95, layer: 8.02, size: 0.1 });
  K.glowing(md);
  K.onStep(() => { md.h.group.position.y = md.base + 15.95 * Math.max(0, Math.min(1, sf.h.p)); md.node.visible = sf.h.p > 0.95; });
  const du = pop(L, card(...duomo(), { seed: 315, ppu: 26 }), { x: -15.6, z: -9.6, layer: 7.6, size: 0.9 });
  K.delight(du, () => K.bursts.spawn(md.world(0, 1.0, 0.2), { count: 30, colors: [C.gold, '#f6efe0', '#fff6d8'], speed: [0.8, 1.8], upBoost: 0.3 }), 'bell');
  K.delight(md, () => K.bursts.spawn(md.world(0, 1.0, 0.2), { count: 30, colors: [C.gold, '#f6efe0'], speed: [0.8, 1.8] }), 'sparkle');
  for (const [x, o, sd] of [[-29.6, { h: 8.0, w: 4.2, floors: 5, body: C.cream }, 317], [-2.8, { h: 8.4, w: 4.2, floors: 5, body: C.sienna }, 319]])
    pop(L, PZ(o, sd), { x, z: -9.2, layer: 7.4, size: 0.9 });
  // the Galleria's arch
  const ga = pop(R, card(...galleria(), { seed: 321, ppu: 32 }), { x: 12.8, z: -9.4, layer: 7.5, size: 0.9 });
  K.delight(ga, (p) => K.bursts.spawn(p.world(0, 4.4, 0.4), { count: 20, colors: [C.glass, '#f6efe0', C.gold], speed: [0.7, 1.5] }), 'sparkle');
  // the middle row: restaurants on the ground floors; a waiter comes out with a plate when one is clicked
  const shops = [[L, -29.4, { h: 6.4, w: 4.2, floors: 3, body: C.ochre, shop: 'TRATTORIA', awn: '#7a2e34' }, 331], [L, -2.8, { h: 6.0, w: 4.0, floors: 3, body: C.rose, shop: 'CAFFÈ', awn: '#3f5a48' }, 333],
    [R, 3.0, { h: 6.2, w: 4.0, floors: 3, body: C.cream, shop: 'OSTERIA', awn: '#3f5a48' }, 335], [R, 21.0, { h: 6.6, w: 4.2, floors: 3, body: C.ochre, shop: 'RISTORANTE', awn: '#7a2e34' }, 337],
    [R, 25.4, { h: 6.0, w: 4.0, floors: 3, body: C.sienna, shop: 'PASTICCERIA', awn: '#c9a0a8' }, 339], [R, 29.6, { h: 6.4, w: 4.0, floors: 3, body: C.cream, shop: 'BAR', awn: '#7a2e34' }, 341]];
  for (const [side, x, o, sd] of shops) {
    const sp = pop(side, PZ(o, sd), { x, z: -6.2, layer: 5.6 });
    const wt = pop(side, card(...waiter(), { seed: sd + 1, ppu: 90 }), { x: x + (side < 0 ? 1.4 : -1.4), z: -3.9, layer: 4.2, size: 0.15 });
    let shown = 0;
    K.delight(sp, () => { if (!K.isUp()) return; shown = 6; wt.h.set(1, 0); K.bursts.spawn(wt.world(1.0, 2.2, 0.2), { count: 8, colors: ['#f6f2ea', '#e0a040'], speed: [0.3, 0.7], upBoost: 0.5 }); }, 'yum');
    K.onStep((t, dt) => { if (!K.isUp()) shown = 0; if (shown > 0) shown -= dt; if (shown <= 0 && wt.h.open !== 0) wt.h.set(0, 0); wt.node.visible = shown > 0 || wt.h.p > 0.03; });
  }
  // the piazza: the statue, lamps, a news kiosk, people, pigeons that scatter and settle
  const st = pop(L, card(...statue(), { seed: 343, ppu: 44 }), { x: -15.6, z: -3.6, layer: 4.0, size: 0.6 });
  K.delight(st, (p) => K.bursts.spawn(p.world(1.8, 5.4, 0.3), { count: 14, colors: ['#9a9ea6', '#f4f2ec'], speed: [0.6, 1.3], upBoost: 0.6 }), 'birds');
  pop(L, card(...kiosk(), { seed: 345, ppu: 44 }), { x: -26.2, z: -2.4, layer: 3.4, size: 0.3 });
  for (const [side, x, z] of [[L, -23.4, -1.6], [L, -7.8, -1.6], [L, -15.6, 2.6], [R, 6.4, -1.2], [R, 19.2, -1.2], [R, 31.0, -1.2]])
    K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.4 }), { x, z, layer: 2.6, size: 0.25 }));
  for (const [side, x, z, i] of [[L, -28.6, 0.4, 3], [L, -21.0, -0.8, 6], [L, -18.8, 2.4, 1], [L, -11.4, -0.4, 4], [L, -9.4, 3.0, 2], [L, -4.4, 0.8, 7],
    [R, 8.8, -1.6, 5], [R, 16.6, -1.8, 0], [R, 23.4, -1.4, 8], [R, 28.0, -1.6, 2]])
    pop(side, card(...person(rnd, i), { seed: 80 + i + (side > 0 ? 20 : 0) + Math.round(z * 3), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  const birds = [];
  for (let i = 0; i < 14; i++) {
    const x = -29 + rnd() * 26, z = -1.2 + rnd() * 5.0;
    if (Math.abs(x + 15.6) < 2.6 && z < -0.4) continue;
    const b = pop(L, card(...pigeon(rnd() < 0.7 ? '#9a9ea6' : '#b8b2aa'), { seed: 400 + i, ppu: 120 }), { x, z, layer: 1.2, size: 0.08 });
    if (rnd() < 0.5) b.node.scale.x = -1;
    birds.push({ b, x, fly: 0, ph: rnd() * 6, cool: 0 });
  }
  const scatter = (near) => { for (const q of birds) if (near == null || Math.abs(q.x - near) < 5) { if (q.fly <= 0) q.fly = 1; } };
  for (const q of birds) K.delight(q.b, () => scatter(q.x), 'birds');
  K.onStep((t, dt) => {
    const H = K.hero && K.hero();
    if (H && K.isUp() && H.moving && H.x < 0) for (const q of birds) if (Math.abs(q.x - H.x) < 2.6 && q.fly <= 0 && q.cool <= 0) { q.fly = 1; q.cool = 4; }
    for (const q of birds) {
      q.cool = Math.max(0, q.cool - dt);
      let y = q.b.base, dx = 0;
      if (q.fly > 0) { q.fly = Math.max(0, q.fly - dt * 0.33); const u = 1 - q.fly, arc = Math.sin(u * Math.PI); y += arc * 4.2; dx = arc * 2.4 * (q.ph > 3 ? 1 : -1); q.b.node.rotation.z = Math.sin(t * 30) * 0.25 * arc; }
      else { y += Math.max(0, Math.sin(t * 3 + q.ph)) * 0.04; q.b.node.rotation.z = Math.sin(t * 2.2 + q.ph) > 0.9 ? 0.25 : 0; }   // pecking
      q.b.h.group.position.y = y; q.b.h.group.position.x = q.x + dx;
    }
  });
  // café tables in front of the restaurants
  for (const [side, x, col] of [[L, -28.6, '#f4efe4'], [L, -4.0, '#7a2e34'], [R, 2.6, '#f4efe4'], [R, 20.6, '#7a2e34'], [R, 24.6, '#f4efe4'], [R, 29.4, '#3f5a48']])
    pop(side, card(...cafeTable(col), { seed: Math.round(x * 9) & 255, ppu: 60 }), { x, z: -3.0, layer: 3, size: 0.3, sway: 0.2 });
  // plane trees at the page ends, citrus trees in pots by the restaurants
  for (const [side, x, z, sd] of [[L, -31.0, -0.4, 361], [R, 1.6, -0.6, 363], [R, 31.0, 0.0, 365]]) {
    const r = P2.rng(sd); pop(side, cross(...roundTree(r, { col: '#7d9156', h: 5.4, r: 1.5 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.3 });
  }
  for (const [side, x, sd] of [[L, -24.6, 371], [L, -6.6, 373], [R, 5.6, 375], [R, 18.4, 377], [R, 27.4, 379]])
    pop(side, card(...citrus(P2.rng(sd)), { seed: sd, ppu: 60 }), { x, z: -2.0, layer: 2.4, size: 0.25, sway: 0.3 });
  // the orange tram on the right page's rails; a click rings it and it hurries. Cars use the near lane.
  const tr = pop(R, card(...tram(), { seed: 381, ppu: 40 }), { x: 6, z: 1.55, layer: 2.4, size: 0.3 });
  let tv = 1, tu = 0;
  K.delight(tr, (p) => { tv = 2.6; K.bursts.spawn(p.world(0, 3.4, 0.3), { count: 14, colors: [C.tram, '#f6efe0'], speed: [0.6, 1.3] }); }, 'tram');
  K.onStep((t, dt) => {
    if (tr.h.p < 0.95 || !K.isUp()) return;
    tv += (1 - tv) * dt * 0.5; tu += dt * tv;
    const period = 18, k = (tu % period) / period, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
    tr.h.group.position.x = 5.4 + (26.6 - 5.4) * e;
  });
  const fleet = [{ col: '#f1e6d2', kind: 'sedan' }, { col: '#7a2e34', kind: 'kei' }, { col: '#3f5a48', kind: 'sedan' }, { col: '#e6c38e', kind: 'taxi' }, { col: '#d8d2c6', kind: 'van' }, { col: '#2e2a2c', kind: 'sedan' }];
  traffic(K, R, [{ z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { seed: 391 });
  // the good-luck spin on the bull: she heels round left, right, left, right with a sparkle
  let spin = -1, spunAt = null;
  K.onStep((t, dt) => {
    const H = K.hero && K.hero(); if (!H || !K.isUp()) { spin = -1; spunAt = null; return; }
    const on = Math.abs(H.x - BULL.x) < BULL.w / 2;
    if (!on) spunAt = null;
    if (on && !H.moving && spin < 0 && spunAt == null) { spin = 0; spunAt = H.x; H.stop(); if (K.familyHold) K.familyHold(1.4); K.bursts.spawn(new K.V3(BULL.x, 0.6, 9.3), { count: 18, colors: ['#f6e8b0', '#f6efe0', '#4f6f9a'], speed: [0.6, 1.3], upBoost: 0.8 }); }
    if (spin >= 0) {
      const n = Math.floor(spin / 0.22); spin += dt; const m = Math.floor(spin / 0.22);
      if (m !== n && m <= 4) { H.facing = -H.facing; H.flip = 0.18; for (const f of (K.family ? K.family() : [])) { f.facing = -f.facing; f.flip = 0.18; } }   // her family spins with her
      if (spin > 1.1) { spin = -1; K.bursts.spawn(new K.V3(H.x, 4.2, 9.3), { count: 22, colors: [C.gold, '#fff6d8', '#f6efe0'], speed: [0.7, 1.5], upBoost: 0.6 }); }
    }
  });
  // the kerb: citrus pots, box bushes, grass
  for (const [s, x] of [[L, -29.8], [L, -18.0], [L, -6.0], [R, 3.6], [R, 18.0], [R, 30.0]]) pop(s, K.layered(bush(rnd, '#5e7a4a'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x] of [[L, -24.0], [L, -12.6], [L, -2.4], [R, 8.6], [R, 23.0], [R, 27.0]]) pop(s, card(...pot(rnd, '#d9607a'), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -15.0], [R, 6.2], [R, 15.6], [R, 21.0]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
}
