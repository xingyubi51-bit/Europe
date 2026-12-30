// room.js — detailed ordinary medieval interior for the Medieval Figures style.
// Matte opaque tempera only: stone walls, timber ceiling, plank floor, rug, ordinary
// wooden-framed glass window with curtains, tapestry, shelves, table with food and a
// glass goblet, barrel, basket, cabinet, and two figures. No luminous/transmitted light,
// no whole-image stained-glass treatment, no background blur or 3D shading.
import { COL, CONTOUR, INK, smooth, poly, circle, ellipse, brush, line } from './medieval-core.js';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const A = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

function paintPath(g, path, fill, lw = 4, ink = CONTOUR) {
  g.fillStyle = fill; g.fill(path);
  if (lw > 0) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(path); }
}
function rr(g, x, y, w, h, fill, lw = 4, r = 6) {
  const p = new Path2D(); p.roundRect(x, y, w, h, r);
  paintPath(g, p, fill, lw);
  return p;
}
function stippleField(g, x0, y0, x1, y1, n, rnd, color = 'rgba(60,36,18,', amt = .18) {
  g.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), r = .5 + rnd() * 1.4;
    g.fillStyle = color + (rnd() * amt).toFixed(3) + ')';
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.restore();
}

function stoneWallBack(g, x0, y0, x1, y1, rnd) {
  g.save();
  const clip = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); g.clip(clip);
  g.fillStyle = '#c6ac84'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const cols = ['#c9af87', '#c1a67d', '#cdb58d', '#bca279', '#c4aa80', '#d0b991'];
  const rows = 8, rh = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    let x = x0 - (r % 2 ? rh * 1.35 : rh * .25);
    const y = y0 + r * rh;
    while (x < x1) {
      const w = rh * (1.25 + rnd() * 1.15);
      const c = cols[Math.floor(rnd() * cols.length)];
      const j = () => (rnd() - .5) * 3.2;
      const p = poly([[x + 2, y + 2 + j()], [x + w - 2 + j(), y + 2 + j()], [x + w - 2 + j(), y + rh - 2 + j()], [x + 2 + j(), y + rh - 2 + j()]]);
      g.fillStyle = c; g.fill(p);
      g.strokeStyle = 'rgba(67,43,22,.56)'; g.lineWidth = 1.7; g.lineJoin = 'round'; g.stroke(p);
      // grisaille shadow along lower and right edge of each stone
      g.strokeStyle = 'rgba(78,50,26,.26)'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + 5, y + rh - 4); g.lineTo(x + w - 5, y + rh - 5); g.stroke();
      g.strokeStyle = 'rgba(247,228,190,.16)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + w - 6, y + 3.5); g.stroke();
      if (rnd() < .22) { // small painted crack / masonry mark
        const cx = x + w * (.25 + rnd() * .5), cy = y + rh * (.25 + rnd() * .4);
        g.strokeStyle = 'rgba(62,38,18,.38)'; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 7 + rnd() * 10, cy + 9 + rnd() * 12); g.stroke();
      }
      x += w;
    }
  }
  // subtle hand-mixed plaster / pigment mottling
  stippleField(g, x0, y0, x1, y1, 900, rnd, 'rgba(76,48,24,', .16);
  stippleField(g, x0, y0, x1, y1, 420, rnd, 'rgba(250,232,197,', .13);
  g.restore();
}

function sideWall(g, side, rnd) {
  // side: -1 left, +1 right
  const xb = side < 0 ? 220 : 1700;
  const xf0 = side < 0 ? 0 : 1920, xf1 = side < 0 ? 0 : 1920;
  const p = side < 0 ? poly([[0, 0], [220, 90], [220, 790], [0, 1080]]) : poly([[1920, 0], [1700, 90], [1700, 790], [1920, 1080]]);
  g.save(); g.clip(p);
  g.fillStyle = side < 0 ? '#a38f6e' : '#a89575'; g.fill(p);
  // stone courses in simple stage perspective (front edge y 0..1080 ↔ back edge y 90..790)
  g.strokeStyle = 'rgba(63,40,20,.52)'; g.lineWidth = 1.8; g.lineJoin = 'round';
  for (let i = 1; i < 9; i++) {
    const f = i / 9, yf = f * 1080, yb = 90 + f * 700;
    g.beginPath(); g.moveTo(xf0, yf); g.lineTo(xb, yb); g.stroke();
  }
  // staggered vertical joints
  for (let i = 0; i < 8; i++) {
    const f = (i + .5) / 9, yf = f * 1080, yb = 90 + f * 700;
    const offs = i % 2 ? [.32, .74] : [.16, .55, .88];
    for (const o of offs) {
      const x = side < 0 ? o * 220 : 1920 - o * 220;
      const y0 = yf + (yb - yf) * o * .42, y1 = y0 + (yf - yb) * .38;
      g.beginPath(); g.moveTo(x, Math.min(y0, yb)); g.lineTo(x, Math.min(y1, yf));
      g.stroke();
    }
  }
  stippleField(g, 0, 0, 1920, 1080, 420, rnd, 'rgba(60,36,18,', .14);
  g.restore();
}

function ceiling(g, rnd) {
  const clip = poly([[0, 0], [1920, 0], [1700, 90], [220, 90]]);
  g.save(); g.clip(clip);
  g.fillStyle = '#755233'; g.fillRect(0, 0, 1920, 100);
  // planks receding toward the back wall
  const cols = ['#785534', '#6e4d30', '#7d5937', '#715033'];
  for (let i = 0; i < 8; i++) {
    const t0 = i / 8, t1 = (i + 1) / 8;
    const p = poly([[0, 0], [1920, 0], [1920 - 220 * t1, 90 * t1], [220 * t1, 90 * t1], [220 * t0, 90 * t0], [1920 - 220 * t0, 90 * t0]].reverse());
    // simpler explicit quad between two horizontal bands
    const q = poly([[220 * t0, 90 * t0], [1920 - 220 * t0, 90 * t0], [1920 - 220 * t1, 90 * t1], [220 * t1, 90 * t1]]);
    g.fillStyle = cols[i % cols.length]; g.fill(q);
    g.strokeStyle = 'rgba(41,25,12,.7)'; g.lineWidth = 2.4; g.stroke(q);
    // wood grain
    const xm0 = (220 * t0 + 1920 - 220 * t0) / 2, xm1 = (220 * t1 + 1920 - 220 * t1) / 2;
    for (let k = 0; k < 5; k++) {
      const xx0 = 100 + rnd() * 1720, xx1 = 240 + rnd() * 1440;
      g.strokeStyle = 'rgba(45,27,13,.24)'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(xx0, 90 * t0 + 2); g.lineTo(960 + (xx1 - 960) * (t1 / Math.max(.08, t0 + .01)), 90 * t1 - 2); g.stroke();
    }
  }
  // heavy painted oak beams
  for (const [t0, t1] of [[.10, .27], [.48, .63], [.83, .94]]) {
    const y0 = 90 * t0, y1 = 90 * t1;
    const l0 = 220 * t0, r0 = 1920 - 220 * t0, l1 = 220 * t1, r1 = 1920 - 220 * t1;
    const beam = poly([[l0, y0], [r0, y0], [r1, y1], [l1, y1]]);
    paintPath(g, beam, '#5a3a20', 5);
    // grisaille grain + matte end blocks
    g.save(); g.clip(beam);
    g.strokeStyle = 'rgba(30,18,9,.35)'; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const yy = y0 + (y1 - y0) * (.2 + k * .2);
      g.beginPath(); g.moveTo(l0 + 10, yy); g.bezierCurveTo(600, yy + 4, 1300, yy - 4, r0 - 10, yy); g.stroke();
    }
    g.fillStyle = 'rgba(215,175,110,.14)'; g.fillRect(l0, y0 + 2, r0 - l0, 4);
    g.restore();
  }
  g.restore();
}

