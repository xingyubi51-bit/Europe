// buildings.js — medieval architectural cut-outs in the Medieval Figures matte tempera style.
// Exports drawBuilding(g, kind, cx, groundY, scale, opts).
// kinds: timberHouse | cottage | stoneTower | townGate | marketHall
// (cx, groundY) is the centre of the building's base; scale 1 ≈ 230–330 px wide, 260–340 px tall.

import { COL, CONTOUR, brush, smooth, poly, circle, ellipse } from './medieval-core.js';
import { drawBanner, drawEmblem } from './banners.js';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const INK_SOFT = 'rgba(44,26,12,.46)';
const INK_LINE = 'rgba(44,26,12,.62)';

function outline(g, path, lw = 4) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = CONTOUR; g.lineWidth = lw; g.stroke(path); g.restore();
}
function fillPaint(g, path, fill, lw = 4) {
  g.fillStyle = fill; g.fill(path);
  if (lw) outline(g, path, lw);
}
function rectPath(x, y, w, h) { const p = new Path2D(); p.rect(x, y, w, h); return p; }
function archPath(cx, bottom, w, h) {
  const r = w / 2, spring = bottom - h + r;
  const p = new Path2D(); p.moveTo(cx - r, bottom); p.lineTo(cx - r, spring);
  p.arc(cx, spring, r, Math.PI, 0, false); p.lineTo(cx + r, bottom); p.closePath(); return p;
}
function stipple(g, x0, y0, x1, y1, n, rnd, dark = 'rgba(56,32,14,', light = 'rgba(255,243,214,') {
  for (let k = 0; k < n; k++) {
    g.fillStyle = rnd() < .58 ? `${dark}${(.06 + rnd() * .13).toFixed(3)})` : `${light}${(.05 + rnd() * .10).toFixed(3)})`;
    g.beginPath(); g.arc(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), .5 + rnd() * 1.4, 0, 7); g.fill();
  }
}

// Coursed rubble / ashlar masonry clipped inside any path. The caller draws the contour.
function masonry(g, path, x0, y0, x1, y1, color, rnd, o = {}) {
  const course = o.course || 21, block = o.block || 34, lw = o.lw || 1.25;
  g.save();
  g.fillStyle = color; g.fill(path);
  g.clip(path);
  // Broad hand-mixed flat blocks.
  let row = 0;
  for (let y = y0; y < y1 + course; y += course, row++) {
    const off = (row & 1) ? block * .5 : 0;
    g.strokeStyle = INK_SOFT; g.lineWidth = lw; g.beginPath();
    const wy = y + (rnd() - .5) * 2.2; g.moveTo(x0 - 4, wy);
    for (let x = x0; x <= x1 + block; x += block * .5) g.lineTo(x, wy + (rnd() - .5) * 1.6);
    g.stroke();
    for (let x = x0 - block + off; x < x1 + block; x += block) {
      const bx = x + (rnd() - .5) * 3;
      if (rnd() < .45) {
        g.fillStyle = rnd() < .5 ? 'rgba(52,30,14,.10)' : 'rgba(255,244,216,.12)';
        g.fillRect(bx + 1, y + 1, block - 2 + (rnd() - .5) * 4, course - 2);
      }
      g.strokeStyle = 'rgba(44,26,12,.34)'; g.lineWidth = lw * .9;
      g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + (rnd() - .5) * 2, y + course); g.stroke();
    }
    // tiny tooling marks
    for (let k = 0; k < 5; k++) {
      const sx = x0 + rnd() * (x1 - x0), sy = y + 3 + rnd() * (course - 6);
      g.strokeStyle = 'rgba(44,26,12,.16)'; g.lineWidth = .8;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 4 + rnd() * 6, sy + (rnd() - .5) * 3); g.stroke();
    }
  }
  // Flat hand-painted side shade, not a lighting gradient.
  if (o.shadeSide !== false) { g.fillStyle = 'rgba(48,28,12,.11)'; g.fillRect(x0, y0, (x1 - x0) * .18, y1 - y0); }
  stipple(g, x0, y0, x1, y1, Math.min(520, (x1 - x0) * (y1 - y0) / 95), rnd);
  g.restore();
}

function plaster(g, path, color, rnd, x0, y0, x1, y1) {
  g.save(); g.fillStyle = color; g.fill(path); g.clip(path);
  // Static patchy lime wash.
  for (let k = 0; k < 7; k++) {
    g.fillStyle = rnd() < .5 ? 'rgba(90,58,30,.055)' : 'rgba(255,244,220,.10)';
    const px = x0 + rnd() * (x1 - x0), py = y0 + rnd() * (y1 - y0), rx = 18 + rnd() * 36, ry = 12 + rnd() * 26;
    g.beginPath(); g.ellipse(px, py, rx, ry, rnd() * 3, 0, 7); g.fill();
  }
  stipple(g, x0, y0, x1, y1, Math.min(260, (x1 - x0) * (y1 - y0) / 210), rnd);
  // A couple of fine cracks.
  g.strokeStyle = 'rgba(52,30,14,.32)'; g.lineWidth = 1;
  for (let k = 0; k < 3; k++) {
    let cx = x0 + rnd() * (x1 - x0), cy = y0 + rnd() * (y1 - y0);
    g.beginPath(); g.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) { cx += (rnd() - .5) * 12; cy += 5 + rnd() * 8; g.lineTo(cx, cy); }
    g.stroke();
  }
  g.restore();
}

