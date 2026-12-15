// Spot the Difference — Ember Edition. Two near-identical vector pictures, seven
// differences per scene, three scenes. Click either picture to mark a difference.
// ?shot=harbor|kitchen|garden stages a mid-game frame (3 found, 4 remaining) for screenshots.
import { SCENES, PW, PH } from './scenes.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const PANEL_Y = 150, LEFT_X = 40, RIGHT_X = 680, RADIUS = 42;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  scene: 0, found: new Set(), score: 0, mistakes: 0, hints: 0,
  startedAt: performance.now(), elapsed: 0, frozen: false,
  hintUntil: 0, hintIndex: -1, hintReadyAt: 0,
  flash: null, message: 'Find the 7 differences. Click either picture!',
  won: false, totalScore: 0, completed: new Set(), screen: 'play',
};

function scene() { return SCENES[state.scene]; }
function remaining() { return scene().diffs.length - state.found.size; }
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }

function resetScene(i, keepScore = true) {
  state.scene = i; state.found = new Set(); state.won = false;
  state.hintIndex = -1; state.hintUntil = 0; state.flash = null;
  if (!keepScore) { state.score = 0; state.mistakes = 0; state.hints = 0; state.completed = new Set(); }
  state.startedAt = performance.now() - state.elapsed * 1000;
  state.message = `${scene().name} — find the 7 differences!`;
  announce();
}
function announce() {
  status.textContent = `${scene().name}. ${state.found.size} of 7 found, ${remaining()} remaining. Score ${state.score}. ${state.message}`;
}

function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
  try {
    state.audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = state.audio.currentTime, o = state.audio.createOscillator(), g = state.audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(state.audio.destination); o.start(t); o.stop(t + dur);
  } catch { /* sound is optional */ }
}

function pick(px, py) {
  for (const ox of [LEFT_X, RIGHT_X]) {
    const x = px - ox, y = py - PANEL_Y;
    if (x >= 0 && x < PW && y >= 0 && y < PH) return { x, y };
  }
  return null;
}

function onClick(px, py) {
  if (state.screen === 'start') {
    for (let i = 0; i < 3; i++) {
      const x = 70 + i * 400;
      if (px > x && px < x + 370 && py > 300 && py < 640) { state.screen = 'play'; resetScene(i, false); }
    }
    return;
  }
  if (state.won) { // win overlay buttons
    if (py > 470 && py < 526) {
      if (px > 430 && px < 620) resetScene((state.scene + 1) % SCENES.length);
      else if (px > 660 && px < 850) resetScene(state.scene);
    }
    return;
  }
  // footer buttons
  if (py > 668 && py < 716) {
    if (px > 40 && px < 220) return useHint();
    if (px > 240 && px < 420) return resetScene(state.scene);
    for (let i = 0; i < 3; i++) if (px > 700 + i * 170 && px < 700 + i * 170 + 150) return resetScene(i);
    return;
  }
  const p = pick(px, py);
  if (!p) return;
  let best = -1, bestD = RADIUS;
  scene().diffs.forEach(([x, y], i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = i; }
  });
  if (best >= 0) {
    state.found.add(best);
    const gained = Math.max(40, 120 - Math.floor(bestD));
    state.score += gained;
    state.flash = { x: p.x, y: p.y, ok: true, until: performance.now() + 650 };
    state.message = `Found: ${scene().diffs[best][2]} (+${gained})`;
    beep(880); setTimeout(() => beep(1318), 90);
    if (remaining() === 0) {
      state.won = true; state.completed.add(state.scene);
      const bonus = Math.max(0, 600 - Math.floor(state.elapsed) * 2);
      state.score += bonus;
      state.message = `Scene complete! Time bonus +${bonus}.`;
      [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.18), i * 120));
    }
  } else {
    state.mistakes += 1; state.score = Math.max(0, state.score - 50);
    state.flash = { x: p.x, y: p.y, ok: false, until: performance.now() + 650 };
    state.message = 'Not a difference — minus 50 points.';
    beep(180, 0.16, 'square', 0.04);
  }
  announce();
}

