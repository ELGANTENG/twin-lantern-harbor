// Screenshot / demo states, reached with ?shot=play|festival|win|menu.
// They drive the real game into a rich mid-play moment (differences already
// marked, combo running, clock ticking) so a screenshot shows the game as
// it actually plays — nothing is composited or faked.

export function applyShotState(state, params, now) {
  const shot = params.get('shot');
  if (!shot) return false;
  const level = clampLevel(parseInt(params.get('level') || '0', 10));

  if (shot === 'menu') {
    state.previewScene(level);
    state.screen = 'menu';
    return true;
  }

  state.startLevel(level, 'timed', 0);
  const diffs = state.scene.differences;

  if (shot === 'win') {
    state.secondsLeft = Math.round(state.level.seconds * 0.42);
    state.elapsed = state.level.seconds - state.secondsLeft;
    state.mistakes = 1;
    state.bestCombo = 5;
    for (const d of diffs) { d.found = true; d.foundAt = now - 900; }
    state.levelScore = diffs.length * 125;
    state.score = 2450 + state.levelScore;
    state.winLevel();
    return true;
  }

  // play / festival: mark a spread of differences, leave several hiding.
  const want = parseInt(params.get('found') || '3', 10);
  const spread = diffs.filter((_, i) => i % 2 === 0).concat(diffs.filter((_, i) => i % 2 === 1));
  spread.slice(0, want).forEach((d, i) => { d.found = true; d.foundAt = now - 700 - i * 60; });
  state.combo = Math.min(want, 4);
  state.bestCombo = state.combo;
  state.levelScore = want * 150;
  state.score = 1800 + state.levelScore;
  state.secondsLeft = Math.round(state.level.seconds * 0.58);
  state.elapsed = state.level.seconds - state.secondsLeft;
  state.hintsLeft = 2;
  state.hintsUsed = 1;
  return true;
}

function clampLevel(n) {
  return Number.isFinite(n) ? Math.max(0, Math.min(11, n)) : 0;
}
