// medieval-core.js — opaque matte tempera renderer for the Medieval Figures style.
// Adapted (2026-12-30) from Lemo-Opuscar styles/stained-glass/demo/glass.js (MIT).
// The silhouette helpers, palette, grisaille brush strokes and stipple wash are kept;
// all glass-specific rendering (transmittance, lead highlights, glass streaks, edge aging,
// WebGL compositing, window/light scenes) is removed.
// Attribution: Lemo-Opuscar — https://github.com/lemomo-ai/lemo-opuscar (see CREDITS.md)

export const COL = {
  cobalt: '#1d3a9c', deepblue: '#142a70', blue2: '#2a52b0',
  ruby: '#a8101c', ruby2: '#860c18', red2: '#c8452a',
  gold: '#dc9a22', gold2: '#eab640', amber: '#ff9a2a',
  green: '#2f7f36', green2: '#22602e', olive: '#6b7a22',
  purple: '#632a63', purple2: '#4c2a5e', rose: '#c25a78',
  flesh: '#d2a288', white: '#cfdac6', sky: '#7fa2cf',
  brown: '#7a4e24', steel: '#a9b7b2', steel2: '#8d9e9c', teal: '#2f7f86',
};

// Warm dark umber contour instead of blue-black lead. Painted, opaque, matte.
export const CONTOUR = '#2a1910';
export const INK = 'rgba(44,26,12,.88)';
export const MAT = 'rgba(62,38,18,.30)';

const cache = new Map();
export function rgb(hex) {
  let c = cache.get(hex); if (c) return c;
  const n = parseInt(hex.slice(1), 16); c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; cache.set(hex, c); return c;
}
// Slight piece-to-piece pigment unevenness (hand-mixed tempera), NOT glass thickness.
export function vary(hex, id, amt = .075) {
  const [r, g, b] = rgb(hex);
  const v = 1 + (hash(id * 3.17 + .5) - .5) * 2 * amt;
  const w = (hash(id * 1.9 + 7) - .5) * amt * .55;
  const f = x => Math.max(0, Math.min(255, Math.round(x)));
  return `rgb(${f(r * v * (1 + w))},${f(g * v)},${f(b * v * (1 - w))})`;
}
function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }

// Closed/open Catmull-Rom path through points. A point [x,y,1] is a hard corner.
export function smooth(pts, closed = true, k = .5) {
  const p = new Path2D(), n = pts.length;
  if (n < 2) return p;
  const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  p.moveTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = P(i), b = P(i + 1), a0 = P(i - 1), b1 = P(i + 2);
    const ka = a[2] ? 0 : k / 3, kb = b[2] ? 0 : k / 3;
    const c1 = [a[0] + (b[0] - a0[0]) * ka, a[1] + (b[1] - a0[1]) * ka];
    const c2 = [b[0] - (b1[0] - a[0]) * kb, b[1] - (b1[1] - a[1]) * kb];
    p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0], b[1]);
  }
  if (closed) p.closePath();
  return p;
}
export function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
export function circle(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; }
export function ellipse(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }

// Sample a Catmull-Rom curve (open) into dense points.
export function sampleCurve(pts, per = 8) {
  const out = [], n = pts.length; const P = i => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1].slice(0, 2)); return out;
}
// Tapered brush stroke (grisaille trace line): width profile w0 -> peak w -> w1.
export function brush(ctx, pts, w, { w0 = .25, w1 = .25, color = INK, per = 8 } = {}) {
  const s = sampleCurve(pts, per), n = s.length; if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const u = i / (n - 1); const prof = u < .5 ? w0 + (1 - w0) * Math.sin(u * Math.PI) : w1 + (1 - w1) * Math.sin(u * Math.PI);
    const hw = w * prof * .5;
    L.push([s[i][0] - dy * hw, s[i][1] + dx * hw]); R.push([s[i][0] + dy * hw, s[i][1] - dx * hw]);
  }
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (const q of L) ctx.lineTo(q[0], q[1]); for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
}
export function line(ctx, pts, w, color = INK, closed = false) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(smooth(pts, closed));
}

