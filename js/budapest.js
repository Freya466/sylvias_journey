// Budapest: late morning on the Danube, in fresh light. The Buda hill on the left page carries the castle with its
// green dome and Matthias Church with its diamond-tiled roof above the white bastion. The Chain Bridge crosses the
// river in front of them. On the right page the long Parliament lines the far bank: click it and its windows light up
// in a wave. St. Stephen's Basilica rises over a packed row of pastel houses and coffee shops. A yellow tram rolls
// along the street (click it and it rings), cars pass, and boats drift on the river. The hero carries an iced coffee.
import * as P2 from '../lib/paperkit-2d.js';
import { printText } from './print.js';
import { person, bush, pot, tuft } from './tainan.js';
import { pigeon } from './tokyo.js';
import { roundTree, traffic } from './common.js';

const D = P2.draw2;
export const C = {
  stone: '#e8dcc4', stoneD: '#cdbd9e', stoneL: '#f3ecdc', white: '#f4efe4', copper: '#7fa294', copperD: '#5f8274',
  parl: '#efe6d2', parlD: '#d6c8ac', parlRoof: '#a85a46', parlRoofD: '#87452f', water: '#9cbcc0', waterD: '#7fa2a8',
  iron: '#6f776e', ironD: '#4f574f', tram: '#f0c23e', tramD: '#c99a2a', road: '#bdb3a8', rail: '#8a8178', ink: '#2e2420',
  roofRed: '#b0604c', roofGrey: '#6f7478', win: '#56606a', winL: '#c9d4d6', green: '#6f8f6a', leaf: '#7d9156',
};
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];
const arch = (g, x, y, w, h) => { D.rect(g, x - w / 2, y, w, h - w / 2); D.ell(g, x, y + h - w / 2, w / 2, w / 2); };   // a round-topped window

// ---- the ground: a street with tram rails, the river edge is a standing card ------------------------------------
export function groundBudapest(F, side) {
  const { g, X, Z, ppu, x0, x1 } = F, r = P2.rng(side < 0 ? 81 : 83);
  g.fillStyle = P2.rgba(C.road, 0.85); g.fillRect(X(x0), Z(0.4), (x1 - x0) * ppu, 4.2 * ppu);
  for (let k = 0; k < (x1 - x0) * 30; k++) { g.fillStyle = P2.rgba(r() < 0.5 ? '#aaa096' : '#cec6ba', 0.5); g.fillRect(X(x0 + r() * (x1 - x0)), Z(0.4 + r() * 4.2), 2, 2); }
  g.fillStyle = P2.rgba('#efe6d8', 0.9); g.fillRect(X(x0), Z(0.4) - 0.08 * ppu, (x1 - x0) * ppu, 0.12 * ppu); g.fillRect(X(x0), Z(4.6) - 0.04 * ppu, (x1 - x0) * ppu, 0.12 * ppu);
  // the tram's paved bed and rails along the far lane, a dashed line between the lanes
  g.fillStyle = P2.rgba('#a89c90', 0.55); g.fillRect(X(x0), Z(0.8), (x1 - x0) * ppu, 1.5 * ppu);
  g.fillStyle = P2.rgba(C.rail, 0.9); for (const z of [1.15, 1.95]) g.fillRect(X(x0), Z(z), (x1 - x0) * ppu, 0.07 * ppu);
  g.fillStyle = P2.rgba('#f2ece0', 0.85); for (let x = x0 + 0.8; x < x1 - 0.8; x += 2.2) g.fillRect(X(x), Z(2.6), 1.2 * ppu, 0.1 * ppu);
  const zebra = (xa, xb) => { g.fillStyle = P2.rgba('#f4efe4', 0.95); for (let z = 0.7; z < 4.4; z += 0.55) g.fillRect(X(xa), Z(z), (xb - xa) * ppu, 0.3 * ppu); };
  if (side < 0) zebra(-10.5, -7.5); else zebra(9.0, 12.0);
}

// ---- far: the Buda hill; the low roofs of Pest ---------------------------------------------------------------------
export function budaHill(rnd) {
  const prof = (h0, ph) => { const p = [[15, 0]]; for (let i = 0; i <= 44; i++) { const t = i / 44, x = 15 - t * 30; p.push([x, h0 * (0.5 + 0.5 * Math.min(1, t * 1.6)) * (0.9 + 0.08 * Math.sin(t * 9 + ph)) + (t > 0.9 ? -(t - 0.9) * 8 : 0)]); } p.push([-15, 0]); return p; };
  const paint = (col, k) => (P) => {
    P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.1), 0); P.felt(0.35);
    P.layer((g) => { const { box } = P; for (let i = 0; i < 40 * k; i++) P2.fillLeaf(g, box.x0 + rnd() * box.w, box.y0 + rnd() * box.h * 0.85, 0.5, rnd() * 6.28, 0.5); }, P2.shade(col, 0.16), { depth: 0.5 });
    P.innerShade('#2e3a2a', { alpha: 0.2, blurPx: 8 });
  };
  return [{ pts: prof(5.2, 0.4), paint: paint('#9fae86', 1), z: 0 }, { pts: prof(3.4, 2.1), paint: paint('#8a9c72', 0.7), z: 0.35 }];
}
export function pestRoofs(rnd) {
  const row = (h0, seed) => { const r = P2.rng(seed), p = [[15, 0]]; let x = 15; while (x > -15) { const w = 1.6 + r() * 2.0, h = h0 * (0.6 + r() * 0.5); p.push([x, h], [x - w * 0.5, h + 0.9], [Math.max(-15, x - w), h]); x -= w; } p.push([-15, 0]); return p; };
  const flat = (col, dot) => (P) => { P.fill(col); P.felt(0.3); P.marks('window', { color: dot, alpha: 0.3, size: 0.16, density: 0.45 }); P.innerShade('#4a4a50', { alpha: 0.16, blurPx: 8 }); };
  return [{ pts: row(4.6, 7), paint: flat('#d8d2c6', '#f4efe4'), z: 0 }, { pts: row(3.2, 11), paint: flat('#c8c4bc', '#eeeae2'), z: 0.35 }];
}

