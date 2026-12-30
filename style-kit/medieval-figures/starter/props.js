// props.js — reusable medieval scene props in the Medieval Figures matte tempera style.
// Exports drawThrone, drawCoffin, drawWell, drawCart, drawMarketStall, drawTree, drawHaystack, drawCrown.
// All use (g, cx, groundY, scale, opts) in pixel coordinates: (cx, groundY) is the centre of the base.
// Flat opaque tempera fills, warm dark-umber contour (#2a1910) and brown grisaille only.

import { COL, CONTOUR, brush, smooth, poly, circle, ellipse } from './medieval-core.js';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const LW = 4.6;
function outline(g, path, lw = LW) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = CONTOUR; g.lineWidth = lw; g.stroke(path); g.restore();
}
function paint(g, path, fill, lw = LW) {
  g.fillStyle = fill; g.fill(path);
  if (lw) outline(g, path, lw);
}
function rectPath(x, y, w, h) { const p = new Path2D(); p.rect(x, y, w, h); return p; }
function rrectPath(x, y, w, h, r) {
  const p = new Path2D();
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath(); return p;
}
function groundShadow(g, rx, ry = 9, alpha = .22) {
  g.fillStyle = `rgba(46,27,14,${alpha})`;
  g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.fill();
}
function stipple(g, x0, y0, x1, y1, n, rnd, dark = 'rgba(48,28,12,') {
  for (let k = 0; k < n; k++) {
    const a = .05 + rnd() * .12;
    g.fillStyle = rnd() < .65 ? `${dark}${a.toFixed(3)})` : `rgba(255,242,210,${(a * .7).toFixed(3)})`;
    g.beginPath(); g.arc(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), .5 + rnd() * 1.3, 0, 7); g.fill();
  }
}
function hatch(g, x0, y0, x1, y1, sp = 5, a = .34, lw = 1.1) {
  g.save(); g.strokeStyle = `rgba(44,26,12,${a})`; g.lineWidth = lw; g.beginPath();
  for (let x = x0; x < x1; x += sp) { g.moveTo(x, y0); g.lineTo(x + (y1 - y0) * .3, y1); }
  g.stroke(); g.restore();
}
function woodGrain(g, x0, y0, x1, y1, n = 4, color = 'rgba(44,26,12,.45)') {
  for (let i = 0; i < n; i++) {
    const y = y0 + (y1 - y0) * (i + .5) / n;
    brush(g, [[x0, y], [(x0 + x1) / 2, y + (i % 2 ? 1.2 : -1.2)], [x1, y]], 1.25, { color });
  }
}
function grass(g, rnd, x0, x1, y = 0, n = 10) {
  for (let k = 0; k < n; k++) {
    const x = x0 + rnd() * (x1 - x0), h = 8 + rnd() * 12;
    g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 3, y - h * .6, x + (rnd() - .5) * 12, y - h); g.stroke();
    g.strokeStyle = rnd() < .5 ? '#5f7c30' : '#7b8f3a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 3, y - h * .6, x + (rnd() - .5) * 12, y - h); g.stroke();
  }
}

