// banners.js — medieval flags, hanging banners, pole flags and heraldic emblems.
// Matte tempera fills, warm umber contours and brown grisaille, matching medieval-core.js.
// All coordinates are pixels at scale 1. (x, y) = top-left of the cloth.

import { COL, CONTOUR, INK, smooth, poly, circle, ellipse, brush } from './medieval-core.js';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const stroke = (g, path, lw = 4.5, color = CONTOUR) => {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = color; g.lineWidth = lw; g.stroke(path); g.restore();
};
function woodRod(g, x0, x1, y, thick = 9) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = CONTOUR; g.lineWidth = thick + 5;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.strokeStyle = '#6e4826'; g.lineWidth = thick;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.strokeStyle = 'rgba(46,26,12,.32)'; g.lineWidth = 1.4;
  for (let x = x0 + 8; x < x1 - 6; x += 16) { g.beginPath(); g.moveTo(x, y - 2.4); g.lineTo(x + 9, y - 1.2); g.stroke(); }
  g.strokeStyle = 'rgba(232,196,145,.28)'; g.lineWidth = 1.3;
  g.beginPath(); g.moveTo(x0 + 4, y - 2.4); g.lineTo(x1 - 4, y - 2.4); g.stroke();
  g.restore();
  for (const fx of [x0, x1]) {
    g.fillStyle = COL.gold; g.strokeStyle = CONTOUR; g.lineWidth = 3.5;
    g.beginPath(); g.arc(fx, y, thick * .95, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,238,186,.38)'; g.beginPath(); g.arc(fx - 2.4, y - 2.6, thick * .28, 0, 7); g.fill();
  }
}

function pole(g, x, yTop, yBot) {
  // vertical painted wooden pole, umber contour and dry grain strokes
  g.save(); g.lineCap = 'round';
  g.strokeStyle = CONTOUR; g.lineWidth = 14; g.beginPath(); g.moveTo(x, yTop); g.lineTo(x, yBot); g.stroke();
  g.strokeStyle = '#6e4826'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, yTop); g.lineTo(x, yBot); g.stroke();
  g.strokeStyle = 'rgba(44,26,12,.3)'; g.lineWidth = 1.4;
  for (let y = yTop + 18; y < yBot - 12; y += 30) { g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x - 1.2, y + 14); g.stroke(); }
  g.strokeStyle = 'rgba(232,196,145,.3)'; g.lineWidth = 1.3;
  g.beginPath(); g.moveTo(x - 2.4, yTop + 6); g.lineTo(x - 2.4, yBot - 4); g.stroke();
  g.restore();
  // flat ochre-gold spearhead finial and collar
  const leaf = smooth([[x, yTop - 46, 1], [x + 9, yTop - 28], [x + 5, yTop - 12], [x, yTop - 4, 1], [x - 5, yTop - 12], [x - 9, yTop - 28]], true, .35);
  g.fillStyle = COL.gold; g.strokeStyle = CONTOUR; g.lineWidth = 3.4; g.lineJoin = 'round'; g.fill(leaf); g.stroke(leaf);
  brush(g, [[x, yTop - 38], [x, yTop - 12]], 1.4, { color: 'rgba(56,32,12,.4)' });
  g.beginPath(); g.arc(x, yTop - 3, 6.5, 0, 7); g.fillStyle = COL.gold; g.fill(); g.stroke();
}

