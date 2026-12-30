// commoners.js — medieval townsfolk and peasants in the Medieval Figures matte tempera style.
// Same 7.5-head elongated grammar, big hands, almond eyes and warm-umber contour as knight.js,
// but built from cloth tunics, kirtles, aprons, hoods, straw hats, wimples and work tools.
//
// Usage: drawCommoner(g, cx, groundY, scale, { role, pose, face, flip, ...colour overrides });
// roles: peasant | farmer | housewife | artisan | merchant
// poses: stand | walkA | walkB | carry | work | kneel

import { COL, CONTOUR, INK, smooth, poly, circle, ellipse, brush, line, Pass } from './medieval-core.js';
import { fk, EXPR, faceGrisaille, POSE as KNIGHT_POSE } from './knight.js';

const D = Math.PI / 180;

const SH = {
  torso: smooth([[-25, 0], [-30, -36], [-28, -78], [-22, -102], [-8, -114], [12, -114], [26, -100], [30, -72], [27, -34], [24, 0]]),
  tunicSkirt: smooth([[-27, -4, 1], [24, -4, 1], [33, 40], [49, 76, 1], [34, 84], [12, 80], [-8, 80], [-32, 86, 1], [-54, 76, 1], [-38, 38]]),
  kirtle: smooth([[-27, -4, 1], [25, -4, 1], [35, 48], [53, 140, 1], [32, 150], [4, 146], [-26, 152, 1], [-56, 140, 1], [-40, 56]]),
  apronW: smooth([[-20, 0, 1], [15, 0, 1], [23, 42], [31, 126, 1], [12, 136], [-14, 134], [-29, 126, 1], [-23, 60]]),
  apronM: smooth([[-16, -1, 1], [12, -1, 1], [17, 24], [24, 68, 1], [6, 74], [-10, 72], [-21, 66, 1], [-18, 32]]),
  cloak: smooth([[-22, -104], [-8, -100], [-12, -40], [-22, 54], [-30, 140, 1], [-50, 134], [-70, 144, 1], [-58, 50], [-42, -40], [-30, -92]]),
  cloakEdge: smooth([[-6, -100], [-12, -40], [-22, 50], [-30, 140, 1], [-37, 138, 1], [-29, 50], [-19, -40], [-13, -100]]),
  upper: smooth([[-11, -6], [10, -7], [11.5, 28], [14, 56], [-11, 57], [-11.5, 30]]),
  fore: smooth([[-9, -3], [9, -3], [10, 26], [13, 48], [-12, 49], [-9.5, 26]]),
  fist: smooth([[-8, -2], [7, -3], [12.5, 5], [12.5, 16], [6, 22.5], [-5, 21.5], [-9.5, 10]]),
  thumb: smooth([[6, -1], [12, 2], [14, 9, 1], [9, 8], [4, 4]]),
  thigh: smooth([[-12, -4], [11, -4], [11.5, 40], [9.5, 82], [-9, 82], [-11.5, 40]]),
  shin: smooth([[-9, -2], [9, -2], [9, 40], [7, 70], [-7, 70], [-9, 40]]),
  shoe: smooth([[-10, -4], [6, -4], [16, 1], [31, 6], [34, 12, 1], [-10, 12, 1]]),
  face: smooth([[1, -50], [13, -57], [25, -53], [31, -42], [35, -28, 1], [31, -24], [32, -18], [28, -10], [18, -4], [6, -7], [-1, -26]]),
  hairBack: smooth([[-21, 5], [-29, -18], [-27, -44], [-16, -62], [-1, -66], [16, -62], [29, -50], [33, -28], [30, -7], [21, 6], [7, 3], [-4, -9], [-11, 1]]),
  hairFringe: smooth([[-1, -52], [10, -61], [24, -60], [33, -50], [27, -51], [16, -54], [6, -48], [0, -40]]),
  hood: smooth([[-18, 8], [-27, -20], [-26, -48], [-15, -68], [3, -76], [22, -68], [32, -52], [35, -34], [31, -10], [14, 6]]),
  hoodDrape: smooth([[-22, -4], [-30, 22], [-18, 34], [2, 28], [18, 34], [28, 20], [21, 2]]),
  scarf: smooth([[-24, 12], [-30, -20], [-28, -50], [-15, -70], [4, -76], [23, -68], [35, -52], [37, -32], [31, -7], [40, 13], [30, 27], [10, 22], [0, 8], [-12, 16]]),
  scarfTail: smooth([[-27, 0], [-38, 24], [-30, 48], [-20, 40], [-20, 16], [-14, 2]]),
  cap: smooth([[-22, -46], [-20, -68], [-4, -82], [16, -82], [31, -70], [33, -48], [8, -54]]),
  capBand: smooth([[-23, -54, 1], [32, -56, 1], [32, -45, 1], [-22, -43, 1]]),
  belt: smooth([[-28, -13, 1], [26, -13, 1], [26, -3, 1], [-28, -3, 1]]),
  pouch: smooth([[7, 0], [20, -2], [24, 12], [20, 22], [9, 22], [5, 12]]),
};

