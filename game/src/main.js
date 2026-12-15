// Twin Lantern Harbor — boot, render loop, HUD wiring and screen flow.
// The two pictures are painted by render.js; rules live in state.js.

import { LEVELS, MODES, PANEL_X, PANEL_Y, SCORE } from './config.js';
import { GameState } from './state.js';
import { InputController } from './input.js';
import { drawPanel, drawFoundMarker, drawHintPulse, drawWrongMark,
         drawReticle, drawParticles, drawFloatingTexts } from './render.js';
import * as sfx from './audio.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const state = new GameState();
let selectedLevel = 0;
let shakeUntil = 0;
let lastWholeSecond = -1;
let toastTimer = 0;

const $ = (id) => document.getElementById(id);
const els = {
  levelName: $('level-name'), levelSub: $('level-sub'),
  remaining: $('hud-remaining'), score: $('hud-score'), combo: $('hud-combo'),
  timer: $('hud-timer'), timerStat: $('stat-timer'), timerFill: $('timer-fill'),
  hintBtn: $('btn-hint'), pauseBtn: $('btn-pause'), soundBtn: $('btn-sound'),
  chips: $('found-chips'), toast: $('toast'),
  menu: $('menu-overlay'), pause: $('pause-overlay'),
  won: $('won-overlay'), lost: $('lost-overlay'),
  levelGrid: $('level-grid'), playBtn: $('btn-play'), modeBlurb: $('mode-blurb'),
  wonStars: $('won-stars'), wonTitle: $('won-title'), resultLines: $('result-lines'),
  nextBtn: $('btn-next'), lostText: $('lost-text'),
};

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2400);
}

function burst(side, x, y, now) {
  const colors = ['#06d6a0', '#ffd166', '#ff8fab', '#4cc9f0', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    state.particles.push({
      x: PANEL_X[side] + x, y: PANEL_Y + y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      r: 2.5 + Math.random() * 3.5, color: colors[i % colors.length],
      at: now, life: 750 + Math.random() * 350,
    });
  }
}

function onMark(side, x, y) {
  const now = performance.now();
  const outcome = state.markAt(x, y, now);
  if (outcome === 'ignored' || outcome === 'already') return;
  if (outcome.result === 'found') {
    sfx.playFind(state.combo);
    burst(side, outcome.diff.x, outcome.diff.y, now);
    burst(1 - side, outcome.diff.x, outcome.diff.y, now);
    state.floaters.push({ x: PANEL_X[side] + outcome.diff.x, y: PANEL_Y + outcome.diff.y - 44,
                          text: `+${outcome.gained}`, color: '#7dffd4', at: now, size: 28 });
    if (state.combo >= 3)
      state.floaters.push({ x: 600, y: 64, text: `🔥 COMBO ×${state.combo}`, color: '#ffb3c6', at: now, size: 30 });
    toast(`✓ ${outcome.diff.label} — ${state.remaining} to go`);
    if (state.screen === 'won') { sfx.playWin(); showWon(); }
  } else {
    sfx.playWrong();
    shakeUntil = now + 320;
    state.wrongMarks.push({ side, x, y, at: now });
    state.floaters.push({ x: PANEL_X[side] + x, y: PANEL_Y + y - 34,
                          text: state.mode === 'timed' ? `−${SCORE.wrongPenalty} · −${SCORE.wrongSeconds}s` : `−${SCORE.wrongPenalty}`,
                          color: '#ff8fa3', at: now, size: 23 });
    toast('✗ Nothing different there — combo lost');
  }
  syncHud();
}

function onKey(key) {
  const k = key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || key === 'Escape') togglePause();
  else if (k === 'r' && state.screen !== 'menu') restart();
  else if (k === 'n' && state.screen === 'won') nextLevel();
  else if (k === 'm') toggleSound();
}

const input = new InputController(canvas, { onMark, onKey });

function useHint() {
  const diff = state.useHint(performance.now());
  if (diff) { sfx.playHint(); toast('💡 A golden pulse marks one hiding spot'); }
  else if (state.screen === 'playing') toast('No hints left this level');
  syncHud();
}

function togglePause() {
  if (state.screen !== 'playing' && state.screen !== 'paused') return;
  state.togglePause();
  sfx.playClick();
  syncOverlays(); syncHud();
}

function restart() {
  state.startLevel(state.levelIndex, state.mode, state.replay + 1);
  sfx.playClick();
  syncOverlays(); syncHud();
  toast(`↻ ${state.level.name} — ${state.totalDiffs} differences to find`);
}

