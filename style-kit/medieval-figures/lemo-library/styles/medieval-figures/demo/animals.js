// animals.js — medieval farmyard animals in the Medieval Figures matte tempera style.
// Exports drawAnimal(g, kind, cx, groundY, scale, opts).
// kinds: chicken | duck | goose | cow | sheep | pig
// (cx, groundY) = centre of the feet on the ground; animals face right unless opts.flip is true.
// opts.variant: chicken => 'hen' (default) | 'rooster'; duck => 'duck' (default) | 'drake';
//               sheep => 'cream' (default) | 'dark'; pig => 'pink' (default) | 'spotted'.

import { COL, CONTOUR, brush, smooth, poly, circle, ellipse } from './medieval-core.js';

function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const LW = 4.4;
function outline(g, path, lw = LW) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = CONTOUR; g.lineWidth = lw; g.stroke(path); g.restore();
}
function paint(g, path, fill, lw = LW) {
  g.fillStyle = fill; g.fill(path);
  if (lw) outline(g, path, lw);
}
function stipple(g, x0, y0, x1, y1, n, rnd, dark = 'rgba(44,26,12,') {
  for (let k = 0; k < n; k++) {
    g.fillStyle = `${dark}${(.08 + rnd() * .14).toFixed(3)})`;
    g.beginPath(); g.arc(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), .5 + rnd() * 1.2, 0, 7); g.fill();
  }
}
function shadow(g, rx, ry = 8, cx = 0, alpha = .24) {
  g.fillStyle = `rgba(46,27,14,${alpha})`; g.beginPath(); g.ellipse(cx, 1, rx, ry, 0, 0, 7); g.fill();
}
function foot(g, x, y, w, color = '#d39a36') {
  // three-toed bird foot, y = ground
  for (const [dx, len] of [[-0.65, 10], [0, 13], [0.65, 10]]) {
    g.strokeStyle = CONTOUR; g.lineWidth = 4.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + dx * len, y); g.stroke();
    g.strokeStyle = color; g.lineWidth = 2.3; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + dx * len, y); g.stroke();
  }
  g.strokeStyle = CONTOUR; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - w, y + 1); g.stroke();
  g.strokeStyle = color; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - w, y + 1); g.stroke();
}
function featherArcs(g, cx, cy, rx, ry, rows, rnd, color = 'rgba(44,26,12,.48)') {
  g.save(); g.strokeStyle = color; g.lineWidth = 1.45; g.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const y = cy - ry + (r + .5) * (ry * 2 / rows);
    const span = Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / ry, 2))) * rx;
    for (let x = cx - span + 4 + (r & 1) * 4; x < cx + span - 3; x += 9) {
      g.beginPath(); g.arc(x, y, 4.4, Math.PI * 1.04, Math.PI * .12, true); g.stroke();
    }
  }
  g.restore();
}

