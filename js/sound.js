// The book's sound: a felt-piano theme that changes with every city, a living ambience for each city (birds, water,
// rain, traffic, bells), and paper sounds for everything the reader does. Nothing is downloaded: every sound is made in
// the browser. Browsers allow no sound before the reader's first tap or key, so it all starts then; it pauses while
// the tab is hidden, and the speaker button cycles all sound -> music off -> silent (remembered in this browser).
import { synthFlap, flapParams, synthStep, hashSeed } from '../lib/paper-sound.js';
import { feltBuffer, scheduleFeltNote, scheduleHarpPluck, scheduleWarmBell, makeHallIR, midiToHz } from '../lib/paper-music.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rr = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---- levels (one place to balance the mix) ---------------------------------------------------------------------------
const LEVEL = { master: 1.6, music: 0.5, amb: 0.6, sfx: 1.0 };

let ctx = null, master, musicBus, ambBus, sfxBus, noise = {};
const store = (() => { try { return window.localStorage; } catch { return null; } })();
let mode = (store && store.getItem('sj-sound')) || 'all';     // 'all' | 'music-off' | 'off'
if (!['all', 'music-off', 'off'].includes(mode)) mode = 'all';
const listener = { zoom: 1, camX: 0 };
let raining = true, joinedFamily = false;

// ---- start-up ------------------------------------------------------------------------------------------------------------
/** Call from every tap / click / key: the first one creates the audio, later ones wake it if the system paused it. */
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { ctx = new AC(); }
    build();
    const b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);   // iOS: a sound inside the tap opens the audio
    applyMode(true);
    setInterval(tick, 250);
    warmAll();
  }
  if (mode !== 'off' && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {});
}
function build() {
  master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();   // a gentle safety net: nothing a reader does can make it clip
  comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
  master.connect(comp); comp.connect(ctx.destination);
  const hall = ctx.createConvolver(); hall.normalize = false; hall.buffer = makeHallIR(ctx, { duration: 2.2, seed: 17 });
  const wet = ctx.createGain(); wet.gain.value = 1; hall.connect(wet); wet.connect(master);
  const send = (bus, dry, w) => { const d = ctx.createGain(); d.gain.value = dry; bus.connect(d); d.connect(master); const s = ctx.createGain(); s.gain.value = w; bus.connect(s); s.connect(hall); };
  musicBus = ctx.createGain(); send(musicBus, 0.85, 0.32);
  ambBus = ctx.createGain(); ambBus.gain.value = LEVEL.amb; send(ambBus, 1, 0.08);
  sfxBus = ctx.createGain(); sfxBus.gain.value = LEVEL.sfx; send(sfxBus, 1, 0.12);
  // noise for wind, water, rain and traffic: white, pink and brown, 4 s each, looped
  const n = ctx.sampleRate * 4;
  const mk = (fill) => { const b = ctx.createBuffer(1, n, ctx.sampleRate); fill(b.getChannelData(0)); return b; };
  noise.white = mk((d) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
  noise.pink = mk((d) => { let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029591; b1 = 0.985 * b1 + w * 0.032534; b2 = 0.95 * b2 + w * 0.048056; d[i] = (b0 + b1 + b2 + w * 0.05) * 2.2; } });
  noise.brown = mk((d) => { let l = 0; for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (mode !== 'off') ctx.resume().catch(() => {});
  });
}

// ---- the speaker button ----------------------------------------------------------------------------------------------
export const getMode = () => mode;
export function cycleMode() {
  mode = mode === 'all' ? 'music-off' : mode === 'music-off' ? 'off' : 'all';
  if (store) try { store.setItem('sj-sound', mode); } catch { /* private browsing */ }
  unlock(); applyMode();
  return mode;
}
function applyMode(first = false) {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(mode === 'off' ? 0 : LEVEL.master, t, first ? 0.4 : 0.08);
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setTargetAtTime(mode === 'all' ? LEVEL.music : 0, t, 0.3);
  if (mode === 'off') setTimeout(() => { if (mode === 'off' && ctx) ctx.suspend().catch(() => {}); }, 400);
  else if (!document.hidden) ctx.resume().catch(() => {});
}
const live = () => ctx && ctx.state === 'running' && mode !== 'off';