// ---- Buda Castle: a terrace wall, the long palace, the green dome ---------------------------------------------------
export const castle = () => piece((g, ink) => {
  g.fillStyle = ink(C.stoneD); D.poly(g, [[-6.6, 0], [6.6, 0], [6.3, 2.8], [-6.3, 2.8]]);                       // the terrace wall
  g.fillStyle = ink(P2.shade(C.stoneD, -0.12), 'print'); for (let x = -6.0; x < 6.2; x += 1.5) D.rect(g, x, 0, 0.18, 2.7);
  g.fillStyle = ink(C.stone); D.rect(g, -6.2, 2.8, 12.4, 3.0);                                                    // the palace
  g.fillStyle = ink(C.stoneL); D.rect(g, -1.8, 2.8, 3.6, 3.6);                                                    // the central risalit
  g.fillStyle = ink(C.stoneL); D.poly(g, [[-2.0, 6.3], [2.0, 6.3], [0, 7.0]]);
  g.fillStyle = ink(C.copperD); D.rect(g, -6.3, 5.7, 12.6, 0.35);                                                  // copper roof line
  g.fillStyle = ink(C.stone); D.rect(g, -1.35, 6.6, 2.7, 1.2);                                                     // the drum
  g.fillStyle = ink(C.copper); D.ell(g, 0, 7.8, 1.5, 1.45); D.rect(g, -0.22, 9.1, 0.44, 0.7); D.ell(g, 0, 9.95, 0.2, 0.2);   // dome, lantern
  g.fillStyle = ink(C.copperD, 'print'); for (const a of [-0.9, -0.3, 0.3, 0.9]) D.rect(g, a - 0.04, 7.8, 0.08, 1.3);
  g.fillStyle = ink(C.win, 'print');
  for (let x = -5.7; x < 5.8; x += 0.8) if (Math.abs(x) > 1.9) for (const y of [3.3, 4.6]) arch(g, x, y, 0.36, 0.75);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) arch(g, x, 3.3, 0.4, 1.0); for (const x of [-0.9, 0, 0.9]) arch(g, x, 4.8, 0.36, 0.9);
  for (let x = -1.1; x < 1.2; x += 0.55) D.rect(g, x - 0.12, 6.8, 0.24, 0.7);
}, 13.4, 10.3, 30, 'buda castle');

// ---- Matthias Church above the white Fisherman's Bastion: diamond tiles, a gothic tower -----------------------------
export const matthias = () => piece((g, ink) => {
  // the bastion: white walls, arcades, conical turrets
  g.fillStyle = ink(C.white); D.rect(g, -4.6, 0, 9.2, 2.1);
  for (const x of [-3.9, -1.4, 1.2, 3.9]) { g.fillStyle = ink(C.white); D.rect(g, x - 0.45, 0, 0.9, 2.7); g.fillStyle = ink('#d8ccb8'); D.poly(g, [[x - 0.6, 2.7], [x + 0.6, 2.7], [x, 3.8]]); }
  g.fillStyle = ink('#b9ae9c', 'print'); for (let x = -4.2; x < 4.4; x += 0.7) arch(g, x, 0.6, 0.38, 1.0);
  // the nave and its tiled roof
  g.fillStyle = ink(C.stone); D.rect(g, -3.6, 2.1, 4.6, 2.6);
  g.fillStyle = ink(C.win, 'print'); for (const x of [-2.9, -1.8, -0.7, 0.4]) { D.rect(g, x - 0.16, 2.6, 0.32, 1.3); D.ell(g, x, 3.9, 0.16, 0.22); }
  const roof = [[-3.9, 4.6], [1.3, 4.6], [0.3, 7.6], [-2.9, 7.6]];
  g.fillStyle = ink('#c9744c'); D.poly(g, roof);
  const cols = ['#e0a24a', '#5f8a6a', '#f1e6cc', '#b85a3c', '#6f8a9a'];
  for (let row = 0, y = 4.8; y < 7.4; y += 0.36, row++) {
    const t = (y - 4.6) / 3.0, xa = -3.9 + t * 1.0, xb = 1.3 - t * 1.0;
    for (let x = xa + 0.25 + (row % 2) * 0.22; x < xb - 0.2; x += 0.44) { g.fillStyle = ink(cols[(row + Math.round(x * 2.3) + 20) % cols.length], 'print'); D.poly(g, [[x, y - 0.17], [x + 0.17, y], [x, y + 0.17], [x - 0.17, y]]); }
  }
  // the bell tower: square shaft, an open belfry, a crocketed spire
  g.fillStyle = ink(C.stoneL); D.rect(g, 1.3, 2.1, 1.9, 6.6);
  g.fillStyle = ink(C.win, 'print'); for (const y of [3.0, 4.6, 6.2]) { D.rect(g, 2.05, y, 0.4, 1.0); D.ell(g, 2.25, y + 1.0, 0.2, 0.26); }
  g.fillStyle = ink(C.stone); D.rect(g, 1.45, 8.7, 1.6, 1.4);
  g.fillStyle = ink(C.win, 'print'); D.rect(g, 1.95, 8.9, 0.6, 0.9);
  for (const x of [1.35, 3.15]) { g.fillStyle = ink(C.stoneD); D.poly(g, [[x - 0.18, 8.6], [x + 0.18, 8.6], [x, 10.6]]); }
  g.fillStyle = ink('#c9b896'); D.poly(g, [[1.4, 10.1], [3.1, 10.1], [2.25, 13.2]]);
  g.fillStyle = ink(C.stoneD, 'print'); for (let y = 10.4; y < 12.8; y += 0.5) { const w = (13.2 - y) / 3.1 * 0.85; D.rect(g, 2.25 - w, y, 0.12, 0.08); D.rect(g, 2.25 + w - 0.12, y, 0.12, 0.08); }
  g.fillStyle = ink('#c9a44a'); D.rect(g, 2.21, 13.1, 0.08, 0.5); D.rect(g, 2.07, 13.38, 0.36, 0.07);
  // the small west turret
  g.fillStyle = ink(C.stoneL); D.rect(g, -3.9, 2.1, 0.7, 4.4); g.fillStyle = ink(C.stoneD); D.poly(g, [[-4.0, 6.5], [-3.1, 6.5], [-3.55, 8.2]]);
}, 9.8, 13.8, 30, 'matthias church');

