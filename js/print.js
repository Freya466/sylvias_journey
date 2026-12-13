// Printed flat paper: page grounds (washes, paving, the city's front sidewalk), the book cover, the endpaper route map,
// the desk. Each is a canvas in world units (x right, z toward the camera; canvas top = the back of the page).
import * as P2 from '../lib/paperkit-2d.js';
import { CITIES, SIDEWALK } from './cities.js';

export const PW = 32, PD = 24;                 // one page: x 0..32 (right) or -32..0 (left), z -12..12
export const WALK = { z0: 7.6, z1: 10.7, hero: 9.3 };   // the front sidewalk band and the hero's line
export const SERIF = "Georgia, 'Times New Roman', serif";
export const CJK = "'Noto Serif TC', 'Microsoft JhengHei', 'PingFang TC', 'Yu Mincho', serif";

/** A canvas for a flat print over [x0, x1] x [z0, z1] at ppu px per unit, with X/Z mappers. */
export function flatCanvas(x0, x1, z0, z1, ppu = 40) {
  const c = document.createElement('canvas');
  c.width = Math.round((x1 - x0) * ppu); c.height = Math.round((z1 - z0) * ppu);
  const g = c.getContext('2d');
  return { c, g, ppu, X: (x) => (x - x0) * ppu, Z: (z) => (z - z0) * ppu, x0, x1, z0, z1 };
}

/** The paper's fibre multiplied over a finished flat print. */
export function fibre(F, sheet, k = 1) {
  const { g, c } = F; const pat = g.createPattern(sheet, 'repeat');
  if (pat.setTransform) pat.setTransform(new DOMMatrix().scale(F.ppu / 64 * 1.4 * k));
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = pat; g.fillRect(0, 0, c.width, c.height); g.restore();
}

/** Text in a printCard paint (P is Y-up in shape units): drawn in pixel space so it is never mirrored. */
export function printText(P, str, x, y, { size = 1, font = SERIF, color = '#3a2414', align = 'center', weight = '', italic = false, alpha = 1 } = {}) {
  const { g, box } = P; const ppu = g.canvas.width / box.w;
  P.draw(() => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha;
    g.font = `${italic ? 'italic ' : ''}${weight} ${Math.max(6, size * ppu)}px ${font}`;
    g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    g.fillText(str, (x - box.x0) * ppu, (box.y1 - y) * ppu);
  });
}

