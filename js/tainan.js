// Tainan, 台南: sunrise. Chihkan Tower and the Anping Tree House at the back, shophouses and walk-ups, a morning market
// under red lanterns, a convenience store, scooters, banyans, people; sparse bushes, pots, grass and sparrows at the
// kerb. Rows run tallest at the back to smallest at the front; every piece folds forward inside its page.
// Palette (derived from the brief: temple vermilion and brick red lead; sage greens; cream; a sunrise peach ground)
import * as P2 from '../lib/paperkit-2d.js';
import { printText, CJK } from './print.js';
import { palm, roundTree } from './common.js';

const D = P2.draw2;
export const C = {
  brick: '#b4543c', brickD: '#8e3e2e', vermil: '#c65a3e', cream: '#f1e3c6', creamD: '#dcc7a2', tile: '#d77a4c', tileD: '#9c4a34',
  eave: '#5d6b5a', stone: '#cdbfa5', stoneD: '#a8977c', wood: '#7a4a2e', woodL: '#a8703f', leaf: '#7d9156', leafD: '#5c7043', leafL: '#a9b46c',
  trunk: '#6e4a32', lantern: '#d23a2e', gold: '#e3b04a', ink: '#3a2414', glass: '#b9c8c3', teal: '#86aa9e', pink: '#e4a998', skin: '#f0cfb0',
  hill0: '#e7b8a6', hill1: '#cfa58c', hill2: '#a9a27a', sun: '#fbe2bc',
};

const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });
const withText = ([pts, paint], fn) => [pts, (P) => { paint(P); fn(P); }];

// ---- shapes and prints ----------------------------------------------------------------------------------------
function roof(g, ink, cx, y, w, h, tile = C.tile) {
  g.fillStyle = ink(C.eave); D.poly(g, [[cx - w / 2 + 0.25, y], [cx + w / 2 - 0.25, y], [cx + w / 2 + 0.1, y + 0.38], [cx - w / 2 - 0.1, y + 0.38]]);
  g.fillStyle = ink(tile);
  D.poly(g, [[cx - w / 2 - 0.75, y + 0.85], [cx - w / 2 - 0.15, y + 0.32], [cx + w / 2 + 0.15, y + 0.32], [cx + w / 2 + 0.75, y + 0.85], [cx + w / 2 - 0.55, y + h * 0.82], [cx - w / 2 + 0.55, y + h * 0.82]]);
  g.fillStyle = ink(P2.shade(tile, -0.3), 'print');
  for (let x = cx - w / 2 + 0.05; x < cx + w / 2 - 0.1; x += 0.34) D.rect(g, x, y + 0.48, 0.08, h * 0.82 - 0.62);
  g.fillStyle = ink(C.tileD);
  const rw = w * 0.36, ry = y + h * 0.78;
  D.rect(g, cx - rw, ry, rw * 2, 0.32);
  D.poly(g, [[cx - rw + 0.25, ry], [cx - rw - 0.95, ry + h * 0.3 + 0.32], [cx - rw - 0.6, ry + h * 0.3 + 0.45], [cx - rw + 0.4, ry + 0.32]]);
  D.poly(g, [[cx + rw - 0.25, ry], [cx + rw + 0.95, ry + h * 0.3 + 0.32], [cx + rw + 0.6, ry + h * 0.3 + 0.45], [cx + rw - 0.4, ry + 0.32]]);
}
const windowsRow = (g, ink, cx, y, w, n, ww = 0.8, wh = 1.3, col = '#4a2a22') => {
  g.fillStyle = ink(col, 'print');
  for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + 0.5) * (w / n); D.rect(g, x - ww / 2, y, ww, wh, ww * 0.45); }
};

