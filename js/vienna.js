// Vienna, Wien: midday, fresh and light. On the left page St. Stephen's Cathedral rises with its zig-zag tiled roof and
// tall south spire, flanked by Gründerzeit apartments and an art museum. Click the museum and a gold cut-paper
// interpretation of Klimt's "The Kiss" (public domain) pops forward. On the right page the Belvedere's green copper
// roofs face the Danube Canal, and the Riesenrad turns slowly at the back; click it and it spins a quick turn.
// Coffee houses, a Fiaker carriage, cars, topiary and sparrows fill the street. The hero carries museum tickets.
import * as THREE from 'three';
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft, sparrow } from './tainan.js';
import { roundTree, traffic } from './common.js';
import { townhouse, cafe, cafeTable, lamp, river, boat } from './budapest.js';

const D = P2.draw2;
export const C = {
  stone: '#d8cbb0', stoneD: '#bba98a', stoneL: '#e9dfca', roofY: '#e0b84a', roofG: '#4f7a5a', roofK: '#2e3030', roofW: '#f1ebde',
  copper: '#86a898', copperD: '#5f8474', palace: '#f2ece0', palaceD: '#d9cfbd', steel: '#7c8884', steelD: '#5a6662', cabin: '#b8473a',
  gold: '#c9a44a', goldD: '#9c7a2e', goldL: '#e6cc7a', road: '#c2b8aa', win: '#56606a', ink: '#2e2420',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const gothic = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h - w * 0.6); D.poly(g, [[x - w / 2, y + h - w * 0.6], [x + w / 2, y + h - w * 0.6], [x, y + h]]); };
const arch = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h - w / 2); D.ell(g, x, y + h - w / 2, w / 2, w / 2); };

// ---- the ground: a street, a centre line, two crossings -------------------------------------------------------------
export function groundVienna(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 91 : 93);
  g.fillStyle = P2.rgba(C.road, 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#b0a698' : '#d2cabe', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#f2ece0', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  g.fillStyle = P2.rgba('#f2ece0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.5), 1.2 * ppu, 0.1 * ppu);
  const zebra = (xa, xb) => { g.fillStyle = P2.rgba('#f6f2ea', 0.95); for (let z = 0.7; z < 4.4; z += 0.55) g.fillRect(X(xa), Z(z), (xb - xa) * ppu, 0.3 * ppu); };
  if (side < 0) zebra(-12.5, -9.5); else zebra(13.0, 16.0);
}

// ---- far: the Vienna Woods; pale rooftops ---------------------------------------------------------------------------
export function woods(rnd) {
  const prof = (h0, ph) => { const p = [[15, 0]]; for (let i = 0; i <= 44; i++) { const t = i / 44, x = 15 - t * 30; p.push([x, h0 * (0.7 + 0.18 * Math.sin(t * 5 + ph) + 0.08 * Math.sin(t * 13 + ph))]); } p.push([-15, 0]); return p; };
  const paint = (col) => (P) => { P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.08), 0); P.felt(0.35);
    P.layer((g) => { const { box } = P; for (let i = 0; i < 34; i++) P2.fillLeaf(g, box.x0 + rnd() * box.w, box.y0 + rnd() * box.h * 0.8, 0.5, rnd() * 6.28, 0.5); }, P2.shade(col, 0.14), { depth: 0.5 }); P.innerShade('#2e3a2a', { alpha: 0.18, blurPx: 8 }); };
  return [{ pts: prof(4.4, 0.8), paint: paint('#a9b892'), z: 0 }, { pts: prof(2.8, 2.6), paint: paint('#94a67c'), z: 0.35 }];
}
export function roofline(rnd, seed = 7) {
  const row = (h0, sd) => { const r = P2.rng(sd), p = [[15, 0]]; let x = 15; while (x > -15) { const w = 1.8 + r() * 2.2, h = h0 * (0.65 + r() * 0.45); p.push([x, h], [x - w * 0.2, h + 0.6], [x - w * 0.8, h + 0.6], [Math.max(-15, x - w), h]); x -= w; } p.push([-15, 0]); return p; };
  const flat = (col, dot) => (P) => { P.fill(col); P.felt(0.3); P.marks('window', { color: dot, alpha: 0.3, size: 0.16, density: 0.45 }); P.innerShade('#4a4a50', { alpha: 0.15, blurPx: 8 }); };
  return [{ pts: row(4.8, seed), paint: flat('#ddd6c8', '#f6f2ea'), z: 0 }, { pts: row(3.4, seed + 4), paint: flat('#cfc8bc', '#efeae2'), z: 0.35 }];
}

