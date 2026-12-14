// The Paper Passport: a closed travel book on a warm desk. Click it: the cover swings open onto a route map; turn the
// pages (or walk the traveller off the page edge) and each city rises out of the paper, big pieces first.
import * as THREE from 'three';
import * as K3 from '../lib/paperkit-3d.js';
import * as P2 from '../lib/paperkit-2d.js';
import { createLife } from '../lib/paper-life.js';
import { CITIES, stampSVG } from './cities.js';
import { PW, PD, WALK, cityGround, endpaper, coverPrint, deskPrint, pageEdges, PINS, printText } from './print.js';
import { loadImage, loadCharacter, makeSprite, Walker, Follower } from './hero.js';
import { buildTainan, boba } from './tainan.js';
import { buildTokyo, bags, groundTokyo } from './tokyo.js';
import { buildBudapest, groundBudapest, coffee } from './budapest.js';
import { buildVienna, groundVienna, tickets } from './vienna.js';
import { buildDubrovnik, groundDubrovnik, gelato } from './dubrovnik.js';
import { buildMilan, groundMilan, luxuryBags } from './milan.js';
import { buildParis, groundParis, baguette } from './paris.js';
import { buildLondon, groundLondon, redUmbrella, redUmbrellaClosed } from './london.js';
import { buildShanghai, groundShanghai } from './shanghai.js';
import * as B from './bake.js';
import * as SND from './sound.js';
import { TREASURES, treasureCard, treasureIcon } from './hunt.js';

// per city: its pop-up builder, its street print, the prop the traveller carries (and where her hand is)
const BUILD = { tainan: buildTainan, tokyo: buildTokyo, budapest: buildBudapest, vienna: buildVienna, dubrovnik: buildDubrovnik, milan: buildMilan, paris: buildParis, london: buildLondon, shanghai: buildShanghai };
const GROUND = { tokyo: groundTokyo, budapest: groundBudapest, vienna: groundVienna, dubrovnik: groundDubrovnik, milan: groundMilan, paris: groundParis, london: groundLondon, shanghai: groundShanghai };
const PROPS = { boba: { make: boba, at: [0.75, 1.38, 0.12], scale: 1.15 }, bags: { make: bags, at: [0.74, 0.62, 0.14], scale: 1.25 }, coffee: { make: coffee, at: [0.75, 1.32, 0.12], scale: 1.15 }, tickets: { make: tickets, at: [0.78, 1.36, 0.12], scale: 1.2 }, gelato: { make: gelato, at: [0.76, 1.3, 0.12], scale: 1.2 }, luxury: { make: luxuryBags, at: [0.74, 0.6, 0.14], scale: 1.3 }, baguette: { make: baguette, at: [0.74, 1.0, 0.12], scale: 1.25 }, umbrella: { make: redUmbrella, at: [0.72, 1.2, 0.14], scale: 1.0 }, umbrellaClosed: { make: redUmbrellaClosed, at: [0.8, 0.0, 0.14], scale: 0.95 } };

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
// quality follows the device: a phone gets a smaller shadow map and starts at a lower resolution; on every device the
// resolution then adapts to keep the frame rate up (see adapt() below)
const PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
const PR_MAX = Math.min(2, devicePixelRatio), PR_MIN = Math.min(PR_MAX, PHONE ? 1 : 0.65);
const SHARP_SAVED = (() => { try { return localStorage.getItem('sj-quality') === 'sharp'; } catch { return false; } })();
let pixelRatio = PHONE && !SHARP_SAVED ? Math.min(PR_MAX, 1.5) : PR_MAX;
const store = (() => { try { return localStorage; } catch { return null; } })();
let adaptOff = false, sharpMode = SHARP_SAVED, rung = 0;
renderer.setPixelRatio(pixelRatio);
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); const l = $('loading'); l.textContent = 'The paper got crumpled. Tap to open the book again.'; l.classList.remove('done'); l.onclick = () => location.reload(); });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfd3dc');
const camera = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 5, 600);

const paper = K3.paperTextures(renderer, { color: '#f6efe2', unitsPerTile: 6 });
const lights = K3.paperLights(scene, { key: '#ffd6ac', keyIntensity: 2.6, keyDir: [-0.8, 0.6, 0.5], fill: '#f2d8c4', fillIntensity: 1.0, sky: '#fff0da', ground: '#9a7a5c', skyIntensity: 0.55,
  target: new THREE.Vector3(0, 0, 0), shadowExtent: 44, mapSize: PHONE ? 2048 : 4096, distance: 120 });
K3.enableSoftShadows(lights.key, { softness: 0.26, maxPenumbra: 1.4, ...(new URLSearchParams(location.search).has('pcss') ? { blockerSamples: +new URLSearchParams(location.search).get('pcss'), filterSamples: +new URLSearchParams(location.search).get('pcss') } : {}) });
lights.key.shadow.camera.layers.enable(1);   // the shadow sees the cards' plain shadow copies (layer 1) as well
const post = new K3.PaperPost(renderer, scene, camera, { exposure: 0.88, tint: [1.03, 0.985, 0.97], haze: '#bfd3dc', hazeAmount: 0.85, hazeStart: 70, hazeEnd: 420, maxBlur: 9, focusBand: 0.42, ramp: 0.5, vignette: 0.12 });

// ---- materials -----------------------------------------------------------------------------------------------
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (c, rot = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; } return t; };
const normalFor = (w, d) => { const n = paper.normalMap.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(w / 6, d / 6); n.needsUpdate = true; return n; };
const flatMat = (c, w, d, rot = 0) => K3.paperMaterial({ map: tex(c, rot), normalMap: normalFor(w, d), normalScale: 0.35 });
const pageNormal = normalFor(PW, PD);
function setPrint(mesh, c) { const m = mesh.material; if (m.map) m.map.dispose(); m.map = tex(c); m.normalMap = pageNormal; m.needsUpdate = true; }
const pagePlane = (x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), K3.paperMaterial({ color: '#ffffff' })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, 0); m.receiveShadow = true; return m; };

// ---- the desk and the book -------------------------------------------------------------------------------------
const DESK_Y = -1.56, BLOCK = 1.2, BOARD = 0.3, OV = 0.6;   // page block depth, board thickness, board overhang
const deskTex = tex(deskPrint(paper.sheet)); deskTex.wrapS = deskTex.wrapT = THREE.RepeatWrapping; deskTex.repeat.set(1600 / 220, 1200 / 160);
const desk = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1200), new THREE.MeshBasicMaterial({ map: deskTex }));   // unlit: the table stays the same pale blue under every city's light
const deskShade = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.ShadowMaterial({ color: '#4a5a6a', opacity: 0.28 }));
deskShade.rotation.x = -Math.PI / 2; deskShade.position.y = DESK_Y + 0.01; deskShade.receiveShadow = true; scene.add(deskShade);   // the book's soft shadow on it
desk.rotation.x = -Math.PI / 2; desk.position.y = DESK_Y; desk.receiveShadow = true; scene.add(desk);

const cloth = K3.paperMaterial({ color: '#efe6d2', map: paper.map, normalMap: paper.normalMap, normalScale: 0.5 });   // cream book cloth
const clothEdge = K3.paperMaterial({ color: '#dcd1ba' });
const spineCloth = K3.paperMaterial({ color: '#2a3a5e' });                                                             // a dark blue spine
const edgeTex = tex(pageEdges()); edgeTex.wrapS = THREE.RepeatWrapping;
const blockSide = K3.paperMaterial({ map: edgeTex });
const blockTop = K3.paperMaterial({ color: '#eceee8' });
function half(side) {   // a page block and its board, x running away from the spine on `side`
  const g = new THREE.Group();
  const block = new THREE.Mesh(new THREE.BoxGeometry(PW, BLOCK, PD), [blockSide, blockSide, blockTop, blockTop, blockSide, blockSide]);
  block.position.set(side * PW / 2, -BLOCK / 2 - 0.001, 0); block.castShadow = block.receiveShadow = true;
  const board = new THREE.Mesh(new THREE.BoxGeometry(PW + OV, BOARD, PD + OV * 2), [clothEdge, clothEdge, cloth, cloth, clothEdge, clothEdge]);
  board.position.set(side * (PW + OV) / 2, -BLOCK - BOARD / 2, 0); board.castShadow = board.receiveShadow = true;
  const top = pagePlane(side * PW / 2);
  const pieces = new THREE.Group();
  g.add(block, board, top, pieces);
  return { g, top, pieces };
}
const book = new THREE.Group(); scene.add(book);
const R = half(1), Lh = half(-1);
const leftStack = new THREE.Group(); leftStack.add(Lh.g); book.add(R.g, leftStack);
// the front cover's printed face (the left board's underside, seen from above when the book is shut)
const coverFace = new THREE.Mesh(new THREE.PlaneGeometry(PW + OV, PD + OV * 2), K3.paperMaterial({ color: '#ffffff' }));
coverFace.rotation.x = Math.PI / 2; coverFace.position.set(-(PW + OV) / 2, -BLOCK - BOARD - 0.004, 0); leftStack.add(coverFace);
// the spine: cloth stretched between the two boards' spine edges
const spine = new THREE.Mesh(new THREE.BoxGeometry(1, 1, PD + OV * 2), spineCloth); spine.castShadow = true; book.add(spine);
const _sa = new THREE.Vector3(), _sb = new THREE.Vector3();
function placeSpine() {
  const th = leftStack.rotation.z, y0 = -BLOCK - BOARD;
  _sa.set(0, y0, 0); _sb.set(-y0 * Math.sin(th) * -1, y0 * Math.cos(th), 0);   // the left board's spine edge rotated about z
  _sb.set(-(y0) * Math.sin(th), y0 * Math.cos(th), 0);
  const len = Math.max(0.05, _sa.distanceTo(_sb));
  spine.scale.set(len, BOARD, 1); spine.position.set((_sa.x + _sb.x) / 2 - 0.12, (_sa.y + _sb.y) / 2, 0);
  spine.rotation.z = Math.atan2(_sb.y - _sa.y, _sb.x - _sa.x);
}

