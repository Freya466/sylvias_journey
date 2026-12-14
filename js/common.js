// Pieces every city can use: street trees of several kinds, cars in the city's palette, and the traffic that drives
// them along a printed road. A car is a pop-up card on its own hinge: it drives along its page, and at the end of its
// run it folds flat into the page (the paper's way of turning a corner) and rises again at the other end. It never
// crosses the gutter, and it waits at a crossing while people are walking.
import * as P2 from '../lib/paperkit-2d.js';

const D = P2.draw2;
const TRUNK = '#5e4036';
const piece = (draw, w, h, res = 28, name = '') => P2.drawnPiece(draw, { w, h, res, name });

// ---- trees ----------------------------------------------------------------------------------------------------------
export const roundTree = (rnd, { col = '#7d9156', h = 4.6, r = 1.6 } = {}) => {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: h - r, rx: r, ry: r * 1.1, lobes: 9, depth: 0.12, stalk: { w: 0.4, base: 0 } });
  return [pts, (P) => { P.fill(TRUNK); P.layer((g) => { g.beginPath(); g.ellipse(0, h - r, r, r * 1.1, 0, 0, 7); g.fill(); }, P2.shade(col, -0.12), { depth: 0.6 });
    P.layer((g) => { for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * r * 0.85; P2.fillLeaf(g, Math.cos(a) * q, h - r + Math.sin(a) * q, r * 0.38, rnd() * 6.28, 0.45); } }, P2.shade(col, 0.18), { depth: 0.6 });
    P.innerShade('#2e2a14', { alpha: 0.28, blurPx: 7 }); }];
};
export const pine = (rnd) => piece((g, ink) => {
  const tiers = [[0, 3.0, 1.5], [0.4, 4.1, 1.15], [-0.2, 5.0, 0.8]];
  g.fillStyle = ink(TRUNK); D.poly(g, [[-0.22, 0], [0.22, 0], [0.32, 3.0], [-0.1, 5.0], [-0.3, 3.0]]);
  g.fillStyle = ink('#4f6a4a'); for (const [x, y, w] of tiers) D.ell(g, x, y, w, w * 0.42);
  g.fillStyle = ink('#6f8a5e', 'print'); for (const [x, y, w] of tiers) D.ell(g, x - w * 0.2, y + w * 0.12, w * 0.6, w * 0.2);
}, 3.4, 5.6, 40, 'pine');
/** A palm: a ringed, gently curving trunk and a crown of drooping fronds. */
export const palm = (rnd, { h = 6.2, lean = 0.5 } = {}) => piece((g, ink) => {
  const top = [lean, h - 0.6];
  g.fillStyle = ink('#8a6a4a'); g.beginPath(); g.moveTo(-0.24, 0); g.quadraticCurveTo(lean * 0.2, h * 0.5, top[0] - 0.13, top[1]); g.lineTo(top[0] + 0.13, top[1]); g.quadraticCurveTo(lean * 0.2 + 0.3, h * 0.5, 0.24, 0); g.closePath(); g.fill();
  g.fillStyle = ink('#6e5236', 'print'); for (let k = 1; k < 12; k++) { const t = k / 12, x = lean * t * t * 0.9, y = (h - 0.6) * t; D.rect(g, x - 0.22, y, 0.44, 0.06); }
  const fronds = [[-2.3, -0.9], [-1.6, 0.2], [-0.6, 0.6], [0.6, 0.6], [1.6, 0.2], [2.3, -0.9], [1.1, -1.2], [-1.1, -1.2]];
  for (const [dx, dy] of fronds) {
    const ex = top[0] + dx, ey = top[1] + dy, mx = top[0] + dx * 0.5, my = top[1] + Math.max(dy, 0) + 0.55;
    g.fillStyle = ink(dy < 0 ? '#5e7a42' : '#7d9a50');
    g.beginPath(); g.moveTo(top[0], top[1] + 0.12); g.quadraticCurveTo(mx, my + 0.25, ex, ey); g.quadraticCurveTo(mx, my - 0.25, top[0], top[1] - 0.12); g.closePath(); g.fill();
  }
  g.fillStyle = ink('#6e5236'); D.ell(g, top[0], top[1], 0.3, 0.26);
}, 6.0, h + 1.2, 36, 'palm');