const PRESETS = {
  peasant: {
    sex: 'man', hat: 'hood', tunic: '#8a5c32', skirt: '#734a27', sleeve: '#80542d', hood: '#6f4a29', hose: '#6d5b43', shoe: '#55351e',
    belt: '#4c2e18', trim: '#b58c48', hair: '#4f331d', face: 'resolute', tool: 'none', apron: null,
  },
  farmer: {
    sex: 'man', hat: 'straw', tunic: '#6b7a22', skirt: '#59661d', sleeve: '#748328', hood: '#6d522e', hose: '#7c6647', shoe: '#54351e',
    belt: '#4d3119', trim: '#d0a957', hair: '#5b3c21', face: 'resolute', tool: 'pitchfork', apron: null,
  },
  housewife: {
    sex: 'woman', hat: 'scarf', tunic: '#3d7a47', skirt: '#356b3d', sleeve: '#44834d', scarf: '#dacfb5', hose: '#6f5d45', shoe: '#57371f',
    belt: '#57351c', trim: '#d2b266', hair: '#5a3a20', face: 'gentle', tool: 'basket', apron: '#d6c8a8',
  },
  artisan: {
    sex: 'man', hat: 'cap', tunic: '#35598a', skirt: '#2b4970', sleeve: '#3d6598', hood: '#2b4970', hose: '#74604a', shoe: '#4d311c',
    belt: '#3f2815', trim: '#c9a55a', hair: '#4b311c', face: 'resolute', tool: 'mallet', apron: '#cec1a3',
  },
  merchant: {
    sex: 'man', hat: 'feather', tunic: COL.purple, skirt: COL.purple2, sleeve: '#703270', hood: COL.purple2, cloak: COL.ruby, hose: '#3c4a5d', shoe: '#482c18',
    belt: '#8f6a24', trim: COL.gold, hair: '#4f341f', face: 'resolute', tool: 'none', apron: null, purse: true, feather: '#c5482a',
  },
};

export const COMMONER_ROLES = Object.keys(PRESETS);

export const COMMONER_POSE = {
  stand: { ...KNIGHT_POSE.stand },
  walkA: { ...KNIGHT_POSE.walkA },
  walkB: { ...KNIGHT_POSE.walkB },
  carry: { ...KNIGHT_POSE.walkA, sF: -52 * D, eF: -88 * D, wF: 6 * D, lean: -1 * D },
  work: { ...KNIGHT_POSE.raise, sF: -142 * D, eF: -26 * D, wF: 0, face: 'resolute' },
  kneel: { ...KNIGHT_POSE.kneel, sword: undefined },
};

function folds(g, list, w = 2.0, hi = true) {
  for (const f of list) brush(g, f, w * 4.2, { w0: .2, w1: .3, color: 'rgba(52,30,14,.2)' });
  if (hi) for (const f of list) { const o = f.map(q => [q[0] + 3.2, q[1]]); brush(g, o, w * 1.45, { w0: .2, w1: .2, color: g.__col }); }
  for (const f of list) {
    brush(g, f, w, { w0: .15, w1: .1 });
    const n = f.length, a = f[n - 2], b = f[n - 1];
    brush(g, [b, [b[0] + (b[0] - a[0]) * .15 - 3.4, b[1] + (b[1] - a[1]) * .15 + 2]], w * .9, { w0: .9, w1: .2 });
  }
}
function hatch(g, x0, y0, x1, y1, sp = 3.8, a = .3) {
  g.strokeStyle = `rgba(44,26,12,${a})`; g.lineWidth = .9; g.beginPath();
  for (let x = x0; x < x1; x += sp) { g.moveTo(x, y0); g.lineTo(x + (y1 - y0) * .32, y1); }
  g.stroke();
}
function fingers(g) {
  for (const y of [6, 11, 16]) brush(g, [[-2, y + 1], [6, y], [12, y + 1.5]], 1.3, { w0: .5, w1: .6 });
  brush(g, [[-7, 4], [-8, 12], [-5, 20]], 1.2, { color: 'rgba(44,26,12,.5)' });
  g.fillStyle = 'rgba(92,52,28,.22)'; g.fill(ellipse(-4, 12, 5, 10));
}