// the turning leaf: a sheet hinged at the spine, a print and a pieces group on each face
const leaf = new THREE.Group(); leaf.visible = false; book.add(leaf);
const leafFront = pagePlane(PW / 2); leafFront.position.y = 0.03; leafFront.castShadow = true;
const leafFrontPieces = new THREE.Group(); leafFrontPieces.position.y = 0.03;
const leafBackG = new THREE.Group(); leafBackG.rotation.z = Math.PI; leafBackG.position.y = -0.03;   // authored in left-page coordinates
const leafBack = pagePlane(-PW / 2); leafBack.position.y = 0.01; leafBack.castShadow = true;
const leafBackPieces = new THREE.Group(); leafBackPieces.position.y = 0.01;
leafBackG.add(leafBack, leafBackPieces); leaf.add(leafFront, leafFrontPieces, leafBackG);

// ---- desk props: flat paper cutouts around the book (seen on the landing) -------------------------------------
function deskProps() {
  const lay = (pts, paint, x, z, rot, seed) => { const m = K3.makeCard(pts, { paint, paper, seed, thickness: 0.05, pxPerUnit: 40, folds: [] }); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, DESK_Y + 0.03, z); scene.add(m); return m; };
  const D = P2.draw2;
  // cool-toned desk things: a blue pencil, a pale blue-grey ticket, a pewter compass
  lay(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7f9cc0'); D.rect(g, -6, 0, 12, 0.7, 0.1); g.fillStyle = ink('#6a86ac', 'print'); D.rect(g, -6, 0.3, 12, 0.1); g.fillStyle = ink('#ece8de'); D.poly(g, [[6, 0], [7.4, 0.35], [6, 0.7]]); g.fillStyle = ink('#2a3040'); D.poly(g, [[7.1, 0.2], [7.4, 0.35], [7.1, 0.5]]); g.fillStyle = ink('#c9b4c2'); D.rect(g, -6.6, 0, 0.8, 0.7, 0.05); g.fillStyle = ink('#c8ccd0'); D.rect(g, -6, 0, 0.5, 0.7); }, { w: 14.4, h: 0.8, res: 30 }), 47, 3, 0.35, 3);
  lay(...((p) => [p[0], (P) => { p[1](P); printText(P, 'ADMIT ONE', 0, 2.4, { size: 0.7, color: '#2a3a5e', weight: 'bold' }); printText(P, 'Nine Cities Line  ·  No 0091', 0, 1.2, { size: 0.42, color: '#4a5a72', italic: true }); }])(
    P2.drawnPiece((g, ink) => { g.fillStyle = ink('#dfe6eb'); D.rect(g, -4, 0, 8, 3.4, 0.2); g.fillStyle = ink('#94a6b8', 'print'); for (let x = -3.6; x < 3.8; x += 0.4) D.ell(g, x, 3.25, 0.08, 0.08); }, { w: 8.2, h: 3.5, res: 30 })), -9, 10, -0.5, 5);
  lay(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8e9aa6'); D.ell(g, 0, 2.6, 2.6, 2.6); g.fillStyle = ink('#eef1f2'); D.ell(g, 0, 2.6, 2.1, 2.1); g.fillStyle = ink('#2f4466'); D.poly(g, [[0, 4.4], [0.35, 2.6], [0, 0.8], [-0.35, 2.6]]); g.fillStyle = ink('#3a4660', 'print'); for (let a = 0; a < 6.28; a += 0.524) D.rect(g, Math.cos(a) * 1.85 - 0.04, 2.6 + Math.sin(a) * 1.85 - 0.04, 0.08, 0.08); }, { w: 5.4, h: 5.4, res: 30 }), -8, -10, 0.3, 7);
}

// ---- the pop-up engine -----------------------------------------------------------------------------------------
const FLAT = Math.PI / 2 - 0.01;   // every piece folds FORWARD (toward the reader), face down: tall back pieces lie on top
const LAYER_Y = 0.06;
const FOLD_GAP = 0.035;   // extra height per layer while folded: folded layers sit 0.095 apart, more than a card is thick
class Spread {
  constructor(index) { Object.assign(this, { index, pieces: [], steps: [], glows: [], delights: [], life: null, L: [], R: [], built: false }); }
}
function makeKit(S, groups) {
  const K = {
    card: (pts, paint, o = {}) => K3.makeCard(pts, { paint, paper, seed: o.seed ?? 1, pxPerUnit: o.ppu ?? 34, thickness: 0.06, glow: o.glow ?? 2.2, back: 'kraft', holes: o.holes ?? null }),
    layered: (layers, o = {}) => K3.layeredCard(layers, { paper, seed: o.seed ?? 1, pxPerUnit: o.pxPerUnit ?? 34, thickness: 0.06 }),
    cross: (pts, paint, o = {}) => K3.crossCard(pts, { paint, paper, seed: o.seed ?? 1, pxPerUnit: o.ppu ?? 34, thickness: 0.06 }),
    pop(side, node, { x, z, layer = 1, size = 0.5, sway = 0 }) {
      const base = 0.012 + layer * LAYER_Y;
      const h = K3.hinge(node, { at: new THREE.Vector3(x, base, z), flat: FLAT, open: 0, size });
      node.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const p = { node, h, x, z, layer, base, side, sway, wob: 0, flareV: 0,
        world: (lx, ly, lz) => node.localToWorld(new THREE.Vector3(lx, ly, lz)), flare(v) { p.flareV = v; } };
      (side < 0 ? S.L : S.R).push(p); S.pieces.push(p);
      (side < 0 ? groups.L : groups.R).add(h.group);
      return p;
    },
    glowing(p) { S.glows.push(p); },
    delight(p, fn, sound = 'pop') { S.delights.push({ p, fn, sound }); },
    sfx: SND,
    onStep(fn) { S.steps.push(fn); },
    isUp: () => !!S.up,
    hero: () => hero, V3: THREE.Vector3,
    setProp: (name) => showProp(name),
    family: () => (fam.phase === 'follow' ? family.filter((f) => f.sprite.root.visible) : []),   // the family beside her (for a shared spin)
    familyHold: (s) => { fam.hold = Math.max(fam.hold, s); },                                     // keep them in place for s seconds
    life: null, bursts: null,
  };
  return K;
}
function initLife(S, seed) {
  S.life = createLife({ scene, camera, heroHeight: 3.4, seed, box: { w: 20, d: 7, h: 4 } });
  S.bursts = S.life.bursts({ capacity: 96 });
  S.life.group.visible = false;
}

const spreads = CITIES.map((c, i) => new Spread(i + 1));
spreads.unshift(new Spread(0));
const prints = [];   // [ {L, R} canvases ] per spread
function printsFor(i) {
  if (!prints[i]) prints[i] = i === 0 ? { L: endpaper(-1, paper.sheet), R: endpaper(1, paper.sheet) } : { L: cityGround(CITIES[i - 1], -1, paper.sheet, 40, GROUND[CITIES[i - 1].id]), R: cityGround(CITIES[i - 1], 1, paper.sheet, 40, GROUND[CITIES[i - 1].id]) };
  return prints[i];
}
let heroImgs = null;
function buildSpread(i, groups) {
  const S = spreads[i];
  if (S.built) { for (const p of S.L) groups.L.add(p.h.group); for (const p of S.R) groups.R.add(p.h.group); return S; }
  const prev = B.begin('s' + i);   // its prints come from the bake, in the order they are cut
  try { return cutSpread(i, groups, S); } finally { B.end(prev); }
}
function cutSpread(i, groups, S) {
  S.built = true;
  if (i === 0) { buildFlags(makeKit(S, groups)); for (const p of S.pieces) p.h.reset(0); return S; }
  const city = CITIES[i - 1];
  initLife(S, i * 31);
  const K = makeKit(S, groups); K.life = S.life; K.bursts = S.bursts;
  if (BUILD[city.id]) {
    BUILD[city.id](K);
    S.life.flock({ size: 4, every: 16, cross: 12, height: 3.2, span: 20, colors: ['#8a6446', '#9c7452'] });
  } else {
    placeholder(K, city);
    S.life.flock({ size: 4, every: 18, cross: 12, height: 3.2, span: 20 });
  }
  // the city's hidden treasure (cut last, so every baked print before it keeps its place)
  const tr = TREASURES[city.id];
  if (tr && !found.has(city.id)) {
    const p = K.pop(tr.side, K.card(...treasureCard(city.id), { seed: 700 + i, ppu: 64 }), { x: tr.x, z: tr.z, layer: 2.4, size: 0.22 });
    S.treasure = p; K.delight(p, () => collect(city.id, S), 'sparkle');
  }
  separateDepths(S);
  S.lids = []; for (const p of S.pieces) slimCards(p.node, S.lids);
  for (const p of S.pieces) p.h.reset(0);
  return S;
}
// fewer draw calls. A card is drawn in three parts (front, edge, back) and its shadow three times too. Its shadow is
// cast instead by a plain copy of its shape (one step, on a layer only the shadow sees), and the lid facing away from
// the camera is skipped (a card shows its front or its back, never both)
const SHADOW_ONLY = 1, PROXY_MAT = new THREE.MeshBasicMaterial();
function slimCards(root, lids) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.slim) return;
    o.userData.slim = true;
    const geo = o.geometry, multi = Array.isArray(o.material) && geo.groups.length > 1;
    geo.userData.users = (geo.userData.users || 0) + 1;
    if (o.castShadow && multi && !o.customDepthMaterial) {
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', geo.attributes.position); if (geo.index) g2.setIndex(geo.index);
      g2.computeBoundingSphere();
      const proxy = new THREE.Mesh(g2, PROXY_MAT); proxy.layers.set(SHADOW_ONLY); proxy.castShadow = true; proxy.userData.slim = true;
      o.add(proxy); o.castShadow = false;
    }
    const G = geo.groups;
    if (multi && G.length === 3 && G[0].materialIndex === 2 && G[1].materialIndex === 0 && G[2].materialIndex === 1) {
      o.userData.lids = { front: [G[1], G[2]], back: [G[0], G[2]], all: G.slice() };
      lids.push(o);
    }
  });
}
function cullLids(list) {
  const c = camera.position;
  for (const o of list) {
    const L = o.userData.lids, g = o.geometry;
    if (g.userData.users > 1) { if (g.groups !== L.all) g.groups = L.all; continue; }   // shared shape: draw it whole
    const e = o.matrixWorld.elements, facing = e[8] * (c.x - e[12]) + e[9] * (c.y - e[13]) + e[10] * (c.z - e[14]) >= 0;
    g.groups = facing ? L.front : L.back;
  }
}
// two flat cards at the same depth flicker where they cross (the graphics card cannot tell which is in front): give
// every piece that shares a depth with another its own, the smallest (people, lamps) in front, taller ones a little
// behind, so walkers, cars and buildings never cut through each other
const _box = new THREE.Box3();
function separateDepths(S) {
  // front to back: a piece that overlaps an earlier (nearer) one side to side, less than DEPTH_STEP behind it, moves
  // back to that gap. The order never changes; at exactly the same depth the smaller piece stays in front.
  const ps = [...S.pieces].sort((a, b) => b.z - a.z || a.layer - b.layer || a.x - b.x), done = [];
  for (const p of ps) {
    _box.setFromObject(p.h.group); p.x0 = _box.min.x - 0.3; p.x1 = _box.max.x + 0.3; p.z0 = p.z;   // z0: as placed (same row = may drive or walk into each other)
    let z = p.z;
    for (let again = true; again;) {
      again = false;
      for (const q of done) if (q.side === p.side && (q.x1 > p.x0 && q.x0 < p.x1 || Math.abs(q.z0 - p.z0) < 0.005) && z > q.z - DEPTH_STEP && z < q.z + DEPTH_STEP) { z = q.z - DEPTH_STEP; again = true; }
    }
    if (z !== p.z) { const dz = z - p.z; p.z = z; p.h.group.position.z += dz; S.shifted = Math.max(S.shifted || 0, -dz); }
    done.push(p);
  }
}
const DEPTH_STEP = 0.03;
// the route map: a pop-up flag on each city's pin; click one to travel there
function buildFlags(K) {
  const D = P2.draw2, ox = -0.95;
  PINS.forEach(([x, z], i) => {
    const c = CITIES[i];
    const [pts, paint] = P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#3a4660'); D.rect(g, ox - 0.07, 0, 0.14, 3.4); D.ell(g, ox, 3.45, 0.15, 0.15);
      g.fillStyle = ink(c.stamp.color); D.poly(g, [[ox + 0.05, 3.3], [ox + 2.0, 3.05], [ox + 1.55, 2.6], [ox + 2.0, 2.15], [ox + 0.05, 1.95]]);   // a swallowtail pennant
      g.fillStyle = ink('#f2f2ec', 'print'); D.ell(g, ox + 0.72, 2.62, 0.3, 0.3);
    }, { w: 2.3, h: 3.7, res: 60, name: 'flag' });
    const card = K.card(pts, (P) => { paint(P); printText(P, String(i + 1), ox + 0.72, 2.62, { size: 0.36, color: '#26324a', weight: 'bold' }); }, { seed: 300 + i, ppu: 60 });
    const p = K.pop(x < 0 ? -1 : 1, card, { x: x + 0.95, z, layer: 2, size: 0.25, sway: 0.7 });
    K.delight(p, () => turnTo(i + 1), 'flag:' + i);
  });
}
// cities not yet cut: a printed signboard and two trees, so every page still has its walk and its stamp
function placeholder(K, city) {
  const D = P2.draw2, r = P2.rng(city.id.length * 13);
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7a4a2e'); D.rect(g, -4.8, 0, 0.3, 5.4); D.rect(g, 4.5, 0, 0.3, 5.4);
    g.fillStyle = ink('#f1e3c6'); D.rect(g, -5.6, 2.2, 11.2, 4.6, 0.3);
    g.fillStyle = ink(city.stamp.color); D.rect(g, -5.2, 2.6, 10.4, 0.25); D.rect(g, -5.2, 6.15, 10.4, 0.25);
  }, { w: 11.6, h: 7, res: 30, name: 'sign' });
  const sign = K.card(pts, (P) => { paint(P); printText(P, city.name, 0, 5.0, { size: 1.5, color: '#3a2414' }); printText(P, 'this page is still being cut', 0, 3.4, { size: 0.62, italic: true, color: '#7a5a3a' }); }, { seed: 5 });
  K.pop(-1, sign, { x: -14, z: -6, layer: 3, size: 0.6 });
  const tree = () => [P2.shape.radial(r, { cx: 0, cy: 4.2, rx: 2.0, ry: 2.2, lobes: 8, depth: 0.14, stalk: { w: 0.5, base: 0 } }), (P) => { P.fill('#6e4a32'); P.layer((g) => { g.beginPath(); g.ellipse(0, 4.2, 2.0, 2.2, 0, 0, 7); g.fill(); }, '#7d9156', { depth: 0.7 }); P.marks('leaf', { color: '#a9b46c', alpha: 0.7, size: 0.5, density: 0.6, region: { y0: 2.2 } }); P.innerShade('#2e2a14', { alpha: 0.3, blurPx: 8 }); }];
  K.pop(1, K.cross(...tree(), { seed: 7 }), { x: 10, z: -2, layer: 2, size: 0.5, sway: 0.35 });
  K.pop(1, K.cross(...tree(), { seed: 9 }), { x: 22, z: 1, layer: 2, size: 0.5, sway: 0.35 });
  K.pop(-1, K.cross(...tree(), { seed: 11 }), { x: -27, z: 0, layer: 2, size: 0.5, sway: 0.35 });
}
function riseSpread(S, k = 1) {   // big to small: the highest layer leads
  S.up = true; SND.rise(S.pieces);
  for (const p of S.pieces) p.h.set(1, (7 - p.layer) * 0.13 * k + (p.side > 0 ? 0.05 : 0));
  if (S.life) S.life.group.visible = true;
}
function foldSpread(S) {          // reverse: small first
  S.up = false; SND.fold(Math.min(3, S.pieces.length ? 3 : 0));
  for (const p of S.pieces) p.h.set(0, (p.layer - 1) * 0.06);
  if (S.life) S.life.group.visible = false;
}
function detachSpread(S) { for (const p of S.pieces) p.h.group.removeFromParent(); }
// cut a spread ahead of time, while the reader stays still on another one, and compile its shaders and upload its pages
// in the background: turning to it then only has to lift it
const warm = new THREE.Group();
function prebuild(i) {
  const S = spreads[i];
  if (!S || S.built || !B.ready(i === 0 ? 's0' : 's' + i)) return false;
  buildSpread(i, { L: warm, R: warm }); printsFor(i);
  B.upload(renderer, 's' + i, paper.map.anisotropy);
  renderer.compileAsync(warm, camera, scene).catch(() => {}).finally(() => { if (!state.turn || state.turn.to !== i) detachSpread(S); });
  return true;
}
function warmUp() {
  const was = heroG.visible, p = camera.position.clone(), q = camera.quaternion.clone();
  heroG.visible = true; scene.add(warm); camera.position.set(0, 30, 90); camera.lookAt(0, 3, 0);
  post.render(0);
  camera.position.copy(p); camera.quaternion.copy(q); scene.remove(warm); heroG.visible = was;
}
let prebuildTimer = 0;
function schedulePrebuild() {
  clearTimeout(prebuildTimer);
  prebuildTimer = setTimeout(function tick() {
    if (state.phase !== 'reading' || (hero && hero.moving) || pointerBusy()) { prebuildTimer = setTimeout(tick, 700); return; }
    const i = state.spread;
    for (const j of [i + 1, i - 1]) if (j >= 1 && j <= 9 && prebuild(j)) { prebuildTimer = setTimeout(tick, 1500); return; }
  }, 1500);
}