// ---- St. Stephen's Cathedral: the zig-zag roof, the south spire, the north tower's cap ----------------------------
export const cathedral = () => piece((g, ink) => {
  // the north tower stump with its Renaissance cap
  g.fillStyle = ink(C.stone); D.rect(g, -7.4, 0, 2.3, 6.6);
  g.fillStyle = ink(C.copper); D.ell(g, -6.25, 6.9, 1.0, 0.75); D.rect(g, -6.4, 7.4, 0.3, 0.6); D.ell(g, -6.25, 8.15, 0.22, 0.22);
  g.fillStyle = ink(C.win, 'print'); gothic(g, -6.25, 3.6, 0.6, 2.0); gothic(g, -6.25, 1.0, 0.5, 1.6);
  // the nave walls with buttress pinnacles
  g.fillStyle = ink(C.stone); D.rect(g, -5.3, 0, 9.3, 4.3);
  g.fillStyle = ink(C.stoneD); for (let x = -4.9; x < 3.9; x += 1.45) { D.rect(g, x - 0.16, 0, 0.32, 4.6); D.poly(g, [[x - 0.16, 4.6], [x + 0.16, 4.6], [x, 5.2]]); }
  g.fillStyle = ink(C.win, 'print'); for (let x = -4.2; x < 3.6; x += 1.45) gothic(g, x, 1.0, 0.55, 2.6);
  // the great roof: chevrons of yellow, green, black and white tiles
  const roof = [[-5.5, 4.3], [4.2, 4.3], [3.5, 9.6], [-4.8, 9.6]];
  g.fillStyle = ink(C.roofY); D.poly(g, roof);
  const cols = [C.roofG, C.roofK, C.roofW, C.roofG, '#c9743a'];
  for (let k = 0, y = 4.65; y < 9.3; y += 0.58, k++) {
    const t = (y - 4.3) / 5.3, xa = -5.5 + t * 0.7 + 0.15, xb = 4.2 - t * 0.7 - 0.15, top = [], bot = [];
    for (let x = xa, i = 0; x <= xb + 1e-6; x += 0.35, i++) { const dy = (i % 2) * 0.24; top.push([x, y + dy + 0.13]); bot.push([x, y + dy - 0.13]); }
    g.fillStyle = ink(cols[k % cols.length], 'print'); D.poly(g, [...top, ...bot.reverse()]);
  }
  g.fillStyle = ink(C.stoneD); D.rect(g, -4.9, 9.5, 8.5, 0.18);
  // the south tower: square stages narrowing into the spire, crockets along it
  g.fillStyle = ink(C.stone); D.poly(g, [[3.9, 0], [6.7, 0], [6.5, 5.0], [6.2, 7.4], [5.9, 9.0], [5.3, 14.6], [4.7, 9.0], [4.4, 7.4], [4.1, 5.0]]);
  g.fillStyle = ink(C.stoneD, 'print'); for (let y = 7.6; y < 14.2; y += 0.55) { const w = (14.6 - y) / 7.0 * 0.7; D.rect(g, 5.3 - w - 0.1, y, 0.14, 0.1); D.rect(g, 5.3 + w - 0.04, y, 0.14, 0.1); }
  g.fillStyle = ink(C.win, 'print'); gothic(g, 5.3, 1.2, 0.7, 2.6); gothic(g, 5.3, 4.6, 0.5, 2.2); gothic(g, 5.3, 7.6, 0.3, 1.4);
  for (const x of [3.95, 6.65]) { g.fillStyle = ink(C.stoneD); D.poly(g, [[x - 0.16, 4.9], [x + 0.16, 4.9], [x, 6.4]]); }
  g.fillStyle = ink(C.gold); D.rect(g, 5.26, 14.5, 0.08, 0.45); D.rect(g, 5.12, 14.72, 0.36, 0.06);
  g.fillStyle = ink('#5a4a3e', 'print'); gothic(g, -1.0, 0, 1.1, 1.8);                                                     // the door
}, 15.0, 15.1, 30, 'st stephen cathedral');