export const chihkan = () => withText(piece((g, ink) => {
  g.fillStyle = ink(C.brick); D.rect(g, -7.5, 0, 15, 2.45, 0.12);                       // the high brick base
  g.fillStyle = ink(P2.shade(C.brick, -0.25), 'print'); for (let y = 0.35; y < 2.3; y += 0.42) D.rect(g, -7.4, y, 14.8, 0.05);
  g.fillStyle = ink(C.stone); D.rect(g, -7.8, 2.35, 15.6, 0.38, 0.06);                  // cap stone
  g.fillStyle = ink(C.stoneD); D.poly(g, [[-1.3, 0], [1.3, 0], [0.9, 2.4], [-0.9, 2.4]]);  // the stair
  g.fillStyle = ink(P2.shade(C.stoneD, -0.2), 'print'); for (let y = 0.3; y < 2.4; y += 0.3) D.rect(g, -1.2 + y * 0.15, y, 2.4 - y * 0.3, 0.05);
  // Haishen Temple (left), two storeys
  let cx = -3.7;
  g.fillStyle = ink(C.vermil); D.rect(g, cx - 2.9, 2.7, 5.8, 2.6);
  g.fillStyle = ink(C.cream); D.rect(g, cx - 3.1, 2.7, 6.2, 0.5);                         // balustrade
  g.fillStyle = ink(C.creamD, 'print'); for (let x = cx - 3; x < cx + 3; x += 0.38) D.rect(g, x, 2.78, 0.12, 0.36);
  windowsRow(g, ink, cx, 3.4, 5.4, 3, 0.95, 1.55);
  roof(g, ink, cx, 5.15, 7.2, 1.3);
  g.fillStyle = ink(C.vermil); D.rect(g, cx - 2.1, 6.25, 4.2, 1.7);
  windowsRow(g, ink, cx, 6.55, 3.8, 2, 0.8, 1.1);
  roof(g, ink, cx, 7.8, 5.8, 1.7);
  // Wenchang Pavilion (right), three tiers, taller
  cx = 3.8;
  g.fillStyle = ink(C.vermil); D.rect(g, cx - 3.0, 2.7, 6.0, 2.8);
  g.fillStyle = ink(C.cream); D.rect(g, cx - 3.2, 2.7, 6.4, 0.5);
  g.fillStyle = ink(C.creamD, 'print'); for (let x = cx - 3.1; x < cx + 3.1; x += 0.38) D.rect(g, x, 2.78, 0.12, 0.36);
  windowsRow(g, ink, cx, 3.45, 5.6, 3, 1.0, 1.7);
  roof(g, ink, cx, 5.35, 7.6, 1.35);
  g.fillStyle = ink(C.vermil); D.rect(g, cx - 2.3, 6.5, 4.6, 1.8);
  windowsRow(g, ink, cx, 6.8, 4.2, 3, 0.7, 1.1);
  roof(g, ink, cx, 8.15, 6.2, 1.45);
  g.fillStyle = ink(C.vermil); D.rect(g, cx - 1.5, 9.4, 3.0, 1.1);
  windowsRow(g, ink, cx, 9.6, 2.6, 2, 0.6, 0.75);
  roof(g, ink, cx, 10.35, 4.6, 1.9);
  g.fillStyle = ink(C.gold); D.ell(g, cx, 12.4, 0.26, 0.3); D.ell(g, cx, 12.85, 0.17, 0.2);
}, 17, 13.4, 22, 'chihkan'), (P) => {
  printText(P, '赤崁樓', 0, 1.25, { size: 0.62, font: CJK, color: '#f3dcc0' });
});

export const tablets = () => piece((g, ink) => {
  g.fillStyle = ink(C.stoneD); D.rect(g, -6.1, 0, 12.2, 0.3, 0.08);                     // the plinth the turtles share
  for (let i = 0; i < 9; i++) {
    const x = -5.2 + i * 1.3;
    g.fillStyle = ink('#8f8a72'); D.ell(g, x, 0.35, 0.55, 0.35);                         // the stone turtle
    g.fillStyle = ink('#6f6a58', 'print'); D.ell(g, x - 0.48, 0.42, 0.14, 0.12);
    g.fillStyle = ink(i % 3 === 1 ? '#c9b99c' : C.stone); D.rect(g, x - 0.38, 0.5, 0.76, 1.6, 0.3);
    g.fillStyle = ink(C.stoneD, 'print'); for (let k = 0; k < 4; k++) D.rect(g, x - 0.05, 0.8 + k * 0.28, 0.1, 0.16);
  }
}, 12.6, 2.2, 36, 'tablets');

/** Anping Tree House: a brick warehouse swallowed by banyan roots, the canopy behind. Returns layers for layeredCard. */
export const treeHouse = (rnd) => {
  const crown = P2.shape.radial(rnd, { cx: 0, cy: 6.6, rx: 6.6, ry: 4.2, lobes: 11, depth: 0.12, stalk: { w: 2.2, base: 0 } });
  const crownPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.leafD, 0.05), P2.shade(C.leafD, -0.15), 0); P.felt(0.4);
    for (const col of [C.leaf, C.leafL]) P.layer((g) => { for (let i = 0; i < 30; i++) { const x = box.x0 + rnd() * box.w, y = box.y0 + box.h * (0.4 + rnd() * 0.58); P2.fillLeaf(g, x, y, box.w * 0.08, rnd() * 6.28, 0.45); } }, col, { depth: 0.8 });
    P.innerShade('#2e2a14', { alpha: 0.35, blurPx: 10 });
  };
  const house = piece((g, ink) => {
    g.fillStyle = ink('#b8683f'); D.poly(g, [[-5.2, 0], [5.2, 0], [5.2, 4.6], [4.1, 5.2], [3.0, 4.7], [1.2, 5.5], [-0.8, 4.9], [-2.6, 5.6], [-4.2, 4.8], [-5.2, 5.1]]);
    g.fillStyle = ink(P2.shade('#b8683f', -0.2), 'print'); for (let y = 0.3; y < 4.8; y += 0.32) for (let x = -5.1 + (Math.round(y * 3) % 2) * 0.3; x < 5; x += 0.62) D.rect(g, x, y, 0.56, 0.04);
    g.fillStyle = ink('#3a2418'); for (const x of [-3.2, 0, 3.2]) D.rect(g, x - 0.85, 0, 1.7, 2.9, 0.85);   // arched openings
    g.fillStyle = ink(C.stone); D.rect(g, -5.3, 0, 10.6, 0.35);
    // banyan roots pouring over the walls: thick strands from a root mass along the top
    g.fillStyle = ink('#7c5838'); D.poly(g, [[-5.3, 4.5], [5.3, 4.4], [5.0, 5.9], [2.2, 6.3], [-1.0, 5.9], [-3.8, 6.4], [-5.2, 5.8]]);
    for (let i = 0; i < 13; i++) {
      const x = -4.9 + i * 0.82 + (rnd() - 0.5) * 0.3, w = 0.18 + rnd() * 0.16, end = rnd() < 0.45 ? 0 : 1.2 + rnd() * 2.2;
      g.fillStyle = ink(i % 2 ? '#8a6440' : '#9c7548');
      g.beginPath(); g.moveTo(x - w, 5.2);
      for (let y = 5.2; y >= end; y -= 0.4) g.lineTo(x - w + Math.sin(y * 1.7 + i) * 0.22, y);
      for (let y = end; y <= 5.2; y += 0.4) g.lineTo(x + w + Math.sin(y * 1.7 + i) * 0.22, y);
      g.closePath(); g.fill();
    }
  }, 12.2, 6.9, 28, 'tree house');
  return [{ pts: crown, paint: crownPaint, z: 0 }, { pts: house[0], paint: house[1], z: 0.45 }];
};