// ---- the river: a water band, and a low near ripple that hides the boats' keels ---------------------------------
export const river = (w, h = 1.5, near = false) => piece((g, ink) => {
  g.fillStyle = ink(near ? P2.shade(C.water, 0.06) : C.water); D.rect(g, -w / 2, 0, w, h);
  if (!near) { g.fillStyle = ink(C.stoneD); D.rect(g, -w / 2, h - 0.18, w, 0.3); }   // the far embankment
  g.fillStyle = ink('#e8f0ee', 'print'); const r = P2.rng(w * 7 + h * 3);
  for (let i = 0; i < w * (near ? 1.4 : 2.2); i++) { const x = -w / 2 + r() * w, y = 0.15 + r() * (h - 0.4); D.rect(g, x, y, 0.4 + r() * 0.8, 0.06); }
  g.fillStyle = ink(C.waterD, 'print'); for (let i = 0; i < w; i++) { const x = -w / 2 + r() * w, y = 0.1 + r() * (h - 0.4); D.rect(g, x, y, 0.5 + r() * 0.6, 0.05); }
}, w + 0.2, h + (near ? 0.05 : 0.15), 24, 'danube');
export const boat = (col = '#2e4a6a') => piece((g, ink) => {
  g.fillStyle = ink(col); D.poly(g, [[-2.6, 0.7], [2.9, 0.7], [2.5, 0], [-2.3, 0]]);
  g.fillStyle = ink(C.white); D.rect(g, -2.1, 0.7, 4.2, 0.9, 0.08); D.rect(g, -1.5, 1.6, 2.6, 0.55, 0.06);
  g.fillStyle = ink('#9fbcc8', 'print'); for (let x = -1.9; x < 1.9; x += 0.55) D.rect(g, x, 0.95, 0.4, 0.42);
  g.fillStyle = ink('#d8c49a', 'print'); D.rect(g, -2.6, 0.62, 5.5, 0.1);
  g.fillStyle = ink('#6a6460'); D.rect(g, 1.6, 1.6, 0.08, 1.0);
  g.fillStyle = ink('#c8452d'); D.rect(g, 1.68, 2.25, 0.5, 0.12); g.fillStyle = ink(C.white); D.rect(g, 1.68, 2.13, 0.5, 0.12); g.fillStyle = ink('#4a7a52'); D.rect(g, 1.68, 2.01, 0.5, 0.12);
}, 5.8, 2.7, 46, 'river boat');

// ---- the Chain Bridge: two stone arch towers, iron chains, lions at the ends ----------------------------------------
const TOWER = 6.4, TOP = 5.5, DECK = [1.35, 1.95];
const chainY = (x) => { const a = Math.abs(x); if (a <= TOWER) { const t = a / TOWER; return 2.25 + (TOP - 2.25) * t * t; } const t = (a - TOWER) / (12 - TOWER); return TOP + (2.15 - TOP) * Math.pow(t, 0.8); };
export function chainBridge() {
  const draw = (g, ink) => {
    g.fillStyle = ink(C.ironD); D.rect(g, -12.2, DECK[0], 24.4, DECK[1] - DECK[0]);                               // the deck girder
    g.fillStyle = ink(C.iron, 'print'); D.rect(g, -12.2, DECK[1] - 0.18, 24.4, 0.12);
    for (const s of [-1, 1]) {
      const cx = s * TOWER;
      g.fillStyle = ink(C.stoneD); D.rect(g, cx - 1.7, 0, 3.4, DECK[0] + 0.05);                                    // the pier
      g.fillStyle = ink(C.stone); D.rect(g, cx - 1.45, DECK[0], 2.9, TOP - DECK[0] + 0.1);                          // the tower
      g.fillStyle = ink(C.stoneL); D.rect(g, cx - 1.65, TOP - 0.15, 3.3, 0.55); D.rect(g, cx - 1.3, TOP + 0.4, 2.6, 0.28);
      g.fillStyle = ink(P2.shade(C.stone, -0.12), 'print'); D.rect(g, cx - 1.45, TOP - 0.7, 2.9, 0.12); D.rect(g, cx - 1.25, DECK[1], 0.14, TOP - 2.7); D.rect(g, cx + 1.11, DECK[1], 0.14, TOP - 2.7);
      g.fillStyle = ink(C.stoneD); D.rect(g, s * 12.2 - (s > 0 ? 1.2 : 0), 0, 1.2, DECK[1] + 0.15);                // the abutment
      // a stone lion lying on each abutment
      const lx = s * 11.4;
      g.fillStyle = ink('#d3c6aa'); D.rect(g, lx - 0.62, DECK[1] + 0.1, 1.24, 0.34, 0.12); D.ell(g, lx - s * 0.55, DECK[1] + 0.62, 0.3, 0.32); D.rect(g, lx + s * 0.3, DECK[1] + 0.3, 0.42 * s, 0.1);
    }
    // the chains: two thick bands, a light-coloured highlight line, hangers between deck and chain
    g.fillStyle = ink(C.iron);
    const band = (dy, th) => { const top = [], bot = []; for (let x = -12; x <= 12.001; x += 0.25) { top.push([x, chainY(x) + dy + th / 2]); bot.push([x, chainY(x) + dy - th / 2]); } D.poly(g, [...top, ...bot.reverse()]); };
    band(0, 0.26); band(-0.32, 0.16);
    g.fillStyle = ink('#9aa298', 'print'); for (let x = -12; x <= 12; x += 0.25) D.rect(g, x, chainY(x) + 0.05, 0.25, 0.04);
    g.fillStyle = ink(C.ironD); for (const x of HANGERS) if (chainY(x) - DECK[1] > 0.35) D.rect(g, x - 0.04, DECK[1] - 0.02, 0.08, chainY(x) - DECK[1] - 0.2);
  };
  const [pts, paint] = piece(draw, 24.8, 6.6, 22, 'chain bridge');
  // holes: the sky between the chains and the deck (between the hangers), and the arch through each tower
  const holes = [];
  for (let i = 0; i < HANGERS.length - 1; i++) {
    const a = HANGERS[i] + 0.1, b = HANGERS[i + 1] - 0.1;
    if ((a < TOWER && b > TOWER) || (a < -TOWER && b > -TOWER)) continue;   // spans a tower
    const top = []; for (let k = 0; k <= 6; k++) { const x = a + (b - a) * k / 6; top.push([x, chainY(x) - 0.48]); }
    if (Math.min(...top.map((p) => p[1])) - DECK[1] < 0.25) continue;
    holes.push([[a, DECK[1] + 0.04], [b, DECK[1] + 0.04], ...top.reverse()]);
  }
  for (const s of [-1, 1]) { const cx = s * TOWER, hp = []; for (let k = 0; k <= 10; k++) { const t = Math.PI * k / 10; hp.push([cx + 0.72 * Math.cos(t), 3.85 + 0.72 * Math.sin(t)]); } holes.push([[cx - 0.72, DECK[1]], [cx + 0.72, DECK[1]], ...hp]); }
  return { pts, paint, holes };
}
const HANGERS = (() => { const h = []; for (let x = -11.2; x <= 11.21; x += 1.0) if (Math.abs(Math.abs(x) - TOWER) > 1.6) h.push(+x.toFixed(2)); return h; })();