// ---- music -------------------------------------------------------------------------------------------------------------
// One theme, in scale steps (null = a rest), played A A B A. Each city keeps the tune and changes its key, scale,
// metre, tempo and lead instrument, so every page sounds like its own place and all of them like one book.
const A = { mel: [[2, 4, 7, 6], [4, null, 2, null], [3, 5, 7, 5], [4, null, null, null], [2, 4, 7, 9], [8, 7, 5, 4], [3, 2, 1, 2], [0, null, null, null]], ch: [0, 2, 3, 4, 0, 5, 1, 0] };
const Bp = { mel: [[7, null, 6, 5], [4, null, 2, null], [5, null, 4, 3], [2, null, null, null], [3, 4, 5, 7], [6, 5, 4, 2], [1, 2, 3, 1], [0, null, null, null]], ch: [5, 2, 3, 0, 3, 2, 4, 0] };
const FORM = [A, A, Bp, A];
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], PENTA = [0, 2, 4, 7, 9], YO = [0, 2, 5, 7, 9], MPENTA = [0, 3, 5, 7, 10];
const MUSIC = {
  cover:     { root: 72, scale: MAJ, meter: 4, bpm: 64, lead: 'harp', sparse: true },
  map:       { root: 72, scale: MAJ, meter: 4, bpm: 70, lead: 'piano', sparse: true },
  tainan:    { root: 74, scale: PENTA, meter: 4, bpm: 66, lead: 'piano', bells: true },
  tokyo:     { root: 76, scale: YO, meter: 4, bpm: 74, lead: 'harp' },
  budapest:  { root: 72, scale: MAJ, meter: 3, bpm: 104, lead: 'piano' },
  vienna:    { root: 77, scale: MAJ, meter: 3, bpm: 112, lead: 'piano', bells: true },
  dubrovnik: { root: 79, scale: MIXO, meter: 4, bpm: 76, lead: 'harp', roll: true },
  milan:     { root: 69, scale: MAJ, meter: 4, bpm: 84, lead: 'piano' },
  paris:     { root: 75, scale: MAJ, meter: 4, bpm: 88, lead: 'bell' },
  london:    { root: 69, scale: MIN, meter: 4, bpm: 60, lead: 'piano' },
  shanghai:  { root: 69, scale: MPENTA, meter: 4, bpm: 62, lead: 'harp', bells: true },
};
const SEED = 17, felt = new Map();
const deg = (c, d) => { const L = c.scale.length, o = Math.floor(d / L), i = ((d % L) + L) % L; return c.root + 12 * o + c.scale[i]; };
function pitchesOf(c) {
  const s = new Set();
  for (const sec of FORM) { sec.mel.forEach((bar) => bar.forEach((d) => { if (d != null && c.lead === 'piano') s.add(deg(c, d)); })); sec.ch.forEach((d) => { [0, 2, 4].forEach((k) => s.add(deg(c, d + k) - 12)); s.add(deg(c, d) - 24); s.add(deg(c, d) - 17); }); }
  return [...s];
}
// the felt piano is synthesised note by note (~50 ms each): a worker does it in the background, one note at a time,
// the current place's notes first (without workers: a note at a time on the page while it is quiet)
const warmQ = [], warmed = new Set();
let warming = false, worker = null, workerOK = true;
function warm(pitches) { for (const m of pitches) if (!warmed.has(m) && !warmQ.includes(m)) warmQ.push(m); if (!warming) pump(); }
function pump() {
  while (warmQ.length && warmed.has(warmQ[0])) warmQ.shift();
  if (!warmQ.length) { warming = false; return; }
  warming = true;
  const m = warmQ[0];
  if (workerOK && !worker) {
    try {
      worker = new Worker(new URL('./felt-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => { const { midi, pcm } = e.data, ab = ctx.createBuffer(1, pcm.length, ctx.sampleRate); ab.getChannelData(0).set(pcm); felt.set(`${midi}|nat|1|${SEED}`, ab); warmed.add(midi); pump(); };
      worker.onerror = () => { workerOK = false; worker = null; pump(); };
    } catch { workerOK = false; worker = null; }
  }
  if (worker) { worker.postMessage({ midi: m, seed: SEED, sr: ctx.sampleRate }); return; }
  feltBuffer(ctx, felt, m, { seed: SEED }); warmed.add(m); warmQ.shift();
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 120);
  idle(pump);
}
function warmAll() { if (want.music) warm(pitchesOf(MUSIC[want.music])); for (const k of Object.keys(MUSIC)) warm(pitchesOf(MUSIC[k])); }
function warmFirst(pitches) { const need = pitches.filter((m) => !warmed.has(m)); for (const m of need) { const i = warmQ.indexOf(m); if (i > 0) warmQ.splice(i, 1); } warmQ.splice(warmQ.length ? 1 : 0, 0, ...need.filter((m) => warmQ[0] !== m)); if (!warming) pump(); }

let voice = null;
function startVoice(name) {
  const c = MUSIC[name]; if (!c) return;
  const g = ctx.createGain(); g.gain.value = 0; g.connect(musicBus);
  g.gain.setTargetAtTime(1, ctx.currentTime + 0.1, 0.6);
  voice = { name, c, g, bar: 0, next: ctx.currentTime + 0.25, started: false };
}
function stopVoice(fade = 0.8) {
  if (!voice) return;
  const v = voice; voice = null;
  v.g.gain.cancelScheduledValues(ctx.currentTime); v.g.gain.setTargetAtTime(0, ctx.currentTime, fade);
  setTimeout(() => v.g.disconnect(), fade * 6000 + 2500);
}
// a piano note not prepared yet is played on the harp instead, so the music starts at once
function piano(dest, m, vel, t, pan, duration = null) {
  if (warmed.has(m)) scheduleFeltNote(ctx, dest, felt, m, vel, t, { seed: SEED, pan, duration });
  else scheduleHarpPluck(ctx, dest, m, t, { vel: vel * 0.55, pan, dur: duration ? Math.max(0.6, duration) : 1.6 });
}
function note(c, dest, kind, m, vel, t, pan) {
  if (kind === 'piano') piano(dest, m, vel, t, pan);
  else if (kind === 'harp') scheduleHarpPluck(ctx, dest, m, t, { vel: vel * 0.62, pan, dur: 1.9 });
  else scheduleWarmBell(ctx, dest, m, t, { vel: vel * 0.45, pan, dur: 2.2 });
}
function scheduleBar(v, t) {
  const c = v.c, beat = 60 / c.bpm, sec = FORM[Math.floor(v.bar / 8) % FORM.length], b = v.bar % 8;
  const mel = sec.mel[b], ch = sec.ch[b], full = joinedFamily && !c.sparse;
  const chord = [0, 2, 4].map((k) => deg(c, ch + k) - 12), bass = deg(c, ch) - 24;
  if (c.meter === 3) {   // a waltz: bass on one, the chord on two and three
    note(c, v.g, 'piano', bass, 0.2, t, -0.2);
    for (const k of [1, 2]) chord.forEach((m, i) => piano(v.g, m, 0.07, t + k * beat + i * 0.012, -0.2 + i * 0.15, beat * 0.9));
    mel.slice(0, 3).forEach((d, k) => { if (d != null) note(c, v.g, c.lead, deg(c, d), 0.22, t + k * beat, 0.15); });
  } else {
    const roll = c.roll ? 0.11 : 0.03;
    chord.forEach((m, i) => (c.roll ? scheduleHarpPluck(ctx, v.g, m + 12, t + i * roll, { vel: 0.07, pan: -0.3 + i * 0.2, dur: 2.2 }) : piano(v.g, m, c.sparse ? 0.09 : 0.12, t + i * roll, -0.25 + i * 0.14)));
    note(c, v.g, 'piano', bass, c.sparse ? 0.13 : 0.18, t, -0.2);
    if (full) note(c, v.g, 'piano', bass + 7, 0.11, t + 2 * beat, -0.2);   // with the family: a fuller bass
    mel.forEach((d, k) => { if (d == null || (c.sparse && k % 2)) return; note(c, v.g, c.lead, deg(c, d), c.sparse ? 0.17 : 0.23, t + k * beat, 0.15); });
  }
  if ((c.bells || full) && b % 2 === 0 && mel[0] != null) scheduleWarmBell(ctx, v.g, deg(c, mel[0]) + 12, t, { vel: full ? 0.05 : 0.04, pan: 0.35, dur: 2.6 });
  v.bar++;
  return c.meter * beat;
}
function musicTick(now) {
  if (!voice) { if (want.music && MUSIC[want.music]) startVoice(want.music); return; }
  if (voice.next < now) voice.next = now + 0.05;   // the tab was asleep: pick up now
  while (voice.next < now + 1.6) voice.next += scheduleBar(voice, voice.next);
}

// ---- ambience ------------------------------------------------------------------------------------------------------------
// beds: looped filtered noise (wind, river, sea, rain, a far city hum); events: one-off sounds at random intervals, so
// nothing ever sounds like a loop
const AMB = {
  tainan:    { beds: { breeze: 0.5, hum: 0.25 }, ev: [['sparrow', 3, 7], ['warbler', 8, 16], ['scooter', 9, 18], ['temple', 28, 45]] },
  tokyo:     { beds: { breeze: 0.5, hum: 0.3 }, ev: [['sparrow', 4, 9], ['crossing', 22, 34], ['train', 26, 40], ['bike', 16, 28]] },
  budapest:  { beds: { river: 0.9, breeze: 0.2 }, ev: [['sparrow', 6, 12], ['coo', 10, 18], ['tram', 14, 24], ['church', 30, 50]] },
  vienna:    { beds: { breeze: 0.5, hum: 0.3 }, ev: [['sparrow', 5, 10], ['hooves', 14, 24], ['church', 24, 40], ['clink', 7, 13]] },
  dubrovnik: { beds: { sea: 1.0 }, ev: [['gull', 5, 11], ['creak', 9, 18], ['church', 32, 50], ['sparrow', 10, 18]] },
  milan:     { beds: { breeze: 0.4, hum: 0.4 }, ev: [['coo', 8, 14], ['clink', 5, 10], ['tram', 16, 26], ['car', 10, 18]] },
  paris:     { beds: { river: 0.7, breeze: 0.2 }, ev: [['sparrow', 6, 12], ['clink', 5, 10], ['car', 14, 22], ['coo', 12, 20]] },
  london:    { beds: { rain: 1.0, breeze: 0, hum: 0.35 }, ev: [['bus', 18, 28], ['wetcar', 8, 14], ['drip', 0.3, 0.9, 'rain'], ['coo', 15, 25, 'dry'], ['sparrow', 6, 12, 'dry']] },
  shanghai:  { beds: { river: 0.6, hum: 0.5 }, ev: [['ferry', 20, 34], ['car', 12, 20], ['scooter', 15, 25], ['lap', 4, 8]] },
};
let amb = null;
function startAmb(name) {
  const cfg = AMB[name]; if (!cfg) return;
  const g = ctx.createGain(); g.gain.value = 0; g.connect(ambBus);
  g.gain.setTargetAtTime(1, ctx.currentTime + 0.2, 0.9);
  const beds = {};
  for (const [k, lvl] of Object.entries(cfg.beds)) beds[k] = bed(k, lvl, g);
  const now = ctx.currentTime;
  amb = { name, cfg, g, beds, next: cfg.ev.map(([, a]) => now + rr(0.5, a)) };
  if (name === 'london') setRainBeds(0.01);
}
function stopAmb(fade = 0.7) {
  if (!amb) return;
  const a = amb; amb = null;
  a.g.gain.cancelScheduledValues(ctx.currentTime); a.g.gain.setTargetAtTime(0, ctx.currentTime, fade);
  setTimeout(() => { for (const b of Object.values(a.beds)) b.stop(); a.g.disconnect(); }, fade * 6000 + 500);
}
function bed(kind, lvl, dest) {
  const src = ctx.createBufferSource(); src.loop = true;
  const g = ctx.createGain(); const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
  let base = 0, lfoHz = 0, depth = 0;
  if (kind === 'breeze') { src.buffer = noise.pink; f1.type = 'lowpass'; f1.frequency.value = 650; f2.type = 'highpass'; f2.frequency.value = 120; base = 0.05; lfoHz = 0.07; depth = 0.035; }
  else if (kind === 'river') { src.buffer = noise.brown; f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 0.6; f2.type = 'highshelf'; f2.frequency.value = 2000; f2.gain.value = 4; base = 0.09; lfoHz = 0.13; depth = 0.025; }
  else if (kind === 'sea') { src.buffer = noise.brown; f1.type = 'lowpass'; f1.frequency.value = 1100; f2.type = 'highpass'; f2.frequency.value = 60; base = 0.1; lfoHz = 0.1; depth = 0.085; }
  else if (kind === 'rain') { src.buffer = noise.white; f1.type = 'highpass'; f1.frequency.value = 1100; f2.type = 'lowpass'; f2.frequency.value = 6500; base = 0.035; lfoHz = 0.05; depth = 0.006; }
  else { src.buffer = noise.brown; f1.type = 'lowpass'; f1.frequency.value = 190; f2.type = 'highpass'; f2.frequency.value = 40; base = 0.08; lfoHz = 0.03; depth = 0.02; }   // hum
  const lvlG = ctx.createGain(); lvlG.gain.value = lvl;
  g.gain.value = base;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = lfoHz * rr(0.85, 1.15); lg.gain.value = depth; lfo.connect(lg); lg.connect(g.gain);
  src.connect(f1); f1.connect(f2); f2.connect(g); g.connect(lvlG); lvlG.connect(dest);
  src.start(ctx.currentTime, Math.random() * 3); lfo.start();
  return { lvl: lvlG, base: lvl, stop() { try { src.stop(); lfo.stop(); } catch { /* stopped */ } } };
}
function setRainBeds(tc = 1.2) {
  if (!amb || amb.name !== 'london') return;
  const t = ctx.currentTime, B = amb.beds;
  B.rain.lvl.gain.setTargetAtTime(raining ? 1 : 0, t, tc);
  B.breeze.lvl.gain.setTargetAtTime(raining ? 0 : 0.5, t, tc);
}
function ambTick(now) {
  if (!amb) { if (want.amb && AMB[want.amb]) startAmb(want.amb); return; }
  const close = clamp(1 / listener.zoom, 0.7, 2.2);
  amb.g.gain.setTargetAtTime(0.8 + 0.2 * close, now, 0.5);
  amb.cfg.ev.forEach(([kind, a, b, cond], i) => {
    if (amb.next[i] > now + 0.3) return;
    const t = Math.max(now + 0.02, amb.next[i]);
    amb.next[i] = t + rr(a, b);
    if ((cond === 'rain' && !raining) || (cond === 'dry' && raining)) return;
    EVENT[kind](t, rr(-0.8, 0.8), amb.g);
  });
}

// ---- building blocks -----------------------------------------------------------------------------------------------------
function env(g, t, peak, a, d, hold = 0) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); }
function panTo(dest, pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(dest); return p; }
function tone(t, { type = 'sine', f = 440, f2 = null, dur = 0.2, peak = 0.05, a = 0.005, pan = 0, dest = sfxBus, lp = null }) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, peak, a, dur);
  let n = o; if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); n = fl; }
  n.connect(g); g.connect(panTo(dest, pan)); o.start(t); o.stop(t + a + dur + 0.05);
  return o;
}
function hiss(t, { buf = 'white', type = 'bandpass', f = 1000, f2 = null, q = 1, dur = 0.3, peak = 0.05, a = 0.01, hold = 0, pan = 0, pan2 = null, dest = sfxBus }) {
  const s = ctx.createBufferSource(); s.buffer = noise[buf];
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + hold + dur);
  const g = ctx.createGain(); env(g, t, peak, a, dur, hold);
  const p = ctx.createStereoPanner(); p.pan.setValueAtTime(clamp(pan, -1, 1), t); if (pan2 != null) p.pan.linearRampToValueAtTime(clamp(pan2, -1, 1), t + a + hold + dur);
  s.loop = true; s.connect(fl); fl.connect(g); g.connect(p); p.connect(dest);
  s.start(t, Math.random() * 3); s.stop(t + a + hold + dur + 0.05);
}
function buf(pcm, level, pan, t, dest = sfxBus) {
  const b = ctx.createBuffer(1, pcm.length, ctx.sampleRate); b.getChannelData(0).set(pcm);
  const s = ctx.createBufferSource(); s.buffer = b; const g = ctx.createGain(); g.gain.value = level;
  s.connect(g); g.connect(panTo(dest, pan)); s.start(t);
}
let flapN = 0;
function flap(t, size, up, pan, k = 1) {
  const seed = hashSeed('sfx', flapN++), P = flapParams({ size, up, seed });
  buf(synthFlap({ size, up, pitch: P.pitch, dur: P.dur, seed: P.synthSeed, sr: ctx.sampleRate }), P.level * k, pan * 0.6, t);
}
function riffle(t, n = 8, up = true, k = 0.7) { for (let i = 0; i < n; i++) flap(t + i * rr(0.035, 0.05), rr(0.12, 0.3), up, rr(-0.4, 0.4), k * (1 - i / (n * 1.6))); }
function thud(t, k = 1) {
  tone(t, { f: 95, f2: 48, dur: 0.28, peak: 0.22 * k, a: 0.004 });
  hiss(t, { buf: 'brown', type: 'lowpass', f: 700, dur: 0.09, peak: 0.25 * k, a: 0.002 });
}
const cityScale = () => MUSIC[want.music] || MUSIC.map;
function harp(t, d, pan = 0, vel = 0.12) { const c = cityScale(); scheduleHarpPluck(ctx, sfxBus, deg(c, d), t, { vel, pan, dur: 1.4 }); }
function bell(t, m, vel, dur, pan = 0, dest = sfxBus) { scheduleWarmBell(ctx, dest, m, t, { vel, pan, dur }); }