export const qilou = (rnd, { body = '#e6d3b2', shutter = '#6f9a88', sign = '茶', h = 8.4 } = {}) => withText(piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -3, 0, 6, h - 0.6);
  g.fillStyle = ink(P2.shade(body, -0.12)); D.poly(g, [[-3.1, h - 0.7], [3.1, h - 0.7], [2.7, h], [0.6, h], [0.4, h - 0.3], [-0.4, h - 0.3], [-0.6, h], [-2.7, h]]);   // parapet
  g.fillStyle = ink('#4a3024'); for (const x of [-1.95, 0, 1.95]) D.rect(g, x - 0.82, 0, 1.64, 2.5, 0.8);  // arcade
  g.fillStyle = ink(P2.shade(body, -0.18), 'print'); D.rect(g, -3, 2.75, 6, 0.12); D.rect(g, -3, 5.1, 6, 0.12);
  for (const y of [3.2, 5.55]) for (const x of [-1.95, 0, 1.95]) {
    g.fillStyle = ink('#3e2c22'); D.rect(g, x - 0.55, y, 1.1, 1.35);
    g.fillStyle = ink(shutter); D.rect(g, x - 0.75, y, 0.24, 1.35); D.rect(g, x + 0.51, y, 0.24, 1.35);
  }
  g.fillStyle = ink('#d8d4c8'); D.rect(g, 1.6, 4.3, 0.9, 0.55, 0.05);                 // an air conditioner
  g.fillStyle = ink('#a8a49a', 'print'); for (let k = 0; k < 4; k++) D.rect(g, 1.68, 4.4 + k * 0.11, 0.74, 0.04);
  g.fillStyle = ink('#c23a2c'); D.rect(g, -2.85, 3.0, 0.75, 3.6, 0.08);              // a vertical shop sign
}, 6.4, h, 30, 'qilou'), (P) => {
  [...sign].forEach((ch, i) => printText(P, ch, -2.47, 6.1 - i * 0.9, { size: 0.62, font: CJK, color: '#f6e6c8' }));
});

export const walkup = (rnd, { body = '#d9cbb4', h = 9.6, tanks = 2 } = {}) => piece((g, ink) => {
  g.fillStyle = ink(body); D.rect(g, -2.8, 0, 5.6, h - 1);
  g.fillStyle = ink(P2.shade(body, -0.1), 'print'); for (let y = 0.2; y < h - 1.1; y += 0.28) D.rect(g, -2.8, y, 5.6, 0.03);
  g.fillStyle = ink('#4a3a30'); D.rect(g, -0.7, 0, 1.4, 1.9, 0.1);
  for (let f = 0; f < 4; f++) {
    const y = 2.2 + f * ((h - 3.3) / 4);
    g.fillStyle = ink('#3e3430'); D.rect(g, -2.3, y, 1.7, 1.05); D.rect(g, 0.6, y, 1.7, 1.05);
    g.fillStyle = ink('#ece2cc'); D.rect(g, -2.55, y - 0.15, 2.2, 0.55); D.rect(g, 0.35, y - 0.15, 2.2, 0.55);   // balconies
    g.fillStyle = ink('#6a6058', 'print'); for (let x = -2.5; x < 2.5; x += 0.22) if (Math.abs(x + 0.0) > 0.3) D.rect(g, x, y - 0.12, 0.05, 0.5);
    if ((f + Math.floor(rnd() * 2)) % 2) { g.fillStyle = ink('#e2ded2'); D.rect(g, f % 2 ? 1.5 : -2.4, y + 0.6, 0.8, 0.45, 0.05); }
  }
  g.fillStyle = ink('#bfb6a6'); for (let t = 0; t < tanks; t++) D.rect(g, -1.8 + t * 1.6, h - 1, 1.1, 0.95, 0.3);   // rooftop water tanks
}, 6, h, 30, 'walk-up');

export const store = () => withText(piece((g, ink) => {
  g.fillStyle = ink('#efe6d4'); D.rect(g, -3.5, 0, 7, 4.8);
  g.fillStyle = ink('#e88a3a'); D.rect(g, -3.5, 3.25, 7, 0.3);                       // the stripes: orange, green, red
  g.fillStyle = ink('#3f8a5c'); D.rect(g, -3.5, 3.55, 7, 0.32);
  g.fillStyle = ink('#c8402e'); D.rect(g, -3.5, 3.87, 7, 0.28);
  g.fillStyle = ink(C.glass); D.rect(g, -3.1, 0.2, 2.6, 2.75); D.rect(g, 0.5, 0.2, 2.6, 2.75); D.rect(g, -0.4, 0, 0.8, 2.95);
  g.fillStyle = ink('#f6f2e6', 'print'); for (const x of [-2.6, 1.0]) D.poly(g, [[x, 0.4], [x + 0.35, 0.4], [x + 1.1, 2.6], [x + 0.75, 2.6]]);
  g.fillStyle = ink('#d9c9a8', 'print'); for (const x of [-2.9, -2.1, -1.3, 0.7, 1.5, 2.3]) D.rect(g, x, 0.25, 0.55, 0.9);   // shelves of goods
}, 7.2, 4.9, 34, 'store'), (P) => printText(P, '便利商店', 0, 4.48, { size: 0.42, font: CJK, color: '#3a5a40' }));