// Stipple matting tile (brown pigment grain) — the only texture in the style.
let STIP = null;
function stipplePattern(g) {
  if (!STIP) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256);
    const vn = (px, py, P) => {
      const i = Math.floor(px), j = Math.floor(py), u = px - i, v = py - j, s = t => t * t * (3 - 2 * t);
      const h = (a, b) => hash((((a % P) + P) % P) * 71.3 + (((b % P) + P) % P) * 17.9);
      return (h(i, j) * (1 - s(u)) + h(i + 1, j) * s(u)) * (1 - s(v)) + (h(i, j + 1) * (1 - s(u)) + h(i + 1, j + 1) * s(u)) * s(v);
    };
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const n = vn(i / 8, j / 8, 32) * .5 + vn(i / 3, j / 3, 85) * .3 + hash(i * 13.1 + j * 7.7) * .2;
      const k = (i + j * 256) * 4;
      im.data[k] = 58; im.data[k + 1] = 34; im.data[k + 2] = 16;
      im.data[k + 3] = Math.round(255 * Math.max(0, Math.min(1, (n - .2) * 1.25)));
    }
    x.putImageData(im, 0, 0); STIP = c;
  }
  return g.createPattern(STIP, 'repeat');
}

// Matte painted Pass: flat opaque fill -> brown grisaille modelling -> dark umber contour.
// Same piece(path, colour, options) call signature as the original glass Pass, so rigs port unchanged.
export class Pass {
  constructor(ctx) {
    this.ctx = ctx; this.cx = [ctx]; this.id = 0; this.leadScale = 1;
  }
  save() { this.ctx.save(); }
  restore() { this.ctx.restore(); }
  translate(x, y) { this.ctx.translate(x, y); }
  rotate(a) { this.ctx.rotate(a); }
  scale(x, y = x) { this.ctx.scale(x, y); }
  setTransform(m) { this.ctx.setTransform(m); }

  piece(path, color, o = {}) {
    const g = this.ctx, id = o.id ?? (this.id++);
    const base = o.flat ? color : vary(color, id, o.vary ?? .075);
    g.save();
    g.fillStyle = base; g.fill(path);
    g.save(); g.clip(path); g.__col = base;

    if (o.shade) { // matte brown graded wash (painted modelling, not lighting)
      const [x0, y0, x1, y1, a] = o.shade;
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, `rgba(52,30,14,${a})`); gr.addColorStop(.55, `rgba(52,30,14,${a * .35})`); gr.addColorStop(1, 'rgba(52,30,14,0)');
      g.fillStyle = gr; g.fill(path);
    }
    if (o.mat !== false) { // grisaille matting: soft brown wash inside the contour
      const m = o.matW ?? 14, A = o.matA ?? 1; g.lineJoin = 'round';
      g.strokeStyle = `rgba(52,30,14,${.14 * A})`; g.lineWidth = m * 2.6; g.stroke(path);
      g.strokeStyle = `rgba(52,30,14,${.16 * A})`; g.lineWidth = m * 1.3; g.stroke(path);
      g.strokeStyle = `rgba(52,30,14,${.22 * A})`; g.lineWidth = m * .5; g.stroke(path);
    }
    if (o.wash) { // stippled matting over the piece; folds() paints opaque highlights back with g.__col
      const st = stipplePattern(g); st.setTransform(new DOMMatrix().rotate(hash(id) * 90).scale(.5));
      g.globalAlpha = o.wash; g.fillStyle = st; g.fill(path); g.globalAlpha = 1;
    }
    if (o.paint) o.paint(g);
    g.restore();
    g.restore();

    if (o.lead !== 0) this.lead(path, o.lead ?? 6);
  }

  // Dark warm umber contour. No lead flange, no metal highlight.
  lead(path, w = 6) {
    const s = this.ctx; s.lineJoin = 'round'; s.lineCap = 'round';
    s.strokeStyle = CONTOUR; s.lineWidth = w * this.leadScale; s.stroke(path);
  }
  leadLine(pts, w = 6, closed = false) { this.lead(smooth(pts, closed), w); }
  // Joint of two dragon body bands: a small painted brown dot, not a solder blob.
  solder(x, y, r = 4.5) {
    const s = this.ctx; s.fillStyle = CONTOUR;
    s.beginPath(); s.ellipse(x, y, r * .92, r * .86, .4, 0, Math.PI * 2); s.fill();
  }
  surf(path, fill) { this.ctx.fillStyle = fill; this.ctx.fill(path); }
}