// soft watercolour washes: pigment pooling toward a rim, never an outline
function washes(F, colors, rnd, n = 26) {
  const { g, c } = F;
  for (let i = 0; i < n; i++) {
    const x = rnd() * c.width, y = rnd() * c.height, r = (0.12 + rnd() * 0.25) * c.width;
    const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
    const col = colors[i % colors.length];
    gr.addColorStop(0, P2.rgba(col, 0.0)); gr.addColorStop(0.75, P2.rgba(col, 0.35)); gr.addColorStop(1, P2.rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill();
  }
}

/** One half page of a city spread: ground, paving, a planting strip, the front sidewalk, the gutter's shade. */
export function cityGround(city, side, sheet, ppu = 40, extra = null) {
  const x0 = side < 0 ? -PW : 0, x1 = side < 0 ? 0 : PW;
  const F = flatCanvas(x0, x1, -PD / 2, PD / 2, ppu), { g, c, X, Z } = F;
  const rnd = P2.rng(city.id.length * 97 + (side < 0 ? 3 : 7));
  g.fillStyle = city.ground; g.fillRect(0, 0, c.width, c.height);
  washes(F, city.wash, rnd);
  // the street paving behind the planting strip: faint large flags in the ground's own tone
  g.strokeStyle = P2.rgba(P2.shade(city.ground, -0.22), 0.28); g.lineWidth = 0.05 * ppu;
  for (let z = -11; z < 4.6; z += 1.6) { g.beginPath(); g.moveTo(X(x0), Z(z)); g.lineTo(X(x1), Z(z + (rnd() - 0.5) * 0.05)); g.stroke(); }
  for (let z = -11; z < 4.6; z += 1.6) for (let x = x0 + (Math.round(z * 10) % 2 ? 0.8 : 0); x < x1; x += 2.2) { g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + (rnd() - 0.5) * 0.06), Z(z + 1.6)); g.stroke(); }
  if (extra) extra(F, side);   // the city's own street print (roads, crossings, squares, water)
  // a planting strip (torn green paper, grass ticks) and the kerb before the sidewalk
  const grass = city.id === 'shanghai' ? '#7f8a6c' : '#9eac78';
  g.fillStyle = P2.rgba(grass, 0.75); g.beginPath(); g.moveTo(X(x0), Z(5.0));
  for (let x = x0; x <= x1 + 0.5; x += 0.5) g.lineTo(X(x), Z(5.0 + Math.sin(x * 1.7) * 0.08 + (rnd() - 0.5) * 0.12));
  g.lineTo(X(x1), Z(7.3)); g.lineTo(X(x0), Z(7.3)); g.closePath(); g.fill();
  for (let k = 0; k < (x1 - x0) * 26; k++) { const x = x0 + rnd() * (x1 - x0), z = 5.1 + rnd() * 2.1;
    g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6f7f4c' : '#b6c08c', 0.7); g.lineWidth = 0.05 * ppu; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + (rnd() - 0.5) * 0.2), Z(z - 0.18 - rnd() * 0.2)); g.stroke(); }
  // kerb: a pale stone band with a darker lip
  g.fillStyle = '#e6dccb'; g.fillRect(0, Z(7.3), c.width, (WALK.z0 - 7.3) * ppu);
  g.fillStyle = P2.rgba('#6a4a32', 0.35); g.fillRect(0, Z(WALK.z0) - 0.06 * ppu, c.width, 0.06 * ppu);
  // the sidewalk: bricks in a running bond, each a slightly different sheet
  const S = SIDEWALK[city.sidewalk];
  g.fillStyle = S.mortar; g.fillRect(0, Z(WALK.z0), c.width, (WALK.z1 - WALK.z0) * ppu);
  const bw = 0.9, bh = 0.44;
  let row = 0;
  for (let z = WALK.z0 + 0.03; z < WALK.z1 - 0.05; z += bh, row++) {
    for (let x = x0 - (row % 2) * bw / 2; x < x1; x += bw) {
      g.fillStyle = S.alt[Math.floor(rnd() * S.alt.length)];
      const xa = Math.max(x0, x + 0.04), xb = Math.min(x1, x + bw - 0.04); if (xb <= xa) continue;
      g.beginPath(); g.roundRect(X(xa), Z(z + 0.03), (xb - xa) * ppu, (bh - 0.07) * ppu, 0.06 * ppu); g.fill();
      if (rnd() < 0.35) { g.fillStyle = P2.rgba('#fff3e0', 0.12); g.fillRect(X(xa), Z(z + 0.03), (xb - xa) * ppu, 0.06 * ppu); }
    }
  }
  if (extra && extra.after) extra.after(F, side);   // prints set into the sidewalk itself (Milan's bull)
  // the far kerb of the sidewalk at the page front: a pale margin
  g.fillStyle = P2.rgba('#f4ead8', 0.9); g.fillRect(0, Z(WALK.z1), c.width, c.height - Z(WALK.z1));
  // the gutter: a soft shade toward the spine, stronger on the side away from the key
  const gx = side < 0 ? c.width : 0, gw = 3.2 * ppu;
  const gr = g.createLinearGradient(gx, 0, side < 0 ? gx - gw : gx + gw, 0);
  gr.addColorStop(0, P2.rgba('#5a3a2a', side < 0 ? 0.28 : 0.2)); gr.addColorStop(1, P2.rgba('#5a3a2a', 0));
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  // caption, printed in the front margin of the left page
  if (side < 0) {
    g.fillStyle = '#4a2e1c'; g.textBaseline = 'middle';
    g.font = `${0.62 * ppu}px ${CJK}`; g.textAlign = 'left';
    g.fillText(`${city.native}  ·  ${city.name.toUpperCase()}  ·  ${city.country}`, X(-30.6), Z(11.35));
  } else {
    g.fillStyle = '#7a5a3a'; g.font = `italic ${0.5 * ppu}px ${SERIF}`; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(city.line, X(30.6), Z(11.35));
  }
  fibre(F, sheet);
  return c;
}