function floor(g, rnd) {
  const clip = poly([[220, 790], [1700, 790], [1920, 1080], [0, 1080]]);
  g.save(); g.clip(clip);
  g.fillStyle = '#8a5d3a'; g.fillRect(0, 790, 1920, 300);
  const vx = 960, vy = 390, k = (1080 - vy) / (790 - vy);
  const cols = ['#8d603d', '#956743', '#875b39', '#9b6b45', '#835838'];
  // perspective planks running toward the viewer
  const bs = [];
  for (let b = 40; b <= 1900; b += 118) bs.push(b);
  for (let i = 0; i < bs.length - 1; i++) {
    const b0 = bs[i], b1 = bs[i + 1];
    const q = poly([[b0, 790], [b1, 790], [vx + (b1 - vx) * k, 1080], [vx + (b0 - vx) * k, 1080]]);
    g.fillStyle = cols[(i * 3 + Math.floor(rnd() * 2)) % cols.length]; g.fill(q);
    g.strokeStyle = 'rgba(48,28,14,.72)'; g.lineWidth = 2.8; g.lineJoin = 'round'; g.stroke(q);
    // grain strokes inside the board
    g.save(); g.clip(q);
    for (let j = 0; j < 7; j++) {
      const bx = b0 + (b1 - b0) * (.14 + rnd() * .72);
      const fx = vx + (bx - vx) * k;
      const y0 = 795 + rnd() * 60, y1 = 940 + rnd() * 130;
      g.strokeStyle = rnd() < .55 ? 'rgba(55,32,15,.26)' : 'rgba(230,188,127,.18)';
      g.lineWidth = 1.2 + rnd() * 1.6;
      g.beginPath(); g.moveTo(bx + (fx - bx) * ((y0 - 790) / 290), y0);
      g.quadraticCurveTo((bx + fx) / 2 + 6, (y0 + y1) / 2, bx + (fx - bx) * ((y1 - 790) / 290), y1); g.stroke();
    }
    // staggered butt joints across boards
    for (let j = 0; j < 3; j++) {
      const f = .22 + rnd() * .68, y = 790 + f * 290, t = (y - 790) / 290;
      const xl = b0 + ((vx + (b0 - vx) * k) - b0) * t, xr = b1 + ((vx + (b1 - vx) * k) - b1) * t;
      g.strokeStyle = 'rgba(44,26,12,.62)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(xl + 2, y); g.lineTo(xr - 2, y); g.stroke();
    }
    g.restore();
  }
  stippleField(g, 0, 790, 1920, 1080, 750, rnd, 'rgba(45,27,13,', .15);
  // flat painted wall-base shadow along the back wall
  g.fillStyle = 'rgba(53,32,16,.22)'; g.fillRect(220, 790, 1480, 14);
  g.restore();
}

function backWainscot(g, rnd) {
  rr(g, 220, 552, 1480, 240, '#7a5232', 0, 0);
  // panels
  const n = 14, pw = 1480 / n;
  for (let i = 0; i < n; i++) {
    const x = 220 + i * pw + 9, w = pw - 18;
    const y = 578, h = 188;
    const fill = i % 2 ? '#805835' : '#785031';
    rr(g, x, y, w, h, fill, 3.2, 5);
    // inset bevel
    g.strokeStyle = 'rgba(242,205,154,.13)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 5, y + h - 8); g.lineTo(x + 5, y + 5); g.lineTo(x + w - 6, y + 5); g.stroke();
    g.strokeStyle = 'rgba(35,20,10,.32)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + w - 5, y + 6); g.lineTo(x + w - 5, y + h - 6); g.lineTo(x + 6, y + h - 5); g.stroke();
    // wood grain
    for (let k = 0; k < 4; k++) {
      const gx = x + 14 + rnd() * (w - 28);
      brush(g, [[gx, y + 20], [gx + (rnd() - .5) * 8, y + h * .5], [gx + (rnd() - .5) * 10, y + h - 22]], 1.5, { color: 'rgba(45,27,13,.3)' });
    }
    if (i % 2 === 0) { // small carved lozenge in every other panel
      const cx = x + w / 2, cy = y + h / 2, r = 12;
      const d = poly([[cx, cy - r], [cx + r * .7, cy], [cx, cy + r], [cx - r * .7, cy]]);
      paintPath(g, d, 'rgba(92,61,36,.7)', 2, 'rgba(42,25,12,.5)');
      g.fillStyle = 'rgba(225,190,135,.18)'; g.beginPath(); g.arc(cx - 2, cy - 2, 2, 0, 7); g.fill();
    }
  }
  // chair rail and skirting
  rr(g, 218, 548, 1484, 20, '#6b472b', 4.2, 3);
  g.strokeStyle = 'rgba(235,197,145,.16)'; g.lineWidth = 2; g.beginPath(); g.moveTo(228, 553); g.lineTo(1692, 553); g.stroke();
  rr(g, 218, 770, 1484, 24, '#5e3d24', 4.2, 2);
  g.strokeStyle = 'rgba(30,18,9,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(228, 781); g.lineTo(1692, 781); g.stroke();
}

