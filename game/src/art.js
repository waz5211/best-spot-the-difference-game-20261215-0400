// Shared drawing helpers for Double Take's hand-painted canvas scenes.
// Every scene is painted into a 560x420 logical space, twice: once as the
// original and once with a handful of details changed. Painters receive a
// seeded rng so decorative speckle lands identically on both pictures.

export const W = 560;
export const H = 420;

/** Deterministic rng (mulberry32): same seed, same speckle, both panels. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

/** Vertical gradient fill over a rect. stops: [[offset, colour], ...] */
export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

/** Soft ground shadow. */
export function shadow(ctx, x, y, rx, ry = rx * 0.22, alpha = 0.18) {
  ell(ctx, x, y, rx, ry, `rgba(20,30,50,${alpha})`);
}

/** Puffy storybook cloud centred on (x, y). */
export function cloud(ctx, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  ctx.fillStyle = fill;
  for (const [dx, dy, r] of [[-34, 6, 20], [-12, -6, 26], [14, -4, 23], [34, 7, 17], [0, 9, 22]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  rr(ctx, x - 48 * s, y + 2 * s, 96 * s, 16 * s, 8 * s);
  ctx.fill();
}

/** A distant bird: two arcs, like a tiny moustache in the sky. */
export function bird(ctx, x, y, s, colour = '#33506b') {
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Round leafy tree: trunk plus layered canopy blobs with fruit dots. */
export function tree(ctx, x, y, s, leaf = '#3e9e57', leafDark = '#2f7d43', fruit = null, rand = null) {
  shadow(ctx, x, y + 4 * s, 34 * s);
  poly(ctx, [[x - 6 * s, y], [x - 3 * s, y - 52 * s], [x + 3 * s, y - 52 * s], [x + 7 * s, y]], '#7a5230');
  line(ctx, x, y - 34 * s, x - 20 * s, y - 58 * s, '#7a5230', 6 * s);
  line(ctx, x, y - 40 * s, x + 22 * s, y - 64 * s, '#7a5230', 6 * s);
  const blobs = [[0, -88, 40], [-32, -66, 28], [32, -66, 28], [-14, -102, 27], [16, -100, 25], [0, -64, 30]];
  for (const [dx, dy, r] of blobs) circ(ctx, x + dx * s, y + dy * s, r * s, leafDark);
  for (const [dx, dy, r] of blobs) circ(ctx, x + (dx - 4) * s, y + (dy - 5) * s, r * 0.82 * s, leaf);
  if (fruit && rand) {
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2;
      const d = (14 + rand() * 30) * s;
      circ(ctx, x + Math.cos(a) * d, y - 82 * s + Math.sin(a) * d * 0.8, 3.4 * s, fruit);
    }
  }
}

/** Five-petal flower on a stem. */
export function flower(ctx, x, y, s, petal, centre = '#ffd94d') {
  line(ctx, x, y, x, y - 16 * s, '#3c8a4c', 2.4 * s);
  ell(ctx, x - 5 * s, y - 7 * s, 6 * s, 3 * s, '#4aa85e', -0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(ctx, x + Math.cos(a) * 6.5 * s, y - 20 * s + Math.sin(a) * 6.5 * s, 5.5 * s, 4 * s, petal, a);
  }
  circ(ctx, x, y - 20 * s, 3.6 * s, centre);
}

/** Tulip: cup of three pointed petals. */
export function tulip(ctx, x, y, s, colour) {
  line(ctx, x, y, x, y - 20 * s, '#3c8a4c', 2.6 * s);
  ell(ctx, x - 6 * s, y - 8 * s, 7 * s, 3 * s, '#4aa85e', -0.7);
  ell(ctx, x + 6 * s, y - 6 * s, 7 * s, 3 * s, '#439c55', 0.7);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y - 34 * s);
  ctx.quadraticCurveTo(x - 8 * s, y - 18 * s, x, y - 18 * s);
  ctx.quadraticCurveTo(x + 8 * s, y - 18 * s, x + 7 * s, y - 34 * s);
  ctx.lineTo(x + 3.5 * s, y - 29 * s);
  ctx.lineTo(x, y - 36 * s);
  ctx.lineTo(x - 3.5 * s, y - 29 * s);
  ctx.closePath();
  ctx.fill();
}

/** Sitting cat in profile, facing left. Optional scarf. */
export function cat(ctx, x, y, s, fur = '#f2a65a', scarf = null) {
  shadow(ctx, x, y + 2 * s, 20 * s);
  // tail curling round the front
  ctx.beginPath();
  ctx.arc(x + 12 * s, y - 6 * s, 13 * s, -0.4, Math.PI * 0.95);
  ctx.strokeStyle = fur; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.stroke();
  line(ctx, x + 22 * s, y - 14 * s, x + 25 * s, y - 10 * s, '#d97f33', 5 * s);
  // body
  ell(ctx, x, y - 16 * s, 15 * s, 18 * s, fur);
  ell(ctx, x - 3 * s, y - 12 * s, 9 * s, 12 * s, '#fbe3c2');
  // front legs
  rr(ctx, x - 12 * s, y - 16 * s, 6 * s, 16 * s, 3 * s); ctx.fillStyle = fur; ctx.fill();
  rr(ctx, x - 4 * s, y - 16 * s, 6 * s, 16 * s, 3 * s); ctx.fill();
  // head + ears
  poly(ctx, [[x - 13 * s, y - 40 * s], [x - 11 * s, y - 52 * s], [x - 3 * s, y - 44 * s]], fur);
  poly(ctx, [[x + 3 * s, y - 44 * s], [x + 10 * s, y - 52 * s], [x + 12 * s, y - 40 * s]], fur);
  poly(ctx, [[x - 10.5 * s, y - 43 * s], [x - 9.5 * s, y - 49 * s], [x - 5.5 * s, y - 44 * s]], '#f6b8c1');
  poly(ctx, [[x + 5.5 * s, y - 44 * s], [x + 9 * s, y - 49 * s], [x + 9.5 * s, y - 43 * s]], '#f6b8c1');
  circ(ctx, x, y - 38 * s, 13 * s, fur);
  // stripes
  line(ctx, x - 4 * s, y - 50 * s, x - 4 * s, y - 45 * s, '#d97f33', 2.4 * s);
  line(ctx, x + 2 * s, y - 51 * s, x + 2 * s, y - 46 * s, '#d97f33', 2.4 * s);
  // closed happy eyes, nose, whiskers
  ctx.beginPath(); ctx.arc(x - 6 * s, y - 38 * s, 3 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 1.8 * s; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 5 * s, y - 38 * s, 3 * s, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  poly(ctx, [[x - 2 * s, y - 33 * s], [x + 2 * s, y - 33 * s], [x, y - 30.5 * s]], '#e56b7f');
  line(ctx, x - 8 * s, y - 32 * s, x - 16 * s, y - 33 * s, 'rgba(90,60,30,.55)', 1.2 * s);
  line(ctx, x + 8 * s, y - 32 * s, x + 16 * s, y - 33 * s, 'rgba(90,60,30,.55)', 1.2 * s);
  if (scarf) {
    rr(ctx, x - 11 * s, y - 29 * s, 22 * s, 7 * s, 3.5 * s);
    ctx.fillStyle = scarf; ctx.fill();
    rr(ctx, x + 4 * s, y - 24 * s, 7 * s, 15 * s, 3 * s); ctx.fill();
    line(ctx, x + 5 * s, y - 11 * s, x + 10 * s, y - 11 * s, '#fff3d6', 2 * s);
  }
}

/** Wooden crate with cross brace. */
export function crate(ctx, x, y, s, wood = '#b07a45') {
  shadow(ctx, x + 16 * s, y + 32 * s, 20 * s, 5 * s, 0.15);
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, 32 * s, 32 * s);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(x, y + 10 * s, 32 * s, 2.5 * s);
  ctx.fillRect(x, y + 20 * s, 32 * s, 2.5 * s);
  ctx.strokeStyle = 'rgba(80,50,20,0.55)';
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x + 1.2 * s, y + 1.2 * s, 29.6 * s, 29.6 * s);
  line(ctx, x + 2 * s, y + 2 * s, x + 30 * s, y + 30 * s, 'rgba(80,50,20,0.4)', 2.4 * s);
  line(ctx, x + 30 * s, y + 2 * s, x + 2 * s, y + 30 * s, 'rgba(80,50,20,0.4)', 2.4 * s);
}

