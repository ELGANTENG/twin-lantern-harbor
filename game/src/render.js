// Canvas painter for the twin pictures: gradients, hills, a skyline of
// houses and dozens of little props, all drawn from code. Both panels use
// the same painter and the same clock, so the only differences on screen
// are the planted ones.

import { PANEL_W, PANEL_H } from './config.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

export function drawPanel(ctx, scene, side, t) {
  const { level, decor } = scene;
  const els = side === 0 ? scene.elements : scene.rightElements;
  ctx.save();
  rr(ctx, 0, 0, PANEL_W, PANEL_H, 18); ctx.clip();

  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(1, level.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (level.night) {
    for (const s of decor.stars) {
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.001 + s.x));
      circle(ctx, s.x, s.y, s.s, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  drawHills(ctx, level);
  drawSkyline(ctx, level);
  drawGround(ctx, level, decor, t);
  for (const e of els) if (!e.hidden) drawElement(ctx, e, level, t);
  if (level.rain) drawRain(ctx, decor, t);
  if (level.snow) drawSnow(ctx, decor, t);

  const vg = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.45, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,10,40,0.16)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();

  rr(ctx, 1.5, 1.5, PANEL_W - 3, PANEL_H - 3, 18);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();

  // corner tag: ORIGINAL / TWIN
  const tag = side === 0 ? 'ORIGINAL' : 'TWIN';
  ctx.font = '700 13px system-ui, sans-serif';
  const w = ctx.measureText(tag).width + 22;
  rr(ctx, 12, 12, w, 26, 13); ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tag, 12 + w / 2, 26);
}

function drawHills(ctx, level) {
  for (const [base, amp, col, phase] of [[330, 42, shade(level.hill, 1.25), 0.4], [362, 30, level.hill, 2.1]]) {
    ctx.beginPath(); ctx.moveTo(0, 400);
    for (let x = 0; x <= PANEL_W; x += 10)
      ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.008 + phase)) * amp - Math.sin(x * 0.02 + phase) * 8);
    ctx.lineTo(PANEL_W, 400); ctx.closePath();
    ctx.fillStyle = col; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
  }
}

function drawSkyline(ctx, level) {
  ctx.fillStyle = shade(level.hill, 0.92);
  ctx.globalAlpha = 0.55;
  const blocks = [[6, 74, 52], [58, 104, 44], [128, 66, 58], [196, 118, 40], [252, 80, 54],
                  [318, 100, 46], [380, 70, 56], [448, 112, 42], [504, 78, 60]];
  for (const [x, h, w] of blocks) {
    ctx.fillRect(x, 368 - h, w, h);
    tri(ctx, x - 3, 368 - h, x + w + 3, 368 - h, x + w / 2, 368 - h - 20, shade(level.hill, 0.92));
  }
  ctx.globalAlpha = 1;
}

function drawGround(ctx, level, decor, t) {
  const g = ctx.createLinearGradient(0, 368, 0, PANEL_H);
  g.addColorStop(0, level.groundA); g.addColorStop(1, level.groundB);
  ctx.fillStyle = g; ctx.fillRect(0, 368, PANEL_W, PANEL_H - 368);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 368, PANEL_W, 3);

  if (level.ground === 'water') {
    ctx.fillStyle = 'rgba(90,60,35,0.85)'; ctx.fillRect(0, 368, PANEL_W, 13);
    ctx.fillStyle = 'rgba(255,230,180,0.5)'; ctx.fillRect(0, 368, PANEL_W, 3);
    ctx.strokeStyle = 'rgba(50,32,16,0.6)'; ctx.lineWidth = 2;
    for (let x = 14; x < PANEL_W; x += 34) { ctx.beginPath(); ctx.moveTo(x, 368); ctx.lineTo(x, 381); ctx.stroke(); }
    for (const r of decor.ripples.slice(0, 12)) {
      ctx.fillStyle = 'rgba(255,214,120,0.20)';
      ctx.fillRect(r.x, 384, 7, 46 + (r.w % 30));
    }
    ctx.lineCap = 'round';
    for (const r of decor.ripples) {
      const off = Math.sin(t * 0.0012 + r.y) * 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(r.x + off, r.y); ctx.lineTo(r.x + off + r.w, r.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.moveTo(r.x - off, r.y + 7); ctx.lineTo(r.x - off + r.w * 0.6, r.y + 7); ctx.stroke();
    }
  } else if (level.ground === 'grass' || level.ground === 'sand' || level.ground === 'snow') {
    for (const r of decor.ripples) {
      ctx.fillStyle = level.ground === 'grass' ? 'rgba(20,80,40,0.35)' : 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.w * 0.4, 4, 0, 0, TAU); ctx.fill();
    }
  } else { // street / planks
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let y = 392; y < PANEL_H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
    for (let x = 20; x < PANEL_W; x += 58) { ctx.beginPath(); ctx.moveTo(x, 368); ctx.lineTo(x - 14, PANEL_H); ctx.stroke(); }
  }
}