// ---- the Riesenrad: an A-frame, a wheel that turns, red cabins that stay hanging ----------------------------------
export const WHEEL_R = 5.2, HUB_Y = 6.0;
export const wheelFrame = () => piece((g, ink) => {
  g.fillStyle = ink(C.steelD);
  for (const s of [-1, 1]) { D.poly(g, [[s * 4.4 - 0.25, 0], [s * 4.4 + 0.25, 0], [s * 0.35, HUB_Y + 0.25], [s * 0.05, HUB_Y + 0.25]]); D.poly(g, [[s * 2.6 - 0.2, 0], [s * 2.6 + 0.2, 0], [s * 0.3, HUB_Y], [s * 0.1, HUB_Y]]); }
  g.fillStyle = ink(C.steel); D.rect(g, -0.4, HUB_Y - 0.1, 0.8, 0.5);
  g.fillStyle = ink('#e8dcc4'); D.rect(g, -5.2, 0, 10.4, 1.4, 0.06);                                                         // the station below
  g.fillStyle = ink(C.cabin, 'print'); D.rect(g, -5.2, 1.15, 10.4, 0.25);
  g.fillStyle = ink(C.win, 'print'); for (let x = -4.6; x < 4.7; x += 1.1) D.rect(g, x, 0.3, 0.6, 0.65);
}, 10.8, HUB_Y + 0.5, 30, 'riesenrad frame');
export function wheel() {
  const R = WHEEL_R, N = 15, spokes = 30;
  const draw = (g, ink) => {
    g.fillStyle = ink(C.steel); D.ell(g, 0, R, R, R);
    g.fillStyle = ink(C.steelD, 'print'); D.ell(g, 0, R, 0.5, 0.5);
    g.fillStyle = ink(C.steelD, 'print'); for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; D.ell(g, Math.cos(a) * (R - 0.1), R + Math.sin(a) * (R - 0.1), 0.12, 0.12); }
  };
  const [pts, paint] = piece(draw, 2 * R + 0.4, 2 * R + 0.2, 26, 'riesenrad wheel');
  const holes = [], seg = (r0, r1, a0, a1) => { const p = []; for (let i = 0; i <= 4; i++) { const a = a0 + (a1 - a0) * i / 4; p.push([Math.cos(a) * r1, R + Math.sin(a) * r1]); } for (let i = 4; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 4; p.push([Math.cos(a) * r0, R + Math.sin(a) * r0]); } return p; };
  for (let k = 0; k < spokes; k++) {
    const a0 = k / spokes * Math.PI * 2, a1 = (k + 1) / spokes * Math.PI * 2, gIn = 0.07 / 1.2, gOut = 0.07 / (R - 0.4);
    holes.push(seg(0.75, R * 0.62 - 0.07, a0 + gIn * 1.8, a1 - gIn * 1.8));
    holes.push(seg(R * 0.62 + 0.09, R - 0.36, a0 + gOut * 1.6, a1 - gOut * 1.6));
  }
  return { pts, paint, holes };
}
export const cabin = () => piece((g, ink) => {
  g.fillStyle = ink(C.steelD); D.rect(g, -0.05, 0.75, 0.1, 0.35);
  g.fillStyle = ink(C.cabin); D.rect(g, -0.42, 0, 0.84, 0.8, 0.08);
  g.fillStyle = ink('#f1ebde', 'print'); D.rect(g, -0.32, 0.36, 0.64, 0.3);
  g.fillStyle = ink('#8a3428', 'print'); D.rect(g, -0.42, 0.66, 0.84, 0.08);
}, 1.0, 1.15, 80, 'cabin');

// ---- the Belvedere: a long baroque front with green copper roofs --------------------------------------------------
export const belvedere = () => piece((g, ink) => {
  g.fillStyle = ink(C.palace); D.rect(g, -7.0, 0, 14.0, 3.6);
  for (const [cx, w, h] of [[-6.2, 1.6, 4.4], [6.2, 1.6, 4.4], [-3.4, 1.4, 4.0], [3.4, 1.4, 4.0]]) { g.fillStyle = ink(C.palace); D.rect(g, cx - w / 2, 0, w, h);
    g.fillStyle = ink(C.copper); g.beginPath(); g.moveTo(cx - w / 2 - 0.1, h); g.quadraticCurveTo(cx - w / 2, h + 1.1, cx, h + 1.3); g.quadraticCurveTo(cx + w / 2, h + 1.1, cx + w / 2 + 0.1, h); g.closePath(); g.fill(); }
  g.fillStyle = ink(C.copper); D.poly(g, [[-7.1, 3.55], [7.1, 3.55], [6.8, 4.1], [-6.8, 4.1]]);
  // the central pavilion: a tall rounded copper roof and a pediment
  g.fillStyle = ink(C.palace); D.rect(g, -2.0, 0, 4.0, 4.8);
  g.fillStyle = ink(C.copper); g.beginPath(); g.moveTo(-2.15, 4.8); g.bezierCurveTo(-2.1, 6.4, -0.8, 6.8, 0, 6.9); g.bezierCurveTo(0.8, 6.8, 2.1, 6.4, 2.15, 4.8); g.closePath(); g.fill();
  g.fillStyle = ink(C.copperD, 'print'); for (const x of [-1.2, 0, 1.2]) D.rect(g, x - 0.04, 4.9, 0.08, 1.6 - Math.abs(x) * 0.4);
  g.fillStyle = ink(C.palace); D.poly(g, [[-1.6, 4.7], [1.6, 4.7], [0, 5.5]]);
  g.fillStyle = ink(C.gold); D.ell(g, 0, 7.05, 0.15, 0.15);
  g.fillStyle = ink(C.palaceD, 'print'); D.rect(g, -7.0, 1.6, 14.0, 0.1); for (let x = -6.6; x < 6.7; x += 0.8) D.rect(g, x - 0.05, 0, 0.1, 3.5);
  g.fillStyle = ink(C.win, 'print'); for (let x = -6.2; x < 6.3; x += 0.8) { if (Math.abs(x) < 0.9) continue; arch(g, x + 0.4, 0.4, 0.32, 0.9); D.rect(g, x + 0.26, 2.0, 0.28, 0.8); }
  g.fillStyle = ink('#5a4a3e', 'print'); arch(g, 0, 0, 0.9, 1.6); for (const x of [-1.2, 1.2]) arch(g, x, 2.2, 0.5, 1.4);
}, 14.6, 7.3, 30, 'belvedere');

