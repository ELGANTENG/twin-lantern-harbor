// Twin Lantern Harbor — level table, scoring rules and panel geometry.
// Twelve hand-tuned scenes: each later level hides more differences in a
// busier picture, with subtler mutations and a tighter clock.

export const PANEL_W = 580;
export const PANEL_H = 520;
export const CANVAS_W = 1200;
export const CANVAS_H = 540;
export const PANEL_X = [10, 610];
export const PANEL_Y = 10;

export const SCORE = {
  findBase: 100,        // points for one difference
  comboStep: 25,        // extra per consecutive find in a streak
  comboCap: 8,          // streak length that still raises the bonus
  wrongPenalty: 50,     // points lost on a wrong click
  wrongSeconds: 5,      // seconds lost on a wrong click (timed mode)
  hintPenalty: 75,      // points lost per hint
  hintsPerLevel: 3,
  secondBonus: 4,       // points per second left when a level is cleared
  flawlessBonus: 300,   // no wrong clicks, no hints
};

export const MODES = {
  timed:   { id: 'timed',   label: 'Timed',   blurb: 'Beat the clock. Wrong clicks cost 5 seconds.' },
  relaxed: { id: 'relaxed', label: 'Relaxed', blurb: 'No clock. Just you and the two pictures.' },
};