function drawStrawHat(g) {
  // broad hand-woven straw hat, matte and flat
  const brim = ellipse(6, -55, 47, 12.5);
  g.fillStyle = '#d2b25e'; g.fill(brim);
  g.save(); g.clip(brim);
  g.strokeStyle = 'rgba(74,46,18,.42)'; g.lineWidth = 1.2;
  for (let r = 14; r < 48; r += 8) { g.beginPath(); g.ellipse(6, -55, r, r * .26, 0, 0, 7); g.stroke(); }
  for (let a = 0; a < 20; a++) { const an = a / 20 * Math.PI * 2; g.beginPath(); g.moveTo(6 + Math.cos(an) * 16, -55 + Math.sin(an) * 4); g.lineTo(6 + Math.cos(an) * 45, -55 + Math.sin(an) * 12); g.stroke(); }
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 3.6; g.stroke(brim);
  const crown = smooth([[-21, -52], [-17, -76], [-3, -88], [17, -86], [29, -74], [31, -52], [5, -56]], true, .4);
  g.fillStyle = '#c9a853'; g.fill(crown);
  g.save(); g.clip(crown);
  g.strokeStyle = 'rgba(74,46,18,.42)'; g.lineWidth = 1.3;
  for (let y = -82; y < -52; y += 6) { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(4, y + 3, 31, y); g.stroke(); }
  for (let x = -16; x < 28; x += 7) { g.beginPath(); g.moveTo(x, -86); g.quadraticCurveTo(x + 3, -68, x + 1, -52); g.stroke(); }
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 3.6; g.stroke(crown);
  // hat band
  const band = smooth([[-22, -64], [2, -66], [31, -64], [31, -56], [2, -58], [-22, -56]], true, .2);
  g.fillStyle = '#8a4a26'; g.fill(band); g.strokeStyle = CONTOUR; g.lineWidth = 2.6; g.stroke(band);
}

function drawCap(P, o, ID, feathered) {
  const capColor = o.hatColor || o.skirt || o.tunic;
  const feather = o.feather || COL.ruby;
  if (feathered) {
    // feather behind cap
    const pts = [[22, -70], [38, -92], [54, -104], [62, -98], [48, -88], [55, -82], [42, -76], [30, -62]];
    const fp = smooth(pts, true, .4);
    P.piece(fp, feather, { id: ID + 60, lead: 2.8, wash: .35, paint: g => {
      brush(g, [[25, -70], [40, -88], [58, -99]], 2, { color: 'rgba(44,26,12,.42)' });
      for (let k = 0; k < 7; k++) brush(g, [[30 + k * 3.8, -77 - k * 2.8], [38 + k * 3.4, -82 - k * 2.6]], 1.2, { color: 'rgba(44,26,12,.42)', w0: .2, w1: .1 });
    } });
  }
  P.piece(SH.cap, capColor, { id: ID + 61, lead: 3.3, wash: .35, paint: g => {
    folds(g, [[[-14, -62], [-10, -74], [-2, -80]], [[4, -62], [8, -75], [13, -79]], [[18, -62], [22, -70], [26, -72]]], 1.7, true);
  } });
  P.piece(SH.capBand, o.trim || COL.gold, { id: ID + 62, lead: 2.6, mat: false });
}

function drawHood(P, SH_hood, color, ID) {
  P.piece(SH_hood, color, { id: ID + 63, lead: 4.6, wash: .4, shade: [-26, 0, 8, 0, .32], paint: g => {
    folds(g, [[[-20, -40], [-22, -16], [-14, 4]], [[-8, -66], [-16, -40], [-12, -8]], [[18, -64], [26, -42], [27, -16]]], 2.1, true);
    hatch(g, -26, -52, -18, 4, 4.2, .25);
  } });
}
function drawScarf(P, o, ID) {
  const col = o.scarf || '#d8ccb2';
  P.piece(SH.scarfTail, col, { id: ID + 64, lead: 4, wash: .3, shade: [-34, 0, -18, 0, .25], paint: g => folds(g, [[[-26, 4], [-31, 24], [-29, 42]]], 1.8, true) });
  P.piece(SH.scarf, col, { id: ID + 65, lead: 4.6, wash: .35, shade: [-28, 0, 12, 0, .3], paint: g => {
    folds(g, [[[-22, -44], [-24, -14], [-14, 10]], [[-6, -68], [-16, -40], [-10, -4]], [[18, -66], [27, -42], [25, -10]], [[26, -4], [31, 10], [24, 22]]], 2.0, true);
    hatch(g, 18, -56, 30, -12, 4, .2);
  } });
  // face-framing linen edge
  brush(P.ctx, [[26, -60], [32, -40], [28, -12]], 2.2, { color: 'rgba(70,46,24,.42)' });
}