function beam(g, x0, y0, x1, y1, w = 10, o = {}) {
  const color = o.color || '#694323';
  g.save(); g.lineCap = 'round';
  g.strokeStyle = CONTOUR; g.lineWidth = w + 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = 'rgba(42,24,10,.40)'; g.lineWidth = Math.max(1, w * .14);
  g.beginPath(); g.moveTo(x0 + 1.5, y0 + w * .2); g.lineTo(x1 + 1.5, y1 + w * .2); g.stroke();
  g.strokeStyle = 'rgba(236,193,132,.24)'; g.lineWidth = Math.max(1, w * .12);
  g.beginPath(); g.moveTo(x0, y0 - w * .22); g.lineTo(x1, y1 - w * .22); g.stroke();
  g.restore();
}
function beamPath(g, pts, w = 9, o = {}) { for (let i = 0; i < pts.length - 1; i++) beam(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, o); }
function woodDoor(g, path, x, y, w, h, rnd, o = {}) {
  const wood = o.wood || '#6d4626';
  fillPaint(g, path, wood, 3.6);
  g.save(); g.clip(path);
  const planks = Math.max(3, Math.round(w / 12));
  for (let i = 1; i < planks; i++) {
    const lx = x + w * i / planks;
    g.strokeStyle = 'rgba(38,22,10,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx + (rnd() - .5) * 2, y + h); g.stroke();
    g.strokeStyle = 'rgba(236,193,132,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx + 2.2, y + 3); g.lineTo(lx + 2.2, y + h - 3); g.stroke();
  }
  for (let k = 0; k < w * .3; k++) { const sy = y + rnd() * h; g.strokeStyle = 'rgba(42,24,10,.22)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x + 3 + rnd() * w * .2, sy); g.lineTo(x + w * (.68 + rnd() * .28), sy + (rnd() - .5) * 3); g.stroke(); }
  if (o.iron !== false) {
    for (const yy of [y + h * .22, y + h * .72]) {
      g.strokeStyle = CONTOUR; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
      g.strokeStyle = '#7b8077'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 2, yy - .4); g.lineTo(x + w - 2, yy - .4); g.stroke();
      g.fillStyle = '#4c4a40'; for (let k = 4; k < w; k += 10) { g.beginPath(); g.arc(x + k, yy, 1.6, 0, 7); g.fill(); }
    }
  }
  g.restore();
  if (o.ring !== false) {
    const rx = x + w * .74, ry = y + h * .52;
    g.strokeStyle = CONTOUR; g.lineWidth = 4; g.beginPath(); g.arc(rx, ry, 4.6, 0, 7); g.stroke();
    g.strokeStyle = COL.gold; g.lineWidth = 1.7; g.beginPath(); g.arc(rx, ry, 4.6, 0, 7); g.stroke();
  }
  outline(g, path, 3.8);
}

function windowOpening(g, x, y, w, h, o = {}) {
  const frame = o.frame || '#694323', glass = o.glass || '#88a5ae';
  // wooden surround
  const outer = rectPath(x - 4, y - 4, w + 8, h + 8);
  fillPaint(g, outer, frame, 3.5);
  const inner = rectPath(x, y, w, h);
  g.fillStyle = glass; g.fill(inner);
  g.save(); g.clip(inner);
  // flat matte glass panes + static pale strokes, no glow
  g.fillStyle = 'rgba(255,244,216,.14)'; g.fillRect(x, y, w * .33, h);
  g.fillStyle = 'rgba(40,56,64,.12)'; g.fillRect(x + w * .66, y, w * .34, h);
  g.strokeStyle = 'rgba(244,238,208,.42)'; g.lineWidth = 1.7;
  g.beginPath(); g.moveTo(x + w * .16, y + h * .26); g.lineTo(x + w * .34, y + h * .12); g.stroke();
  g.beginPath(); g.moveTo(x + w * .20, y + h * .34); g.lineTo(x + w * .30, y + h * .24); g.stroke();
  g.restore();
  // wooden mullions
  const bar = o.bar || Math.max(2.4, Math.min(w, h) * .065);
  g.strokeStyle = frame; g.lineWidth = bar; g.lineCap = 'butt';
  g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
  g.strokeStyle = 'rgba(38,22,10,.45)'; g.lineWidth = Math.max(.8, bar * .3);
  g.beginPath(); g.moveTo(x + w / 2 + bar * .36, y); g.lineTo(x + w / 2 + bar * .36, y + h); g.stroke();
  outline(g, inner, 2.5);
  outline(g, outer, 3.4);
  if (o.shutters) {
    const sw = w * .42;
    for (const side of [-1, 1]) {
      const sx = side < 0 ? x - 4 - sw : x + w + 4;
      const sp = rectPath(sx, y - 3, sw, h + 6);
      fillPaint(g, sp, o.shutterColor || '#7c5129', 3);
      g.save(); g.clip(sp);
      for (let yy = y + 5; yy < y + h; yy += 8) { g.strokeStyle = 'rgba(42,24,10,.38)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(sx + 2, yy); g.lineTo(sx + sw - 2, yy); g.stroke(); }
      g.strokeStyle = 'rgba(236,193,132,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx + 3, y); g.lineTo(sx + 3, y + h); g.stroke();
      g.restore();
      g.strokeStyle = CONTOUR; g.lineWidth = 2.3; g.beginPath(); g.moveTo(side < 0 ? sx + sw : sx, y + h * .24); g.lineTo(side < 0 ? x - 3 : x + w + 3, y + h * .24); g.stroke();
      g.beginPath(); g.moveTo(side < 0 ? sx + sw : sx, y + h * .78); g.lineTo(side < 0 ? x - 3 : x + w + 3, y + h * .78); g.stroke();
    }
  }
  if (o.flowerBox) {
    const by = y + h + 4;
    const box = rectPath(x - 5, by, w + 10, 12);
    fillPaint(g, box, '#6b4524', 2.8);
    for (let k = 0; k < 9; k++) {
      const fx = x + 2 + k * (w - 4) / 8, fy = by - 2 + (k % 2) * 3;
      g.strokeStyle = 'rgba(44,64,26,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, by + 2); g.quadraticCurveTo(fx - 3, fy - 5, fx + (k % 2 ? 4 : -4), fy - 8); g.stroke();
      g.fillStyle = k % 3 === 0 ? COL.ruby : (k % 3 === 1 ? COL.gold : COL.white);
      g.beginPath(); g.arc(fx + (k % 2 ? 4 : -4), fy - 8, 2.6, 0, 7); g.fill(); g.strokeStyle = CONTOUR; g.lineWidth = 1.1; g.stroke();
    }
  }
}

function tileRoof(g, path, bounds, base, rnd, o = {}) {
  const { x0, y0, x1, y1 } = bounds;
  const tileW = o.tileW || 17, rowH = o.rowH || 13;
  g.save(); g.fillStyle = base; g.fill(path); g.clip(path);
  // rows of round clay tiles
  let row = 0;
  for (let y = y0; y < y1 + rowH; y += rowH, row++) {
    for (let x = x0 - tileW + (row & 1 ? tileW * .5 : 0); x < x1 + tileW; x += tileW) {
      const tone = rnd();
      g.fillStyle = tone < .32 ? 'rgba(56,28,14,.18)' : (tone > .7 ? 'rgba(255,214,160,.16)' : 'rgba(0,0,0,0)');
      const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + tileW - 1, y); p.lineTo(x + tileW - 2, y + rowH - 3);
      p.quadraticCurveTo(x + tileW * .5, y + rowH + 2, x + 2, y + rowH - 3); p.closePath();
      if (tone < .32 || tone > .7) g.fill(p);
      g.strokeStyle = 'rgba(44,24,12,.54)'; g.lineWidth = 1.25; g.stroke(p);
    }
  }
  g.fillStyle = 'rgba(48,26,12,.10)'; g.fillRect(x0, y0, (x1 - x0) * .16, y1 - y0);
  stipple(g, x0, y0, x1, y1, 90, rnd);
  g.restore();
  outline(g, path, 4.2);
}