function drawWindow(g, rnd) {
  // ---- curtains (behind the rod, hanging beside the window) ----
  function drape(side) {
    const left = side < 0;
    const pts = left
      ? [[262, 122, 1], [374, 122, 1], [368, 225], [362, 315], [374, 420], [382, 494, 1], [356, 503], [328, 495], [298, 505], [270, 496, 1], [280, 380], [288, 250], [270, 180]]
      : [[886, 122, 1], [774, 122, 1], [780, 225], [788, 315], [776, 420], [768, 494, 1], [796, 503], [824, 495], [854, 505], [882, 496, 1], [872, 380], [864, 250], [880, 180]];
    const p = smooth(pts);
    const fill = left ? '#8c2f2b' : '#86302c';
    g.save();
    paintPath(g, p, fill, 5.5);
    g.clip(p);
    // folds: dark grisaille + lighter opaque fold strokes
    const fx = left ? [284, 304, 324, 344, 362] : [784, 804, 824, 844, 866];
    for (let i = 0; i < fx.length; i++) {
      const x = fx[i], wob = (i % 2 ? 1 : -1) * 5;
      brush(g, [[x, 128], [x + wob, 250], [x - wob * .6, 390], [x + wob * .3, 498]], 6.5, { color: 'rgba(52,22,18,.42)' });
      brush(g, [[x + 5, 132], [x + wob + 5, 240], [x - wob * .6 + 5, 360], [x + 7, 470]], 2.8, { color: 'rgba(210,128,94,.24)' });
    }
    // grisaille bottom shadow / hem
    g.fillStyle = 'rgba(42,22,14,.25)'; g.fillRect(left ? 262 : 768, 480, 122, 28);
    g.restore();
    // tieback band hugging the drape
    const tx = left ? 286 : 800, y = 332;
    const band = smooth([[tx, y - 9], [tx + 18, y - 13], [tx + 48, y - 9], [tx + 55, y + 5], [tx + 30, y + 13], [tx, y + 9]]);
    paintPath(g, band, COL.gold, 4.0);
    g.strokeStyle = 'rgba(75,44,12,.52)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(tx + 8, y + 1); g.lineTo(tx + 46, y + 3); g.stroke();
  }
  drape(-1); drape(1);

  // ---- ordinary wooden window frame ----
  const fx = 350, fy = 135, fw = 450, fh = 310;
  rr(g, fx, fy, fw, fh, '#5b3b22', 7, 5);
  // outer frame wood grain
  g.save(); g.strokeStyle = 'rgba(30,18,9,.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(fx + 10, fy + 14); g.lineTo(fx + fw - 12, fy + 13); g.stroke();
  g.strokeStyle = 'rgba(230,190,130,.16)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(fx + 12, fy + 5); g.lineTo(fx + fw - 14, fy + 4); g.stroke(); g.restore();

  // glass opening with a flat matte painted landscape beyond
  const ox = 376, oy = 160, ow = 398, oh = 260;
  const oclip = poly([[ox, oy], [ox + ow, oy], [ox + ow, oy + oh], [ox, oy + oh]]);
  g.save(); g.clip(oclip);
  g.fillStyle = '#a7bbc2'; g.fillRect(ox, oy, ow, oh);
  // distant flat hills (matte, no glow)
  g.fillStyle = '#8ca083'; g.beginPath(); g.moveTo(ox, 342); g.bezierCurveTo(ox + 80, 300, ox + 160, 315, ox + 240, 336); g.bezierCurveTo(ox + 310, 350, ox + 350, 318, ox + ow, 330); g.lineTo(ox + ow, oy + oh); g.lineTo(ox, oy + oh); g.closePath(); g.fill();
  g.fillStyle = '#708464'; g.beginPath(); g.moveTo(ox, 376); g.bezierCurveTo(ox + 90, 345, ox + 200, 370, ox + 290, 360); g.bezierCurveTo(ox + 350, 354, ox + 380, 366, ox + ow, 358); g.lineTo(ox + ow, oy + oh); g.lineTo(ox, oy + oh); g.closePath(); g.fill();
  // a tiny distant walled town silhouette
  g.fillStyle = '#8d8171';
  g.fillRect(623, 300, 13, 52); g.fillRect(606, 318, 47, 34);
  for (let i = 0; i < 4; i++) g.fillRect(606 + i * 12, 313, 7, 6);
  g.beginPath(); g.moveTo(619, 300); g.lineTo(629.5, 284); g.lineTo(640, 300); g.closePath(); g.fill();
  g.fillStyle = '#5d5144'; g.fillRect(627, 328, 6, 10); g.fillRect(611, 330, 4, 6); g.fillRect(641, 330, 4, 6);
  // two flat trees
  for (const [tx, ty, r] of [[480, 356, 24], [541, 362, 18], [727, 350, 21]]) {
    g.strokeStyle = '#4b3420'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty + 28); g.lineTo(tx, ty + 5); g.stroke();
    g.fillStyle = '#5d7250'; g.beginPath(); g.arc(tx, ty, r, 0, 7); g.arc(tx - r * .7, ty + 8, r * .66, 0, 7); g.arc(tx + r * .66, ty + 7, r * .62, 0, 7); g.fill();
    g.strokeStyle = 'rgba(46,40,22,.45)'; g.lineWidth = 1.6; g.stroke();
  }
  // opaque pale brush strokes on the glass (painted reflection, not sparkle)
  g.strokeStyle = 'rgba(235,231,214,.42)'; g.lineCap = 'round';
  for (const [x1, y1, x2, y2, w] of [[408, 368, 452, 300, 5], [420, 382, 476, 292, 2.6], [718, 366, 752, 312, 4], [726, 374, 756, 328, 2.2], [610, 244, 642, 196, 3.6]]) {
    g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  g.restore();
  // inner shadow line & frame edge
  g.strokeStyle = CONTOUR; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(oclip);

  // wooden glazing bars: 4 columns x 3 rows of ordinary panes
  const colW = ow / 4, rowH = oh / 3;
  for (let i = 1; i < 4; i++) rr(g, ox + i * colW - 6, oy, 12, oh, '#6b472a', 3.2, 2);
  for (let j = 1; j < 3; j++) rr(g, ox, oy + j * rowH - 6, ow, 12, '#6b472a', 3.2, 2);
  // thin bevel touches on bars
  g.strokeStyle = 'rgba(238,200,142,.2)'; g.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(ox + i * colW - 3, oy + 4); g.lineTo(ox + i * colW - 3, oy + oh - 4); g.stroke(); }
  for (let j = 1; j < 3; j++) { g.beginPath(); g.moveTo(ox + 4, oy + j * rowH - 3); g.lineTo(ox + ow - 4, oy + j * rowH - 3); g.stroke(); }

  // sturdy sill with wooden brackets
  rr(g, 330, 445, 490, 26, '#6d482b', 5.5, 3);
  g.strokeStyle = 'rgba(238,201,146,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(340, 450); g.lineTo(810, 450); g.stroke();
  g.strokeStyle = 'rgba(34,20,10,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(340, 464); g.lineTo(810, 464); g.stroke();
  for (const bx of [382, 754]) {
    const br = smooth([[bx, 471], [bx + 34, 471], [bx + 28, 486], [bx + 12, 500], [bx, 496]]);
    paintPath(g, br, '#5d3d24', 4);
  }

  // curtain rod & rings (in front of curtain tops)
  rr(g, 242, 106, 662, 11, '#4f321d', 5, 6);
  for (const ex of [242, 904]) {
    const fin = circle(ex, 111.5, 12); paintPath(g, fin, COL.gold, 4.2);
    g.fillStyle = 'rgba(82,48,14,.45)'; g.beginPath(); g.arc(ex, 111.5, 4, 0, 7); g.fill();
  }
  for (const rx of [274, 294, 314, 334, 354, 796, 816, 836, 856, 876]) {
    const ring = circle(rx, 118, 7); paintPath(g, ring, '#a98a3f', 3.4);
  }
}

function drawShield(g, cx, cy, w, h) {
  // mounted heraldic shield: secular quarterly arms
  g.save();
  g.translate(cx, cy);
  // soft flat shadow offset on wall
  const sp = new Path2D(); sp.moveTo(-w / 2 + 8, -h / 2 + 10); sp.lineTo(w / 2 + 8, -h / 2 + 10); sp.quadraticCurveTo(w / 2 + 8, h * .12, 8, h / 2 + 10); sp.quadraticCurveTo(-w / 2 + 8, h * .12, -w / 2 + 8, -h / 2 + 10); sp.closePath();
  g.fillStyle = 'rgba(58,36,18,.24)'; g.fill(sp);
  const p = new Path2D(); p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2); p.quadraticCurveTo(w / 2, h * .14, 0, h / 2); p.quadraticCurveTo(-w / 2, h * .14, -w / 2, -h / 2); p.closePath();
  g.save(); g.clip(p);
  g.fillStyle = COL.ruby; g.fillRect(-w / 2, -h / 2, w / 2, h / 2);
  g.fillStyle = COL.gold; g.fillRect(0, -h / 2, w / 2, h / 2);
  g.fillStyle = COL.gold; g.fillRect(-w / 2, 0, w / 2, h / 2);
  g.fillStyle = COL.cobalt; g.fillRect(0, 0, w / 2, h / 2);
  // narrow pale chevron band
  g.fillStyle = '#d1bd91'; g.beginPath(); g.moveTo(-w / 2, -h * .02); g.lineTo(0, h * .26); g.lineTo(w / 2, -h * .02); g.lineTo(w / 2, h * .09); g.lineTo(0, h * .37); g.lineTo(-w / 2, h * .09); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(45,27,13,.35)'; g.lineWidth = 2; g.stroke();
  // stipple and hatch
  for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(40,24,12,.24)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w / 2 + 8 + i * 5, -h / 2 + 6); g.lineTo(-w / 2 + 8 + i * 5, h / 2); g.stroke(); }
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(p);
  // metal rim & rivets (matte)
  g.strokeStyle = '#8b8c7c'; g.lineWidth = 4.5; g.stroke(p);
  g.strokeStyle = CONTOUR; g.lineWidth = 2; g.stroke(p);
  for (const [rx, ry] of [[-w * .38, -h * .38], [w * .38, -h * .38], [-w * .34, h * .06], [w * .34, h * .06]]) {
    const riv = circle(rx, ry, 3.2); paintPath(g, riv, '#9d9e8c', 1.6);
  }
  // wall peg
  rr(g, -8, -h / 2 - 16, 16, 18, '#5a3a20', 3.4, 3);
  g.restore();
}

