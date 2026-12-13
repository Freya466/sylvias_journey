// The nine cities: names, sidewalk, ground colours, light (sunrise -> night arc), stamp. Warm, soft, ambient light
// everywhere: shadow tints are world colours, never grey.
export const SIDEWALK = {
  red: { base: '#b9715d', alt: ['#ad6653', '#c47e68', '#b06a58', '#c98a72'], mortar: '#e2c3ae' },
  grey: { base: '#a59d96', alt: ['#9a928b', '#b0a8a0', '#968e88', '#bab2a9'], mortar: '#d9d0c4' },
  beige: { base: '#d8c39f', alt: ['#ceb892', '#e0cdab', '#c9b28c', '#e6d5b4'], mortar: '#f1e5cd' },
};

// light per city: key colour / intensity / direction (toward the key), fill, sky, the shadow leak and the grade
const mood = (o) => ({ ki: 2.6, fi: 1.0, si: 0.55, dir: [-0.8, 0.6, 0.5], exposure: 0.88, tint: [1.03, 0.985, 0.97], saturation: 0.98, glow: 0.4, ...o });

export const CITIES = [
  { id: 'tainan', name: 'Tainan', native: '台南', country: 'Taiwan', line: 'Where it begins · sunrise', sidewalk: 'red',
    ground: '#efdcc6', wash: ['#ead2bb', '#f2e1cc', '#e8d6c4'], prop: 'boba',
    mood: mood({ key: '#fff1e2', ki: 2.6, dir: [-0.84, 0.54, 0.5], fill: '#e4ecef', fi: 1.1, sky: '#fbf4ec', skyG: '#a3a8a6', leak: '#8e8a98', tint: [1.005, 1.0, 1.0], saturation: 1.0 }),
    stamp: { shape: 'circle', color: '#b0392e', glyph: 'pavilion' } },
  { id: 'tokyo', name: 'Tokyo', native: '東京', country: 'Japan', line: 'Sakura morning', sidewalk: 'grey',
    ground: '#ece2d8', wash: ['#e8dcd4', '#f2e8de', '#e4dad2'], prop: 'bags',
    mood: mood({ key: '#ffd2ac', dir: [-0.8, 0.6, 0.5], fill: '#e8d8e6', sky: '#fbe8ea', skyG: '#a48a96', leak: '#8c5a86' }),
    stamp: { shape: 'rect', color: '#3c4f84', glyph: 'torii' } },
  { id: 'budapest', name: 'Budapest', native: 'Budapest', country: 'Hungary', line: 'Late morning on the Danube', sidewalk: 'red',
    ground: '#ecdfca', wash: ['#e6d8c0', '#efe4d0', '#e2d6c6'], prop: 'coffee',
    mood: mood({ key: '#fff2e0', ki: 2.7, dir: [-0.7, 0.72, 0.5], fill: '#e6ecee', sky: '#fbf5ec', skyG: '#a2a6a2', leak: '#8a8a96', tint: [1.01, 1.0, 0.995] }),
    stamp: { shape: 'oval', color: '#4a6e46', glyph: 'dome' } },
  { id: 'vienna', name: 'Vienna', native: 'Wien', country: 'Austria', line: 'Midday, coffee and gold', sidewalk: 'beige',
    ground: '#efe4cf', wash: ['#ebe0c8', '#f3ead6', '#e6dcc6'], prop: 'tickets',
    mood: mood({ key: '#fff5e6', ki: 2.8, dir: [-0.62, 0.8, 0.5], fill: '#e6edf0', sky: '#fcf7ee', skyG: '#a4a8a4', leak: '#8c8c96', tint: [1.01, 1.0, 0.995] }),
    stamp: { shape: 'rect', color: '#a8792a', glyph: 'zigzag' } },
  { id: 'dubrovnik', name: 'Dubrovnik', native: 'Dubrovnik', country: 'Croatia', line: 'Inside the walls', sidewalk: 'beige',
    ground: '#f0e3cb', wash: ['#ece0c6', '#f4e9d4', '#e9dcc4'], prop: 'gelato',
    mood: mood({ key: '#fff3e2', ki: 2.9, dir: [-0.6, 0.78, 0.55], fill: '#e2ecf0', sky: '#fbf6ee', skyG: '#9aa4a4', leak: '#888c98', tint: [1.01, 1.0, 0.995] }),
    stamp: { shape: 'circle', color: '#b5582e', glyph: 'tower' } },
  { id: 'milan', name: 'Milan', native: 'Milano', country: 'Italy', line: 'Marble and gold', sidewalk: 'beige',
    ground: '#efe0c8', wash: ['#ead9c0', '#f2e4cf', '#e6d6bf'], prop: 'luxury',
    mood: mood({ key: '#ffeedc', ki: 2.7, dir: [-0.82, 0.5, 0.5], fill: '#e6e8ec', sky: '#fcf2e6', skyG: '#a6a29e', leak: '#8e8894', tint: [1.015, 1.0, 0.99] }),
    stamp: { shape: 'rect', color: '#8e2a3a', glyph: 'spires' } },
  { id: 'paris', name: 'Paris', native: 'Paris', country: 'France', line: 'Golden hour', sidewalk: 'grey',
    ground: '#eedcc6', wash: ['#e8d4bc', '#f1e0cb', '#e4d2c0'], prop: 'baguette',
    mood: mood({ key: '#fff1e6', ki: 2.7, dir: [-0.84, 0.46, 0.45], fill: '#e4e4ec', sky: '#fcf2ea', skyG: '#a2989e', leak: '#8a8094', tint: [1.01, 1.0, 0.995] }),
    stamp: { shape: 'circle', color: '#2f4b7a', glyph: 'eiffel' } },
  { id: 'london', name: 'London', native: 'London', country: 'United Kingdom', line: 'Dusk, soft rain', sidewalk: 'grey',
    ground: '#e3d8cc', wash: ['#ddd2c8', '#e8ded2', '#d8d0c8'], prop: 'umbrella',
    mood: mood({ key: '#f8f2ee', ki: 2.5, dir: [-0.85, 0.48, 0.5], fill: '#dce2ea', sky: '#eef0f3', skyG: '#9aa0a8', leak: '#7e8496', glow: 1.0, tint: [1.0, 1.0, 1.005] }),
    stamp: { shape: 'rect', color: '#a3302c', glyph: 'clock' } },
  { id: 'shanghai', name: 'Shanghai', native: '上海', country: 'China', line: 'Blue hour on the Bund', sidewalk: 'grey',
    ground: '#d9d0c8', wash: ['#d2c8c4', '#ddd4cc', '#cfc6c2'], prop: 'family',
    mood: mood({ key: '#eef0f6', ki: 2.3, dir: [-0.6, 0.7, 0.5], fill: '#cfd6e6', fi: 1.05, sky: '#d6dcea', skyG: '#5a6278', si: 0.85, leak: '#66708e', exposure: 1.0, glow: 1.3, tint: [0.995, 1.0, 1.01] }),
    stamp: { shape: 'circle', color: '#c49a3a', glyph: 'pearl', ink: '#24264a' } },
];