// ---- hero ----------------------------------------------------------------------------------------------------------
let hero = null, heroG = new THREE.Group(), prop = null; heroG.visible = false; scene.add(heroG);
async function makeHero() {
  heroImgs = await loadCharacter('./assets/hero', 'hero', { alt: true });
  const sprite = makeSprite(THREE, paper, heroImgs, 5.4);
  sprite.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  heroG.add(sprite.root); heroG.position.set(0, 0.02, WALK.hero);
  hero = new Walker(sprite, { x: -30, speed: 7.5, step: 0.85, alt: true });
  hero.props = makeProps(sprite.body);
  for (const [k, P] of Object.entries(PROPS)) P.card = hero.props[k];
}
// her family (Shanghai): husband, daughter, son and the grey cat. They wait at the right edge, wave, then follow her.
// Cut after the cover shows, one at a time (they are needed only from Shanghai on).
let familyReady = false;
async function makeFamily() {
  // Heights are of the drawn figure (each PNG's transparent margin taken out): the hero's figure is 5.4 / 1.0063;
  // the daughter matches her, the husband and son stand 1 % taller.
  const HF = 5.4 / 1.0063;
  const FAM = [['husband', HF * 1.01 * 1.0032, 2.9], ['daughter', HF * 1.0, 2.7], ['son', HF * 1.01 * 1.0032, 2.7], ['cat', 1.6, 2.2]];
  let gap = 0;
  for (const [i, [name, h, g]] of FAM.entries()) {
    const imgs = await loadCharacter('./assets/family', name);
    await new Promise((r) => setTimeout(r, 30));
    const prevScope = B.begin('fam' + i);
    const sp = makeSprite(THREE, paper, imgs, h);
    sp.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    sp.root.position.z = -0.32 * (i + 1); sp.root.visible = false; heroG.add(sp.root);
    const props = name === 'cat' ? null : makeProps(sp.body);   // everyone but the cat carries what she carries
    gap += g;
    const f = new Follower(sp, hero, 0, 1, { x: 40, speed: name === 'cat' ? 9 : 8, step: name === 'cat' ? 0.55 : 0.75 });
    f.props = props; f.k = i;
    f.follow = function (dt) {   // stay `off` units behind her; the cat trots at the back
      if (fam.hold > 0) { this.target = null; this.update(dt, 0); return; }   // a shared moment (Milan's spin): stay put
      const L = this.leader, want = THREE.MathUtils.clamp(L.x - L.facing * this.off, -32.2 + this.k * 0.6, 32.2 - this.k * 0.6);   // never left standing off the page
      if (Math.abs(want - this.x) > 0.9 || this.target != null) this.target = want;
      this.update(dt, 0);
      if (!this.moving && this.target == null && this.facing !== L.facing) { this.facing = L.facing; this.flip = 0.18; }
    };
    f.off = gap; family.push(f);
    B.end(prevScope);
  }
  familyReady = true;
  if (wantOpen && state.phase === 'landing') openBook();   // a saved book that opens on her family's page waited for them
}
function makeProps(body) {   // one card of every prop, held in this character's hand, all hidden
  const out = {};
  for (const [k, P] of Object.entries(PROPS)) {
    const [pts, paint] = P.make();
    const c = K3.makeCard(pts, { paint, paper, seed: 4, pxPerUnit: 120, thickness: 0.03, back: 'kraft' }); c.castShadow = true;
    c.scale.setScalar(P.scale); c.visible = false; body.add(c); out[k] = c;
  }
  return out;
}
let propName = null;
function showProp(name) {   // the hero and her family (once with her) all carry the same thing
  propName = PROPS[name] ? name : null;
  for (const w of [hero, ...family]) if (w && w.props) for (const [k, c] of Object.entries(w.props)) c.visible = k === propName;
}
function placeProps() {
  if (!propName) return;
  const at = PROPS[propName].at;
  for (const w of [hero, ...family]) if (w.props) w.props[propName].position.set(at[0] * w.facing, at[1], at[2]);
}
const family = [], fam = { phase: 'off', t: 0, joined: false, hold: 0 };
function familyArrive(cityId) {
  fam.t = 0; fam.hold = 0;
  for (const f of family) { f.sprite.body.position.y = 0; f.v = 0; f.target = null; f.flip = 0; }
  if (fam.joined) {          // together since Shanghai: they come onto every page right behind her
    fam.phase = 'follow';
    for (const f of family) { f.facing = hero.facing; f.x = hero.x - hero.facing * f.off; }
  } else if (cityId === 'shanghai') {   // the first meeting: they walk in from the right edge to meet her
    fam.phase = 'enter'; fam.from = null; fam.came = false;
    family.forEach((f, i) => { f.x = 36 + i * 2.6; f.facing = -1; f.walkTo(19.5 + i * 2.8); });
  } else fam.phase = 'off';
  for (const f of family) { f.sprite.root.position.x = f.x; f.sprite.root.visible = fam.phase !== 'off' && Math.abs(f.x) < 33.6; }
}
function familyStep(dt) {
  if (fam.phase === 'off') return;
  fam.t += dt; fam.hold = Math.max(0, fam.hold - dt);
  // she walked toward them (right, where they come in): once she stops, they run to her without waiting
  if (fam.phase === 'enter' || fam.phase === 'wait') {
    if (fam.from == null) { if (!hero.moving && hero.target == null) fam.from = hero.x; }   // counted from where her walk onto the page ends
    else { if (hero.x > fam.from + 1) fam.came = true; if (hero.x < fam.from) fam.from = hero.x; }
  }
  if (fam.phase === 'enter') {
    for (const f of family) f.update(dt, 0);
    if (family.every((f) => f.target == null) || fam.t > 6) { fam.phase = 'wait'; fam.t = 0; }
  } else if (fam.phase === 'wait') {          // they wave (a happy hop) until she comes near
    family.forEach((f, i) => { f.update(dt, 0); f.sprite.body.position.y = Math.max(0, Math.sin(fam.t * 7 + i * 0.9)) * 0.35; });
    if (fam.t > 5 || (fam.came && !hero.moving && hero.target == null) || Math.abs(hero.x - family[0].x) < 6) {   // 5 s of waving, unless she comes over first
      fam.phase = 'follow'; fam.t = 0; fam.joined = true; SND.joined();
      for (const f of family) f.sprite.body.position.y = 0;
      const S = sOf(); if (S.bursts) S.bursts.spawn(new THREE.Vector3(family[0].x, 5.4, WALK.hero), { count: 26, colors: ['#e8708e', '#ffd0dc', '#f6c860', '#fff4e8'], speed: [0.8, 1.6], upBoost: 0.8 });
    }
  } else if (fam.phase === 'follow') for (const f of family) f.follow(dt);
  for (const f of family) { f.sprite.root.position.x = f.x; f.sprite.root.visible = Math.abs(f.x) < 33.6; }   // off the page edge: not standing in the air
}

