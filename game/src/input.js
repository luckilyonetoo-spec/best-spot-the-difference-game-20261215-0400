// Mouse and keyboard input: converts canvas clicks into button presses or
// scene-coordinate guesses on one of the two panels, and keys into actions.

import { VIEW, PANEL } from './config.js';
import { getButtons } from './render.js';

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const point = toDesignCoords(canvas, event);
    if (point) handlers.onPress(point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    handlers.onKey(event.key);
  });
}

function toDesignCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

// Which button (if any) contains the point, topmost last-drawn first.
export function buttonAt(state, x, y) {
  const buttons = getButtons(state);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

// Which panel a point falls in, and where in 600x560 scene units.
export function panelGuessAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) {
    return { side: 'left', x: x - PANEL.leftX, y: y - PANEL.y };
  }
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) {
    return { side: 'right', x: x - PANEL.rightX, y: y - PANEL.y };
  }
  return null;
}