// ---- stamps: cut-paper roundels and boxes as SVG, with a simple landmark glyph ---------------------------------
const GLYPH = {
  pavilion: 'M-14 8h28M-11 8V0h22v8M-15 0l3-4h24l3 4M-8-4v-5h16v5M-12-9l3-3h18l3 3M-3-12v-3h6v3',
  torii: 'M-15-10q15 -4 30 0M-12-6h24M-9-10v20M9-10v20M-11 10h4M7 10h4',
  dome: 'M-14 10h28M-12 10V0h24v10M-8 0a8 8 0 0 1 16 0M0-8v-5M-14 0v-8l1-3 1 3v8M14 0v-8l-1-3-1 3v8',
  zigzag: 'M-12 10V-2l12-12 12 12v12zM-8 4l4-4 4 4 4-4 4 4M-8-2l4-4 4 4 4-4 4 4',
  tower: 'M-12 10V-6h24v16M-12-6v-4h4v4h4v-4h4v4h4v-4h4v4h4v-4h4v4M-3 10V3a3 3 0 0 1 6 0v7',
  spires: 'M-14 10V-2l2-8 2 8v12M-5 10V-6l2-8 2 8 2-8 2 8v16M10 10V-2l2-8 2 8v12M-14 10h28',
  eiffel: 'M-11 12L-2-14h4l9 26M-6 2h12M-8 7h16M-4-6h8M0-14v-4',
  clock: 'M-6 12V-6h12v18M-6-6l6-10 6 10M0 0a3 3 0 1 0 0.01 0M-10 12h20',
  pearl: 'M0-16v-4M-2 12l2-24 2 24M0-6a4 4 0 1 0 0.01 0M0 6a5 5 0 1 0 0.01 0M-8 12l8-14 8 14',
};
export function stampSVG(c) {
  const s = c.stamp, col = s.color, ink = s.ink || col;
  const frame = s.shape === 'circle' ? `<circle r="29" fill="none" stroke="${col}" stroke-width="3"/><circle r="23" fill="none" stroke="${col}" stroke-width="1.2"/>`
    : s.shape === 'oval' ? `<ellipse rx="31" ry="24" fill="none" stroke="${col}" stroke-width="3"/><ellipse rx="25.5" ry="18.5" fill="none" stroke="${col}" stroke-width="1.2"/>`
      : `<rect x="-29" y="-25" width="58" height="50" rx="3" fill="none" stroke="${col}" stroke-width="3"/><rect x="-24" y="-20" width="48" height="40" rx="2" fill="none" stroke="${col}" stroke-width="1.2"/>`;
  const fill = s.ink ? `<circle r="22" fill="${col}" opacity=".25"/>` : '';
  return `<svg viewBox="-34 -34 68 68" aria-hidden="true">${frame}${fill}
    <path d="${GLYPH[s.glyph]}" transform="translate(0 -1) scale(.82)" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text y="${s.shape === 'oval' ? 16 : 19}" text-anchor="middle" font-family="Georgia, serif" font-size="8" font-weight="bold" letter-spacing=".6" fill="${col}">${c.name.toUpperCase()}</text></svg>`;
}