function thatchRoof(g, path, bounds, rnd) {
  const { x0, y0, x1, y1 } = bounds;
  g.save(); g.fillStyle = '#b89345'; g.fill(path); g.clip(path);
  // layered matte straw courses
  for (let y = y0 + 12; y < y1 + 26; y += 19) {
    g.strokeStyle = 'rgba(62,38,16,.36)'; g.lineWidth = 2; g.beginPath();
    for (let x = x0 - 8; x <= x1 + 8; x += 8) { const yy = y + (rnd() - .5) * 4; x === x0 - 8 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
    g.strokeStyle = 'rgba(248,218,150,.32)'; g.lineWidth = 2.2; g.beginPath();
    for (let x = x0 - 8; x <= x1 + 8; x += 10) { const yy = y - 4 + (rnd() - .5) * 5; x === x0 - 8 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
  }
  for (let k = 0; k < (x1 - x0) * .9; k++) {
    const sx = x0 + rnd() * (x1 - x0), sy = y0 + rnd() * (y1 - y0), len = 12 + rnd() * 18;
    g.strokeStyle = rnd() < .55 ? 'rgba(60,38,14,.34)' : 'rgba(250,223,158,.36)'; g.lineWidth = .9 + rnd() * .9;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - .5) * 8, sy + len); g.stroke();
  }
  // eave fringe: short hanging straw ends
  g.strokeStyle = 'rgba(66,40,14,.55)'; g.lineWidth = 1.6;
  for (let x = x0 + 4; x < x1; x += 6) { g.beginPath(); g.moveTo(x, y1 - 6); g.lineTo(x - 2 + rnd() * 4, y1 + 3 + rnd() * 4); g.stroke(); }
  g.restore();
  outline(g, path, 4.3);
}

function grassTufts(g, x0, x1, y, rnd, n = 12) {
  for (let k = 0; k < n; k++) {
    const gx = x0 + rnd() * (x1 - x0);
    g.strokeStyle = rnd() < .5 ? '#4f6b24' : '#6b7a22'; g.lineWidth = 1.8; g.lineCap = 'round';
    for (let b = -1; b <= 1; b++) { g.beginPath(); g.moveTo(gx, y); g.quadraticCurveTo(gx + b * 4, y - 6, gx + b * 7, y - 11 - rnd() * 4); g.stroke(); }
  }
}
function shadow(g, rx = 130) { g.fillStyle = 'rgba(46,27,14,.24)'; g.beginPath(); g.ellipse(0, 2, rx, 15, 0, 0, 7); g.fill(); }
function wallShield(g, cx, cy, w, h, base, trim, emblem) {
  const p = smooth([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w * .46, cy + h * .1], [cx, cy + h * .55, 1], [cx - w * .46, cy + h * .1]], true, .16);
  fillPaint(g, p, base, 3.2);
  g.save(); g.clip(p); g.strokeStyle = trim; g.lineWidth = Math.max(3, w * .12); g.stroke(p); g.restore();
  drawEmblem(g, emblem, cx, cy - h * .02, w * .25, { color: trim, ink: base, lw: 1.8 });
}