// ---- passport --------------------------------------------------------------------------------------------------
const passport = $('passport'), grid = $('pp-grid');
CITIES.forEach((c, i) => { const d = document.createElement('div'); d.className = 'pp-slot'; d.style.setProperty('--rot', `${((i * 37) % 23) - 11}deg`); d.innerHTML = stampSVG(c); d.title = c.name; grid.appendChild(d); });
passport.querySelector('.pp-cover-back').innerHTML = '<b>Traveller</b>Holder: Sylvia Wang<br>Route: 9 cities<br>Valid for a trip across the globe!';
const stamped = new Set();
function stamp(i) { if (stamped.has(i)) return; stamped.add(i); grid.children[i].classList.add('stamped'); SND.stamp(); saveProgress(); }
// ---- saved progress: the passport, the treasures, where she stands and whether her family has joined -----------------
const PROG = 'sj-progress';
const prog = (() => { try { const p = JSON.parse(localStorage.getItem(PROG) || 'null'); return p && p.v === 1 ? p : null; } catch { return null; } })();
const found = new Set(prog ? (prog.found || []).filter((id) => TREASURES[id]) : []);
let shimmerOn = prog ? prog.shimmer !== false : true, huntOpen = prog ? prog.huntOpen !== false : true, wiped = false;
if (prog) for (const i of prog.stamped || []) if (grid.children[i]) { stamped.add(i); grid.children[i].classList.add('stamped'); }
function saveProgress() {
  if (wiped || B.BAKING || state.phase === 'loading') return;
  const here = state.phase === 'reading' && state.spread > 0 && hero && heroG.visible ? { spread: state.spread, x: +hero.x.toFixed(2), facing: hero.facing }
    : saved ? { spread: saved.spread, x: saved.x, facing: saved.facing } : { spread: state.spread, x: -24, facing: 1 };
  try { localStorage.setItem(PROG, JSON.stringify({ v: 1, stamped: [...stamped], found: [...found], joined: fam.joined, shimmer: shimmerOn, huntOpen, ...here })); } catch { /* private browsing: nothing is kept */ }
}
addEventListener('pagehide', saveProgress);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveProgress(); });
// the passport's second page: the treasures
const trGrid = $('pp-tr');
for (const c of CITIES) { const d = document.createElement('div'); d.className = 'pp-tslot'; d.title = TREASURES[c.id].name + ' · ' + c.name; d.innerHTML = `<img alt="" src="${treasureIcon(c.id)}">`; trGrid.appendChild(d); }
function ppPage(name) {
  for (const t of passport.querySelectorAll('.pp-tab')) t.classList.toggle('on', t.dataset.page === name);
  grid.hidden = name !== 'visas'; trGrid.hidden = name !== 'treasures';
}
for (const t of passport.querySelectorAll('.pp-tab')) t.addEventListener('click', (e) => {
  if (!passport.classList.contains('open')) return;
  e.stopPropagation(); ppPage(t.dataset.page); SND.rustle(); if (!passport.classList.contains('big')) passport.classList.add('big');
});
const togglePassport = () => { passport.classList.toggle('big'); SND.rustle(); };
passport.addEventListener('click', (e) => {   // a collected stamp takes her (and her family, once together) to that city
  const slot = e.target.closest('.pp-slot.stamped');
  if (slot && passport.classList.contains('open')) {
    e.stopPropagation(); passport.classList.remove('big');
    const j = [...grid.children].indexOf(slot) + 1;
    if (state.phase === 'reading' && j !== state.spread) { setTour(false); turnTo(j); }
    return;
  }
  togglePassport();
});
passport.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePassport(); } });

// ---- the scavenger hunt ----------------------------------------------------------------------------------------------
const huntEl = $('hunt'), huntN = $('hunt-n'), huntImg = $('hunt-img'), huntHint = $('hunt-hint'), huntShim = $('hunt-shimmer'), huntHead = $('hunt-head');
let shimmerT = 0;
function collect(id, S) {
  const p = S.treasure; if (!p || found.has(id)) return;
  found.add(id); S.treasure = null; S.delights = S.delights.filter((d) => d.p !== p);
  if (S.bursts) S.bursts.spawn(p.world(0, 0.6, 0), { count: 30, colors: ['#f6c860', '#fff4e8', '#ffd0dc', '#e8b839'], speed: [0.8, 1.8], upBoost: 1 });
  p.h.set(0, 0);
  setTimeout(() => { p.h.group.removeFromParent(); for (const a of [S.pieces, S.L, S.R]) { const k = a.indexOf(p); if (k >= 0) a.splice(k, 1); } }, 800);
  setTimeout(() => SND.stamp(), 250);
  if (found.size === CITIES.length) setTimeout(() => SND.delight('bell', 0), 900);
  huntUI(true); saveProgress();
}
function huntUI(pulse = false) {
  huntEl.hidden = !(state.phase === 'reading' || state.phase === 'turning');
  huntN.textContent = `${found.size} / ${CITIES.length}`;
  const c = state.spread > 0 ? CITIES[state.spread - 1] : null, t = c && TREASURES[c.id], got = c && found.has(c.id);
  huntImg.hidden = !t; if (t) { huntImg.src = treasureIcon(c.id); huntImg.classList.toggle('got', got); }
  huntHint.textContent = !t ? (found.size === CITIES.length ? 'Every treasure found. Well done!' : 'One small treasure hides in every city')
    : got ? `Found: ${t.name}!` : t.hint;
  huntEl.classList.toggle('closed', !huntOpen); huntHead.setAttribute('aria-expanded', huntOpen);
  huntShim.textContent = shimmerOn ? '✦ Sparkle hints: on' : '✧ Sparkle hints: off'; huntShim.setAttribute('aria-pressed', shimmerOn);
  [...trGrid.children].forEach((d, i) => d.classList.toggle('got', found.has(CITIES[i].id)));
  trGrid.classList.toggle('complete', found.size === CITIES.length);
  if (pulse) { huntEl.classList.remove('pulse'); void huntEl.offsetWidth; huntEl.classList.add('pulse'); passport.classList.remove('pulse'); void passport.offsetWidth; passport.classList.add('pulse'); }
}
huntHead.onclick = () => { huntOpen = !huntOpen; huntUI(); saveProgress(); SND.rustle(); };
huntShim.onclick = () => { shimmerOn = !shimmerOn; shimmerT = 0; huntUI(); saveProgress(); };
function shimmer(dt) {   // every 20 s an unfound treasure wiggles and sparkles a little (a setting)
  const S = sOf(), p = S.treasure;
  if (!shimmerOn || !p || p.h.p < 0.95) return;
  if ((shimmerT += dt) < 20) return;
  shimmerT = 0; p.wob = 1;
  if (S.bursts) S.bursts.spawn(p.world(0, 1.0, 0), { count: 12, colors: ['#fff4e8', '#f6c860'], speed: [0.3, 0.8], upBoost: 0.6 });
}

