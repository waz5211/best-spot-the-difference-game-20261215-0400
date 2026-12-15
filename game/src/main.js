// Double Take — a spot-the-difference game in three hand-painted scenes.
// Two pictures side by side; click either one where they differ. Found
// differences are ringed on both pictures, misses cost points, hints are
// limited, and a magnifier lens + full keyboard play are built in.

import { SCENES } from './scenes.js';
import { W, H } from './art.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const canvases = [$('canvasA'), $('canvasB')];
const panels = [$('panelA'), $('panelB')];
const overlay = $('overlay');
const overlayCard = $('overlayCard');
const TAB_LABELS = ['1 · Harbor', '2 · Market', '3 · Garden'];
const SCALE = 2; // backing-store supersampling for crisp lines

/* Prerender every scene variant once; frames then just blit + decorate. */
const bases = SCENES.map((scene) => [false, true].map((alt) => {
  const c = document.createElement('canvas');
  c.width = W * SCALE;
  c.height = H * SCALE;
  const g = c.getContext('2d');
  g.scale(SCALE, SCALE);
  scene.paint(g, alt);
  return c;
}));

const state = {
  screen: 'title',        // title | play | win
  level: 0,
  found: new Set(),
  foundAt: new Map(),     // diff index -> timestamp, for the pop animation
  misses: 0,
  streak: 0,
  score: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hint: null,             // {index, until}
  wrong: null,            // {side, x, y, at}
  popups: [],             // {x, y, text, at}
  confetti: [],
  startAt: 0,
  frozenElapsed: null,    // seconds, when the clock is held (screenshots)
  cursor: { x: W / 2, y: H / 2, active: false },
  mouse: { side: -1, x: 0, y: 0, inside: false },
  zoom: false,
  wonAt: 0,
};

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;
const elapsed = () => state.frozenElapsed !== null
  ? state.frozenElapsed
  : Math.max(0, (performance.now() - state.startAt) / 1000);
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------------- persistence (best score / stars per scene) ---------------- */
function bestFor(id) {
  try { return JSON.parse(localStorage.getItem(`double-take-best-${id}`)) || null; }
  catch { return null; }
}
function saveBest(id, score, stars) {
  try {
    const prev = bestFor(id);
    if (!prev || score > prev.score) {
      localStorage.setItem(`double-take-best-${id}`, JSON.stringify({ score, stars }));
    }
  } catch { /* private mode etc: play on without saving */ }
}

/* ---------------- HUD ---------------- */
function buildTabs() {
  const tabs = $('levelTabs');
  tabs.innerHTML = '';
  SCENES.forEach((sc, i) => {
    const b = document.createElement('button');
    const best = bestFor(sc.id);
    b.innerHTML = `${TAB_LABELS[i]}${best ? `<span class="stars">${'★'.repeat(best.stars)}</span>` : ''}`;
    b.className = i === state.level ? 'active' : '';
    b.title = `${sc.name} — ${sc.diffs.length} differences`;
    b.addEventListener('click', () => { sfx.clickSound(); startLevel(i); });
    tabs.appendChild(b);
  });
}

function updateHud() {
  $('remainVal').textContent = remaining();
  $('foundVal').textContent = `${state.found.size}/${scene().diffs.length}`;
  $('scoreVal').textContent = state.score;
  $('missVal').textContent = state.misses;
  $('timeVal').textContent = fmtTime(elapsed());
  const dots = $('remainDots');
  dots.innerHTML = '';
  scene().diffs.forEach((_, i) => {
    const d = document.createElement('i');
    if (state.found.has(i)) d.className = 'on';
    dots.appendChild(d);
  });
  const hintBtn = $('hintBtn');
  hintBtn.textContent = `✦ Hint ×${state.hintsLeft}`;
  hintBtn.disabled = state.hintsLeft === 0 || state.screen !== 'play' || remaining() === 0;
  $('capA').textContent = `${scene().name} — A`;
  $('capB').textContent = `${scene().name} — B`;
  buildTabs();
}