// ---- the art museum, and "The Kiss" that pops out of it --------------------------------------------------------------
export const museum = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.stoneL); D.rect(g, -3.6, 0, 7.2, 5.0);
  g.fillStyle = ink(C.stoneL); D.poly(g, [[-3.0, 5.0], [3.0, 5.0], [0, 6.2]]);
  g.fillStyle = ink(P2.shade(C.stoneL, -0.12), 'print'); D.poly(g, [[-2.5, 5.1], [2.5, 5.1], [0, 5.95]]); D.rect(g, -3.6, 4.0, 7.2, 0.14);
  for (const x of [-2.6, -1.3, 1.3, 2.6]) { g.fillStyle = ink('#f4efe4'); D.rect(g, x - 0.22, 0.4, 0.44, 3.6); }
  g.fillStyle = ink('#5a4a3e', 'print'); D.rect(g, -0.7, 0, 1.4, 2.2);
  g.fillStyle = ink(C.stoneD); D.rect(g, -3.8, 0, 7.6, 0.4);
  g.fillStyle = ink(C.gold); D.rect(g, -0.85, 2.4, 1.7, 1.5, 0.04);                                                          // the banner
  g.fillStyle = ink(C.goldD, 'print'); D.poly(g, [[-0.4, 2.55], [0.4, 2.55], [0.25, 3.55], [-0.25, 3.55]]);
  g.fillStyle = ink('#f6efe0', 'print'); for (let i = 0; i < 5; i++) D.rect(g, -0.3 + (i % 3) * 0.2, 2.75 + Math.floor(i / 2) * 0.25, 0.1, 0.14);
}, 8.0, 6.3, 34, 'museum'), (P) => printText(P, 'MUSEUM', 0, 4.5, { size: 0.42, color: '#5a4a3e', weight: '600' }));
export const kiss = () => piece((g, ink) => {
  g.fillStyle = ink(C.goldD); D.rect(g, -1.75, 0, 3.5, 3.9, 0.06);                                                       // the frame
  g.fillStyle = ink(C.goldL); D.rect(g, -1.55, 0.2, 3.1, 3.5);
  const r = P2.rng(1908);
  g.fillStyle = ink(C.gold, 'print'); for (let i = 0; i < 60; i++) D.rect(g, -1.5 + r() * 3.0, 0.25 + r() * 3.4, 0.05, 0.05);   // gold flecks
  g.fillStyle = ink('#8a9a4a'); D.poly(g, [[-1.55, 0.2], [0.6, 0.2], [0.2, 0.75], [-1.55, 0.95]]);                         // the meadow
  g.fillStyle = ink('#e27a8a', 'print'); for (let i = 0; i < 14; i++) D.ell(g, -1.4 + r() * 1.7, 0.3 + r() * 0.5, 0.05, 0.05);
  g.fillStyle = ink(C.gold); g.beginPath(); g.moveTo(-0.9, 0.55); g.bezierCurveTo(-1.1, 1.8, -0.6, 3.0, 0.1, 3.35); g.bezierCurveTo(0.7, 3.1, 1.05, 2.2, 0.8, 0.9); g.lineTo(0.3, 0.5); g.closePath(); g.fill();   // the cloak
  g.fillStyle = ink(C.ink, 'print'); for (let i = 0; i < 9; i++) D.rect(g, -0.2 + (i % 3) * 0.28, 1.4 + Math.floor(i / 3) * 0.55, 0.14, 0.32);   // his black rectangles
  g.fillStyle = ink('#f6efe0', 'print'); for (let i = 0; i < 6; i++) D.rect(g, 0.0 + (i % 2) * 0.4, 1.15 + Math.floor(i / 2) * 0.7, 0.1, 0.22);
  for (const [x, y, c] of [[-0.55, 1.2, '#d84a3a'], [-0.7, 1.8, '#5f8a9a'], [-0.45, 2.3, '#e27a8a'], [-0.75, 1.0, '#f0c04a'], [-0.5, 1.6, '#f6efe0']]) { g.fillStyle = ink(c, 'print'); D.ell(g, x, y, 0.1, 0.1); }   // her circles
  g.fillStyle = ink('#f0cfb0'); D.ell(g, -0.25, 2.95, 0.22, 0.25); D.ell(g, 0.25, 3.15, 0.2, 0.24);                            // the faces
  g.fillStyle = ink('#3a2a1c'); D.ell(g, 0.32, 3.36, 0.2, 0.12);
  g.fillStyle = ink('#c94a2a', 'print'); for (const [x, y] of [[-0.42, 3.12], [-0.25, 3.2], [-0.08, 3.12]]) D.ell(g, x, y, 0.06, 0.06);
  g.fillStyle = ink('#5f8a4a', 'print'); for (const [x, y] of [[0.2, 3.42], [0.42, 3.38]]) D.ell(g, x, y, 0.06, 0.04);
}, 3.7, 4.0, 70, 'the kiss');