// ---- the Parliament, cut into slices so each lights on its own (a wave of windows) --------------------------------
// local x from -10.8 to 10.8; the centre dome slice holds the whole dome
export const PARL_CUTS = [-10.8, -7.5, -4.3, -2.35, 2.35, 4.3, 7.5, 10.8];
const PARL_H = 9.9;
function parliamentDraw(xa, xb, g, ink, glow = false) {
  const clipR = (x, y, w, h) => { const a = Math.max(x, xa), b = Math.min(x + w, xb); if (b > a) D.rect(g, a, y, b - a, h); };
  const inS = (x) => x >= xa - 1e-6 && x < xb - 1e-6;
  const winds = [];
  for (let x = -10.2; x <= 10.21; x += 0.62) if (Math.abs(x) > 2.0) for (const y of [1.0, 2.35, 3.55]) winds.push([x, y]);
  if (glow) { for (const [x, y] of winds) if (inS(x)) arch(g, x, y, 0.3, 0.8); for (const x of [-1.2, -0.4, 0.4, 1.2]) if (inS(x)) arch(g, x, 1.2, 0.36, 1.4); return; }
  g.fillStyle = ink(C.parlD); clipR(-10.8, 0, 21.6, 0.7);                                  // the embankment plinth
  g.fillStyle = ink(C.parl); clipR(-10.4, 0.6, 20.8, 4.0);                                 // the long wings
  g.fillStyle = ink(C.parlRoof); clipR(-10.6, 4.55, 21.2, 0.9);                            // the red roof
  g.fillStyle = ink(C.parlRoofD, 'print'); clipR(-10.6, 4.55, 21.2, 0.12);
  // pinnacles along the roof, pavilions with steep roofs at the ends and at the dome's sides
  g.fillStyle = ink(C.parl); for (let x = -10.2; x <= 10.21; x += 1.24) if (inS(x) && Math.abs(x) > 2.4) D.poly(g, [[x - 0.12, 5.4], [x + 0.12, 5.4], [x, 6.3]]);
  for (const cx of [-9.2, 9.2, -5.9, 5.9]) if (inS(cx)) {
    g.fillStyle = ink(C.parl); D.rect(g, cx - 1.1, 0.6, 2.2, 5.3);
    g.fillStyle = ink(C.parlRoof); D.poly(g, [[cx - 1.2, 5.85], [cx + 1.2, 5.85], [cx + 0.5, 7.3], [cx - 0.5, 7.3]]);
    g.fillStyle = ink(C.parl); for (const d of [-1.0, 1.0]) D.poly(g, [[cx + d - 0.14, 5.85], [cx + d + 0.14, 5.85], [cx + d, 7.6]]);
  }
  for (const s of [-1, 1]) { const cx = s * 3.3; if (inS(cx)) {                            // the twin towers beside the dome
    g.fillStyle = ink(C.parl); D.rect(g, cx - 0.55, 0.6, 1.1, 7.0);
    g.fillStyle = ink(C.parlD); D.poly(g, [[cx - 0.6, 7.6], [cx + 0.6, 7.6], [cx, 9.3]]);
    g.fillStyle = ink(C.win, 'print'); arch(g, cx, 5.4, 0.3, 1.0);
  } }
  if (inS(0)) {                                                                            // the central hall and the dome
    g.fillStyle = ink(C.parl); D.rect(g, -2.35, 0.6, 4.7, 5.0);
    g.fillStyle = ink(C.parl); D.poly(g, [[-2.2, 5.6], [2.2, 5.6], [0, 6.4]]);
    g.fillStyle = ink(C.parlD); D.rect(g, -1.6, 5.6, 3.2, 1.0);                           // the drum
    g.fillStyle = ink(C.parlRoof); g.beginPath(); g.moveTo(-1.75, 6.55); g.quadraticCurveTo(-1.6, 8.6, 0, 8.9); g.quadraticCurveTo(1.6, 8.6, 1.75, 6.55); g.closePath(); g.fill();
    g.fillStyle = ink(C.parlRoofD, 'print'); for (const a of [-1.1, -0.5, 0, 0.5, 1.1]) D.rect(g, a - 0.04, 6.6, 0.08, 2.0 - Math.abs(a) * 0.6);
    g.fillStyle = ink(C.parl); D.rect(g, -0.22, 8.8, 0.44, 0.5); D.poly(g, [[-0.2, 9.3], [0.2, 9.3], [0, PARL_H]]);
    for (const d of [-1.7, 1.7]) { g.fillStyle = ink(C.parl); D.poly(g, [[d - 0.12, 6.5], [d + 0.12, 6.5], [d, 7.7]]); }
    g.fillStyle = ink(C.win, 'print'); for (const x of [-1.2, -0.4, 0.4, 1.2]) arch(g, x, 1.2, 0.36, 1.4);
    g.fillStyle = ink(C.parlD, 'print'); for (const x of [-1.2, 0, 1.2]) arch(g, x, 3.2, 0.5, 1.6);
    g.fillStyle = ink(C.win, 'print'); for (let x = -1.2; x < 1.25; x += 0.4) D.rect(g, x - 0.08, 5.8, 0.16, 0.5);
  }
  g.fillStyle = ink(C.win, 'print'); for (const [x, y] of winds) if (inS(x)) arch(g, x, y, 0.3, 0.8);
  g.fillStyle = ink(C.parlD, 'print'); for (let x = -10.4; x < 10.4; x += 0.62) if (inS(x)) clipR(x, 0.7, 0.06, 3.9);   // the buttress ribs
}
export function parliamentSlice(i) {
  const xa = PARL_CUTS[i], xb = PARL_CUTS[i + 1], cx = (xa + xb) / 2, w = xb - xa;
  const [pts, paint] = piece((g, ink) => { g.save(); g.translate(-cx, 0); parliamentDraw(xa, xb, g, ink); g.restore(); }, w + 1.4, PARL_H + 0.1, 30, `parliament ${i}`);
  return { cx, pts, paint: (P) => { paint(P); P.glow((g) => { g.save(); g.translate(-cx, 0); parliamentDraw(xa, xb, g, null, true); g.restore(); }); } };
}