function drawChicken(g, rnd, o) {
  const rooster = o.variant === 'rooster';
  const base = o.color || (rooster ? '#9a4b25' : '#c4894b');
  const wing = rooster ? '#6e3420' : '#a96c34';
  const tail = rooster ? '#26463c' : '#77502e';
  shadow(g, rooster ? 36 : 30, 7, 0);
  // legs
  for (const lx of [-9, 9]) {
    g.strokeStyle = CONTOUR; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, -25); g.lineTo(lx * 1.2, -4); g.stroke();
    g.strokeStyle = '#d39a36'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(lx, -25); g.lineTo(lx * 1.2, -4); g.stroke();
    foot(g, lx * 1.2, 0, 5, '#d39a36');
  }
  // tail feathers behind body
  const tails = rooster
    ? [[[-30, -50], [-62, -72], [-68, -104], [-52, -90], [-34, -62]], [[-24, -48], [-54, -84], [-44, -114], [-32, -88], [-18, -58]], [[-18, -52], [-36, -92], [-24, -118], [-10, -90], [-8, -60]]]
    : [[[-26, -48], [-52, -62], [-56, -78], [-40, -68], [-24, -56]], [[-24, -42], [-50, -48], [-58, -62], [-38, -52], [-20, -48]], [[-24, -36], [-48, -34], [-56, -44], [-38, -36], [-20, -40]]];
  tails.forEach((pts, i) => {
    const p = smooth(pts, true, .4);
    paint(g, p, i === 0 ? tail : (rooster ? '#32594a' : '#6d4529'), 3.8);
    g.save(); g.clip(p); brush(g, [[pts[0][0], pts[0][1]], [pts[2][0] + 4, pts[2][1] + 8], [pts[3][0], pts[3][1]]], 1.4, { color: 'rgba(240,214,150,.26)' }); g.restore();
  });
  // body
  const body = smooth([[-34, -42], [-28, -62], [-6, -72], [16, -68], [32, -54], [36, -40], [26, -26], [4, -20], [-18, -22], [-30, -30]], true, .45);
  paint(g, body, base);
  g.save(); g.clip(body);
  stipple(g, -32, -70, 34, -22, 32, rnd);
  // neck hackle feathers if rooster
  if (rooster) {
    g.fillStyle = '#d59a3e'; g.beginPath(); g.ellipse(22, -60, 16, 24, -.4, 0, 7); g.fill();
    for (let k = 0; k < 6; k++) brush(g, [[14 + k * 3, -72 + k], [22 + k * 2, -58 + k * 2], [27 + k * 1.5, -46 + k * 2]], 2.1, { color: 'rgba(52,28,12,.35)' });
  }
  g.restore();
  // wing
  const wp = smooth([[-22, -55], [-2, -61], [18, -55], [27, -44], [12, -34], [-6, -35], [-21, -43]], true, .42);
  paint(g, wp, wing, 3.4);
  g.save(); g.clip(wp); featherArcs(g, 2, -48, 24, 13, 3, rnd); g.restore();
  // neck and head
  const neck = smooth([[14, -56], [22, -72], [28, -90], [38, -100], [52, -97], [61, -86], [58, -74], [48, -69], [38, -66], [30, -54], [24, -44]], true, .45);
  paint(g, neck, rooster ? '#d59a3e' : base);
  // comb
  const combPts = rooster
    ? [[36, -99], [34, -117], [41, -108], [45, -121], [50, -108], [56, -115], [57, -99], [50, -94], [42, -95]]
    : [[38, -98], [38, -109], [44, -103], [48, -111], [53, -102], [58, -104], [56, -94], [46, -93]];
  paint(g, smooth(combPts, true, .3), COL.ruby, 3.2);
  // wattle
  paint(g, smooth([[52, -76], [58, -76], [57, -66], [52, -63], [49, -69]], true, .4), COL.ruby, 2.8);
  // beak
  const beak = smooth([[57, -87, 1], [75, -82], [58, -77, 1]], true, .15);
  paint(g, beak, '#dd9b2d', 3.1);
  g.strokeStyle = 'rgba(52,28,12,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(58, -82); g.lineTo(71, -82); g.stroke();
  // eye
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(50, -88, 2.8, 0, 7); g.fill();
  g.strokeStyle = 'rgba(244,228,190,.75)'; g.lineWidth = 1.1; g.beginPath(); g.arc(50, -88, 3.7, -2.4, -.8); g.stroke();
  // a few grisaille breast strokes
  brush(g, [[24, -48], [28, -40], [26, -30]], 1.6, { color: 'rgba(48,26,12,.35)' });
  brush(g, [[-24, -42], [-18, -30], [-12, -26]], 1.6, { color: 'rgba(48,26,12,.35)' });
}