function useHint() {
  const now = performance.now();
  if (state.won || remaining() === 0) return;
  if (now < state.hintReadyAt) {
    state.message = `Hint recharging… ${Math.ceil((state.hintReadyAt - now) / 1000)}s`;
    announce(); return;
  }
  const left = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  state.hintIndex = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = now + 2200;
  state.hintReadyAt = now + 20000; // 20-second cooldown
  state.hints += 1; state.score = Math.max(0, state.score - 75);
  state.message = 'Hint ring shown (−75). Next hint in 20s.';
  beep(520); announce();
}

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(s, x, y, size, col, align = 'center', weight = 800) {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function button(x, y, w, label, active = false, disabled = false) {
  rr(x, y, w, 48, 14);
  ctx.fillStyle = disabled ? '#3a4356' : active ? '#f4a261' : '#274156'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + 25, 19, disabled ? '#8b95a7' : active ? '#3b2412' : '#ffffff');
}

function drawPanel(ox, alt, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(ox, PANEL_Y, PW, PH, 18); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  ctx.save(); rr(ox, PANEL_Y, PW, PH, 18); ctx.clip();
  ctx.translate(ox, PANEL_Y);
  scene().draw(ctx, alt);
  const vg = ctx.createRadialGradient(PW/2, PH/2, PH*0.42, PW/2, PH/2, PH*0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,35,.20)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, PW, PH);
  // found markers on BOTH panels
  for (const i of state.found) {
    const [x, y] = scene().diffs[i];
    ctx.save(); ctx.shadowColor = 'rgba(230,57,70,.85)'; ctx.shadowBlur = 14;
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 32, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 37, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(x + 26, y - 26, 13, 0, Math.PI * 2); ctx.fill();
    text('✓', x + 26, y - 25, 16, '#fff');
  }
  // hint ring (pulsing)
  const now = performance.now();
  if (state.hintIndex >= 0 && now < state.hintUntil && !state.found.has(state.hintIndex)) {
    const [x, y] = scene().diffs[state.hintIndex];
    const r = 46 + Math.sin(now / 130) * 8;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  // click flash
  if (state.flash && now < state.flash.until) {
    const { x, y, ok } = state.flash;
    ctx.strokeStyle = ok ? '#2a9d8f' : '#e63946'; ctx.lineWidth = 5;
    if (ok) { ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke(); }
    else {
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14); ctx.stroke();
    }
  }
  ctx.restore();
  rr(ox + 14, PANEL_Y + 12, 118, 34, 17); ctx.fillStyle = 'rgba(20,32,44,.78)'; ctx.fill();
  text(label, ox + 73, PANEL_Y + 30, 17, '#fff');
}

function drawStart() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17293c'); g.addColorStop(1, '#0e1a28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(244,162,97,${0.10 + (i % 5) * 0.05})`;
    ctx.beginPath(); ctx.arc((i * 173) % W, (i * 97) % H, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  text('SPOT THE DIFFERENCE', 640, 110, 56, '#ffffff', 'center', 900);
  text('Ember Edition', 640, 162, 30, '#f4a261', 'center', 800);
  text('Two near-identical pictures. Seven differences hiding in each scene.', 640, 214, 22, '#a8c3d9', 'center', 600);
  text('Click either picture to mark one · wrong clicks −50 · hint −75 (20s cooldown)', 640, 250, 19, '#7e97ad', 'center', 600);
  SCENES.forEach((sc, i) => {
    const x = 70 + i * 400, y = 300;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rr(x, y, 370, 340, 22); ctx.fillStyle = '#fff8ec'; ctx.fill(); ctx.restore();
    ctx.save(); rr(x + 15, y + 15, 340, 340 * PH / PW, 14); ctx.clip();
    ctx.translate(x + 15, y + 15); ctx.scale(340 / PW, 340 / PW);
    sc.draw(ctx, false); ctx.restore();
    text(`${i + 1}. ${sc.name}`, x + 185, y + 340 * PH / PW + 48, 24, '#274156', 'center', 900);
    text('7 differences · click to play', x + 185, y + 340 * PH / PW + 80, 17, '#5b6b7c', 'center', 700);
  });
  text('Keys 1–3 pick a scene · H hint · R restart', 640, 716, 18, '#7e97ad', 'center', 600);
}