function drawTapestry(g, rnd) {
  // rod
  rr(g, 1064, 126, 512, 12, '#4f321d', 5, 6);
  for (const ex of [1064, 1576]) paintPath(g, circle(ex, 132, 12), COL.gold, 4);
  // hanging cloth with slight wavy edges
  const cloth = smooth([[1094, 144, 1], [1548, 144, 1], [1542, 300], [1546, 420], [1532, 512, 1], [1486, 506], [1438, 516], [1390, 508], [1340, 516], [1290, 507], [1240, 516], [1194, 506], [1148, 515], [1104, 510, 1], [1112, 390], [1104, 260], [1092, 196]]);
  g.save();
  paintPath(g, cloth, '#3d5b53', 6);
  g.clip(cloth);
  // border band
  g.strokeStyle = '#c7b183'; g.lineWidth = 58; g.stroke(cloth);
  g.strokeStyle = 'rgba(45,27,14,.6)'; g.lineWidth = 3; g.stroke(cloth);
  // dashes and small heraldic diamonds on border
  g.strokeStyle = 'rgba(132,42,36,.9)'; g.lineWidth = 8; g.setLineDash([10, 10]); g.stroke(cloth);
  g.setLineDash([]);
  // inner field lines
  g.strokeStyle = 'rgba(39,25,14,.6)'; g.lineWidth = 3;
  g.strokeRect(1132, 180, 380, 318);
  // lozenge lattice on the field
  g.save(); g.beginPath(); g.rect(1134, 182, 376, 314); g.clip();
  g.strokeStyle = 'rgba(202,166,94,.42)'; g.lineWidth = 2.2;
  for (let x = 1040; x < 1580; x += 56) {
    g.beginPath(); g.moveTo(x, 182); g.lineTo(x + 314, 496); g.stroke();
    g.beginPath(); g.moveTo(x, 182); g.lineTo(x - 314, 496); g.stroke();
  }
  // small rosettes at lattice intersections
  for (let yy = 210, row = 0; yy < 490; yy += 40, row++) {
    for (let xx = 1150 + (row % 2 ? 28 : 0); xx < 1500; xx += 56) {
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * Math.PI * 2;
        g.fillStyle = (row + k) % 3 === 0 ? '#a5483b' : '#c4b188';
        g.beginPath(); g.arc(xx + Math.cos(a) * 5, yy + Math.sin(a) * 5, 3.2, 0, 7); g.fill();
      }
      g.fillStyle = '#d9a63a'; g.beginPath(); g.arc(xx, yy, 3, 0, 7); g.fill();
    }
  }
  // central stylised tree of life (secular millefleurs motif)
  g.strokeStyle = '#2d2418'; g.lineJoin = 'round'; g.lineCap = 'round';
  g.lineWidth = 8; g.beginPath(); g.moveTo(1322, 470); g.bezierCurveTo(1315, 420, 1328, 365, 1320, 300); g.stroke();
  const branches = [
    [[1320, 402], [1278, 380], [1248, 338]], [[1320, 380], [1362, 352], [1390, 318]],
    [[1320, 346], [1280, 320], [1264, 286]], [[1321, 330], [1360, 296], [1378, 264]],
    [[1320, 304], [1300, 268], [1306, 238]], [[1320, 300], [1344, 260], [1340, 226]],
  ];
  for (const b of branches) brush(g, b, 5.5, { w0: .5, w1: .25, color: '#2d2418' });
  // leaves
  for (let i = 0; i < 32; i++) {
    const t = i / 31, a = t * Math.PI * 2.4, rr = 44 + rnd() * 108;
    const x = 1322 + Math.cos(a) * rr * .9, y = 322 + Math.sin(a) * rr * .72;
    if (y < 200 || y > 450 || x < 1160 || x > 1480) continue;
    const leaf = smooth([[x, y], [x + 11, y - 6], [x + 19, y + 2], [x + 8, y + 8]]);
    paintPath(g, leaf, i % 3 ? '#7b8c4a' : '#b5a24e', 1.6, 'rgba(42,30,15,.55)');
  }
  // four little flat heraldic birds perched on the branches
  for (const [bx, by, flip] of [[1262, 312, 1], [1384, 292, -1], [1298, 252, -1], [1352, 248, 1]]) {
    g.save(); g.translate(bx, by); g.scale(flip, 1);
    const body = smooth([[-12, 0], [-2, -8], [10, -5], [14, 2], [2, 7], [-8, 5]]); paintPath(g, body, '#a43a30', 2.6);
    const wing = smooth([[-2, -4], [5, -3], [3, 4], [-4, 2]]); paintPath(g, wing, '#c7a24a', 2);
    const tail = smooth([[-10, 1], [-20, -3], [-17, 4]]); paintPath(g, tail, '#7d2c25', 2);
    const head = circle(10, -4, 5); paintPath(g, head, '#a43a30', 2.2);
    g.fillStyle = '#2a1910'; g.beginPath(); g.arc(12, -5, 1.3, 0, 7); g.fill();
    g.strokeStyle = '#d9a63a'; g.lineWidth = 2; g.beginPath(); g.moveTo(15, -4); g.lineTo(20, -3); g.stroke();
    g.restore();
  }
  g.restore();
  // hanging folds (grisaille, soft dark + pale strokes)
  for (const fx of [1142, 1208, 1278, 1352, 1424, 1496]) {
    brush(g, [[fx, 158], [fx + 5, 280], [fx - 5, 400], [fx + 4, 508]], 5, { color: 'rgba(24,20,13,.34)' });
    brush(g, [[fx + 6, 170], [fx + 11, 280], [fx + 1, 395], [fx + 9, 490]], 2.4, { color: 'rgba(225,214,180,.18)' });
  }
  // bottom shadow wash
  g.fillStyle = 'rgba(25,20,12,.28)'; g.fillRect(1090, 486, 460, 36);
  // fringe
  for (let x = 1108; x <= 1538; x += 13) {
    g.strokeStyle = '#b49a63'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, 509 + Math.sin(x * .09) * 3); g.lineTo(x + 1, 527 + Math.sin(x * .09) * 3); g.stroke();
    g.fillStyle = '#c9ae70'; g.beginPath(); g.ellipse(x + 1, 531 + Math.sin(x * .09) * 3, 2.6, 4, 0, 0, 7); g.fill();
  }
  g.restore();
}