// ---- cars -----------------------------------------------------------------------------------------------------------
/** A small side-view car, nose toward +x (dir 1) or -x (dir -1). kind: 'kei' (boxy), 'sedan', 'taxi', 'van'. */
export function car(col, { dir = 1, kind = 'sedan', roof = null, trim = '#3a3634' } = {}) {
  const s = dir;   // mirror the drawing for cars driving left
  const P = (pts) => pts.map(([x, y]) => [x * s, y]);
  return piece((g, ink) => {
    const body = { sedan: [[-1.7, 0.35], [1.75, 0.35], [1.8, 0.85], [1.1, 0.98], [0.55, 1.55], [-0.85, 1.55], [-1.35, 1.0], [-1.75, 0.95]],
      kei: [[-1.4, 0.35], [1.45, 0.35], [1.5, 1.0], [1.1, 1.2], [0.95, 1.85], [-1.3, 1.85], [-1.45, 1.0]],
      van: [[-1.9, 0.35], [1.9, 0.35], [1.95, 1.1], [1.55, 1.3], [1.3, 2.0], [-1.9, 2.0]],
      taxi: [[-1.7, 0.35], [1.75, 0.35], [1.8, 0.85], [1.1, 0.98], [0.55, 1.55], [-0.85, 1.55], [-1.35, 1.0], [-1.75, 0.95]] }[kind];
    g.fillStyle = ink(col); D.poly(g, P(body));
    g.fillStyle = ink(P2.shade(col, -0.18), 'print'); D.rect(g, -1.7, 0.62, 3.45, 0.06); if (s < 0) D.rect(g, -1.75, 0.62, 3.45, 0.06);
    // windows
    const win = { sedan: [[[-0.75, 1.03], [-0.1, 1.03], [-0.1, 1.45], [-0.75, 1.45]], [[0.0, 1.03], [0.85, 1.03], [0.5, 1.45], [0.0, 1.45]]],
      taxi: [[[-0.75, 1.03], [-0.1, 1.03], [-0.1, 1.45], [-0.75, 1.45]], [[0.0, 1.03], [0.85, 1.03], [0.5, 1.45], [0.0, 1.45]]],
      kei: [[[-1.15, 1.15], [-0.15, 1.15], [-0.15, 1.72], [-1.15, 1.72]], [[-0.05, 1.15], [0.95, 1.15], [0.85, 1.72], [-0.05, 1.72]]],
      van: [[[-1.7, 1.25], [-0.6, 1.25], [-0.6, 1.85], [-1.7, 1.85]], [[-0.45, 1.25], [0.6, 1.25], [0.6, 1.85], [-0.45, 1.85]], [[0.75, 1.25], [1.45, 1.25], [1.22, 1.85], [0.75, 1.85]]] }[kind];
    g.fillStyle = ink('#c9d8dc', 'print'); for (const w of win) D.poly(g, P(w));
    if (roof || kind === 'taxi') { g.fillStyle = ink(roof || '#f0c04a'); D.rect(g, -0.35 * s - 0.25, 1.52, 0.5, 0.26, 0.05); }   // a roof sign
    g.fillStyle = ink('#f6ead0', 'print'); D.ell(g, 1.68 * s, 0.75, 0.1, 0.08);
    g.fillStyle = ink('#d84a3a', 'print'); D.ell(g, -1.68 * s, 0.75, 0.08, 0.07);
    g.fillStyle = ink(trim); for (const x of [-1.05, 1.05]) D.ell(g, x * s, 0.36, 0.36, 0.36);
    g.fillStyle = ink('#a8a29a', 'print'); for (const x of [-1.05, 1.05]) D.ell(g, x * s, 0.36, 0.14, 0.14);
  }, 4.3, kind === 'van' ? 2.1 : kind === 'kei' ? 1.95 : kind === 'taxi' ? 1.9 : 1.65, 46, `car ${kind}`);
}

/**
 * Traffic along a page's road. lanes: [{ z, dir, from, to }] (from -> to along x, inside one page); fleet: [{ col,
 * kind, roof }] in the city's palette. stopAt(x, dir) -> true while the car (centre x, heading dir) must wait.
 */
export function traffic(K, side, lanes, fleet, { stopAt = () => false, gap = 6.5, speed = [3.0, 4.2], seed = 7 } = {}) {
  const r = P2.rng(seed), cars = [];
  lanes.forEach((ln, li) => {
    const len = Math.abs(ln.to - ln.from), n = Math.max(1, Math.floor(len / (gap + 4)));
    for (let k = 0; k < n; k++) {
      const f = fleet[(li * 3 + k) % fleet.length];
      const p = K.pop(side, K.card(...car(f.col, { dir: ln.dir, kind: f.kind, roof: f.roof }), { seed: seed + li * 17 + k, ppu: 46 }), { x: ln.from, z: ln.z - k * 0.03, layer: 2.2, size: 0.25 });   // each car in a lane its own depth: they never flicker where they meet
      const u = (k / n) * len; p.h.group.position.x = ln.from + Math.sign(ln.to - ln.from) * u;
      cars.push({ p, ln, u, v: speed[0] + r() * (speed[1] - speed[0]), cur: 0, state: 'drive' });
    }
  });
  K.onStep((t, dt) => {
    if (!K.isUp()) return;                                   // the page is folding or folded: the cars lie still
    for (const c of cars) {
      if (c.state === 'fold' && c.p.h.open === 1) c.state = 'rise';   // the page rose again mid-fold
      if (c.state === 'drive' && c.p.h.p < 0.9 && c.p.h.open === 1) continue;     // still rising with the page
      const { ln } = c, len = Math.abs(ln.to - ln.from);
      if (c.state === 'drive') {
        const x = ln.from + Math.sign(ln.to - ln.from) * c.u;
        // keep distance to the car ahead in the same lane, and wait at a busy crossing
        let ahead = Infinity; for (const o of cars) if (o !== c && o.ln === ln && o.state === 'drive') { const d = o.u - c.u; if (d > 0 && d < ahead) ahead = d; }
        const want = stopAt(x, ln.dir) || ahead < 4.8 ? 0 : c.v;
        c.cur += (want - c.cur) * Math.min(1, dt * 3);
        c.u += c.cur * dt;
        if (c.u >= len) { c.state = 'fold'; c.p.h.set(0, 0); }
        c.p.h.group.position.x = ln.from + Math.sign(ln.to - ln.from) * Math.min(c.u, len);
      } else if (c.state === 'fold' && c.p.h.p < 0.04) {
        c.u = 0; c.p.h.group.position.x = ln.from; c.state = 'rise'; c.p.h.set(1, 0.4 + r() * 1.2);
      } else if (c.state === 'rise' && c.p.h.p > 0.9) c.state = 'drive';
    }
  });
  return cars;
}
