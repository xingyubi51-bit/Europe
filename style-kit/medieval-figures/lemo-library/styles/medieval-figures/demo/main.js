// Model sheet for the Medieval Figures starter: opaque matte tempera, umber contour, brown grisaille.
// Static page contract: window.READY, window.DUR, window.render(t) (t is ignored; the sheet is static).
import { Pass, COL, CONTOUR, INK, smooth } from './medieval-core.js';
import { drawKnight, POSE } from './knight.js';
import { drawRoom } from './room.js';

const W = 1920, H = 1080;
const cv = document.getElementById('stage');
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const PAPER = '#e7d3af';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Static parchment ground: flat warm tone, fine fibres and speckles, no gradient lighting.
let bgCanvas = null;
function makeBackground() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); const rnd = mulberry(20261230);
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);

  for (let i = 0; i < 720; i++) { // paper fibres
    const x = rnd() * W, y = rnd() * H, a = rnd() * Math.PI, len = 6 + rnd() * 34;
    g.strokeStyle = rnd() < .5 ? `rgba(103,69,37,${.025 + rnd() * .045})` : `rgba(255,246,224,${.045 + rnd() * .085})`;
    g.lineWidth = .6 + rnd() * .9;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * .5 + (rnd() - .5) * 4, y + Math.sin(a) * len * .5 + (rnd() - .5) * 4, x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  for (let i = 0; i < 360; i++) { // pigment / vellum flecks
    const x = rnd() * W, y = rnd() * H, r = .4 + rnd() * 1.3;
    g.fillStyle = rnd() < .6 ? `rgba(92,58,28,${.03 + rnd() * .06})` : `rgba(255,248,230,${.06 + rnd() * .09})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 26; i++) { // faint uneven wash / foxing, static and subtle
    const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 110;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(124,86,48,${.018 + rnd() * .022})`); gr.addColorStop(1, 'rgba(124,86,48,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // Hand-ruled double border in dark umber.
  g.strokeStyle = 'rgba(52,32,17,.62)'; g.lineWidth = 2.4; g.strokeRect(36, 34, W - 72, H - 68);
  g.strokeStyle = 'rgba(52,32,17,.42)'; g.lineWidth = 1; g.strokeRect(48, 46, W - 96, H - 92);
  return c;
}

function text(str, x, y, { size = 20, weight = 400, style = '', align = 'left', color = '#3a2414', spacing = '0px', font = 'Georgia, "Times New Roman", serif' } = {}) {
  ctx.save();
  ctx.font = `${style} ${weight} ${size}px ${font}`.trim();
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing;
  ctx.fillText(str, x, y);
  ctx.restore();
}
function section(str, x, y, w = 52) {
  text(str, x, y, { size: 16, weight: 700, spacing: '2.4px', color: '#5a371d' });
  const ww = ctx.measureText ? Math.min(260, str.length * 11 + 24) : w;
  ctx.save(); ctx.strokeStyle = 'rgba(82,52,28,.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + ww + 12, y - 5); ctx.lineTo(x + ww + 12 + w, y - 5); ctx.stroke(); ctx.restore();
}

function paintPaper() {
  if (!bgCanvas) bgCanvas = makeBackground();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bgCanvas, 0, 0);
}