// ---------------------------------------------------------------------------
// Throne — tall carved wooden royal seat with gold trim, ruby cushion and steps
// ---------------------------------------------------------------------------
export function drawThrone(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 3 + groundY));
  const wood = opts.wood || '#6e4826';
  const trim = opts.trim || COL.gold;
  const cushion = opts.cushion || COL.ruby;
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);

  groundShadow(g, 150, 12, .22);

  // three stone steps with a crimson runner
  const steps = [[-128, -14, 256, 14, '#b9b3a3'], [-112, -28, 224, 14, '#c6c0ae'], [-96, -42, 192, 14, '#d0c9b6']];
  steps.forEach(([x, y, w, h, c], i) => {
    paint(g, rectPath(x, y, w, h), c, 4.2);
    g.save(); g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1.2;
    for (let xx = x + 18; xx < x + w; xx += 26) { g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx - 3, y + h - 2); g.stroke(); }
    g.restore();
    // runner stripe
    paint(g, rectPath(-34, y + 1, 68, h - 2), cushion, 2);
    g.fillStyle = trim; g.fillRect(-30, y + 3, 4, h - 6); g.fillRect(26, y + 3, 4, h - 6);
  });

  // tall carved back
  const back = smooth([[-66, -36], [-70, -164], [-62, -222], [-46, -252], [-38, -228], [-22, -264], [0, -244], [22, -264], [38, -228], [46, -252], [62, -222], [70, -164], [66, -36]], true, .15);
  paint(g, back, wood, 5.2);
  g.save(); g.clip(back);
  woodGrain(g, -60, -230, 60, -44, 8);
  hatch(g, -62, -90, -38, -40, 5, .32);
  stipple(g, -58, -224, 58, -42, 130, rnd);
  g.restore();

  // padded back panel
  const cushionBack = smooth([[-46, -46], [-49, -160], [-42, -200], [-24, -220], [0, -206], [24, -220], [42, -200], [49, -160], [46, -46]], true, .25);
  paint(g, cushionBack, cushion, 4.6);
  g.save(); g.clip(cushionBack);
  g.fillStyle = 'rgba(48,22,10,.18)'; g.fillRect(28, -230, 30, 200);
  for (let yy = -190; yy < -50; yy += 36) for (let xx = -30; xx <= 30; xx += 30) {
    const ox = ((yy + 190) / 36) % 2 ? 15 : 0;
    const px = xx + ox; if (px > 42 || px < -42) continue;
    g.fillStyle = trim; g.strokeStyle = CONTOUR; g.lineWidth = 2.2;
    g.beginPath(); g.arc(px, yy, 4.4, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(60,28,12,.34)'; g.beginPath(); g.arc(px + 1, yy + 1, 2.2, 0, 7); g.fill();
  }
  // stretched fold lines between tufts
  g.strokeStyle = 'rgba(44,26,12,.28)'; g.lineWidth = 1.4;
  for (let yy = -172; yy < -50; yy += 36) { g.beginPath(); g.moveTo(-46, yy); g.lineTo(46, yy); g.stroke(); }
  g.restore();
  // gold inner border
  g.save(); g.strokeStyle = trim; g.lineWidth = 5; g.stroke(cushionBack); g.strokeStyle = 'rgba(44,26,12,.45)'; g.lineWidth = 1.4; g.stroke(cushionBack); g.restore();

  // carved side posts with gold collars and spear finials
  for (const sx of [-66, 66]) {
    paint(g, rrectPath(sx - 8, -242, 16, 242, 6), wood, 4.6);
    g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.3;
    for (let yy = -226; yy < -46; yy += 26) { g.beginPath(); g.moveTo(sx - 4, yy); g.lineTo(sx + 4, yy); g.stroke(); }
    for (const yy of [-214, -150, -86]) {
      paint(g, rrectPath(sx - 10, yy, 20, 10, 4), trim, 3.2);
    }
    paint(g, circle(sx, -252, 11), trim, 3.8);
    g.fillStyle = 'rgba(255,238,184,.42)'; g.beginPath(); g.arc(sx - 3, -255, 3, 0, 7); g.fill();
    // spear-ish top
    paint(g, poly([[sx - 6, -262], [sx, -286], [sx + 6, -262]]), trim, 3.6);
  }

  // seat cushion
  const seat = smooth([[-62, -58], [62, -58], [60, -44], [0, -38], [-60, -44]], true, .25);
  paint(g, seat, cushion, 4.8);
  g.fillStyle = 'rgba(255,225,180,.18)'; g.beginPath(); g.ellipse(0, -53, 46, 5, 0, 0, 7); g.fill();
  g.strokeStyle = trim; g.lineWidth = 4; g.beginPath(); g.moveTo(-58, -48); g.quadraticCurveTo(0, -40, 58, -48); g.stroke();

  // front apron with carved lozenge
  paint(g, rectPath(-60, -42, 120, 32), wood, 4.4);
  g.save(); g.clip(rectPath(-60, -42, 120, 32));
  woodGrain(g, -56, -38, 56, -14, 3);
  g.restore();
  const loz = poly([[0, -36], [14, -26], [0, -16], [-14, -26]]);
  paint(g, loz, trim, 2.8); paint(g, poly([[0, -31], [6, -26], [0, -21], [-6, -26]]), cushion, 1.8);

  // padded armrests
  for (const sx of [-66, 66]) {
    const armTop = smooth([[sx - 12, -104], [sx + 12, -104], [sx + 14, -88], [sx + 12, -78], [sx - 12, -78], [sx - 14, -88]], true, .3);
    paint(g, rectPath(sx - 9, -92, 18, 50), wood, 4.2);
    paint(g, armTop, cushion, 4.4);
    g.fillStyle = trim; g.beginPath(); g.arc(sx, -91, 4, 0, 7); g.fill(); g.strokeStyle = CONTOUR; g.lineWidth = 1.8; g.stroke();
    // scrolled front
    const curl = smooth([[sx - 12, -54], [sx - 22, -58], [sx - 22, -70], [sx - 14, -76], [sx - 8, -68], [sx - 14, -66]], true, .25);
    paint(g, curl, wood, 3.8);
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// Stone coffin / sarcophagus
// ---------------------------------------------------------------------------
export function drawCoffin(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 5 + groundY * 2));
  const stone = opts.stone || '#b9b3a1';
  const light = opts.light || '#d6d0ba';
  const dark = opts.dark || '#8f8a78';
  const open = opts.lid === 'open';
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);

  groundShadow(g, 158, 12, .24);
  if (open) {
    // dark interior of the open chest
    paint(g, rrectPath(-142, -112, 284, 56, 8), '#2f2118', 5);
    g.fillStyle = 'rgba(80,50,28,.33)'; g.beginPath(); g.ellipse(0, -94, 120, 14, 0, 0, 7); g.fill();
    // lid leaning behind on the right
    g.save(); g.translate(150, -80); g.rotate(-1.05);
    const lid = rrectPath(-130, -18, 260, 30, 8);
    paint(g, lid, light, 4.8);
    g.save(); g.clip(lid); stipple(g, -126, -16, 126, 10, 50, rnd); g.restore();
    paint(g, poly([[-60, -14], [0, -26], [60, -14], [0, -4]]), trimOr(opts, COL.gold), 2.4);
    g.restore();
  }

  // plinth + chest body
  paint(g, rectPath(-146, -16, 292, 16), dark, 4.8);
  g.save(); g.clip(rectPath(-146, -16, 292, 16));
  g.strokeStyle = 'rgba(44,26,12,.34)'; g.lineWidth = 1.2;
  for (let xx = -130; xx < 146; xx += 32) { g.beginPath(); g.moveTo(xx, -14); g.lineTo(xx - 3, -2); g.stroke(); }
  g.restore();
  paint(g, rrectPath(-136, -92, 272, 78, 5), stone, 5.2);
  g.save(); g.clip(rrectPath(-136, -92, 272, 78, 5));
  stipple(g, -132, -88, 132, -18, 130, rnd);
  // shaded right side
  g.fillStyle = 'rgba(44,26,12,.16)'; g.fillRect(88, -92, 48, 78);
  // carved arcade panels
  for (const px of [-82, 0, 82]) {
    const arch = new Path2D(); const w = 56, h = 52, bottom = -22;
    arch.moveTo(px - w / 2, bottom); arch.lineTo(px - w / 2, bottom - h + w / 2);
    arch.arc(px, bottom - h + w / 2, w / 2, Math.PI, 0, false);
    arch.lineTo(px + w / 2, bottom); arch.closePath();
    g.save(); g.fillStyle = 'rgba(52,30,16,.10)'; g.fill(arch); g.clip(arch);
    g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.stroke(arch);
    g.strokeStyle = 'rgba(44,26,12,.46)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(px, bottom - 26, 14, 0, 7); g.stroke();
    for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; g.beginPath(); g.moveTo(px + Math.cos(an) * 5, bottom - 26 + Math.sin(an) * 5); g.lineTo(px + Math.cos(an) * 14, bottom - 26 + Math.sin(an) * 14); g.stroke(); }
    g.restore();
    outline(g, arch, 3.2);
  }
  // corner pilasters
  for (const px of [-132, 132]) { g.fillStyle = light; g.fillRect(px - 8, -90, 16, 74); outline(g, rectPath(px - 8, -90, 16, 74), 3); }
  g.restore();
  // top lip
  paint(g, rrectPath(-142, -100, 284, 14, 5), light, 4.6);
  g.save(); g.clip(rrectPath(-142, -100, 284, 14, 5)); stipple(g, -138, -98, 138, -88, 40, rnd); g.restore();

  if (!open) {
    // lid slab with shallow gable and a flat gold-ochre lozenge
    paint(g, poly([[-150, -102], [-122, -132], [122, -132], [150, -102]]), stone, 5.2);
    g.save(); g.clip(poly([[-150, -102], [-122, -132], [122, -132], [150, -102]]));
    stipple(g, -140, -130, 140, -104, 80, rnd);
    g.fillStyle = 'rgba(255,248,225,.18)'; g.beginPath(); g.moveTo(-124, -128); g.lineTo(124, -128); g.lineTo(130, -118); g.lineTo(-130, -118); g.closePath(); g.fill();
    g.restore();
    const loz = poly([[0, -126], [27, -116], [0, -106], [-27, -116]]);
    paint(g, loz, trimOr(opts, COL.gold), 2.8);
    paint(g, poly([[0, -122], [12, -116], [0, -110], [-12, -116]]), COL.ruby, 2);
    // carved ridge ends
    for (const sx of [-126, 126]) { paint(g, circle(sx, -108, 8), dark, 3); g.fillStyle = light; g.beginPath(); g.arc(sx - 2, -110, 2.5, 0, 7); g.fill(); }
  }
  g.restore();
}
function trimOr(opts, fallback) { return opts.trim || fallback; }

