// Baked prints. Every paper card's print (the cut-paper art, its lip, shade and cut edge) is drawn on the CPU and takes
// seconds per city; the bake draws them all once (?bake, driven by tools/bake.py), packs them into atlas pages, and the
// book then loads those pages instead of printing. Prints are looked up in call order inside a scope ('boot', 's0'..'s9'),
// checked by size, and anything that does not match is printed live, so a stale bake still shows the right book.
import * as THREE from 'three';
import { setPrintHook, setShapeHook } from '../lib/paperkit-2d.js';

export const BAKING = new URLSearchParams(location.search).has('bake');
const PAGE = 2048, PAD = 6;
let manifest = null, quality = 'hi', scope = 'boot';
const count = {}, pages = {}, loading = {}, recorded = {}, scount = {}, shapes = {}, srecorded = {};
export const stats = { hits: 0, misses: 0, shapeMisses: 0, list: [] };

/** Phones (a small touch screen) get the half-size pages: a quarter of the memory, still finer than the screen. */
export function pickQuality() {
  const small = Math.min(screen.width, screen.height) < 600, touch = matchMedia('(pointer: coarse)').matches;
  const q = new URLSearchParams(location.search).get('q');
  return q === 'lo' || q === 'hi' ? q : small && touch ? 'lo' : 'hi';
}

setPrintHook({
  get(W, H, box, ppu) {
    const n = (count[scope] = (count[scope] ?? 0) + 1) - 1;
    if (BAKING || !manifest) return null;
    const e = manifest.scopes[scope]?.[n], P = pages[scope];
    if (!e || !P || e.W !== W || e.H !== H) { stats.misses++; if (stats.list.length < 40) stats.list.push([scope, n, W, H, e ? e.W + 'x' + e.H : (P ? 'none' : 'no pages')]); return null; }
    stats.hits++;
    const at = (r) => ({ page: P[r[0]], u: r[1], v: r[2], w: r[3], h: r[4] });
    return { canvas: null, box, pxPerUnit: ppu, mean: e.mean, glow: null, atlas: at(e.r), glowAtlas: e.g ? at(e.g) : null };
  },
  put(out, W, H) {
    if (!BAKING) return;
    (recorded[scope] ??= [])[count[scope] - 1] = { W, H, canvas: out.canvas, glow: out.glow, mean: out.mean };
  },
});

setShapeHook({
  get(W, H) {
    const n = (scount[scope] = (scount[scope] ?? 0) + 1) - 1;
    if (BAKING || !manifest) return null;
    const e = shapes[scope]?.[n];
    if (!e || e[0] !== W || e[1] !== H) { stats.shapeMisses++; return null; }
    return e[2].map((p) => p.slice());
  },
  put(pts, W, H) { if (BAKING) (srecorded[scope] ??= [])[scount[scope] - 1] = [W, H, pts]; },
});

/** Enter a scope from its start (a spread being built); returns the scope to go back to. */
export function begin(s) { const prev = scope; scope = s; count[s] = 0; scount[s] = 0; return prev; }
export function end(prev) { scope = prev; }

/** Read the manifest (no bake: everything prints live). */
export async function init() {
  if (BAKING) return;
  quality = pickQuality();
  try { const r = await fetch('./baked/manifest.json', { cache: 'no-cache' }); if (r.ok) manifest = await r.json(); } catch (e) { manifest = null; }
}
export const ready = (s) => BAKING || !manifest || !manifest.scopes[s] || !!pages[s];
export const pending = () => !!manifest && Object.keys(manifest.scopes).some((s) => !ready(s));
/** Fetch and decode a scope's pages (once). */
export function load(s) {
  if (ready(s)) return Promise.resolve();
  // pages are stored upside down, so they upload as they are (no flip on the way to the GPU), decoded off the main thread
  const page = async (name) => {
    const url = `./baked/${quality}/${name}`; let src;
    if (self.createImageBitmap) { const r = await fetch(url); if (!r.ok) throw new Error(url); src = await createImageBitmap(await r.blob()); }
    else { src = new Image(); src.src = url; await src.decode(); }
    const t = new THREE.Texture(src); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.needsUpdate = true;
    return t;
  };
  const shapesOf = manifest.shapes && manifest.shapes[s] ? fetch(`./baked/shapes/${s}.json`).then((r) => r.json()) : Promise.resolve(null);
  return (loading[s] ??= Promise.all([Promise.all(manifest.pages[s].map(page)), shapesOf])
    .then(([list, sh]) => { pages[s] = list; if (sh) shapes[s] = sh; })
    .catch((e) => { console.warn('bake: could not load', s, e); manifest.scopes[s] = null; }));
}

/** Upload a scope's pages now (the cards cut from them share these GPU textures), not at the first frame that shows them. */
export function upload(renderer, s, anisotropy = 1) { for (const t of pages[s] || []) { t.anisotropy = anisotropy; renderer.initTexture(t); } }