function drawTimberHouse(g, rnd) {
  shadow(g, 134);
  // stone plinth
  const plinth = rectPath(-112, -20, 224, 20);
  masonry(g, plinth, -112, -20, 112, 0, '#a89b82', rnd, { course: 13, block: 36 });
  outline(g, plinth, 3.8);
  // ground floor plaster
  const gf = rectPath(-106, -152, 212, 134);
  plaster(g, gf, '#d2c19d', rnd, -106, -152, 106, -18);
  outline(g, gf, 4);
  // ground timber frame
  beam(g, -106, -150, -106, -18, 12); beam(g, 106, -150, 106, -18, 12);
  beam(g, -102, -150, 102, -150, 12); beam(g, -102, -24, 102, -24, 10);
  beam(g, -92, -146, -62, -92, 8, { color: '#5e3b1e' });
  beam(g, 92, -146, 60, -92, 8, { color: '#5e3b1e' });
  beam(g, -38, -146, -38, -26, 8); beam(g, 38, -146, 38, -26, 8);
  // door
  const door = archPath(-64, -18, 46, 84);
  woodDoor(g, door, -87, -18, 46, 84, rnd);
  // door stone step
  const step = rectPath(-94, -6, 72, 8); masonry(g, step, -94, -6, -22, 2, '#ada089', rnd, { course: 8, block: 22 }); outline(g, step, 3);
  // ground floor window with shutters + flower box
  windowOpening(g, 46, -112, 52, 50, { shutters: true, flowerBox: true });
  // flower box brackets
  g.strokeStyle = CONTOUR; g.lineWidth = 2.4; g.beginPath(); g.moveTo(52, -56); g.lineTo(52, -46); g.moveTo(92, -56); g.lineTo(92, -46); g.stroke();
  // upper jetty
  const upper = rectPath(-122, -238, 244, 88);
  plaster(g, upper, '#d9caa8', rnd, -122, -238, 122, -150);
  outline(g, upper, 4);
  // jetty beam and little corbels
  beam(g, -128, -155, 128, -155, 13, { color: '#66401f' });
  for (const bx of [-92, -46, 0, 46, 92]) { const c = poly([[bx - 5, -148], [bx + 5, -148], [bx + 4, -136], [bx - 4, -136]]); fillPaint(g, c, '#6e4724', 2.8); }
  // upper timbering
  for (const px of [-122, 122]) beam(g, px, -236, px, -150, 12);
  beam(g, -116, -230, 116, -230, 10);
  for (const px of [-42, 42]) beam(g, px, -230, px, -155, 8);
  beam(g, 66, -230, 112, -158, 8, { color: '#5f3c1f' });
  beam(g, -66, -230, -112, -158, 8, { color: '#5f3c1f' });
  beam(g, -36, -230, -8, -158, 7, { color: '#5f3c1f' });
  beam(g, 36, -230, 8, -158, 7, { color: '#5f3c1f' });
  windowOpening(g, -88, -212, 42, 42, { shutters: false });
  windowOpening(g, 46, -212, 42, 42, { shutters: false, flowerBox: true });
  // roof (eave-side trapezoid with clay tiles)
  const roof = poly([[-146, -234], [146, -234], [94, -332], [-94, -332]]);
  tileRoof(g, roof, { x0: -146, y0: -334, x1: 146, y1: -232 }, '#a8482a', rnd, { tileW: 18, rowH: 14 });
  // roof eaves board and ridge
  beam(g, -146, -236, 146, -236, 8, { color: '#5f3b1d' });
  beam(g, -96, -330, 96, -330, 9, { color: '#5f3b1d' });
  // roof shading at right slope edge
  g.strokeStyle = 'rgba(44,24,12,.35)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(144, -238); g.lineTo(92, -330); g.stroke();
  // chimney
  const chim = rectPath(56, -336, 30, 64); masonry(g, chim, 56, -336, 86, -272, '#b3a58c', rnd, { course: 12, block: 15 }); outline(g, chim, 3.6);
  const cap = rectPath(51, -342, 40, 9); fillPaint(g, cap, '#8e806a', 3);
  // wall vines near the left door
  g.strokeStyle = '#4f6b24'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-104, -20); g.bezierCurveTo(-94, -48, -106, -72, -94, -100); g.stroke();
  for (const [lx, ly, ang] of [[-98, -38, -.7], [-101, -56, .6], [-97, -78, -.8], [-93, -94, .5]]) {
    const leaf = ellipse(lx + (ang < 0 ? 8 : -8), ly, 7.5, 4.2, ang);
    fillPaint(g, leaf, '#58742a', 1.8);
  }
  grassTufts(g, -124, -114, 1, rnd, 4); grassTufts(g, 112, 130, 1, rnd, 3);
}