function drawDuck(g, rnd, o) {
  const drake = o.variant === 'drake';
  const base = drake ? '#b6ac8e' : '#a9845c';
  shadow(g, 44, 7, 0);
  // legs/webbed feet
  for (const lx of [-7, 11]) {
    g.strokeStyle = CONTOUR; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, -18); g.lineTo(lx, -3); g.stroke();
    g.strokeStyle = '#d78f2e'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(lx, -18); g.lineTo(lx, -3); g.stroke();
    const web = smooth([[lx - 2, -4], [lx + 12, -2], [lx + 17, 1, 1], [lx + 8, 1], [lx + 1, 2], [lx - 6, 1]], true, .3);
    paint(g, web, '#d78f2e', 2.7);
    g.strokeStyle = 'rgba(52,28,12,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, -1); g.lineTo(lx + 10, 0); g.stroke();
  }
  // tail
  const tail = smooth([[-34, -36], [-58, -50], [-70, -44], [-54, -28], [-34, -22]], true, .4);
  paint(g, tail, drake ? '#5d5a4b' : '#8a6a47', 3.8);
  // body
  const body = smooth([[-44, -26], [-34, -46], [-8, -54], [20, -50], [38, -40], [34, -22], [12, -11], [-16, -10], [-38, -17]], true, .45);
  paint(g, body, base);
  g.save(); g.clip(body);
  stipple(g, -42, -52, 36, -12, 46, rnd);
  if (drake) {
    // chestnut breast
    g.fillStyle = '#7c4227'; const br = smooth([[14, -52], [36, -48], [40, -30], [24, -12], [8, -16], [10, -34]], true, .4); g.fill(br);
  }
  g.restore();
  // folded wing
  const wing = smooth([[-25, -44], [-2, -52], [19, -45], [21, -30], [2, -23], [-20, -28]], true, .42);
  paint(g, wing, drake ? '#928d74' : '#977953', 3.4);
  g.save(); g.clip(wing);
  featherArcs(g, -2, -37, 23, 14, 3, rnd);
  if (drake) { g.fillStyle = COL.cobalt; const spec = smooth([[6, -37, 1], [20, -34], [21, -26, 1], [8, -28, 1]], true, .2); g.fill(spec); outline(g, spec, 1.8); g.fillStyle = COL.white; g.fillRect(8, -33, 9, 3); }
  g.restore();
  // neck + head
  const neck = smooth([[16, -50], [25, -64], [28, -82], [38, -96], [51, -98], [61, -89], [61, -77], [52, -70], [42, -66], [36, -52], [24, -40]], true, .45);
  paint(g, neck, drake ? '#2f6b47' : '#a9845c');
  if (drake) {
    // white collar ring
    g.strokeStyle = COL.white; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(25, -55); g.quadraticCurveTo(34, -58, 41, -52); g.stroke();
    g.strokeStyle = CONTOUR; g.lineWidth = 1.8; g.beginPath(); g.moveTo(25, -59); g.quadraticCurveTo(34, -62, 42, -56); g.stroke();
    g.beginPath(); g.moveTo(25, -51); g.quadraticCurveTo(34, -54, 41, -48); g.stroke();
    // green head grisaille
    g.save(); g.clip(neck); stipple(g, 28, -98, 62, -68, 18, rnd, 'rgba(18,40,24,'); g.restore();
  }
  // bill
  const bill = smooth([[58, -88, 1], [80, -86], [83, -80], [70, -79], [58, -79, 1]], true, .3);
  paint(g, bill, drake ? '#d9a52d' : '#a37737', 3.1);
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(65, -85, 1.1, 0, 7); g.fill();
  // eye
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(51, -88, 2.5, 0, 7); g.fill();
  g.strokeStyle = 'rgba(244,228,190,.75)'; g.lineWidth = 1; g.beginPath(); g.arc(51, -88, 3.2, -2.3, -.9); g.stroke();
}

