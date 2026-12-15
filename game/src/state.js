// Game state machine: menu -> playing <-> paused -> won / lost.
// Owns score, combo streak, the clock, hints and saved progress; the
// renderer and HUD only read from here.

import { LEVELS, SCORE } from './config.js';
import { buildScene } from './scenes.js';
import { levelSeed } from './random.js';

const SAVE_KEY = 'twin-lantern-harbor-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { stars: {}, best: 0, ...JSON.parse(raw) };
  } catch { /* private mode etc. — progress just won't persist */ }
  return { stars: {}, best: 0 };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export class GameState {
  constructor() {
    this.screen = 'menu';       // menu | playing | paused | won | lost
    this.mode = 'timed';        // timed | relaxed
    this.levelIndex = 0;
    this.replay = 0;
    this.scene = null;
    this.score = 0;
    this.levelScore = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsLeft = SCORE.hintsPerLevel;
    this.hintsUsed = 0;
    this.secondsLeft = 0;
    this.elapsed = 0;
    this.hintDiff = null;
    this.hintUntil = 0;
    this.wrongMarks = [];       // {side, x, y, at}
    this.particles = [];
    this.floaters = [];
    this.progress = loadProgress();
    this.lastResult = null;
    this.previewScene(0);
  }

  previewScene(levelIndex) {
    this.levelIndex = levelIndex;
    this.scene = buildScene(levelIndex, levelSeed(levelIndex, 0));
    this.secondsLeft = LEVELS[levelIndex].seconds;
  }

  startLevel(levelIndex, mode = this.mode, replay = 0) {
    this.mode = mode;
    this.levelIndex = levelIndex;
    this.replay = replay;
    this.scene = buildScene(levelIndex, levelSeed(levelIndex, replay));
    this.levelScore = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsLeft = SCORE.hintsPerLevel;
    this.hintsUsed = 0;
    this.secondsLeft = LEVELS[levelIndex].seconds;
    this.elapsed = 0;
    this.hintDiff = null;
    this.wrongMarks = [];
    this.particles = [];
    this.floaters = [];
    this.lastResult = null;
    this.screen = 'playing';
  }

  get level() { return LEVELS[this.levelIndex]; }
  get totalDiffs() { return this.scene.differences.length; }
  get foundCount() { return this.scene.differences.filter((d) => d.found).length; }
  get remaining() { return this.totalDiffs - this.foundCount; }
  get isLastLevel() { return this.levelIndex >= LEVELS.length - 1; }

  /** Try to mark a point (panel coordinates). Returns 'found'|'wrong'|'already'|'ignored'. */
  markAt(x, y, now) {
    if (this.screen !== 'playing') return 'ignored';
    let nearest = null, nearestDist = Infinity;
    for (const d of this.scene.differences) {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist < nearestDist) { nearest = d; nearestDist = dist; }
    }
    const reach = Math.max(34, nearest.r + 10);
    if (nearestDist <= reach) {
      if (nearest.found) return 'already';
      nearest.found = true;
      nearest.foundAt = now;
      if (this.hintDiff === nearest) this.hintDiff = null;
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const gained = SCORE.findBase + SCORE.comboStep * Math.min(this.combo - 1, SCORE.comboCap);
      this.levelScore += gained;
      this.score += gained;
      if (this.remaining === 0) this.winLevel();
      return { result: 'found', diff: nearest, gained };
    }
    this.combo = 0;
    this.mistakes += 1;
    this.levelScore = Math.max(0, this.levelScore - SCORE.wrongPenalty);
    this.score = Math.max(0, this.score - SCORE.wrongPenalty);
    if (this.mode === 'timed') this.secondsLeft = Math.max(0, this.secondsLeft - SCORE.wrongSeconds);
    return { result: 'wrong' };
  }

  useHint(now) {
    if (this.screen !== 'playing' || this.hintsLeft <= 0) return null;
    const unfound = this.scene.differences.filter((d) => !d.found);
    if (!unfound.length) return null;
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.combo = 0;
    this.levelScore = Math.max(0, this.levelScore - SCORE.hintPenalty);
    this.score = Math.max(0, this.score - SCORE.hintPenalty);
    this.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintUntil = now + 2400;
    return this.hintDiff;
  }

  /** Advance the clock; returns true on the frame time runs out. */
  tick(dtSeconds) {
    if (this.screen !== 'playing') return false;
    this.elapsed += dtSeconds;
    if (this.mode !== 'timed') return false;
    this.secondsLeft -= dtSeconds;
    if (this.secondsLeft <= 0) {
      this.secondsLeft = 0;
      this.screen = 'lost';
      return true;
    }
    return false;
  }

  winLevel() {
    const timeBonus = this.mode === 'timed' ? Math.round(this.secondsLeft) * SCORE.secondBonus : 0;
    const flawless = this.mistakes === 0 && this.hintsUsed === 0;
    const flawlessBonus = flawless ? SCORE.flawlessBonus : 0;
    this.levelScore += timeBonus + flawlessBonus;
    this.score += timeBonus + flawlessBonus;
    const stars = flawless && (this.mode === 'relaxed' || this.secondsLeft > this.level.seconds * 0.25) ? 3
                : this.mistakes + this.hintsUsed <= 2 ? 2 : 1;
    this.lastResult = { stars, timeBonus, flawlessBonus, flawless,
                        secondsLeft: Math.ceil(this.secondsLeft), elapsed: Math.round(this.elapsed) };
    const prev = this.progress.stars[this.levelIndex] || 0;
    this.progress.stars[this.levelIndex] = Math.max(prev, stars);
    this.progress.best = Math.max(this.progress.best, this.score);
    saveProgress(this.progress);
    this.screen = 'won';
  }

  togglePause() {
    if (this.screen === 'playing') this.screen = 'paused';
    else if (this.screen === 'paused') this.screen = 'playing';
    return this.screen;
  }

  unlockedUpTo() {
    let upTo = 0;
    for (let i = 0; i < LEVELS.length; i++) {
      if (this.progress.stars[i]) upTo = Math.min(LEVELS.length - 1, i + 1);
      else break;
    }
    return upTo;
  }
}
