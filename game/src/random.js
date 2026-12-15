// Deterministic seeded randomness: a level always builds the same scene
// for a given seed, so screenshots and replays are stable.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function randInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

export function shuffled(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function weightedPick(rng, weights) {
  let total = 0;
  for (const k in weights) total += weights[k];
  let roll = rng() * total;
  for (const k in weights) { roll -= weights[k]; if (roll <= 0) return k; }
  return Object.keys(weights)[0];
}

export function levelSeed(levelIndex, replay = 0) {
  return 100003 * (levelIndex + 1) + 7919 * replay + 4242;
}