function drawShelf(g, rnd) {
  // narrow wall dresser on the right of the back wall
  rr(g, 1552, 238, 10, 330, '#5e3e24', 4, 2);
  rr(g, 1682, 238, 10, 330, '#5e3e24', 4, 2);
  rr(g, 1546, 228, 152, 14, '#5a3a21', 4.5, 3);
  const ys = [294, 372, 450, 528];
  // fill shelf boards with items standing on the shelf above
  function plate(cx, cy, r, col) {
    paintPath(g, circle(cx, cy, r), col, 3.6);
    g.strokeStyle = 'rgba(70,42,20,.55)'; g.lineWidth = 1.8; g.beginPath(); g.arc(cx, cy, r * .68, 0, 7); g.stroke();
    g.fillStyle = 'rgba(226,196,145,.5)'; g.beginPath(); g.arc(cx, cy, r * .18, 0, 7); g.fill();
  }
  function jug(cx, by, w, h, col) {
    const p = smooth([[cx - w * .28, by - h], [cx + w * .22, by - h], [cx + w * .3, by - h * .78], [cx + w * .5, by - h * .42], [cx + w * .38, by - h * .06, 1], [cx - w * .38, by - h * .06, 1], [cx - w * .52, by - h * .4], [cx - w * .3, by - h * .78]]);
    paintPath(g, p, col, 3.8);
    g.save(); g.clip(p);
    brush(g, [[cx - w * .26, by - h * .8], [cx - w * .36, by - h * .35], [cx - w * .24, by - h * .08]], 3, { color: 'rgba(45,25,12,.35)' });
    brush(g, [[cx - w * .08, by - h * .78], [cx - w * .14, by - h * .34], [cx - w * .08, by - h * .12]], 2.6, { color: 'rgba(240,213,160,.26)' });
    g.restore();
    g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.arc(cx + w * .42, by - h * .62, w * .3, -1.1, 1.2); g.stroke();
  }
  // shelf 1 (top): plates + squat jug
  plate(1582, 266, 25, '#d1bc91'); plate(1630, 268, 21, '#b9a276');
  jug(1666, 292, 34, 54, '#8b4b31');
  // shelf 2: bottles (ordinary glossy-free glass, painted opaque)
  for (const [bx, bw, bh, bc] of [[1568, 16, 45, '#5e7770'], [1590, 18, 56, '#7a8c55'], [1614, 18, 48, '#8a5b45']]) {
    const p = smooth([[bx - bw * .2, 370 - bh, 1], [bx + bw * .2, 370 - bh, 1], [bx + bw * .22, 370 - bh * .65], [bx + bw * .5, 370 - bh * .5], [bx + bw * .5, 370, 1], [bx - bw * .5, 370, 1], [bx - bw * .5, 370 - bh * .5], [bx - bw * .22, 370 - bh * .65]]);
    paintPath(g, p, bc, 3.4);
    g.strokeStyle = 'rgba(235,232,212,.42)'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx - bw * .2, 370 - bh * .42); g.lineTo(bx - bw * .16, 370 - bh * .14); g.stroke();
    g.fillStyle = '#7a5b2e'; g.fillRect(bx - bw * .24, 370 - bh - 4, bw * .48, 5);
  }
  jug(1650, 368, 28, 42, '#6e7c49'); jug(1672, 368, 22, 34, '#9a5639');
  // shelf 3: bowls
  for (const [bx, by, r, col] of [[1570, 446, 24, '#a7493c'], [1618, 446, 21, '#c0a26d'], [1658, 446, 17, '#7c8b57']]) {
    const p = smooth([[bx - r, by - 14, 1], [bx - r * .86, by + 4], [bx, by + 9], [bx + r * .86, by + 4], [bx + r, by - 14, 1]]);
    paintPath(g, p, col, 3.8);
    g.strokeStyle = 'rgba(45,25,12,.45)'; g.lineWidth = 2; g.beginPath(); g.ellipse(bx, by - 13, r * .82, 6, 0, 0, 7); g.stroke();
  }
  // shelf 4 (lowest): stacked folded cloth + small pot
  rr(g, 1560, 498, 58, 26, '#c6b38d', 3.6, 4);
  rr(g, 1564, 482, 52, 18, '#9a3e34', 3.4, 5);
  g.strokeStyle = 'rgba(60,36,18,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(1568, 508); g.lineTo(1614, 508); g.moveTo(1570, 488); g.lineTo(1612, 488); g.stroke();
  jug(1652, 526, 34, 50, '#8e6f3c');
  // shelf boards
  for (const y of ys) {
    rr(g, 1544, y, 156, 13, '#6a4629', 4.2, 2);
    g.strokeStyle = 'rgba(238,202,148,.18)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(1550, y + 3); g.lineTo(1694, y + 3); g.stroke();
    for (const bx of [1560, 1678]) {
      const br = smooth([[bx, y + 13], [bx + 14, y + 13], [bx + 2, y + 28]]);
      paintPath(g, br, '#5a3b22', 3.2);
    }
  }
  // hanging dried garlic / herbs near left edge of shelf
  g.strokeStyle = '#5c4a2e'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(1532, 242); g.lineTo(1532, 290); g.stroke();
  for (const [gx, gy, r] of [[1523, 300, 11], [1541, 304, 10], [1530, 318, 11], [1547, 322, 9]]) {
    const p = smooth([[gx, gy - r], [gx + r * .7, gy - r * .3], [gx + r * .5, gy + r * .8], [gx, gy + r], [gx - r * .5, gy + r * .8], [gx - r * .7, gy - r * .3]]);
    paintPath(g, p, '#d2c29a', 2.8);
    g.strokeStyle = 'rgba(80,52,24,.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(gx, gy - r * .6); g.lineTo(gx, gy + r * .4); g.stroke();
  }
}

function drawRug(g, rnd) {
  const pts = [[782, 802], [1568, 802], [1702, 1058], [664, 1058]];
  const clip = poly(pts);
  g.save();
  // fringe at the near edge
  for (let x = 674; x <= 1694; x += 12) {
    g.strokeStyle = '#b99c61'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, 1053); g.lineTo(x - 2, 1074); g.stroke();
  }
  paintPath(g, clip, '#3c554f', 7);
  g.clip(clip);
  // border bands
  g.strokeStyle = '#b9a06b'; g.lineWidth = 76; g.stroke(clip);
  g.strokeStyle = '#7c2c28'; g.lineWidth = 26; g.stroke(clip);
  g.strokeStyle = 'rgba(44,26,13,.6)'; g.lineWidth = 4; g.stroke(clip);
  // border diamonds
  const edges = [[782, 802], [1568, 802], [1702, 1058], [664, 1058]];
  for (let s = 0; s < 4; s++) {
    const [x1, y1] = edges[s], [x2, y2] = edges[(s + 1) % 4];
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(len / 52);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      const d = poly([[x, y - 7], [x + 8, y], [x, y + 7], [x - 8, y]]);
      g.fillStyle = i % 2 ? '#d3bb83' : '#5d6f5a'; g.fill(d);
      g.strokeStyle = 'rgba(40,24,12,.5)'; g.lineWidth = 1.4; g.stroke(d);
    }
  }
  // inner field lattice and lozenges
  g.strokeStyle = 'rgba(202,170,104,.42)'; g.lineWidth = 2;
  for (let k = -14; k < 20; k++) {
    g.beginPath(); g.moveTo(700 + k * 64, 780); g.lineTo(700 + k * 64 + 390, 1090); g.stroke();
    g.beginPath(); g.moveTo(700 + k * 64, 780); g.lineTo(700 + k * 64 - 390, 1090); g.stroke();
  }
  for (let yy = 850, row = 0; yy < 1040; yy += 46, row++) {
    for (let xx = 760 + (row % 2 ? 32 : 0); xx < 1600; xx += 64) {
      const d = poly([[xx, yy - 13], [xx + 18, yy], [xx, yy + 13], [xx - 18, yy]]);
      g.fillStyle = row % 2 ? 'rgba(132,52,44,.8)' : 'rgba(196,172,112,.8)'; g.fill(d);
      g.strokeStyle = 'rgba(35,22,12,.45)'; g.lineWidth = 1.5; g.stroke(d);
    }
  }
  // flat matte shadow from table over the back of the rug
  g.fillStyle = 'rgba(30,22,14,.28)'; g.fillRect(780, 802, 860, 120);
  g.restore();
}

function drawBarrel(g, rnd) {
  const cx = 168, by = 958, w = 206, h = 246, top = by - h;
  // flat floor shadow
  g.fillStyle = 'rgba(45,26,14,.26)';
  g.beginPath(); g.ellipse(cx + 14, by + 2, w * .62, 27, 0, 0, 7); g.fill();
  // barrel body (bulging staves)
  const body = smooth([[cx - w * .4, top + 26], [cx - w * .5, top + h * .45], [cx - w * .41, by - 22], [cx - w * .34, by, 1], [cx + w * .34, by, 1], [cx + w * .41, by - 22], [cx + w * .5, top + h * .45], [cx + w * .4, top + 26]]);
  paintPath(g, body, '#7c5130', 7);
  g.save(); g.clip(body);
  // stave seams + grain + palette variation
  for (let i = -5; i <= 5; i++) {
    const x0 = cx + i * w * .085, bulge = i * 7;
    brush(g, [[x0, top + 30], [x0 + bulge * .4, top + h * .5], [x0 + i * 3, by - 4]], 3.6, { color: 'rgba(42,25,12,.48)' });
    if (i % 2 === 0) brush(g, [[x0 + 5, top + 45], [x0 + bulge * .4 + 6, top + h * .45], [x0 + i * 3 + 5, by - 30]], 2.4, { color: 'rgba(238,196,134,.2)' });
  }
  // grisaille right-side shade
  g.fillStyle = 'rgba(48,28,14,.25)'; g.fillRect(cx + w * .24, top, w * .3, h);
  stippleField(g, cx - w * .5, top, cx + w * .5, by, 260, rnd, 'rgba(38,22,11,', .16);
  // iron hoops (matte painted steel)
  for (const hy of [top + h * .22, top + h * .5, top + h * .78]) {
    const p = smooth([[cx - w * .48, hy - 6], [cx, hy - 3], [cx + w * .48, hy - 6], [cx + w * .48, hy + 11], [cx, hy + 14], [cx - w * .48, hy + 11]]);
    paintPath(g, p, '#6d706c', 4);
    g.strokeStyle = 'rgba(238,226,198,.24)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - w * .44, hy); g.lineTo(cx + w * .44, hy - 1); g.stroke();
    for (let k = -3; k <= 3; k++) { paintPath(g, circle(cx + k * w * .13, hy + 5 + Math.abs(k) * .5, 2.6), '#8d8e84', 1.4); }
  }
  g.restore();
  // top ellipse
  paintPath(g, ellipse(cx, top + 18, w * .43, 24), '#5d3c24', 6);
  g.strokeStyle = 'rgba(230,190,132,.22)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(cx - 3, top + 14, w * .35, 16, 0, Math.PI, Math.PI * 2); g.stroke();
  // bung & top stave lines
  paintPath(g, ellipse(cx, top + 18, 16, 9), '#442817', 3);
  g.strokeStyle = 'rgba(30,18,9,.45)'; g.lineWidth = 1.8;
  g.beginPath(); g.moveTo(cx - w * .26, top + 12); g.lineTo(cx - w * .26, top + 37); g.moveTo(cx + w * .16, top + 8); g.lineTo(cx + w * .16, top + 34); g.stroke();
}