// ---- St. Stephen's Basilica: twin bell towers and a great dome -------------------------------------------------------
export const basilica = () => piece((g, ink) => {
  g.fillStyle = ink(C.stone); D.rect(g, -4.4, 0, 8.8, 4.8);
  g.fillStyle = ink(C.copper); g.beginPath(); g.moveTo(-2.1, 7.4); g.quadraticCurveTo(-2.0, 9.9, 0, 10.2); g.quadraticCurveTo(2.0, 9.9, 2.1, 7.4); g.closePath(); g.fill();   // the dome
  g.fillStyle = ink(C.copperD, 'print'); for (const a of [-1.3, -0.65, 0, 0.65, 1.3]) D.rect(g, a - 0.04, 7.5, 0.08, 2.4 - Math.abs(a) * 0.7);
  g.fillStyle = ink(C.stoneL); D.rect(g, -2.3, 4.8, 4.6, 2.7);                                                     // the drum
  g.fillStyle = ink(P2.shade(C.stone, -0.1), 'print'); for (let x = -2.0; x < 2.1; x += 0.5) D.rect(g, x - 0.06, 4.9, 0.12, 2.4);
  g.fillStyle = ink(C.win, 'print'); for (let x = -1.75; x < 1.8; x += 0.5) arch(g, x + 0.25, 5.4, 0.2, 1.1);
  g.fillStyle = ink(C.stoneL); D.rect(g, -0.3, 10.1, 0.6, 0.8); g.fillStyle = ink(C.copper); D.ell(g, 0, 11.0, 0.36, 0.28);
  g.fillStyle = ink('#c9a44a'); D.rect(g, -0.04, 11.2, 0.08, 0.55); D.rect(g, -0.2, 11.5, 0.4, 0.07);
  for (const s of [-1, 1]) {                                                                                           // the bell towers
    const cx = s * 3.5;
    g.fillStyle = ink(C.stoneL); D.rect(g, cx - 0.95, 0, 1.9, 7.6);
    g.fillStyle = ink(C.win, 'print'); arch(g, cx, 5.4, 0.6, 1.5); arch(g, cx, 2.6, 0.5, 1.3);
    g.fillStyle = ink(C.copper); D.ell(g, cx, 7.9, 0.85, 0.7); D.rect(g, cx - 0.08, 8.5, 0.16, 0.6);
    g.fillStyle = ink('#c9a44a'); D.ell(g, cx, 9.15, 0.12, 0.12);
  }
  g.fillStyle = ink(C.stoneL); D.poly(g, [[-2.6, 4.7], [2.6, 4.7], [0, 6.0]]);                                     // the pediment
  g.fillStyle = ink(P2.shade(C.stone, -0.14), 'print'); for (let x = -2.0; x < 2.1; x += 0.66) D.rect(g, x - 0.12, 0.7, 0.24, 3.4);   // the portico columns
  g.fillStyle = ink('#5a4a3e', 'print'); arch(g, 0, 0, 1.0, 2.0);
  D.rect(g, -2.6, 0.45, 5.2, 0.1);
}, 9.4, 11.9, 30, 'st stephen basilica');

// ---- houses and coffee shops: pastel, tall windows, red tile or slate roofs ----------------------------------------
export const townhouse = (rnd, { body = '#efdcb8', roof = C.roofRed, h = 6.0, w = 4.0, floors = 3 } = {}) => piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, h - 1.2);
  g.fillStyle = ink(roof); D.poly(g, [[-w / 2 - 0.2, h - 1.25], [w / 2 + 0.2, h - 1.25], [w / 2 - 0.5, h], [-w / 2 + 0.5, h]]);
  g.fillStyle = ink(P2.shade(roof, -0.2), 'print'); for (let y = h - 1.0; y < h - 0.1; y += 0.28) D.rect(g, -w / 2 + 0.2, y, w - 0.4, 0.04);
  if (rnd() < 0.7) { g.fillStyle = ink(body); D.rect(g, -0.35, h - 1.0, 0.7, 0.6); g.fillStyle = ink(roof); D.poly(g, [[-0.5, h - 0.42], [0.5, h - 0.42], [0, h - 0.05]]); g.fillStyle = ink(C.win, 'print'); D.rect(g, -0.18, h - 0.9, 0.36, 0.4); }
  g.fillStyle = ink(P2.shade(body, -0.1), 'print'); D.rect(g, -w / 2, 1.55, w, 0.12); D.rect(g, -w / 2, h - 1.42, w, 0.16);
  const fh = (h - 1.4 - 1.8) / floors, nx = Math.max(2, Math.round((w - 0.6) / 1.05));
  for (let f = 0; f < floors; f++) for (let i = 0; i < nx; i++) {
    const x = -w / 2 + 0.3 + (i + 0.5) * (w - 0.6) / nx, y = 1.85 + f * fh + 0.12;
    g.fillStyle = ink('#f6f0e4', 'print'); D.rect(g, x - 0.3, y - 0.06, 0.6, fh * 0.72 + 0.12);
    g.fillStyle = ink(C.win, 'print'); D.rect(g, x - 0.22, y, 0.44, fh * 0.72);
    if (f === 0 && rnd() < 0.5) { g.fillStyle = ink(['#e27a8a', '#f0c04a', '#d84a3a'][Math.floor(rnd() * 3)], 'print'); D.rect(g, x - 0.32, y - 0.08, 0.64, 0.16); }   // a flower box
  }
  g.fillStyle = ink('#6a4a38', 'print'); arch(g, 0, 0, 0.9, 1.4);                                                       // the door
  g.fillStyle = ink(C.winL, 'print'); D.rect(g, -w / 2 + 0.3, 0.3, 0.9, 1.0); D.rect(g, w / 2 - 1.2, 0.3, 0.9, 1.0);
}, w + 0.6, h + 0.05, 32, 'townhouse');
export const cafe = (rnd, { body = '#f1e4c8', awn = '#4f7a5a', w = 5.0, name = 'KÁVÉZÓ' } = {}) => withText(piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -w / 2, 0, w, 4.0);
  g.fillStyle = ink(P2.shade(body, -0.12)); D.rect(g, -w / 2 - 0.15, 3.85, w + 0.3, 0.35);
  g.fillStyle = ink(C.win, 'print'); for (let x = -w / 2 + 0.7; x < w / 2 - 0.4; x += 1.1) D.rect(g, x - 0.25, 2.75, 0.5, 0.85);
  g.fillStyle = ink('#f6efe0'); D.rect(g, -w / 2 + 0.3, 2.05, w - 0.6, 0.5, 0.04);                                   // the sign board
  g.fillStyle = ink('#4a3a30', 'print'); D.rect(g, -w / 2 + 0.35, 0, w - 0.7, 1.75);
  g.fillStyle = ink('#e8d2a8', 'print'); for (let x = -w / 2 + 0.6; x < w / 2 - 0.5; x += 1.0) D.rect(g, x, 0.25, 0.75, 1.3);   // warm interior
  // the striped awning, scalloped
  const y0 = 1.65, y1 = 2.0, n = Math.round(w / 0.5);
  for (let i = 0; i < n; i++) { const x = -w / 2 - 0.2 + i * (w + 0.4) / n; g.fillStyle = ink(i % 2 ? '#f6efe0' : awn); D.poly(g, [[x, y1], [x + (w + 0.4) / n, y1], [x + (w + 0.4) / n, y0]]); D.rect(g, x, y0, (w + 0.4) / n, y1 - y0 + 0.02); D.ell(g, x + (w + 0.4) / n / 2, y0, (w + 0.4) / n / 2, 0.14); }
}, w + 0.8, 4.3, 34, 'cafe'), (P) => printText(P, name, 0, 2.3, { size: 0.36, color: '#4a3a30', weight: '600' }));
export const cafeTable = (umb = '#4f7a5a') => piece((g, ink) => {
  g.fillStyle = ink('#5a4a3e'); D.rect(g, -0.04, 0, 0.08, 2.3);
  g.fillStyle = ink(umb); D.poly(g, [[-1.25, 2.1], [1.25, 2.1], [0, 2.75]]); g.fillStyle = ink('#f6efe0', 'print'); D.poly(g, [[-0.4, 2.1], [0.4, 2.1], [0, 2.75]]);
  g.fillStyle = ink('#f1e8d8'); D.ell(g, 0, 0.82, 0.48, 0.08); D.rect(g, -0.05, 0, 0.1, 0.82);
  for (const s of [-1, 1]) { g.fillStyle = ink('#3e3a36'); D.rect(g, s * 0.8 - 0.22, 0.48, 0.44, 0.07); D.rect(g, s * 0.8 + s * 0.18 - 0.03, 0.48, 0.06, 0.62); D.rect(g, s * 0.8 - 0.2, 0, 0.05, 0.5); D.rect(g, s * 0.8 + 0.15, 0, 0.05, 0.5); }
  g.fillStyle = ink('#3e3a36'); D.rect(g, -1.05, 0, 2.1, 0.06);   // the terrace edge ties the chairs to the table
  g.fillStyle = ink('#f6f2ea', 'print'); D.rect(g, -0.15, 0.86, 0.12, 0.12); D.rect(g, 0.1, 0.86, 0.1, 0.1);
}, 2.8, 2.85, 60, 'cafe table');
export const lamp = () => { const [pts, paint] = piece((g, ink) => {
  g.fillStyle = ink('#3e4a44'); D.rect(g, -0.08, 0, 0.16, 3.4); D.rect(g, -0.22, 0, 0.44, 0.35); D.rect(g, -0.5, 3.1, 1.0, 0.08);
  for (const s of [-1, 1]) { g.fillStyle = ink('#3e4a44'); D.rect(g, s * 0.5 - 0.2, 3.4, 0.4, 0.08); g.fillStyle = ink('#f6e4b0'); D.poly(g, [[s * 0.5 - 0.17, 3.48], [s * 0.5 + 0.17, 3.48], [s * 0.5 + 0.2, 3.85], [s * 0.5 - 0.2, 3.85]]); g.fillStyle = ink('#3e4a44'); D.poly(g, [[s * 0.5 - 0.24, 3.85], [s * 0.5 + 0.24, 3.85], [s * 0.5, 4.05]]); D.rect(g, s * 0.5 - 0.02, 3.18, 0.04, 0.3); }
}, 1.6, 4.2, 60, 'lamp'); return [pts, (P) => { paint(P); P.glow((g) => { for (const s of [-1, 1]) D.rect(g, s * 0.5 - 0.15, 3.5, 0.3, 0.33); }); }]; };
export const chestnut = (rnd, o = {}) => { const [pts, paint] = roundTree(rnd, { col: '#6f8f4a', h: 4.8, r: 1.7, ...o });
  return [pts, (P) => { paint(P); P.layer((g) => { const h = o.h ?? 4.8, r = o.r ?? 1.7; for (let i = 0; i < 18; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * r * 0.85; const x = Math.cos(a) * q, y = h - r + Math.sin(a) * q; g.beginPath(); g.moveTo(x - 0.1, y); g.lineTo(x + 0.1, y); g.lineTo(x, y + 0.36); g.closePath(); g.fill(); } }, '#f6efe2', { depth: 0.5 }); }]; };