// ---- the guided tour: she walks every city on her own, a little faster, and the book turns itself ---------------------
const tourB = $('tour'), TOUR_PACE = 1.3;
const tour = { on: false, stage: '', t: 0, spread: -1 };
function setTour(on, halt = false) {
  if (tour.on === on) return;
  tour.on = on; tour.stage = ''; tour.t = 0; tour.spread = -1;
  if (!on) { for (const w of [hero, ...family]) if (w && w.baseSpeed) w.speed = w.baseSpeed; if (halt && hero) hero.stop(); }
  tourB.classList.toggle('on', on); tourB.textContent = on ? 'Stop the tour' : 'Guided tour';
  if (on) { userReset(); if (state.phase === 'landing') openBook(); }
}
function tourStep(dt) {
  for (const w of [hero, ...family]) if (w) { w.baseSpeed ??= w.speed; w.speed = w.baseSpeed * TOUR_PACE; }
  if (state.phase !== 'reading') return;   // opening or turning: wait for the page
  if (tour.spread !== state.spread) { tour.spread = state.spread; tour.stage = 'arrive'; tour.t = 0; }
  tour.t += dt;
  if (state.spread === 0) { if (tour.t > 2.2) turnTo(1); return; }
  const last = state.spread === CITIES.length, still = !hero.moving && hero.target == null;
  if (tour.stage === 'arrive' && still) { hero.walkTo(last ? 6 : 0); tour.stage = 'mid'; }
  else if (tour.stage === 'mid' && still) { tour.stage = 'pause'; tour.t = 0; }
  else if (tour.stage === 'pause') {
    if (last) { if (fam.phase === 'follow' && tour.t > 4) setTour(false); }   // the journey ends with her family beside her
    else if (tour.t > 2.5) { hero.walkTo(35); tour.stage = 'out'; }
  }
}
tourB.onclick = () => setTour(!tour.on, true);