function drawBasket(g, rnd) {
  const cx = 342, by = 954, w = 130, h = 82;
  g.fillStyle = 'rgba(45,26,14,.24)'; g.beginPath(); g.ellipse(cx + 6, by + 2, w * .56, 20, 0, 0, 7); g.fill();
  // a couple of loaves peeking out
  for (const [bx, cy, rx, ry, col] of [[306, by - h + 12, 37, 22, '#b47a36'], [358, by - h + 8, 34, 20, '#c28a42']]) {
    const p = smooth([[bx - rx, cy + 6], [bx - rx * .5, cy - ry], [bx + rx * .3, cy - ry * .9], [bx + rx, cy + 2], [bx + rx * .5, cy + ry * .8], [bx - rx * .5, cy + ry * .8]]);
    paintPath(g, p, col, 4.5);
    g.save(); g.clip(p);
    for (let k = 0; k < 3; k++) brush(g, [[bx - rx * .5 + k * 16, cy - ry * .8], [bx - rx * .1 + k * 16, cy + 2], [bx + rx * .2 + k * 16, cy + ry * .7]], 3.4, { color: 'rgba(78,42,15,.45)' });
    g.restore();
  }
  // rim
  paintPath(g, ellipse(cx, by - h + 18, w * .5, 17), '#6a4a28', 5.5);
  // basket body
  const body = smooth([[cx - w * .5, by - h + 18], [cx - w * .42, by - 8], [cx - w * .32, by, 1], [cx + w * .32, by, 1], [cx + w * .42, by - 8], [cx + w * .5, by - h + 18]]);
  paintPath(g, body, '#9a7a45', 6);
  g.save(); g.clip(body);
  // wicker weave: horizontal bands + oblique strokes
  g.strokeStyle = 'rgba(52,32,14,.55)'; g.lineWidth = 3;
  for (let y = by - h + 30; y < by; y += 15) { g.beginPath(); g.moveTo(cx - w * .55, y); g.quadraticCurveTo(cx, y + 10, cx + w * .55, y); g.stroke(); }
  g.strokeStyle = 'rgba(230,192,124,.24)'; g.lineWidth = 2.2;
  for (let i = -6; i <= 6; i++) {
    g.beginPath(); g.moveTo(cx + i * 14, by - h + 22); g.lineTo(cx + i * 11, by - 2); g.stroke();
  }
  g.strokeStyle = 'rgba(48,28,13,.42)'; g.lineWidth = 2.4;
  for (let i = -6; i <= 6; i++) {
    g.beginPath(); g.moveTo(cx + i * 14 - 6, by - h + 24); g.lineTo(cx + i * 11 - 5, by - 4); g.stroke();
  }
  g.restore();
  // handle
  g.strokeStyle = CONTOUR; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - w * .43, by - h + 18); g.bezierCurveTo(cx - w * .34, by - h - 72, cx + w * .34, by - h - 72, cx + w * .43, by - h + 18); g.stroke();
  g.strokeStyle = '#95743f'; g.lineWidth = 9; g.stroke();
}

function drawCabinet(g, rnd) {
  // right foreground oak court cupboard / chest with carved doors
  g.fillStyle = 'rgba(40,24,12,.28)';
  g.beginPath(); g.ellipse(1772, 1022, 200, 32, 0, 0, 7); g.fill();
  // top slab (simple stage perspective)
  const topP = poly([[1602, 682], [1878, 654], [1920, 684], [1640, 710]]);
  paintPath(g, topP, '#6c4729', 6.5);
  g.strokeStyle = 'rgba(238,201,143,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(1614, 685); g.lineTo(1879, 659); g.stroke();
  // body front
  const body = poly([[1640, 710], [1920, 684], [1920, 1012], [1640, 1034]]);
  paintPath(g, body, '#5d3c23', 7);
  // two framed door panels
  for (const [x0, x1] of [[1666, 1772], [1792, 1898]]) {
    const p = poly([[x0, 738], [x1, 730], [x1, 992], [x0, 1000]]);
    paintPath(g, p, '#6b472b', 4.5);
    // inner carved panel
    const ip = poly([[x0 + 14, 760], [x1 - 14, 754], [x1 - 14, 968], [x0 + 14, 976]]);
    paintPath(g, ip, '#624026', 3.4);
    // linenfold / gouge arcs
    g.save(); g.clip(ip);
    for (let k = 0; k < 7; k++) {
      const yy = 778 + k * 28;
      brush(g, [[x0 + 20, yy], [(x0 + x1) / 2, yy + 10], [x1 - 20, yy]], 3, { color: 'rgba(35,20,10,.36)' });
      brush(g, [[x0 + 22, yy + 3], [(x0 + x1) / 2, yy + 13], [x1 - 22, yy + 3]], 1.6, { color: 'rgba(235,195,138,.16)' });
    }
    // central rosette
    const cx = (x0 + x1) / 2, cy = 858;
    paintPath(g, circle(cx, cy, 26), '#55371f', 3.6);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      g.strokeStyle = 'rgba(229,190,131,.26)'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8); g.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); g.stroke();
    }
    paintPath(g, circle(cx, cy, 6), '#8f6a36', 2.4);
    g.restore();
    // iron hinge straps (matte dark metal)
    for (const hy of [790, 930]) {
      rr(g, x0 + 2, hy, 34, 9, '#46423c', 2.4, 3);
      paintPath(g, circle(x0 + 12, hy + 4.5, 3), '#777468', 1.4);
    }
    // handle ring
    g.strokeStyle = '#8f7b42'; g.lineWidth = 3.4;
    g.beginPath(); g.arc(x1 - 20, 878, 9, 0, 7); g.stroke();
    g.fillStyle = '#3f3320'; g.beginPath(); g.arc(x1 - 20, 868, 3.4, 0, 7); g.fill();
  }
  // central stile & lock plate
  rr(g, 1775, 728, 14, 268, '#4e321d', 3.2, 2);
  paintPath(g, circle(1782, 868, 9), '#7b6331', 2.6);
  g.fillStyle = '#2c1910'; g.beginPath(); g.arc(1782, 868, 2.6, 0, 7); g.fill();
  // items on top
  // large olive-green jug
  const jugP = smooth([[1692, 668 - 78], [1726, 668 - 78], [1736, 668 - 48], [1762, 668 - 26], [1752, 668 - 4, 1], [1676, 668 - 4, 1], [1670, 668 - 30], [1690, 668 - 50]]);
  paintPath(g, jugP, '#6b7a48', 5);
  g.save(); g.clip(jugP);
  brush(g, [[1698, 668 - 70], [1688, 668 - 38], [1696, 668 - 10]], 4, { color: 'rgba(40,24,12,.36)' });
  brush(g, [[1720, 668 - 70], [1728, 668 - 40], [1720, 668 - 12]], 3.2, { color: 'rgba(238,215,164,.26)' });
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.arc(1752, 668 - 52, 22, -1.2, 1.25); g.stroke();
  // stacked plates / shallow bowl
  for (let k = 0; k < 3; k++) {
    paintPath(g, ellipse(1832, 666 - k * 8, 52, 11), '#cbb68d', 4);
    g.strokeStyle = 'rgba(120,62,36,.55)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(1832, 666 - k * 8, 38, 7, 0, 0, 7); g.stroke();
  }
  // folded white cloth beneath plates
  const cloth = smooth([[1810, 676], [1858, 672], [1894, 682], [1888, 700], [1848, 706], [1806, 697]]);
  paintPath(g, cloth, '#cfc09a', 4);
  g.strokeStyle = 'rgba(60,38,18,.32)'; g.lineWidth = 2; g.beginPath(); g.moveTo(1818, 686); g.lineTo(1882, 690); g.moveTo(1820, 696); g.lineTo(1880, 699); g.stroke();
}