// ---- the yellow tram ----------------------------------------------------------------------------------------------
export const tram = () => piece((g, ink) => {
  g.fillStyle = ink(C.tram); D.rect(g, -4.6, 0.35, 9.2, 2.3, 0.25);
  g.fillStyle = ink('#f6efe0'); D.rect(g, -4.4, 2.6, 8.8, 0.2, 0.06);
  g.fillStyle = ink(C.tramD, 'print'); D.rect(g, -4.6, 0.75, 9.2, 0.12); D.rect(g, -0.04, 0.35, 0.08, 2.25);
  g.fillStyle = ink('#c9d8dc', 'print'); for (let x = -4.0; x < 4.1; x += 0.95) if (Math.abs(x + 0.1) > 0.3) D.rect(g, x, 1.4, 0.7, 0.85, 0.06);
  g.fillStyle = ink('#5a5a5a', 'print'); for (const x of [-2.4, 2.0]) D.rect(g, x, 0.4, 0.6, 1.85);
  g.fillStyle = ink('#3a3634'); for (const x of [-3.3, -2.3, 2.3, 3.3]) D.ell(g, x, 0.32, 0.3, 0.3);
  g.fillStyle = ink('#f6ead0', 'print'); D.ell(g, 4.45, 1.0, 0.1, 0.1); D.ell(g, -4.45, 1.0, 0.1, 0.1);
  g.fillStyle = ink('#3e3a36'); D.rect(g, -0.9, 2.8, 1.8, 0.14); D.poly(g, [[-0.6, 2.9], [-0.45, 2.9], [0.75, 3.9], [0.6, 3.95]]); D.rect(g, 0.2, 3.85, 1.0, 0.08);   // a one-arm pantograph
}, 9.8, 4.05, 40, 'tram');