// ---- ambience events -----------------------------------------------------------------------------------------------------
const EVENT = {
  sparrow(t, pan, d) { const n = 2 + Math.floor(Math.random() * 4), f = rr(3400, 4800); for (let i = 0; i < n; i++) tone(t + i * rr(0.09, 0.15), { f: f * rr(0.95, 1.08), f2: f * rr(0.62, 0.75), dur: rr(0.05, 0.08), peak: 0.022, a: 0.004, pan, dest: d }); },
  warbler(t, pan, d) { const n = 8 + Math.floor(Math.random() * 7), lo = rr(2800, 3300); for (let i = 0; i < n; i++) tone(t + i * 0.055, { f: i % 2 ? lo * 1.22 : lo, dur: 0.04, peak: 0.014 * (1 - i / (n * 1.5)), a: 0.003, pan, dest: d }); },
  coo(t, pan, d) { [[0, 0.22, 0.6], [0.3, 0.38, 1], [0.78, 0.25, 0.55]].forEach(([o, dur, k]) => tone(t + o, { type: 'triangle', f: 440, f2: 380, dur, peak: 0.05 * k, a: 0.05, pan, dest: d, lp: 900 })); },
  gull(t, pan, d) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(t + i * rr(0.32, 0.42), { type: 'sawtooth', f: rr(1250, 1450), f2: rr(700, 820), dur: 0.3, peak: 0.012, a: 0.03, pan, dest: d, lp: 2200 }); },
  car(t, pan, d, wet = false) {
    const dir = Math.random() < 0.5 ? 1 : -1, dur = rr(2.4, 3.4);
    hiss(t, { buf: wet ? 'white' : 'brown', type: wet ? 'highpass' : 'bandpass', f: wet ? 900 : 260, f2: wet ? 1400 : 420, q: 0.7, a: dur * 0.5, dur: dur * 0.5, peak: wet ? 0.03 : 0.12, pan: -0.9 * dir, pan2: 0.9 * dir, dest: d });
    const f = rr(58, 72), o = tone(t, { type: 'sawtooth', f, dur: dur * 0.5, a: dur * 0.5, peak: 0.018, pan: 0, dest: d, lp: 220 }); o.frequency.linearRampToValueAtTime(f * 0.9, t + dur);
  },
  wetcar(t, pan, d) { EVENT.car(t, pan, d, true); },
  bus(t, pan, d) { const dir = Math.random() < 0.5 ? 1 : -1, dur = rr(4.5, 5.5);
    hiss(t, { buf: 'brown', type: 'lowpass', f: 380, a: dur * 0.5, dur: dur * 0.5, peak: 0.16, pan: -0.9 * dir, pan2: 0.9 * dir, dest: d });
    tone(t, { type: 'sawtooth', f: 46, dur: dur * 0.5, a: dur * 0.5, peak: 0.03, dest: d, lp: 160 }); },
  scooter(t, pan, d) { const dir = Math.random() < 0.5 ? 1 : -1, dur = rr(2.2, 3);
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(), v = ctx.createOscillator(), vg = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(rr(120, 150), t); o.frequency.linearRampToValueAtTime(rr(100, 115), t + dur);
    v.frequency.value = 23; vg.gain.value = 6; v.connect(vg); vg.connect(o.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 700; env(g, t, 0.012, dur * 0.5, dur * 0.5);
    p.pan.setValueAtTime(-0.9 * dir, t); p.pan.linearRampToValueAtTime(0.9 * dir, t + dur);
    o.connect(lp); lp.connect(g); g.connect(p); p.connect(d); o.start(t); v.start(t); o.stop(t + dur + 0.1); v.stop(t + dur + 0.1); },
  temple(t, pan, d) { bell(t, 50, 0.07, 7, pan * 0.5, d); bell(t + 0.01, 62, 0.025, 5, pan * 0.5, d); },
  church(t, pan, d) { const m = pick([55, 57, 60]); for (let i = 0; i < 3; i++) bell(t + i * 1.9, m, 0.045, 4.5, pan * 0.5, d); },
  tram(t, pan, d) { bell(t, 88, 0.035, 0.9, pan, d); bell(t + 0.2, 88, 0.035, 0.9, pan, d); },
  bike(t, pan, d) { for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) bell(t + i * 0.5 + k * 0.06, 93, 0.02, 0.5, pan, d); },
  crossing(t, pan, d) { for (let i = 0; i < 6; i++) tone(t + i * 0.42, { f: i % 2 ? 2200 : 2550, f2: i % 2 ? 1700 : 1950, dur: 0.13, peak: 0.012, a: 0.01, pan, dest: d }); },
  train(t, pan, d) { const dir = Math.random() < 0.5 ? 1 : -1, dur = 7;
    hiss(t, { buf: 'brown', type: 'lowpass', f: 320, a: dur * 0.45, dur: dur * 0.55, peak: 0.12, pan: -0.8 * dir, pan2: 0.8 * dir, dest: d });
    for (let i = 0; i < 10; i++) { const k = Math.sin((i / 9) * Math.PI); hiss(t + 1 + i * 0.5, { buf: 'white', type: 'bandpass', f: 1800, q: 3, dur: 0.05, peak: 0.02 * k, a: 0.002, pan: (-0.8 + i * 0.18) * dir, dest: d }); hiss(t + 1.12 + i * 0.5, { buf: 'white', type: 'bandpass', f: 1600, q: 3, dur: 0.05, peak: 0.018 * k, a: 0.002, pan: (-0.8 + i * 0.18) * dir, dest: d }); } },
  hooves(t, pan, d) { const dir = Math.random() < 0.5 ? 1 : -1, n = 14;
    for (let i = 0; i < n; i++) { const k = Math.sin(((i + 0.5) / n) * Math.PI), pp = (-0.85 + (1.7 * i) / n) * dir;
      for (const o of [0, 0.17]) { tone(t + i * 0.52 + o, { f: rr(780, 950), f2: 500, dur: 0.05, peak: 0.035 * k, a: 0.002, pan: pp, dest: d }); hiss(t + i * 0.52 + o, { f: 2500, q: 1.5, dur: 0.03, peak: 0.02 * k, a: 0.001, pan: pp, dest: d }); } } },
  clink(t, pan, d) { const n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const f = rr(2600, 4000); tone(t + i * rr(0.1, 0.25), { f, dur: 0.3, peak: 0.009, a: 0.001, pan, dest: d }); tone(t + i * 0.15, { f: f * 2.71, dur: 0.15, peak: 0.004, a: 0.001, pan, dest: d }); } },
  ferry(t, pan, d) { for (const f of [98, 123.5]) { const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 420; env(g, t, 0.016, 0.35, 1.2, 1.8); o.connect(lp); lp.connect(g); g.connect(panTo(d, pan * 0.6)); o.start(t); o.stop(t + 3.5); } },
  creak(t, pan, d) { const o = ctx.createOscillator(), am = ctx.createOscillator(), ag = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(rr(160, 200), t); o.frequency.linearRampToValueAtTime(rr(120, 150), t + 0.7);
    am.type = 'square'; am.frequency.value = rr(28, 40); ag.gain.value = 0.5; am.connect(ag);
    const mix = ctx.createGain(); mix.gain.value = 0.5; ag.connect(mix.gain);
    lp.type = 'lowpass'; lp.frequency.value = 900; env(g, t, 0.02, 0.15, 0.6);
    o.connect(mix); mix.connect(lp); lp.connect(g); g.connect(panTo(d, pan)); o.start(t); am.start(t); o.stop(t + 0.9); am.stop(t + 0.9); },
  drip(t, pan, d) { tone(t, { f: rr(1600, 3200), f2: rr(900, 1400), dur: 0.03, peak: 0.008, a: 0.001, pan, dest: d }); },
  lap(t, pan, d) { hiss(t, { buf: 'brown', type: 'bandpass', f: 380, f2: 260, q: 1.2, a: 0.08, dur: 0.5, peak: 0.12, pan, dest: d }); hiss(t + 0.05, { buf: 'white', type: 'bandpass', f: 1500, q: 1, a: 0.02, dur: 0.25, peak: 0.01, pan, dest: d }); },
};