// Flat heraldic charge. No religious devices — towers, suns, crowns, keys, lozenges.
export function drawEmblem(g, type, cx, cy, r, { color = COL.gold, ink = COL.ruby, lw = 3.2 } = {}) {
  g.save();
  g.strokeStyle = CONTOUR; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = lw;
  if (type === 'tower') {
    const w = r * 1.15, h = r * 1.35, x = cx - w / 2, top = cy - h * .62;
    const p = poly([[x, cy + h * .4], [x, top + h * .12], [x + w * .14, top + h * .12], [x + w * .14, top], [x + w * .34, top], [x + w * .34, top + h * .12], [x + w * .48, top + h * .12], [x + w * .48, top], [x + w * .68, top], [x + w * .68, top + h * .12], [x + w * .86, top + h * .12], [x + w * .86, top], [x + w, top], [x + w, cy + h * .4]]);
    g.fillStyle = color; g.fill(p); g.stroke(p);
    g.fillStyle = ink; g.fill(ellipse(cx, cy + h * .16, w * .13, h * .22));
    g.fillRect(cx - w * .06, top + h * .28, w * .12, h * .14);
    g.strokeStyle = 'rgba(50,28,12,.45)'; g.lineWidth = Math.max(1, lw * .45);
    for (let yy = top + h * .3; yy < cy + h * .4; yy += h * .17) { g.beginPath(); g.moveTo(x + 3, yy); g.lineTo(x + w - 3, yy); g.stroke(); }
  } else if (type === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      const r1 = r * (i % 2 ? 1.32 : 1.5);
      const p = poly([[cx + Math.cos(a - .26) * r * .68, cy + Math.sin(a - .26) * r * .68], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + .26) * r * .68, cy + Math.sin(a + .26) * r * .68]]);
      g.fillStyle = color; g.fill(p); g.stroke(p);
    }
    g.beginPath(); g.arc(cx, cy, r * .62, 0, 7); g.fillStyle = color; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(50,28,12,.42)'; g.lineWidth = Math.max(1, lw * .45);
    g.beginPath(); g.arc(cx, cy, r * .42, 0, 7); g.stroke();
    brush(g, [[cx - r * .25, cy - r * .12], [cx - r * .06, cy + r * .12], [cx + r * .18, cy - r * .02]], Math.max(1.2, lw * .45), { color: 'rgba(50,28,12,.5)' });
  } else if (type === 'crown') {
    const w = r * 1.45, x = cx - w / 2, y = cy - r * .38;
    const p = poly([[x, y + r * .62], [x, y + r * .08], [x + w * .16, y + r * .44], [x + w * .34, y - r * .12], [x + w * .5, y + r * .4], [x + w * .66, y - r * .12], [x + w * .84, y + r * .44], [x + w, y + r * .08], [x + w, y + r * .62]]);
    g.fillStyle = color; g.fill(p); g.stroke(p);
    g.fillStyle = COL.ruby; for (const dx of [.18, .5, .82]) { g.beginPath(); g.arc(x + w * dx, y + r * .48, r * .1, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = COL.cobalt; g.beginPath(); g.arc(x + w * .34, y + r * .46, r * .07, 0, 7); g.fill(); g.fillStyle = COL.green; g.beginPath(); g.arc(x + w * .66, y + r * .46, r * .07, 0, 7); g.fill();
  } else if (type === 'key') {
    g.strokeStyle = CONTOUR; g.lineWidth = lw * 2.6; g.beginPath(); g.arc(cx - r * .42, cy - r * .32, r * .26, 0, 7); g.stroke();
    g.strokeStyle = color; g.lineWidth = lw * 1.15; g.beginPath(); g.arc(cx - r * .42, cy - r * .32, r * .26, 0, 7); g.stroke();
    g.strokeStyle = CONTOUR; g.lineWidth = lw * 2.8; g.beginPath(); g.moveTo(cx - r * .2, cy - r * .05); g.lineTo(cx + r * .52, cy + r * .5); g.stroke();
    g.strokeStyle = color; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(cx - r * .2, cy - r * .05); g.lineTo(cx + r * .52, cy + r * .5); g.stroke();
    for (const [dx, dy] of [[.34, .2], [.2, .38]]) { g.strokeStyle = CONTOUR; g.lineWidth = lw * 2.2; g.beginPath(); g.moveTo(cx + r * dx, cy + r * dy); g.lineTo(cx + r * (dx + .2), cy + r * (dy - .16)); g.stroke(); g.strokeStyle = color; g.lineWidth = lw * .8; g.beginPath(); g.moveTo(cx + r * dx, cy + r * dy); g.lineTo(cx + r * (dx + .2), cy + r * (dy - .16)); g.stroke(); }
  } else if (type === 'lozenge') {
    const p = smooth([[cx, cy - r * .76, 1], [cx + r * .55, cy, 1], [cx, cy + r * .76, 1], [cx - r * .55, cy, 1]], true, .1);
    g.fillStyle = color; g.fill(p); g.stroke(p);
    g.strokeStyle = 'rgba(50,28,12,.45)'; g.lineWidth = Math.max(1, lw * .45); g.stroke(smooth([[cx, cy - r * .42, 1], [cx + r * .3, cy, 1], [cx, cy + r * .42, 1], [cx - r * .3, cy, 1]], true, .1));
  }
  g.restore();
}

function flagPattern(g, x, y, w, h, o, rnd) {
  const second = o.second || COL.cobalt, trim = o.trim || COL.gold;
  const pat = o.pattern || 'lozenge';
  g.save();
  if (pat === 'bars') {
    const n = o.bars || 3;
    for (let i = 0; i < n; i++) {
      const bh = h / (n * 2 - 1);
      g.fillStyle = i % 2 ? trim : second;
      g.fillRect(x, y + (i * 2) * bh, w, bh);
    }
  } else if (pat === 'lozenge') {
    const s = Math.max(14, Math.min(w, h) * .22);
    for (let row = -1; row < h / s + 2; row++) for (let col = -1; col < w / s + 2; col++) {
      const cx = x + col * s + (row & 1 ? s / 2 : 0), cy = y + row * s * .86;
      const d = smooth([[cx, cy - s * .34, 1], [cx + s * .25, cy, 1], [cx, cy + s * .34, 1], [cx - s * .25, cy, 1]], true, .1);
      g.fillStyle = second; g.fill(d); g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1.1; g.stroke(d);
      g.fillStyle = trim; g.beginPath(); g.arc(cx, cy, Math.max(1, s * .06), 0, 7); g.fill();
    }
  } else if (pat === 'chevron') {
    const band = Math.max(9, h * .11);
    for (let i = -2; i < Math.ceil(h / (band * 2)) + 2; i++) {
      const yy = y + i * band * 2;
      const p = poly([[x, yy + h * .2], [x + w / 2, yy], [x + w, yy + h * .2], [x + w, yy + h * .2 + band], [x + w / 2, yy + band], [x, yy + h * .2 + band]]);
      g.fillStyle = second; g.fill(p);
    }
  } else if (pat === 'split') {
    g.fillStyle = second; g.fillRect(x, y, w * .5, h);
    g.fillStyle = 'rgba(44,26,12,.18)'; g.fillRect(x + w * .5 - 2, y, 4, h);
  } else if (pat === 'roundels') {
    const r = Math.max(8, Math.min(w, h) * .14);
    for (let row = 0; row < Math.ceil(h / (r * 2.4)) + 1; row++) for (let col = 0; col < Math.ceil(w / (r * 2.4)) + 1; col++) {
      const cx = x + col * r * 2.4 + (row & 1 ? r : 0), cy = y + row * r * 2.1;
      g.fillStyle = second; g.beginPath(); g.arc(cx, cy, r * .66, 0, 7); g.fill();
      g.strokeStyle = 'rgba(44,26,12,.36)'; g.lineWidth = 1.1; g.stroke();
    }
  }
  // Fine woven-cloth grisaille: static vertical threads and mottled stipple.
  g.fillStyle = 'rgba(48,28,12,.055)'; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(46,26,12,.07)'; g.lineWidth = 1;
  for (let xx = x + 4; xx < x + w; xx += 8) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); }
  for (let k = 0; k < w * h / 240; k++) {
    g.fillStyle = rnd() < .5 ? 'rgba(48,28,12,.12)' : 'rgba(255,244,214,.12)';
    g.beginPath(); g.arc(x + rnd() * w, y + rnd() * h, .5 + rnd() * 1.2, 0, 7); g.fill();
  }
  g.restore();
}

