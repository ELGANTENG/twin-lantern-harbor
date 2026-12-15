// Procedural scene builder: every level is a small illustrated place made of
// named elements. The right-hand picture is the same element list with a
// handful of mutations applied — a recolour, a removal, an extra prop, a
// shift, a resize, or a variant flip (lit windows, a striped sail...).

import { LEVELS, PANEL_W, PANEL_H, mutationWeights } from './config.js';
import { makeRng, randRange, randInt, pick, shuffled, weightedPick } from './random.js';

export const KIND_NOUN = {
  sun: 'sun', moon: 'moon', cloud: 'cloud', bird: 'bird', balloon: 'balloon',
  kite: 'kite', building: 'house', tower: 'tower', tree: 'tree', pine: 'pine',
  palm: 'palm', lamp: 'street lamp', boat: 'boat', stall: 'market stall',
  crate: 'crate', barrel: 'barrel', cat: 'cat', umbrella: 'umbrella',
  signpost: 'signpost', flowers: 'flower bed', lanterns: 'lantern string',
  ferris: 'ferris wheel', haystack: 'haystack', buoy: 'buoy', bench: 'bench',
};

const KIND_RADIUS = {
  sun: 40, moon: 36, cloud: 42, bird: 26, balloon: 34, kite: 32,
  building: 52, tower: 44, tree: 42, pine: 40, palm: 42, lamp: 34,
  boat: 50, stall: 50, crate: 30, barrel: 28, cat: 28, umbrella: 40,
  signpost: 32, flowers: 36, lanterns: 44, ferris: 58, haystack: 38,
  buoy: 28, bench: 36,
};

let nextId = 1;
function el(kind, x, y, s, color, color2, extra = {}) {
  return { id: nextId++, kind, x, y, s, color, color2, variant: 0,
           r: (KIND_RADIUS[kind] || 34) * Math.min(1.25, Math.max(0.8, s)),
           label: KIND_NOUN[kind] || kind, hidden: false, ...extra };
}

const MOTIF_PROPS = {
  boats:     ['boat', 'boat', 'crate', 'barrel', 'buoy', 'buoy', 'crate'],
  stalls:    ['stall', 'stall', 'crate', 'barrel', 'cat', 'flowers', 'bench'],
  umbrellas: ['umbrella', 'umbrella', 'bench', 'cat', 'crate', 'flowers', 'lamp'],
  garden:    ['flowers', 'flowers', 'bench', 'cat', 'tree', 'umbrella', 'signpost'],
  pines:     ['pine', 'pine', 'crate', 'cat', 'bench', 'lamp', 'signpost'],
  palms:     ['palm', 'palm', 'crate', 'barrel', 'cat', 'signpost', 'flowers'],
  camp:      ['pine', 'crate', 'barrel', 'cat', 'signpost', 'flowers', 'bench'],
  festival:  ['stall', 'lanterns', 'crate', 'cat', 'flowers', 'bench', 'barrel'],
  beach:     ['umbrella', 'umbrella', 'boat', 'crate', 'cat', 'flowers', 'bench'],
  farm:      ['haystack', 'haystack', 'crate', 'barrel', 'cat', 'flowers', 'signpost'],
  city:      ['lamp', 'bench', 'cat', 'crate', 'signpost', 'flowers', 'barrel'],
};