function startSelected() {
  state.score = 0;
  state.startLevel(selectedLevel, state.mode, 0);
  sfx.playClick();
  syncOverlays(); syncHud();
  toast(`🔍 Find ${state.totalDiffs} differences in ${state.level.name}`);
}

function nextLevel() {
  if (state.isLastLevel) { selectedLevel = 0; showMenu(); return; }
  state.startLevel(state.levelIndex + 1, state.mode, 0);
  sfx.playClick();
  syncOverlays(); syncHud();
  toast(`🔍 Level ${state.levelIndex + 1}: ${state.level.name} — ${state.totalDiffs} differences`);
}

function showMenu() {
  selectedLevel = state.levelIndex;
  state.previewScene(selectedLevel);
  state.screen = 'menu';
  buildLevelGrid();
  syncOverlays(); syncHud();
}

function showWon() {
  const r = state.lastResult;
  els.wonStars.innerHTML = '★'.repeat(r.stars) + '<span class="dim">' + '★'.repeat(3 - r.stars) + '</span>';
  els.wonTitle.textContent = state.isLastLevel ? 'Whole Harbor Cleared! 🏆' : `${state.level.name} Cleared!`;
  els.resultLines.innerHTML =
    `All <b>${state.totalDiffs} differences</b> found · best combo <b>×${state.bestCombo}</b><br>` +
    (r.timeBonus ? `Time bonus <b>+${r.timeBonus}</b> (${r.secondsLeft}s to spare) · ` : '') +
    (r.flawlessBonus ? `Flawless bonus <b>+${r.flawlessBonus}</b> · ` : '') +
    `Level score <b>${state.levelScore}</b> · Total <b>${state.score}</b>`;
  els.nextBtn.textContent = state.isLastLevel ? '☰ Back to Levels' : `Next: ${LEVELS[state.levelIndex + 1].name} ▶`;
  syncOverlays();
}

function showLost() {
  sfx.playLose();
  els.lostText.textContent =
    `You found ${state.foundCount} of ${state.totalDiffs}. The ${state.remaining} still hiding ` +
    `are circled in gold — study them, then dive back in.`;
  syncOverlays();
}