function drawGoose(g, rnd, o) {
  shadow(g, 58, 8, 2);
  // legs
  for (const lx of [-10, 16]) {
    g.strokeStyle = CONTOUR; g.lineWidth = 5.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, -25); g.lineTo(lx, -4); g.stroke();
    g.strokeStyle = '#d78f2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, -25); g.lineTo(lx, -4); g.stroke();
    const web = smooth([[lx - 3, -5], [lx + 13, -3], [lx + 20, 1, 1], [lx + 8, 1], [lx, 2], [lx - 8, 1]], true, .3);
    paint(g, web, '#d78f2e', 3);
  }
  // tail
  const tail = smooth([[-48, -58], [-68, -72], [-82, -64], [-62, -46], [-44, -42]], true, .35);
  paint(g, tail, '#cfc8b3', 4);
  // body
  const body = smooth([[-54, -46], [-38, -72], [-4, -82], [30, -74], [48, -56], [44, -34], [18, -18], [-18, -16], [-46, -28]], true, .45);
  paint(g, body, '#d9d6c5');
  g.save(); g.clip(body);
  stipple(g, -52, -80, 46, -18, 55, rnd);
  g.fillStyle = 'rgba(80,84,76,.12)'; g.beginPath(); g.ellipse(-26, -42, 26, 18, -.2, 0, 7); g.fill();
  g.restore();
  // big folded wing
  const wing = smooth([[-30, -62], [-4, -72], [22, -62], [28, -42], [8, -28], [-18, -34], [-30, -46]], true, .42);
  paint(g, wing, '#c3bfa9', 3.6);
  g.save(); g.clip(wing);
  featherArcs(g, 0, -50, 29, 21, 4, rnd);
  brush(g, [[-20, -56], [0, -62], [18, -54]], 1.6, { color: 'rgba(48,28,14,.4)' });
  g.restore();
  // long neck and head
  const neck = smooth([[24, -68], [30, -92], [36, -118], [46, -140], [60, -146], [72, -138], [74, -124], [64, -115], [56, -118], [52, -94], [48, -58], [32, -44]], true, .48);
  paint(g, neck, '#dedbc9');
  // neck throat folds
  for (const yy of [-98, -114, -130]) brush(g, [[40, yy], [46, yy + 4], [50, yy + 2]], 1.5, { color: 'rgba(48,28,14,.36)' });
  // orange bill with basal knob
  const bill = smooth([[66, -133], [86, -134], [92, -128], [78, -121], [65, -122]], true, .3);
  paint(g, bill, '#d88f2e', 3.2);
  g.fillStyle = '#d88f2e'; g.strokeStyle = CONTOUR; g.lineWidth = 2.8; g.beginPath(); g.ellipse(70, -135, 6, 5, -.4, 0, 7); g.fill(); g.stroke();
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(80, -131, 1.1, 0, 7); g.fill();
  // eye
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(60, -131, 2.5, 0, 7); g.fill();
  g.strokeStyle = 'rgba(244,228,190,.75)'; g.lineWidth = 1; g.beginPath(); g.arc(60, -131, 3.2, -2.3, -.9); g.stroke();
  // a few loose belly feathers
  brush(g, [[-30, -28], [-10, -22], [10, -22]], 1.7, { color: 'rgba(48,28,14,.32)' });
}