function drawBasket(g) {
  // wicker basket hanging from the hand (tool-local coordinates)
  g.save();
  const handle = new Path2D(); handle.arc(0, 4, 19, Math.PI * 1.05, Math.PI * 1.95);
  g.strokeStyle = CONTOUR; g.lineWidth = 5.6; g.lineCap = 'round'; g.stroke(handle);
  g.strokeStyle = '#9b733d'; g.lineWidth = 2.8; g.stroke(handle);
  const body = smooth([[-23, 6], [23, 6], [19, 34], [10, 40], [-10, 40], [-19, 34]], true, .25);
  g.fillStyle = '#b28649'; g.fill(body); g.save(); g.clip(body);
  g.strokeStyle = 'rgba(56,34,16,.5)'; g.lineWidth = 1.4;
  for (let y = 11; y < 40; y += 5.5) { g.beginPath(); g.moveTo(-24, y); g.quadraticCurveTo(0, y + 3, 24, y); g.stroke(); }
  for (let x = -20; x <= 20; x += 6.7) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x * .86, 40); g.stroke(); }
  g.fillStyle = 'rgba(255,236,190,.16)'; g.beginPath(); g.ellipse(-8, 15, 8, 12, .2, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 3.8; g.lineJoin = 'round'; g.stroke(body);
  // rim & contents
  const rim = ellipse(0, 7, 23, 5.5);
  g.fillStyle = '#c29758'; g.fill(rim); g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.stroke(rim);
  for (const [cx, cy, r, col] of [[-10, 1, 7, '#d4b06a'], [1, -1, 7.5, '#a5a04c'], [11, 1, 6.5, COL.ruby]]) {
    g.fillStyle = col; g.strokeStyle = CONTOUR; g.lineWidth = 2.2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,205,.35)'; g.beginPath(); g.arc(cx - 2, cy - 2, r * .25, 0, 7); g.fill();
  }
  g.restore();
}
function drawJug(g) {
  g.save();
  // handle behind
  g.strokeStyle = CONTOUR; g.lineWidth = 6.4; g.lineCap = 'round'; g.beginPath(); g.arc(10, 6, 10, -Math.PI * .5, Math.PI * .5); g.stroke();
  g.strokeStyle = '#9f5e38'; g.lineWidth = 3.2; g.beginPath(); g.arc(10, 6, 10, -Math.PI * .5, Math.PI * .5); g.stroke();
  const body = smooth([[-8, -4], [6, -4], [8, 2], [14, 8], [14, 24], [8, 30], [-8, 30], [-14, 24], [-14, 8], [-8, 2]], true, .35);
  g.fillStyle = '#b66d42'; g.fill(body); g.save(); g.clip(body);
  g.fillStyle = 'rgba(48,26,12,.18)'; g.fillRect(3, -4, 14, 36);
  g.strokeStyle = 'rgba(54,30,14,.48)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(-15, 15); g.lineTo(15, 15); g.stroke(); g.beginPath(); g.moveTo(-15, 21); g.lineTo(15, 21); g.stroke();
  g.strokeStyle = 'rgba(255,236,196,.28)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, 4); g.lineTo(-9, 24); g.stroke();
  g.restore();
  g.strokeStyle = CONTOUR; g.lineWidth = 3.8; g.lineJoin = 'round'; g.stroke(body);
  const lip = ellipse(0, -4, 10, 4); g.fillStyle = '#c98053'; g.fill(lip); g.strokeStyle = CONTOUR; g.lineWidth = 3; g.stroke(lip);
  g.fillStyle = '#3a2718'; g.beginPath(); g.ellipse(0, -4, 6, 2, 0, 0, 7); g.fill();
  g.restore();
}
function drawTool(g, tool, o) {
  if (!tool || tool === 'none') return;
  g.save();
  if (tool === 'pitchfork' || tool === 'hoe' || tool === 'staff') {
    const top = -138, bot = 34;
    // shaft
    g.strokeStyle = CONTOUR; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, top); g.lineTo(0, bot); g.stroke();
    g.strokeStyle = '#7c5630'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(0, top); g.lineTo(0, bot); g.stroke();
    g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, top + 8); g.lineTo(-1, bot - 6); g.stroke();
    if (tool === 'pitchfork') {
      // three iron tines
      for (const [dx, bend, len] of [[-15, -5, 30], [0, 0, 38], [15, 5, 30]]) {
        g.strokeStyle = CONTOUR; g.lineWidth = 6.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(dx * 1.25, top - 7, dx, top - len); g.stroke();
        g.strokeStyle = '#a9b7b2'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(dx * 1.25, top - 7, dx, top - len); g.stroke();
      }
      g.strokeStyle = CONTOUR; g.lineWidth = 7; g.beginPath(); g.moveTo(-15, top - 1); g.lineTo(15, top - 1); g.stroke();
      g.strokeStyle = '#8d9e9c'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-15, top - 1); g.lineTo(15, top - 1); g.stroke();
    } else if (tool === 'hoe') {
      const blade = poly([[0, top - 2], [-38, top + 2], [-42, top + 14], [0, top + 10]]);
      g.fillStyle = '#9daaa6'; g.fill(blade); g.strokeStyle = CONTOUR; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke(blade);
      g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-34, top + 4); g.lineTo(-4, top + 2); g.stroke();
    } else {
      const knob = smooth([[-8, top - 1], [-9, top - 12], [0, top - 17], [9, top - 12], [8, top - 1]], true, .4);
      g.fillStyle = '#7c5630'; g.fill(knob); g.strokeStyle = CONTOUR; g.lineWidth = 3.2; g.stroke(knob);
    }
  } else if (tool === 'mallet') {
    // wooden mallet held upright
    g.strokeStyle = CONTOUR; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, 30); g.stroke();
    g.strokeStyle = '#7c5630'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, 30); g.stroke();
    const head = smooth([[-24, -62], [24, -62], [26, -40], [22, -34], [-22, -34], [-26, -40]], true, .25);
    g.fillStyle = '#8e6234'; g.fill(head); g.save(); g.clip(head);
    g.strokeStyle = 'rgba(44,26,12,.42)'; g.lineWidth = 1.4; for (const yy of [-56, -48, -40]) { g.beginPath(); g.moveTo(-24, yy); g.lineTo(24, yy); g.stroke(); }
    g.fillStyle = 'rgba(46,26,12,.25)'; g.fillRect(12, -64, 14, 34);
    g.restore();
    g.strokeStyle = CONTOUR; g.lineWidth = 3.8; g.lineJoin = 'round'; g.stroke(head);
  } else if (tool === 'basket') drawBasket(g);
  else if (tool === 'jug') drawJug(g);
  g.restore();
}