export const stall = (rnd, kind) => {
  const K = { soup: { awn: ['#c8452d', '#f1e3c6'], sign: '牛肉湯', goods: '#c98a4a' }, fruit: { awn: ['#5f8a5c', '#f1e3c6'], sign: '水果', goods: '#e0a03a' },
    tea: { awn: ['#e08a3a', '#f6e8cc'], sign: '珍珠奶茶', goods: '#c8a07a' } }[kind];
  return withText(piece((g, ink) => {
    g.fillStyle = ink(C.wood); D.rect(g, -3.1, 0, 0.22, 4.4); D.rect(g, 2.88, 0, 0.22, 4.4);
    // the vendor behind the counter
    g.fillStyle = ink(['#5a7aa0', '#e0b8a0', '#7a5a8a'][Math.floor(rnd() * 3)]); D.rect(g, -0.6, 1.8, 1.2, 1.3, 0.3);
    g.fillStyle = ink(C.skin); D.ell(g, 0, 3.35, 0.36, 0.4);
    g.fillStyle = ink('#2e2018'); D.ell(g, 0, 3.6, 0.38, 0.24);
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.13, 3.3, 0.04, 0.05); D.ell(g, 0.13, 3.3, 0.04, 0.05);
    g.fillStyle = ink(C.woodL); D.rect(g, -2.9, 0, 5.8, 2.0, 0.08);                    // counter
    g.fillStyle = ink(P2.shade(C.woodL, -0.25), 'print'); for (let x = -2.8; x < 2.9; x += 0.5) D.rect(g, x, 0.1, 0.05, 1.8);
    g.fillStyle = ink(K.goods); for (let i = 0; i < 6; i++) D.ell(g, -2.3 + i * 0.92, 2.15, 0.32, 0.22);
    if (kind === 'soup') { g.fillStyle = ink('#8a8a84'); D.rect(g, 1.2, 2.0, 1.2, 0.8, 0.15); }
    // awning: alternating cut stripes, a scalloped hem
    for (let i = 0; i < 8; i++) { g.fillStyle = ink(K.awn[i % 2]); D.poly(g, [[-3.4 + i * 0.85, 4.3], [-3.4 + (i + 1) * 0.85, 4.3], [-3.1 + (i + 1) * 0.775, 5.2], [-3.1 + i * 0.775, 5.2]]); }
    g.fillStyle = ink(K.awn[0]); for (let i = 0; i < 8; i++) D.ell(g, -2.98 + i * 0.85, 4.3, 0.42, 0.2);
    g.fillStyle = ink(C.cream); D.rect(g, -1.6, 0.55, 3.2, 0.85, 0.1);                 // the sign board
  }, 6.8, 5.3, 32, `stall ${kind}`), (P) => printText(P, K.sign, 0, 0.98, { size: 0.52, font: CJK, color: '#7a2a20' }));
};

/** A string of red lanterns between two poles; the lanterns are lit panes (glow). */
export const lanterns = (w, n) => {
  const sag = (x) => 5.7 - 0.9 * (1 - (2 * x / w) ** 2);
  const L = (n) => Array.from({ length: n }, (_, i) => -w / 2 + (i + 1) * w / (n + 1));
  const draw = (g, ink) => {
    g.fillStyle = ink(C.wood); D.rect(g, -w / 2 - 0.12, 0, 0.24, 6.2); D.rect(g, w / 2 - 0.12, 0, 0.24, 6.2);
    g.fillStyle = ink('#4a2e20'); g.beginPath(); for (let x = -w / 2; x <= w / 2; x += 0.25) g.lineTo(x, sag(x) + 0.07); for (let x = w / 2; x >= -w / 2; x -= 0.25) g.lineTo(x, sag(x) - 0.07); g.closePath(); g.fill();
    for (const x of L(n)) {
      const y = sag(x);
      g.fillStyle = ink('#4a2e20'); D.rect(g, x - 0.05, y - 0.5, 0.1, 0.5);
      g.fillStyle = ink(C.lantern); D.ell(g, x, y - 1.05, 0.5, 0.6);
      g.fillStyle = ink(C.gold); D.rect(g, x - 0.28, y - 0.55, 0.56, 0.14); D.rect(g, x - 0.28, y - 1.69, 0.56, 0.14); D.rect(g, x - 0.06, y - 2.15, 0.12, 0.5);
      g.fillStyle = ink(P2.shade(C.lantern, -0.25), 'print'); D.rect(g, x - 0.02, y - 1.6, 0.04, 1.0); D.rect(g, x - 0.28, y - 1.6, 0.04, 0.95); D.rect(g, x + 0.24, y - 1.6, 0.04, 0.95);
    }
  };
  const [pts, paint] = piece(draw, w + 0.6, 6.3, 26, 'lanterns');
  return [pts, (P) => { paint(P); P.glow((g) => { for (const x of L(n)) D.ell(g, x, sag(x) - 1.05, 0.2, 0.34); }); }];
};