function drawModelSheet() {
  paintPaper();
  const P = new Pass(ctx);

  // ---------- header ----------
  text('MEDIEVAL FIGURES', 88, 109, { size: 46, weight: 700, spacing: '3px', color: '#35200f' });
  text('MATTE TEMPERA  ·  DARK UMBER CONTOUR  ·  BROWN GRISAILLE  ·  ORDINARY SCENES', 91, 148, { size: 18, style: 'italic', spacing: '.8px', color: 'rgba(64,38,18,.78)' });
  text('中世纪人物画 · 不透明蛋彩', 1826, 101, { size: 25, weight: 600, align: 'right', color: '#3c2514', font: '"Microsoft YaHei", "Noto Sans SC", sans-serif' });
  text('风格样张 · 1920 × 1080', 1826, 141, { size: 17, align: 'right', color: 'rgba(60,37,20,.72)', font: '"Microsoft YaHei", "Noto Sans SC", sans-serif' });

  // ---------- poses ----------
  section('POSES', 88, 214);
  const groundY = 646, ps = 1.03;
  const poses = [
    ['stand', 'stand'], ['walkA', 'walk · A'], ['walkB', 'walk · B'],
    ['guard', 'guard'], ['strike', 'strike'], ['kneel', 'kneel'],
  ];
  ctx.save(); // hand-ruled frieze baseline
  ctx.strokeStyle = 'rgba(74,45,24,.28)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(92, groundY + 2); ctx.lineTo(1828, groundY + 2); ctx.stroke(); ctx.restore();

  poses.forEach(([key, label], i) => {
    const x = 180 + i * 283;
    const p = POSE[key];
    const base = new DOMMatrix().translate(x, groundY - 182 * ps + (p.rootDy || 0) * ps).scale(ps);
    P.setTransform(base);
    drawKnight(P, base, p);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    text(label, x, groundY + 38, { size: 17, style: 'italic', align: 'center', color: 'rgba(55,33,17,.82)' });
  });

  // ---------- expressions ----------
  section('EXPRESSIONS', 88, 720);
  const expr = [['resolute', 'resolute · 坚毅', '#d5ba94'], ['fierce', 'fierce · 凶悍', '#c8a78a'], ['wonder', 'wonder · 惊奇', '#bbb790'], ['gentle', 'gentle · 温和', '#d8bfa1']];
  const boxW = 244, boxH = 242, boxY = 744, gap = 30, startX = 88;
  expr.forEach(([face, label, bg], i) => {
    const bx = startX + i * (boxW + gap), cx = bx + boxW / 2, cy = boxY + 121, sc = 2.65;
    ctx.save();
    const clip = new Path2D(); clip.roundRect(bx, boxY, boxW, boxH, 7); ctx.clip(clip);
    ctx.fillStyle = bg; ctx.fillRect(bx, boxY, boxW, boxH);
    // tiny static paper fibres inside the painted panel
    const rnd = mulberry(900 + i); for (let k = 0; k < 55; k++) { ctx.fillStyle = `rgba(255,247,228,${.05 + rnd() * .07})`; ctx.beginPath(); ctx.arc(bx + rnd() * boxW, boxY + rnd() * boxH, .5 + rnd() * 1.1, 0, 7); ctx.fill(); }
    const base = new DOMMatrix().translate(cx - 8 * sc, cy + 154 * sc).scale(sc);
    P.setTransform(base);
    drawKnight(P, base, { ...POSE.stand, face, neck: 0 }, { noShield: true, noSword: true });
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = 'rgba(46,28,15,.72)'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
    ctx.stroke(clip);
    text(label, cx, boxY + boxH + 30, { size: 16, style: 'italic', align: 'center', color: 'rgba(55,33,17,.84)' });
  });

  // ---------- palette ----------
  section('PALETTE', 1338, 720);
  const pal = [
    ['cobalt', 'cobalt'], ['ruby', 'ruby'], ['gold', 'gold'], ['green', 'green'],
    ['purple', 'purple'], ['olive', 'olive'], ['flesh', 'flesh'], ['white', 'white'],
    ['steel', 'steel'], ['sky', 'sky'], ['brown', 'umber'], ['amber', 'ember'],
  ];
  pal.forEach(([key, label], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 1340 + col * 122, y = 752 + row * 82, w = 78, h = 44;
    const blob = smooth([[x + 4, y + 9], [x + w * .38, y + 2], [x + w - 5, y + 5], [x + w, y + h * .45], [x + w - 7, y + h - 4], [x + w * .48, y + h], [x + 3, y + h - 5], [x, y + h * .5]]);
    ctx.fillStyle = COL[key]; ctx.fill(blob);
    ctx.strokeStyle = 'rgba(46,28,15,.82)'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke(blob);
    text(label, x + 2, y + h + 20, { size: 14, style: 'italic', color: 'rgba(55,33,17,.82)' });
  });
}

window.DUR = 3;
const VIEW = new URLSearchParams(location.search).get('view') || 'sheet';
await document.fonts.ready;
window.render = () => {
  if (VIEW === 'room') {
    const P = new Pass(ctx);
    drawRoom(ctx, P, W, H, drawKnight, POSE);
  } else {
    drawModelSheet();
  }
};
window.render(0);
window.READY = true;