// ---------------------------------------------------------------------------
// Village well with little tiled roof and bucket
// ---------------------------------------------------------------------------
export function drawWell(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 7 + groundY));
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  groundShadow(g, 108, 11, .22);

  // stone ring wall
  const wall = new Path2D();
  wall.moveTo(-76, -78); wall.lineTo(-76, -8); wall.quadraticCurveTo(0, 8, 76, -8); wall.lineTo(76, -78); wall.closePath();
  paint(g, wall, '#aaa594', 5);
  g.save(); g.clip(wall);
  // vertical shade side
  g.fillStyle = 'rgba(44,26,12,.16)'; g.fillRect(-76, -78, 46, 86);
  // masonry courses
  g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.6;
  for (let yy = -70; yy < 0; yy += 15) {
    g.beginPath(); g.moveTo(-78, yy); g.quadraticCurveTo(0, yy + 8, 78, yy); g.stroke();
    for (let xx = -68 + ((yy / 15) % 2 ? 16 : 0); xx < 76; xx += 30) {
      g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 2, yy + 15); g.stroke();
    }
  }
  stipple(g, -74, -74, 74, -4, 80, rnd);
  g.restore();

  // rim
  const rim = ellipse(0, -80, 84, 20);
  paint(g, rim, '#c3bdab', 5);
  const hole = ellipse(0, -80, 64, 13);
  paint(g, hole, '#2f2118', 4);
  g.fillStyle = 'rgba(92,64,34,.38)'; g.beginPath(); g.ellipse(-8, -77, 44, 6, 0, 0, 7); g.fill();
  // top rim blocks
  g.save(); g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 1.4;
  for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an) * 64, -80 + Math.sin(an) * 13); g.lineTo(Math.cos(an) * 84, -80 + Math.sin(an) * 20); g.stroke(); }
  g.restore();

  // timber posts + roof
  for (const sx of [-70, 70]) {
    paint(g, rectPath(sx - 7, -186, 14, 184), '#6e4826', 4.4);
    g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.2; for (let yy = -178; yy < -10; yy += 28) { g.beginPath(); g.moveTo(sx - 3, yy); g.lineTo(sx + 3, yy + 8); g.stroke(); }
  }
  // tie beam and crank
  paint(g, rectPath(-86, -142, 172, 12), '#6e4826', 4.2);
  woodGrain(g, -80, -138, 80, -134, 1, 'rgba(44,26,12,.36)');
  paint(g, circle(0, -132, 11), '#c9a45a', 3.6); g.fillStyle = COL.gold; g.beginPath(); g.arc(0, -132, 4.5, 0, 7); g.fill();
  g.strokeStyle = CONTOUR; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -132); g.lineTo(0, -164); g.stroke(); g.strokeStyle = '#8a5c32'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -132); g.lineTo(0, -164); g.stroke();
  // rope + bucket
  g.strokeStyle = CONTOUR; g.lineWidth = 4.4; g.beginPath(); g.moveTo(44, -132); g.quadraticCurveTo(44, -104, 40, -88); g.stroke();
  g.strokeStyle = '#c7ad73'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(44, -132); g.quadraticCurveTo(44, -104, 40, -88); g.stroke();
  const bucket = poly([[20, -88], [58, -88], [52, -58], [26, -58]]);
  paint(g, bucket, '#8a5c32', 4.2);
  g.strokeStyle = '#5b4633'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, -78); g.lineTo(56, -78); g.moveTo(24, -66); g.lineTo(54, -66); g.stroke();
  g.strokeStyle = CONTOUR; g.lineWidth = 3; g.beginPath(); g.arc(39, -88, 17, Math.PI, 0); g.stroke();

  // little tiled roof
  const roof = poly([[-104, -186], [-91, -222], [91, -222], [104, -186]]);
  paint(g, roof, COL.ruby, 5);
  g.save(); g.clip(roof);
  g.fillStyle = 'rgba(44,26,12,.14)'; g.fillRect(-106, -192, 212, 12);
  g.strokeStyle = 'rgba(44,26,12,.48)'; g.lineWidth = 1.6;
  for (let yy = -214; yy < -184; yy += 14) { g.beginPath(); g.moveTo(-102, yy); g.lineTo(102, yy); g.stroke(); }
  for (let xx = -92; xx < 96; xx += 20) { g.beginPath(); g.moveTo(xx, -218); g.lineTo(xx - 4, -184); g.stroke(); }
  g.restore();
  g.strokeStyle = COL.gold; g.lineWidth = 4; g.beginPath(); g.moveTo(-94, -222); g.lineTo(94, -222); g.stroke();
  g.strokeStyle = CONTOUR; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-94, -222); g.lineTo(94, -222); g.stroke();
  // finial
  paint(g, circle(0, -230, 8), COL.gold, 3.4);

  grass(g, rnd, -98, -54, 2, 5); grass(g, rnd, 56, 102, 2, 5);
  g.restore();
}

