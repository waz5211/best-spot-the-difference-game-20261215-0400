// The three Double Take scenes. Each painter draws the same 560x420 picture
// twice; when `alt` is true it flips the handful of details listed in that
// scene's `diffs` (marker centre + click radius + a friendly label).
// Decorative randomness always comes from a fixed seed, so the two pictures
// are pixel-identical everywhere except at the listed differences.

import {
  W, H, rng, rr, circ, ell, poly, line, vgrad, shadow,
  cloud, bird, tree, flower, tulip, cat, crate, barrel,
  bunting, stringLights, speckle, text,
} from './art.js';

/* ------------------------------------------------------------------ */
/* 1. Harbor at Dawn                                                   */
/* ------------------------------------------------------------------ */

function paintHarbor(ctx, alt) {
  const rand = rng(1207);

  // Sky and sun
  vgrad(ctx, 0, 0, W, 240, [[0, '#79c4e6'], [0.55, '#cdeef2'], [1, '#ffe9bf']]);
  const glow = ctx.createRadialGradient(338, 82, 6, 338, 82, 95);
  glow.addColorStop(0, 'rgba(255,214,120,0.95)');
  glow.addColorStop(0.35, 'rgba(255,196,96,0.45)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(230, 0, 220, 190);
  circ(ctx, 338, 82, 29, '#ffd76e');
  circ(ctx, 338, 82, 29, null);
  ctx.strokeStyle = '#f5b93c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(338, 82, 29, 0, Math.PI * 2); ctx.stroke();

  cloud(ctx, 104, 56, 0.95);
  cloud(ctx, 452, 44, 0.7, 'rgba(255,255,255,0.85)');
  cloud(ctx, 238, 96, 0.55, 'rgba(255,244,224,0.8)');

  // Gulls (difference: an extra gull joins the flock in the altered picture)
  bird(ctx, 118, 112, 1.15);
  bird(ctx, 196, 88, 0.9);
  bird(ctx, 420, 122, 1.0);
  if (alt) bird(ctx, 248, 146, 1.25, '#26455e');

  // Far hills
  ctx.fillStyle = '#5d97a8';
  ctx.beginPath();
  ctx.moveTo(0, 238);
  ctx.quadraticCurveTo(90, 196, 190, 224);
  ctx.quadraticCurveTo(300, 250, 420, 228);
  ctx.quadraticCurveTo(500, 214, 560, 232);
  ctx.lineTo(560, 244); ctx.lineTo(0, 244);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#487e93';
  ctx.beginPath();
  ctx.moveTo(0, 242);
  ctx.quadraticCurveTo(140, 216, 280, 236);
  ctx.quadraticCurveTo(430, 254, 560, 238);
  ctx.lineTo(560, 250); ctx.lineTo(0, 250);
  ctx.closePath(); ctx.fill();

  // Sea
  vgrad(ctx, 0, 240, W, H - 240, [[0, '#3fa8b8'], [0.4, '#2b8aa0'], [1, '#1d6d87']]);
  // Sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = 248 + rand() * 104;
    const spread = 14 + (y - 248) * 0.55;
    const x = 338 + (rand() - 0.5) * 2 * spread;
    line(ctx, x - 6 - rand() * 9, y, x + 6 + rand() * 9, y, 'rgba(255,220,150,0.55)', 2.4);
  }
  // Wavelets
  for (let i = 0; i < 60; i++) {
    const x = rand() * W, y = 250 + rand() * 104, w = 8 + rand() * 16;
    ctx.beginPath();
    ctx.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Shore point with cottages, left
  ctx.fillStyle = '#e8cf9e';
  ctx.beginPath();
  ctx.moveTo(-6, 268);
  ctx.quadraticCurveTo(80, 240, 178, 254);
  ctx.quadraticCurveTo(216, 260, 210, 276);
  ctx.quadraticCurveTo(110, 288, -6, 282);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#69b06a';
  ctx.beginPath();
  ctx.moveTo(-6, 262);
  ctx.quadraticCurveTo(80, 236, 176, 250);
  ctx.quadraticCurveTo(196, 254, 192, 262);
  ctx.quadraticCurveTo(90, 270, -6, 270);
  ctx.closePath(); ctx.fill();

  const cottage = (x, y, w, h, wall, roof) => {
    shadow(ctx, x + w / 2, y + h + 3, w * 0.58, 6, 0.14);
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);
    poly(ctx, [[x - 7, y + 2], [x + w / 2, y - h * 0.52], [x + w + 7, y + 2]], roof);
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(x + w * 0.4, y + h * 0.42, w * 0.22, h * 0.58);
    circ(ctx, x + w * 0.56, y + h * 0.72, 2.2, '#ffd94d');
    for (const wx of [x + w * 0.13, x + w * 0.72]) {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(wx, y + h * 0.2, w * 0.17, h * 0.26);
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2;
      ctx.strokeRect(wx, y + h * 0.2, w * 0.17, h * 0.26);
      line(ctx, wx + w * 0.085, y + h * 0.2, wx + w * 0.085, y + h * 0.46, '#8a5a34', 1.6);
    }
  };
  cottage(26, 204, 62, 48, '#fff3da', '#d95f4b');
  cottage(104, 196, 56, 54, '#ffe3ec', '#7a5fa8');
  // Chimney + smoke (difference: no smoke in the altered picture)
  ctx.fillStyle = '#a86a4e';
  ctx.fillRect(138, 168, 11, 22);
  ctx.fillRect(135, 164, 17, 6);
  if (!alt) {
    for (const [sx, sy, sr] of [[143, 152, 7], [150, 138, 10], [160, 122, 13]]) {
      circ(ctx, sx, sy, sr, 'rgba(255,255,255,0.78)');
    }
  }
  tree(ctx, 182, 262, 0.52, '#4aa85e', '#35804a');

  // Distant sailboat silhouette
  poly(ctx, [[368, 256], [386, 256], [382, 262], [371, 262]], '#2c5a72');
  poly(ctx, [[376, 254], [376, 234], [388, 254]], 'rgba(255,251,240,0.9)');
  poly(ctx, [[374, 254], [374, 240], [365, 254]], 'rgba(255,251,240,0.75)');

  // Lighthouse on its rocks, right (difference: stripe colour)
  const stripe = alt ? '#1f9e93' : '#e4574d';
  for (const [rx, ry, rw] of [[452, 306, 46], [498, 314, 58], [536, 304, 40], [476, 292, 34]]) {
    ell(ctx, rx, ry, rw / 2, 15, '#6d7c8c');
    ell(ctx, rx - 5, ry - 6, rw / 3, 9, '#8595a6');
  }
  ell(ctx, 500, 322, 52, 7, 'rgba(255,255,255,0.35)');
  // tower: tapered, clipped stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(482, 296); ctx.lineTo(489, 148); ctx.lineTo(511, 148); ctx.lineTo(518, 296);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#fff8ec';
  ctx.fillRect(478, 144, 44, 156);
  ctx.fillStyle = stripe;
  for (const sy of [168, 206, 244]) ctx.fillRect(478, sy, 44, 19);
  ctx.fillStyle = 'rgba(30,50,80,0.13)';
  ctx.fillRect(504, 144, 16, 156);
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,70,90,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(482, 296); ctx.lineTo(489, 148); ctx.lineTo(511, 148); ctx.lineTo(518, 296);
  ctx.stroke();
  // lamp room
  ctx.fillStyle = '#33506b';
  ctx.fillRect(485, 140, 30, 8);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(489, 118, 22, 22);
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.4;
  ctx.strokeRect(489, 118, 22, 22);
  line(ctx, 500, 118, 500, 140, '#33506b', 2);
  poly(ctx, [[484, 118], [500, 100], [516, 118]], '#d95f4b');
  circ(ctx, 500, 98, 3.4, '#33506b');
  // door + window
  ctx.fillStyle = '#33506b';
  rr(ctx, 493, 268, 14, 28, 6); ctx.fill();
  circ(ctx, 500, 196, 5.5, '#33506b');
  circ(ctx, 500, 196, 3.4, '#bfe8f5');

  // Main sailboat, centre
  ell(ctx, 264, 322, 62, 7, 'rgba(255,255,255,0.28)');
  line(ctx, 258, 196, 258, 300, '#7a5230', 4);
  // jib + mainsail (difference: a heart patch appears on the mainsail)
  poly(ctx, [[254, 208], [254, 294], [214, 294]], '#fff6e2');
  poly(ctx, [[254, 208], [254, 294], [214, 294]], null);
  ctx.strokeStyle = 'rgba(160,120,70,0.5)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(254, 208); ctx.lineTo(214, 294); ctx.stroke();
  poly(ctx, [[263, 200], [263, 294], [320, 294]], '#fffdf4');
  poly(ctx, [[263, 278], [263, 294], [320, 294], [306, 278]], '#ff8a7a');
  ctx.beginPath(); ctx.moveTo(263, 200); ctx.lineTo(320, 294); ctx.stroke();
  if (alt) {
    ctx.fillStyle = '#ef5d8f';
    ctx.beginPath();
    const hx = 283, hy = 242, s = 1.15;
    ctx.moveTo(hx, hy + 12 * s);
    ctx.bezierCurveTo(hx - 16 * s, hy - 2 * s, hx - 9 * s, hy - 14 * s, hx, hy - 5 * s);
    ctx.bezierCurveTo(hx + 9 * s, hy - 14 * s, hx + 16 * s, hy - 2 * s, hx, hy + 12 * s);
    ctx.fill();
  }
  circ(ctx, 258, 192, 4, '#e4574d');
  poly(ctx, [[258, 192], [276, 196], [258, 201]], '#ffc94d');
  // hull
  poly(ctx, [[208, 296], [326, 296], [310, 320], [226, 320]], '#b84a3c');
  poly(ctx, [[208, 296], [326, 296], [322, 305], [214, 305]], '#fff3da');
  for (const px of [238, 264, 290]) circ(ctx, px, 311, 4.2, '#ffe9a8');

  // Little fishing boat, left, with a lantern
  ell(ctx, 148, 336, 44, 5.5, 'rgba(255,255,255,0.25)');
  line(ctx, 150, 286, 150, 326, '#7a5230', 3.4);
  poly(ctx, [[112, 324], [186, 324], [174, 340], [124, 340]], '#2e7d8c');
  poly(ctx, [[112, 324], [186, 324], [183, 330], [116, 330]], '#ffe3b3');
  circ(ctx, 150, 292, 7, 'rgba(255,214,120,0.5)');
  rr(ctx, 145, 286, 10, 13, 3); ctx.fillStyle = '#ffd76e'; ctx.fill();
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1.8; ctx.stroke();
  // fish crates aboard
  crate(ctx, 124, 306, 0.55, '#c08d55');

  // Rowboat, right of centre
  ell(ctx, 386, 350, 40, 5, 'rgba(255,255,255,0.22)');
  poly(ctx, [[350, 336], [422, 336], [410, 352], [362, 352]], '#e0a458');
  poly(ctx, [[350, 336], [422, 336], [418, 342], [354, 342]], '#b07a45');
  line(ctx, 378, 338, 356, 322, '#8a5a34', 3.4);
  ell(ctx, 354, 320, 8, 3.4, '#b07a45', -0.7);

  // Buoy (difference: red becomes teal)
  ell(ctx, 438, 330, 17, 4, 'rgba(255,255,255,0.4)');
  poly(ctx, [[428, 328], [448, 328], [444, 306], [432, 306]], alt ? '#1f9e93' : '#e4574d');
  poly(ctx, [[430, 318], [446, 318], [445, 311], [431, 311]], '#fff8ec');
  circ(ctx, 438, 302, 4.6, alt ? '#15776d' : '#b83a30');

  // Dock foreground
  vgrad(ctx, 0, 358, W, H - 358, [[0, '#a9764a'], [1, '#8a5c36']]);
  ctx.fillStyle = 'rgba(70,45,20,0.5)';
  ctx.fillRect(0, 358, W, 4);
  for (let x = 6; x < W; x += 46) {
    line(ctx, x, 362, x - 8, H, 'rgba(70,45,20,0.4)', 2.4);
  }
  line(ctx, 0, 386, W, 386, 'rgba(70,45,20,0.28)', 2);
  speckle(ctx, rand, 0, 362, W, 54, 90, 'rgba(60,38,16,0.25)', 1.6);
  // dock posts dropping into the water
  for (const px of [36, 196, 356, 516]) {
    ctx.fillStyle = '#6e4a28';
    ctx.fillRect(px, 344, 11, 22);
    ell(ctx, px + 5.5, 344, 5.5, 2.6, '#8a5f36');
  }

  // Lamppost + bunting to a mooring post
  // (difference: the middle flag turns purple)
  line(ctx, 128, 404, 128, 292, '#33506b', 5);
  circ(ctx, 128, 284, 13, 'rgba(255,214,120,0.45)');
  rr(ctx, 120, 274, 16, 20, 5); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.4; ctx.stroke();
  poly(ctx, [[117, 276], [128, 264], [139, 276]], '#33506b');
  line(ctx, 352, 404, 352, 308, '#6e4a28', 6);
  circ(ctx, 352, 305, 5, '#8a5f36');
  bunting(ctx, 132, 294, 350, 310, 24, ['#ff6b5e', '#ffc94d', '#1fb6a6'], alt ? 4 : -1, '#9b5de5');

  // Barrels (difference: the stacked barrel vanishes)
  barrel(ctx, 44, 410, 1.05);
  barrel(ctx, 80, 410, 1.05);
  if (!alt) barrel(ctx, 62, 376, 1.0);

  // Signpost (difference: PIER 9 becomes PIER 6)
  line(ctx, 172, 410, 172, 336, '#6e4a28', 6);
  rr(ctx, 128, 330, 88, 27, 7);
  ctx.fillStyle = '#fff3da'; ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, alt ? 'PIER 6' : 'PIER 9', 172, 344, 17, '#6e4a28');

  // Crates, rope coil, bucket of fish
  crate(ctx, 238, 374, 1.0);
  crate(ctx, 272, 374, 1.0, '#a9764a');
  crate(ctx, 255, 342, 0.95, '#c08d55');
  ctx.beginPath(); ctx.arc(330, 398, 15, 0, Math.PI * 2);
  ctx.strokeStyle = '#d9b77c'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(330, 398, 8, 0, Math.PI * 2); ctx.stroke();
  poly(ctx, [[398, 380], [424, 380], [420, 406], [402, 406]], '#5d7c96');
  ell(ctx, 411, 380, 13, 4, '#7d9cb5');
  poly(ctx, [[404, 378], [414, 366], [418, 378]], '#9fc6d8');
  circ(ctx, 412, 372, 1.8, '#26455e');

  // Dock cat (difference: it gains a red scarf)
  cat(ctx, 470, 410, 1.08, '#f2a65a', alt ? '#e4574d' : null);

  // Seagull standing on a post
  ell(ctx, 516, 330, 11, 7.5, '#ffffff', -0.25);
  circ(ctx, 506, 322, 6, '#ffffff');
  poly(ctx, [[501, 322], [492, 325], [501, 327]], '#f5a83c');
  circ(ctx, 504, 321, 1.6, '#26455e');
  poly(ctx, [[525, 326], [537, 320], [528, 333]], '#c9d6e2');
  line(ctx, 513, 337, 513, 344, '#f5a83c', 2);
  line(ctx, 519, 337, 519, 344, '#f5a83c', 2);
}

