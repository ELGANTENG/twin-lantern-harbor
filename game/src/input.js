// Pointer + keyboard input. Mouse/touch clicks land on either picture;
// arrow keys drive a reticle (Tab swaps picture, Enter/Space marks), so
// the whole game is playable without a mouse.

import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y } from './config.js';

export class InputController {
  constructor(canvas, { onMark, onKey }) {
    this.canvas = canvas;
    this.onMark = onMark;
    this.onKey = onKey;
    this.reticle = { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
    this.hover = null;

    canvas.addEventListener('pointerdown', (ev) => {
      const hit = this.toPanel(ev);
      if (hit) { this.reticle = { ...hit, visible: false }; onMark(hit.side, hit.x, hit.y); }
    });
    canvas.addEventListener('pointermove', (ev) => { this.hover = this.toPanel(ev); });
    canvas.addEventListener('pointerleave', () => { this.hover = null; });

    window.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 42 : 16;
      const r = this.reticle;
      switch (ev.key) {
        case 'ArrowLeft':  r.x = Math.max(8, r.x - step); r.visible = true; ev.preventDefault(); break;
        case 'ArrowRight': r.x = Math.min(PANEL_W - 8, r.x + step); r.visible = true; ev.preventDefault(); break;
        case 'ArrowUp':    r.y = Math.max(8, r.y - step); r.visible = true; ev.preventDefault(); break;
        case 'ArrowDown':  r.y = Math.min(PANEL_H - 8, r.y + step); r.visible = true; ev.preventDefault(); break;
        case 'Tab': r.side = r.side ? 0 : 1; r.visible = true; ev.preventDefault(); break;
        case 'Enter': case ' ':
          if (r.visible) { onMark(r.side, r.x, r.y); ev.preventDefault(); }
          else onKey(ev.key);
          break;
        default: onKey(ev.key);
      }
    });
  }

  /** Convert a pointer event to {side, x, y} in panel coordinates, or null. */
  toPanel(ev) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = (ev.clientX - rect.left) * (this.canvas.width / rect.width);
    const cy = (ev.clientY - rect.top) * (this.canvas.height / rect.height);
    for (let side = 0; side < 2; side++) {
      const x = cx - PANEL_X[side], y = cy - PANEL_Y;
      if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { side, x, y };
    }
    return null;
  }
}