export function buildScene(levelIndex, seed) {
  const level = LEVELS[levelIndex];
  const rng = makeRng(seed);
  nextId = 1;
  const els = [];
  const A = () => pick(rng, level.accents);

  // --- sky ---
  els.push(el(level.night ? 'moon' : 'sun', randRange(rng, 70, 130), randRange(rng, 62, 88),
              randRange(rng, 0.9, 1.15), level.night ? '#f8f3d4' : '#ffd60a', '#ffb703'));
  for (let i = 0; i < 4; i++)
    els.push(el('cloud', randRange(rng, 165, PANEL_W - 60), randRange(rng, 42, 140),
                randRange(rng, 0.7, 1.2), level.night ? '#3a3a6e' : '#ffffff', '#dfe9f5'));
  for (let i = 0; i < 3; i++)
    els.push(el('bird', randRange(rng, 90, PANEL_W - 90), randRange(rng, 60, 170),
                randRange(rng, 0.7, 1.1), level.night ? '#cdb4db' : '#33546d', A()));
  if (level.motif === 'festival' || level.night)
    els.push(el('lanterns', PANEL_W / 2, 118, 1, A(), A()));
  if (rng() < 0.75)
    els.push(el(pick(rng, ['balloon', 'kite']), randRange(rng, 380, 510), randRange(rng, 80, 150),
                randRange(rng, 0.85, 1.1), A(), A()));
  if (level.motif === 'festival')
    els.push(el('ferris', 492, 238, 1, '#ffd60a', '#ff5d8f'));

  // --- skyline of houses ---
  const slots = [72, 178, 288, 398, 502];
  const towerSlot = randInt(rng, 0, 4);
  slots.forEach((x, i) => {
    if (level.motif === 'festival' && i === 4) return; // ferris wheel lives here
    if (i === towerSlot && (level.ground === 'water' || level.motif === 'city' || rng() < 0.5)) {
      els.push(el('tower', x, 368, randRange(rng, 0.95, 1.1), pick(rng, level.walls), A(),
                  { variant: randInt(rng, 0, 1) }));
    } else {
      els.push(el('building', x + randRange(rng, -6, 6), 368, randRange(rng, 0.9, 1.12),
                  pick(rng, level.walls), pick(rng, level.roofs),
                  { h: randRange(rng, 108, 168), w: randRange(rng, 86, 104),
                    variant: randInt(rng, 0, 1), seed: randInt(rng, 1, 99999) }));
    }
  });

  // --- trees & lamps between the houses ---
  const treeKind = level.motif === 'pines' || level.motif === 'camp' ? 'pine'
                 : level.motif === 'palms' ? 'palm' : 'tree';
  [128, 238, 348, 452].forEach((x) => {
    if (rng() < 0.82)
      els.push(el(treeKind, x + randRange(rng, -8, 8), 376, randRange(rng, 0.85, 1.15),
                  level.blossom ? '#ffb7c5' : pick(rng, ['#2d6a4f', '#40916c', '#588157', '#74c69d']),
                  A()));
  });
  [52, 290, 528].forEach((x) =>
    els.push(el('lamp', x, 392, 1, '#334155', level.night ? '#ffd60a' : '#ffe8a3')));

  // --- foreground props (the busy part grows with the level) ---
  const pool = MOTIF_PROPS[level.motif] || MOTIF_PROPS.stalls;
  const propXs = shuffled(rng, [70, 150, 232, 318, 402, 486]);
  const propCount = Math.min(propXs.length, 4 + Math.floor(level.clutter / 5));
  for (let i = 0; i < propCount; i++) {
    const kind = pool[i % pool.length];
    const y = kind === 'boat' ? randRange(rng, 428, 458) : randRange(rng, 438, 464);
    els.push(el(kind, propXs[i] + randRange(rng, -12, 12), y, randRange(rng, 0.9, 1.15), A(), A()));
  }
  // small clutter: extra crates, flowers, cats tucked into corners
  const clutterKinds = level.ground === 'water'
    ? ['crate', 'barrel', 'buoy', 'buoy', 'crate']
    : ['crate', 'barrel', 'flowers', 'cat', 'bench', 'flowers'];
  for (let i = 0; i < level.clutter - 4; i++) {
    const kind = pick(rng, clutterKinds);
    els.push(el(kind, randRange(rng, 40, PANEL_W - 40), randRange(rng, 460, 492),
                randRange(rng, 0.55, 0.8), A(), A()));
  }

  const decor = {
    stars: Array.from({ length: 70 }, () => ({ x: rng() * PANEL_W, y: rng() * 260, s: randRange(rng, 0.8, 2.2) })),
    ripples: Array.from({ length: 26 }, () => ({ x: rng() * PANEL_W, y: randRange(rng, 392, 508), w: randRange(rng, 18, 54) })),
    drops: Array.from({ length: 90 }, () => ({ x: rng() * PANEL_W, y: rng() * PANEL_H })),
  };

  const { right, differences } = makeDifferences(level, levelIndex, els, rng);
  return { level, levelIndex, elements: els, rightElements: right, differences, decor };
}

function cloneElements(els) { return els.map((e) => ({ ...e })); }