function drawCottage(g, rnd) {
  shadow(g, 122);
  // stone footing
  const foot = rectPath(-96, -18, 192, 18);
  masonry(g, foot, -96, -18, 96, 0, '#a69a82', rnd, { course: 13, block: 27 });
  outline(g, foot, 3.8);
  // wattle-and-daub wall, slightly bowed
  const wall = smooth([[-90, -18, 1], [-88, -112, 1], [-50, -116], [0, -112], [60, -116], [90, -114, 1], [94, -18, 1]], true, .17);
  plaster(g, wall, '#d6c8aa', rnd, -94, -118, 94, -18);
  outline(g, wall, 4);
  // timber frame: corner posts, sill, tie-beam, a brace
  beam(g, -89, -112, -90, -18, 10); beam(g, 89, -114, 92, -18, 10);
  beam(g, -90, -110, 90, -112, 10); beam(g, -92, -24, 92, -24, 8);
  beamPath(g, [[-72, -108], [-42, -26]], 7, { color: '#5f3b1e' });
  beamPath(g, [[62, -108], [44, -26]], 7, { color: '#5f3b1e' });
  // door
  const door = archPath(-52, -18, 38, 68);
  woodDoor(g, door, -71, -18, 38, 68, rnd);
  // window
  windowOpening(g, 10, -92, 40, 38, { shutters: true, shutterColor: '#76502b' });
  // little flowerpot on sill
  const pot = poly([[24, -54], [38, -54], [35, -43], [27, -43]]); fillPaint(g, pot, '#a35f3b', 2.4);
  g.strokeStyle = '#4f6b24'; g.lineWidth = 2; g.lineCap = 'round';
  for (const dx of [-3, 0, 3]) { g.beginPath(); g.moveTo(31 + dx, -54); g.quadraticCurveTo(31 + dx * 2, -62, 31 + dx * 2.6, -67); g.stroke(); }
  // thatched roof: thick, slack, rounded
  const roof = smooth([[-122, -106, 1], [-98, -162], [-56, -210], [-8, -234], [48, -224], [92, -182], [120, -104, 1], [96, -96], [52, -100], [0, -94], [-54, -100], [-96, -96]], true, .36);
  thatchRoof(g, roof, { x0: -122, y0: -234, x1: 120, y1: -94 }, rnd);
  // ridge straw rope
  g.save(); g.strokeStyle = CONTOUR; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -228); g.quadraticCurveTo(10, -236, 42, -224); g.stroke();
  g.strokeStyle = '#8f6f35'; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, -228); g.quadraticCurveTo(10, -236, 42, -224); g.stroke(); g.restore();
  for (let x = -18; x < 38; x += 8) { g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, -233); g.lineTo(x + 4, -224); g.stroke(); }
  // stubby chimney
  const chim = rectPath(42, -224, 24, 40); masonry(g, chim, 42, -224, 66, -184, '#ad9f87', rnd, { course: 10, block: 12 }); outline(g, chim, 3.3);
  const cap = rectPath(38, -229, 32, 7); fillPaint(g, cap, '#8e806a', 2.6);
  // vines on right
  g.strokeStyle = '#4f6b24'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(89, -20); g.bezierCurveTo(78, -46, 92, -58, 82, -86); g.stroke();
  for (const [lx, ly, ang] of [[84, -36, .6], [86, -52, -.6], [83, -70, .7]]) fillPaint(g, ellipse(lx, ly, 7, 4, ang), '#58742a', 1.8);
  grassTufts(g, -112, -98, 1, rnd, 4); grassTufts(g, 94, 116, 1, rnd, 5);
}

function drawStoneTower(g, rnd) {
  shadow(g, 94);
  // body
  const body = poly([[-78, 0], [-70, -256], [70, -256], [78, 0]]);
  masonry(g, body, -80, -258, 80, 0, '#b5ab94', rnd, { course: 22, block: 30 });
  outline(g, body, 4.2);
  // quoins at corners
  for (const side of [-1, 1]) {
    for (let i = 0, y = -246; y < -6; y += 24, i++) {
      const w = i & 1 ? 15 : 11, x = side < 0 ? -76 + (i & 1 ? 2 : 0) : 76 - w - (i & 1 ? 2 : 0);
      const q = rectPath(x, y, w, 21); fillPaint(g, q, i & 1 ? '#c1b69e' : '#aa9f87', 2.1);
    }
  }
  // plinth
  const plinth = poly([[-84, 0], [-80, -26], [80, -26], [84, 0]]);
  masonry(g, plinth, -84, -26, 84, 0, '#a29780', rnd, { course: 13, block: 26 }); outline(g, plinth, 3.8);
  // corbels under parapet
  for (let x = -64; x <= 64; x += 21) { const c = poly([[x - 6, -252], [x + 6, -252], [x + 4, -264], [x - 4, -264]]); fillPaint(g, c, '#9c917a', 2.3); }
  // parapet and merlons
  const par = rectPath(-70, -282, 140, 22); masonry(g, par, -70, -282, 70, -260, '#b3a891', rnd, { course: 11, block: 18 }); outline(g, par, 3.6);
  for (const mx of [-70, -36, -2, 32]) {
    const mer = rectPath(mx, -302, 28, 22); masonry(g, mer, mx, -302, mx + 28, -280, '#b9ae96', rnd, { course: 11, block: 14 }); outline(g, mer, 3.4);
  }
  // arrow slits with stone surround
  for (const [sx, sy] of [[-26, -206], [26, -146], [-20, -86]]) {
    const sur = rectPath(sx - 8, sy - 4, 16, 40); fillPaint(g, sur, '#a69b84', 2.5);
    const sl = rectPath(sx - 3.2, sy, 6.4, 32); fillPaint(g, sl, '#302318', 1.8);
    g.strokeStyle = '#3a2a1c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(sx - 8, sy + 14); g.lineTo(sx + 8, sy + 14); g.stroke();
  }
  // door with stone voussoirs
  const d = archPath(0, -8, 46, 70);
  fillPaint(g, archPath(0, -8, 62, 82), '#b0a48c', 3.2);
  woodDoor(g, d, -23, -8, 46, 70, rnd);
  // arch voussoirs
  for (let i = 0; i < 7; i++) {
    const a0 = Math.PI + i * Math.PI / 7, a1 = a0 + Math.PI / 7;
    const p = new Path2D(); p.arc(0, -54, 31, a0, a1); p.arc(0, -54, 24, a1, a0, true); p.closePath();
    fillPaint(g, p, i & 1 ? '#c2b79f' : '#ada28a', 1.7);
  }
  // steps
  for (let i = 0; i < 2; i++) { const st = rectPath(-34 - i * 8, -8 + i * 4, 68 + i * 16, 5); fillPaint(g, st, i ? '#b7ab92' : '#c2b79f', 2.6); }
  // small dark windows upper
  for (const [wx, wy] of [[-16, -232], [22, -230]]) { const w = rectPath(wx, wy, 10, 18); fillPaint(g, w, '#2f2318', 2.2); g.strokeStyle = '#72512c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(wx + 5, wy); g.lineTo(wx + 5, wy + 18); g.stroke(); }
  // flagpole + pennant
  beam(g, 0, -300, 0, -372, 6, { color: '#5f3b1d' });
  const pen = smooth([[3, -368, 1], [58, -355], [84, -342, 1], [54, -332], [3, -324, 1]], true, .25);
  fillPaint(g, pen, COL.ruby, 3.2);
  g.save(); g.clip(pen); g.fillStyle = COL.gold; g.fillRect(24, -372, 10, 60); g.restore();
  g.fillStyle = COL.gold; g.strokeStyle = CONTOUR; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -374, 5, 0, 7); g.fill(); g.stroke();
  // ivy + bush at base
  g.strokeStyle = '#4f6b24'; g.lineWidth = 3.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-78, -4); g.bezierCurveTo(-62, -26, -78, -48, -62, -70); g.stroke();
  for (const [lx, ly, a] of [[-70, -16, -.7], [-70, -34, .5], [-67, -50, -.5], [-62, -64, .5]]) fillPaint(g, ellipse(lx, ly, 9, 5, a), '#58742a', 2);
  grassTufts(g, -96, -82, 1, rnd, 5); grassTufts(g, 78, 98, 1, rnd, 5);
  // small barrel by the door
  const bar = rectPath(36, -30, 22, 28); masonry(g, bar, 36, -30, 58, -2, '#7b512b', rnd, { course: 7, block: 22, shadeSide: false, lw: 1 }); outline(g, bar, 3);
  for (const yy of [-24, -9]) { g.strokeStyle = '#a8b0a5'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(35, yy); g.lineTo(59, yy); g.stroke(); g.strokeStyle = CONTOUR; g.lineWidth = .9; g.stroke(); }
}