// ---------------------------------------------------------------------------
// Two-wheel wooden handcart, optional sacks/hay load
// ---------------------------------------------------------------------------
export function drawCart(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 5 + groundY * 3));
  const load = opts.load || 'sacks';
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  groundShadow(g, 154, 10, .22);

  // far handle / support leg
  paint(g, rectPath(-118, -64, 12, 64), '#5b3b20', 4);

  // wheel behind tray
  const wx = 18, wy = -42, wr = 42;
  const wheel = circle(wx, wy, wr);
  paint(g, wheel, '#6e4826', 5.2);
  g.save(); g.clip(wheel);
  g.fillStyle = '#4c3019'; g.fill(circle(wx, wy, wr - 9));
  g.fillStyle = 'rgba(255,238,196,.12)'; g.beginPath(); g.arc(wx - 8, wy - 8, wr - 14, 0, 7); g.fill();
  // spokes
  g.strokeStyle = '#8a5c32'; g.lineWidth = 7;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; g.beginPath(); g.moveTo(wx + Math.cos(a) * 8, wy + Math.sin(a) * 8); g.lineTo(wx + Math.cos(a) * (wr - 5), wy + Math.sin(a) * (wr - 5)); g.stroke(); }
  g.strokeStyle = 'rgba(44,26,12,.55)'; g.lineWidth = 1.5;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; g.beginPath(); g.moveTo(wx + Math.cos(a) * 10, wy + Math.sin(a) * 10); g.lineTo(wx + Math.cos(a) * (wr - 7), wy + Math.sin(a) * (wr - 7)); g.stroke(); }
  g.restore();
  outline(g, wheel, 5.2);
  paint(g, circle(wx, wy, 10), '#c9a45a', 3.8); g.fillStyle = COL.gold; g.beginPath(); g.arc(wx, wy, 4, 0, 7); g.fill();
  g.strokeStyle = CONTOUR; g.lineWidth = 2; g.beginPath(); g.arc(wx, wy, 4, 0, 7); g.stroke();

  // load behind tray
  if (load === 'hay') {
    const mound = smooth([[-108, -96], [-98, -138], [-58, -162], [-8, -160], [40, -140], [68, -110], [72, -96]], true, .35);
    paint(g, mound, '#c79a3a', 4.8);
    g.save(); g.clip(mound);
    for (let k = 0; k < 26; k++) { const x = -96 + rnd() * 150, y = -150 + rnd() * 50; brush(g, [[x, y], [x + 8 + rnd() * 12, y - 5 - rnd() * 8]], 1.6, { color: rnd() < .5 ? 'rgba(80,48,16,.5)' : 'rgba(255,232,150,.55)' }); }
    g.restore();
  } else if (load === 'sacks') {
    const sack1 = smooth([[-106, -96], [-108, -132], [-88, -152], [-58, -150], [-42, -126], [-42, -96]], true, .35);
    paint(g, sack1, '#cbb58a', 4.8);
    const sack2 = smooth([[-48, -96], [-52, -124], [-32, -142], [-2, -138], [16, -118], [16, -96]], true, .35);
    paint(g, sack2, '#bca47a', 4.8);
    for (const [sx, sy] of [[-78, -146], [-22, -136]]) {
      g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.beginPath(); g.moveTo(sx - 8, sy); g.lineTo(sx + 8, sy); g.stroke();
      g.strokeStyle = '#6e4a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx - 7, sy); g.lineTo(sx + 7, sy); g.stroke();
      brush(g, [[sx - 3, sy - 6], [sx - 8, sy - 12]], 1.5); brush(g, [[sx + 3, sy - 6], [sx + 8, sy - 12]], 1.5);
    }
    // tied neck folds
    g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1.4;
    for (const [sx, sy] of [[-78, -146], [-22, -136]]) { for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(sx + k * 3, sy + 2); g.lineTo(sx + k * 2, sy - 6); g.stroke(); } }
  }

  // tray: plank box with slats
  const tray = smooth([[-112, -100], [92, -100], [106, -48], [-100, -48]], true, .12);
  paint(g, tray, '#7a4e24', 5.2);
  g.save(); g.clip(tray);
  g.fillStyle = '#6b4220'; g.beginPath(); g.moveTo(-112, -100); g.lineTo(92, -100); g.lineTo(94, -88); g.lineTo(-106, -88); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.5;
  for (let xx = -78; xx < 100; xx += 22) { g.beginPath(); g.moveTo(xx, -88); g.lineTo(xx + 4, -48); g.stroke(); }
  for (let k = 0; k < 9; k++) { const x = -100 + rnd() * 190, y = -90 + rnd() * 36; brush(g, [[x, y], [x + 16, y + 1]], 1.2, { color: 'rgba(255,228,178,.18)' }); }
  g.restore();
  // rim board + iron corner straps
  paint(g, rectPath(-116, -106, 210, 10), '#8a5c32', 4);
  g.fillStyle = '#4d4b48'; g.fillRect(-104, -104, 6, 54); g.fillRect(86, -104, 6, 54); outline(g, rectPath(-104, -104, 6, 54), 1.5); outline(g, rectPath(86, -104, 6, 54), 1.5);
  // handles extending right
  paint(g, poly([[100, -86], [168, -78], [168, -66], [104, -70]]), '#6e4826', 4.2);
  paint(g, rrectPath(156, -84, 16, 18, 6), '#4f341d', 3.4);
  // axle cap
  paint(g, circle(18, -42, 6), '#4f4b46', 2.8);

  grass(g, rnd, -126, -108, 2, 2);
  g.restore();
}