function drawRain(ctx, decor, t) {
  ctx.strokeStyle = 'rgba(220,235,255,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const d of decor.drops) {
    const y = (d.y + t * 0.55) % PANEL_H;
    ctx.moveTo(d.x, y); ctx.lineTo(d.x - 4, y + 13);
  }
  ctx.stroke();
}
function drawSnow(ctx, decor, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const d of decor.drops) {
    const y = (d.y + t * 0.05) % PANEL_H;
    circle(ctx, d.x + Math.sin(t * 0.001 + d.y) * 8, y, 2.2, 'rgba(255,255,255,0.9)');
  }
}

// ---------------------------------------------------------------- elements
export function drawElement(ctx, e, level, t) {
  const fn = DRAW[e.kind];
  if (fn) fn(ctx, e, level, t);
}

const DRAW = {
  sun(ctx, e) {
    const glow = ctx.createRadialGradient(e.x, e.y, 6, e.x, e.y, 74 * e.s);
    glow.addColorStop(0, 'rgba(255,214,10,0.55)'); glow.addColorStop(1, 'rgba(255,214,10,0)');
    ctx.fillStyle = glow; ctx.fillRect(e.x - 80, e.y - 80, 160, 160);
    ctx.strokeStyle = e.color2; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + (e.variant ? 0.39 : 0);
      ctx.beginPath();
      ctx.moveTo(e.x + Math.cos(a) * 34 * e.s, e.y + Math.sin(a) * 34 * e.s);
      ctx.lineTo(e.x + Math.cos(a) * 47 * e.s, e.y + Math.sin(a) * 47 * e.s);
      ctx.stroke();
    }
    circle(ctx, e.x, e.y, 30 * e.s, e.color);
    circle(ctx, e.x - 10 * e.s, e.y - 4 * e.s, 3.4, '#7c4a03');
    circle(ctx, e.x + 10 * e.s, e.y - 4 * e.s, 3.4, '#7c4a03');
    ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y + 3 * e.s, 13 * e.s, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, e) {
    const glow = ctx.createRadialGradient(e.x, e.y, 6, e.x, e.y, 70 * e.s);
    glow.addColorStop(0, 'rgba(248,243,212,0.4)'); glow.addColorStop(1, 'rgba(248,243,212,0)');
    ctx.fillStyle = glow; ctx.fillRect(e.x - 76, e.y - 76, 152, 152);
    circle(ctx, e.x, e.y, 28 * e.s, e.color);
    circle(ctx, e.x - 9 * e.s, e.y - 6 * e.s, 6 * e.s, '#e3dcb8');
    circle(ctx, e.x + 8 * e.s, e.y + 10 * e.s, 4.5 * e.s, '#e3dcb8');
    if (e.variant) { // sleepy closed eye + star cap
      ctx.strokeStyle = '#8a7d4a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(e.x + 6 * e.s, e.y - 4 * e.s, 6 * e.s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      tri(ctx, e.x - 4, e.y - 24 * e.s, e.x + 26 * e.s, e.y - 38 * e.s, e.x + 14 * e.s, e.y - 12 * e.s, '#4361ee');
      circle(ctx, e.x + 27 * e.s, e.y - 38 * e.s, 5, '#ffd60a');
    } else {
      circle(ctx, e.x + 7 * e.s, e.y - 5 * e.s, 3.2, '#8a7d4a');
      ctx.strokeStyle = '#8a7d4a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x + 4 * e.s, e.y + 4 * e.s, 9 * e.s, 0.3, Math.PI - 0.6); ctx.stroke();
    }
  },
  cloud(ctx, e, level, t) {
    const drift = Math.sin(t * 0.0002 + e.id) * 5;
    ctx.fillStyle = e.color;
    for (const [dx, dy, r] of [[-30, 6, 20], [0, -8, 27], [30, 6, 21], [0, 10, 24]])
      circle(ctx, e.x + drift + dx * e.s, e.y + dy * e.s, r * e.s, e.color);
    ctx.fillStyle = e.color2; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.ellipse(e.x + drift, e.y + 16 * e.s, 40 * e.s, 10 * e.s, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (e.variant) {
      ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(e.x + drift + i * 16 * e.s, e.y + 26 * e.s);
        ctx.lineTo(e.x + drift + i * 16 * e.s - 5, e.y + 42 * e.s);
        ctx.stroke();
      }
    }
  },
  bird(ctx, e, level, t) {
    const flap = Math.sin(t * 0.012 + e.id * 2) * 6 * e.s;
    ctx.strokeStyle = e.color; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.x - 18 * e.s, e.y - flap);
    ctx.quadraticCurveTo(e.x - 6 * e.s, e.y + 6 * e.s, e.x, e.y);
    ctx.quadraticCurveTo(e.x + 6 * e.s, e.y + 6 * e.s, e.x + 18 * e.s, e.y - flap);
    ctx.stroke();
    if (e.variant) circle(ctx, e.x, e.y + 8 * e.s, 4.5 * e.s, e.color2);
  },
  balloon(ctx, e, level, t) {
    const bob = Math.sin(t * 0.0016 + e.id) * 5;
    const y = e.y + bob;
    ctx.strokeStyle = 'rgba(30,30,60,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(e.x, y + 30 * e.s);
    ctx.quadraticCurveTo(e.x + 8, y + 52 * e.s, e.x - 3, y + 72 * e.s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(e.x, y, 25 * e.s, 31 * e.s, 0, 0, TAU);
    ctx.fillStyle = e.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x, y, 11 * e.s, 31 * e.s, 0, 0, TAU);
    ctx.fillStyle = e.variant ? e.color2 : 'rgba(255,255,255,0.35)'; ctx.fill();
    tri(ctx, e.x - 5, y + 30 * e.s, e.x + 5, y + 30 * e.s, e.x, y + 38 * e.s, shade(e.color, 0.75));
    circle(ctx, e.x - 9 * e.s, y - 13 * e.s, 5 * e.s, 'rgba(255,255,255,0.65)');
  },
  kite(ctx, e, level, t) {
    const sway = Math.sin(t * 0.002 + e.id) * 7;
    const x = e.x + sway, y = e.y;
    tri(ctx, x, y - 34 * e.s, x + 24 * e.s, y, x, y + 40 * e.s, e.color);
    tri(ctx, x, y - 34 * e.s, x - 24 * e.s, y, x, y + 40 * e.s, e.variant ? e.color2 : shade(e.color, 0.72));
    ctx.strokeStyle = 'rgba(30,30,60,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y + 40 * e.s);
    ctx.quadraticCurveTo(x - 16, y + 70 * e.s, x + 4, y + 96 * e.s); ctx.stroke();
    for (let i = 1; i <= 3; i++)
      circle(ctx, x - 8 + i * 5, y + (44 + i * 15) * e.s, 4, i % 2 ? e.color2 : e.color);
  },
  lanterns(ctx, e, level, t) {
    for (const [y0, sag] of [[58, 46], [96, 38]]) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W, y0); ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9;
        const x = u * PANEL_W;
        const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * y0;
        const col = (i + (e.variant ? 1 : 0)) % 2 ? e.color : e.color2;
        const glow = ctx.createRadialGradient(x, y + 12, 2, x, y + 12, 22);
        glow.addColorStop(0, col); glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.5; ctx.fillStyle = glow;
        ctx.fillRect(x - 22, y - 10, 44, 44); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.ellipse(x, y + 12, 9, 12, 0, 0, TAU);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - 4, y - 2, 8, 4);
      }
    }
  },
  ferris(ctx, e, level, t) {
    const cy = e.y - 66, R = 78;
    ctx.strokeStyle = '#e0aaff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(e.x - 42, e.y + 60); ctx.lineTo(e.x, cy);
    ctx.lineTo(e.x + 42, e.y + 60); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = e.color;
    ctx.beginPath(); ctx.arc(e.x, cy, R, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(e.x, cy, R * 0.62, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + t * 0.00012;
      const gx = e.x + Math.cos(a) * R, gy = cy + Math.sin(a) * R;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(e.x, cy); ctx.lineTo(gx, gy); ctx.stroke();
      rr(ctx, gx - 11, gy - 2, 22, 17, 5);
      ctx.fillStyle = i % 2 ? e.color2 : '#4cc9f0'; ctx.fill();
      circle(ctx, gx, gy + 5, 3, '#fff3b0');
    }
    circle(ctx, e.x, cy, 10, e.color2);
    circle(ctx, e.x, cy, 4.5, '#ffffff');
  },
  building(ctx, e, level) {
    const w = e.w * e.s, h = e.h * e.s, x = e.x - w / 2, top = e.y - h;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 5, w * 0.58, 8, 0, 0, TAU); ctx.fill();
    rr(ctx, x, top, w, h, 4); ctx.fillStyle = e.color; ctx.fill();
    ctx.fillStyle = shade(e.color, 0.88); ctx.fillRect(x + w - 12, top, 12, h);
    // roof
    tri(ctx, x - 8, top + 4, x + w + 8, top + 4, e.x, top - 34 * e.s, e.color2);
    ctx.fillStyle = shade(e.color2, 0.8);
    ctx.fillRect(e.x + w * 0.24, top - 30 * e.s, 11, 22 * e.s); // chimney
    circle(ctx, e.x, top - 12 * e.s, 8 * e.s, '#fff8e7');
    circle(ctx, e.x, top - 12 * e.s, 4.5 * e.s, e.color2);
    // windows: lit pattern flips with variant
    let seed = e.seed || 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const cols = 3, rows = Math.max(2, Math.floor(h / 42));
    for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++) {
      const wx = x + 12 + cI * ((w - 24) / (cols - 1)) - 8;
      const wy = top + 16 + rI * 40;
      if (wy > e.y - 52) continue;
      const lit = (rnd() < 0.55) !== (e.variant === 1);
      rr(ctx, wx, wy, 16, 21, 3);
      ctx.fillStyle = lit ? '#ffd60a' : (level.night ? '#2b2d5c' : '#a8dadc'); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + 8, wy); ctx.lineTo(wx + 8, wy + 21); ctx.stroke();
    }
    // door + awning
    rr(ctx, e.x - 13, e.y - 40, 26, 40, 9); ctx.fillStyle = shade(e.color2, 0.85); ctx.fill();
    circle(ctx, e.x + 7, e.y - 20, 2.6, '#ffd60a');
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : e.color2;
      ctx.fillRect(e.x - 24 + i * 9.6, e.y - 50, 9.6, 9);
    }
  },
  tower(ctx, e, level, t) {
    const w = 54 * e.s, h = 196 * e.s, x = e.x - w / 2, top = e.y - h;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 5, w * 0.7, 8, 0, 0, TAU); ctx.fill();
    // striped lighthouse shaft, tapering towards the lamp room
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 7, top + 34); ctx.lineTo(x + w - 7, top + 34);
    ctx.lineTo(x + w + 3, e.y); ctx.lineTo(x - 3, e.y); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? e.color2 : '#fff8e7';
      ctx.fillRect(x - 4, top + 34 + i * ((h - 34) / 5), w + 8, (h - 34) / 5 + 1);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(x + w - 13, top + 34, 16, h);
    ctx.restore();
    rr(ctx, x - 6, top + 22, w + 12, 14, 4); ctx.fillStyle = '#334155'; ctx.fill();
    const lit = e.variant === 1 || level.night;
    if (lit) {
      const beam = ctx.createRadialGradient(e.x, top + 10, 4, e.x, top + 10, 66);
      beam.addColorStop(0, 'rgba(255,214,10,0.75)'); beam.addColorStop(1, 'rgba(255,214,10,0)');
      ctx.fillStyle = beam; ctx.fillRect(e.x - 70, top - 58, 140, 140);
    }
    rr(ctx, e.x - 15, top - 4, 30, 28, 5);
    ctx.fillStyle = lit ? '#ffd60a' : '#94a3b8'; ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.stroke();
    tri(ctx, e.x - 21, top - 3, e.x + 21, top - 3, e.x, top - 30 * e.s, e.color2);
    rr(ctx, e.x - 10, e.y - 34, 20, 34, 8); ctx.fillStyle = '#334155'; ctx.fill();
    void t;
  },
  tree(ctx, e) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 4, 34 * e.s, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7f4f24';
    ctx.beginPath();
    ctx.moveTo(e.x - 6 * e.s, e.y); ctx.lineTo(e.x - 3 * e.s, e.y - 46 * e.s);
    ctx.lineTo(e.x + 3 * e.s, e.y - 46 * e.s); ctx.lineTo(e.x + 6 * e.s, e.y);
    ctx.closePath(); ctx.fill();
    for (const [dx, dy, r] of [[-23, -54, 23], [23, -54, 23], [0, -82, 30], [-12, -70, 24], [14, -68, 22]])
      circle(ctx, e.x + dx * e.s, e.y + dy * e.s, r * e.s, e.color);
    circle(ctx, e.x - 11 * e.s, e.y - 90 * e.s, 12 * e.s, shade(e.color, 1.22));
    if (e.variant)
      for (const [dx, dy] of [[-24, -66], [8, -98], [26, -54], [-4, -72], [18, -84]])
        circle(ctx, e.x + dx * e.s, e.y + dy * e.s, 5.2 * e.s, e.color2);
  },
  pine(ctx, e) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 4, 30 * e.s, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.fillRect(e.x - 5 * e.s, e.y - 26 * e.s, 10 * e.s, 26 * e.s);
    for (let i = 0; i < 3; i++) {
      const w = (66 - i * 15) * e.s, yB = e.y - 18 * e.s - i * 34 * e.s;
      tri(ctx, e.x - w / 2, yB, e.x + w / 2, yB, e.x, yB - 52 * e.s, shade(e.color, 0.85 + i * 0.14));
    }
    if (e.variant)
      for (const [dx, dy] of [[-16, -52], [12, -78], [-6, -104], [18, -40]])
        circle(ctx, e.x + dx * e.s, e.y + dy * e.s, 4.6 * e.s, e.color2);
    circle(ctx, e.x, e.y - 138 * e.s, 5 * e.s, '#ffd60a');
  },
  palm(ctx, e) {
    ctx.strokeStyle = '#9c6644'; ctx.lineWidth = 9 * e.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(e.x, e.y);
    ctx.quadraticCurveTo(e.x + 8 * e.s, e.y - 60 * e.s, e.x + 22 * e.s, e.y - 104 * e.s); ctx.stroke();
    const tx = e.x + 22 * e.s, ty = e.y - 104 * e.s;
    ctx.strokeStyle = e.color === '#ffb7c5' ? '#40916c' : e.color; ctx.lineWidth = 6 * e.s;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 34 * e.s, ty - Math.sin(a) * 30 * e.s - 8,
                           tx + Math.cos(a) * 52 * e.s, ty - Math.sin(a) * 22 * e.s + 20 * e.s);
      ctx.stroke();
    }
    circle(ctx, tx - 7 * e.s, ty + 7 * e.s, 6.5 * e.s, '#7f4f24');
    circle(ctx, tx + 7 * e.s, ty + 8 * e.s, 6.5 * e.s, e.variant ? e.color2 : '#7f4f24');
  },
  lamp(ctx, e, level, t) {
    const lit = e.variant === 1 || level.night;
    ctx.strokeStyle = e.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x, e.y - 74 * e.s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(e.x - 12, e.y); ctx.lineTo(e.x + 12, e.y); ctx.stroke();
    if (lit) {
      const flicker = 0.85 + 0.15 * Math.sin(t * 0.01 + e.id);
      const glow = ctx.createRadialGradient(e.x, e.y - 86 * e.s, 3, e.x, e.y - 86 * e.s, 46 * flicker);
      glow.addColorStop(0, 'rgba(255,214,10,0.8)'); glow.addColorStop(1, 'rgba(255,214,10,0)');
      ctx.fillStyle = glow; ctx.fillRect(e.x - 50, e.y - 136, 100, 100);
    }
    circle(ctx, e.x, e.y - 86 * e.s, 13 * e.s, lit ? '#ffd60a' : '#cbd5e1');
    ctx.strokeStyle = e.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y - 86 * e.s, 13 * e.s, 0, TAU); ctx.stroke();
    tri(ctx, e.x - 16 * e.s, e.y - 96 * e.s, e.x + 16 * e.s, e.y - 96 * e.s, e.x, e.y - 112 * e.s, e.color);
  },
  boat(ctx, e, level, t) {
    const bob = Math.sin(t * 0.0018 + e.id * 3) * 3;
    const y = e.y + bob, s = e.s;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(e.x, y + 26 * s, 52 * s, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(e.x, y + 8 * s); ctx.lineTo(e.x, y - 74 * s); ctx.stroke();
    // sail
    tri(ctx, e.x + 4, y - 72 * s, e.x + 4, y - 6 * s, e.x + 44 * s, y - 6 * s, '#fff8e7');
    if (e.variant) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(e.x + 4, y - 72 * s); ctx.lineTo(e.x + 4, y - 6 * s);
      ctx.lineTo(e.x + 44 * s, y - 6 * s); ctx.closePath(); ctx.clip();
      ctx.fillStyle = e.color2;
      ctx.fillRect(e.x, y - 44 * s, 48 * s, 13 * s);
      ctx.fillRect(e.x, y - 20 * s, 48 * s, 10 * s);
      ctx.restore();
    }
    tri(ctx, e.x - 4, y - 66 * s, e.x - 4, y - 6 * s, e.x - 32 * s, y - 6 * s, shade(e.color, 1.15));
    // flag
    tri(ctx, e.x, y - 74 * s, e.x, y - 60 * s, e.x + (e.variant ? -22 : 22) * s, y - 67 * s, e.color2);
    // hull
    ctx.beginPath();
    ctx.moveTo(e.x - 52 * s, y + 2 * s); ctx.lineTo(e.x + 52 * s, y + 2 * s);
    ctx.lineTo(e.x + 38 * s, y + 26 * s); ctx.lineTo(e.x - 38 * s, y + 26 * s);
    ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(e.x - 52 * s, y + 2 * s, 104 * s, 6 * s);
    for (let i = -1; i <= 1; i++) circle(ctx, e.x + i * 26 * s, y + 16 * s, 5 * s, '#fff3b0');
  },
  stall(ctx, e) {
    const s = e.s;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 34 * s, 56 * s, 8, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 5;
    for (const dx of [-46, 46]) { ctx.beginPath(); ctx.moveTo(e.x + dx * s, e.y + 32 * s); ctx.lineTo(e.x + dx * s, e.y - 38 * s); ctx.stroke(); }
    // striped canopy
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = (i + (e.variant ? 1 : 0)) % 2 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.moveTo(e.x - 58 * s + i * 19.4 * s, e.y - 38 * s);
      ctx.lineTo(e.x - 48 * s + i * 19.4 * s, e.y - 62 * s);
      ctx.lineTo(e.x - 29 * s + i * 19.4 * s, e.y - 62 * s);
      ctx.lineTo(e.x - 39 * s + i * 19.4 * s, e.y - 38 * s);
      ctx.closePath(); ctx.fill();
    }
    // counter + goods
    rr(ctx, e.x - 50 * s, e.y + 2 * s, 100 * s, 32 * s, 4);
    ctx.fillStyle = '#a9714b'; ctx.fill();
    ctx.fillStyle = '#8a5a3b'; ctx.fillRect(e.x - 50 * s, e.y + 2 * s, 100 * s, 7 * s);
    const goods = [e.color2, '#ffd60a', '#06d6a0', '#ef476f', '#ff8500'];
    for (let i = 0; i < 5; i++) {
      circle(ctx, e.x - 36 * s + i * 18 * s, e.y - 4 * s, 8.5 * s, goods[i]);
      circle(ctx, e.x - 36 * s + i * 18 * s, e.y - 13 * s, 6.5 * s, goods[(i + 2) % 5]);
    }
  },
  crate(ctx, e) {
    const s = e.s, w = 42 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + w / 2, w * 0.6, 6, 0, 0, TAU); ctx.fill();
    rr(ctx, e.x - w / 2, e.y - w / 2, w, w, 4); ctx.fillStyle = e.color; ctx.fill();
    ctx.fillStyle = 'rgba(255,248,231,0.55)'; ctx.fillRect(e.x - w / 2, e.y - w / 2, w, 7 * s);
    ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.x - w / 2, e.y - w / 2); ctx.lineTo(e.x + w / 2, e.y + w / 2);
    ctx.moveTo(e.x + w / 2, e.y - w / 2); ctx.lineTo(e.x - w / 2, e.y + w / 2);
    ctx.stroke();
    if (e.variant) circle(ctx, e.x, e.y, 7.5 * s, '#fff8e7');
  },
  barrel(ctx, e) {
    const s = e.s;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 24 * s, 24 * s, 6, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x, e.y, 21 * s, 26 * s, 0, 0, TAU);
    ctx.fillStyle = e.color; ctx.fill();
    ctx.strokeStyle = shade(e.color, 0.65); ctx.lineWidth = 3;
    for (const dy of [-15, 0, 15]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y + dy * s, 20.4 * s, 6 * s, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    }
    if (e.variant) { ctx.fillStyle = '#fff8e7'; ctx.fillRect(e.x - 20 * s, e.y - 5 * s, 40 * s, 10 * s); }
    ctx.beginPath(); ctx.ellipse(e.x, e.y - 24 * s, 17 * s, 6 * s, 0, 0, TAU);
    ctx.fillStyle = shade(e.color, 1.25); ctx.fill();
  },
  cat(ctx, e, level, t) {
    const s = e.s, y = e.y + 14 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(e.x, y + 6, 26 * s, 5, 0, 0, TAU); ctx.fill();
    // tail (flips with variant)
    ctx.strokeStyle = e.color; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    const dir = e.variant ? -1 : 1;
    const wag = Math.sin(t * 0.006 + e.id) * 4;
    ctx.beginPath(); ctx.moveTo(e.x + dir * 16 * s, y - 6 * s);
    ctx.quadraticCurveTo(e.x + dir * 34 * s, y - 20 * s, e.x + dir * 30 * s, y - 38 * s + wag);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(e.x, y - 12 * s, 19 * s, 15 * s, 0, 0, TAU);
    ctx.fillStyle = e.color; ctx.fill();
    circle(ctx, e.x - 13 * s, y - 30 * s, 12.5 * s, e.color);
    tri(ctx, e.x - 23 * s, y - 38 * s, e.x - 19 * s, y - 50 * s, e.x - 12 * s, y - 40 * s, e.color);
    tri(ctx, e.x - 10 * s, y - 41 * s, e.x - 4 * s, y - 51 * s, e.x - 2 * s, y - 38 * s, e.color);
    circle(ctx, e.x - 17 * s, y - 31 * s, 2.1 * s, '#14213d');
    circle(ctx, e.x - 9 * s, y - 31 * s, 2.1 * s, '#14213d');
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.ellipse(e.x - 13 * s, y - 26 * s, 2.6 * s, 1.8 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = e.color2; ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.arc(e.x - 13 * s, y - 20 * s, 8 * s, 0.3, Math.PI - 0.3); ctx.stroke();
    circle(ctx, e.x - 13 * s, y - 12 * s, 3.4 * s, '#ffd60a');
  },
  umbrella(ctx, e) {
    const s = e.s;
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(e.x, e.y + 34 * s); ctx.lineTo(e.x, e.y - 26 * s); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      ctx.beginPath(); ctx.moveTo(e.x, e.y - 26 * s);
      ctx.arc(e.x, e.y - 26 * s, 52 * s, a0, a1); ctx.closePath();
      ctx.fillStyle = (i + (e.variant ? 1 : 0)) % 2 ? '#ffffff' : e.color; ctx.fill();
    }
    circle(ctx, e.x, e.y - 80 * s, 5 * s, e.color2);
  },
  signpost(ctx, e) {
    const s = e.s, dir = e.variant ? -1 : 1;
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(e.x - 4 * s, e.y - 58 * s, 8 * s, 84 * s);
    for (const [dy, d, col] of [[-52, dir, e.color], [-32, -dir, e.color2]]) {
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + dy * s);
      ctx.lineTo(e.x + d * 38 * s, e.y + dy * s);
      ctx.lineTo(e.x + d * 48 * s, e.y + (dy + 8) * s);
      ctx.lineTo(e.x + d * 38 * s, e.y + (dy + 16) * s);
      ctx.lineTo(e.x, e.y + (dy + 16) * s);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    }
    circle(ctx, e.x, e.y - 62 * s, 6 * s, '#ffd60a');
  },
  flowers(ctx, e) {
    const s = e.s;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 12 * s, 44 * s, 13 * s, 0, 0, TAU);
    ctx.fillStyle = '#2d6a4f'; ctx.fill();
    const cols = [e.color, e.color2, '#ffd166', '#ffffff', '#ff8fab'];
    const spots = [[-32, 4], [-16, -4], [0, 6], [16, -5], [32, 5], [-8, 12], [10, 13], [-24, 13], [24, 13]];
    spots.forEach(([dx, dy], i) => {
      const fx = e.x + dx * s, fy = e.y + dy * s;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU;
        circle(ctx, fx + Math.cos(a) * 5 * s, fy + Math.sin(a) * 5 * s, 4.4 * s, cols[(i + (e.variant ? 1 : 0)) % cols.length]);
      }
      circle(ctx, fx, fy, 3.4 * s, '#ffd60a');
    });
  },
  haystack(ctx, e) {
    const s = e.s;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 24 * s, 44 * s, 7, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 22 * s, 44 * s, 40 * s, Math.PI, TAU);
    ctx.fillStyle = '#e9c46a'; ctx.fill();
    ctx.strokeStyle = '#bc8a2d'; ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 22 * s, (38 - i * 7) * s, (34 - i * 6) * s, Math.PI, TAU);
      ctx.stroke();
    }
    if (e.variant) circle(ctx, e.x + 18 * s, e.y - 8 * s, 6 * s, e.color);
  },
  buoy(ctx, e, level, t) {
    const s = e.s, bob = Math.sin(t * 0.003 + e.id * 5) * 3;
    const y = e.y + bob;
    ctx.beginPath(); ctx.ellipse(e.x, y + 18 * s, 26 * s, 6, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    tri(ctx, e.x - 20 * s, y + 16 * s, e.x + 20 * s, y + 16 * s, e.x, y - 26 * s, e.color);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(e.x - 12.5 * s, y - 2 * s, 25 * s, 8 * s);
    circle(ctx, e.x, y - 30 * s, 6 * s, e.variant ? '#ffd60a' : e.color2);
  },
  bench(ctx, e) {
    const s = e.s;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + 24 * s, 46 * s, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = e.color;
    rr(ctx, e.x - 44 * s, e.y - 26 * s, 88 * s, 10 * s, 4); ctx.fill();
    rr(ctx, e.x - 44 * s, e.y - 10 * s, 88 * s, 10 * s, 4); ctx.fill();
    rr(ctx, e.x - 46 * s, e.y + 6 * s, 92 * s, 11 * s, 4); ctx.fillStyle = shade(e.color, 0.85); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(e.x - 38 * s, e.y + 16 * s, 7 * s, 14 * s);
    ctx.fillRect(e.x + 31 * s, e.y + 16 * s, 7 * s, 14 * s);
    if (e.variant) circle(ctx, e.x + 24 * s, e.y - 2 * s, 7 * s, e.color2);
  },
};