// sky: [top, bottom]; ground kinds: water | grass | snow | sand | street | planks
export const LEVELS = [
  { name: 'Dawn Harbor',      diffs: 5,  seconds: 150, clutter: 6,  ground: 'water',
    sky: ['#ffd9a0', '#fff3d6'], hill: '#7fb5a8', groundA: '#2e8fa3', groundB: '#1d6f83',
    roofs: ['#c8553d', '#588157', '#3d405b', '#e07a5f', '#bc6c25'],
    walls: ['#fdf0d5', '#ffe8d6', '#e9f5db', '#fde2e4', '#fff1e6'],
    accents: ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d'], night: false, motif: 'boats' },
  { name: 'Sunny Market',     diffs: 6,  seconds: 150, clutter: 8,  ground: 'street',
    sky: ['#8ecae6', '#e0fbfc'], hill: '#90be6d', groundA: '#d9c7a7', groundB: '#b8a888',
    roofs: ['#d00000', '#ff8500', '#ffb703', '#2a9d8f', '#9d4edd'],
    walls: ['#fff8e7', '#ffefd5', '#fefae0', '#faedcd', '#fff1e6'],
    accents: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff8500'], night: false, motif: 'stalls' },
  { name: 'Rainy Old Town',   diffs: 6,  seconds: 140, clutter: 9,  ground: 'street',
    sky: ['#5d6d7e', '#aebfd0'], hill: '#4a5d68', groundA: '#6b7a8d', groundB: '#4c5a6b',
    roofs: ['#37474f', '#546e7a', '#6d4c41', '#455a64', '#5d4037'],
    walls: ['#cfd8dc', '#b0bec5', '#d7ccc8', '#eceff1', '#c5cae9'],
    accents: ['#ffd54f', '#ef5350', '#4fc3f7', '#aed581', '#ff8a65'], night: false, motif: 'umbrellas', rain: true },
  { name: 'Cherry Garden',    diffs: 7,  seconds: 140, clutter: 10, ground: 'grass',
    sky: ['#a8dadc', '#fef9ef'], hill: '#95d5b2', groundA: '#74c69d', groundB: '#40916c',
    roofs: ['#b56576', '#6d597a', '#355070', '#e56b6f', '#84a59d'],
    walls: ['#fff1f2', '#ffe5ec', '#fefae0', '#e9f5db', '#fdf0d5'],
    accents: ['#ff8fab', '#fb6f92', '#ffd166', '#06d6a0', '#c77dff'], night: false, motif: 'garden', blossom: true },
  { name: 'Snowy Village',    diffs: 7,  seconds: 135, clutter: 10, ground: 'snow',
    sky: ['#4361ee', '#caf0f8'], hill: '#a9d6e5', groundA: '#f1faee', groundB: '#cfe8f3',
    roofs: ['#9d0208', '#370617', '#6a040f', '#1d3557', '#7f5539'],
    walls: ['#ffffff', '#f8edeb', '#fefae0', '#e0fbfc', '#fff1e6'],
    accents: ['#e63946', '#ffb703', '#2a9d8f', '#f4a261', '#7209b7'], night: false, motif: 'pines', snow: true },
  { name: 'Desert Oasis',     diffs: 8,  seconds: 135, clutter: 11, ground: 'sand',
    sky: ['#ff9e5e', '#ffe5b4'], hill: '#dd9b5f', groundA: '#f2cc8f', groundB: '#e0ac69',
    roofs: ['#9c6644', '#7f5539', '#b08968', '#606c38', '#283618'],
    walls: ['#fefae0', '#faedcd', '#fff3e2', '#fdebd3', '#fef9ef'],
    accents: ['#d00000', '#0081a7', '#00afb9', '#f07167', '#6a4c93'], night: false, motif: 'palms' },
  { name: 'Pine Forest Camp', diffs: 8,  seconds: 130, clutter: 12, ground: 'grass',
    sky: ['#2d6a4f', '#b7e4c7'], hill: '#1b4332', groundA: '#40916c', groundB: '#2d6a4f',
    roofs: ['#7f4f24', '#936639', '#582f0e', '#606c38', '#283618'],
    walls: ['#ede0d4', '#e6ccb2', '#ddb892', '#fefae0', '#faedcd'],
    accents: ['#ffb703', '#fb8500', '#e63946', '#8ecae6', '#ffd166'], night: false, motif: 'camp' },
  { name: 'Night Festival',   diffs: 9,  seconds: 130, clutter: 13, ground: 'street',
    sky: ['#10002b', '#3c096c'], hill: '#240046', groundA: '#3a2a5a', groundB: '#241740',
    roofs: ['#5a189a', '#7b2cbf', '#9d4edd', '#3c096c', '#c77dff'],
    walls: ['#e0aaff', '#f3e8ff', '#ffe5ec', '#caf0f8', '#fff1e6'],
    accents: ['#ffd60a', '#ff5d8f', '#4cc9f0', '#80ed99', '#ff8500'], night: true, motif: 'festival' },
  { name: 'Beach Boardwalk',  diffs: 10, seconds: 125, clutter: 14, ground: 'planks',
    sky: ['#48cae4', '#caf0f8'], hill: '#90e0ef', groundA: '#e9c46a', groundB: '#d9a441',
    roofs: ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#f4a261'],
    walls: ['#ffffff', '#fff8e7', '#e0fbfc', '#ffe5ec', '#fefae0'],
    accents: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff8500'], night: false, motif: 'beach' },
  { name: 'Autumn Farm',      diffs: 10, seconds: 120, clutter: 15, ground: 'grass',
    sky: ['#f4a261', '#ffe8d6'], hill: '#bc6c25', groundA: '#dda15e', groundB: '#bc6c25',
    roofs: ['#9d0208', '#6a040f', '#7f4f24', '#606c38', '#370617'],
    walls: ['#fefae0', '#faedcd', '#fff3e2', '#fdebd3', '#ede0d4'],
    accents: ['#e85d04', '#faa307', '#d00000', '#606c38', '#ffba08'], night: false, motif: 'farm' },
  { name: 'Neon City Dusk',   diffs: 11, seconds: 120, clutter: 16, ground: 'street',
    sky: ['#0f0c29', '#302b63'], hill: '#1a1a40', groundA: '#23234d', groundB: '#14142e',
    roofs: ['#7209b7', '#560bad', '#480ca8', '#3a0ca3', '#4361ee'],
    walls: ['#cdb4db', '#a2d2ff', '#ffc8dd', '#bde0fe', '#e0aaff'],
    accents: ['#00f5d4', '#f15bb5', '#fee440', '#00bbf9', '#9b5de5'], night: true, motif: 'city' },
  { name: 'Starlight Harbor', diffs: 12, seconds: 115, clutter: 18, ground: 'water',
    sky: ['#03045e', '#0077b6'], hill: '#023e8a', groundA: '#0096c7', groundB: '#023e8a',
    roofs: ['#6a040f', '#9d0208', '#370617', '#1d3557', '#7f5539'],
    walls: ['#fdf0d5', '#ffe8d6', '#e9f5db', '#fde2e4', '#caf0f8'],
    accents: ['#ffd60a', '#ff5d8f', '#4cc9f0', '#80ed99', '#ffb703'], night: true, motif: 'boats' },
];

export const MUTATION_KINDS = ['color', 'remove', 'add', 'move', 'resize', 'variant'];

// Later levels lean on subtler tricks; early levels mostly shout.
export function mutationWeights(levelIndex) {
  const t = levelIndex / (LEVELS.length - 1); // 0 .. 1
  return {
    color:   30 - 12 * t,
    remove:  24 - 10 * t,
    add:     14 + 2 * t,
    move:    8 + 16 * t,
    resize:  8 + 14 * t,
    variant: 16 + 10 * t,
  };
}