// ---------------------------------------------------------------------------
// Market stall with striped awning and goods
// ---------------------------------------------------------------------------
export function drawMarketStall(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 3 + groundY * 5));
  const stripe = opts.stripe || COL.ruby;
  const cream = opts.cream || '#e3d3ae';
  const wood = opts.wood || '#6e4826';
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  groundShadow(g, 192, 12, .22);

  // back posts + top beam
  for (const sx of [-164, 164]) {
    paint(g, rectPath(sx - 7, -208, 14, 208), wood, 4.6);
    g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1.2; for (let yy = -196; yy < -20; yy += 32) { g.beginPath(); g.moveTo(sx - 3, yy); g.lineTo(sx + 3, yy + 9); g.stroke(); }
  }
  paint(g, rectPath(-178, -210, 356, 11), wood, 4.2);

  // awning roof with alternating stripes
  const roof = poly([[-196, -206], [-168, -246], [168, -246], [196, -206]]);
  g.save(); g.clip(roof);
  for (let i = 0; i < 10; i++) {
    const x0 = -196 + i * 39.2, x1 = x0 + 39.2;
    g.fillStyle = i % 2 ? cream : stripe;
    g.beginPath(); g.moveTo(x0, -206); g.lineTo(x0 + 28, -246); g.lineTo(x1 + 28, -246); g.lineTo(x1, -206); g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(44,26,12,.13)'; g.fillRect(-200, -220, 400, 14);
  stipple(g, -190, -244, 190, -208, 70, rnd);
  g.restore();
  outline(g, roof, 5);
  g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.4;
  for (let i = 1; i < 10; i++) { const x = -196 + i * 39.2; g.beginPath(); g.moveTo(x, -206); g.lineTo(x + 28, -246); g.stroke(); }

  // scalloped front valance
  const valance = new Path2D();
  valance.moveTo(-192, -206);
  for (let i = 0; i < 10; i++) {
    const x0 = -192 + i * 38.4;
    valance.quadraticCurveTo(x0 + 19.2, -180, x0 + 38.4, -206);
  }
  valance.lineTo(192, -206); valance.lineTo(192, -216); valance.lineTo(-192, -216); valance.closePath();
  g.save(); g.clip(valance);
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? cream : stripe; g.fillRect(-192 + i * 38.4, -218, 38.4, 40); }
  g.fillStyle = 'rgba(44,26,12,.12)'; g.fillRect(-194, -214, 388, 8);
  g.restore();
  outline(g, valance, 4.4);
  // gold trim line
  g.strokeStyle = COL.gold; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-190, -212); g.lineTo(190, -212); g.stroke();

  // table with hanging cloth and legs
  paint(g, rectPath(-140, -92, 280, 14), wood, 4.6);
  paint(g, rectPath(-146, -74, 292, 10), '#8a5c32', 3.8);
  for (const sx of [-130, 130]) paint(g, rectPath(sx - 7, -74, 14, 74), wood, 4.4);
  // table cloth across front with scalloped edge
  const cloth = new Path2D();
  cloth.moveTo(-148, -78); cloth.lineTo(148, -78); cloth.lineTo(148, -48);
  for (let i = 0; i < 6; i++) { const x1 = 148 - i * 49.3, x0 = x1 - 49.3; cloth.quadraticCurveTo((x0 + x1) / 2, -32, x0, -48); }
  cloth.closePath();
  paint(g, cloth, cream, 4.2);
  g.save(); g.clip(cloth);
  g.strokeStyle = 'rgba(44,26,12,.28)'; g.lineWidth = 1.4;
  for (let xx = -120; xx < 140; xx += 26) { g.beginPath(); g.moveTo(xx, -78); g.lineTo(xx + 3, -36); g.stroke(); }
  g.fillStyle = stripe; g.fillRect(-150, -78, 300, 8);
  g.fillStyle = COL.gold; g.fillRect(-150, -69, 300, 3);
  g.restore();
  outline(g, cloth, 4.2);

  // goods on table: baskets of apples, cabbages, bread, jug
  // left basket of red apples
  const basket = smooth([[-126, -92], [-118, -122], [-64, -124], [-52, -92]], true, .25);
  paint(g, basket, '#b98b4d', 4.4);
  g.strokeStyle = 'rgba(60,36,16,.55)'; g.lineWidth = 1.4;
  for (let yy = -112; yy < -90; yy += 8) { g.beginPath(); g.moveTo(-118, yy); g.quadraticCurveTo(-90, yy + 6, -56, yy); g.stroke(); }
  for (let xx = -110; xx < -58; xx += 11) { g.beginPath(); g.moveTo(xx, -92); g.lineTo(xx + 4, -120); g.stroke(); }
  outline(g, basket, 4.4);
  for (const [ax, ay] of [[-106, -124], [-90, -130], [-74, -125], [-98, -116], [-80, -116], [-64, -114]]) {
    const apple = circle(ax, ay, 10); paint(g, apple, COL.ruby, 3.4);
    g.fillStyle = 'rgba(255,210,160,.38)'; g.beginPath(); g.arc(ax - 3, ay - 3, 2.4, 0, 7); g.fill();
    brush(g, [[ax, ay - 9], [ax + 2, ay - 14]], 1.8);
  }
  // center: cabbages and a bread loaf
  for (const [bx, by, c] of [[-8, -104, '#6b8f3a'], [20, -108, '#7ea046'], [46, -102, '#5f7f35']]) {
    const cab = smooth([[bx - 19, by + 10], [bx - 17, by - 8], [bx, by - 20], [bx + 17, by - 8], [bx + 19, by + 10], [bx, by + 14]], true, .35);
    paint(g, cab, c, 3.8);
    g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.3;
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(bx, by + 11); g.quadraticCurveTo(bx + k * 14, by - 2, bx + k * 10, by - 12); g.stroke(); }
  }
  const loaf = smooth([[64, -94], [66, -110], [88, -114], [110, -108], [112, -94]], true, .4);
  paint(g, loaf, '#c9964a', 3.8);
  g.strokeStyle = 'rgba(66,38,14,.48)'; g.lineWidth = 1.5; for (let x = 76; x < 106; x += 11) { g.beginPath(); g.moveTo(x, -109); g.lineTo(x + 5, -98); g.stroke(); }

  // hanging sign: sun emblem on a small board under the awning
  paint(g, poly([[122, -206], [122, -188], [142, -182], [162, -188], [162, -206]]), '#d9c396', 3.4);
  g.fillStyle = COL.gold; g.beginPath(); g.arc(142, -194, 7, 0, 7); g.fill(); g.strokeStyle = CONTOUR; g.lineWidth = 1.8; g.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(142 + Math.cos(a) * 8, -194 + Math.sin(a) * 8); g.lineTo(142 + Math.cos(a) * 12, -194 + Math.sin(a) * 12); g.stroke(); }

  // crate by the leg, and a clay jug on the table corner
  const crate = rectPath(-166, -34, 42, 34); paint(g, crate, '#8a5c32', 4);
  g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-164, -24); g.lineTo(-126, -24); g.moveTo(-164, -14); g.lineTo(-126, -14); g.stroke();
  paint(g, rectPath(-164, -36, 4, 36), '#5b3b20', 1.5); paint(g, rectPath(-128, -36, 4, 36), '#5b3b20', 1.5);
  const jug = smooth([[-58, -92], [-62, -104], [-54, -112], [-50, -120], [-38, -120], [-34, -112], [-26, -104], [-30, -92]], true, .35);
  paint(g, jug, COL.amber, 3.8); g.fillStyle = '#5a3b20'; g.beginPath(); g.ellipse(-42, -120, 7, 3, 0, 0, 7); g.fill(); outline(g, ellipse(-42, -120, 7, 3), 2);
  g.strokeStyle = CONTOUR; g.lineWidth = 3; g.beginPath(); g.arc(-22, -106, 8, Math.PI * 1.4, Math.PI * .6); g.stroke();

  g.restore();
}