// ---------------------------------------------------------------- overlays
export function drawFoundMarker(ctx, diff, ox, oy, t, revealed = false) {
  const x = ox + diff.x, y = oy + diff.y;
  const age = diff.foundAt ? Math.min(1, (t - diff.foundAt) / 420) : 1;
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const r = Math.min(47, Math.max(30, diff.r + 6)) * pop;
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = revealed ? 'rgba(255,209,102,0.95)' : '#06d6a0';
  if (revealed) ctx.setLineDash([9, 7]);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(x, y, r - 5, 0, TAU); ctx.stroke();
  if (!revealed) { // check badge
    const bx = x + r * 0.72, by = y - r * 0.72;
    circle(ctx, bx, by, 13, '#06d6a0');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5); ctx.stroke();
  }
  ctx.restore();
}

export function drawHintPulse(ctx, diff, ox, oy, t) {
  const x = ox + diff.x, y = oy + diff.y;
  const phase = (t % 900) / 900;
  for (const p of [phase, (phase + 0.5) % 1]) {
    ctx.beginPath(); ctx.arc(x, y, 18 + p * 52, 0, TAU);
    ctx.strokeStyle = `rgba(255,209,102,${0.95 * (1 - p)})`;
    ctx.lineWidth = 5; ctx.stroke();
  }
  circle(ctx, x, y, 7, '#ffd166');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.stroke();
}