function drawTownGate(g, rnd) {
  shadow(g, 196);
  // curtain wall
  const wall = rectPath(-188, -132, 376, 132);
  masonry(g, wall, -188, -132, 188, 0, '#b4a991', rnd, { course: 21, block: 34 });
  outline(g, wall, 4.2);
  for (let x = -188; x < 182; x += 36) {
    const mer = rectPath(x, -152, 22, 22); masonry(g, mer, x, -152, x + 22, -130, '#bcb19a', rnd, { course: 11, block: 11 }); outline(g, mer, 3.2);
  }
  // wall walk shadow line
  g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-186, -128); g.lineTo(186, -128); g.stroke();

  // flanking round towers with conical roofs
  for (const side of [-1, 1]) {
    const tx = side * 148;
    const tower = rectPath(tx - 34, -184, 68, 184);
    masonry(g, tower, tx - 34, -184, tx + 34, 0, '#b8ad95', rnd, { course: 20, block: 24 });
    outline(g, tower, 4);
    for (const sx of [-26, 24]) { const sl = rectPath(tx + sx, -126, 5, 36); fillPaint(g, sl, '#312418', 1.8); }
    // corbel band
    const band = rectPath(tx - 38, -192, 76, 12); fillPaint(g, band, '#9e927a', 3.2);
    // conical roof
    const cone = smooth([[tx - 42, -190, 1], [tx - 10, -228], [tx, -252, 1], [tx + 12, -226], [tx + 42, -190, 1]], true, .25);
    tileRoof(g, cone, { x0: tx - 46, y0: -254, x1: tx + 46, y1: -188 }, '#9a3c28', rnd, { tileW: 13, rowH: 10 });
    // finial
    g.strokeStyle = CONTOUR; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, -250); g.lineTo(tx, -266); g.stroke();
    g.strokeStyle = COL.gold; g.lineWidth = 2.2; g.beginPath(); g.moveTo(tx, -250); g.lineTo(tx, -266); g.stroke();
  }

  // central gatehouse
  const gh = rectPath(-64, -240, 128, 240);
  masonry(g, gh, -64, -240, 64, 0, '#bdb199', rnd, { course: 21, block: 27 });
  outline(g, gh, 4.2);
  // corner quoins
  for (const side of [-1, 1]) for (let i = 0, y = -232; y < -8; y += 23, i++) {
    const w = i & 1 ? 14 : 10, x = side < 0 ? -62 : 62 - w;
    const q = rectPath(x, y, w, 20); fillPaint(g, q, i & 1 ? '#c9bea5' : '#b0a48c', 2);
  }
  // gatehouse corbels and parapet
  for (let x = -54; x <= 54; x += 18) { const c = poly([[x - 5, -238], [x + 5, -238], [x + 3.5, -250], [x - 3.5, -250]]); fillPaint(g, c, '#a0957d', 2.2); }
  const gp = rectPath(-64, -270, 128, 20); masonry(g, gp, -64, -270, 64, -250, '#bcb199', rnd, { course: 10, block: 16 }); outline(g, gp, 3.4);
  for (const mx of [-64, -32, 0, 32]) { const mer = rectPath(mx, -290, 28, 22); masonry(g, mer, mx, -290, mx + 28, -268, '#c0b59d', rnd, { course: 11, block: 14 }); outline(g, mer, 3.2); }

  // arched gateway: voussoirs first, then dark opening
  for (let i = 0; i < 9; i++) {
    const a0 = Math.PI + i * Math.PI / 9, a1 = a0 + Math.PI / 9;
    const p = new Path2D(); p.arc(0, -86, 55, a0, a1); p.arc(0, -86, 43, a1, a0, true); p.closePath();
    fillPaint(g, p, i & 1 ? '#cec3aa' : '#b9ae96', 1.8);
  }
  for (const side of [-1, 1]) for (let y = -86; y < -2; y += 22) {
    const j = rectPath(side < 0 ? -55 : 43, y, 12, 21); fillPaint(g, j, (Math.floor(y / 22) & 1) ? '#c7bca3' : '#b5aa92', 1.9);
  }
  const gate = archPath(0, 0, 86, 130);
  g.fillStyle = '#2c2117'; g.fill(gate);
  g.save(); g.clip(gate);
  // dim interior wall hints, completely flat and dark
  g.fillStyle = 'rgba(255,230,180,.05)'; g.fillRect(-40, -120, 80, 120);
  g.fillStyle = 'rgba(70,50,30,.35)'; g.beginPath(); g.ellipse(0, -8, 42, 10, 0, 0, 7); g.fill();
  g.restore();
  outline(g, gate, 4.2);
  // raised portcullis in upper arch (static)
  g.save(); g.strokeStyle = CONTOUR; g.lineCap = 'round';
  for (const x of [-27, -13.5, 0, 13.5, 27]) { const bot = -74 - Math.abs(x) * .45; g.lineWidth = 6.6; g.beginPath(); g.moveTo(x, -118); g.lineTo(x, bot); g.stroke(); g.strokeStyle = '#68513a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, -116); g.lineTo(x, bot + 2); g.stroke(); g.strokeStyle = CONTOUR; g.lineWidth = 6.6; const tip = poly([[x - 3.5, bot + 4], [x, bot - 7], [x + 3.5, bot + 4]]); g.fillStyle = '#4e4030'; g.fill(tip); g.stroke(tip); }
  for (const y of [-109, -94, -80]) { g.strokeStyle = CONTOUR; g.lineWidth = 5.6; g.beginPath(); g.moveTo(-36, y); g.lineTo(36, y); g.stroke(); g.strokeStyle = '#68513a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-34, y); g.lineTo(34, y); g.stroke(); }
  g.restore();

  // banner over gate + two wall shields
  drawBanner(g, -24, -232, 48, 62, { style: 'hanging', base: COL.ruby, trim: COL.gold, second: COL.cobalt, pattern: 'none', emblem: 'tower', emblemRoundel: true, roundel: COL.cobalt, seed: 41, lead: 3.1, folds: 2 });
  wallShield(g, -116, -88, 34, 44, COL.cobalt, COL.gold, 'lozenge');
  wallShield(g, 116, -88, 34, 44, COL.ruby, COL.gold, 'crown');
  // unlit torches in wall brackets
  for (const side of [-1, 1]) {
    const tx = side * 76;
    g.strokeStyle = CONTOUR; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, -78); g.lineTo(tx + side * 8, -64); g.stroke();
    g.fillStyle = '#6a4523'; g.strokeStyle = CONTOUR; g.lineWidth = 2.4; const tor = poly([[tx + side * 8 - 3, -64], [tx + side * 8 + 3, -64], [tx + side * 8 + 2, -48], [tx + side * 8 - 2, -48]]); g.fill(tor); g.stroke(tor);
  }
  // dirt road coming out of the arch
  const road = smooth([[-44, 0, 1], [-66, 38], [66, 38], [44, 0, 1]], true, .15);
  g.fillStyle = '#bda47a'; g.fill(road);
  g.save(); g.clip(road);
  for (let k = 0; k < 22; k++) { g.fillStyle = rnd() < .5 ? 'rgba(84,54,26,.22)' : 'rgba(255,238,200,.20)'; const px = -64 + rnd() * 128, py = rnd() * 38; g.beginPath(); g.ellipse(px, py, 3 + rnd() * 5, 1.8 + rnd() * 2.4, 0, 0, 7); g.fill(); }
  g.restore();
  grassTufts(g, -186, -70, 1, rnd, 12); grassTufts(g, 70, 186, 1, rnd, 12);
}