function makeDifferences(level, levelIndex, els, rng) {
  const right = cloneElements(els);
  const weights = mutationWeights(levelIndex);
  const candidates = shuffled(rng, els.filter((e) => e.kind !== 'ferris' && e.kind !== 'lanterns'));
  const chosen = [];
  for (const cand of candidates) {
    if (chosen.length >= level.diffs) break;
    if (chosen.some((c) => Math.hypot(c.x - cand.x, c.y - cand.y) < 92)) continue;
    chosen.push(cand);
  }
  // If spacing starved us (busy late levels), relax and top up.
  for (const cand of candidates) {
    if (chosen.length >= level.diffs) break;
    if (!chosen.includes(cand)) chosen.push(cand);
  }

  const differences = chosen.map((target, i) => {
    let kind = weightedPick(rng, weights);
    if (target.kind === 'sun' || target.kind === 'moon') kind = 'variant';
    if (target.kind === 'building' || target.kind === 'tower')
      kind = rng() < 0.5 ? 'color' : 'variant';
    if (kind === 'resize' && target.kind === 'stall') kind = 'variant';
    const twin = right.find((e) => e.id === target.id);
    const centreY = target.kind === 'building' ? target.y - (target.h * target.s) * 0.7
                  : target.kind === 'tower' ? target.y - 122 : target.y;
    const diff = { id: i, kind, x: target.x, y: centreY,
                   r: target.r, found: false, label: '' };
    applyMutation(level, rng, target, twin, right, kind, diff);
    return diff;
  });
  return { right, differences };
}

function cap(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

function otherColor(rng, level, current) {
  const pool = [...level.accents, ...level.roofs].filter((c) => c !== current);
  return pick(rng, pool);
}

function applyMutation(level, rng, target, twin, right, kind, diff) {
  const noun = target.label;
  if (kind === 'color') {
    if (target.kind === 'building' || target.kind === 'tower') {
      twin.color2 = otherColor(rng, level, target.color2);
      diff.label = `${cap(noun)} roof changed colour`;
    } else if (target.kind === 'cloud') {
      twin.color = level.night ? '#6a5acd' : '#ffd6e0';
      diff.label = 'Cloud turned pink';
    } else {
      twin.color = otherColor(rng, level, target.color);
      diff.label = `${cap(noun)} changed colour`;
    }
  } else if (kind === 'remove') {
    twin.hidden = true;
    diff.label = `${cap(noun)} vanished`;
  } else if (kind === 'add') {
    const extraKind = pick(rng, level.ground === 'water'
      ? ['cat', 'crate', 'barrel', 'buoy', 'bird']
      : ['cat', 'crate', 'barrel', 'flowers', 'bird']);
    const x = Math.min(PANEL_W - 46, Math.max(46, target.x + (rng() < 0.5 ? -64 : 64)));
    const y = extraKind === 'bird' ? Math.max(52, target.y - 60) : Math.min(492, Math.max(430, target.y + 34));
    const extra = el(extraKind, x, y, 0.9, pick(rng, level.accents), pick(rng, level.accents));
    right.push(extra);
    diff.x = x; diff.y = y; diff.r = extra.r;
    diff.label = `Extra ${extra.label} appeared`;
  } else if (kind === 'move') {
    const dx = (rng() < 0.5 ? -1 : 1) * randRange(rng, 30, 44);
    twin.x += dx;
    diff.x = (target.x + twin.x) / 2; diff.r = target.r + Math.abs(dx) / 2;
    diff.label = `${cap(noun)} shuffled sideways`;
  } else if (kind === 'resize') {
    twin.s = target.s * (rng() < 0.5 ? 1.5 : 0.6);
    diff.r = target.r * 1.25;
    diff.label = `${cap(noun)} changed size`;
  } else { // variant
    twin.variant = target.variant ? 0 : 1;
    diff.label = variantLabel(target);
  }
}

function variantLabel(target) {
  switch (target.kind) {
    case 'building': return 'House windows lit differently';
    case 'tower': return 'Tower light switched';
    case 'boat': return 'Sail gained a stripe';
    case 'tree': case 'pine': case 'palm': return 'Fruit appeared in tree';
    case 'lamp': return 'Street lamp switched';
    case 'sun': case 'moon': return 'Sky light changed its face';
    case 'cloud': return 'Cloud started raining';
    case 'cat': return "Cat's tail flipped";
    case 'stall': return 'Stall awning stripes flipped';
    case 'umbrella': return 'Umbrella panels flipped';
    case 'signpost': return 'Signpost turned around';
    case 'lanterns': return 'Lanterns changed pattern';
    case 'bird': return 'Bird picked up a berry';
    case 'flowers': return 'Flower colours rotated';
    case 'crate': return 'Crate gained a painted dot';
    case 'barrel': return 'Barrel gained a white band';
    case 'bench': return 'Ball appeared on the bench';
    case 'balloon': return 'Balloon gained a stripe';
    case 'kite': return 'Kite panels swapped';
    default: return `${cap(target.label)} looks different`;
  }
}