// ---------------------------------------------------------------------------
// Stylized medieval tree: oak (green), autumn (amber/olive), bare
// ---------------------------------------------------------------------------
export function drawTree(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 3 + groundY * 7));
  const variant = opts.variant || 'oak';
  const leafFill = variant === 'autumn' ? '#c68a2e' : variant === 'bare' ? null : COL.green;
  const leafLight = variant === 'autumn' ? '#e0b04a' : '#4f903e';
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  groundShadow(g, 118, 13, .24);

  // trunk + roots
  const trunk = smooth([[-36, 4], [-28, -24], [-24, -88], [-38, -136], [-28, -150], [-8, -122], [0, -150], [12, -122], [32, -146], [42, -132], [28, -86], [30, -22], [42, 4], [16, 0], [0, 6], [-16, 0]], true, .2);
  paint(g, trunk, '#7a4e24', 5);
  g.save(); g.clip(trunk);
  g.fillStyle = 'rgba(44,26,12,.18)'; g.fillRect(8, -150, 40, 154);
  for (let k = 0; k < 9; k++) { const x = -26 + k * 7 + rnd() * 3; brush(g, [[x, 0], [x + (k % 2 ? 4 : -4), -60], [x + (k % 2 ? -2 : 5), -138]], 1.5, { color: 'rgba(44,26,12,.48)' }); }
  g.fillStyle = 'rgba(255,230,190,.14)'; g.beginPath(); g.ellipse(-10, -70, 6, 54, -.06, 0, 7); g.fill();
  stipple(g, -28, -136, 28, -2, 60, rnd);
  g.restore();

  // branches
  const branches = [
    [[-6, -118], [-54, -172], [-88, -196]],
    [[8, -120], [58, -176], [88, -210]],
    [[0, -132], [2, -200], [-6, -238]],
    [[-22, -102], [-70, -130], [-104, -140]],
    [[24, -104], [74, -132], [106, -140]],
  ];
  if (variant !== 'bare') {
    // canopy built from flat overlapping blobs
    const blobs = [
      [-98, -206, 58, 48], [-42, -248, 62, 52], [22, -262, 66, 54], [84, -232, 62, 52],
      [104, -182, 56, 44], [40, -190, 68, 54], [-26, -192, 66, 54], [-84, -164, 54, 44],
      [-10, -224, 58, 46],
    ];
    blobs.forEach(([x, y, rx, ry], i) => {
      const blob = ellipse(x, y, rx, ry, (i % 3 - 1) * .16);
      const fill = i % 3 === 0 ? leafLight : i % 3 === 1 ? leafFill : (variant === 'autumn' ? '#b87826' : '#2c7434');
      paint(g, blob, fill, 4.8);
      g.save(); g.clip(blob);
      // darker underside
      g.fillStyle = 'rgba(38,52,16,.22)'; g.beginPath(); g.ellipse(x + 8, y + ry * .62, rx * .9, ry * .5, 0, 0, 7); g.fill();
      // leaf-cluster marks in brown grisaille
      for (let k = 0; k < 15; k++) {
        const lx = x - rx * .8 + rnd() * rx * 1.6, ly = y - ry * .7 + rnd() * ry * 1.35;
        g.strokeStyle = rnd() < .65 ? 'rgba(44,26,12,.42)' : 'rgba(255,238,180,.3)';
        g.lineWidth = 1.5; g.beginPath(); g.arc(lx, ly, 5 + rnd() * 4, rnd() * 3, rnd() * 3 + 1.4); g.stroke();
      }
      g.restore();
    });
  } else {
    // a few bare twigs
    for (const [x0, y0, x1, y1] of [[-88, -196, -110, -228], [88, -210, 112, -240], [-6, -238, -30, -270], [106, -140, 130, -160], [-104, -140, -124, -168]]) {
      brush(g, [[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]], 8, { color: CONTOUR }); brush(g, [[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]], 4.2, { color: '#7a4e24' });
    }
  }

  // branches painted over the canopy base so the structure reads
  branches.forEach(b => { brush(g, b, 13, { color: CONTOUR }); brush(g, b, 7.5, { color: '#7a4e24' }); });

  grass(g, rnd, -88, -36, 4, 5); grass(g, rnd, 36, 92, 4, 6);
  g.restore();
}