export const person = (rnd, i) => {
  const shirts = ['#5d7fa6', '#e0a46e', '#8f6aa0', '#7aa088', '#d97a6a', '#e8d4a4'], pants = ['#3e4a62', '#6a5444', '#2f3a48', '#8a7a64'];
  const hairs = ['#2a1c16', '#4a2c1e', '#1e1612'];
  const shirt = shirts[i % shirts.length], pant = pants[(i * 3 + 1) % pants.length], hair = hairs[i % hairs.length], longHair = i % 3 === 1, bag = i % 2 === 0;
  return piece((g, ink) => {
    if (longHair) { g.fillStyle = ink(hair); D.rect(g, -0.42, 1.95, 0.84, 1.0, 0.3); }
    g.fillStyle = ink(pant); D.rect(g, -0.34, 0.15, 0.3, 1.25, 0.08); D.rect(g, 0.04, 0.15, 0.3, 1.25, 0.08);
    g.fillStyle = ink('#3a2a22'); D.rect(g, -0.4, 0, 0.38, 0.22, 0.08); D.rect(g, 0.02, 0, 0.38, 0.22, 0.08);
    g.fillStyle = ink(C.skin); D.rect(g, -0.68, 1.35, 0.2, 0.95, 0.1); D.rect(g, 0.48, 1.35, 0.2, 0.95, 0.1);
    g.fillStyle = ink(shirt); D.rect(g, -0.52, 1.3, 1.04, 1.1, 0.22); D.rect(g, -0.7, 1.95, 0.26, 0.45, 0.1); D.rect(g, 0.44, 1.95, 0.26, 0.45, 0.1);
    g.fillStyle = ink(C.skin); D.ell(g, 0, 2.72, 0.38, 0.42);
    g.fillStyle = ink(hair); D.ell(g, 0, 2.96, 0.41, 0.26); D.rect(g, -0.41, 2.7, 0.16, 0.3); D.rect(g, 0.25, 2.7, 0.16, 0.3);
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.14, 2.66, 0.04, 0.05); D.ell(g, 0.14, 2.66, 0.04, 0.05);
    g.fillStyle = ink('#e08a7a', 'print'); D.ell(g, -0.24, 2.55, 0.06, 0.04); D.ell(g, 0.24, 2.55, 0.06, 0.04);
    if (bag) { g.fillStyle = ink(['#f1e3c6', '#c8452d', '#e0b04a'][i % 3]); D.rect(g, 0.55, 1.0, 0.6, 0.6, 0.06); }
  }, 2.6, 3.3, 44, 'person');
};

export const scooter = (col) => piece((g, ink) => {
  g.fillStyle = ink('#2e2622'); D.ell(g, -0.95, 0.38, 0.38, 0.38); D.ell(g, 0.95, 0.38, 0.38, 0.38);
  g.fillStyle = ink('#9a948c', 'print'); D.ell(g, -0.95, 0.38, 0.14, 0.14); D.ell(g, 0.95, 0.38, 0.14, 0.14);
  g.fillStyle = ink(col); D.poly(g, [[-1.35, 0.55], [0.2, 0.55], [0.55, 0.75], [0.95, 1.7], [0.7, 1.75], [0.35, 0.95], [-0.2, 0.9], [-1.25, 1.1]]);
  g.fillStyle = ink('#3a2e28'); D.rect(g, -1.15, 1.05, 1.0, 0.22, 0.1);
  g.fillStyle = ink('#4a4440'); D.poly(g, [[0.86, 0.38], [1.04, 0.38], [0.98, 1.78], [0.8, 1.78]]); D.rect(g, 0.62, 1.7, 0.5, 0.12, 0.05);
  g.fillStyle = ink('#f6ead0'); D.ell(g, 1.0, 1.45, 0.12, 0.1);
}, 2.9, 2.0, 50, 'scooter');

export const banyan = (rnd) => {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: 4.9, rx: 2.3, ry: 2.3, lobes: 9, depth: 0.14, stalk: { w: 0.75, base: 0 } });
  const paint = (P) => {
    const { box, g } = P;
    P.fill(C.trunk);
    P.layer((gg) => { for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.32; gg.fillRect(x, 0, 0.07, 3.2 - (i % 3) * 0.4); } }, '#8a6440', { depth: 0.5 });   // aerial roots
    P.layer((gg) => { gg.beginPath(); gg.ellipse(0, 4.9, 2.3, 2.3, 0, 0, 7); gg.fill(); }, C.leafD, { depth: 0.6 });
    for (const col of [C.leaf, C.leafL]) P.layer((gg) => { for (let i = 0; i < 20; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.0; P2.fillLeaf(gg, Math.cos(a) * r, 4.9 + Math.sin(a) * r, 0.55, rnd() * 6.28, 0.45); } }, col, { depth: 0.7 });
    P.innerShade('#2e2a14', { alpha: 0.3, blurPx: 8 }); void box; void g;
  };
  return [pts, paint];
};