function drawTable(g, rnd) {
  // flat shadow on floor
  g.fillStyle = 'rgba(42,24,13,.26)';
  g.beginPath(); g.ellipse(1192, 918, 405, 42, 0, 0, 7); g.fill();
  // back legs (visible below cloth)
  rr(g, 868, 826, 26, 100, '#4c301b', 5, 3);
  rr(g, 1494, 808, 24, 92, '#4c301b', 5, 3);
  // table top cloth surface (simple stage perspective)
  const top = smooth([[880, 606, 1], [1466, 586, 1], [1546, 640, 1], [812, 668, 1]]);
  paintPath(g, top, '#d9c7a2', 6);
  g.save(); g.clip(top);
  // hand-painted cloth unevenness
  for (let i = 0; i < 5; i++) {
    brush(g, [[900 + i * 130, 610], [1000 + i * 120, 600 + i * 3], [1160 + i * 100, 642 + i * 2]], 3.2, { color: 'rgba(90,58,30,.18)' });
  }
  g.strokeStyle = 'rgba(90,58,30,.28)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(840, 654); g.lineTo(1512, 626); g.stroke();
  // woven border stripe near front edge
  g.strokeStyle = 'rgba(135,44,38,.75)'; g.lineWidth = 7; g.setLineDash([15, 9]);
  g.beginPath(); g.moveTo(826, 659); g.lineTo(1530, 634); g.stroke(); g.setLineDash([]);
  stippleField(g, 820, 586, 1545, 670, 180, rnd, 'rgba(95,62,30,', .12);
  g.restore();
  // hanging front cloth
  const front = smooth([[812, 668, 1], [1546, 640, 1], [1546, 842, 1], [1430, 850], [1320, 846], [1210, 856], [1090, 850], [988, 860], [886, 852], [812, 862, 1]]);
  paintPath(g, front, '#d2be98', 6);
  g.save(); g.clip(front);
  // vertical drape folds: grisaille + pale highlight
  for (let i = 0; i < 10; i++) {
    const x = 842 + i * 74;
    brush(g, [[x, 666 - i * 2.4], [x - 7, 750], [x + 5, 858]], 6.5, { color: 'rgba(74,48,25,.3)' });
    brush(g, [[x + 11, 670 - i * 2.4], [x + 4, 750], [x + 15, 852]], 2.8, { color: 'rgba(248,235,204,.4)' });
  }
  // woven ruby border band at bottom with small cream stitches
  const band = poly([[812, 806], [1546, 788], [1546, 828], [812, 846]]);
  g.fillStyle = '#8f2f2a'; g.fill(band);
  g.strokeStyle = 'rgba(44,24,12,.55)'; g.lineWidth = 3; g.stroke(band);
  g.strokeStyle = '#d4bb8a'; g.lineWidth = 2.4; g.setLineDash([7, 11]);
  g.beginPath(); g.moveTo(820, 826); g.lineTo(1542, 808); g.stroke(); g.setLineDash([]);
  // fringe
  for (let x = 818; x < 1546; x += 9) {
    const y = 860 - (x - 812) * .028;
    g.strokeStyle = '#b99f6c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 1, y + 10); g.stroke();
  }
  g.restore();
  // visible front leg
  rr(g, 824, 848, 28, 62, '#4c301b', 5, 3);
  rr(g, 1518, 830, 28, 62, '#4c301b', 5, 3);
  // small flat table-edge highlight
  g.strokeStyle = 'rgba(245,228,193,.36)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(824, 671); g.lineTo(1536, 644); g.stroke();

  // ---------- objects on the table ----------
  // unlit brass candlestick at far left
  const cx = 898, cy = 648;
  paintPath(g, ellipse(cx, cy - 3, 28, 8), '#a67e32', 4);
  rr(g, cx - 5, cy - 46, 10, 42, '#b68b38', 3.2, 3);
  paintPath(g, ellipse(cx, cy - 48, 18, 6), '#b68b38', 3.4);
  rr(g, cx - 6, cy - 90, 12, 42, '#d7c59a', 3.2, 3);
  g.strokeStyle = '#3a2413'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy - 90); g.lineTo(cx + 1, cy - 98); g.stroke();

  // ceramic jug
  const jx = 986, jby = 639;
  const jug = smooth([[jx - 24, jby - 94, 1], [jx + 18, jby - 94, 1], [jx + 23, jby - 78], [jx + 40, jby - 48], [jx + 34, jby - 10, 1], [jx - 36, jby - 10, 1], [jx - 40, jby - 50], [jx - 24, jby - 80]]);
  paintPath(g, jug, '#9b4d32', 5);
  g.save(); g.clip(jug);
  brush(g, [[jx - 20, jby - 86], [jx - 30, jby - 46], [jx - 20, jby - 14]], 5.2, { color: 'rgba(44,24,12,.38)' });
  brush(g, [[jx - 2, jby - 82], [jx - 8, jby - 42], [jx, jby - 16]], 3.6, { color: 'rgba(240,208,158,.34)' });
  g.strokeStyle = 'rgba(70,40,18,.45)'; g.lineWidth = 2;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(jx - 32, jby - 54 + k * 10); g.quadraticCurveTo(jx, jby - 46 + k * 10, jx + 32, jby - 54 + k * 10); g.stroke(); }
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 5.2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(jx + 28, jby - 82); g.bezierCurveTo(jx + 64, jby - 84, jx + 64, jby - 30, jx + 34, jby - 28); g.stroke();
  paintPath(g, ellipse(jx - 2, jby - 94, 27, 8), '#8d3f29', 4);
  g.strokeStyle = 'rgba(235,196,142,.25)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(jx - 4, jby - 94, 16, 4, 0, Math.PI, Math.PI * 2); g.stroke();

  // glass goblet (ordinary opaque prop: flat grey-blue + pale opaque strokes)
  const gx = 1110, gby = 649;
  paintPath(g, ellipse(gx, gby - 4, 27, 8), '#7f9aa2', 4.4);
  paintPath(g, poly([[gx - 5, gby - 8], [gx + 5, gby - 8], [gx + 4, gby - 48], [gx - 4, gby - 48]]), '#8ba6ae', 3.8);
  paintPath(g, ellipse(gx, gby - 26, 11, 4), '#7c979f', 2.8);
  const cup = smooth([[gx - 27, gby - 82, 1], [gx + 27, gby - 82, 1], [gx + 23, gby - 58], [gx + 10, gby - 45], [gx - 10, gby - 45], [gx - 23, gby - 58]]);
  paintPath(g, cup, '#8ba7b0', 4.6);
  g.save(); g.clip(cup);
  g.strokeStyle = 'rgba(238,236,218,.52)'; g.lineWidth = 3.6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(gx - 17, gby - 74); g.lineTo(gx - 14, gby - 56); g.stroke();
  g.beginPath(); g.moveTo(gx - 7, gby - 76); g.lineTo(gx - 6, gby - 65); g.stroke();
  g.fillStyle = 'rgba(62,62,54,.22)'; g.fillRect(gx + 10, gby - 84, 20, 42);
  g.restore();
  paintPath(g, ellipse(gx, gby - 82, 28, 8), '#9bb4ba', 4);
  g.strokeStyle = 'rgba(54,58,52,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(gx, gby - 82, 21, 5, 0, 0, 7); g.stroke();

  // bowl of apples
  const bx = 1262, bby = 645;
  const bowl = smooth([[bx - 62, bby - 28, 1], [bx + 62, bby - 28, 1], [bx + 51, bby - 8], [bx + 26, bby], [bx - 26, bby], [bx - 51, bby - 8]]);
  paintPath(g, bowl, '#785031', 5);
  g.save(); g.clip(bowl);
  brush(g, [[bx - 54, bby - 20], [bx - 20, bby + 4], [bx + 38, bby - 8]], 4, { color: 'rgba(40,23,11,.4)' });
  g.restore();
  // apples sitting above rim
  for (const [ax, ay, r, col] of [[bx - 29, bby - 38, 19, '#a52a22'], [bx + 3, bby - 46, 20, '#b23a2a'], [bx + 33, bby - 37, 18, '#6e8435']]) {
    const ap = smooth([[ax - r, ay], [ax - r * .8, ay - r * .8], [ax, ay - r], [ax + r * .8, ay - r * .8], [ax + r, ay], [ax + r * .7, ay + r * .7], [ax, ay + r * .85], [ax - r * .7, ay + r * .7]]);
    paintPath(g, ap, col, 4.4);
    g.save(); g.clip(ap);
    brush(g, [[ax - r * .5, ay - r * .4], [ax - r * .55, ay + r * .1], [ax - r * .3, ay + r * .45]], 2.8, { color: 'rgba(245,218,175,.34)' });
    g.strokeStyle = '#3c2a14'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ax, ay - r); g.quadraticCurveTo(ax + 3, ay - r - 8, ax + 1, ay - r - 12); g.stroke();
    g.fillStyle = '#5d7536'; g.beginPath(); g.ellipse(ax + 8, ay - r - 7, 7, 3, -.5, 0, 7); g.fill();
    g.restore();
  }
  // bowl front rim overlays apple bottoms
  g.strokeStyle = CONTOUR; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(bx - 62, bby - 28); g.quadraticCurveTo(bx, bby - 15, bx + 62, bby - 28); g.stroke();
  g.strokeStyle = 'rgba(235,203,148,.22)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(bx - 54, bby - 24); g.quadraticCurveTo(bx, bby - 12, bx + 54, bby - 24); g.stroke();

  // cheese plate
  const px = 1366, pby = 642;
  paintPath(g, ellipse(px, pby - 5, 54, 15), '#b69b68', 4.2);
  g.strokeStyle = 'rgba(70,42,18,.45)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(px, pby - 5, 42, 10, 0, 0, 7); g.stroke();
  const chTop = poly([[px - 34, pby - 12], [px + 8, pby - 34], [px + 38, pby - 12], [px + 2, pby - 2]]);
  paintPath(g, chTop, '#dfb548', 4.4);
  const chSide = poly([[px - 34, pby - 12], [px + 2, pby - 2], [px + 2, pby - 22], [px - 34, pby - 28]]);
  paintPath(g, chSide, '#c69334', 4.2);
  const chSide2 = poly([[px + 2, pby - 2], [px + 38, pby - 12], [px + 38, pby - 30], [px + 2, pby - 22]]);
  paintPath(g, chSide2, '#b57f2a', 4.2);
  for (const [hx, hy, rx, ry] of [[px - 15, pby - 18, 4, 2.6], [px + 12, pby - 24, 3.2, 2.2], [px + 24, pby - 20, 3.8, 2.4]]) {
    paintPath(g, ellipse(hx, hy, rx, ry), '#8c6522', 1.8);
  }

  // bread board with scored loaf
  const dx = 1466, dby = 635;
  paintPath(g, ellipse(dx, dby - 3, 70, 17), '#6c4528', 4.6);
  g.strokeStyle = 'rgba(238,201,144,.2)'; g.lineWidth = 2; g.beginPath(); g.ellipse(dx - 4, dby - 6, 54, 11, 0, Math.PI, Math.PI * 2); g.stroke();
  const loaf = smooth([[dx - 58, dby - 22], [dx - 44, dby - 46], [dx - 8, dby - 54], [dx + 34, dby - 50], [dx + 58, dby - 32], [dx + 56, dby - 14], [dx + 20, dby - 4], [dx - 22, dby - 6]]);
  paintPath(g, loaf, '#b47a35', 5);
  g.save(); g.clip(loaf);
  for (let k = 0; k < 4; k++) brush(g, [[dx - 40 + k * 24, dby - 48], [dx - 28 + k * 24, dby - 28], [dx - 18 + k * 24, dby - 8]], 4.4, { color: 'rgba(78,42,15,.5)' });
  brush(g, [[dx - 48, dby - 28], [dx - 10, dby - 40], [dx + 30, dby - 38]], 3, { color: 'rgba(240,205,145,.28)' });
  for (let k = 0; k < 12; k++) { g.fillStyle = 'rgba(243,226,184,.5)'; g.beginPath(); g.arc(dx - 44 + rnd() * 92, dby - 46 + rnd() * 30, 1.2, 0, 7); g.fill(); }
  g.restore();
  // knife
  const kp = poly([[1378, 655], [1440, 648], [1444, 656], [1382, 663]]);
  paintPath(g, kp, '#b9c0b6', 3.4);
  rr(g, 1438, 646, 36, 11, '#654226', 3.2, 4);

  // bread crumbs / few fallen dots on cloth
  for (let k = 0; k < 10; k++) { g.fillStyle = 'rgba(104,68,32,.42)'; g.beginPath(); g.arc(1420 + rnd() * 80, 648 + rnd() * 10, 1 + rnd() * 1.3, 0, 7); g.fill(); }
}