function syncOverlays() {
  els.menu.hidden = state.screen !== 'menu';
  els.pause.hidden = state.screen !== 'paused';
  els.won.hidden = state.screen !== 'won';
  els.lost.hidden = state.screen !== 'lost';
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  const level = state.level;
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${level.name}`;
  els.levelSub.textContent = state.screen === 'menu'
    ? 'Pick a place, then hunt the twin picture'
    : `${state.foundCount} of ${state.totalDiffs} differences found`;
  els.remaining.textContent = state.remaining;
  els.score.textContent = state.score;
  els.combo.textContent = state.combo >= 2 ? `🔥 ×${state.combo}` : '—';
  els.timer.textContent = state.mode === 'timed' ? formatTime(state.secondsLeft) : '☕ ∞';
  const frac = state.mode === 'timed' ? state.secondsLeft / level.seconds : 1;
  els.timerFill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  els.timerFill.classList.toggle('low', frac < 0.22);
  els.timerStat.classList.toggle('danger', state.mode === 'timed' && state.secondsLeft <= 15 && state.screen === 'playing');
  els.hintBtn.textContent = `💡 Hint ×${state.hintsLeft}`;
  els.hintBtn.disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
  els.pauseBtn.textContent = state.screen === 'paused' ? '▶ Resume' : '⏸ Pause';

  const found = state.scene.differences.filter((d) => d.found);
  els.chips.innerHTML =
    found.map((d) => `<span class="chip">✓ ${d.label}</span>`).join('') +
    Array.from({ length: state.remaining }, () => '<span class="chip pending">? still hiding</span>').join('');
}

// Cheap per-frame refresh: only the clock text and bar, and only on change.
let lastTimerText = '';
function syncTimerHud() {
  const text = state.mode === 'timed' ? formatTime(state.secondsLeft) : '☕ ∞';
  if (text !== lastTimerText) { lastTimerText = text; els.timer.textContent = text; }
  const frac = state.mode === 'timed' ? state.secondsLeft / state.level.seconds : 1;
  els.timerFill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  els.timerFill.classList.toggle('low', frac < 0.22);
  els.timerStat.classList.toggle('danger', state.mode === 'timed' && state.secondsLeft <= 15);
}

function buildLevelGrid() {
  const unlocked = state.unlockedUpTo();
  els.levelGrid.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const btn = document.createElement('button');
    const stars = state.progress.stars[i] || 0;
    const locked = i > unlocked;
    btn.className = 'level-btn' + (i === selectedLevel ? ' selected' : '') + (locked ? ' locked' : '');
    btn.innerHTML = `<span class="num">${locked ? '🔒' : i + 1}</span>${level.name}` +
      `<br><span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span> · ${level.diffs} diffs`;
    btn.disabled = locked;
    btn.addEventListener('click', () => {
      selectedLevel = i;
      state.previewScene(i);
      sfx.playClick();
      buildLevelGrid(); syncHud();
    });
    els.levelGrid.appendChild(btn);
  });
  els.playBtn.textContent = `▶ Play Level ${selectedLevel + 1} · ${LEVELS[selectedLevel].name}`;
}

function setMode(mode) {
  state.mode = mode;
  $('mode-timed').classList.toggle('active', mode === 'timed');
  $('mode-relaxed').classList.toggle('active', mode === 'relaxed');
  els.modeBlurb.textContent = MODES[mode].blurb;
  sfx.playClick();
  syncHud();
}

function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  els.soundBtn.textContent = sfx.isMuted() ? '🔇' : '🔊';
}

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => { if (state.screen !== 'menu') restart(); });
$('btn-menu').addEventListener('click', showMenu);
$('btn-sound').addEventListener('click', toggleSound);
$('btn-play').addEventListener('click', startSelected);
$('mode-timed').addEventListener('click', () => setMode('timed'));
$('mode-relaxed').addEventListener('click', () => setMode('relaxed'));
$('btn-resume').addEventListener('click', togglePause);
$('btn-pause-restart').addEventListener('click', restart);
$('btn-pause-menu').addEventListener('click', showMenu);
$('btn-next').addEventListener('click', nextLevel);
$('btn-won-replay').addEventListener('click', restart);
$('btn-won-menu').addEventListener('click', showMenu);
$('btn-retry').addEventListener('click', restart);
$('btn-lost-menu').addEventListener('click', showMenu);

function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#1b2442'); bg.addColorStop(1, '#101830');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  if (now < shakeUntil) {
    const m = (shakeUntil - now) / 320 * 7;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  for (let side = 0; side < 2; side++) {
    ctx.save();
    ctx.translate(PANEL_X[side], PANEL_Y);
    drawPanel(ctx, state.scene, side, now);
    ctx.restore();
  }

  const revealed = state.screen === 'lost';
  for (const diff of state.scene.differences) {
    if (diff.found || revealed)
      for (let side = 0; side < 2; side++)
        drawFoundMarker(ctx, diff, PANEL_X[side], PANEL_Y, now, revealed && !diff.found);
  }
  if (state.hintDiff && now < state.hintUntil && state.screen === 'playing')
    for (let side = 0; side < 2; side++)
      drawHintPulse(ctx, state.hintDiff, PANEL_X[side], PANEL_Y, now);
  for (const mark of state.wrongMarks)
    drawWrongMark(ctx, mark, PANEL_X[mark.side], PANEL_Y, now);
  if (input.reticle.visible && state.screen === 'playing')
    drawReticle(ctx, PANEL_X[input.reticle.side] + input.reticle.x, PANEL_Y + input.reticle.y, now);

  if (state.screen === 'paused') { // cover the pictures: no free peeking
    ctx.fillStyle = 'rgba(10,14,32,0.82)';
    for (let side = 0; side < 2; side++) {
      ctx.beginPath(); ctx.roundRect(PANEL_X[side], PANEL_Y, 580, 520, 18); ctx.fill();
    }
  }
  drawParticles(ctx, state.particles, now);
  drawFloatingTexts(ctx, state.floaters, now);
  ctx.restore();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.tick(dt)) showLost();
  if (state.screen === 'playing' && state.mode === 'timed' && state.secondsLeft <= 10.5) {
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== lastWholeSecond) { lastWholeSecond = whole; sfx.playTick(); }
  }
  state.particles = state.particles.filter((p) => now - p.at < p.life);
  state.floaters = state.floaters.filter((f) => now - f.at < 1200);
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 700);
  draw(now);
  if (state.screen === 'playing') syncTimerHud();
  requestAnimationFrame(frame);
}

// Boot: honour ?shot=… demo states, otherwise open on the level menu.
const params = new URLSearchParams(location.search);
const shotApplied = applyShotState(state, params, performance.now());
if (shotApplied) {
  selectedLevel = state.levelIndex;
  if (state.screen === 'won') showWon();
  if (state.screen === 'playing') {
    const lastFound = state.scene.differences.filter((d) => d.found).pop();
    if (lastFound) toast(`✓ ${lastFound.label} — ${state.remaining} to go`);
  }
}
buildLevelGrid();
syncOverlays();
syncHud();
window.__twinHarbor = { state, LEVELS };
requestAnimationFrame(frame);