let toastTimer = null;
function toast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  $('status').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------------- game flow ---------------- */
function startLevel(index, opts = {}) {
  state.level = index;
  state.screen = 'play';
  state.found = new Set();
  state.foundAt = new Map();
  state.misses = 0;
  state.streak = 0;
  state.score = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.hint = null;
  state.wrong = null;
  state.popups = [];
  state.confetti = [];
  state.frozenElapsed = null;
  state.startAt = performance.now();
  state.cursor.active = false;
  overlay.hidden = true;
  updateHud();
  if (!opts.quiet) {
    toast(`${scene().name}: find ${scene().diffs.length} differences!`, 2600);
  }
}

function markFound(index, { silent = false } = {}) {
  const diff = scene().diffs[index];
  state.found.add(index);
  state.foundAt.set(index, performance.now());
  state.streak += 1;
  const gain = 100 + Math.min(state.streak - 1, 4) * 15;
  state.score += gain;
  state.popups.push({ x: diff.x, y: diff.y, text: `+${gain}`, at: performance.now() });
  if (!silent) {
    sfx.findSound(state.found.size);
    toast(remaining() === 0
      ? `Found ${diff.label} — that's all of them!`
      : `Found ${diff.label}! ${remaining()} still hiding.`);
  }
  updateHud();
  if (remaining() === 0 && state.screen === 'play') winLevel();
}

function markMiss(side, x, y) {
  state.misses += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.wrong = { side, x, y, at: performance.now() };
  panels[side].classList.remove('shake');
  void panels[side].offsetWidth; // restart the shake animation
  panels[side].classList.add('shake');
  sfx.missSound();
  toast('Not there — the pictures match at that spot. −25', 1700);
  updateHud();
}

function guess(side, x, y) {
  if (state.screen !== 'play') return;
  let best = -1;
  let bestDist = Infinity;
  scene().diffs.forEach((diff, i) => {
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d <= Math.max(diff.r, 30) && d < bestDist) { best = i; bestDist = d; }
  });
  if (best === -1) { markMiss(side, x, y); return; }
  if (state.found.has(best)) {
    toast(`Already found ${scene().diffs[best].label}.`, 1500);
    return;
  }
  if (state.hint && state.hint.index === best) state.hint = null;
  markFound(best);
}

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft === 0 || remaining() === 0) return;
  const unfound = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  const index = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { index, until: performance.now() + 2800 };
  sfx.hintSound();
  toast('Hint: something inside the dashed ring is different. −50', 2600);
  updateHud();
}

function starsFor() {
  let stars = 3;
  if (state.misses >= 3) stars -= 1;
  if (state.hintsUsed >= 2 || elapsed() > 300) stars -= 1;
  if (state.misses >= 6) stars -= 1;
  return Math.max(1, stars);
}

function winLevel() {
  state.screen = 'win';
  state.wonAt = performance.now();
  const timeBonus = Math.max(0, 300 - Math.floor(elapsed())) * 2;
  state.score += timeBonus;
  state.frozenElapsed = elapsed();
  const stars = starsFor();
  saveBest(scene().id, state.score, stars);
  sfx.winSound();
  burstConfetti();
  updateHud();
  setTimeout(() => { if (state.screen === 'win') showWin(stars, timeBonus); }, 1150);
}

function burstConfetti() {
  const colours = ['#ff6b5e', '#ffc94d', '#1fb6a6', '#9b5de5', '#f6a8c9', '#7fd8c9'];
  for (let i = 0; i < 130; i++) {
    state.confetti.push({
      x: Math.random() * W,
      y: -20 - Math.random() * 220,
      vx: (Math.random() - 0.5) * 46,
      vy: 62 + Math.random() * 95,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 7,
      colour: colours[i % colours.length],
    });
  }
}