export const bush = (rnd, col = C.leafD) => {
  const w = 2.2 + rnd() * 0.8;
  const mound = (ww, hh, lobes) => P2.roughen(P2.shape.mound(rnd, { w: ww, h: hh, lobes, depth: 0.2 }), rnd);
  const paint = (c, k) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0); P.felt(0.4); P.layer((g) => { const { box } = P; for (let i = 0; i < 14 * k; i++) P2.fillLeaf(g, box.x0 + rnd() * box.w, box.y0 + rnd() * box.h * 0.9, box.w * 0.12, rnd() * 6.28, 0.45); }, P2.shade(c, 0.22), { depth: 0.6 }); P.innerShade('#2e2a14', { alpha: 0.3, blurPx: 6 }); };
  return [{ pts: mound(w, w * 0.5, 6), paint: paint(col, 1), z: 0 }, { pts: mound(w * 0.72, w * 0.34, 5), paint: paint(P2.mix(col, '#e8d8a8', 0.35), 0.7), z: 0.3 }];
};

export const pot = (rnd, flower) => piece((g, ink) => {
  g.fillStyle = ink(C.leafD); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; D.ell(g, Math.sin(a) * 0.45, 0.95 + Math.cos(a) * 0.35, 0.22, 0.4, a); }
  g.fillStyle = ink(C.leafD); D.rect(g, -0.08, 0.6, 0.16, 0.9);
  g.fillStyle = ink(flower); for (let i = 0; i < 4; i++) D.ell(g, -0.45 + i * 0.3, 1.35 + (i % 2) * 0.2, 0.16, 0.16);
  g.fillStyle = ink('#b8603c'); D.poly(g, [[-0.48, 0.72], [0.48, 0.72], [0.36, 0], [-0.36, 0]]);
  g.fillStyle = ink('#c9744c'); D.rect(g, -0.55, 0.62, 1.1, 0.18, 0.05);
}, 1.4, 1.7, 60, 'pot');

export const tuft = (rnd) => [P2.shape.mound(rnd, { w: 1.6, h: 0.8, lobes: 7, depth: 0.42 }), (P) => { P.gradient('#a9b46c', '#7d9156', 0); P.marks('tick', { color: '#5c7043', alpha: 0.5, size: 0.12 }); P.innerShade('#2e2a14', { alpha: 0.25, blurPx: 5 }); }];

export const sparrow = () => piece((g, ink) => {
  g.fillStyle = ink('#8a6446'); D.poly(g, [[-0.25, 0.33], [-0.62, 0.42], [-0.6, 0.3], [-0.25, 0.24]]);
  g.fillStyle = ink('#9c7452'); D.ell(g, -0.05, 0.3, 0.3, 0.2);
  g.fillStyle = ink('#e6d2b4'); D.ell(g, 0.0, 0.24, 0.2, 0.11);
  g.fillStyle = ink('#7a5236'); D.ell(g, 0.22, 0.46, 0.15, 0.14);
  g.fillStyle = ink('#3a2a1c'); D.poly(g, [[0.35, 0.47], [0.46, 0.43], [0.35, 0.41]]); D.rect(g, -0.07, 0, 0.04, 0.2); D.rect(g, 0.04, 0, 0.04, 0.2);
  g.fillStyle = ink('#1a120c', 'print'); D.ell(g, 0.27, 0.49, 0.025, 0.025);
}, 1.4, 0.72, 90, 'sparrow');

/** Hills behind the town at sunrise, three stepped sails; the far one carries the low sun. */
export function hills(rnd, w, sun) {
  const sail = (h, ph, k) => { const p = [[w / 2, 0]]; for (let i = 0; i <= 40; i++) { const t = i / 40, x = w / 2 - t * w; p.push([x, h * (0.72 + 0.16 * Math.sin(t * 5.3 + ph) + 0.1 * Math.sin(t * 11 + ph * 2)) * (0.75 + 0.25 * Math.sin(t * Math.PI))]); } p.push([-w / 2, 0]); return p; };
  const hillPaint = (col, withSun) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0); P.felt(0.35);
    if (withSun) P.layer((g) => { g.beginPath(); g.arc(sun, box.y1 * 0.72, 1.6, 0, 7); g.fill(); }, C.sun, { depth: 0.7 });
    P.layer((g) => { for (let i = 0; i < 16; i++) { const x = box.x0 + rnd() * box.w; g.beginPath(); g.ellipse(x, box.h * (0.25 + rnd() * 0.25), 0.5, 0.35, 0, 0, 7); g.fill(); } }, P2.shade(col, -0.12), { depth: 0.5 });
    P.innerShade('#5a3020', { alpha: 0.25, blurPx: 10 });
  };
  return [{ pts: sail(6.2, 0.4), paint: hillPaint(C.hill0, sun != null), z: 0 }, { pts: sail(4.6, 1.9), paint: hillPaint(C.hill1), z: 0.5 }, { pts: sail(3.2, 3.1), paint: hillPaint(C.hill2), z: 1.0 }];
}