/** The endpaper: an illustrated route map across both pages, nine pins, the title. Returns canvases + pin spots. */
export const PINS = [   // spread x, z: Europe on the left page, East Asia on the right
  [21, 3.2], [26.5, -3.5], [-12.5, -2.5], [-16.5, -3.8], [-14.5, 2.2], [-21.5, 0.2], [-25, -4.8], [-26.8, -8.6], [19.5, -1.6],
];
export function endpaper(side, sheet, ppu = 40) {
  const x0 = side < 0 ? -PW : 0, x1 = side < 0 ? 0 : PW;
  const F = flatCanvas(x0, x1, -PD / 2, PD / 2, ppu), { g, c, X, Z } = F;
  const rnd = P2.rng(side < 0 ? 501 : 503);
  g.fillStyle = '#eef0ec'; g.fillRect(0, 0, c.width, c.height);
  washes(F, ['#e2e7e6', '#f3f5f1', '#e0e5e4'], rnd, 20);
  // sea: a soft blue-green wash with wave ticks; land: torn ochre paper blobs
  g.fillStyle = P2.rgba('#a9bfcc', 0.28); g.fillRect(0, 0, c.width, c.height);
  for (let k = 0; k < 160; k++) { const x = x0 + rnd() * (x1 - x0), z = -11.5 + rnd() * 23; g.strokeStyle = P2.rgba('#6f8aa0', 0.35); g.lineWidth = 0.05 * ppu; g.beginPath(); g.arc(X(x), Z(z), 0.25 * ppu, 3.6, 5.8); g.stroke(); }
  const land = (pts, col) => {
    g.fillStyle = '#f6f7f3'; g.beginPath(); pts.forEach(([x, z], i) => { const j = (rnd() - 0.5) * 0.25; (i ? g.lineTo : g.moveTo).call(g, X(x + j), Z(z + j)); }); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); pts.forEach(([x, z], i) => { const cx = x * 0.97 + (x0 + x1) / 2 * 0.03, j = (rnd() - 0.5) * 0.2; (i ? g.lineTo : g.moveTo).call(g, X(cx + j), Z(z * 0.97 + j)); }); g.closePath(); g.fill();
  };
  if (side < 0) {
    land([[-31, -11], [-6, -11], [-2, -6], [-4, 0], [-1, 4], [-6, 6], [-12, 4], [-15, 6], [-20, 3], [-24, 4], [-28, 1], [-30, -3]], '#dfe3d4');
    land([[-29, -11.4], [-27, -9.2], [-25, -10.2], [-26, -11.6]], '#dfe3d4');   // an island
    land([[-20, 5], [-16, 5.5], [-14, 9.5], [-18, 11], [-22, 9]], '#d5dbc9');
  } else {
    land([[0.5, -11], [31.5, -11], [31.5, -2], [28, 1], [24, -1], [22, 2], [18, 3], [14, 1], [8, 3], [3, 0], [0.5, -4]], '#dfe3d4');
    land([[24.5, -6.5], [28.5, -7.5], [30, -4], [27, -2.5]], '#d5dbc9');      // islands
    land([[20.3, 2.2], [21.5, 2.4], [21.3, 4.4], [20.1, 4.0]], '#d5dbc9');
  }
  // the route: a dashed ink line through the pins in order, crossing the gutter
  const route = PINS.map(([x, z]) => [x, z]);
  g.strokeStyle = P2.rgba('#2f4466', 0.75); g.lineWidth = 0.12 * ppu; g.setLineDash([0.5 * ppu, 0.35 * ppu]); g.lineCap = 'round';
  g.beginPath(); route.forEach(([x, z], i) => { if (!i) { g.moveTo(X(x), Z(z)); return; } const [px, pz] = route[i - 1], mx = (px + x) / 2, mz = (pz + z) / 2 - Math.min(5, Math.abs(x - px) * 0.18); g.quadraticCurveTo(X(mx), Z(mz), X(x), Z(z)); }); g.stroke();
  g.setLineDash([]);
  PINS.forEach(([x, z], i) => {
    if ((side < 0) !== (x < 0)) return;
    g.fillStyle = P2.rgba('#1e2638', 0.25); g.beginPath(); g.arc(X(x + 0.12), Z(z + 0.12), 0.62 * ppu, 0, 7); g.fill();
    g.fillStyle = CITIES[i].stamp.color; g.beginPath(); g.arc(X(x), Z(z), 0.6 * ppu, 0, 7); g.fill();
    g.fillStyle = '#f6ead2'; g.font = `bold ${0.6 * ppu}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), X(x), Z(z) + 0.03 * ppu);
    g.fillStyle = '#26324a'; g.font = `italic ${0.62 * ppu}px ${SERIF}`; g.fillText(CITIES[i].name, X(x), Z(z + 1.25));
  });
  if (side < 0) {
    g.fillStyle = '#26324a'; g.textAlign = 'left'; g.font = `${1.3 * ppu}px ${SERIF}`; g.fillText('Sylvia’s Journey', X(-30.5), Z(8.4));
    g.font = `italic ${0.7 * ppu}px ${SERIF}`; g.fillStyle = '#4a5a72'; g.fillText('Nine cities, one walk  ·  click a pin, or turn the page', X(-30.4), Z(10.1));
  } else {   // a compass rose
    const cx = X(27), cz = Z(8.5), R = 1.8 * ppu;
    g.strokeStyle = '#5a6a82'; g.lineWidth = 0.06 * ppu; g.beginPath(); g.arc(cx, cz, R, 0, 7); g.stroke();
    g.fillStyle = '#2f4466'; g.beginPath(); g.moveTo(cx, cz - R * 1.15); g.lineTo(cx + R * 0.22, cz); g.lineTo(cx, cz + R * 1.15); g.lineTo(cx - R * 0.22, cz); g.closePath(); g.fill();
    g.fillStyle = '#9aabbd'; g.beginPath(); g.moveTo(cx - R * 1.15, cz); g.lineTo(cx, cz - R * 0.22); g.lineTo(cx + R * 1.15, cz); g.lineTo(cx, cz + R * 0.22); g.closePath(); g.fill();
    g.fillStyle = '#26324a'; g.font = `bold ${0.55 * ppu}px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cz - R * 1.45);
  }
  const gx = side < 0 ? c.width : 0, gr = g.createLinearGradient(gx, 0, side < 0 ? gx - 3 * ppu : gx + 3 * ppu, 0);
  gr.addColorStop(0, 'rgba(56,66,88,0.22)'); gr.addColorStop(1, 'rgba(56,66,88,0)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  fibre(F, sheet);
  return c;
}