/** The hero's Budapest prop: a store-bought iced coffee in a clear cup, a domed lid and a straw. */
export const coffee = () => piece((g, ink) => {
  g.fillStyle = ink('#6a9a7a'); D.poly(g, [[0.04, 0.9], [0.12, 0.9], [0.22, 1.32], [0.14, 1.34]]);
  g.fillStyle = ink('#e6eef0'); D.poly(g, [[-0.27, 0.86], [0.27, 0.86], [0.21, 0], [-0.21, 0]]);
  g.fillStyle = ink('#9a6a46'); D.poly(g, [[-0.25, 0.62], [0.25, 0.62], [0.205, 0.04], [-0.205, 0.04]]);
  g.fillStyle = ink('#d8b48a', 'print'); D.poly(g, [[-0.25, 0.66], [0.25, 0.66], [0.245, 0.56], [-0.245, 0.6]]);
  g.fillStyle = ink('#f3eee4', 'print'); D.rect(g, -0.13, 0.5, 0.1, 0.08); D.rect(g, 0.05, 0.38, 0.1, 0.08);   // ice
  g.fillStyle = ink('#f1e6d2'); D.poly(g, [[-0.24, 0.42], [0.24, 0.42], [0.22, 0.18], [-0.22, 0.18]]);          // a paper sleeve
  g.fillStyle = ink('#4f7a5a', 'print'); D.ell(g, 0, 0.3, 0.06, 0.06);
  g.fillStyle = ink('#f6f2ea'); D.rect(g, -0.3, 0.84, 0.6, 0.08, 0.03); D.ell(g, 0, 0.92, 0.24, 0.1);
}, 0.8, 1.4, 160, 'iced coffee');

