// The traveller (and, in Shanghai, her family): 2D paper cutouts printed on thin card, standing on the front
// sidewalk facing the reader. She moves only left / right; running alternates the two run frames by distance walked,
// a stop shows the standing frame facing the way she last went, and turning is a quick card flip.
import { imageCard } from '../lib/paperkit-3d.js';

export function loadImage(src) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing ' + src)); im.src = src; });
}

/** Load a character's frames: { stand: {L, R}, alt: {L, R} | null, run: {L: [a, b], R: [a, b]} }. */
export async function loadCharacter(dir, name, { alt = false } = {}) {
  const f = (n) => loadImage(`${dir}/${name}-${n}.png`);
  const [sL, sR, r1L, r2L, r1R, r2R, aL, aR] = await Promise.all([f('stand-left'), f('stand-right'), f('run-left-1'), f('run-left-2'), f('run-right-1'), f('run-right-2'),
    alt ? f('stand-left-alt') : null, alt ? f('stand-right-alt') : null]);
  return { stand: { L: sL, R: sR }, alt: alt ? { L: aL, R: aR } : null, run: { L: [r1L, r2L], R: [r1R, r2R] } };
}

/** A sprite: one printed card per frame in a group, only one shown. height = the standing frame's height. */
export function makeSprite(THREE, paper, frames, height) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ref = frames.stand.L.naturalHeight;
  const cards = {};
  const add = (key, img) => {
    const h = height * img.naturalHeight / ref;
    const c = imageCard(img, { height: h, paper, back: 'kraft', rim: 0.03, contact: 0.16, thickness: 0.05, maxPx: 640 });
    c.visible = false; body.add(c); cards[key] = c; return c;
  };
  add('standL', frames.stand.L); add('standR', frames.stand.R);
  if (frames.alt) { add('altL', frames.alt.L); add('altR', frames.alt.R); }
  add('runL0', frames.run.L[0]); add('runL1', frames.run.L[1]); add('runR0', frames.run.R[0]); add('runR1', frames.run.R[1]);
  let shown = null;
  const show = (key) => { if (shown === key) return; if (shown) cards[shown].visible = false; cards[key].visible = true; shown = key; };
  show('standR');
  return { root, body, cards, show, get frame() { return shown; } };
}

/**
 * A walker: x along the sidewalk, facing -1 (left) / +1 (right). update(dt, steer) with steer -1 / 0 / +1 (keys) or a
 * target x (click / following). Speed in units per second; the stride flips frames every `step` units walked.
 */
export class Walker {
  constructor(sprite, { x = 0, speed = 6.5, step = 0.62, facing = 1, alt = false } = {}) {
    Object.assign(this, { sprite, x, speed, step, facing, hasAlt: alt });
    this.target = null; this.walked = 0; this.moving = false; this.flip = 0; this.idle = 0; this.v = 0;
    this.onMove = null;
  }
  walkTo(x) { this.target = x; }
  stop() { this.target = null; }
  update(dt, steer = 0) {
    let want = 0;
    if (steer) { want = Math.sign(steer); this.target = null; }
    else if (this.target != null) { const d = this.target - this.x; if (Math.abs(d) > 0.08) want = Math.sign(d); else { this.target = null; this.v = 0; } }   // arrived: stop dead (no coasting past the spot)
    // ease into and out of the run (a paper puppet, not a slide)
    const vt = want * this.speed; this.v += (vt - this.v) * Math.min(1, dt * 9);
    if (!want && Math.abs(this.v) < 0.2) this.v = 0;
    let dx = this.v * dt;
    if (this.target != null && !steer) { const d = this.target - this.x; if (Math.abs(dx) > Math.abs(d)) dx = d; }
    this.x += dx; this.walked += Math.abs(dx);
    this.moving = Math.abs(this.v) > 0.6;
    if (want && want !== this.facing) { this.facing = want; this.flip = 0.18; }
    // the flip: the card turns on its vertical axis, edge-on for a moment, then shows the other side's frame
    if (this.flip > 0) this.flip = Math.max(0, this.flip - dt);
    const k = this.flip / 0.18;               // 1 -> 0
    this.sprite.body.rotation.y = k > 0 ? Math.sin(k * Math.PI) * (Math.PI / 2) * 0.92 : 0;
    const side = this.facing < 0 ? 'L' : 'R';
    if (this.moving) this.sprite.show(`run${side}${Math.floor(this.walked / this.step) % 2}`);
    else {
      this.idle += dt;
      const blink = this.hasAlt && (this.idle % 5.5) > 5.1;   // a brief weight shift every few seconds
      this.sprite.show(blink ? `alt${side}` : `stand${side}`);
    }
    if (this.moving) this.idle = 0;
    if (this.onMove) this.onMove(this);
  }
}

/** Followers walk to a spot behind the leader (her family): spacing grows down the line; each faces its own way. */
export class Follower extends Walker {
  constructor(sprite, leader, k, gap, o) { super(sprite, o); this.leader = leader; this.k = k; this.gap = gap; }
  follow(dt) {
    const L = this.leader, want = L.x - L.facing * this.gap * (this.k + 1);
    if (Math.abs(want - this.x) > 0.35 || this.target != null) this.target = want;
    this.update(dt, 0);
    if (!this.moving && this.target == null && this.facing !== L.facing) { this.facing = L.facing; this.flip = 0.18; }
  }
}