/** The front cover (seen from above when the book lies closed): cream cloth, dark blue title and frame, the globe. */
export function coverPrint(sheet, heroImg, globeImg = null, ppu = 36) {
  const W = PW + 1.2, Dd = PD + 1.2, NAVY = '#24345a';
  const F = flatCanvas(0, W, 0, Dd, ppu), { g, c, X, Z } = F;
  const rnd = P2.rng(77);
  g.fillStyle = '#f1e9d6'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < c.height; i += 3) { g.fillStyle = P2.rgba(i % 6 ? '#f7f1e3' : '#e4dac4', 0.45); g.fillRect(0, i, c.width, 1.2); }   // linen weave
  for (let i = 0; i < c.width; i += 3) { g.fillStyle = P2.rgba('#ddd2bc', 0.22); g.fillRect(i, 0, 1, c.height); }
  const gr = g.createRadialGradient(c.width * 0.35, c.height * 0.3, 0, c.width * 0.4, c.height * 0.4, c.width * 0.8);
  gr.addColorStop(0, 'rgba(255,255,250,0.18)'); gr.addColorStop(1, 'rgba(60,70,90,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  // a double dark blue frame with corner dots
  g.strokeStyle = NAVY; g.lineWidth = 0.14 * ppu; g.beginPath(); g.roundRect(X(2.0), Z(2.0), (W - 4.0) * ppu, (Dd - 4.0) * ppu, 0.8 * ppu); g.stroke();
  g.lineWidth = 0.06 * ppu; g.beginPath(); g.roundRect(X(2.5), Z(2.5), (W - 5.0) * ppu, (Dd - 5.0) * ppu, 0.6 * ppu); g.stroke();
  g.fillStyle = NAVY; for (const [x, z] of [[2.0, 2.0], [W - 2.0, 2.0], [2.0, Dd - 2.0], [W - 2.0, Dd - 2.0]]) { g.beginPath(); g.arc(X(x), Z(z), 0.32 * ppu, 0, 7); g.fill(); }
  // the globe and its plane, a paper cut-out laid on the cloth
  const gx = W / 2, gz = Dd * 0.53;
  if (globeImg) {
    const w = 17.5, h = w * globeImg.naturalHeight / globeImg.naturalWidth;
    g.save(); g.shadowColor = 'rgba(30,40,64,0.35)'; g.shadowBlur = 0.35 * ppu; g.shadowOffsetX = 0.12 * ppu; g.shadowOffsetY = 0.18 * ppu;
    g.drawImage(globeImg, X(gx - w / 2), Z(gz - h / 2), w * ppu, h * ppu); g.restore();
  }
  // title and subtitle in dark blue
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${2.3 * ppu}px ${SERIF}`; g.fillStyle = NAVY; g.fillText('Sylvia\u2019s Journey', X(W / 2), Z(4.7));
  g.font = `italic ${0.95 * ppu}px ${SERIF}`; g.fillText('Nine cities, one walk', X(W / 2), Z(Dd - 3.9));
  g.fillRect(X(W / 2 - 4), Z(6.35), 8 * ppu, 0.05 * ppu);
  // the traveller, small, as a publisher's mark in the lower corner
  if (heroImg) { const h = 2.6, w = h * heroImg.naturalWidth / heroImg.naturalHeight; g.globalAlpha = 0.92; g.drawImage(heroImg, X(W - 4.2 - w / 2), Z(Dd - 3.4 - h), w * ppu, h * ppu); g.globalAlpha = 1; }
  for (let k = 0; k < 900; k++) { g.fillStyle = P2.rgba(rnd() < 0.5 ? '#cfc4ac' : '#ffffff', 0.18); g.fillRect(rnd() * c.width, rnd() * c.height, 1.5, 1.5); }
  fibre(F, sheet, 0.8);
  return c;
}

/** The warm desk the closed book rests on: a large sheet of kraft-toned paper with a soft pool of lamp light. */
export function deskPrint(sheet, ppu = 6) {
  const F = flatCanvas(-110, 110, -80, 80, ppu), { g, c } = F;
  g.fillStyle = '#b9d0da'; g.fillRect(0, 0, c.width, c.height);        // a pale, creamy, muted blue sheet (the warm key warms it)
  const rnd = P2.rng(9);
  for (let i = 0; i < 70; i++) { const y = rnd() * c.height; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#a9c3cf' : '#d3e3e8', 0.4); g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= c.width; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4); g.stroke(); }
  const gr = g.createRadialGradient(c.width * 0.55, c.height * 0.48, 0, c.width * 0.55, c.height * 0.48, c.width * 0.55);
  gr.addColorStop(0, 'rgba(255,248,232,0.25)'); gr.addColorStop(1, 'rgba(60,70,80,0.08)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  fibre(F, sheet, 3);
  return c;
}

/** Page-block edges: fine cream lines (the stacked leaves). */
export function pageEdges(len = 512) {
  const c = document.createElement('canvas'); c.width = len; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#e8eae5'; g.fillRect(0, 0, len, 64);
  for (let y = 0; y < 64; y += 2) { g.fillStyle = y % 4 ? 'rgba(110,122,142,0.16)' : 'rgba(250,252,250,0.45)'; g.fillRect(0, y, len, 1); }
  return c;
}