// ---- postcards: the view as it is now, on a card with the city's stamp -------------------------------------------------
const pcEl = $('pc'), pcImg = $('pc-img'); let pcBlob = null, pcURL = null, pcName = '';
async function makePostcard() {
  if (state.phase !== 'reading' || !pcEl.hidden) return;
  post.render(simT);   // grab this frame now, before the browser clears it
  const shot = document.createElement('canvas'); shot.width = canvas.width; shot.height = canvas.height; shot.getContext('2d').drawImage(canvas, 0, 0);
  SND.delight('pop', 0);
  const W = 1800, H = 1200, M = 54, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), city = state.spread > 0 ? CITIES[state.spread - 1] : null;
  g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(90,60,30,${0.03 + Math.random() * 0.05})`; g.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6); }
  // the photo: the view, cropped to fill the card
  const pw = W - 2 * M, ph = H - 2 * M, k = Math.max(pw / shot.width, ph / shot.height), sw = pw / k, sh = ph / k;
  g.drawImage(shot, (shot.width - sw) / 2, (shot.height - sh) / 2, sw, sh, M, M, pw, ph);
  g.strokeStyle = 'rgba(90,60,30,.25)'; g.lineWidth = 2; g.strokeRect(M, M, pw, ph);
  // the greeting, on a cream label
  g.save(); g.translate(M + 40, H - M - 60); g.rotate(-0.025);
  const title = city ? city.name : 'Sylvia’s Journey', small = city ? 'Greetings from' : 'Nine cities, one walk';
  g.font = 'bold 74px Georgia, serif'; const tw = Math.max(g.measureText(title).width, 360);
  g.fillStyle = 'rgba(246,236,216,.94)'; g.shadowColor = 'rgba(60,30,10,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.fillRect(-26, -150, tw + 52, 176); g.shadowColor = 'transparent';
  g.fillStyle = '#7a5a3a'; g.font = 'italic 34px Georgia, serif'; g.fillText(small, 0, -98);
  g.fillStyle = '#3a2414'; g.font = 'bold 74px Georgia, serif'; g.fillText(title, 0, -16);
  g.restore();
  // the stamp (perforated) and a postmark across it
  if (city) {
    const img = new Image(), svg = stampSVG(city).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" ');
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    try { await img.decode(); } catch { /* drawn without it */ }
    const x = W - M - 260, y = M + 36, s = 210;
    g.save(); g.translate(x + s / 2, y + s / 2); g.rotate(0.05); g.translate(-s / 2, -s / 2);
    g.shadowColor = 'rgba(60,30,10,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, s, s); g.shadowColor = 'transparent';
    g.fillStyle = '#e8eef0'; for (let t = 0; t < s; t += 16) for (const [px, py] of [[t + 8, 0], [t + 8, s], [0, t + 8], [s, t + 8]]) { g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); }
    if (img.complete && img.naturalWidth) g.drawImage(img, 5, 5, s - 10, s - 10);
    g.restore();
    g.strokeStyle = 'rgba(38,50,74,.55)'; g.lineWidth = 4;
    for (let r = 0; r < 4; r++) { g.beginPath(); for (let q = 0; q <= 60; q++) { const px = x - 170 + q * 5, py = y + 60 + r * 26 + Math.sin(q * 0.5) * 7; q ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  }
  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'italic 28px Georgia, serif'; g.textAlign = 'right'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 6;
  g.fillText('Sylvia’s Journey · ' + new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }), W - M - 28, H - M - 26);
  pcBlob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
  if (!pcBlob) return;
  pcName = `sylvias-journey-${city ? city.id : 'route'}.jpg`;
  if (pcURL) URL.revokeObjectURL(pcURL); pcURL = URL.createObjectURL(pcBlob); pcImg.src = pcURL;
  const file = new File([pcBlob], pcName, { type: 'image/jpeg' });
  $('pc-share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
  pcEl.hidden = false; requestAnimationFrame(() => pcEl.classList.add('show'));
}
function closePostcard() { pcEl.classList.remove('show'); pcEl.hidden = true; SND.rustle(); }
$('cam').onclick = () => makePostcard();
$('pc-close').onclick = closePostcard;
pcEl.addEventListener('click', (e) => { if (e.target === pcEl) closePostcard(); });
$('pc-save').onclick = () => { const a = document.createElement('a'); a.href = pcURL; a.download = pcName; document.body.appendChild(a); a.click(); a.remove(); };
$('pc-share').onclick = () => { const file = new File([pcBlob], pcName, { type: 'image/jpeg' }); navigator.share({ files: [file], title: 'Sylvia’s Journey' }).catch(() => {}); };

// ---- moods ------------------------------------------------------------------------------------------------------
// cool, near-neutral light on the desk and the route map, so the cream cover and the blue-grey paper things read true
const LANDING = { key: '#fbf6ee', ki: 2.5, dir: [-0.7, 0.75, 0.35], fill: '#e6ebf0', fi: 0.95, sky: '#f6f7f6', skyG: '#8c929c', si: 0.5, leak: '#6e7686', exposure: 0.92, tint: [1.0, 1.0, 1.005], saturation: 0.98, glow: 0.4, bg: '#bfd3dc' };
const MAP = { ...LANDING, key: '#fbf8f2', ki: 2.6, dir: [-0.75, 0.7, 0.45], fill: '#e6eaee', sky: '#f6f7f5', skyG: '#a0a6ae', leak: '#868c98', tint: [1.0, 1.0, 1.005] };
const moodOf = (i) => (i === 0 ? MAP : { ...CITIES[i - 1].mood, bg: CITIES[i - 1].mood.bg ?? '#bfd3dc' });
const M = { from: LANDING, to: LANDING, t: 1, dur: 1 };
const cur = { key: new THREE.Color(), fill: new THREE.Color(), sky: new THREE.Color(), skyG: new THREE.Color(), leak: new THREE.Color(), bg: new THREE.Color(), dir: new THREE.Vector3(), ki: 0, fi: 0, si: 0, exposure: 0, glow: 0.4, tint: [1, 1, 1] };
const _c1 = new THREE.Color(), _c2 = new THREE.Color(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
function setMood(m, dur = 1.6) { M.from = M.cur ?? m; M.to = m; M.t = 0; M.dur = dur; }
function applyMood(dt) {
  M.t = Math.min(1, M.t + dt / M.dur); const k = M.t * M.t * (3 - 2 * M.t), a = M.from, b = M.to;
  const lc = (out, x, y) => out.copy(_c1.set(x)).lerp(_c2.set(y), k);
  lc(cur.key, a.key, b.key); lc(cur.fill, a.fill, b.fill); lc(cur.sky, a.sky, b.sky); lc(cur.skyG, a.skyG, b.skyG); lc(cur.leak, a.leak, b.leak); lc(cur.bg, a.bg ?? '#bfd3dc', b.bg ?? '#bfd3dc');
  cur.dir.copy(_v1.set(...a.dir).normalize()).lerp(_v2.set(...b.dir).normalize(), k).normalize();
  for (const f of ['ki', 'fi', 'si', 'exposure', 'glow']) cur[f] = (a[f] ?? 1) + ((b[f] ?? 1) - (a[f] ?? 1)) * k;
  cur.tint = a.tint.map((v, j) => v + (b.tint[j] - v) * k);
  M.cur = { key: '#' + cur.key.getHexString(), fill: '#' + cur.fill.getHexString(), sky: '#' + cur.sky.getHexString(), skyG: '#' + cur.skyG.getHexString(), leak: '#' + cur.leak.getHexString(), bg: '#' + cur.bg.getHexString(),
    dir: cur.dir.toArray(), ki: cur.ki, fi: cur.fi, si: cur.si, exposure: cur.exposure, glow: cur.glow, tint: cur.tint, saturation: b.saturation ?? 0.98 };
  lights.key.color.copy(cur.key); lights.key.intensity = cur.ki;
  lights.key.position.copy(lights.key.target.position).addScaledVector(cur.dir, 120);
  lights.fill.color.copy(cur.fill); lights.fill.intensity = cur.fi;
  lights.sky.color.copy(cur.sky); lights.sky.groundColor.copy(cur.skyG); lights.sky.intensity = cur.si;
  K3.PAPER_LIGHT.leak.value.copy(cur.leak);
  scene.background.copy(cur.bg);
  post.o.exposure = cur.exposure; post.o.tint = cur.tint; post.o.shadowTint = '#' + _c1.copy(cur.leak).multiplyScalar(0.45).getHexString(); post.o.aoTint = '#' + _c1.copy(cur.leak).multiplyScalar(0.6).getHexString(); post.apply();
}

// ---- cameras -----------------------------------------------------------------------------------------------------
const VIEWS = {
  landing: { target: new THREE.Vector3(14, -0.5, 1), yaw: -0.38, pitch: 0.92, dist: 82 },
  reading: { target: new THREE.Vector3(0, 2.2, 0.6), yaw: 0, pitch: 0.78, dist: 92 },   // the route map: from above, pins readable
  city: { target: new THREE.Vector3(0, 5.2, 0.5), yaw: 0, pitch: 0.225, dist: 100 },     // a city: low, a little above the traveller's eye
};
const viewFor = (i) => (i === 0 ? VIEWS.reading : VIEWS.city);
const cam = { target: VIEWS.landing.target.clone(), yaw: VIEWS.landing.yaw, pitch: VIEWS.landing.pitch, dist: VIEWS.landing.dist };
const camFrom = { ...cam, target: cam.target.clone() }, camTo = { ...cam, target: cam.target.clone() }; let camT = 1, camDur = 1;
function goView(v, dur = 2) { Object.assign(camFrom, { ...cam, target: cam.target.clone() }); Object.assign(camTo, { ...v, target: v.target.clone() }); camT = 0; camDur = dur; }
function fitDist(base) { const a = innerWidth / innerHeight; return a < 1.7 ? base * Math.min(2.2, 1.7 / a) : base; }   // narrow screens: step back so the spread fits
// the reader's own view on top of the story camera: zoom (x distance), a turn left/right and up/down. Eased.
const USER = { ZMIN: 0.45, ZMAX: 1.6, YAW: 0.61, PMIN: 0.06, PMAX: 1.05 };
const userT = { zoom: 1, yaw: 0, pitch: 0 }, userC = { zoom: 1, yaw: 0, pitch: 0 }, _look = new THREE.Vector3();
function userZoom(f) { userT.zoom = THREE.MathUtils.clamp(userT.zoom * f, USER.ZMIN, USER.ZMAX); }
function userTurn(dy, dp) {
  userT.yaw = THREE.MathUtils.clamp(userT.yaw + dy, -USER.YAW, USER.YAW);
  const base = camTo.pitch ?? cam.pitch;   // keep the total pitch between eye level and high overhead
  userT.pitch = THREE.MathUtils.clamp(userT.pitch + dp, USER.PMIN - base, USER.PMAX - base);
}
let panX = 0;
function userReset() { userT.zoom = 1; userT.yaw = 0; userT.pitch = 0; }
function updateCamera(dt) {
  if (camT < 1) {
    camT = Math.min(1, camT + dt / camDur); const k = camT < 0.5 ? 4 * camT ** 3 : 1 - (-2 * camT + 2) ** 3 / 2;
    cam.target.lerpVectors(camFrom.target, camTo.target, k);
    for (const f of ['yaw', 'pitch', 'dist']) cam[f] = camFrom[f] + (camTo[f] - camFrom[f]) * k;
  }
  const e = 1 - Math.exp(-dt * 7); for (const f of ['zoom', 'yaw', 'pitch']) userC[f] += (userT[f] - userC[f]) * e;
  // a tall window cannot show a whole spread at a size worth seeing: there a city view shows about one page and pans with her
  const a = innerWidth / innerHeight, onCityView = state.spread > 0 && state.phase !== 'landing' && state.phase !== 'opening' && state.phase !== 'closing';
  const narrowW = Math.min(76, 68 * a), lim = onCityView && a < 1.25 ? Math.max(0, 36 - narrowW / 2) : 0;
  const cityD = lim > 0 ? Math.max(cam.dist, narrowW / (2 * Math.tan(THREE.MathUtils.degToRad(13)) * a)) : fitDist(cam.dist);
  const goalX = lim > 0 && hero && heroG.visible ? THREE.MathUtils.clamp(hero.x, -lim, lim) : 0;
  panX += (goalX - panX) * (1 - Math.exp(-dt * 3));
  const d = (lim > 0 ? cityD : fitDist(cam.dist)) * (state.phase === 'landing' ? (a < 1.2 ? 1.3 : 1) : 1) * userC.zoom;
  const yaw = cam.yaw + userC.yaw, pitch = THREE.MathUtils.clamp(cam.pitch + userC.pitch, USER.PMIN, USER.PMAX);
  // zoomed in on a city page, the view closes on the traveller and follows her
  _look.copy(cam.target); _look.x += panX;
  const onCity = state.spread > 0 && hero && heroG.visible && (state.phase === 'reading' || state.phase === 'turning');
  const f = onCity ? THREE.MathUtils.clamp((1 - userC.zoom) / 0.55, 0, 1) : 0;
  if (f > 0) { _look.x += (THREE.MathUtils.clamp(hero.x, -24, 24) - _look.x) * f; _look.y += (3.2 - _look.y) * f; _look.z += (WALK.hero - 3 - _look.z) * f; }
  camera.position.set(_look.x + Math.sin(yaw) * Math.cos(pitch) * d, Math.max(DESK_Y + 2, _look.y + Math.sin(pitch) * d), _look.z + Math.cos(yaw) * Math.cos(pitch) * d);
  camera.lookAt(_look);
  post.focus.set(_look.x, 0, _look.z + 3 * (1 - f));
  // the book lies within ~48 units of where the camera looks; beyond ~330 more, the haze has hidden everything
  const near = THREE.MathUtils.clamp(d - 48, 5, d * 0.55), far = d + 330;
  if (Math.abs(camera.near - near) > 0.5 || Math.abs(camera.far - far) > 2) { camera.near = near; camera.far = far; camera.updateProjectionMatrix(); }
}

// ---- state machine: landing -> opening -> reading (turning) -> closing ----------------------------------------------
const state = { phase: 'loading', spread: 0, open: 0, openFrom: 0, openTo: 0, openT: 1, turn: null, queue: [], arrival: 0 };
const sOf = () => spreads[state.spread];
const TOUCH = matchMedia('(pointer: coarse)').matches;
const caption = $('caption'), hint = $('hint'), prevB = $('prev'), nextB = $('next'), closeB = $('close');
function showCaption() {
  const i = state.spread;
  if (i === 0) caption.innerHTML = 'The Route<small>nine cities, one walk</small>';
  else { const c = CITIES[i - 1]; caption.innerHTML = `<span class="native">${c.native === c.name ? '' : c.native}</span>${c.name}<small>${c.line}</small>`; }
  caption.classList.add('show');
}
function updateUI() {
  const reading = state.phase === 'reading';
  prevB.classList.toggle('on', reading && state.spread > 0); nextB.classList.toggle('on', reading && state.spread < 9);
  closeB.hidden = !(reading); $('cam').disabled = !reading;
  huntUI();
  hint.style.opacity = state.phase === 'landing' || reading ? 0.9 : 0;
  hint.textContent = state.phase === 'landing' ? (TOUCH ? 'Tap the book to open it' : 'Click the book to open it')
    : state.spread === 0 ? (TOUCH ? 'Tap a flag, or turn the page ›' : 'Click a flag, or turn the page ›')
    : TOUCH ? 'Tap the sidewalk to walk · tap things on the page · drag to turn · pinch to zoom'
    : '← → or A / D to walk · click the sidewalk or things on the page · drag to turn · scroll to zoom';
}
let warmed = false, wantOpen = false;
function openBook() {
  if (state.phase !== 'landing') return;
  if (!warmed || (saved && saved.fam.phase === 'follow' && !familyReady)) { wantOpen = true; hint.textContent = 'Cutting the paper…'; return; }   // opens as soon as the pages are cut
  wantOpen = false; state.phase = 'opening'; state.openFrom = 0; state.openTo = 1; state.openT = 0;
  buildSpread(state.spread, { L: Lh.pieces, R: R.pieces });   // a city closed inside the book lies flat on its pages again
  userReset(); goView(viewFor(state.spread), 2.2); passport.classList.add('open'); setMood(moodOf(state.spread), 2.2); updateUI();
  SND.openBook();
}
function closeBook() {
  if (state.phase !== 'reading') return;
  setTour(false);
  saved = { spread: state.spread, arrival: state.arrival, x: hero ? hero.x : 0, facing: hero ? hero.facing : 1,
    fam: { phase: fam.phase, t: fam.t, at: family.map((f) => [f.x, f.facing]) } };   // reopening the book finds her where she stood
  state.phase = 'closing'; foldSpread(sOf()); heroG.visible = false; caption.classList.remove('show');
  state.wait = 0.9; passport.classList.remove('open', 'big'); userReset(); updateUI();
  SND.closeBook(); SND.leave(); SND.scene('cover'); saveProgress();
}
// a turn: fold -> flip the leaf -> rise. dir +1 forward, -1 back
function turnTo(j) {
  if (state.phase !== 'reading' || j === state.spread || j < 0 || j > 9) return;
  state.phase = 'turning'; const from = state.spread, dir = j > from ? 1 : -1, S0 = spreads[from];
  foldSpread(S0); heroG.visible = false; hero && hero.stop(); caption.classList.remove('show'); updateUI();
  state.turn = { from, to: j, dir, stage: 'fold', t: 0 }; B.load('s' + j); SND.leave();
}
function stepTurn(dt) {
  const T = state.turn; T.t += dt;
  const S0 = spreads[T.from];
  if (T.stage === 'fold' && T.t > (S0.pieces.length ? 0.95 : 0.05) && (spreads[T.to].built || B.ready('s' + T.to)) && (T.to < 9 || familyReady)) {   // (waits for its pages, if they are still on the way)
    const S1 = spreads[T.to], P1 = printsFor(T.to), P0 = printsFor(T.from);
    if (T.dir > 0) {
      setPrint(leafFront, P0.R); for (const p of S0.R) leafFrontPieces.add(p.h.group);
      setPrint(leafBack, P1.L); buildSpread(T.to, { L: leafBackPieces, R: R.pieces });
      setPrint(R.top, P1.R); leaf.rotation.z = 0;
    } else {
      setPrint(leafBack, P0.L); for (const p of S0.L) leafBackPieces.add(p.h.group);
      setPrint(leafFront, P1.R); buildSpread(T.to, { L: Lh.pieces, R: leafFrontPieces });
      setPrint(Lh.top, P1.L); leaf.rotation.z = Math.PI;
    }
    leaf.visible = true; T.stage = 'flip'; T.t = 0; SND.flip(T.dir); setMood(moodOf(T.to), 1.6); if (viewFor(T.to) !== viewFor(T.from)) goView(viewFor(T.to), 1.8);
  } else if (T.stage === 'flip') {
    const k = Math.min(1, T.t / 1.25), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const th = T.dir > 0 ? e * Math.PI : (1 - e) * Math.PI;
    leaf.rotation.z = th; leaf.position.y = Math.sin(e * Math.PI) * 0.6;   // the sheet lifts off the block as it turns
    if (k >= 1) {
      const S1 = spreads[T.to], P1 = printsFor(T.to);
      if (T.dir > 0) { setPrint(Lh.top, P1.L); for (const p of S1.L) Lh.pieces.add(p.h.group); for (const p of S0.L) p.h.group.removeFromParent(); }
      else { setPrint(R.top, P1.R); for (const p of S1.R) R.pieces.add(p.h.group); for (const p of S0.R) p.h.group.removeFromParent(); }
      detachSpread(S0); leaf.visible = false; leaf.position.y = 0;
      state.spread = T.to; T.stage = 'rise'; T.t = 0; riseSpread(S1);
    }
  } else if (T.stage === 'rise' && T.t > 0.25) {
    state.turn = null; state.phase = 'reading'; showCaption(); arrive(T.dir); updateUI(); SND.scene(sceneOf(state.spread));
    if (state.queue.length) turnTo(state.queue.shift());
  }
}
function arrive(dir) {
  if (!hero || state.spread === 0) { heroG.visible = false; return; }
  heroG.visible = true;
  hero.x = dir > 0 ? -34 : 34; hero.facing = dir > 0 ? 1 : -1; hero.v = 0; hero.walkTo(dir > 0 ? -24 : 24);
  familyArrive(CITIES[state.spread - 1].id);
  showProp(CITIES[state.spread - 1].prop);
  state.arrival = state.spread; shimmerT = 0;
  schedulePrebuild(); saveProgress();
}
const sceneOf = (i) => (i === 0 ? 'map' : CITIES[i - 1].id);
let saved = null;
function resume() {   // the book was closed and opened again on the same page: everyone where they stood
  const s = saved; heroG.visible = true;
  hero.x = s.x; hero.facing = s.facing; hero.v = 0; hero.flip = 0; hero.stop(); hero.sprite.root.position.x = hero.x;
  fam.phase = s.fam.phase; fam.t = s.fam.t; fam.hold = 0;
  family.forEach((f, i) => { [f.x, f.facing] = s.fam.at ? s.fam.at[i] : [hero.x - hero.facing * f.off, hero.facing]; f.target = null; f.v = 0; f.flip = 0; f.sprite.body.position.y = 0;
    f.sprite.root.position.x = f.x; f.sprite.root.visible = fam.phase !== 'off' && Math.abs(f.x) < 33.6; });
  if (fam.phase === 'enter') fam.phase = 'wait';
  showProp(CITIES[state.spread - 1].prop);
  state.arrival = s.arrival; shimmerT = 0;
  schedulePrebuild();
}

// ---- input -----------------------------------------------------------------------------------------------------------
const keys = new Set();
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'escape' && !pcEl.hidden) { closePostcard(); return; }
  if (['arrowleft', 'arrowright', 'a', 'd', 'pagedown', 'pageup', '.', ','].includes(k)) setTour(false);
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { keys.add(k === 'a' ? 'arrowleft' : k === 'd' ? 'arrowright' : k); e.preventDefault(); }
  if (k === 'enter' && state.phase === 'landing') openBook();
  if (k === 'escape') closeBook();
  if (k === 'pagedown' || k === '.') turnTo(state.spread + 1);
  if (k === 'pageup' || k === ',') turnTo(state.spread - 1);
  if (k === '+' || k === '=') userZoom(0.85);
  if (k === '-' || k === '_') userZoom(1 / 0.85);
  if (k === 'r') userReset();
});
addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k === 'a' ? 'arrowleft' : k === 'd' ? 'arrowright' : k); });
prevB.onclick = () => { setTour(false); turnTo(state.spread - 1); }; nextB.onclick = () => { setTour(false); turnTo(state.spread + 1); }; closeB.onclick = closeBook;
$('again').onclick = () => {   // a fresh book: empty passport, no treasures, back on the cover (the sound and picture choices stay)
  wiped = true; try { localStorage.removeItem(PROG); } catch { /* nothing kept */ }
  SND.closeBook(); setTimeout(() => location.reload(), 350);
};
const sndB = $('snd'), sndShow = () => { const m = SND.getMode(); sndB.dataset.mode = m; sndB.title = sndB.ariaLabel = m === 'all' ? 'Sound on (click: music off)' : m === 'music-off' ? 'Music off (click: all sound off)' : 'Sound off (click: sound on)'; };
sndB.onclick = () => { SND.cycleMode(); sndShow(); }; sndShow();
const hdB = $('hd'), hdShow = () => { hdB.classList.toggle('on', sharpMode); hdB.title = hdB.ariaLabel = sharpMode ? 'Sharpest picture: on (click for smoothest motion)' : 'Smoothest motion: on (click for sharpest picture)'; };
hdB.onclick = () => { setSharp(!sharpMode); hdShow(); }; hdShow();
$('zin').onclick = () => userZoom(0.8); $('zout').onclick = () => userZoom(1.25); $('zreset').onclick = userReset;   // Start Again!: a fresh book, an empty passport
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _hit = new THREE.Vector3();
const ptrs = new Map(); let drag = null, pinch = 0;
// audio may only start inside a gesture: every tap, click or key offers it
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, () => SND.unlock(), { capture: true, passive: true });
function pointerBusy() { return ptrs.size > 0; }
canvas.addEventListener('pointerdown', (e) => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId);
  if (ptrs.size === 1) drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false };
  else { drag = null; const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
});
canvas.addEventListener('pointerup', (e) => {
  const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
  const d = drag; if (ptrs.size === 0) drag = null;
  if (was && d && !d.moved && ptrs.size === 0) clickAt(e);
});
canvas.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); drag = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); userZoom(Math.exp(THREE.MathUtils.clamp(e.deltaY, -120, 120) * 0.0016)); }, { passive: false });
function clickAt(e) {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (state.phase === 'landing') { openBook(); return; }
  if (state.phase !== 'reading') return;
  if (!ray.ray.intersectPlane(ground, _hit)) return;
  // a delight under the pointer?
  const S = sOf(), meshes = [];
  for (const d of S.delights) d.p.node.traverse((o) => { if (o.isMesh) { o.userData._d = d; meshes.push(o); } });
  const hits = ray.intersectObjects(meshes, false);
  if (hits.length) {
    const d = hits[0].object.userData._d; d.p.wob = 1; d.fn(d.p);
    const [tag, n] = String(d.sound).split(':'); SND.delight(tag, hits[0].point.x, +n || 0);
    return;
  }
  if (state.spread === 0) {   // the route map: a flag (above) or its pin
    PINS.forEach(([x, z], i) => { if (Math.hypot(_hit.x - x, _hit.z - z) < 1.6) { setTour(false); SND.delight('flag', x, i); turnTo(i + 1); } });
    return;
  }
  if (hero && _hit.z > WALK.z0 - 1.5 && _hit.z < WALK.z1 + 1.5) setTour(false), hero.walkTo(THREE.MathUtils.clamp(_hit.x, -33, 33));
}
canvas.addEventListener('pointermove', (e) => {
  const p = ptrs.get(e.pointerId);
  if (p) {
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], dd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 0) userZoom(pinch / dd); pinch = dd; return; }
    if (drag) {
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = true;
      if (drag.moved) { userTurn(-(e.clientX - drag.x) * 0.005, (e.clientY - drag.y) * 0.004); canvas.style.cursor = 'grabbing'; }
      drag.x = e.clientX; drag.y = e.clientY;
      if (drag.moved) return;
    }
  }
  canvas.style.cursor = state.phase === 'landing' || state.phase === 'reading' ? 'pointer' : 'default';
});

// ---- the clock -------------------------------------------------------------------------------------------------------
let peeking = false, saveT = 0;
const STEP = 1 / 60; let acc = 0, last = performance.now(), simT = 0;
function step(dt) {
  simT += dt;
  // the cover
  if (state.phase === 'opening' || state.phase === 'closing') {
    if (state.phase === 'closing' && state.wait > 0) { state.wait -= dt; if (state.wait <= 0) { state.openFrom = 1; state.openTo = 0; state.openT = 0; goView(VIEWS.landing, 2.0); setMood(LANDING, 2); } }
    else {
      state.openT = Math.min(1, state.openT + dt / 1.7); const t = state.openT;
      const e = state.openTo > 0 ? 1 - Math.pow(1 - t, 3) * Math.cos(t * 2.2) : t * t * (3 - 2 * t);   // a slight overshoot as the board lands
      state.open = state.openFrom + (state.openTo - state.openFrom) * Math.min(1.02, e);
      if (t >= 1) {
        state.open = state.openTo;
        if (state.phase === 'opening') { state.phase = 'reading'; riseSpread(sOf()); showCaption(); SND.scene(sceneOf(state.spread)); if (saved && saved.spread === state.spread && state.spread > 0) resume(); else arrive(1); saved = null; }
        else { state.phase = 'landing'; detachSpread(sOf()); }
        updateUI();
      }
    }
  }
  leftStack.rotation.z = -Math.PI * (1 - state.open); placeSpine();
  if (state.phase === 'turning') stepTurn(dt);
  // pieces
  const S = sOf(), T = state.turn, S1 = T ? spreads[T.to] : null;
  for (const SS of S1 && S1 !== S ? [S, S1] : [S]) {
    for (const p of SS.pieces) {
      p.wob = Math.max(0, p.wob - dt * 1.4);
      p.h.sway = (p.sway ? Math.sin(simT * 1.3 + p.x * 0.3) * 0.025 * p.sway : 0) + Math.sin(simT * 18) * 0.12 * p.wob * p.wob;
      p.h.update(dt);
      // a piece lying flat is hidden (so a folded city never shows through a page), and while it folds its layer lies
      // a little higher than the one below, so folded cards never meet
      const up = p.h.p;
      p.h.group.visible = up > 0.012;
      p.h.group.position.y = p.base + Math.max(0, 1 - up) * p.layer * FOLD_GAP;
    }
    for (const p of SS.glows) { p.flareV = Math.max(0, p.flareV - dt * 0.8); p.node.traverse((o) => o.userData.setGlow && o.userData.setGlow(cur.glow + p.flareV)); }
    for (const f of SS.steps) f(simT, dt);
    if (SS.life && SS.life.group.visible) SS.life.update(dt, heroG.position.clone().setX(hero ? hero.x : 0));
  }
  // the hero
  if (hero && heroG.visible && state.phase === 'reading') {
    const steer = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0);
    hero.update(dt, steer);
    hero.sprite.root.position.x = hero.x;
    familyStep(dt);
    shimmer(dt);
    if ((saveT += dt) > 2) { saveT = 0; saveProgress(); }
    footsteps();
    placeProps();
    if (state.arrival && Math.abs(hero.x) < 26) { stamp(state.arrival - 1); state.arrival = 0; }
    if (hero.x > 32.5 && hero.facing > 0 && state.spread < 9) turnTo(state.spread + 1);
    else if (hero.x < -32.5 && hero.facing < 0) turnTo(state.spread - 1);
    hero.x = THREE.MathUtils.clamp(hero.x, -35, 35);
  }
  if (tour.on) tourStep(dt);   // after her own step: she has just stopped or arrived
  applyMood(dt); updateCamera(dt);
  SND.listen(userC.zoom, camera.position.x);
}
// a footstep each time a walker's foot comes down (the run frame changes)
const feet = new Map();
function footsteps() {
  const city = CITIES[state.spread - 1], wet = city && city.id === 'london' && SND.isRaining();
  const surface = wet ? 'water' : 'path';
  [hero, ...family].forEach((w, who) => {
    if (!w || (who && !w.sprite.root.visible)) return;
    const f = Math.floor(w.walked / w.step);
    if (w.moving && feet.has(w) && f !== feet.get(w)) SND.step(surface, f % 2, w.x, who);
    feet.set(w, f);
  });
}
// adaptive resolution: over each second, a slow average frame lowers the resolution a step; a steady 60 fps lets it climb
// back slowly (never right after a drop)
// adaptive quality. Over each second, a slow average frame takes one step down the ladder, a steady fast one a step
// back up. Down: shadow detail first, resolution last; up: resolution first.
// 'Sharpest' (the HD button) never lowers the resolution.
const perf = { n: 0, sum: 0, calm: 0, hold: 0 };
const SHADOW_HI = PHONE ? 2048 : 4096, TAPS = post.o.taps;
const RUNGS = PHONE ? [{ shadow: 2048, taps: 1 }] : [{ shadow: SHADOW_HI, taps: 1 }, { shadow: 2048, taps: 1 }];
function setRung(i) {
  rung = i; const R = RUNGS[i], L = lights.key;
  if (L.shadow.mapSize.x !== R.shadow) { L.shadow.mapSize.set(R.shadow, R.shadow); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
  const taps = Math.round(TAPS * R.taps); if (post.o.taps !== taps) { post.o.taps = taps; post.setSize(innerWidth, innerHeight); }
}
function adapt(ms) {
  // only steady reading and the cover count: a page turn's busy frames are not the device's pace
  if (adaptOff || document.hidden || (state.phase !== 'reading' && state.phase !== 'landing') || ms > 250) { perf.n = perf.sum = 0; return; }
  perf.n++; perf.sum += ms; if (perf.sum < 1000) return;
  const avg = perf.sum / perf.n; perf.n = perf.sum = 0; perf.hold = Math.max(0, perf.hold - 1);
  const lo = sharpMode ? PR_MAX : PR_MIN;
  let pr = pixelRatio;
  if (avg > 26) {
    // far too slow: drop resolution straight to about where it should be (pixel cost goes with its square)
    if (avg > 40 && pr > lo) { pr = Math.max(lo, pr * Math.max(0.55, Math.sqrt(22 / avg))); if (rung < RUNGS.length - 1) setRung(rung + 1); }
    else if (rung < RUNGS.length - 1) setRung(rung + 1);
    else if (pr > lo) pr = Math.max(lo, pr * 0.82);
    perf.hold = 8; perf.calm = 0;
  } else if (avg < 18.5 && !perf.hold) {
    if (++perf.calm >= 3) { perf.calm = 0; if (pr < PR_MAX) pr = Math.min(PR_MAX, pr * 1.12); else if (rung > 0) setRung(rung - 1); }
  } else perf.calm = 0;
  if (pr < lo) pr = lo;
  if (Math.abs(pr - pixelRatio) > 0.01) { pixelRatio = pr; renderer.setPixelRatio(pr); resize(); }
}
// a picture drawn below the screen's own resolution is sharpened a little more, to bring back crisp edges
const SHARPEN = post.o.sharpen;
function sharpenFor() { const k = THREE.MathUtils.clamp(devicePixelRatio / pixelRatio, 1, 2.5); post.o.sharpen = Math.min(0.7, SHARPEN + (k - 1) * 0.3); post.apply(); }
function setSharp(on) {
  sharpMode = on; if (store) try { store.setItem('sj-quality', on ? 'sharp' : 'auto'); } catch { /* private browsing */ }
  if (on && pixelRatio < PR_MAX) { pixelRatio = PR_MAX; renderer.setPixelRatio(pixelRatio); resize(); }
  perf.hold = 3; perf.calm = 0;
}
function cullVisible() {
  const S = sOf(), T = state.turn; if (S.lids) cullLids(S.lids);
  if (T && spreads[T.to] !== S && spreads[T.to].lids) cullLids(spreads[T.to].lids);
}
function frame(now) {
  adapt(now - last);
  const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
  let n = 0; while (!peeking && acc >= STEP && n < 6) { step(STEP); acc -= STEP; n++; } if (n === 6) acc = 0;
  if (!peeking) { cullVisible(); post.render(simT); }
  requestAnimationFrame(frame);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  // the controls keep one proportion to the window, whatever its size, the screen's scaling or the browser zoom
  document.getElementById('ui').style.setProperty('--ui', THREE.MathUtils.clamp(Math.min(w / 1280, h / 760), 0.6, 1.35).toFixed(3)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); post.setSize(w, h); sharpenFor(); }   // (the lens applies the pixel ratio itself)
addEventListener('resize', resize);

// ---- boot ------------------------------------------------------------------------------------------------------------
async function boot() {
  resize();
  await B.init();
  // saved progress: the book opens where she stood (her family's page waits for them; a first visit there walks in fresh)
  const start = prog && prog.spread > 0 && prog.spread <= CITIES.length ? prog.spread : 0;
  fam.joined = !!(prog && prog.joined);
  await Promise.all(['boot', 's0', 's1', 'fam0', 'fam1', 'fam2', ...(start > 1 ? ['s' + start] : [])].map(B.load));
  await makeHero();
  const globe = await loadImage('./assets/globe.webp');
  const coverC = coverPrint(paper.sheet, heroImgs.stand.R, globe);
  coverFace.material = flatMat(coverC, PW + OV, PD + OV * 2, Math.PI);
  deskProps();
  if (start) {
    state.spread = start;
    saved = start === CITIES.length && !fam.joined ? null : { spread: start, arrival: stamped.has(start - 1) ? 0 : start, x: THREE.MathUtils.clamp(+prog.x || 0, -30, 30), facing: prog.facing < 0 ? -1 : 1,
      fam: { phase: fam.joined ? 'follow' : 'off', t: 0, at: null } };
  }
  const p0 = printsFor(start); setPrint(Lh.top, p0.L); setPrint(R.top, p0.R);
  state.phase = 'landing'; state.open = 0; updateUI(); applyMood(1); SND.scene('cover');
  $('loading').classList.add('done');
  const rot = $('rotate'); if (rot) { const gone = () => rot.classList.add('gone'); setTimeout(gone, 9000); addEventListener('pointerdown', () => setTimeout(gone, 2500), { once: true }); }
  requestAnimationFrame((t) => { last = t; frame(t); });
  // while the reader looks at the cover: cut Tainan and show one hidden frame of it with the traveller, so every shader
  // is compiled now (in parallel where the browser can), not halfway through the first page turn; then fetch the
  // other cities' pages one after another, and cut the family
  await new Promise((r) => setTimeout(r, 300));
  prebuild(1); B.upload(renderer, 's0', paper.map.anisotropy);
  scene.add(warm); heroG.visible = true; await renderer.compileAsync(scene, camera).catch(() => {}); heroG.visible = false;
  warmUp(); warmed = true;
  if (wantOpen) openBook();
  let chain = Promise.resolve(); for (let i = 2; i <= 9; i++) chain = chain.then(() => B.load('s' + i));
  // offline: keep the book on the device after this visit (an app on phones and tablets)
  if ('serviceWorker' in navigator && !B.BAKING && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {});
  setTimeout(() => makeFamily().catch((e) => console.error(e)), 400);
}
boot().catch((e) => { console.error(e); $('loading').textContent = 'Something tore: ' + e.message; });

window.__papercraft = {
  state, spreads, renderer, post, bake: B, sound: SND, lights, familyPhase: () => fam.phase, rung: () => rung, setRung, setPR(pr) { adaptOff = true; pixelRatio = pr; renderer.setPixelRatio(pr); resize(); }, quality: () => ({ pixelRatio, PHONE, PR_MIN, PR_MAX, sharpMode, rung, sharpen: post.o.sharpen }), hero: () => hero, family: () => ({ fam, family }), camera, scene, view: { userT, userC, userZoom, userTurn, userReset },
  step(n = 1) { peeking = false; for (let i = 0; i < n; i++) step(STEP); cullVisible(); post.render(simT); },
  open: openBook, close: closeBook, turnTo,
  hold() { post.render(simT); peeking = true; },
  /** look closely at a world point (inspection only): the next step() returns to the story camera */
  peek(x, y, z, dist = 20, pitch = 0.5, yaw = 0) { camera.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(x, y, z); post.focus.set(x, y, z); post.render(simT); peeking = true; },
  restart() { location.reload(); },
  found: () => [...found], collect: (j) => collect(CITIES[j - 1].id, spreads[j]), tour: setTour, tourState: () => ({ ...tour }), postcard: makePostcard, saveProgress, progress: () => JSON.parse(localStorage.getItem(PROG) || 'null'),
};