/* ---------------- overlays ---------------- */
function showTitle() {
  state.screen = 'title';
  overlayCard.innerHTML = `
    <h2>Double <span class="accent">Take</span></h2>
    <p class="sub">Two near-identical pictures, a handful of sneaky changes.
      Click either picture where they differ — every find is ringed on both.
      Misses cost 25 points, hints are precious, and the clock is ticking.</p>
    <div class="howto">
      <span>◎ Click a difference</span><span>✦ 3 hints per scene</span>
      <span>◎ Magnifier with Z</span><span>←↑↓→ + Enter work too</span>
    </div>
    <div class="levelCards"></div>
    <div class="btnRow"><button class="primary" id="startBtn">▶ Start with ${SCENES[0].name}</button></div>`;
  const cards = overlayCard.querySelector('.levelCards');
  SCENES.forEach((sc, i) => {
    const best = bestFor(sc.id);
    const card = document.createElement('button');
    card.className = 'levelCard';
    card.innerHTML = `
      <div class="name">${i + 1}. ${sc.name}</div>
      <div class="meta">${sc.blurb} · ${sc.diffs.length} differences</div>
      <div class="best">${best ? `${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)} best ${best.score}` : ''}</div>`;
    const thumb = document.createElement('canvas');
    thumb.width = W; thumb.height = H;
    thumb.getContext('2d').drawImage(bases[i][0], 0, 0, W, H);
    card.prepend(thumb);
    card.addEventListener('click', () => { sfx.clickSound(); startLevel(i); });
    cards.appendChild(card);
  });
  overlayCard.querySelector('#startBtn').addEventListener('click', () => {
    sfx.clickSound(); startLevel(0);
  });
  overlay.hidden = false;
  updateHud();
}

function showWin(stars, timeBonus) {
  const isLast = state.level === SCENES.length - 1;
  const allDone = SCENES.every((sc) => bestFor(sc.id));
  overlayCard.innerHTML = `
    <h2>${scene().name} <span class="accent">solved!</span></h2>
    <div class="bigStars">${[1, 2, 3].map((i) =>
      `<span class="${i <= stars ? 'lit' : ''}">★</span>`).join('')}</div>
    <p class="sub">${stars === 3 ? 'Eagle eyes! A flawless piece of spotting.'
      : stars === 2 ? 'Sharp work — only a whisker from perfect.'
      : 'Every last difference found. The pictures surrender.'}
      ${isLast && allDone ? ' That completes all three scenes!' : ''}</p>
    <div class="winStats">
      <div class="ws"><div class="l">Score</div><div class="v">${state.score}</div></div>
      <div class="ws"><div class="l">Time</div><div class="v">${fmtTime(elapsed())}</div></div>
      <div class="ws"><div class="l">Time bonus</div><div class="v">+${timeBonus}</div></div>
      <div class="ws"><div class="l">Misses</div><div class="v">${state.misses}</div></div>
      <div class="ws"><div class="l">Hints used</div><div class="v">${state.hintsUsed}</div></div>
    </div>
    <div class="btnRow">
      ${isLast ? '' : `<button class="primary" id="nextBtn">Next: ${SCENES[state.level + 1].name} ▶</button>`}
      <button class="${isLast ? 'primary' : 'gold'}" id="againBtn">↺ Play again</button>
      <button id="menuBtn2">☰ Menu</button>
    </div>`;
  const next = overlayCard.querySelector('#nextBtn');
  if (next) next.addEventListener('click', () => { sfx.clickSound(); startLevel(state.level + 1); });
  overlayCard.querySelector('#againBtn').addEventListener('click', () => {
    sfx.clickSound(); startLevel(state.level);
  });
  overlayCard.querySelector('#menuBtn2').addEventListener('click', () => {
    sfx.clickSound(); showTitle();
  });
  overlay.hidden = false;
}