function clothModelling(g, x, y, w, h, clipPath, nFolds = 3) {
  g.save(); g.clip(clipPath);
  for (let i = 0; i < nFolds; i++) {
    const u = (i + 1) / (nFolds + 1) + (i - 1) * .035;
    const sx = x + w * u;
    const shade = smooth([[sx - w * .05, y], [sx + w * .015, y + h * .5], [sx - w * .035, y + h], [sx - w * .11, y + h], [sx - w * .065, y + h * .5], [sx - w * .115, y]], true, .25);
    g.fillStyle = 'rgba(46,26,12,.13)'; g.fill(shade);
    const lit = smooth([[sx + w * .016, y], [sx + w * .074, y + h * .5], [sx + w * .024, y + h], [sx + w * .056, y + h], [sx + w * .106, y + h * .5], [sx + w * .048, y]], true, .25);
    g.fillStyle = 'rgba(255,240,205,.13)'; g.fill(lit);
    brush(g, [[sx + 2, y + 4], [sx + 4, y + h * .46], [sx - 1, y + h - 4]], Math.max(1.6, w * .011), { color: 'rgba(48,28,12,.46)' });
  }
  g.restore();
}

function borderAndEmblem(g, path, x, y, w, h, o, rnd, inner) {
  const trim = o.trim || COL.gold;
  // Trim band painted just inside the cloth edge.
  g.save(); g.clip(path);
  g.strokeStyle = trim; g.lineWidth = Math.min(w, h) * .13; g.stroke(path);
  g.strokeStyle = 'rgba(46,26,12,.55)'; g.lineWidth = 2.2; g.stroke(path);
  g.restore();
  // Pattern only in the central field, leaving the trim readable.
  g.save(); g.clip(path);
  const ix = inner.x, iy = inner.y, iw = inner.w, ih = inner.h;
  g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  flagPattern(g, ix, iy, iw, ih, o, rnd);
  g.restore();
  // Inner frame line around the field.
  g.save(); g.strokeStyle = 'rgba(46,26,12,.55)'; g.lineWidth = 2.2; g.strokeRect(ix, iy, iw, ih); g.restore();
  clothModelling(g, x, y, w, h, path, o.folds ?? 3);
  if (o.emblem && o.emblem !== 'none') {
    const cx = ix + iw * .5, cy = iy + ih * (.47 + (o.emblemDy || 0));
    const er = Math.min(iw, ih) * (o.emblemSize || .30);
    if (o.emblemRoundel) {
      g.save(); g.fillStyle = o.roundel || COL.ruby; g.strokeStyle = CONTOUR; g.lineWidth = 3.2;
      g.beginPath(); g.arc(cx, cy, er * 1.22, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = o.trim || COL.gold; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, er * 1.0, 0, 7); g.stroke(); g.restore();
    }
    drawEmblem(g, o.emblem, cx, cy, er, { color: o.emblemColor || (o.trim || COL.gold), ink: o.base || COL.ruby, lw: Math.max(2.1, er * .1) });
  }
}