// ---------------------------------------------------------------------------
// Haystack
// ---------------------------------------------------------------------------
export function drawHaystack(g, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 5 + groundY));
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  groundShadow(g, 108, 11, .22);

  const stack = smooth([[-88, 0], [-96, -46], [-78, -98], [-44, -138], [-8, -154], [0, -174], [10, -154], [46, -138], [80, -98], [96, -46], [88, 0]], true, .36);
  paint(g, stack, '#c79a3a', 5);
  g.save(); g.clip(stack);
  // shaded right/lower side
  g.fillStyle = 'rgba(80,46,14,.18)'; g.beginPath(); g.ellipse(40, -42, 78, 80, 0, 0, 7); g.fill();
  // straw strokes
  for (let k = 0; k < 110; k++) {
    const x = -92 + rnd() * 184, y = -154 + rnd() * 150;
    const len = 8 + rnd() * 18;
    const col = rnd() < .55 ? 'rgba(80,48,16,.55)' : 'rgba(255,232,150,.6)';
    brush(g, [[x, y], [x + len * .45, y - len * .7], [x + len, y - len * .25]], 1.6 + rnd() * .9, { color: col, w0: .5, w1: .15 });
  }
  // horizontal binding ropes
  g.strokeStyle = CONTOUR; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-80, -70); g.quadraticCurveTo(0, -58, 80, -70); g.stroke();
  g.strokeStyle = '#a88452'; g.lineWidth = 2; g.beginPath(); g.moveTo(-80, -70); g.quadraticCurveTo(0, -58, 80, -70); g.stroke();
  g.restore();

  // loose straw at the base
  for (let k = 0; k < 12; k++) {
    const x = -95 + rnd() * 190, y = -2 + rnd() * 4;
    brush(g, [[x, y], [x + 10 + rnd() * 12, y - 4 + rnd() * 6]], 2, { color: rnd() < .5 ? 'rgba(80,48,16,.6)' : '#d9b452' });
  }
  // a wooden pitchfork leaning on the stack
  g.save(); g.translate(88, 0); g.rotate(.16);
  brush(g, [[0, 0], [2, -96]], 10, { color: CONTOUR }); brush(g, [[0, 0], [2, -96]], 5.4, { color: '#8a5c32' });
  g.strokeStyle = CONTOUR; g.lineWidth = 8; g.beginPath(); g.moveTo(-14, -96); g.lineTo(18, -98); g.stroke();
  g.strokeStyle = '#6b5240'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(-14, -96); g.lineTo(18, -98); g.stroke();
  for (const tx of [-14, 2, 18]) { brush(g, [[tx, -98], [tx + (tx - 2) * .3, -126]], 7, { color: CONTOUR }); brush(g, [[tx, -98], [tx + (tx - 2) * .3, -126]], 3.4, { color: '#8f8174' }); }
  g.restore();

  grass(g, rnd, 56, 100, 4, 4);
  g.restore();
}