/** ?bake: pack what was printed into pages; returns { manifest, files: { 'hi/x.webp': base64, ... } }. */
export async function exportBake() {
  const out = { version: 2, page: PAGE, scopes: {}, pages: {}, shapes: {} }, files = {};
  for (const [s, list] of Object.entries(srecorded)) { out.shapes[s] = list.length; files['shapes/' + s + '.json'] = btoa(JSON.stringify(list)); }
  const enc = (c, q = 0.9) => new Promise((res) => c.toBlob((b) => { const fr = new FileReader(); fr.onload = () => res(fr.result.split(',')[1]); fr.readAsDataURL(b); }, 'image/webp', q));
  for (const [s, list] of Object.entries(recorded)) {
    const items = [];
    list.forEach((e, i) => { if (!e) return; items.push({ i, kind: 'r', c: e.canvas }); if (e.glow) items.push({ i, kind: 'g', c: e.glow }); });
    items.sort((a, b) => b.c.height - a.c.height || b.c.width - a.c.width);
    // shelf packing; a print too big for a page gets a page of its own
    const sheets = []; let cur = null;
    const newSheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const sh = { c, g: c.getContext('2d'), x: 0, y: 0, rowH: 0, w, h }; sheets.push(sh); return sh; };
    for (const it of items) {
      const w = it.c.width + PAD * 2, h = it.c.height + PAD * 2;
      let sh;
      if (w > PAGE || h > PAGE) { sh = newSheet(w, h); it.x = PAD; it.y = PAD; }
      else {
        if (!cur) cur = newSheet(PAGE, PAGE);
        if (cur.x + w > PAGE) { cur.x = 0; cur.y += cur.rowH; cur.rowH = 0; }
        if (cur.y + h > PAGE) cur = newSheet(PAGE, PAGE);
        sh = cur; it.x = sh.x + PAD; it.y = sh.y + PAD; sh.x += w; sh.rowH = Math.max(sh.rowH, h);
      }
      it.sheet = sheets.indexOf(sh);
      const g = sh.g, c = it.c, W = c.width, H = c.height, x = it.x, y = it.y;
      g.drawImage(c, x, y);
      // extrude the border into the padding, so filtering and mipmaps never reach a neighbour
      g.drawImage(c, 0, 0, 1, H, x - PAD, y, PAD, H); g.drawImage(c, W - 1, 0, 1, H, x + W, y, PAD, H);
      g.drawImage(c, 0, 0, W, 1, x, y - PAD, W, PAD); g.drawImage(c, 0, H - 1, W, 1, x, y + H, W, PAD);
      g.drawImage(c, 0, 0, 1, 1, x - PAD, y - PAD, PAD, PAD); g.drawImage(c, W - 1, 0, 1, 1, x + W, y - PAD, PAD, PAD);
      g.drawImage(c, 0, H - 1, 1, 1, x - PAD, y + H, PAD, PAD); g.drawImage(c, W - 1, H - 1, 1, 1, x + W, y + H, PAD, PAD);
    }
    // trim the last page of each run to what it holds (a short last page costs less to load)
    for (const sh of sheets) if (sh.w === PAGE && sh.h === PAGE) {
      const used = items.filter((it) => sheets[it.sheet] === sh).reduce((m, it) => Math.max(m, it.y + it.c.height + PAD), 0);
      const hh = Math.max(64, Math.ceil(used / 64) * 64);
      if (hh < PAGE) { const c = document.createElement('canvas'); c.width = PAGE; c.height = hh; c.getContext('2d').drawImage(sh.c, 0, 0); sh.c = c; sh.h = hh; }
    }
    out.scopes[s] = list.map((e) => (e ? { W: e.W, H: e.H, mean: e.mean } : null));
    for (const it of items) {
      const sh = sheets[it.sheet], r = [it.sheet, it.x / sh.w, it.y / sh.h, it.c.width / sh.w, it.c.height / sh.h].map((v, k) => (k ? +v.toFixed(7) : v));
      out.scopes[s][it.i][it.kind] = r;
    }
    out.pages[s] = [];
    for (let k = 0; k < sheets.length; k++) {
      const name = `${s}-${k}.webp`, sh = sheets[k]; out.pages[s].push(name);
      { const f = document.createElement('canvas'); f.width = sh.w; f.height = sh.h; const fg = f.getContext('2d'); fg.translate(0, sh.h); fg.scale(1, -1); fg.drawImage(sh.c, 0, 0); sh.c = f; }   // stored upside down
      files['hi/' + name] = await enc(sh.c, 0.9);
      const lo = document.createElement('canvas'); lo.width = Math.max(1, Math.round(sh.w / 2)); lo.height = Math.max(1, Math.round(sh.h / 2));
      const lg = lo.getContext('2d'); lg.imageSmoothingQuality = 'high'; lg.drawImage(sh.c, 0, 0, lo.width, lo.height);
      files['lo/' + name] = await enc(lo, 0.88);
    }
  }
  return { manifest: out, files };
}