// ---- what the reader does ------------------------------------------------------------------------------------------------
const DELIGHT = {
  pop(t, pan) { flap(t, 0.45, true, pan); harp(t + 0.04, pick([4, 5, 7, 9]), pan); },
  flag(t, pan, i = 0) { flap(t, 0.3, true, pan); harp(t + 0.04, i % 7 + 2, pan, 0.14); },
  bell(t, pan) { const c = cityScale(); bell(t, deg(c, 0) - 12, 0.09, 4, pan); bell(t + 0.45, deg(c, 4) - 12, 0.06, 3.5, pan); },
  bigben(t, pan) { [76, 72, 74, 67].forEach((m, i) => bell(t + i * 0.55, m, 0.07, 2.2, pan)); bell(t + 2.6, 52, 0.11, 5, pan); },
  tram(t, pan) { bell(t, 88, 0.07, 1, pan); bell(t + 0.18, 88, 0.07, 1, pan); },
  bus(t, pan) { tone(t, { type: 'square', f: 330, dur: 0.18, peak: 0.02, a: 0.01, pan, lp: 1200 }); tone(t + 0.22, { type: 'square', f: 392, dur: 0.22, peak: 0.02, a: 0.01, pan, lp: 1200 }); },
  boat(t, pan) { for (const f of [147, 185]) tone(t, { type: 'sawtooth', f, dur: 0.9, peak: 0.016, a: 0.12, pan, lp: 600 }); },
  train(t, pan) { tone(t, { type: 'triangle', f: 880, dur: 0.25, peak: 0.03, a: 0.01, pan }); tone(t + 0.3, { type: 'triangle', f: 740, dur: 0.35, peak: 0.03, a: 0.01, pan }); },
  crossing(t, pan) { for (let i = 0; i < 4; i++) tone(t + i * 0.32, { f: i % 2 ? 2200 : 2550, f2: i % 2 ? 1700 : 1950, dur: 0.13, peak: 0.03, a: 0.01, pan }); },
  birds(t, pan) { for (let i = 0; i < 14; i++) hiss(t + i * rr(0.02, 0.035), { f: rr(800, 1600), q: 0.8, dur: 0.03, peak: 0.06 * (1 - i / 16), a: 0.003, pan: pan + rr(-0.2, 0.2) }); EVENT.sparrow(t + 0.25, pan, sfxBus); },
  leaves(t, pan) { hiss(t, { buf: 'pink', type: 'highpass', f: 2500, a: 0.25, dur: 0.7, peak: 0.08, pan }); [7, 9, 11].forEach((d, i) => harp(t + 0.1 + i * 0.12, d, pan, 0.08)); },
  sparkle(t, pan) { const c = cityScale(); [0, 2, 4, 7, 9, 11].forEach((d, i) => bell(t + i * 0.09, deg(c, d) + 12, 0.035, 1.6, clamp(pan + (i - 2.5) * 0.1, -1, 1))); },
  creak(t, pan) { EVENT.creak(t, pan, sfxBus); EVENT.creak(t + 0.5, pan, sfxBus); thud(t + 1.1, 0.3); },
  horse(t, pan) { for (let i = 0; i < 6; i++) for (const o of [0, 0.15]) tone(t + i * 0.36 + o, { f: rr(800, 950), f2: 500, dur: 0.05, peak: 0.07, a: 0.002, pan }); },
  yum(t, pan) { tone(t, { f: 320, f2: 900, dur: 0.08, peak: 0.06, a: 0.004, pan }); tone(t + 0.12, { f: 380, f2: 1100, dur: 0.08, peak: 0.05, a: 0.004, pan }); harp(t + 0.18, 7, pan, 0.1); },
  water(t, pan) { hiss(t, { f: 1300, f2: 600, q: 0.8, a: 0.01, dur: 0.5, peak: 0.1, pan }); for (let i = 0; i < 4; i++) tone(t + 0.1 + i * rr(0.06, 0.12), { f: rr(500, 800), f2: rr(1000, 1600), dur: 0.05, peak: 0.03, a: 0.003, pan }); },
  lantern(t, pan) { const c = cityScale(); bell(t, deg(c, 4) + 12, 0.05, 2, pan); tone(t, { f: 220, dur: 1.2, peak: 0.012, a: 0.2, pan }); },
  phone(t, pan) { for (const o of [0, 0.6]) { const g = ctx.createGain(), am = ctx.createOscillator(), ag = ctx.createGain(); am.frequency.value = 20; ag.gain.value = 0.02; am.connect(ag); ag.connect(g.gain); g.gain.value = 0.02;
    for (const f of [400, 450]) { const o2 = ctx.createOscillator(); o2.frequency.value = f; o2.connect(g); o2.start(t + o); o2.stop(t + o + 0.4); } g.connect(panTo(sfxBus, pan)); am.start(t + o); am.stop(t + o + 0.4); } },
  rain(t, pan) { flap(t, 0.35, true, pan); },
};
let lastDelight = { tag: '', at: 0 };
/** Something on the page was clicked. x: its place across the spread (for left / right). */
export function delight(tag = 'pop', x = 0, extra) {
  if (!live()) return;
  const t = ctx.currentTime + 0.01;
  if (tag === lastDelight.tag && t - lastDelight.at < 0.3) return;
  lastDelight = { tag, at: t };
  (DELIGHT[tag] || DELIGHT.pop)(t, panOf(x), extra);
}
const panOf = (x) => clamp((x - listener.camX) / 34, -1, 1) * 0.8;