function drawCow(g, rnd, o) {
  const brown = o.variant === 'brown';
  const base = brown ? '#9d6a43' : '#d9ccb4';
  const patch = brown ? '#d9ccb4' : '#8a5231';
  shadow(g, 96, 11, 4);
  // far legs (darker)
  for (const lx of [-52, 42]) {
    const p = smooth([[lx - 7, -40], [lx + 7, -40], [lx + 6, -18], [lx + 7, -4], [lx - 7, -4], [lx - 6, -18]], true, .2);
    paint(g, p, brown ? '#7f5435' : '#b7a88e', 4);
    const h = smooth([[lx - 8, -5], [lx + 8, -5], [lx + 8, 0], [lx - 8, 0]], true, .15); paint(g, h, '#4d3a29', 3);
  }
  // tail hanging behind
  g.strokeStyle = CONTOUR; g.lineWidth = 6.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-72, -84); g.bezierCurveTo(-90, -66, -86, -44, -80, -30); g.stroke();
  g.strokeStyle = brown ? '#7a5032' : '#c3b59c'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-72, -84); g.bezierCurveTo(-90, -66, -86, -44, -80, -30); g.stroke();
  const tuft = smooth([[-86, -34], [-74, -32], [-76, -15], [-84, -10], [-89, -20]], true, .4); paint(g, tuft, '#5a422d', 3.2);
  // body
  const body = smooth([[-74, -86], [-48, -108], [-4, -114], [42, -108], [72, -94], [82, -72], [72, -48], [42, -36], [-8, -34], [-52, -40], [-76, -58]], true, .45);
  paint(g, body, base);
  g.save(); g.clip(body);
  // flat coat patches
  const blobs = [[-52, -86, 28, 23, -.4], [-2, -56, 26, 22, .3], [46, -94, 24, 19, .2], [22, -40, 17, 10, 0]];
  g.fillStyle = patch; for (const [bx, by, rx, ry, rot] of blobs) { g.beginPath(); g.ellipse(bx, by, rx, ry, rot, 0, 7); g.fill(); }
  // matte coat strokes along belly/back
  g.strokeStyle = 'rgba(44,26,12,.28)'; g.lineWidth = 1.4;
  for (let k = 0; k < 12; k++) { const sx = -64 + k * 11 + rnd() * 4, sy = -98 + rnd() * 14; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 4, sy + 8 + rnd() * 5); g.stroke(); }
  for (let k = 0; k < 10; k++) { const sx = -58 + k * 11, sy = -44 + rnd() * 5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 3, sy - 7 - rnd() * 4); g.stroke(); }
  stipple(g, -72, -108, 78, -36, 55, rnd);
  g.restore();
  // udder
  const ud = smooth([[-26, -38], [-8, -40], [-6, -26], [-14, -20], [-24, -24]], true, .4); paint(g, ud, '#d6a08c', 3.2);
  for (let k = 0; k < 3; k++) { g.strokeStyle = CONTOUR; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-20 + k * 5, -23); g.lineTo(-20 + k * 5, -15); g.stroke(); g.strokeStyle = '#d6a08c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-20 + k * 5, -23); g.lineTo(-20 + k * 5, -15); g.stroke(); }
  // near legs
  for (const [lx, legColor] of [[-40, base], [54, base]]) {
    const p = smooth([[lx - 9, -40], [lx + 9, -40], [lx + 7, -18], [lx + 9, -4], [lx - 9, -4], [lx - 8, -18]], true, .2);
    paint(g, p, legColor, 4.2);
    g.strokeStyle = 'rgba(44,26,12,.3)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(lx - 3, -34); g.lineTo(lx - 2, -8); g.stroke();
    const h = smooth([[lx - 10, -6], [lx + 10, -6], [lx + 10, 0], [lx - 10, 0]], true, .15); paint(g, h, '#4d3a29', 3.3);
  }
  // neck + head
  const head = smooth([[52, -102], [66, -118], [88, -126], [108, -118], [118, -104], [125, -94], [138, -88], [143, -78], [135, -68], [114, -66], [96, -74], [78, -72], [54, -82]], true, .46);
  paint(g, head, base);
  g.save(); g.clip(head);
  // patch over eye/ear and pale muzzle
  g.fillStyle = patch; g.beginPath(); g.ellipse(92, -108, 20, 15, -.3, 0, 7); g.fill();
  g.fillStyle = '#d8ad98'; g.beginPath(); g.ellipse(128, -79, 15, 12, -.2, 0, 7); g.fill();
  stipple(g, 58, -118, 138, -66, 28, rnd);
  g.restore();
  outline(g, head, 4.4);
  // ear
  const ear = smooth([[84, -120], [70, -130], [62, -124], [72, -114], [82, -112]], true, .4); paint(g, ear, brown ? '#8d5d3c' : '#cbb99d', 3.4);
  // horns
  for (const [hx, hy, s] of [[90, -125, 1], [104, -128, 1]]) {
    const h = smooth([[hx - 3, hy], [hx - 6 * s, hy - 10], [hx + 3 * s, hy - 17], [hx + 7 * s, hy - 12], [hx + 3 * s, hy - 6], [hx + 3 * s, hy]], true, .35);
    paint(g, h, '#d8c394', 3.2);
  }
  // eye: almond lid + dark pupil
  brush(g, [[108, -105], [114, -108], [120, -105]], 2.8, { w0: .4, w1: .4 });
  g.fillStyle = CONTOUR; g.beginPath(); g.ellipse(114, -101, 5.6, 3.4, -.1, 0, 7); g.fill();
  g.fillStyle = '#efe2c6'; g.beginPath(); g.arc(112.5, -102, 1.35, 0, 7); g.fill();
  // nostril + mouth
  g.fillStyle = CONTOUR; g.beginPath(); g.ellipse(131, -84, 3, 2.2, -.3, 0, 7); g.fill();
  brush(g, [[123, -70], [134, -71], [141, -75]], 2.1, { color: 'rgba(44,26,12,.68)' });
  brush(g, [[54, -88], [64, -82], [74, -80]], 1.8, { color: 'rgba(44,26,12,.36)' });
}