export function drawCommoner(g, cx, groundY, scale = 1, o = {}) {
  const roleName = o.role || 'farmer';
  const preset = PRESETS[roleName] || PRESETS.farmer;
  const c = { ...preset, ...o };
  const poseKey = typeof c.pose === 'string' ? c.pose : 'stand';
  const pose = { ...(COMMONER_POSE[poseKey] || COMMONER_POSE.stand), ...(typeof c.pose === 'object' ? c.pose : {}) };
  pose.face = c.face || preset.face;
  const J = fk(pose);
  const e = EXPR[pose.face] || EXPR.resolute;
  const base = new DOMMatrix().translate(cx, groundY - 182 * scale).scale(c.flip ? -scale : scale, scale);
  const P = new Pass(g);
  const ID = c.id || 300;
  const LW = 6.1;
  const at = (joint, sc = 1) => {
    let m = base.translate(joint[0], joint[1]).rotate(joint[2] * 180 / Math.PI);
    if (sc !== 1) m = m.scale(sc);
    P.setTransform(m);
  };

  // flat ground shadow
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(46,27,14,.24)';
  g.beginPath(); g.ellipse(cx, groundY, 50 * scale, 9.5 * scale, 0, 0, 7); g.fill(); g.restore();

  // merchant cloak behind
  if (c.cloak) {
    at(J.cloak);
    P.piece(SH.cloak, c.cloak, { id: ID + 1, lead: LW, wash: .42, shade: [-68, 0, -10, 0, .4], paint: g => {
      folds(g, [[[-30, -62], [-38, 30], [-46, 130]], [[-22, -42], [-28, 50], [-36, 134]], [[-44, -20], [-54, 70], [-62, 136]]], 2.5, true);
      hatch(g, -72, 60, -48, 144);
    } });
    P.piece(SH.cloakEdge, c.trim || COL.gold, { id: ID + 40, lead: LW * .7, mat: false, paint: g => {
      g.fillStyle = 'rgba(60,34,10,.55)'; for (let k = 0; k < 9; k++) { const u = k / 8; g.beginPath(); g.arc(-9 - u * 24, -90 + u * 224, 1.5, 0, 7); g.fill(); }
    } });
  }

  // far arm
  at(J.upB); P.piece(SH.upper, c.sleeve, { id: ID + 2, lead: LW, shade: [-12, 0, 10, 0, .35], wash: .32, paint: g => {
    folds(g, [[[-6, -2], [-8, 26], [-4, 54]], [[3, -3], [4, 26], [5, 52]]], 2.0, true); hatch(g, -11, 4, -6, 52);
  } });
  at(J.foB); P.piece(SH.fore, c.sleeve, { id: ID + 3, lead: LW, shade: [-10, 0, 9, 0, .35], wash: .28, paint: g => {
    folds(g, [[[-5, 0], [-7, 24], [-4, 46]], [[3, 0], [4, 22], [5, 44]]], 1.9, true);
  } });
  at(J.haB, 1.15); P.piece(SH.fist, COL.flesh, { id: ID + 4, lead: LW * .8, matW: 5, paint: fingers });

  // legs (far then near)
  for (const [s, k] of [['B', 0], ['F', 1]]) {
    at(J['th' + s]);
    P.piece(SH.thigh, k ? c.hose : c.sleeve, { id: ID + 5 + k * 3, lead: LW, shade: [-12, 0, 11, 0, .32], wash: .25, paint: g => {
      folds(g, [[[-6, 0], [-5, 38], [-4, 78]], [[3, 0], [3, 38], [2, 78]]], 1.8, true);
      if (c.patch && k) { g.fillStyle = 'rgba(72,46,24,.35)'; g.fillRect(4, 22, 9, 11); g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 1; g.strokeRect(4, 22, 9, 11); }
    } });
    at(J['sh' + s]);
    P.piece(SH.shin, k ? c.hose : c.sleeve, { id: ID + 6 + k * 3, lead: LW, shade: [-9, 0, 9, 0, .32], wash: .22, paint: g => {
      folds(g, [[[-4, 4], [-4, 36], [-2, 66]], [[2, 6], [3, 38], [2, 66]]], 1.7, true);
    } });
    at(J['ft' + s]);
    P.piece(SH.shoe, c.shoe, { id: ID + 7 + k * 3, lead: LW, shade: [-8, 0, 20, 0, .28], paint: g => {
      folds(g, [[[-5, -2], [5, 5], [12, 11]], [[7, 1], [16, 6], [23, 11]], [[18, 4], [26, 9], [31, 11]]], 1.5, true);
      line(g, [[2, -4], [9, 6]], 1.6, 'rgba(44,26,12,.5)');
    } });
  }

  // lower garment (tunic skirt / kirtle) and apron
  at(J.skirt);
  if (c.sex === 'woman') {
    P.piece(SH.kirtle, c.skirt, { id: ID + 12, lead: LW, wash: .4, shade: [-56, 0, 30, 0, .34], paint: g => {
      folds(g, [[[-8, 4], [-14, 62], [-18, 142]], [[4, 6], [10, 66], [14, 146]], [[20, 10], [30, 70], [38, 138]], [[-28, 22], [-40, 80], [-48, 136]]], 2.5, true);
      hatch(g, -46, 80, -28, 146);
      // hem trim
      g.strokeStyle = c.trim || COL.gold; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-54, 139); g.quadraticCurveTo(0, 146, 51, 139); g.stroke();
      g.strokeStyle = 'rgba(44,26,12,.4)'; g.lineWidth = 1.1; for (let k = 0; k < 12; k++) { const hx = -46 + k * 8.4; g.beginPath(); g.arc(hx, 136 + Math.sin(k * .7) * 3, 1.3, 0, 7); g.fillStyle = 'rgba(44,26,12,.4)'; g.fill(); }
    } });
    if (c.apron) {
      at(J.skirt);
      P.piece(SH.apronW, c.apron, { id: ID + 13, lead: 4.4, wash: .3, shade: [-26, 0, 26, 0, .18], paint: g => {
        folds(g, [[[-8, 8], [-12, 66], [-16, 126]], [[4, 10], [8, 66], [10, 128]]], 2.1, true);
        // faint work stains
        g.fillStyle = 'rgba(86,58,28,.16)'; g.beginPath(); g.ellipse(8, 104, 10, 14, .2, 0, 7); g.fill(); g.beginPath(); g.ellipse(-12, 54, 6, 9, -.2, 0, 7); g.fill();
        g.strokeStyle = 'rgba(44,26,12,.27)'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-20 + k * 11, 92 + (k % 2) * 5); g.lineTo(-17 + k * 11, 128); g.stroke(); }
      } });
    }
  } else {
    P.piece(SH.tunicSkirt, c.skirt, { id: ID + 12, lead: LW, wash: .4, shade: [-52, 0, 8, 0, .36], paint: g => {
      folds(g, [[[-8, 4], [-12, 42], [-16, 78]], [[5, 6], [10, 40], [17, 78]], [[18, 8], [28, 42], [37, 74]], [[-28, 16], [-38, 46], [-46, 72]]], 2.4, true);
      hatch(g, -46, 46, -28, 80);
      g.strokeStyle = c.trim || COL.gold; g.lineWidth = 3.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-48, 75); g.quadraticCurveTo(0, 82, 45, 74); g.stroke();
      g.strokeStyle = 'rgba(44,26,12,.38)'; g.lineWidth = 1; for (let k = 0; k < 10; k++) { g.fillStyle = 'rgba(44,26,12,.4)'; g.beginPath(); g.arc(-42 + k * 9.2, 73 + Math.sin(k) * 2.5, 1.25, 0, 7); g.fill(); }
    } });
    if (c.apron) {
      at(J.skirt);
      P.piece(SH.apronM, c.apron, { id: ID + 13, lead: 4.2, wash: .28, shade: [-20, 0, 20, 0, .16], paint: g => {
        folds(g, [[[-6, 6], [-9, 34], [-10, 66]], [[4, 8], [6, 34], [8, 66]]], 1.9, true);
        g.fillStyle = 'rgba(72,46,24,.17)'; g.beginPath(); g.ellipse(4, 50, 8, 11, .2, 0, 7); g.fill();
        g.strokeStyle = 'rgba(44,26,12,.25)'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-10 + k * 9, 36); g.lineTo(-8 + k * 9, 64); g.stroke(); }
      } });
    }
  }

  // torso tunic
  at(J.torso);
  P.piece(SH.torso, c.tunic, { id: ID + 14, lead: LW, wash: .4, shade: [-30, 0, 20, 0, .34], paint: g => {
    folds(g, [[[-14, -20], [-18, -58], [-12, -94]], [[6, -24], [10, -58], [8, -88]], [[-24, -26], [-2, -38], [22, -26]], [[-20, -10], [0, -20], [19, -12]], [[14, -88], [18, -66], [17, -46]]], 2.2, true);
    hatch(g, -32, -88, -20, -22);
    // neckline
    g.strokeStyle = c.trim || COL.gold; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, -106); g.quadraticCurveTo(2, -96, 18, -106); g.stroke();
    g.strokeStyle = 'rgba(44,26,12,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-14, -108); g.quadraticCurveTo(2, -98, 20, -108); g.stroke();
    if (c.sex === 'woman') {
      // laced bodice front
      g.strokeStyle = c.trim || COL.gold; g.lineWidth = 1.8;
      for (let k = 0; k < 4; k++) { const yy = -84 + k * 12; g.beginPath(); g.moveTo(11, yy); g.lineTo(22, yy + 7); g.stroke(); g.beginPath(); g.moveTo(22, yy); g.lineTo(11, yy + 7); g.stroke(); }
      g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(16, -88); g.lineTo(17, -32); g.stroke();
    }
    if (c.role === 'merchant') {
      // gold-ochre embroidered band down the chest edge
      g.strokeStyle = c.trim || COL.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, -108); g.quadraticCurveTo(-26, -60, -24, -14); g.stroke();
      g.fillStyle = 'rgba(44,26,12,.42)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-23, -94 + k * 18, 1.6, 0, 7); g.fill(); }
    }
  } });
  // hood drape at shoulders for peasant
  if (c.hat === 'hood') {
    at(J.torso);
    P.piece(SH.hoodDrape, c.hood, { id: ID + 15, lead: 4.6, wash: .35, paint: g => folds(g, [[[-18, 4], [-10, 22], [-2, 26]], [[8, 6], [16, 24], [22, 18]]], 2.0, true) });
  }
  // belt, buckle, pouch
  at(J.torso);
  P.piece(SH.belt, c.belt, { id: ID + 16, lead: 3.8, mat: false, paint: g => {
    g.strokeStyle = 'rgba(44,26,12,.5)'; g.lineWidth = 1.1; for (let x = -22; x < 14; x += 7) { g.beginPath(); g.arc(x, -8, 1.2, 0, 7); g.fillStyle = 'rgba(44,26,12,.5)'; g.fill(); }
  } });
  const buck = smooth([[8, -15, 1], [18, -15, 1], [18, -1, 1], [8, -1, 1]], true, .1);
  P.piece(buck, c.trim || COL.gold, { id: ID + 17, lead: 2.8, mat: false });
  g.fillStyle = 'rgba(44,26,12,.6)'; g.fillRect(11, -11, 3, 6);
  if (c.purse) {
    at(J.torso);
    P.piece(SH.pouch, '#7b5229', { id: ID + 18, lead: 3.4, paint: g => folds(g, [[[10, 4], [12, 14], [11, 20]]], 1.6, true) });
    g.fillStyle = c.trim || COL.gold; g.beginPath(); g.arc(14, 5, 2.2, 0, 7); g.fill(); g.strokeStyle = CONTOUR; g.lineWidth = 1.2; g.stroke();
  }
  // merchant brooch
  if (c.role === 'merchant') {
    at(J.torso);
    const bro = circle(-8, -101, 6.5);
    P.piece(bro, c.trim || COL.gold, { id: ID + 19, lead: 2.6, mat: false, paint: g => { g.fillStyle = COL.ruby; g.beginPath(); g.arc(0, 0, 2.7, 0, 7); g.fill(); } });
  }

  // tool before the near hand
  if (c.tool && c.tool !== 'none') {
    at(J.sword);
    drawTool(P.ctx, c.tool, c);
  }
  // near arm + hand
  at(J.upF); P.piece(SH.upper, c.sleeve, { id: ID + 26, lead: LW, shade: [-12, 0, 12, 0, .32], wash: .3, paint: g => {
    folds(g, [[[-6, -2], [-8, 26], [-4, 54]], [[3, -3], [4, 26], [5, 52]]], 2.0, true); hatch(g, -12, 6, -7, 52);
  } });
  at(J.foF); P.piece(SH.fore, c.sleeve, { id: ID + 27, lead: LW, shade: [-10, 0, 10, 0, .3], wash: .28, paint: g => {
    folds(g, [[[-5, 0], [-7, 24], [-4, 46]], [[3, 0], [4, 22], [5, 44]]], 1.9, true);
    g.strokeStyle = c.trim || COL.gold; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-11, 45); g.lineTo(12, 45); g.stroke();
  } });
  at(J.haF, 1.15);
  P.piece(SH.fist, COL.flesh, { id: ID + 28, lead: LW * .8, matW: 5, paint: fingers });
  P.piece(SH.thumb, COL.flesh, { id: ID + 44, lead: LW * .6, mat: false, paint: g => brush(g, [[8, 3], [12, 6]], 1, {}) });

  // head
  at(J.head, 1.16);
  const hasHood = c.hat === 'hood', hasScarf = c.hat === 'scarf';
  if (!hasHood && !hasScarf) {
    P.piece(SH.hairBack, c.hair || '#52361f', { id: ID + 70, lead: 4.6, wash: .35, paint: g => folds(g, [[[-20, -34], [-22, -8], [-14, 4]], [[6, -64], [22, -52], [28, -34]], [[-8, -58], [-18, -35], [-16, -10]]], 1.9, true) });
  }
  if (hasHood) drawHood(P, SH.hood, c.hood || c.skirt, ID);
  if (hasScarf) drawScarf(P, c, ID);
  P.piece(SH.face, COL.flesh, { id: ID + 71, vary: .04, lead: LW * .75, matW: 5, matA: .9, paint: g => faceGrisaille(g, e) });
  if (!hasHood && !hasScarf) {
    P.piece(SH.hairFringe, c.hair || '#52361f', { id: ID + 72, lead: 2.4, wash: .25, paint: g => folds(g, [[[6, -56], [18, -58], [30, -52]]], 1.5, true) });
    if (c.hat === 'straw') drawStrawHat(P.ctx);
    if (c.hat === 'cap') drawCap(P, c, ID, false);
    if (c.hat === 'feather') drawCap(P, c, ID, true);
  } else if (hasScarf) {
    // little forehead braid / linen edge
    brush(P.ctx, [[27, -60], [32, -44], [30, -24]], 2.0, { color: 'rgba(66,42,22,.42)' });
  }
  P.setTransform(new DOMMatrix());
}