export function openBook() { if (!live()) return; const t = ctx.currentTime + 0.02; hiss(t, { buf: 'pink', f: 500, f2: 1400, q: 0.6, a: 0.6, dur: 0.9, peak: 0.06 }); riffle(t + 0.9, 7, true, 0.55); thud(t + 1.45, 0.45); }
export function closeBook() { if (!live()) return; const t = ctx.currentTime + 0.02; riffle(t, 6, false, 0.5); hiss(t + 0.9, { buf: 'pink', f: 1400, f2: 500, q: 0.6, a: 0.5, dur: 0.9, peak: 0.06 }); thud(t + 2.5, 0.8); }
/** a page leaves: the city folds down */
export function fold(n = 3) { if (!live()) return; const t = ctx.currentTime + 0.02; for (let i = 0; i < n; i++) flap(t + 0.12 + i * 0.22, rr(0.3, 0.6), false, rr(-0.5, 0.5), 0.8); }
/** the leaf turns over: dir +1 forward */
export function flip(dir = 1) { if (!live()) return; const t = ctx.currentTime + 0.02; hiss(t, { buf: 'pink', f: 450, f2: 1500, q: 0.7, a: 0.55, dur: 0.75, peak: 0.075, pan: 0.5 * dir, pan2: -0.5 * dir }); flap(t + 1.15, 0.95, false, -0.3 * dir, 0.9); }
/** a city rises: one flap per layer, the tallest first (the pieces' own timing) */
export function rise(pieces) {
  if (!live() || !pieces.length) return;
  const t = ctx.currentTime + 0.02, layers = [...new Set(pieces.map((p) => p.layer))].sort((a, b) => b - a).slice(0, 5);
  layers.forEach((L, i) => { const ps2 = pieces.filter((p) => p.layer === L), p = pick(ps2); flap(t + (7 - L) * 0.13 + 0.12, clamp(0.25 + L * 0.12, 0.3, 1), true, panOf(p.x), i ? 0.7 : 1); });
}
/** one footstep: x for left / right, who: 0 the traveller, 1.. a follower (softer) */
export function step(surface, foot, x, who = 0) {
  if (!live()) return;
  const close = clamp(1 / listener.zoom, 0.7, 2.4) ** 0.8;
  const { buf: pcm, level } = synthStep({ surface, foot, seed: hashSeed('step', who, flapN++), sr: ctx.sampleRate });
  buf(pcm, level * close * (who ? 0.45 : 1) * 1.6, panOf(x) + (foot ? 0.05 : -0.05), ctx.currentTime + 0.004);
}
export function stamp() { if (!live()) return; const t = ctx.currentTime + 0.02; thud(t, 0.35); hiss(t, { f: 2200, q: 0.8, dur: 0.06, peak: 0.05, a: 0.002 }); bell(t + 0.12, 84, 0.06, 1.6, 0.6); bell(t + 0.24, 91, 0.04, 1.6, 0.6); }
export function rustle() { if (!live()) return; riffle(ctx.currentTime + 0.01, 3, true, 0.45); }
export function joined() { joinedFamily = true; if (!live()) return; const t = ctx.currentTime + 0.05, c = cityScale(); [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => scheduleHarpPluck(ctx, sfxBus, deg(c, d), t + i * 0.08, { vel: 0.1, pan: (i - 3) * 0.12, dur: 2 })); bell(t + 0.6, deg(c, 14), 0.05, 2.5, 0); }
export const isRaining = () => raining;
export function rain(on) { if (raining === on) return; raining = on; if (ctx) setRainBeds(); }
export function listen(zoom, camX) { listener.zoom = zoom; listener.camX = camX; }