// ---- the spread -----------------------------------------------------------------------------------------------------
export function buildBudapest(K) {
  const rnd = P2.rng(1873), { pop, card, layered, cross } = K;
  const L = -1, R = 1;
  // far: the Buda hill with the castle and the church; the roofs of Pest behind the Parliament
  pop(L, layered(budaHill(rnd), { seed: 11 }), { x: -16, z: -11.2, layer: 7.8, size: 0.9 });
  pop(R, layered(pestRoofs(rnd), { seed: 13 }), { x: 16, z: -11.2, layer: 7.8, size: 0.9 });
  const cs = pop(L, card(...castle(), { seed: 21, ppu: 40 }), { x: -22.4, z: -10.6, layer: 7.5, size: 0.9 });
  const mc = pop(L, card(...matthias(), { seed: 23, ppu: 40 }), { x: -8.6, z: -10.5, layer: 7.4, size: 0.9 });
  K.delight(mc, (p) => K.bursts.spawn(p.world(0, 7, 0.4), { count: 26, colors: ['#e0a24a', '#5f8a6a', '#f1e6cc', '#b85a3c'], speed: [0.9, 1.9] }), 'bell');
  K.delight(cs, (p) => K.bursts.spawn(p.world(0, 9, 0.4), { count: 18, colors: ['#7fa294', '#f3ecdc'], speed: [0.8, 1.6] }), 'sparkle');
  // the Parliament: seven slices side by side; a click sends a wave of light along its windows
  const slices = [];
  for (let i = 0; i < PARL_CUTS.length - 1; i++) { const s = parliamentSlice(i); slices.push(pop(R, card(s.pts, s.paint, { seed: 31 + i, ppu: 40, glow: 0.06 }), { x: 14.4 + s.cx, z: -10.3, layer: 7.3, size: 0.9 })); }
  let wave = -1;
  const startWave = () => { wave = 0; };
  for (const p of slices) K.delight(p, startWave, 'sparkle');
  // the river across both pages, boats drifting on it (each stays on its page)
  for (const s of [L, R]) { pop(s, card(...river(31.4), { seed: 41 + s }), { x: s * 16, z: -8.9, layer: 6.6 }); }
  const boats = [[L, -27, -6, '#2e4a6a', 0], [R, 5, 27, '#7a4a3a', 0.45]].map(([s, lo, hi, col, ph]) => {
    const b = pop(s, card(...boat(col), { seed: 45 + s, ppu: 46 }), { x: lo, z: -8.45, layer: 6.7, size: 0.3 });
    let u = ph * 40, v = 1;
    K.delight(b, () => { v = 3; }, 'boat');
    K.onStep((t, dt) => { if (b.h.p < 0.95) return; v += (1 - v) * dt * 0.4; u += dt * v; const k = (u % 40) / 40, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
      b.h.group.position.x = lo + (hi - lo) * e; b.h.group.position.y = b.base + Math.sin(t * 1.6 + ph * 9) * 0.04; });
    return b;
  });
  for (const s of [L, R]) pop(s, card(...river(31.4, 0.55, true), { seed: 47 + s }), { x: s * 16, z: -8.05, layer: 6.8, size: 0.2 });
  void boats;
  // the Chain Bridge
  const cb = chainBridge();
  const br = pop(L, card(cb.pts, cb.paint, { seed: 51, ppu: 36, holes: cb.holes }), { x: -16.4, z: -7.5, layer: 6.2, size: 0.9 });
  K.delight(br, (p) => K.bursts.spawn(p.world(0, 5.6, 0.4), { count: 24, colors: ['#f6e4b0', '#f4efe4', '#9cbcc0'], speed: [0.8, 1.8] }), 'sparkle');
  // the Basilica over the right-hand houses
  const bs = pop(R, card(...basilica(), { seed: 55, ppu: 40 }), { x: 26.9, z: -6.6, layer: 5.4, size: 0.9 });
  K.delight(bs, (p) => K.bursts.spawn(p.world(0, 10.5, 0.4), { count: 26, colors: ['#c9a44a', '#7fa294', '#f3ecdc'], speed: [1.0, 2.0] }), 'bell');
  // the packed middle row: pastel houses and coffee shops (gaps in front of the bridge's towers and the dome)
  const H = (o, sd) => card(...townhouse(P2.rng(sd), o), { seed: sd });
  for (const [side, x, o, sd] of [
    [L, -29.6, { body: '#efd9b0', h: 6.6, w: 3.6 }, 101], [L, -25.9, { body: '#e8c8c0', roof: C.roofGrey, h: 5.6, w: 3.4 }, 103],
    [L, -2.6, { body: '#f0e2c4', roof: C.roofGrey, h: 7.0, w: 3.6, floors: 4 }, 107],
    [R, 3.0, { body: '#e6d4e0', h: 6.4, w: 3.6 }, 109], [R, 6.8, { body: '#f2dcae', roof: C.roofGrey, h: 5.6, w: 3.6 }, 111],
    [R, 20.6, { body: '#d4dee2', h: 5.8, w: 3.6 }, 113]])
    pop(side, H(o, sd), { x, z: -5.0, layer: 4.8 });
  // (the left page keeps its middle open: the bridge and the river read through it)
  for (const [side, x, o, sd] of [[R, 25.2, { body: '#ead2c4', awn: '#b0604c', name: 'CUKRÁSZDA', w: 5.4 }, 123],
    [R, 11.4, { body: '#f0e6d0', awn: '#c99a2a', name: 'KÁVÉHÁZ' }, 125], [R, 16.6, { body: '#dfe6dc', awn: '#4f6a8a' }, 127]])
    pop(side, card(...cafe(P2.rng(sd), o), { seed: sd }), { x, z: -4.4, layer: 4.4, sway: 0.15 });
  // a second, lower band right behind the street: café tables and lamps
  for (const [side, x, col] of [[L, -22.6, '#4f7a5a'], [L, -19.4, '#f1e4c8'], [L, -12.8, '#b0604c'], [L, -10.0, '#4f7a5a'], [R, 10.2, '#c99a2a'], [R, 15.4, '#4f6a8a'], [R, 18.2, '#f1e4c8']])
    pop(side, card(...cafeTable(col), { seed: Math.round(x * 9) & 255, ppu: 60 }), { x, z: -2.0, layer: 3, size: 0.3, sway: 0.2 });
  for (const [side, x] of [[L, -27.8], [L, -16.0], [L, -4.6], [R, 4.6], [R, 13.0], [R, 23.6]]) K.glowing(pop(side, card(...lamp(), { seed: Math.round(x * 13) & 255, ppu: 60, glow: 0.4 }), { x, z: -0.4, layer: 2.6, size: 0.25 }));
  // chestnuts and round street trees in the gaps
  for (const [side, x, z, kind, sd] of [[L, -30.2, -1.0, 'chestnut', 131], [L, -26.0, -0.8, 'round', 133], [L, -16.4, -0.6, 'chestnut', 135], [L, -7.6, -1.0, 'round', 137], [L, -1.8, -0.4, 'chestnut', 139],
    [R, 1.8, -0.6, 'round', 141], [R, 8.4, -0.8, 'chestnut', 143], [R, 20.2, -0.6, 'chestnut', 145], [R, 25.8, -0.8, 'round', 147], [R, 30.4, -0.6, 'chestnut', 149]]) {
    const r = P2.rng(sd), tr = kind === 'chestnut' ? chestnut(r, { h: 4.4 + r() * 0.8, r: 1.4 + r() * 0.35 }) : roundTree(r, { col: '#7d9156', h: 4.0 + r() * 0.8, r: 1.2 + r() * 0.35 });
    const t = pop(side, cross(...tr, { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.35 });
    if (kind === 'chestnut') K.delight(t, (p) => K.bursts.spawn(p.world(0, 4.4, 0), { count: 22, colors: ['#f6efe2', '#f2d8d0', '#9fb06a'], speed: [0.6, 1.4], upBoost: 0.3 }), 'leaves');
  }
  // people: café guests, strollers
  for (const [side, x, z, i] of [[L, -26.8, -1.2, 1], [L, -18.0, -1.6, 2], [L, -8.8, -1.4, 4], [L, -3.6, -1.6, 5], [R, 6.2, -1.4, 0], [R, 12.4, -1.6, 3], [R, 17.0, -1.2, 6], [R, 22.0, -1.4, 7], [R, 28.4, -1.2, 8]])
    pop(side, card(...person(rnd, i), { seed: 70 + i + (side > 0 ? 20 : 0), ppu: 56 }), { x, z, layer: 2, size: 0.3 });
  // the yellow tram on the right page's rails; a click rings it and it hurries
  const tr = pop(R, card(...tram(), { seed: 61, ppu: 40 }), { x: 6, z: 1.55, layer: 2.4, size: 0.3 });
  let tv = 1, tu = 0;
  K.delight(tr, (p) => { tv = 2.6; K.bursts.spawn(p.world(0, 3.6, 0.3), { count: 14, colors: ['#f0c23e', '#f6efe0'], speed: [0.6, 1.3] }); }, 'tram');
  K.onStep((t, dt) => {
    if (tr.h.p < 0.95 || !K.isUp()) return;
    tv += (1 - tv) * dt * 0.5; tu += dt * tv;
    const period = 18, k = (tu % period) / period, tri = k < 0.5 ? k * 2 : 2 - k * 2, e = tri * tri * (3 - 2 * tri);
    tr.h.group.position.x = 5.6 + (26.4 - 5.6) * e;
  });
  // cars: the near lane on the right page (the tram has the far one), both lanes on the left
  const fleet = [{ col: '#f1e6d2', kind: 'sedan' }, { col: '#4f7a5a', kind: 'kei' }, { col: '#b0604c', kind: 'sedan' }, { col: '#5f7a9a', kind: 'van' },
    { col: '#e6c46a', kind: 'kei' }, { col: '#d8d2c6', kind: 'sedan' }, { col: '#8a6a5a', kind: 'kei' }];
  traffic(K, R, [{ z: 3.4, dir: 1, from: 2.6, to: 29.6 }], fleet, { seed: 161 });
  traffic(K, L, [{ z: 1.7, dir: -1, from: -2.6, to: -29.6 }, { z: 3.4, dir: 1, from: -29.6, to: -2.6 }], fleet.slice(2).concat(fleet.slice(0, 2)), { seed: 171 });
  // the Parliament's wave of light, and the glow at rest
  K.onStep((t, dt) => {
    if (wave >= 0) wave += dt * 5.5;
    if (wave > slices.length + 8) wave = -1;
    slices.forEach((p, i) => { const d = wave < 0 ? 99 : wave - i, v = d >= 0 && d < 6 ? 0.06 + 2.6 * Math.sin(Math.min(1, d / 1.2) * Math.PI / 2) * (d < 4.5 ? 1 : (6 - d) / 1.5) : 0.06; p.node.userData.setGlow && p.node.userData.setGlow(v); });
  });
  let woke = false; K.onStep(() => { if (!woke && slices[3].h.p > 0.98) { woke = true; startWave(); } });
  // the kerb: flower boxes, bushes, grass, pigeons
  for (const [s, x] of [[L, -30.0], [L, -17.6], [L, -2.4], [R, 3.4], [R, 16.4], [R, 30.0]]) pop(s, layered(bush(rnd, '#6a8a56'), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x, f] of [[L, -24.4, '#e27a8a'], [L, -9.8, '#f0c04a'], [R, 9.6, '#d84a3a'], [R, 23.2, '#e8e0f0']]) pop(s, card(...pot(rnd, f), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.0], [L, -13.4], [R, 6.6], [R, 19.8], [R, 26.8]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  for (const [s, x] of [[L, -20.6], [L, -6.0], [R, 12.4], [R, 27.6]]) {
    const b = pop(s, card(...pigeon(), { seed: Math.round(x * 11) & 255, ppu: 90 }), { x, z: 7.35, layer: 1, size: 0.1 });
    const ph = rnd() * 5;
    K.onStep((t) => { const k = (t + ph) % 3.4; b.h.group.position.y = b.base + (k < 0.25 ? Math.sin(k / 0.25 * Math.PI) * 0.22 : 0); b.node.rotation.z = k > 1.6 && k < 2.0 ? -0.18 : 0; });
  }
}