/* ---------------- rendering ---------------- */
function drawRing(ctx, x, y, r, now, foundAt) {
  // pop-in: overshoot then settle
  const t = Math.min(1, (now - foundAt) / 380);
  const ease = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const rr2 = r * (0.4 + 0.6 * Math.max(0, ease));
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.strokeStyle = '#12a594';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  // little tick badge at the top of the ring
  const bx = x + rr2 * 0.72, by = y - rr2 * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#12a594'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 4, by);
  ctx.lineTo(bx - 1.2, by + 3.2);
  ctx.lineTo(bx + 4.4, by - 3.4);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  // sparkles while the ring is fresh
  if (t < 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const d = rr2 + 6 + t * 16;
      const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5); ctx.lineTo(sx + 1.8, sy - 1.8); ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx + 1.8, sy + 1.8); ctx.lineTo(sx, sy + 5); ctx.lineTo(sx - 1.8, sy + 1.8);
      ctx.lineTo(sx - 5, sy); ctx.lineTo(sx - 1.8, sy - 1.8);
      ctx.closePath();
      ctx.fillStyle = `rgba(255,201,77,${(1 - t).toFixed(2)})`;
      ctx.fill();
    }
  }
}

function drawPanelContent(ctx, side, now) {
  ctx.drawImage(bases[state.level][side], 0, 0, W, H);

  // hint ring (dashed, pulsing, on both pictures)
  if (state.hint && now < state.hint.until) {
    const diff = scene().diffs[state.hint.index];
    const pulse = 48 + Math.sin(now / 160) * 6;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, pulse, 0, Math.PI * 2);
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -now / 40;
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (state.hint) {
    state.hint = null;
  }

  // found rings
  for (const i of state.found) {
    const diff = scene().diffs[i];
    drawRing(ctx, diff.x, diff.y, Math.min(diff.r, 40), now, state.foundAt.get(i) || 0);
  }

  // wrong-click X (only on the picture that was clicked)
  if (state.wrong && state.wrong.side === side) {
    const age = (now - state.wrong.at) / 750;
    if (age < 1) {
      const { x, y } = state.wrong;
      const s = 13;
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * s, y + dy * s); ctx.stroke();
      }
      ctx.strokeStyle = '#e04a3e';
      ctx.lineWidth = 4.6;
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * s, y + dy * s); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      state.wrong = null;
    }
  }

  // floating score popups
  state.popups = state.popups.filter((p) => now - p.at < 1100);
  for (const p of state.popups) {
    const t = (now - p.at) / 1100;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = '800 21px "Avenir Next", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(13,33,54,0.75)';
    const py = p.y - 34 - t * 30;
    ctx.strokeText(p.text, p.x, py);
    ctx.fillStyle = '#ffc94d';
    ctx.fillText(p.text, p.x, py);
    ctx.globalAlpha = 1;
  }

  // aiming ring: mouse hover or keyboard cursor, mirrored on both pictures
  if (state.screen === 'play') {
    let ax = null, ay = null;
    if (state.cursor.active) { ax = state.cursor.x; ay = state.cursor.y; }
    else if (state.mouse.inside) { ax = state.mouse.x; ay = state.mouse.y; }
    if (ax !== null) {
      ctx.beginPath();
      ctx.arc(ax, ay, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ax, ay, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(224,74,62,0.95)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(224,74,62,0.95)';
      ctx.beginPath(); ctx.arc(ax, ay, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  // confetti (mirrored on both pictures, purely celebratory)
  for (const c of state.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.colour;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
}

let lastFrame = performance.now();
let lastHudSecond = -1;
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  for (const c of state.confetti) {
    c.x += c.vx * dt + Math.sin(now / 300 + c.rot) * 22 * dt;
    c.y += c.vy * dt;
    c.rot += c.vr * dt;
    if (c.y > H + 30) { c.y = -24; c.x = Math.random() * W; }
  }
  canvases.forEach((canvas, side) => {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    drawPanelContent(ctx, side, now);
    // magnifier lens over the hovered picture
    if (state.zoom && state.mouse.inside && state.mouse.side === side && state.screen === 'play') {
      const { x, y } = state.mouse;
      const R = 82;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(x, y);
      ctx.scale(1.9, 1.9);
      ctx.translate(-x, -y);
      drawPanelContent(ctx, side, now);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#0d2136';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, R - 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + R * 0.72, y + R * 0.72);
      ctx.lineTo(x + R * 1.18, y + R * 1.18);
      ctx.strokeStyle = '#0d2136';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  });
  const sec = Math.floor(elapsed());
  if (sec !== lastHudSecond && state.screen === 'play') {
    lastHudSecond = sec;
    $('timeVal').textContent = fmtTime(elapsed());
  }
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvases.forEach((canvas, side) => {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    state.mouse = { side, x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('pointerleave', () => { state.mouse.inside = false; });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    state.cursor.active = false;
    guess(side, p.x, p.y);
  });
});

function toggleZoom() {
  state.zoom = !state.zoom;
  $('zoomBtn').setAttribute('aria-pressed', String(state.zoom));
  toast(state.zoom ? 'Magnifier on — hover a picture to inspect it.' : 'Magnifier off.', 1600);
}
function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  $('soundBtn').setAttribute('aria-pressed', String(!sfx.isMuted()));
  $('soundBtn').textContent = sfx.isMuted() ? '♪ Muted' : '♪ Sound';
}

$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => { sfx.clickSound(); startLevel(state.level); });
$('zoomBtn').addEventListener('click', toggleZoom);
$('soundBtn').addEventListener('click', toggleSound);
$('menuBtn').addEventListener('click', () => { sfx.clickSound(); showTitle(); });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  if (key.startsWith('arrow')) {
    if (state.screen !== 'play') return;
    state.cursor.active = true;
    const step = event.shiftKey ? 42 : 14;
    if (key === 'arrowleft') state.cursor.x = Math.max(8, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(W - 8, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(8, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(H - 8, state.cursor.y + step);
  } else if (key === 'enter' || key === ' ') {
    if (state.screen === 'title') startLevel(0);
    else if (state.screen === 'play' && state.cursor.active) {
      guess(0, state.cursor.x, state.cursor.y);
    }
  } else if (key === 'h') useHint();
  else if (key === 'r' && state.screen !== 'title') startLevel(state.level);
  else if (key === 'z') toggleZoom();
  else if (key === 'm') toggleSound();
  else if (key === 'escape') showTitle();
  else if (['1', '2', '3'].includes(key)) startLevel(Number(key) - 1);
});

/* ---------------- screenshot / test hooks ----------------
   ?shot=title            title menu over scene 1
   ?shot=play&level=1&found=4&time=83&misses=1
                          mid-game: some ringed, some still hiding
   ?shot=win&level=2      solved scene with its star card            */
function applyShotParams() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const level = Math.min(3, Math.max(1, Number(params.get('level')) || 1)) - 1;
  if (!shot) { startLevel(0, { quiet: true }); showTitle(); return; }
  if (shot === 'title') {
    startLevel(level, { quiet: true });
    showTitle();
    return;
  }
  startLevel(level, { quiet: true });
  const total = scene().diffs.length;
  const foundCount = shot === 'win'
    ? total
    : Math.min(total - 1, Math.max(0, Number(params.get('found')) || 4));
  for (let i = 0; i < foundCount; i++) {
    state.found.add(i);
    state.foundAt.set(i, performance.now() - 5000);
  }
  state.misses = params.has('misses') ? Number(params.get('misses')) : 1;
  state.hintsUsed = shot === 'win' ? 0 : 1;
  state.hintsLeft = 3 - state.hintsUsed;
  state.score = foundCount * 115 - state.misses * 25 - state.hintsUsed * 50;
  state.frozenElapsed = Number(params.get('time')) || (shot === 'win' ? 96 : 83);
  if (shot === 'win') {
    state.screen = 'win';
    state.score += Math.max(0, 300 - state.frozenElapsed) * 2;
    burstConfetti();
    for (const c of state.confetti) c.y = Math.random() * H;
    showWin(starsFor(), Math.max(0, 300 - state.frozenElapsed) * 2);
  }
  updateHud();
}

window.__doubleTake = {
  state,
  startLevel,
  guess,
  useHint,
  scenes: SCENES.map((sc) => ({ id: sc.id, name: sc.name, diffs: sc.diffs.length })),
};

applyShotParams();
requestAnimationFrame(frame);