function drawMarketHall(g, rnd) {
  shadow(g, 176);
  // steps / plinth
  const plinth = rectPath(-152, -10, 304, 10); masonry(g, plinth, -152, -10, 152, 0, '#a89b82', rnd, { course: 10, block: 34 }); outline(g, plinth, 3.8);
  const flare = rectPath(-158, 0, 316, 7); fillPaint(g, flare, '#b7aa90', 2.8);
  // ground floor stone arcade
  const arc = rectPath(-142, -134, 284, 124);
  masonry(g, arc, -142, -134, 142, -10, '#b8ad95', rnd, { course: 21, block: 30 });
  outline(g, arc, 4.2);
  // three arched openings with dark market interiors
  const arches = [-86, 0, 86];
  for (const ax of arches) {
    for (let i = 0; i < 7; i++) {
      const a0 = Math.PI + i * Math.PI / 7, a1 = a0 + Math.PI / 7;
      const p = new Path2D(); p.arc(ax, -70, 38, a0, a1); p.arc(ax, -70, 30, a1, a0, true); p.closePath();
      fillPaint(g, p, i & 1 ? '#c6bba2' : '#aca189', 1.7);
    }
    for (const side of [-1, 1]) for (let y = -70; y < -10; y += 20) { const j = rectPath(ax + side * 30 - (side < 0 ? 8 : 0), y, 8, 19); fillPaint(g, j, (Math.floor(y / 20) & 1) ? '#c3b89f' : '#ada28a', 1.7); }
    const op = archPath(ax, -10, 60, 90);
    g.fillStyle = '#332619'; g.fill(op);
    g.save(); g.clip(op);
    // silhouettes of market goods: trestle table, basket, hanging cloth, jars
    g.fillStyle = 'rgba(120,86,48,.42)'; g.fillRect(ax - 24, -36, 48, 7); g.fillRect(ax - 20, -30, 5, 30); g.fillRect(ax + 15, -30, 5, 30);
    for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? 'rgba(154,108,56,.5)' : 'rgba(96,68,40,.52)'; g.beginPath(); g.ellipse(ax - 16 + k * 15, -43, 6, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(168,121,73,.42)'; const b = smooth([[ax + 12, -12], [ax + 26, -12], [ax + 24, 0], [ax + 14, 0]], true, .3); g.fill(b);
    g.fillStyle = 'rgba(180,160,130,.20)'; g.fillRect(ax - 36, -104, 72, 38);
    g.restore();
    outline(g, op, 3.8);
  }
  // stone piers between arches
  for (const px of [-136, -56, 56, 136]) {
    const pier = rectPath(px - 8, -128, 16, 118); fillPaint(g, pier, '#c5baa1', 3);
    g.strokeStyle = 'rgba(44,26,12,.35)'; g.lineWidth = 1.4; for (let y = -116; y < -16; y += 24) { g.beginPath(); g.moveTo(px - 7, y); g.lineTo(px + 7, y); g.stroke(); }
  }
  // upper jettied timber hall
  const up = rectPath(-136, -232, 272, 98);
  plaster(g, up, '#d8c8a5', rnd, -136, -232, 136, -134);
  outline(g, up, 4);
  // jetty beam + brackets
  beam(g, -144, -140, 144, -140, 13, { color: '#62401f' });
  for (const bx of [-110, -55, 0, 55, 110]) { const c = poly([[bx - 5, -132], [bx + 5, -132], [bx + 4, -120], [bx - 4, -120]]); fillPaint(g, c, '#6e4724', 2.7); }
  // timber frame
  for (const px of [-136, -46, 46, 136]) beam(g, px, -230, px, -142, 10);
  beam(g, -130, -224, 130, -224, 9);
  beam(g, -128, -176, 128, -176, 7, { color: '#5d3b1e' });
  // braces in outer bays
  for (const [ax, bx] of [[-126, -52], [126, 52]]) { beamPath(g, [[ax, -220], [bx * .55 + ax * .45, -148]], 7, { color: '#5c3a1d' }); beamPath(g, [[ax, -148], [bx * .55 + ax * .45, -220]], 7, { color: '#5c3a1d' }); }
  // windows in centre bays
  for (const wx of [-92, -22, 48]) windowOpening(g, wx, -210, 42, 40, { shutters: false });
  // small heraldic shields between windows
  wallShield(g, -52, -190, 24, 31, COL.ruby, COL.gold, 'tower');
  wallShield(g, 54, -190, 24, 31, COL.cobalt, COL.gold, 'sun');
  // main hipped tiled roof
  const roof = poly([[-158, -228], [158, -228], [100, -334], [-100, -334]]);
  tileRoof(g, roof, { x0: -158, y0: -336, x1: 158, y1: -226 }, '#9d432c', rnd, { tileW: 19, rowH: 14 });
  beam(g, -158, -230, 158, -230, 8, { color: '#5e3b1d' });
  beam(g, -102, -332, 102, -332, 9, { color: '#5e3b1d' });
  // civic bell-cote on the ridge (no cross)
  beam(g, -18, -332, -18, -374, 7); beam(g, 18, -332, 18, -374, 7);
  const bcRoof = poly([[-30, -371], [0, -402], [30, -371]]);
  tileRoof(g, bcRoof, { x0: -32, y0: -404, x1: 32, y1: -370 }, '#a8482a', rnd, { tileW: 12, rowH: 9 });
  beam(g, -32, -371, 32, -371, 6, { color: '#5e3b1d' });
  // bronze bell
  const bell = smooth([[-10, -348, 1], [-8, -360], [-3, -365], [0, -367, 1], [3, -365], [8, -360], [10, -348, 1], [5, -350], [0, -348], [-5, -350]], true, .3);
  fillPaint(g, bell, '#b08a3b', 2.8);
  g.fillStyle = '#5d4720'; g.beginPath(); g.arc(0, -347, 3.2, 0, 7); g.fill(); g.strokeStyle = CONTOUR; g.lineWidth = 1.8; g.stroke();
  beam(g, -12, -364, 12, -364, 4, { color: '#5e3b1d' });
  // hanging market sign + crates and barrel by the piers
  beam(g, 118, -140, 152, -140, 5, { color: '#5d3b1e' });
  g.strokeStyle = CONTOUR; g.lineWidth = 3; g.beginPath(); g.moveTo(146, -138); g.lineTo(146, -124); g.stroke();
  const sign = rectPath(132, -124, 28, 22); fillPaint(g, sign, '#d2bd91', 2.7);
  g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(137, -116); g.lineTo(155, -116); g.moveTo(137, -109); g.lineTo(151, -109); g.stroke();
  // barrel left
  const bar = rectPath(-150, -34, 26, 34); masonry(g, bar, -150, -34, -124, 0, '#7a502a', rnd, { course: 8, block: 26, shadeSide: false, lw: 1 }); outline(g, bar, 3.2);
  for (const yy of [-27, -10]) { g.strokeStyle = '#aeb5aa'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-151, yy); g.lineTo(-123, yy); g.stroke(); g.strokeStyle = CONTOUR; g.lineWidth = .9; g.stroke(); }
  // crate right
  const crate = rectPath(112, -26, 34, 24); fillPaint(g, crate, '#7c5630', 3);
  g.strokeStyle = 'rgba(40,22,10,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(114, -18); g.lineTo(144, -18); g.moveTo(114, -10); g.lineTo(144, -10); g.stroke();
  grassTufts(g, -172, -150, 1, rnd, 4); grassTufts(g, 150, 174, 1, rnd, 5);
}

export function drawBuilding(g, kind, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 5 + groundY * 3 + kind.length * 17));
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  if (kind === 'timberHouse') drawTimberHouse(g, rnd);
  else if (kind === 'cottage') drawCottage(g, rnd);
  else if (kind === 'stoneTower') drawStoneTower(g, rnd);
  else if (kind === 'townGate') drawTownGate(g, rnd);
  else if (kind === 'marketHall') drawMarketHall(g, rnd);
  else drawCottage(g, rnd);
  g.restore();
}