/** The hero's Tainan prop: a cup of bubble tea. */
export const boba = () => piece((g, ink) => {
  g.fillStyle = ink('#e86a5a'); D.rect(g, 0.04, 0.6, 0.06, 0.42);                    // straw
  g.fillStyle = ink('#e8dcc8'); D.poly(g, [[-0.2, 0.66], [0.2, 0.66], [0.16, 0], [-0.16, 0]]);
  g.fillStyle = ink('#c8935e'); D.poly(g, [[-0.18, 0.5], [0.18, 0.5], [0.155, 0.02], [-0.155, 0.02]]);
  g.fillStyle = ink('#2a1a12', 'print'); for (const [x, y] of [[-0.08, 0.08], [0.05, 0.07], [-0.02, 0.15], [0.09, 0.16], [-0.1, 0.2]]) D.ell(g, x, y, 0.035, 0.035);
  g.fillStyle = ink('#f4ecdc'); D.rect(g, -0.22, 0.64, 0.44, 0.06, 0.02);
}, 0.5, 1.05, 140, 'boba');

// ---- the spread ---------------------------------------------------------------------------------------------------
/** K: pop(side, node, opts) -> piece; card(pts, paint, opts); layered(layers, opts); cross(pts, paint, opts);
 *  life; bursts; glowing(piece); onStep(fn); rnd. */