// ---- the street: a Fiaker, topiary, the hero's tickets ---------------------------------------------------------
export function fiaker(dir = 1) {
  const s = dir, P = (pts) => pts.map(([x, y]) => [x * s, y]);
  return piece((g, ink) => {
    // the carriage: black body, folded hood, red wheels; the driver on the box
    g.fillStyle = ink('#2e3432'); D.poly(g, P([[-3.0, 0.9], [-0.5, 0.9], [-0.3, 1.5], [-0.9, 2.0], [-2.6, 2.0], [-3.1, 1.5]]));
    g.fillStyle = ink('#3e4a44'); D.poly(g, P([[-3.1, 1.95], [-2.0, 1.95], [-2.4, 2.75], [-3.0, 2.6]]));
    g.fillStyle = ink('#9a3a2e'); for (const [x, r] of [[-2.5, 0.62], [-0.8, 0.48]]) D.ell(g, x * s, r, r, r);
    g.fillStyle = ink('#e6cc7a', 'print'); for (const [x, r] of [[-2.5, 0.62], [-0.8, 0.48]]) D.ell(g, x * s, r, r * 0.25, r * 0.25);
    g.fillStyle = ink('#2e3432'); D.rect(g, Math.min(-0.9 * s, -0.4 * s), 2.0, 0.5, 0.12);
    g.fillStyle = ink('#5a4a3e'); D.rect(g, (-0.75 * s) - 0.18, 2.1, 0.36, 0.7, 0.08); g.fillStyle = ink('#f0cfb0'); D.ell(g, -0.75 * s, 3.0, 0.18, 0.2);
    g.fillStyle = ink('#1e1a18'); D.rect(g, -0.75 * s - 0.2, 3.12, 0.4, 0.06); D.rect(g, -0.75 * s - 0.12, 3.15, 0.24, 0.24);   // the bowler hat
    // the shafts and the horse
    g.fillStyle = ink('#2e3432'); D.poly(g, P([[-0.5, 1.15], [1.0, 1.55], [1.0, 1.65], [-0.5, 1.3]]));
    g.fillStyle = ink('#4a3426');
    for (const x of [1.0, 1.3, 2.15, 2.45]) D.rect(g, x * s - 0.08, 0, 0.16, 1.45);                                          // legs
    D.ell(g, 1.75 * s, 1.72, 1.0, 0.5);                                                                                       // body
    D.poly(g, P([[2.3, 1.85], [2.55, 2.55], [2.95, 2.6], [2.75, 1.75]]));                                                     // neck
    D.poly(g, P([[2.55, 2.75], [3.0, 2.85], [3.4, 2.35], [3.3, 2.2], [2.75, 2.35]]));                                         // head
    D.poly(g, P([[2.62, 2.82], [2.72, 3.05], [2.8, 2.82]]));                                                                  // ear
    D.poly(g, P([[0.8, 1.95], [0.5, 1.0], [0.72, 1.0], [0.92, 1.75]]));                                                       // tail
    g.fillStyle = ink('#2a1c14', 'print'); D.poly(g, P([[2.35, 1.95], [2.55, 2.7], [2.7, 2.72], [2.5, 1.9]]));                // mane
    g.fillStyle = ink('#1a120c', 'print'); D.ell(g, 3.0 * s, 2.62, 0.04, 0.04);
    g.fillStyle = ink('#2a1c14', 'print'); for (const x of [1.0, 1.3, 2.15, 2.45]) D.rect(g, x * s - 0.08, 0, 0.16, 0.18);   // hooves
    g.fillStyle = ink('#f6efe0', 'print'); D.rect(g, Math.min(1.2 * s, 2.2 * s), 1.72, 1.0, 0.07);                            // the harness
  }, 6.8, 3.5, 44, 'fiaker');
}
export const topiary = (rnd, col = '#5e7a4a') => piece((g, ink) => {
  g.fillStyle = ink('#6a4a38'); D.rect(g, -0.08, 0.6, 0.16, 0.5);
  g.fillStyle = ink(col); D.poly(g, [[-0.55, 0.95], [0.55, 0.95], [0, 2.9]]);
  g.fillStyle = ink(P2.shade(col, 0.16), 'print'); for (let i = 0; i < 10; i++) { const y = 1.1 + rnd() * 1.5, w = (2.9 - y) / 1.95 * 0.45; D.ell(g, (rnd() - 0.5) * w, y, 0.1, 0.07); }
  g.fillStyle = ink('#d9cfbd'); D.poly(g, [[-0.45, 0.68], [0.45, 0.68], [0.35, 0], [-0.35, 0]]); D.rect(g, -0.52, 0.6, 1.04, 0.14, 0.04);
}, 1.3, 3.0, 60, 'topiary');
export const tickets = () => piece((g, ink) => {
  g.save(); g.rotate(0.18);
  g.fillStyle = ink('#f1e6cc'); D.rect(g, -0.32, 0.05, 0.62, 0.36, 0.03);
  g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.32, 0.27, 0.62, 0.06); D.rect(g, -0.2, 0.1, 0.06, 0.13);
  g.restore(); g.save(); g.rotate(-0.12);
  g.fillStyle = ink('#f6efe0'); D.rect(g, -0.28, 0.12, 0.62, 0.36, 0.03);
  g.fillStyle = ink('#9a3a2e', 'print'); D.rect(g, -0.28, 0.34, 0.62, 0.06); g.fillStyle = ink(C.goldD, 'print'); for (let i = 0; i < 4; i++) D.rect(g, -0.18 + i * 0.12, 0.18, 0.07, 0.1);
  g.restore();
}, 0.9, 0.75, 180, 'museum tickets');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildVienna(K) {
  const rnd = P2.rng(1897), { pop, card, layered, cross } = K;
  const L = -1, R = 1;
  pop(L, layered(woods(rnd), { seed: 11 }), { x: -16, z: -11.3, layer: 7.9, size: 0.9 });
  pop(R, layered(roofline(rnd), { seed: 13 }), { x: 16, z: -11.3, layer: 7.9, size: 0.9 });
  // St. Stephen's, flanked by tall apartments
  const ct = pop(L, card(...cathedral(), { seed: 21, ppu: 40 }), { x: -15.6, z: -10.6, layer: 7.5, size: 0.9 });
  K.delight(ct, (p) => K.bursts.spawn(p.world(-0.6, 8, 0.4), { count: 30, colors: [C.roofY, C.roofG, C.roofK, C.roofW], speed: [1.0, 2.0] }), 'bell');
  const H = (o, sd) => card(...townhouse(P2.rng(sd), o), { seed: sd });
  for (const [side, x, z, o, sd] of [[L, -28.6, -9.6, { body: '#eee2c8', roof: '#7a6a62', h: 8.6, w: 4.8, floors: 5 }, 101], [L, -3.6, -9.6, { body: '#f0dcc8', roof: '#7a6a62', h: 8.2, w: 4.6, floors: 5 }, 103],
    [R, 2.4, -9.8, { body: '#e8dcc0', roof: '#6f7478', h: 7.6, w: 3.2, floors: 4 }, 105]])
    pop(side, H(o, sd), { x, z, layer: 7.0 });
  // the Belvedere and the Riesenrad, across the canal
  const bv = pop(R, card(...belvedere(), { seed: 23, ppu: 40 }), { x: 10.6, z: -10.4, layer: 7.4, size: 0.9 });
  K.delight(bv, (p) => K.bursts.spawn(p.world(0, 6.5, 0.4), { count: 22, colors: [C.copper, C.palace, C.gold], speed: [0.9, 1.8] }), 'sparkle');
  const WX = 25.0, WZ = -10.0;
  const fr = pop(R, card(...wheelFrame(), { seed: 25, ppu: 40 }), { x: WX, z: WZ - 0.35, layer: 7.6, size: 0.9 });
  const wh = wheel(), spin = new THREE.Group(), outer = new THREE.Group(), wc = card(wh.pts, wh.paint, { seed: 27, ppu: 36, holes: wh.holes });
  wc.position.y = -WHEEL_R; spin.position.y = HUB_Y; spin.add(wc); outer.add(spin);
  const wp = pop(R, outer, { x: WX, z: WZ, layer: 7.7, size: 0.9 });
  const cabins = [];
  for (let k = 0; k < 15; k++) cabins.push(pop(R, card(...cabin(), { seed: 120 + k, ppu: 80 }), { x: WX, z: WZ + 0.3, layer: 7.8, size: 0.2 }));
  let ang = 0, av = 0.06;
  for (const p of [wp, fr]) K.delight(p, () => { av = 1.6; }, 'creak');
  K.onStep((t, dt) => {
    if (K.isUp() && wp.h.p > 0.95) { av += (0.06 - av) * dt * 0.5; ang += av * dt; }
    spin.rotation.z = ang;
    const k = Math.max(0, Math.min(1, wp.h.p));
    cabins.forEach((c, i) => { const a = ang + i / cabins.length * Math.PI * 2, x = Math.cos(a) * (WHEEL_R - 0.1), y = HUB_Y + Math.sin(a) * (WHEEL_R - 0.1) - 1.05;
      c.h.group.position.set(WX + x * k, c.base + Math.max(0, y) * k, WZ + 0.3); });
  });
  // the Danube Canal across the right page, a boat on it
  pop(R, card(...river(31.4, 1.3), { seed: 41 }), { x: 16, z: -8.9, layer: 6.6 });
  const bt = pop(R, card(...boat('#3e5a7a'), { seed: 45, ppu: 46 }), { x: 6, z: -8.45, layer: 6.7, size: 0.3 });
  let bu = 0, bvv = 1;
  K.delight(bt, () => { bvv = 3; }, 'boat');
  K.onStep((t, dt) => { if (bt.h.p < 0.95) return; bvv += (1 - bvv) * dt * 0.4; bu += dt * bvv; const q = (bu % 44) / 44, tri = q < 0.5 ? q * 2 : 2 - q * 2, e = tri * tri * (3 - 2 * tri); bt.h.group.position.x = 4.5 + 24 * e; });
  pop(R, card(...river(31.4, 0.5, true), { seed: 47 }), { x: 16, z: -8.05, layer: 6.8, size: 0.2 });
  // the middle row: Gründerzeit apartments, the museum, coffee houses (the cathedral's front stays low)
  for (const [side, x, o, sd] of [[L, -29.6, { body: '#f2e4cc', roof: '#7a6a62', h: 6.8, w: 3.6, floors: 4 }, 111], [L, -6.6, { body: '#e8d0c4', roof: '#6f7478', h: 6.4, w: 3.6 }, 113],
    [L, -2.6, { body: '#e4e0cc', roof: '#7a6a62', h: 7.2, w: 3.6, floors: 4 }, 115], [R, 3.0, { body: '#f0e0c2', roof: '#6f7478', h: 6.6, w: 3.6 }, 117],
    [R, 6.8, { body: '#dfe2d8', roof: '#7a6a62', h: 6.0, w: 3.6 }, 119], [R, 20.6, { body: '#f2dcc8', roof: '#6f7478', h: 6.2, w: 3.6 }, 121], [R, 29.8, { body: '#e8dcc0', roof: '#7a6a62', h: 6.8, w: 3.4, floors: 4 }, 123]])
    pop(side, H(o, sd), { x, z: -5.2, layer: 4.8 });
  const mu = pop(L, card(...museum(), { seed: 51, ppu: 40 }), { x: -23.6, z: -5.0, layer: 4.9 });
  const ks = pop(L, card(...kiss(), { seed: 53, ppu: 70 }), { x: -23.6, z: -3.4, layer: 4.2, size: 0.25 });
  let shown = false;
  const showKiss = () => { if (!K.isUp()) return; shown = true; ks.h.set(1, 0); K.bursts.spawn(ks.world(0, 2.2, 0.5), { count: 34, colors: [C.gold, C.goldL, '#f6efe0', C.goldD], speed: [0.8, 1.8], upBoost: 0.4 }); };
  K.delight(mu, showKiss, 'sparkle'); K.delight(ks, showKiss, 'sparkle');
  K.onStep(() => { if (!K.isUp()) shown = false; if (!shown && ks.h.open !== 0) ks.h.set(0, 0); ks.node.visible = shown || ks.h.p > 0.03; });   // hidden while folded away
  for (const [side, x, o, sd] of [[L, -15.6, { body: '#f1e6d0', awn: '#9a3a2e', name: 'CAFÉ', w: 5.2 }, 131], [R, 11.6, { body: '#ece4d0', awn: '#4f7a5a', name: 'KAFFEEHAUS', w: 5.6 }, 133],
    [R, 16.4, { body: '#f2e2d6', awn: '#c9a44a', name: 'KONDITOREI', w: 5.2 }, 135], [R, 25.2, { body: '#e2e6e0', awn: '#5f7a9a', name: 'CAFÉ' }, 137]])
    pop(side, card(...cafe(P2.rng(sd), o), { seed: sd }), { x, z: -4.4, layer: 4.4, sway: 0.15 });
  // the front row: café tables, lamps, trees, topiary, people
  for (const [side, x, col] of [[L, -18.4, '#9a3a2e'], [L, -12.8, '#f1e6d0'], [R, 10.0, '#4f7a5a'], [R, 14.6, '#c9a44a'], [R, 18.4, '#f1e6d0'], [R, 23.6, '#5f7a9a']])
    pop(side, card(...cafeTable(col), { seed: Math.round(x * 9) & 255, ppu: 60 }), { x, z: -2.0, layer: 3, size: 0.3, sway: 0.2 });
  for (const [side, x] of [[L, -27.6], [L, -9.2], [L, -1.2], [R, 5.0], [R, 21.4], [R, 28.2]]) K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.4 }), { x, z: -0.4, layer: 2.6, size: 0.25 }));
  for (const [side, x, z, sd] of [[L, -30.4, -0.9, 141], [L, -18.8, -0.6, 143], [L, -5.2, -0.8, 145], [R, 2.2, -0.7, 147], [R, 8.4, -0.9, 149], [R, 26.4, -0.7, 151], [R, 30.6, -0.6, 153]]) {
    const r = P2.rng(sd); pop(side, cross(...roundTree(r, { col: sd % 4 === 1 ? '#6f8f4a' : '#7d9156', h: 4.2 + r() * 0.8, r: 1.3 + r() * 0.35 }), { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.35 });
  }
  for (const [side, x] of [[L, -26.6], [L, -20.6], [L, -11.0], [R, 12.4], [R, 19.6]]) pop(side, card(...topiary(P2.rng(Math.round(x * 3) & 255)), { seed: Math.round(x * 3) & 255, ppu: 60 }), { x, z: -1.2, layer: 2.7, size: 0.25 });
  for (const [side, x, z, i] of [[L, -28.8, -1.4, 2], [L, -16.6, -1.6, 4], [L, -7.6, -1.4, 1], [L, -3.4, -1.2, 5], [R, 6.4, -1.4, 3], [R, 15.8, -1.4, 0], [R, 22.6, -1.2, 6], [R, 29.0, -1.4, 7]])
    pop(side, card(...person(rnd, i), { seed: 70 + i + (side > 0 ? 20 : 0), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  // a Fiaker clip-clops along the left page's far lane; it folds into the page at the end and rises again
  const fk = pop(L, card(...fiaker(-1), { seed: 61, ppu: 44 }), { x: -4, z: 1.6, layer: 2.4, size: 0.3 });
  const F0 = -3.6, F1 = -28.6;
  let fu = 0, fv = 1.5, fstate = 'drive';
  K.delight(fk, (p) => { fv = 3.2; K.bursts.spawn(p.world(0, 2.6, 0.3), { count: 12, colors: ['#e6cc7a', '#f6efe0'], speed: [0.5, 1.1] }); }, 'horse');
  K.onStep((t, dt) => {
    if (!K.isUp()) return;
    if (fstate === 'drive') { if (fk.h.p < 0.9) return; fv += (1.5 - fv) * dt * 0.5; fu += fv * dt; if (fu >= Math.abs(F1 - F0)) { fstate = 'fold'; fk.h.set(0, 0); }
      fk.h.group.position.x = F0 - Math.min(fu, Math.abs(F1 - F0)); fk.h.group.position.y = fk.base + Math.abs(Math.sin(t * 5)) * 0.03; }
    else if (fstate === 'fold' && fk.h.p < 0.04) { fu = 0; fk.h.group.position.x = F0; fstate = 'rise'; fk.h.set(1, 0.6); }
    else if (fstate === 'rise' && fk.h.p > 0.9) fstate = 'drive';
  });
  // cars in Vienna's palette
  const fleet = [{ col: '#f1ebde', kind: 'sedan' }, { col: '#9a3a2e', kind: 'kei' }, { col: '#4f7a5a', kind: 'sedan' }, { col: '#c9a44a', kind: 'van' },
    { col: '#5f7a9a', kind: 'kei' }, { col: '#d8cfc2', kind: 'sedan' }, { col: '#2e3432', kind: 'taxi', roof: '#f0c04a' }];
  traffic(K, L, [{ z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet, { seed: 181 });
  traffic(K, R, [{ z: 1.7, dir: -1, from: 29.6, to: 2.6 }, { z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet.slice(3).concat(fleet.slice(0, 3)), { seed: 191 });
  // the kerb: trimmed bushes, flower beds, grass, sparrows
  for (const [s, x] of [[L, -30.0], [L, -18.0], [L, -2.4], [R, 3.2], [R, 16.2], [R, 30.0]]) pop(s, layered(bush(rnd, '#5e7a4a'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x, f] of [[L, -24.4, '#d84a3a'], [L, -12.0, '#f6efe0'], [L, -6.0, '#e27a8a'], [R, 9.4, '#f0c04a'], [R, 22.8, '#d84a3a'], [R, 26.6, '#e8e0f0']]) pop(s, card(...pot(rnd, f), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.2], [L, -15.0], [R, 6.4], [R, 19.6]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  for (const [s, x] of [[L, -21.0], [L, -8.4], [R, 12.6], [R, 27.8]]) {
    const b = pop(s, card(...sparrow(), { seed: Math.round(x * 11) & 255, ppu: 90 }), { x, z: 7.35, layer: 1, size: 0.1 });
    const ph = rnd() * 5;
    K.onStep((t) => { const k = (t + ph) % 3.0; b.h.group.position.y = b.base + (k < 0.22 ? Math.sin(k / 0.22 * Math.PI) * 0.2 : 0); b.node.rotation.z = k > 1.4 && k < 1.8 ? -0.18 : 0; });
  }
}