export function drawRoom(g, P, W, H, drawKnight, POSE) {
  const rnd = mulberry(20261231);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);

  // room shell
  stoneWallBack(g, 220, 90, 1700, 790, rnd);
  sideWall(g, -1, rnd);
  sideWall(g, 1, rnd);
  ceiling(g, rnd);
  floor(g, rnd);
  backWainscot(g, rnd);

  // wall dressings
  drawTapestry(g, rnd);
  drawWindow(g, rnd);
  drawShield(g, 962, 270, 124, 168);
  drawShelf(g, rnd);

  // hanging herb / garlic string on the left wall
  g.strokeStyle = '#57452a'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(240, 168); g.lineTo(240, 236); g.stroke();
  for (const [gx, gy, r] of [[231, 246, 11], [248, 250, 10], [238, 264, 10], [250, 270, 9]]) {
    const p = smooth([[gx, gy - r], [gx + r * .7, gy - r * .3], [gx + r * .5, gy + r * .8], [gx, gy + r], [gx - r * .5, gy + r * .8], [gx - r * .7, gy - r * .3]]);
    paintPath(g, p, '#cdba90', 2.8);
    g.strokeStyle = 'rgba(78,50,22,.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(gx, gy - r * .6); g.lineTo(gx, gy + r * .4); g.stroke();
  }

  // floor coverings & furniture
  drawRug(g, rnd);
  drawBarrel(g, rnd);
  drawBasket(g, rnd);
  drawCabinet(g, rnd);
  drawTable(g, rnd);

  // figures: two medieval little people facing each other near the table
  const D = Math.PI / 180;
  // flat painted ground shadows
  for (const [sx, sy, rx, ry] of [[412, 938, 98, 24], [738, 957, 94, 23]]) {
    g.fillStyle = 'rgba(46,27,14,.28)';
    g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, 7); g.fill();
  }
  const psL = 1.22, psR = 1.18;
  const poseL = { ...POSE.walkA, face: 'wonder', lean: -2 * D, sF: 18 * D, eF: -58 * D };
  const poseR = { ...POSE.stand, face: 'resolute', lean: -1 * D, sF: -34 * D, eF: -72 * D, sB: -24 * D, eB: -66 * D };
  let baseL = new DOMMatrix().translate(410, 936 - 182 * psL).scale(psL);
  P.setTransform(baseL); drawKnight(P, baseL, poseL, { id: 500 });
  let baseR = new DOMMatrix().translate(744, 955 - 182 * psR).scale(-psR, psR);
  P.setTransform(baseR); drawKnight(P, baseR, poseR, { id: 700 });
  P.setTransform(new DOMMatrix());

  // gentle dark vignette? No — keep even manuscript-like illumination; nothing added.
}