export function drawWrongMark(ctx, mark, ox, oy, t) {
  const age = (t - mark.at) / 650;
  if (age >= 1) return;
  const x = ox + mark.x, y = oy + mark.y, r = 17;
  ctx.save();
  ctx.globalAlpha = 1 - age;
  ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.restore();
}

export function drawReticle(ctx, x, y, t) {
  const r = 20 + Math.sin(t * 0.008) * 2.5;
  ctx.save();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3));
    ctx.lineTo(x + dx * (r + 11), y + dy * (r + 11));
  }
  ctx.stroke();
  circle(ctx, x, y, 2.6, '#ffd166');
  ctx.restore();
}

export function drawParticles(ctx, particles, t) {
  for (const p of particles) {
    const age = (t - p.at) / p.life;
    if (age >= 1) continue;
    const x = p.x + p.vx * age, y = p.y + p.vy * age + 90 * age * age;
    ctx.globalAlpha = 1 - age;
    circle(ctx, x, y, p.r * (1 - age * 0.6), p.color);
  }
  ctx.globalAlpha = 1;
}

export function drawFloatingTexts(ctx, texts, t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const ft of texts) {
    const age = (t - ft.at) / 1150;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    ctx.font = `800 ${ft.size || 26}px system-ui, sans-serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,20,40,0.75)';
    const y = ft.y - age * 56;
    ctx.strokeText(ft.text, ft.x, y);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, y);
    ctx.restore();
  }
}