/** Barrel with hoops. (x, y) is the base centre. */
export function barrel(ctx, x, y, s, wood = '#9c6a3d') {
  shadow(ctx, x, y + 2 * s, 15 * s, 4 * s, 0.16);
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y);
  ctx.quadraticCurveTo(x - 16 * s, y - 16 * s, x - 12 * s, y - 32 * s);
  ctx.lineTo(x + 12 * s, y - 32 * s);
  ctx.quadraticCurveTo(x + 16 * s, y - 16 * s, x + 12 * s, y);
  ctx.closePath(); ctx.fill();
  ell(ctx, x, y - 32 * s, 12 * s, 3.6 * s, '#c08d55');
  for (const dy of [-8, -24]) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy * s, 15.2 * s, 4.4 * s, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = '#5d5d66'; ctx.lineWidth = 3 * s; ctx.stroke();
  }
  line(ctx, x - 6 * s, y - 31 * s, x - 7.5 * s, y - 2 * s, 'rgba(80,50,20,.35)', 1.8 * s);
  line(ctx, x + 6 * s, y - 31 * s, x + 7.5 * s, y - 2 * s, 'rgba(80,50,20,.35)', 1.8 * s);
}

/** Bunting: sagging string with triangle flags between two points. */
export function bunting(ctx, x1, y1, x2, y2, sag, colours, flagAt = null, flagColour = null) {
  const n = 9;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(60,45,30,0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.12) / n, t1 = (i + 0.88) / n, tm = (i + 0.5) / n;
    const pt = (t) => {
      const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag * 2;
      return [
        (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
        (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
      ];
    };
    const [ax, ay] = pt(t0), [bx, by] = pt(t1), [mx, my] = pt(tm);
    poly(ctx, [[ax, ay], [bx, by], [mx, my + 17]], i === flagAt ? flagColour : colours[i % colours.length]);
  }
}

/** String of glowing bulbs between two points. skip = index to leave dark. */
export function stringLights(ctx, x1, y1, x2, y2, sag, colours, skip = -1, recolour = -1, recolourTo = '#ffffff') {
  const n = 11;
  const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag * 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = 'rgba(30,30,50,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    line(ctx, x, y, x, y + 6, 'rgba(30,30,50,0.8)', 2);
    if (i === skip) {
      circ(ctx, x, y + 11, 5, '#4a4a58');
    } else {
      const c = i === recolour ? recolourTo : colours[i % colours.length];
      const g = ctx.createRadialGradient(x, y + 11, 1, x, y + 11, 17);
      g.addColorStop(0, c);
      g.addColorStop(0.35, c + '55');
      g.addColorStop(1, c + '00');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 11, 17, 0, Math.PI * 2); ctx.fill();
      circ(ctx, x, y + 11, 5, c);
      circ(ctx, x - 1.6, y + 9.4, 1.7, 'rgba(255,255,255,0.9)');
    }
  }
}

/** Speckle texture inside a rect, seeded so both panels match. */
export function speckle(ctx, rand, x, y, w, h, n, colour, rMax = 2) {
  ctx.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, 0.8 + rand() * rMax, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Centred text with a soft shadow. */
export function text(ctx, str, x, y, size, colour, font = 'Georgia, serif', weight = '700') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillText(str, x, y + 1.5);
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}