function draw() {
  if (state.screen === 'start') return drawStart();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17293c'); g.addColorStop(1, '#0e1a28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // decorative ember dots
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(244,162,97,${0.10 + (i % 5) * 0.05})`;
    ctx.beginPath(); ctx.arc((i * 173) % W, (i * 97) % H, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  text('SPOT THE DIFFERENCE', 40, 46, 38, '#ffffff', 'left', 900);
  text('Ember Edition · 3 scenes · 7 differences each', 42, 84, 19, '#a8c3d9', 'left', 600);
  // HUD pills
  const pills = [
    [`${scene().name}`, '#f4a261'], [`Found ${state.found.size} / 7`, '#2a9d8f'],
    [`${remaining()} remaining`, '#e63946'], [`Score ${state.score}`, '#ffd23f'],
    [`⏱ ${fmtTime(state.elapsed)}`, '#a8dadc'],
  ];
  let x = 1240;
  for (const [label, col] of [...pills].reverse()) {
    ctx.font = '800 19px system-ui,sans-serif';
    const w = ctx.measureText(label).width + 34; x -= w;
    rr(x, 24, w, 44, 22); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    text(label, x + w / 2, 47, 19, '#ffffff');
    x -= 12;
  }
  // progress dots
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(560 + i * 27, 108, 10, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#2a9d8f' : 'rgba(255,255,255,.22)'; ctx.fill();
    if (state.found.has(i)) text('✓', 560 + i * 27, 109, 12, '#fff');
  }
  drawPanel(LEFT_X, false, 'ORIGINAL');
  drawPanel(RIGHT_X, true, 'CHANGED');
  text(state.message, 640, 640, 22, '#fdeecb', 'center', 700);
  const now = performance.now();
  const cd = Math.max(0, Math.ceil((state.hintReadyAt - now) / 1000));
  button(40, 668, 180, cd > 0 ? `Hint (${cd}s)` : 'Hint  [H]', false, cd > 0);
  button(240, 668, 180, 'Restart  [R]');
  text('Scene:', 660, 692, 19, '#a8c3d9', 'right', 700);
  SCENES.forEach((s, i) => button(700 + i * 170, 668, 150,
    `${i + 1} ${s.name.split(' ')[1]}${state.completed.has(i) ? ' ✓' : ''}`, i === state.scene));
  text('Click either picture to mark a difference · wrong clicks −50 · hint −75 (20s cooldown) · keys 1–3 scenes, H hint, R restart',
    640, 752, 16, '#7e97ad', 'center', 600);
  if (state.won) drawWin();
}

function drawWin() {
  ctx.fillStyle = 'rgba(10,18,28,.72)'; ctx.fillRect(0, 0, W, H);
  rr(340, 210, 600, 340, 26); ctx.fillStyle = '#fff8ec'; ctx.fill();
  ctx.strokeStyle = '#f4a261'; ctx.lineWidth = 5; ctx.stroke();
  text('🎉', 640, 272, 54, '#000');
  text('All 7 differences found!', 640, 330, 36, '#274156', 'center', 900);
  text(`${scene().name} · time ${fmtTime(state.elapsed)} · mistakes ${state.mistakes} · hints ${state.hints}`,
    640, 376, 20, '#5b6b7c', 'center', 700);
  text(`Score ${state.score}`, 640, 420, 34, '#c75146', 'center', 900);
  button(430, 470, 190, 'Next scene ▶', true);
  button(660, 470, 190, 'Play again');
}

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
}
addEventListener('resize', fit); fit();

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  onClick((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
});
addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '3') { state.screen = 'play'; resetScene(Number(e.key) - 1, state.screen !== 'start'); }
  else if (e.key.toLowerCase() === 'h') useHint();
  else if (e.key.toLowerCase() === 'r') resetScene(state.scene);
  else if (e.key === 'Enter' && state.won) resetScene((state.scene + 1) % SCENES.length);
});

if (shot === 'start') {
  state.screen = 'start'; state.frozen = true;
  let painted = 0;
  const paint = () => { draw(); if (++painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; };
  requestAnimationFrame(paint);
} else if (shot) {
  // Stage a genuine mid-game frame through the game's own state + renderer.
  const idx = Math.max(0, SCENES.findIndex((s) => s.id === shot));
  state.scene = idx; state.frozen = true;
  state.found = new Set([0, 3, 5]); // 3 markers shown, 4 still unfound
  state.score = 340; state.elapsed = 45;
  state.hintIndex = 1; state.hintUntil = performance.now() + 60000;
  state.message = `Found: ${scene().diffs[5][2]} (+112) — 4 remaining!`;
  announce();
  let painted = 0;
  const paint = () => { draw(); if (++painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; };
  requestAnimationFrame(paint);
} else {
  state.screen = 'start';
  resetScene(0, false); state.screen = 'start';
  const loop = () => {
    if (!state.won) state.elapsed = (performance.now() - state.startedAt) / 1000;
    draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