function drawSheep(g, rnd, o) {
  const dark = o.variant === 'dark';
  const wool = dark ? '#6e6556' : '#ded4b9';
  const woolShade = dark ? '#5b5346' : '#c3b697';
  shadow(g, 65, 9, 0);
  // legs
  for (const lx of [-38, 22]) {
    const p = smooth([[lx - 5, -34], [lx + 5, -34], [lx + 4, -12], [lx + 5, -4], [lx - 5, -4], [lx - 4, -12]], true, .2);
    paint(g, p, '#5f5040', 3.6);
    const h = smooth([[lx - 6, -5], [lx + 6, -5], [lx + 6, 0], [lx - 6, 0]], true, .15); paint(g, h, '#3f3226', 2.8);
  }
  // tail puff
  const tp = smooth([[-66, -58], [-58, -70], [-48, -66], [-44, -54], [-52, -44], [-62, -46]], true, .42); paint(g, tp, wool, 4);
  // fluffy body silhouette
  const body = smooth([[-60, -58], [-54, -82], [-32, -96], [-6, -98], [20, -94], [44, -84], [58, -64], [58, -44], [44, -28], [18, -21], [-8, -20], [-34, -25], [-52, -40]], true, .5);
  paint(g, body, wool);
  g.save(); g.clip(body);
  // soft shade under belly as flat layered wash
  g.fillStyle = woolShade; g.globalAlpha = .65; g.beginPath(); g.ellipse(-2, -24, 58, 16, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // curly fleece marks
  g.strokeStyle = dark ? 'rgba(32,24,16,.38)' : 'rgba(78,54,28,.42)'; g.lineWidth = 1.45; g.lineCap = 'round';
  for (let k = 0; k < 90; k++) {
    const cx = -54 + rnd() * 110, cy = -94 + rnd() * 68, r = 3 + rnd() * 3;
    g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.05 + rnd(), Math.PI * 2.2 + rnd()); g.stroke();
  }
  stipple(g, -58, -96, 56, -22, 55, rnd, dark ? 'rgba(24,18,12,' : 'rgba(80,56,28,');
  g.restore();
  // little wool tufts on outline (a few scallops drawn over contour)
  for (const [tx, ty, r] of [[-46, -84, 9], [-20, -97, 10], [10, -97, 10], [36, -88, 9], [50, -68, 9], [-56, -62, 8], [-8, -21, 8], [20, -22, 8], [42, -32, 8]]) {
    const p = smooth([[tx - r, ty], [tx - r * .7, ty - r * .72], [tx, ty - r], [tx + r * .7, ty - r * .72], [tx + r, ty], [tx + r * .68, ty + r * .7], [tx, ty + r * .92], [tx - r * .68, ty + r * .7]], true, .5);
    g.fillStyle = wool; g.fill(p); outline(g, p, 3.2);
    g.strokeStyle = 'rgba(70,48,24,.4)'; g.lineWidth = 1.2; g.beginPath(); g.arc(tx, ty, r * .42, .3, 2.8); g.stroke();
  }
  // dark face
  const face = smooth([[42, -72], [56, -86], [72, -86], [83, -76], [84, -62], [74, -49], [59, -46], [47, -55]], true, .46);
  paint(g, face, dark ? '#433a30' : '#62503e', 4);
  // forelock wool between ears
  for (const [tx, ty, r] of [[56, -87, 8], [68, -88, 8], [62, -80, 7]]) {
    const p = smooth([[tx - r, ty], [tx, ty - r], [tx + r, ty], [tx, ty + r * .8]], true, .5); paint(g, p, wool, 3);
  }
  // ears
  for (const [ex, ey, rot, col] of [[45, -77, .45, '#544437'], [82, -80, -.35, '#544437']]) {
    const ear = smooth([[ex - 10, ey - 2], [ex + 2, ey - 5], [ex + 9, ey + 2], [ex - 2, ey + 6]], true, .45);
    g.save(); g.translate(ex, ey); g.rotate(rot); const ep = smooth([[-10, -2], [2, -5], [9, 2], [-2, 6]], true, .45); paint(g, ep, col, 3); g.restore();
  }
  // eyes: wide pale medieval sheep eyes with dark bar pupil
  for (const [ex, ey, r] of [[57, -67, 4.6], [74, -69, 4.1]]) {
    g.fillStyle = '#eadfbf'; g.strokeStyle = CONTOUR; g.lineWidth = 2.2; g.beginPath(); g.ellipse(ex, ey, r, r * .72, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = CONTOUR; g.beginPath(); g.ellipse(ex + .8, ey, r * .28, r * .58, 0, 0, 7); g.fill();
  }
  // nose + mouth lines
  brush(g, [[65, -57], [64, -52], [67, -50]], 1.8, { color: 'rgba(222,196,150,.45)' });
  brush(g, [[63, -49], [69, -49], [75, -52]], 1.5, { color: 'rgba(28,16,8,.55)' });
  // small fluffy cheek
  for (const [tx, ty, r] of [[45, -50, 6], [53, -46, 5]]) { const p = smooth([[tx - r, ty], [tx, ty - r], [tx + r, ty], [tx, ty + r]], true, .5); paint(g, p, wool, 2.7); }
}

function drawPig(g, rnd, o) {
  const spotted = o.variant === 'spotted';
  const base = spotted ? '#b98272' : '#d4a091';
  const spot = '#6f4d3e';
  shadow(g, 64, 9, 0);
  // far legs
  for (const lx of [-34, 28]) {
    const p = smooth([[lx - 7, -30], [lx + 7, -30], [lx + 6, -14], [lx + 7, -4], [lx - 7, -4], [lx - 6, -14]], true, .16);
    paint(g, p, '#b77f71', 3.8);
    const h = smooth([[lx - 7, -5], [lx + 7, -5], [lx + 7, 0], [lx - 7, 0]], true, .15); paint(g, h, '#4c3a2d', 2.9);
  }
  // curly tail
  g.strokeStyle = CONTOUR; g.lineWidth = 6.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-54, -58); g.bezierCurveTo(-74, -66, -78, -48, -66, -46); g.bezierCurveTo(-58, -44, -62, -58, -70, -56); g.stroke();
  g.strokeStyle = base; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-54, -58); g.bezierCurveTo(-74, -66, -78, -48, -66, -46); g.bezierCurveTo(-58, -44, -62, -58, -70, -56); g.stroke();
  // round body
  const body = smooth([[-58, -34], [-60, -64], [-42, -84], [-6, -91], [30, -87], [54, -72], [64, -52], [58, -32], [34, -20], [-4, -18], [-36, -21]], true, .46);
  paint(g, body, base);
  g.save(); g.clip(body);
  if (spotted) for (const [sx, sy, rx, ry, a] of [[-32, -64, 22, 16, -.3], [10, -48, 20, 13, .2], [34, -78, 15, 11, .1], [-10, -78, 11, 8, 0]]) { g.fillStyle = spot; g.beginPath(); g.ellipse(sx, sy, rx, ry, a, 0, 7); g.fill(); }
  // dirty mud marks near belly and bristles
  g.fillStyle = 'rgba(96,72,50,.18)'; g.beginPath(); g.ellipse(8, -22, 44, 10, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 1.4; g.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const sx = -46 + k * 13, sy = -88 - (k % 2) * 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 2, sy - 7 - rnd() * 3); g.stroke(); }
  stipple(g, -58, -90, 62, -18, 36, rnd);
  g.restore();
  // near legs
  for (const lx of [-46, 38]) {
    const p = smooth([[lx - 9, -32], [lx + 9, -32], [lx + 8, -15], [lx + 9, -4], [lx - 9, -4], [lx - 8, -15]], true, .16);
    paint(g, p, base, 4);
    const h = smooth([[lx - 9, -5], [lx + 9, -5], [lx + 9, 0], [lx - 9, 0]], true, .15); paint(g, h, '#4c3a2d', 3);
  }
  // head: cheek & long snout
  const head = smooth([[42, -78], [60, -88], [80, -80], [90, -66], [108, -62], [121, -56], [121, -43], [106, -38], [86, -34], [66, -39], [48, -49]], true, .46);
  paint(g, head, base);
  g.save(); g.clip(head);
  if (spotted) { g.fillStyle = spot; g.beginPath(); g.ellipse(66, -66, 16, 12, -.2, 0, 7); g.fill(); }
  g.fillStyle = '#dfaa9a'; g.beginPath(); g.ellipse(114, -50, 11, 12, .1, 0, 7); g.fill();
  stipple(g, 46, -84, 118, -36, 22, rnd);
  g.restore();
  outline(g, head, 4.2);
  // snout disk + nostrils
  g.fillStyle = '#e1aea0'; g.strokeStyle = CONTOUR; g.lineWidth = 3.4; g.beginPath(); g.ellipse(119, -49, 8.5, 11.5, .15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = CONTOUR; g.beginPath(); g.ellipse(117, -53, 1.8, 3.2, .2, 0, 7); g.fill(); g.beginPath(); g.ellipse(121, -46, 1.8, 3.2, .2, 0, 7); g.fill();
  // floppy ear
  const ear = smooth([[54, -84], [46, -105], [60, -110], [72, -96], [68, -82]], true, .4); paint(g, ear, spotted ? '#9e6c5f' : '#c18878', 3.8);
  g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(54, -88); g.lineTo(52, -100); g.stroke();
  // eye + brow + mouth
  brush(g, [[80, -72], [86, -76], [92, -72]], 2.6, { w0: .4, w1: .4 });
  g.fillStyle = CONTOUR; g.beginPath(); g.arc(86, -66, 2.9, 0, 7); g.fill();
  g.strokeStyle = 'rgba(244,228,190,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(86, -66, 3.7, -2.3, -.9); g.stroke();
  brush(g, [[89, -41], [98, -36], [108, -37]], 2, { color: 'rgba(44,26,12,.64)' });
  // little trotter tufts / chin
  brush(g, [[64, -40], [68, -36], [73, -36]], 1.5, { color: 'rgba(44,26,12,.35)' });
}

export function drawAnimal(g, kind, cx, groundY, scale = 1, opts = {}) {
  const rnd = mulberry(opts.seed || Math.round(cx * 7 + groundY * 3 + kind.length * 13));
  g.save();
  g.translate(cx, groundY);
  g.scale(opts.flip ? -scale : scale, scale);
  if (kind === 'chicken' || kind === 'hen' || kind === 'rooster') drawChicken(g, rnd, opts);
  else if (kind === 'duck') drawDuck(g, rnd, opts);
  else if (kind === 'goose') drawGoose(g, rnd, opts);
  else if (kind === 'cow') drawCow(g, rnd, opts);
  else if (kind === 'sheep') drawSheep(g, rnd, opts);
  else if (kind === 'pig') drawPig(g, rnd, opts);
  else drawChicken(g, rnd, opts);
  g.restore();
}