// ---- scenes ----------------------------------------------------------------------------------------------------------------
// what should be playing: the music of a place and its ambience; changes crossfade, and nothing starts before audio
// is unlocked (it starts the moment it is)
const want = { music: null, amb: null };
/** name: 'cover', 'map' or a city id. Called when a page settles (or the book closes). */
export function scene(name) {
  const m = MUSIC[name] ? name : null, a = AMB[name] ? name : null;
  if (name === 'london') raining = true;
  if (want.music === m && want.amb === a) return;
  want.music = m; want.amb = a;
  if (!ctx) return;
  if (!voice || voice.name !== m) { stopVoice(voice ? 0.7 : 0.3); if (m) warmFirst(pitchesOf(MUSIC[m])); }
  if (!amb || amb.name !== a) stopAmb();
}
/** a turn begins: let the old place fade under the paper sounds */
export function leave() {
  if (!ctx) return;
  if (voice) { voice.g.gain.cancelScheduledValues(ctx.currentTime); voice.g.gain.setTargetAtTime(0.25, ctx.currentTime, 0.8); }
  stopAmb(0.5); want.amb = null;
}
function tick() {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  musicTick(now); ambTick(now);
}
export const _debug = () => ({ ctx: ctx && ctx.state, mode, voice: voice && voice.name, amb: amb && amb.name, warmed: warmed.size, queue: warmQ.length, raining });
/** testing: a level meter on the final mix (peak and RMS since the last read) */
export function _meter() {
  if (!ctx) return null;
  const an = ctx.createAnalyser(); an.fftSize = 2048; master.connect(an);
  const d = new Float32Array(an.fftSize); let pk = 0, ss = 0, n = 0;
  setInterval(() => { an.getFloatTimeDomainData(d); for (const v of d) { pk = Math.max(pk, Math.abs(v)); ss += v * v; } n += d.length; }, 40);
  return () => { const r = { peak: +pk.toFixed(3), rms: +Math.sqrt(ss / Math.max(1, n)).toFixed(4) }; pk = ss = n = 0; return r; };
}