// ---------------------------------------------------------------------------
// Standalone flat crown (for chapter cards, icons and close-ups)
// ---------------------------------------------------------------------------
export function drawCrown(g, cx, cy, r, opts = {}) {
  const color = opts.color || COL.gold;
  const ink = opts.ink || COL.ruby;
  const lw = opts.lw || Math.max(3.2, r * .09);
  const w = r * 1.95, x = cx - w / 2, baseY = cy + r * .58;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = CONTOUR; g.lineWidth = lw;
  // base band
  const band = rrectPath(x, baseY - r * .28, w, r * .34, r * .08);
  g.fillStyle = color; g.fill(band); g.stroke(band);
  // points
  const pts = poly([
    [x, baseY - r * .28], [x - r * .06, cy - r * .62], [x + w * .16, cy - r * .22],
    [x + w * .3, cy - r * .74], [x + w * .5, cy - r * .28],
    [x + w * .7, cy - r * .74], [x + w * .84, cy - r * .22],
    [x + w * 1.06, cy - r * .62], [x + w, baseY - r * .28],
  ]);
  g.fillStyle = color; g.fill(pts); g.stroke(pts);
  // inner shading and engraved lines (brown grisaille)
  g.save(); g.clip(pts);
  g.fillStyle = 'rgba(80,44,12,.16)'; g.fillRect(x, baseY - r * .52, w, r * .3);
  g.strokeStyle = 'rgba(44,26,12,.45)'; g.lineWidth = Math.max(1.4, r * .035);
  for (let i = 0; i < 4; i++) { const xx = x + w * (.2 + i * .2); g.beginPath(); g.moveTo(xx, baseY - r * .36); g.lineTo(xx + (i - 1.5) * r * .08, cy - r * .18); g.stroke(); }
  g.restore();
  // jewels on band
  for (const [u, c] of [[.14, COL.ruby], [.32, COL.cobalt], [.5, COL.ruby], [.68, COL.green], [.86, COL.ruby]]) {
    g.fillStyle = c; g.strokeStyle = CONTOUR; g.lineWidth = Math.max(2, r * .055);
    g.beginPath(); g.arc(x + w * u, baseY - r * .11, r * .095, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,238,200,.4)'; g.beginPath(); g.arc(x + w * u - r * .03, baseY - r * .14, r * .028, 0, 7); g.fill();
  }
  // pearls on the three main points
  for (const [px, py] of [[x + w * .16, cy - r * .22], [x + w * .5, cy - r * .28], [x + w * .84, cy - r * .22]]) {
    g.fillStyle = COL.gold2; g.strokeStyle = CONTOUR; g.lineWidth = Math.max(2.2, r * .06);
    g.beginPath(); g.arc(px, py, r * .105, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,244,204,.5)'; g.beginPath(); g.arc(px - r * .03, py - r * .035, r * .03, 0, 7); g.fill();
  }
  g.restore();
}
