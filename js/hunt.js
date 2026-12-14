// The scavenger hunt: one small paper treasure tucked into every city, half hidden behind the front planting. A tap
// collects it into the passport's Treasures page. Each treasure is a drawn card (units, y up from the ground, x
// centred): the same drawing cuts the card and paints its icon for the passport and the hunt card.
import * as P2 from '../lib/paperkit-2d.js';

const D = P2.draw2;
const ring = (g, x, y, r0, r1, a0 = 0, a1 = Math.PI * 2) => { g.beginPath(); g.arc(x, y, r1, a0, a1); g.arc(x, y, r0, a1, a0, true); g.closePath(); g.fill(); };

export const TREASURES = {
  tainan: {
    name: 'Bubble tea', hint: 'Something sweet and chewy waits behind the bushes', side: 1, x: 16.65, z: 5.35, w: 0.95, h: 1.6,
    draw(g, ink) {
      g.fillStyle = ink('#e0574a'); D.poly(g, [[0.04, 0.9], [0.13, 0.9], [0.36, 1.6], [0.27, 1.6]]);           // the straw
      g.fillStyle = ink('#e9e2d4'); D.poly(g, [[-0.36, 0], [0.36, 0], [0.44, 1.0], [-0.44, 1.0]]);             // the cup
      g.fillStyle = ink('#c99b6c'); D.poly(g, [[-0.34, 0.04], [0.34, 0.04], [0.4, 0.78], [-0.4, 0.78]]);       // milk tea
      g.fillStyle = ink('#f4efe6'); D.ell(g, 0, 1.0, 0.47, 0.14);                                               // the lid
      g.fillStyle = ink('#3a2418', 'print'); for (const [x, y] of [[-0.2, 0.12], [0, 0.1], [0.2, 0.13], [-0.1, 0.25], [0.12, 0.27], [0.27, 0.24], [-0.27, 0.26]]) D.ell(g, x, y, 0.07, 0.07);
      g.fillStyle = ink('#e0574a', 'print'); D.rect(g, -0.4, 0.5, 0.82, 0.08);
    },
  },
  tokyo: {
    name: 'Lucky cat', hint: 'A little cat waves hello from behind the bushes', side: -1, x: -16.2, z: 5.35, w: 1.05, h: 1.45,
    draw(g, ink) {
      g.fillStyle = ink('#f6f1e8');
      D.rect(g, -0.42, 0, 0.84, 0.82, 0.2);                                       // body
      D.ell(g, 0, 0.98, 0.4, 0.34);                                               // head
      D.poly(g, [[-0.38, 1.1], [-0.3, 1.4], [-0.14, 1.24]]); D.poly(g, [[0.38, 1.1], [0.3, 1.4], [0.14, 1.24]]);   // ears
      D.rect(g, 0.32, 0.6, 0.2, 0.6, 0.09);                                       // the raised paw
      g.fillStyle = ink('#d8433a'); D.rect(g, -0.36, 0.64, 0.72, 0.09, 0.04);     // collar
      g.fillStyle = ink('#e8b839', 'print'); D.ell(g, 0, 0.6, 0.08, 0.08); D.ell(g, -0.12, 0.3, 0.17, 0.17);       // bell, gold coin
      g.fillStyle = ink('#2a2420', 'print'); D.ell(g, -0.14, 1.0, 0.04, 0.05); D.ell(g, 0.14, 1.0, 0.04, 0.05); D.ell(g, 0, 0.9, 0.03, 0.02);
      g.fillStyle = ink('#e88a8a', 'print'); D.poly(g, [[-0.3, 1.14], [-0.28, 1.3], [-0.2, 1.2]]); D.poly(g, [[0.3, 1.14], [0.28, 1.3], [0.2, 1.2]]);
    },
  },
  budapest: {
    name: 'Colour cube', hint: 'A colourful puzzle hides behind the bushes', side: -1, x: -16.6, z: 5.35, w: 1.1, h: 1.15,
    draw(g, ink) {
      const C = ['#d8433a', '#f0f0ea', '#3f7cc4', '#e8b839', '#4a9a5a', '#e98a3a'];
      g.fillStyle = ink('#2a2622'); D.poly(g, [[-0.5, 0], [0.32, 0], [0.32, 0.82], [0.52, 1.12], [-0.3, 1.12], [-0.5, 0.82]]);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = ink(C[(i * 2 + j * 3) % 6], 'print'); D.rect(g, -0.47 + i * 0.265, 0.03 + j * 0.265, 0.24, 0.24, 0.03); }
      for (let i = 0; i < 3; i++) { g.fillStyle = ink(C[(i + 4) % 6], 'print'); const x = -0.47 + i * 0.265; D.poly(g, [[x + 0.02, 0.85], [x + 0.25, 0.85], [x + 0.31, 0.95], [x + 0.08, 0.95]]); }
      for (let i = 0; i < 3; i++) { g.fillStyle = ink(C[(i + 1) % 6], 'print'); const x = -0.41 + i * 0.265; D.poly(g, [[x + 0.04, 0.98], [x + 0.27, 0.98], [x + 0.33, 1.09], [x + 0.1, 1.09]]); }
    },
  },
  vienna: {
    name: 'Chocolate cake', hint: 'Something sweet from a café, set down behind the bushes', side: 1, x: 17.3, z: 5.35, w: 1.4, h: 1.05,
    draw(g, ink) {
      g.fillStyle = ink('#f4f1ea'); D.ell(g, 0, 0.06, 0.68, 0.08);                                             // the plate
      g.fillStyle = ink('#4a2a1c'); D.poly(g, [[-0.55, 0.08], [0.55, 0.08], [0.55, 0.72], [-0.55, 0.42]]);     // the slice, side on
      g.fillStyle = ink('#e3c27a', 'print'); D.poly(g, [[-0.55, 0.24], [0.55, 0.24], [0.55, 0.3], [-0.55, 0.3]]);   // the apricot layer
      g.fillStyle = ink('#2e1810'); D.poly(g, [[-0.58, 0.4], [0.58, 0.7], [0.58, 0.8], [-0.58, 0.5]]);          // glaze
      g.fillStyle = ink('#fbf6ee'); D.ell(g, 0.28, 0.86, 0.18, 0.12);                                          // cream
      g.fillStyle = ink('#c8302c'); D.ell(g, 0.3, 0.98, 0.08, 0.08);
    },
  },
  dubrovnik: {
    name: 'Seashell', hint: 'A gift from the sea, washed up behind the bushes', side: -1, x: -16.6, z: 5.35, w: 1.1, h: 0.95,
    draw(g, ink) {
      g.fillStyle = ink('#f2b9a4'); g.beginPath(); g.moveTo(-0.12, 0.05); g.lineTo(0.12, 0.05);
      g.quadraticCurveTo(0.62, 0.35, 0.5, 0.72); g.quadraticCurveTo(0, 1.05, -0.5, 0.72); g.quadraticCurveTo(-0.62, 0.35, -0.12, 0.05); g.fill();
      g.fillStyle = ink('#f2b9a4'); D.poly(g, [[-0.22, 0], [0.22, 0], [0.14, 0.12], [-0.14, 0.12]]);
      g.fillStyle = ink('#d98670', 'print'); for (let i = -3; i <= 3; i++) { const a = i * 0.21; D.poly(g, [[0, 0.06], [Math.sin(a) * 0.55 - 0.025, 0.06 + Math.cos(a) * 0.82], [Math.sin(a) * 0.55 + 0.025, 0.06 + Math.cos(a) * 0.82]]); }
    },
  },
  milan: {
    name: 'Espresso cup', hint: 'A quick coffee, left behind the bushes', side: 1, x: 19.2, z: 5.35, w: 1.2, h: 0.85,
    draw(g, ink) {
      g.fillStyle = ink('#f6f3ee'); D.ell(g, 0, 0.07, 0.56, 0.08);                                             // saucer
      g.fillStyle = ink('#f6f3ee'); ring(g, 0.36, 0.46, 0.07, 0.17, -Math.PI / 2, Math.PI / 2);                // handle
      g.fillStyle = ink('#f6f3ee'); D.poly(g, [[-0.3, 0.1], [0.3, 0.1], [0.38, 0.7], [-0.38, 0.7]]);           // cup
      g.fillStyle = ink('#5a3420'); D.ell(g, 0, 0.7, 0.38, 0.07);                                              // coffee
      g.fillStyle = ink('#3a6a8a', 'print'); D.rect(g, -0.33, 0.42, 0.68, 0.06);
    },
  },
  paris: {
    name: 'Croissant', hint: 'Breakfast rolled off a café table, behind the bushes', side: -1, x: -5.1, z: 5.25, w: 1.5, h: 0.8,
    draw(g, ink) {
      const segs = [[-0.55, 0.22, 0.17, 0.12], [-0.3, 0.32, 0.21, 0.19], [0, 0.38, 0.25, 0.26], [0.3, 0.32, 0.21, 0.19], [0.55, 0.22, 0.17, 0.12]];
      g.fillStyle = ink('#c7862e'); for (const [x, y, rx, ry] of segs) D.ell(g, x, y, rx, ry);
      g.fillStyle = ink('#e0a64c', 'print'); for (const [x, y, rx, ry] of segs) D.ell(g, x - rx * 0.12, y + ry * 0.2, rx * 0.6, ry * 0.5);
      g.fillStyle = ink('#c7862e'); D.rect(g, -0.62, 0.05, 1.24, 0.15, 0.06);
    },
  },
  london: {
    name: 'Lost umbrella', hint: 'Someone forgot this behind the bushes on a rainy evening', side: 1, x: 16.9, z: 5.35, w: 1.5, h: 1.55,
    draw(g, ink) {
      g.fillStyle = ink('#3a2e2a'); D.rect(g, -0.03, 0.12, 0.07, 1.2); ring(g, -0.1, 0.18, 0.04, 0.11, Math.PI, Math.PI * 2);   // shaft, crook
      g.fillStyle = ink('#3b4f86'); g.beginPath(); g.moveTo(-0.72, 1.12); g.quadraticCurveTo(-0.6, 1.52, 0, 1.55); g.quadraticCurveTo(0.6, 1.52, 0.72, 1.12);
      for (let i = 3; i >= -3; i--) g.quadraticCurveTo(i * 0.24 + 0.12, 1.2, i * 0.24, 1.12);
      g.fill();
      g.fillStyle = ink('#c8302c', 'print'); for (const x of [-0.36, 0.12]) D.poly(g, [[x, 1.13], [x + 0.24, 1.13], [x + 0.14, 1.5], [x + 0.02, 1.5]]);
      g.fillStyle = ink('#3a2e2a'); D.rect(g, -0.02, 1.5, 0.05, 0.12);
    },
  },
  shanghai: {
    name: 'Soup dumplings', hint: 'A steaming basket, set down behind the bushes', side: -1, x: -16.8, z: 5.35, w: 1.35, h: 1.0,
    draw(g, ink) {
      g.fillStyle = ink('#f6efe2'); for (const x of [-0.34, 0, 0.34]) { D.ell(g, x, 0.62, 0.2, 0.16); D.poly(g, [[x - 0.06, 0.7], [x + 0.06, 0.7], [x, 0.9]]); }   // dumplings
      g.fillStyle = ink('#c9a46a'); D.rect(g, -0.62, 0, 1.24, 0.6, 0.06);        // the steamer
      g.fillStyle = ink('#a8844c', 'print'); for (const y of [0.08, 0.5]) D.rect(g, -0.62, y, 1.24, 0.05);
      g.fillStyle = ink('#b8935a', 'print'); for (let i = 0; i < 9; i++) D.rect(g, -0.56 + i * 0.14, 0.14, 0.03, 0.34);
      g.fillStyle = ink('#d8cfbf', 'print'); for (const x of [-0.34, 0, 0.34]) D.rect(g, x - 0.01, 0.66, 0.02, 0.12);
    },
  },
};

/** The treasure's card ([pts, paint]) for makeCard. */
export const treasureCard = (id) => { const t = TREASURES[id]; return P2.drawnPiece(t.draw, { w: t.w, h: t.h, res: 64, name: 'treasure ' + id }); };

/** A flat picture of the treasure (data URL), for the passport and the hunt card. */
const icons = {};
export function treasureIcon(id, px = 96) {
  if (icons[id]) return icons[id];
  const t = TREASURES[id], c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'), s = (px * 0.84) / Math.max(t.w, t.h);
  g.setTransform(s, 0, 0, -s, px / 2, px / 2 + (t.h * s) / 2);
  t.draw(g, (col) => col);
  return (icons[id] = c.toDataURL());
}