export function buildTainan(K) {
  const rnd = P2.rng(2024), { pop, card, layered, cross } = K;
  const L = -1, R = 1;
  // layer 7: hills; 6: the two landmarks; 5: houses; 4: tablets, store; 3: market; 2: people, trees, scooters; 1: kerb
  pop(L, layered(hills(rnd, 30, -24), { seed: 11 }), { x: -16, z: -10.8, layer: 7, size: 0.9 });
  pop(R, layered(hills(rnd, 30, null), { seed: 13 }), { x: 16, z: -10.8, layer: 7, size: 0.9 });
  const ck = pop(L, card(...chihkan(), { seed: 21, ppu: 44 }), { x: -15.5, z: -8.4, layer: 6, size: 0.9 });
  K.delight(ck, (p) => K.bursts.spawn(p.world(0, 11, 0.5), { count: 26, colors: ['#d23a2e', '#e3b04a', '#f1e3c6'], speed: [1.2, 2.4] }), 'bell');
  const th = pop(R, layered(treeHouse(rnd), { seed: 23, pxPerUnit: 44 }), { x: 13.5, z: -8.2, layer: 6, size: 0.9 });
  K.delight(th, (p) => K.bursts.spawn(p.world(0, 8, 0.5), { count: 24, colors: ['#7d9156', '#a9b46c', '#5c7043'], speed: [0.8, 1.8], upBoost: 0.6 }), 'leaves');
  pop(L, card(...qilou(rnd, { body: '#e6d3b2', shutter: '#6f9a88', sign: '茶行' }), { seed: 31 }), { x: -27.6, z: -6.2, layer: 5 });
  pop(L, card(...qilou(rnd, { body: '#e8c6b0', shutter: '#8a6a9a', sign: '布莊', h: 7.8 }), { seed: 33 }), { x: -4.0, z: -6.0, layer: 5 });
  pop(R, card(...walkup(rnd, { body: '#d9cbb4', h: 9.6 }), { seed: 35 }), { x: 4.2, z: -6.4, layer: 5 });
  pop(R, card(...walkup(rnd, { body: '#cdbfae', h: 9.0, tanks: 1 }), { seed: 37 }), { x: 26.6, z: -7.0, layer: 5 });
  // denser: a back band of taller walk-ups in the gaps (never in front of the tower or the tree house)
  pop(L, card(...walkup(rnd, { body: '#e2d4c0', h: 9.4 }), { seed: 141 }), { x: -28.8, z: -9.8, layer: 6.5 });
  pop(L, card(...walkup(rnd, { body: '#d6c8b8', h: 10.2, tanks: 1 }), { seed: 143 }), { x: -3.4, z: -9.8, layer: 6.5 });
  pop(R, card(...walkup(rnd, { body: '#e0cfbf', h: 10.6 }), { seed: 145 }), { x: 3.4, z: -9.8, layer: 6.5 });
  pop(R, card(...walkup(rnd, { body: '#d2c4b2', h: 9.8, tanks: 1 }), { seed: 147 }), { x: 22.0, z: -9.6, layer: 6.5 });
  pop(R, card(...walkup(rnd, { body: '#e6d8c4', h: 11.0 }), { seed: 149 }), { x: 28.8, z: -9.8, layer: 6.5 });
  pop(R, card(...qilou(rnd, { body: '#efd9bf', shutter: '#c8743c', sign: '冰店', h: 8.0 }), { seed: 151 }), { x: 20.6, z: -5.6, layer: 5 });
  pop(L, card(...qilou(rnd, { body: '#dfe0cc', shutter: '#5f8a7a', sign: '餅舖', h: 7.4 }), { seed: 153 }), { x: -28.0, z: -3.6, layer: 4.5 });
  pop(L, card(...tablets(), { seed: 41 }), { x: -15.5, z: -5.4, layer: 4 });
  pop(R, card(...store(), { seed: 43 }), { x: 24.0, z: -3.4, layer: 4 });
  // the market: lantern strings, three stalls with vendors (steam from the soup)
  for (const [side, x, w, n] of [[L, -15.5, 19, 9], [R, 12.2, 15.4, 7]]) {
    const lp = pop(side, card(...lanterns(w, n), { seed: 51 + n, glow: 1 }), { x, z: -2.8, layer: 3.5, sway: 0.25 });
    K.glowing(lp);
    K.delight(lp, (p) => p.flare(3.2), 'lantern');
  }
  const soup = pop(L, card(...stall(rnd, 'soup'), { seed: 61 }), { x: -21.4, z: -1.0, layer: 3 });
  K.life.puffs({ at: [{ object: soup.node, offset: [1.8, 3.0, 0.3] }], perEmitter: 3, life: 3.0, rise: 0.45, size: [0.1, 0.2] });
  const tea = pop(L, card(...stall(rnd, 'tea'), { seed: 63 }), { x: -9.4, z: -1.0, layer: 3 });
  const fruit = pop(R, card(...stall(rnd, 'fruit'), { seed: 65 }), { x: 8.4, z: -1.0, layer: 3 });
  for (const s of [soup, tea, fruit]) K.delight(s, (p) => K.bursts.spawn(p.world(0, 4.6, 0.4), { count: 16, colors: ['#f6ead2', '#e3b04a', '#c8452d'], speed: [0.8, 1.6] }), 'yum');
  pop(R, card(...stall(rnd, 'soup'), { seed: 67 }), { x: 16.6, z: -1.0, layer: 3 });
  // people browsing, scooters, banyans
  [[L, -25.6, 2.2], [L, -17.6, 1.6], [L, -13.0, 2.6], [L, -5.0, 2.0], [R, 5.6, 2.3], [R, 12.8, 1.7], [R, 21.0, 2.6]].forEach(([s, x, z], i) =>
    pop(s, card(...person(rnd, i), { seed: 70 + i, ppu: 56 }), { x, z, layer: 2, size: 0.3 }));
  pop(L, card(...scooter('#9fc4b4'), { seed: 81, ppu: 56 }), { x: -29.0, z: 3.4, layer: 2, size: 0.3 });
  pop(R, card(...scooter('#e8d4b0'), { seed: 83, ppu: 56 }), { x: 17.8, z: 3.2, layer: 2, size: 0.3 });
  const rider = pop(R, card(...scooter('#d97a6a'), { seed: 85, ppu: 56 }), { x: 4, z: 4.1, layer: 2, size: 0.3 });
  K.onStep((t, dt) => { if (rider.h.p > 0.95) { rider.x += dt * 2.2; if (rider.x > 29.5) rider.x = 2.5; rider.h.group.position.x = rider.x; } });
  pop(L, cross(...banyan(rnd), { seed: 91 }), { x: -29.6, z: 0.6, layer: 2, size: 0.5, sway: 0.35 });
  pop(R, cross(...banyan(rnd), { seed: 93 }), { x: 29.4, z: 1.2, layer: 2, size: 0.5, sway: 0.35 });
  // mixed trees in the gaps between the stalls: palms and round mango-green trees
  for (const [side, x, z, kind, sd] of [[L, -15.4, 0.2, 'round', 161], [L, -3.2, 0.4, 'palm', 163], [L, -25.6, -2.6, 'palm', 165], [R, 2.8, 0.3, 'palm', 167],
    [R, 12.5, -2.4, 'round', 169], [R, 22.4, 0.4, 'palm', 171], [R, 25.8, 1.0, 'round', 173]]) {
    const r = P2.rng(sd), tr = kind === 'palm' ? palm(r, { h: 5.6 + r() * 1.2, lean: (r() - 0.5) * 1.2 }) : roundTree(r, { col: sd % 4 === 1 ? '#6f8f4a' : '#7d9156', h: 4.0 + r() * 0.8, r: 1.2 + r() * 0.35 });
    pop(side, cross(...tr, { seed: sd }), { x, z, layer: 2.8, size: 0.45, sway: 0.35 });
  }
  // the kerb: sparse bushes, pots, grass, sparrows
  for (const [s, x] of [[L, -30.2], [L, -19.4], [L, -1.8], [R, 3.2], [R, 15.0], [R, 24.6]]) pop(s, layered(bush(rnd), { seed: Math.round(x * 7) & 255 }), { x, z: 5.9, layer: 1, size: 0.3, sway: 0.4 });
  for (const [s, x, f] of [[L, -24.2, '#e27a8a'], [L, -12.6, '#f0c04a'], [L, -6.0, '#e8e0f0'], [R, 8.6, '#e27a8a'], [R, 19.6, '#f0c04a'], [R, 30.4, '#d84a3a']]) pop(s, card(...pot(rnd, f), { seed: Math.round(x * 3) & 255, ppu: 64 }), { x, z: 6.3, layer: 1, size: 0.2 });
  for (const [s, x] of [[L, -27.4], [L, -15.8], [L, -9.0], [R, 6.2], [R, 11.6], [R, 27.4]]) pop(s, card(...tuft(rnd), { seed: Math.round(x * 5) & 255, ppu: 64 }), { x, z: 6.8, layer: 1, size: 0.2, sway: 0.5 });
  for (const [s, x] of [[L, -22.2], [L, -10.6], [R, 9.8], [R, 25.2]]) {
    const b = pop(s, card(...sparrow(), { seed: Math.round(x * 11) & 255, ppu: 90 }), { x, z: 7.35, layer: 1, size: 0.1 });
    const ph = rnd() * 5, home = x;
    K.onStep((t) => {   // a hop now and then, a little way along the kerb and back
      const k = (t + ph) % 4.2, y = k < 0.3 ? Math.sin(k / 0.3 * Math.PI) * 0.3 : 0;
      b.h.group.position.y = b.base + y; b.h.group.position.x = home + Math.sin(Math.floor((t + ph) / 4.2) * 1.7) * 0.4;
    });
  }
}