/* ------------------------------------------------------------------ */
/* 2. Market Morning                                                   */
/* ------------------------------------------------------------------ */

function paintMarket(ctx, alt) {
  const rand = rng(4211);

  // Morning sky
  vgrad(ctx, 0, 0, W, 300, [[0, '#8fd4ee'], [0.6, '#d8f2f2'], [1, '#fff0cd']]);
  circ(ctx, 66, 54, 24, '#ffd76e');
  ctx.strokeStyle = '#f5b93c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(66, 54, 24, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    line(ctx, 66 + Math.cos(a) * 31, 54 + Math.sin(a) * 31,
      66 + Math.cos(a) * 40, 54 + Math.sin(a) * 40, '#f5b93c', 3.4);
  }
  cloud(ctx, 196, 48, 0.75);
  cloud(ctx, 470, 62, 0.85, 'rgba(255,255,255,0.9)');
  bird(ctx, 330, 58, 0.95);
  bird(ctx, 386, 80, 0.75);

  // Back row of townhouses
  const house = (x, w, wall, roof, floors) => {
    const top = 258 - floors * 52;
    ctx.fillStyle = wall;
    ctx.fillRect(x, top, w, 258 - top);
    poly(ctx, [[x - 6, top + 2], [x + w / 2, top - 30], [x + w + 6, top + 2]], roof);
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < 2; i++) {
        const wx = x + 14 + i * (w - 44), wy = top + 18 + f * 52;
        ctx.fillStyle = '#cfeaf5';
        ctx.fillRect(wx, wy, 22, 30);
        ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, 22, 30);
        line(ctx, wx + 11, wy, wx + 11, wy + 30, 'rgba(90,70,50,0.5)', 1.6);
        // flower box under some windows
        if ((f + i) % 2 === 0) {
          ctx.fillStyle = '#a9764a';
          ctx.fillRect(wx - 2, wy + 30, 26, 7);
          for (let k = 0; k < 4; k++) circ(ctx, wx + 3 + k * 6.5, wy + 29, 3.4, k % 2 ? '#ef5d8f' : '#ff8a7a');
        }
      }
    }
    return top;
  };
  house(6, 104, '#ffe3c2', '#c65b4a', 2);
  house(116, 96, '#ffd9e2', '#8a5fa8', 3);
  house(352, 96, '#d9efdc', '#3e7d8c', 3);
  house(454, 100, '#fff0cd', '#c65b4a', 2);

  // Shuttered window on the pink house (difference: shutters swing shut)
  const sx = 130, sy = 120;
  if (alt) {
    ctx.fillStyle = '#2e8c7d';
    ctx.fillRect(sx - 3, sy - 3, 28, 36);
    for (let i = 0; i < 5; i++) line(ctx, sx, sy + 3 + i * 6.5, sx + 22, sy + 3 + i * 6.5, 'rgba(0,0,0,0.22)', 2);
    line(ctx, sx + 11, sy - 3, sx + 11, sy + 33, 'rgba(0,0,0,0.35)', 2.4);
  } else {
    ctx.fillStyle = '#2e8c7d';
    ctx.fillRect(sx - 15, sy - 3, 12, 36);
    ctx.fillRect(sx + 25, sy - 3, 12, 36);
    for (let i = 0; i < 5; i++) {
      line(ctx, sx - 13, sy + 3 + i * 6.5, sx - 5, sy + 3 + i * 6.5, 'rgba(0,0,0,0.22)', 2);
      line(ctx, sx + 27, sy + 3 + i * 6.5, sx + 35, sy + 3 + i * 6.5, 'rgba(0,0,0,0.22)', 2);
    }
  }

  // Clock tower, centre back (difference: the time changes)
  ctx.fillStyle = '#f7e3bc';
  ctx.fillRect(262, 96, 66, 162);
  ctx.fillStyle = 'rgba(120,85,40,0.14)';
  ctx.fillRect(308, 96, 20, 162);
  poly(ctx, [[254, 98], [295, 44], [336, 98]], '#3e7d8c');
  circ(ctx, 295, 40, 5, '#f5b93c');
  line(ctx, 295, 44, 295, 34, '#3e7d8c', 3);
  poly(ctx, [[295, 34], [311, 38], [295, 43]], '#ff6b5e');
  circ(ctx, 295, 132, 27, '#fffdf4');
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(295, 132, 27, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(ctx, 295 + Math.sin(a) * 21, 132 - Math.cos(a) * 21, i % 3 === 0 ? 2.6 : 1.5, '#8a5a34');
  }
  const hourA = alt ? (4.6 / 12) * Math.PI * 2 : (10.17 / 12) * Math.PI * 2;
  const minA = alt ? (35 / 60) * Math.PI * 2 : (10 / 60) * Math.PI * 2;
  line(ctx, 295, 132, 295 + Math.sin(hourA) * 14, 132 - Math.cos(hourA) * 14, '#4a3520', 4.4);
  line(ctx, 295, 132, 295 + Math.sin(minA) * 20, 132 - Math.cos(minA) * 20, '#4a3520', 3);
  circ(ctx, 295, 132, 3.4, '#c65b4a');
  // arched doorway + round window
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(282, 258); ctx.lineTo(282, 222);
  ctx.arc(295, 222, 13, Math.PI, 0);
  ctx.lineTo(308, 258); ctx.closePath(); ctx.fill();
  circ(ctx, 295, 186, 10, '#cfeaf5');
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(295, 186, 10, 0, Math.PI * 2); ctx.stroke();

  // Paper lanterns strung across the square
  // (difference: one lantern is missing in the altered picture)
  const lanternAt = (t) => {
    const x = 24 + t * 512;
    const y = 104 + Math.sin(t * Math.PI) * 34;
    return [x, y];
  };
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const [x, y] = lanternAt(i / 40);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(70,55,35,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
  const lanternColours = ['#ff8a7a', '#ffc94d', '#7fd8c9', '#f6a8c9', '#a8c9f6'];
  for (let i = 0; i < 9; i++) {
    if (alt && i === 6) continue;
    const [x, y] = lanternAt((i + 0.5) / 9);
    line(ctx, x, y, x, y + 7, 'rgba(70,55,35,0.8)', 2);
    ell(ctx, x, y + 17, 11, 10.5, lanternColours[i % lanternColours.length]);
    ctx.beginPath(); ctx.ellipse(x, y + 17, 5.5, 10.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(x - 4, y + 5.5, 8, 3.4);
    ctx.fillRect(x - 4, y + 25.5, 8, 3.4);
  }

  // Cobblestone square
  vgrad(ctx, 0, 258, W, H - 258, [[0, '#e6cf9f'], [1, '#d3b57e']]);
  for (let row = 0; row < 6; row++) {
    const y = 272 + row * 26;
    for (let x = -10 + (row % 2) * 22; x < W + 20; x += 44) {
      ctx.beginPath();
      ctx.ellipse(x + 20, y, 20, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(140,105,60,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  speckle(ctx, rand, 0, 262, W, 150, 70, 'rgba(140,105,60,0.3)', 1.8);

  // --- Fruit stall, left ---
  // (difference: awning stripes turn blue; the apple pile turns green)
  const awning = (x, y, w, c1) => {
    for (let i = 0; i < 8; i++) {
      const ax = x + (i * w) / 8;
      poly(ctx, [[ax, y + 26], [ax + 10, y], [ax + 10 + w / 8, y], [ax + w / 8, y + 26]],
        i % 2 ? '#fff8ec' : c1);
      ctx.beginPath();
      ctx.arc(ax + w / 16, y + 26, w / 16, 0, Math.PI);
      ctx.fillStyle = i % 2 ? '#fff8ec' : c1;
      ctx.fill();
    }
  };
  shadow(ctx, 108, 356, 92, 10, 0.16);
  line(ctx, 34, 352, 34, 224, '#7a5230', 5);
  line(ctx, 184, 352, 184, 224, '#7a5230', 5);
  awning(18, 196, 182, alt ? '#4a7fd4' : '#e4574d');
  // back shelf jars
  for (let i = 0; i < 5; i++) {
    const jx = 48 + i * 30;
    rr(ctx, jx, 238, 18, 26, 4);
    ctx.fillStyle = ['#f2a65a', '#ef5d8f', '#a8d86e', '#f6d365', '#c65b4a'][i];
    ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(jx + 2, 233, 14, 6);
    circ(ctx, jx + 6, 248, 3.4, 'rgba(255,255,255,0.5)');
  }
  ctx.fillStyle = '#a9764a';
  ctx.fillRect(40, 264, 140, 6);
  // counter
  ctx.fillStyle = '#b07a45';
  ctx.fillRect(28, 306, 164, 46);
  ctx.fillStyle = '#96633a';
  ctx.fillRect(28, 306, 164, 9);
  for (let x = 44; x < 192; x += 24) line(ctx, x, 315, x, 352, 'rgba(70,45,20,0.35)', 2.2);
  rr(ctx, 72, 322, 74, 24, 6);
  ctx.fillStyle = '#fff3da'; ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.2; ctx.stroke();
  text(ctx, 'FRUIT', 109, 335, 15, '#6e4a28');
  // produce piles in crates on the counter
  const pile = (cx, colour, leafy) => {
    crate(ctx, cx - 21, 270, 1.3, '#c08d55');
    for (const [dx, dy] of [[-13, -6], [0, -10], [13, -6], [-7, -16], [8, -16], [0, -22]]) {
      circ(ctx, cx + dx, 276 + dy, 8.6, colour);
      circ(ctx, cx + dx - 2.6, 273 + dy, 2.6, 'rgba(255,255,255,0.55)');
      if (leafy) ell(ctx, cx + dx + 3, 267 + dy, 4.6, 2.4, '#4aa85e', -0.6);
    }
  };
  pile(66, alt ? '#8fd14f' : '#e5484d', true);   // apples
  pile(122, '#f59a3c', false);                    // oranges
  pile(172, '#a8d86e', false);                    // pears (partly behind post)
  // hanging scale + sacks beside the stall
  line(ctx, 184, 232, 204, 252, '#5d5d66', 2.4);
  ctx.beginPath(); ctx.arc(204, 258, 13, 0.15, Math.PI - 0.15);
  ctx.strokeStyle = '#8a8a94'; ctx.lineWidth = 3; ctx.stroke();
  ell(ctx, 204, 254, 7, 6, '#e5484d');
  ell(ctx, 16, 344, 15, 17, '#d9b77c');
  ell(ctx, 16, 330, 9, 6, '#c8a35f');

  // --- Bakery stall, right ---
  // (differences: one loaf gone from the shelf; price tag 5 becomes 8)
  shadow(ctx, 428, 356, 96, 10, 0.16);
  line(ctx, 338, 352, 338, 224, '#7a5230', 5);
  line(ctx, 518, 352, 518, 224, '#7a5230', 5);
  awning(322, 196, 212, '#2e8c7d');
  // bread shelf
  ctx.fillStyle = '#a9764a';
  ctx.fillRect(348, 270, 162, 6);
  const loaf = (x, y, s) => {
    ell(ctx, x, y, 17 * s, 10 * s, '#e0a458');
    ell(ctx, x - 3 * s, y - 3.4 * s, 12 * s, 6 * s, '#f0bc74');
    for (let i = -1; i <= 1; i++) {
      line(ctx, x + i * 8 * s - 3 * s, y - 8 * s, x + i * 8 * s + 2 * s, y - 3 * s,
        'rgba(150,95,40,0.65)', 2.2 * s);
    }
  };
  loaf(374, 260, 1);
  loaf(412, 260, 1);
  loaf(450, 260, 1);
  if (!alt) loaf(488, 260, 1);
  // croissants + pretzels on a tray
  for (let i = 0; i < 3; i++) {
    const cxp = 372 + i * 34;
    ctx.beginPath();
    ctx.arc(cxp, 292, 11, Math.PI * 0.1, Math.PI * 0.95);
    ctx.strokeStyle = '#d98e3c'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.arc(cxp, 292, 11, Math.PI * 0.1, Math.PI * 0.95);
    ctx.strokeStyle = 'rgba(150,95,40,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  }
  for (const px of [478, 502]) {
    ctx.beginPath(); ctx.arc(px, 288, 10, 0, Math.PI * 2);
    ctx.strokeStyle = '#c47b35'; ctx.lineWidth = 6; ctx.stroke();
    circ(ctx, px - 4, 282, 1.6, '#fff3da');
    circ(ctx, px + 4, 284, 1.6, '#fff3da');
    circ(ctx, px, 292, 1.6, '#fff3da');
  }
  // counter + sign + price tag
  ctx.fillStyle = '#b07a45';
  ctx.fillRect(332, 306, 192, 46);
  ctx.fillStyle = '#96633a';
  ctx.fillRect(332, 306, 192, 9);
  for (let x = 350; x < 524; x += 24) line(ctx, x, 315, x, 352, 'rgba(70,45,20,0.35)', 2.2);
  rr(ctx, 378, 320, 84, 26, 6);
  ctx.fillStyle = '#fff3da'; ctx.fill();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.2; ctx.stroke();
  text(ctx, 'BAKERY', 420, 334, 15, '#6e4a28');
  // little hanging price tag
  line(ctx, 360, 306, 360, 318, '#5d5d66', 2);
  rr(ctx, 346, 318, 28, 24, 5);
  ctx.fillStyle = '#ffd94d'; ctx.fill();
  ctx.strokeStyle = '#c89a2a'; ctx.lineWidth = 2; ctx.stroke();
  circ(ctx, 360, 323, 2.4, '#fff8ec');
  text(ctx, alt ? '8' : '5', 360, 334, 16, '#7a5410', '"Avenir Next", sans-serif', '800');

  // Fountain, centre
  shadow(ctx, 262, 378, 58, 9, 0.16);
  ell(ctx, 262, 366, 54, 15, '#9db8cc');
  ell(ctx, 262, 362, 54, 15, '#b8cede');
  ell(ctx, 262, 362, 44, 11, '#6fc3d8');
  ctx.fillStyle = '#8fa9bd';
  ctx.fillRect(256, 322, 12, 38);
  ell(ctx, 262, 322, 20, 6.5, '#a9c2d4');
  ell(ctx, 262, 320, 15, 4.5, '#6fc3d8');
  circ(ctx, 262, 306, 6, '#8fa9bd');
  for (const dx of [-16, -8, 0, 8, 16]) {
    ctx.beginPath();
    ctx.moveTo(262, 304);
    ctx.quadraticCurveTo(262 + dx * 1.5, 300, 262 + dx * 2.1, 320);
    ctx.strokeStyle = 'rgba(160,220,240,0.85)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) circ(ctx, 232 + rand() * 60, 354 + rand() * 12, 1.8, 'rgba(255,255,255,0.8)');

  // Pigeons pecking by the fountain (difference: one flies off)
  const pigeon = (x, y, flip) => {
    shadow(ctx, x, y + 3, 13, 3.6, 0.15);
    ell(ctx, x, y - 8, 13, 9, '#93a5b8', flip * 0.25);
    ell(ctx, x - flip * 2, y - 9, 8, 5.6, '#7d92a9', flip * 0.25);
    circ(ctx, x + flip * 12, y - 15, 5.6, '#5d7c96');
    poly(ctx, [[x + flip * 16, y - 15], [x + flip * 22, y - 13], [x + flip * 16, y - 12]], '#f5a83c');
    circ(ctx, x + flip * 13, y - 16.5, 1.5, '#1d2c3c');
    poly(ctx, [[x - flip * 11, y - 11], [x - flip * 22, y - 16], [x - flip * 20, y - 6]], '#6d869e');
    line(ctx, x - 3, y, x - 3, y + 4, '#e56b7f', 2);
    line(ctx, x + 3, y, x + 3, y + 4, '#e56b7f', 2);
  };
  pigeon(196, 398, 1);
  if (!alt) pigeon(252, 408, -1);
  pigeon(322, 400, -1);

  // Flower pots, front left
  const pot = (x, y, s, colours) => {
    shadow(ctx, x, y + 2, 17 * s, 4.5 * s, 0.15);
    poly(ctx, [[x - 15 * s, y - 22 * s], [x + 15 * s, y - 22 * s], [x + 11 * s, y], [x - 11 * s, y]], '#c4653f');
    ctx.fillStyle = '#a9502f';
    ctx.fillRect(x - 16 * s, y - 27 * s, 32 * s, 7 * s);
    for (let i = 0; i < 5; i++) {
      flower(ctx, x - 11 * s + i * 5.5 * s, y - 24 * s, 0.72 * s, colours[i % colours.length]);
    }
  };
  pot(52, 408, 1.05, ['#ef5d8f', '#ffc94d', '#ff8a7a']);
  pot(104, 414, 0.85, ['#9b5de5', '#f6a8c9', '#ffd94d']);

  // Sunflowers in a bucket, front right
  // (difference: the tallest sunflower is gone)
  const sunflower = (x, y, h, s) => {
    line(ctx, x, y, x, y - h, '#3c8a4c', 3.4);
    ell(ctx, x - 8, y - h * 0.45, 9, 4, '#4aa85e', -0.6);
    ell(ctx, x + 8, y - h * 0.62, 9, 4, '#439c55', 0.6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ell(ctx, x + Math.cos(a) * 12 * s, y - h + Math.sin(a) * 12 * s, 8 * s, 4 * s, '#ffc94d', a);
    }
    circ(ctx, x, y - h, 8.6 * s, '#7a4a21');
    speckle(ctx, rng(99), x - 6 * s, y - h - 6 * s, 12 * s, 12 * s, 12, '#5d3715', 1.1);
  };
  sunflower(492, 402, 62, 0.9);
  if (!alt) sunflower(516, 404, 84, 1.05);
  sunflower(536, 402, 54, 0.8);
  poly(ctx, [[482, 380], [544, 380], [536, 412], [490, 412]], '#5d7c96');
  ell(ctx, 513, 380, 31, 6, '#7d9cb5');

  // Bicycle leaning by the bakery, basket of flowers on the bars
  // (difference: the basket flowers vanish)
  const wheel = (x, y) => {
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2);
    ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(160,175,190,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, x, y, x + Math.cos(a) * 19, y + Math.sin(a) * 19, 'rgba(160,175,190,0.65)', 1.4);
    }
    circ(ctx, x, y, 3.4, '#5d5d66');
  };
  ctx.save();
  ctx.translate(-26, 0);
  shadow(ctx, 440, 414, 62, 6, 0.16);
  wheel(404, 390);
  wheel(472, 390);
  line(ctx, 404, 390, 432, 356, '#c65b4a', 4.4);
  line(ctx, 432, 356, 464, 358, '#c65b4a', 4.4);
  line(ctx, 464, 358, 472, 390, '#c65b4a', 4.4);
  line(ctx, 404, 390, 440, 388, '#c65b4a', 4.4);
  line(ctx, 440, 388, 432, 356, '#c65b4a', 4.4);
  line(ctx, 440, 388, 464, 358, '#a94a3c', 3.6);
  circ(ctx, 440, 388, 6, '#5d5d66');
  line(ctx, 432, 356, 428, 346, '#5d5d66', 3.6);
  ell(ctx, 426, 344, 11, 4.4, '#7a4a21');
  line(ctx, 464, 358, 468, 342, '#5d5d66', 3.6);
  ctx.beginPath(); ctx.arc(472, 340, 8, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = '#5d5d66'; ctx.lineWidth = 3.4; ctx.stroke();
  // basket
  poly(ctx, [[474, 352], [504, 352], [499, 376], [479, 376]], '#c08d55');
  for (let i = 0; i < 3; i++) line(ctx, 476, 358 + i * 6, 502, 358 + i * 6, 'rgba(110,74,40,0.55)', 2.2);
  if (!alt) {
    flower(ctx, 482, 356, 0.85, '#ef5d8f');
    flower(ctx, 492, 352, 0.95, '#ffc94d');
    flower(ctx, 500, 357, 0.8, '#9b5de5');
  }
  ctx.restore();

  // Cat asleep on a crate by the fountain
  crate(ctx, 140, 372, 1.05);
  ell(ctx, 157, 372, 17, 8, '#8a8a94');
  circ(ctx, 172, 366, 8.6, '#8a8a94');
  poly(ctx, [[166, 360], [167, 352], [172, 358]], '#8a8a94');
  poly(ctx, [[174, 358], [179, 352], [180, 360]], '#8a8a94');
  ctx.beginPath(); ctx.arc(170, 366, 2.6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#3c4654'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, 'z', 188, 350, 13, '#7d92a9', '"Avenir Next", sans-serif', '800');
  text(ctx, 'z', 197, 338, 17, '#7d92a9', '"Avenir Next", sans-serif', '800');
}

/* ------------------------------------------------------------------ */
/* 3. Garden at Dusk                                                   */
/* ------------------------------------------------------------------ */

function paintGarden(ctx, alt) {
  const rand = rng(90210);

  // Dusk sky
  vgrad(ctx, 0, 0, W, 320, [[0, '#2c2a5e'], [0.45, '#5b4a8a'], [0.78, '#c96f8e'], [1, '#f2a65a']]);
  // stars (seeded, same in both)
  for (let i = 0; i < 90; i++) {
    const x = rand() * W, y = rand() * 190;
    const a = 0.35 + rand() * 0.65 * (1 - y / 220);
    circ(ctx, x, y, 0.9 + rand() * 1.5, `rgba(255,246,220,${a.toFixed(2)})`);
  }
  // Moon (difference: crescent becomes full)
  const moonGlow = ctx.createRadialGradient(472, 64, 8, 472, 64, 78);
  moonGlow.addColorStop(0, 'rgba(255,240,200,0.55)');
  moonGlow.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(388, 0, 168, 150);
  circ(ctx, 472, 64, 27, '#fdf3d0');
  if (!alt) circ(ctx, 486, 56, 24, '#3a3570');
  for (const [cx, cy, cr] of [[462, 54, 4.4], [478, 74, 3.4], [466, 78, 2.6]]) {
    if (alt || cx < 472) circ(ctx, cx, cy, cr, 'rgba(210,190,150,0.55)');
  }
  cloud(ctx, 150, 66, 0.8, 'rgba(70,60,120,0.55)');
  cloud(ctx, 356, 104, 0.62, 'rgba(90,70,130,0.5)');

  // Distant rooftops + hills silhouette
  ctx.fillStyle = '#3d3568';
  ctx.beginPath();
  ctx.moveTo(0, 262);
  ctx.quadraticCurveTo(120, 226, 260, 248);
  ctx.quadraticCurveTo(420, 270, 560, 240);
  ctx.lineTo(560, 300); ctx.lineTo(0, 300);
  ctx.closePath(); ctx.fill();
  for (const [hx, hw] of [[318, 52], [392, 44], [478, 58]]) {
    ctx.fillStyle = '#332c5c';
    ctx.fillRect(hx, 232, hw, 40);
    poly(ctx, [[hx - 5, 234], [hx + hw / 2, 210], [hx + hw + 5, 234]], '#2a2450');
    ctx.fillStyle = '#ffd76e';
    ctx.fillRect(hx + 10, 244, 9, 11);
    ctx.fillRect(hx + hw - 19, 244, 9, 11);
  }

  // Picket fence across the garden
  ctx.fillStyle = '#e8ddc8';
  for (let x = 4; x < W; x += 26) {
    poly(ctx, [[x, 268], [x + 7, 256], [x + 14, 268], [x + 14, 318], [x, 318]], '#e8ddc8');
  }
  ctx.fillStyle = 'rgba(120,100,70,0.35)';
  ctx.fillRect(0, 282, W, 5);
  ctx.fillRect(0, 302, W, 5);
  // hedge blobs in front of the fence
  for (let x = 16; x < W; x += 52) {
    circ(ctx, x + (rand() - 0.5) * 8, 316, 24 + rand() * 8, '#2f6d46');
    circ(ctx, x - 6, 306, 17, '#3c8a54');
  }
  speckle(ctx, rand, 0, 292, W, 36, 60, 'rgba(140,220,150,0.35)', 1.8);

  // Lawn
  vgrad(ctx, 0, 318, W, H - 318, [[0, '#3f9455'], [1, '#2c7040']]);
  speckle(ctx, rand, 0, 322, W, 92, 130, 'rgba(20,70,35,0.35)', 2);
  speckle(ctx, rand, 0, 322, W, 92, 50, 'rgba(170,230,160,0.3)', 1.6);
  // stepping-stone path
  for (const [px, py, pr] of [[268, 414, 26], [282, 392, 21], [272, 374, 17], [284, 358, 14], [276, 344, 11]]) {
    ell(ctx, px, py, pr, pr * 0.36, '#cfc4ae');
    ell(ctx, px - 3, py - 2, pr * 0.8, pr * 0.27, '#e2d8c2');
  }

  // Big tree, left, with a birdhouse on a branch
  // (difference: the birdhouse roof turns blue)
  shadow(ctx, 92, 330, 58, 10, 0.2);
  poly(ctx, [[80, 330], [86, 216], [98, 216], [106, 330]], '#6e4a28');
  line(ctx, 92, 244, 44, 196, '#6e4a28', 10);
  line(ctx, 94, 232, 158, 186, '#6e4a28', 9);
  line(ctx, 92, 220, 84, 160, '#6e4a28', 8);
  const canopy = [[92, 128, 62], [40, 162, 42], [146, 158, 44], [64, 96, 40], [126, 92, 38], [92, 168, 46]];
  for (const [cx, cy, cr] of canopy) circ(ctx, cx, cy, cr, '#265c38');
  for (const [cx, cy, cr] of canopy) circ(ctx, cx - 7, cy - 8, cr * 0.82, '#33784a');
  for (const [cx, cy, cr] of canopy) circ(ctx, cx - 14, cy - 16, cr * 0.5, '#418f58');
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2, d = rand() * 62;
    circ(ctx, 92 + Math.cos(a) * d, 132 + Math.sin(a) * d * 0.82, 3.2, '#f2a65a');
  }
  // birdhouse hanging from the right branch
  line(ctx, 168, 182, 168, 196, '#4a3520', 2.4);
  ctx.fillStyle = '#f2d8a8';
  ctx.fillRect(152, 206, 32, 34);
  poly(ctx, [[147, 208], [168, 188], [189, 208]], alt ? '#4a7fd4' : '#d95f4b');
  circ(ctx, 168, 220, 7, '#4a3520');
  line(ctx, 168, 232, 168, 238, '#8a5a34', 3.4);
  // tiny bird peeking out
  circ(ctx, 168, 219, 4.6, '#7fd8c9');
  poly(ctx, [[172, 219], [178, 221], [172, 223]], '#f5a83c');

  // String lights: tree to a pole on the right
  // (difference: one bulb is dark in the altered picture)
  line(ctx, 520, 330, 520, 138, '#4a3520', 6);
  circ(ctx, 520, 134, 5, '#6e4a28');
  stringLights(ctx, 128, 118, 516, 136, 30,
    ['#ffc94d', '#ff8a7a', '#7fd8c9', '#f6a8c9'], alt ? 7 : -1);
  stringLights(ctx, 44, 196, 300, 238, 22,
    ['#7fd8c9', '#ffc94d', '#f6a8c9', '#ff8a7a']);

  // Butterflies (difference: orange wings turn purple)
  const butterfly = (x, y, s, wing) => {
    ell(ctx, x - 9 * s, y - 5 * s, 10 * s, 6 * s, wing, -0.55);
    ell(ctx, x + 9 * s, y - 5 * s, 10 * s, 6 * s, wing, 0.55);
    ell(ctx, x - 7 * s, y + 5 * s, 7.5 * s, 5 * s, wing, 0.5);
    ell(ctx, x + 7 * s, y + 5 * s, 7.5 * s, 5 * s, wing, -0.5);
    ell(ctx, x, y, 2.6 * s, 8 * s, '#3c2c50');
    line(ctx, x, y - 7 * s, x - 6 * s, y - 14 * s, '#3c2c50', 1.6 * s);
    line(ctx, x, y - 7 * s, x + 6 * s, y - 14 * s, '#3c2c50', 1.6 * s);
    circ(ctx, x - 10 * s, y - 6 * s, 2.2 * s, 'rgba(255,255,255,0.85)');
    circ(ctx, x + 10 * s, y - 6 * s, 2.2 * s, 'rgba(255,255,255,0.85)');
  };
  butterfly(222, 206, 1.05, alt ? '#9b5de5' : '#f59a3c');
  butterfly(428, 196, 0.85, '#7fd8c9');

  // Tulip bed along the fence (difference: red tulips turn violet)
  ctx.fillStyle = '#5d4226';
  ell(ctx, 218, 330, 62, 11, '#5d4226');
  for (let i = 0; i < 7; i++) {
    tulip(ctx, 172 + i * 15.5, 332, 0.95, alt ? '#9b5de5' : '#e5484d');
  }
  for (let i = 0; i < 5; i++) {
    flower(ctx, 316 + i * 17, 334, 0.8, ['#f6a8c9', '#ffd94d', '#ff8a7a'][i % 3]);
  }

  // Garden gnome, front left (difference: red hat turns yellow)
  shadow(ctx, 54, 410, 22, 5.5, 0.2);
  poly(ctx, [[38, 408], [70, 408], [64, 374], [44, 374]], '#3e7d8c');
  rr(ctx, 46, 388, 16, 7, 3); ctx.fillStyle = '#4a3520'; ctx.fill();
  rr(ctx, 50, 388, 8, 7, 2); ctx.fillStyle = '#ffd94d'; ctx.fill();
  ell(ctx, 54, 366, 13, 15, '#f6f0e2');            // beard
  circ(ctx, 54, 356, 10.5, '#f6c9a0');             // face
  circ(ctx, 54, 360, 4.2, '#f0a878');              // nose
  circ(ctx, 49.5, 353, 1.7, '#3c2c20');
  circ(ctx, 58.5, 353, 1.7, '#3c2c20');
  ell(ctx, 45, 359, 3.6, 2.4, 'rgba(240,140,140,0.7)');
  ell(ctx, 63, 359, 3.6, 2.4, 'rgba(240,140,140,0.7)');
  poly(ctx, [[40, 352], [68, 352], [57, 314]], alt ? '#ffc94d' : '#d93c3c');
  circ(ctx, 57, 312, 4.6, '#fff8ec');
  // mushrooms by the gnome
  for (const [mx, ms] of [[96, 1], [112, 0.7]]) {
    rr(ctx, mx - 3.4 * ms, 404 - 10 * ms, 6.8 * ms, 11 * ms, 3 * ms);
    ctx.fillStyle = '#f6ecd8'; ctx.fill();
    ctx.beginPath();
    ctx.arc(mx, 404 - 10 * ms, 11 * ms, Math.PI, 0);
    ctx.fillStyle = '#e4574d'; ctx.fill();
    circ(ctx, mx - 4 * ms, 404 - 15 * ms, 2 * ms, '#fff8ec');
    circ(ctx, mx + 4.5 * ms, 404 - 13 * ms, 1.6 * ms, '#fff8ec');
  }

  // Tea table, centre: teapot, cups, cake stand
  // (differences: teapot colour; cherries on the cake multiply)
  shadow(ctx, 298, 404, 74, 10, 0.2);
  // chairs
  for (const [chx, flip] of [[222, 1], [374, -1]]) {
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(chx - 3, 348, 6, 52);
    ctx.fillRect(chx + flip * 20 - 3, 366, 6, 34);
    ctx.fillRect(chx - 4, 364, flip * 28, 6);
    for (let i = 0; i < 3; i++) ctx.fillRect(chx - 3, 352 + i * 7, flip * 22, 3.6);
  }
  // table
  line(ctx, 298, 356, 298, 398, '#6e4a28', 7);
  ell(ctx, 298, 400, 26, 6, '#6e4a28');
  ell(ctx, 298, 352, 66, 15, '#fff6e8');
  ell(ctx, 298, 349, 66, 15, '#fffdf6');
  ctx.beginPath(); ctx.ellipse(298, 349, 66, 15, 0, 0.15, Math.PI - 0.15);
  ctx.strokeStyle = '#f0c9d8'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    circ(ctx, 298 + Math.cos(a) * 56, 349 + Math.sin(a) * 12.5, 2.2, '#f2a8c0');
  }
  // teapot
  const potColour = alt ? '#57c4ad' : '#ef7fa8';
  ell(ctx, 262, 332, 19, 14.5, potColour);
  ell(ctx, 262, 320, 10, 4.6, potColour);
  circ(ctx, 262, 315, 3.6, '#fff3da');
  poly(ctx, [[245, 330], [230, 320], [243, 320]], potColour);
  ctx.beginPath(); ctx.arc(282, 330, 9, -1.1, 1.1);
  ctx.strokeStyle = potColour; ctx.lineWidth = 5; ctx.stroke();
  circ(ctx, 255, 328, 2.6, 'rgba(255,255,255,0.75)');
  circ(ctx, 268, 336, 2.2, 'rgba(255,255,255,0.6)');
  // steam curls
  for (const dx of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(262 + dx, 308);
    ctx.bezierCurveTo(258 + dx, 300, 266 + dx, 296, 262 + dx, 288);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
  }
  // cups
  for (const cupX of [240, 300]) {
    ell(ctx, cupX, 350, 11, 3.4, '#e8ddf2');
    poly(ctx, [[cupX - 8, 340], [cupX + 8, 340], [cupX + 6, 349], [cupX - 6, 349]], '#fffdf6');
    ell(ctx, cupX, 340, 8, 2.6, '#c98a5a');
    ctx.beginPath(); ctx.arc(cupX + 10, 344, 4, -1.2, 1.2);
    ctx.strokeStyle = '#fffdf6'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  // cake on a stand
  line(ctx, 332, 336, 332, 350, '#b8a8c9', 4);
  ell(ctx, 332, 351, 17, 4, '#cfc0de');
  ell(ctx, 332, 336, 24, 6, '#cfc0de');
  ctx.fillStyle = '#f6c9d8';
  ctx.fillRect(312, 314, 40, 20);
  ell(ctx, 332, 334, 20, 5.4, '#f0aec6');
  ell(ctx, 332, 314, 20, 5.4, '#fff0f5');
  for (let i = 0; i < 6; i++) {
    circ(ctx, 316 + i * 6.6, 322 + (i % 2) * 3, 2.6, '#fff8ec');
  }
  const cherries = alt
    ? [[318, 310], [326, 306], [334, 310], [342, 306], [322, 313], [338, 313]]
    : [[322, 309], [332, 306], [342, 309]];
  for (const [chx, chy] of cherries) {
    circ(ctx, chx, chy, 4.4, '#d93c5e');
    circ(ctx, chx - 1.4, chy - 1.6, 1.5, 'rgba(255,255,255,0.8)');
    line(ctx, chx, chy - 4, chx + 3, chy - 9, '#3c8a4c', 1.6);
  }

  // Watering can by the path (difference: teal becomes coral)
  shadow(ctx, 404, 410, 24, 5, 0.18);
  const canColour = alt ? '#ff7a5e' : '#2ea8a0';
  rr(ctx, 388, 380, 34, 28, 7);
  ctx.fillStyle = canColour; ctx.fill();
  ell(ctx, 405, 380, 17, 5, canColour);
  ell(ctx, 405, 379, 11, 3.6, 'rgba(0,0,0,0.22)');
  poly(ctx, [[390, 386], [368, 372], [364, 380], [388, 398]], canColour);
  ell(ctx, 366, 376, 6.5, 4.4, canColour, -0.7);
  ctx.beginPath(); ctx.arc(424, 392, 10, -1.15, 1.15);
  ctx.strokeStyle = canColour; ctx.lineWidth = 5.4; ctx.stroke();
  circ(ctx, 398, 392, 3, 'rgba(255,255,255,0.55)');

  // Pond, bottom right, with a duck (difference: the duck paddles away)
  ell(ctx, 478, 394, 76, 24, '#2c5e7d');
  ell(ctx, 478, 391, 76, 24, '#3a7ca3');
  ell(ctx, 462, 386, 44, 13, 'rgba(190,230,250,0.35)');
  for (let i = 0; i < 7; i++) {
    const x = 424 + rand() * 104, y = 380 + rand() * 22;
    line(ctx, x - 7, y, x + 7, y, 'rgba(255,240,200,0.4)', 2.2);
  }
  // lily pads + lotus
  for (const [lx, ly, lr] of [[436, 398, 13], [522, 404, 15], [500, 382, 10]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, lr, lr * 0.42, 0, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(lx, ly);
    ctx.closePath();
    ctx.fillStyle = '#3c9e5e'; ctx.fill();
  }
  flower(ctx, 522, 408, 0.75, '#f6a8c9');
  // reeds
  for (const rx of [408, 416, 544, 552]) {
    line(ctx, rx, 402, rx - 3, 362, '#2f7d4c', 3);
    ell(ctx, rx - 3, 358, 3.6, 8, '#8a5a34');
  }
  if (!alt) {
    ell(ctx, 472, 396, 19, 7, 'rgba(255,255,255,0.35)');
    ell(ctx, 472, 388, 18, 11, '#fdfdf4');
    poly(ctx, [[456, 384], [444, 376], [454, 392]], '#e8e4d2');
    ell(ctx, 476, 388, 10, 6.4, '#f0ead6', -0.2);
    circ(ctx, 488, 376, 8.6, '#fdfdf4');
    ell(ctx, 498, 379, 6.4, 3.4, '#f5a83c');
    circ(ctx, 490, 374, 1.9, '#2c2118');
    ell(ctx, 484, 381, 3.4, 2.2, 'rgba(240,160,160,0.65)');
  }

  // Fireflies drifting over the lawn (seeded, identical in both)
  for (let i = 0; i < 26; i++) {
    const x = 20 + rand() * 520, y = 250 + rand() * 150;
    circ(ctx, x, y, 4.6, 'rgba(255,230,140,0.20)');
    circ(ctx, x, y, 1.9, 'rgba(255,238,170,0.9)');
  }
  // foreground flowers, bottom corners
  for (let i = 0; i < 6; i++) {
    flower(ctx, 18 + i * 22, 418, 0.85, ['#ef5d8f', '#ffd94d', '#c9a8f6'][i % 3]);
  }
  tulip(ctx, 150, 418, 1.0, '#f6a8c9');
  tulip(ctx, 172, 418, 0.9, '#ffd94d');
}

/* ------------------------------------------------------------------ */

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    blurb: 'Gulls, sails and a lighthouse to check',
    paint: paintHarbor,
    diffs: [
      { x: 500, y: 205, r: 54, label: 'the lighthouse stripes' },
      { x: 248, y: 146, r: 32, label: 'an extra seagull' },
      { x: 283, y: 242, r: 38, label: 'a heart patch on the sail' },
      { x: 62, y: 366, r: 40, label: 'the stacked barrel' },
      { x: 152, y: 136, r: 40, label: 'the chimney smoke' },
      { x: 241, y: 330, r: 32, label: 'the purple bunting flag' },
      { x: 470, y: 378, r: 36, label: "the cat's new scarf" },
      { x: 438, y: 318, r: 30, label: 'the buoy colour' },
      { x: 172, y: 344, r: 38, label: 'the pier number' },
    ],
  },
  {
    id: 'market',
    name: 'Market Morning',
    blurb: 'Stalls, lanterns and a very busy square',
    paint: paintMarket,
    diffs: [
      { x: 109, y: 214, r: 60, label: 'the fruit-stall awning' },
      { x: 66, y: 266, r: 36, label: 'the apple pile' },
      { x: 295, y: 132, r: 34, label: 'the clock tower time' },
      { x: 392, y: 152, r: 32, label: 'a missing lantern' },
      { x: 488, y: 260, r: 34, label: 'a loaf of bread' },
      { x: 360, y: 330, r: 30, label: 'the price tag' },
      { x: 252, y: 402, r: 32, label: 'a pigeon that flew off' },
      { x: 463, y: 358, r: 34, label: "the bicycle basket flowers" },
      { x: 141, y: 135, r: 40, label: 'the shuttered window' },
      { x: 516, y: 336, r: 48, label: 'the tallest sunflower' },
    ],
  },
  {
    id: 'garden',
    name: 'Garden at Dusk',
    blurb: 'Tea, fireflies and string lights',
    paint: paintGarden,
    diffs: [
      { x: 472, y: 64, r: 38, label: 'the moon' },
      { x: 393, y: 170, r: 32, label: 'a dark string-light bulb' },
      { x: 262, y: 330, r: 36, label: 'the teapot colour' },
      { x: 332, y: 312, r: 36, label: 'the cherries on the cake' },
      { x: 222, y: 206, r: 34, label: "the butterfly's wings" },
      { x: 168, y: 206, r: 36, label: 'the birdhouse roof' },
      { x: 54, y: 336, r: 36, label: "the gnome's hat" },
      { x: 218, y: 312, r: 48, label: 'the tulip bed' },
      { x: 472, y: 386, r: 38, label: 'the duck in the pond' },
      { x: 402, y: 392, r: 38, label: 'the watering can' },
    ],
  },
];