export function drawBanner(g, x, y, w, h, o = {}) {
  const style = o.style || 'hanging';
  const base = o.base || COL.ruby;
  const rnd = mulberry(o.seed || Math.round(x * 3 + y * 7 + w));
  g.save();

  if (style === 'hanging') {
    const rodY = y - 9;
    woodRod(g, x - w * .14, x + w * 1.14, rodY, Math.max(7, w * .055));
    const tail = h * .14;
    const cloth = smooth([
      [x, y, 1], [x + w, y, 1], [x + w, y + h, 1],
      [x + w * .74, y + h - tail], [x + w * .5, y + h, 1],
      [x + w * .26, y + h - tail], [x, y + h, 1],
    ], true, .22);
    g.fillStyle = base; g.fill(cloth);
    borderAndEmblem(g, cloth, x, y, w, h, o, rnd, { x: x + w * .15, y: y + h * .12, w: w * .70, h: h * .66 });
    // cloth loops over the rod
    for (const u of [.12, .5, .88]) {
      const sx = x + w * u;
      g.fillStyle = '#79522c'; g.strokeStyle = CONTOUR; g.lineWidth = 3;
      const tab = smooth([[sx - 5, rodY - 7], [sx + 5, rodY - 7], [sx + 6, y + h * .08], [sx - 6, y + h * .08], [sx - 7, y + 1], [sx + 7, y + 1]], true, .2);
      g.fill(tab); g.stroke(tab);
      brush(g, [[sx - 1, rodY - 4], [sx, y + h * .04]], 1.2, { color: 'rgba(40,22,10,.45)' });
    }
    stroke(g, cloth, o.lead ?? 4.8);
    // little tassels on the two tail points and the centre point
    for (const u of [.26, .5, .74]) {
      const tx = x + w * u, ty = y + h - (u === .5 ? 0 : tail);
      g.strokeStyle = CONTOUR; g.lineWidth = 2.1;
      for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(tx + k * 3.2, ty - 1); g.lineTo(tx + k * 4.2, ty + 11); g.stroke(); }
      g.strokeStyle = o.trim || COL.gold; g.lineWidth = 1.2;
      for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(tx + k * 3.2, ty - 1); g.lineTo(tx + k * 4.2, ty + 10); g.stroke(); }
    }
  } else if (style === 'pole') {
    const px = x - Math.max(8, w * .07);
    pole(g, px, y - 10, y + h + Math.max(34, h * .42));
    const cloth = smooth([
      [x, y, 1], [x + w * .48, y - 3], [x + w, y + 2, 1],
      [x + w * .93, y + h * .34], [x + w, y + h * .62, 1], [x + w * .56, y + h + 2], [x, y + h, 1],
      [x + w * .04, y + h * .68], [x, y + h * .34],
    ], true, .3);
    g.fillStyle = base; g.fill(cloth);
    borderAndEmblem(g, cloth, x, y - 2, w, h + 4, o, rnd, { x: x + w * .15, y: y + h * .12, w: w * .68, h: h * .68 });
    stroke(g, cloth, o.lead ?? 4.8);
    // attachment rings to pole
    for (const yy of [y + 3, y + h * .5, y + h - 4]) {
      g.strokeStyle = CONTOUR; g.lineWidth = 4.8; g.beginPath(); g.arc(x - 1, yy, 5, 0, 7); g.stroke();
      g.strokeStyle = o.trim || COL.gold; g.lineWidth = 2.3; g.beginPath(); g.arc(x - 1, yy, 5, 0, 7); g.stroke();
    }
  } else { // pennant / long streamer
    const px = x - Math.max(8, w * .04);
    pole(g, px, y - 12, y + h + Math.max(34, h * .5));
    const cloth = smooth([
      [x, y, 1], [x + w * .34, y + 3], [x + w * .68, y - 3], [x + w, y + h * .5, 1],
      [x + w * .63, y + h * .57], [x + w * .3, y + h - 1], [x, y + h, 1], [x + 5, y + h * .5],
    ], true, .32);
    g.fillStyle = base; g.fill(cloth);
    g.save(); g.clip(cloth);
    g.beginPath(); g.rect(x + w * .1, y + h * .16, w * .78, h * .64); g.clip();
    flagPattern(g, x + w * .1, y + h * .16, w * .78, h * .64, o, rnd);
    g.restore();
    clothModelling(g, x, y, w, h, cloth, o.folds ?? 2);
    if (o.emblem && o.emblem !== 'none') drawEmblem(g, o.emblem, x + w * .34, y + h * .5, Math.min(w * .14, h * .3), { color: o.emblemColor || o.trim || COL.gold, ink: base, lw: 2.4 });
    // trim edge along top and bottom
    g.save(); g.clip(cloth); g.strokeStyle = o.trim || COL.gold; g.lineWidth = Math.max(4, h * .07); g.stroke(cloth); g.restore();
    stroke(g, cloth, o.lead ?? 4.5);
    for (const yy of [y + 3, y + h * .52, y + h - 4]) {
      g.strokeStyle = CONTOUR; g.lineWidth = 4.6; g.beginPath(); g.arc(x - 1, yy, 4.6, 0, 7); g.stroke();
      g.strokeStyle = o.trim || COL.gold; g.lineWidth = 2.2; g.beginPath(); g.arc(x - 1, yy, 4.6, 0, 7); g.stroke();
    }
  }
  g.restore();
}
