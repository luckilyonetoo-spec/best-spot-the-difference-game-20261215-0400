// Frame renderer: backdrop, HUD (counter, score, timer, hearts), the two
// picture panels with found-markers, particles, and the menu / win / lose /
// pause overlays. Button rectangles live here so input hit-tests the same
// geometry the player sees.

import { VIEW, PANEL, PALETTE, FONT } from './config.js';
import { rr, fillRR, circle, ring, heart, star, sparkle, text, vGradient, seeded } from './draw-helpers.js';

const FOOTER_TEXT_Y = 701;

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function getButtons(state) {
  const buttons = [];
  if (state.screen === 'menu') {
    state.levelCards.forEach((card, i) => {
      buttons.push({ id: `level-${i}`, x: card.x, y: card.y, w: card.w, h: card.h });
    });
    buttons.push({ id: 'mute', x: 1188, y: 24, w: 68, h: 40 });
  } else if (state.screen === 'playing' || state.screen === 'paused') {
    buttons.push({ id: 'hint', x: 1112, y: 54, w: 144, h: 40 });
    buttons.push({ id: 'pause', x: 1112, y: 8, w: 68, h: 40 });
    buttons.push({ id: 'mute', x: 1188, y: 8, w: 68, h: 40 });
    buttons.push({ id: 'menu', x: 1112, y: 686, w: 68, h: 30 });
    buttons.push({ id: 'restart', x: 1188, y: 686, w: 68, h: 30 });
    if (state.screen === 'paused') {
      buttons.push({ id: 'resume', x: 490, y: 400, w: 300, h: 56 });
      buttons.push({ id: 'menu', x: 490, y: 470, w: 300, h: 56 });
    }
  } else if (state.screen === 'won' || state.screen === 'lost') {
    if (state.screen === 'won' && state.levelIndex < 2) {
      buttons.push({ id: 'next', x: 490, y: 452, w: 300, h: 56 });
    }
    buttons.push({ id: 'replay', x: 490, y: state.screen === 'won' && state.levelIndex < 2 ? 522 : 452, w: 144, h: 50 });
    buttons.push({ id: 'menu', x: 646, y: state.screen === 'won' && state.levelIndex < 2 ? 522 : 452, w: 144, h: 50 });
  }
  return buttons;
}

export function drawFrame(ctx, state, now) {
  drawBackdrop(ctx, state, now);
  if (state.screen === 'menu') {
    drawMenu(ctx, state);
    return;
  }
  drawHud(ctx, state, now);
  drawPanels(ctx, state, now);
  drawFooter(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx, state);
  if (state.screen === 'won') drawWon(ctx, state, now);
  if (state.screen === 'lost') drawLost(ctx, state);
}

function drawBackdrop(ctx, state, now) {
  ctx.fillStyle = vGradient(ctx, 0, VIEW.h, [[0, '#342a55'], [0.6, '#2a2147'], [1, '#1d1830']]);
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // A scatter of faint gallery stars.
  const rnd = seeded(7);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * VIEW.w;
    const y = rnd() * VIEW.h;
    circle(ctx, x, y, rnd() * 1.6 + 0.5, 'rgba(255,232,190,0.16)');
  }
  // Time pressure: a breathing red vignette in the last fifteen seconds.
  if (state.screen === 'playing' && !state.frozen && state.timeLeft <= 15 && state.timeLeft > 0) {
    const pulse = 0.10 + 0.08 * Math.sin(now / 160);
    const g = ctx.createRadialGradient(640, 360, 380, 640, 360, 760);
    g.addColorStop(0, 'rgba(228,87,46,0)');
    g.addColorStop(1, `rgba(228,87,46,${pulse.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

function drawHud(ctx, state, now) {
  const level = state.level;
  const remaining = level.differences.length - state.found.size;
  // Title block.
  text(ctx, 'Twinlight', 28, 36, FONT.title, PALETTE.cream);
  text(ctx, `${state.levelIndex + 1} · ${level.name}`, 30, 72, FONT.hudSmall, PALETTE.goldBright);
  // The counter pill: the number the whole game turns on.
  const pillX = 450, pillW = 380;
  fillRR(ctx, pillX, 10, pillW, 84, 20, 'rgba(20,14,38,0.72)');
  rr(ctx, pillX, 10, pillW, 84, 20);
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(remaining), pillX + 62, 52, '700 56px Georgia, serif', PALETTE.goldBright, 'center');
  text(ctx, remaining === 1 ? 'difference left' : 'differences left', pillX + 104, 38, FONT.hud, PALETTE.cream);
  // Pips: one per difference, gold when found.
  const pipY = 70;
  level.differences.forEach((diff, i) => {
    const px = pillX + 116 + i * 27;
    if (state.found.has(diff.id)) {
      circle(ctx, px, pipY, 9, PALETTE.gold);
      text(ctx, '✓', px, pipY + 1, '700 12px Verdana, sans-serif', '#5b3a10', 'center');
    } else {
      ring(ctx, px, pipY, 9, 'rgba(247,234,210,0.65)', 2.4);
    }
  });
  // Score and timer.
  text(ctx, 'SCORE', 862, 28, FONT.hudSmall, 'rgba(247,234,210,0.75)');
  text(ctx, state.score.toLocaleString('en-US'), 862, 58, '700 30px Verdana, sans-serif', PALETTE.cream);
  const lowTime = state.timeLeft <= 30;
  const clockColor = lowTime ? '#ff8a5c' : PALETTE.cream;
  text(ctx, formatClock(state.timeLeft), 1086, 34, '700 34px Verdana, sans-serif', clockColor, 'right');
  // Timer bar.
  const barX = 966, barW = 120;
  fillRR(ctx, barX, 58, barW, 12, 6, 'rgba(20,14,38,0.8)');
  const frac = Math.max(0, Math.min(1, state.timeLeft / level.seconds));
  const barColor = frac > 0.4 ? PALETTE.good : frac > 0.18 ? PALETTE.gold : PALETTE.bad;
  if (frac > 0) fillRR(ctx, barX, 58, Math.max(12, barW * frac), 12, 6, barColor);
  // Hearts under the score, clear of the pause/mute buttons.
  for (let i = 0; i < 5; i++) {
    heart(ctx, 874 + i * 28, 86, 24, i < state.hearts ? '#e4572e' : 'rgba(247,234,210,0.18)');
  }
  drawButton(ctx, { x: 1112, y: 54, w: 144, h: 40 }, `💡 Hint ×${state.hintsLeft}`,
    state.hintsLeft > 0 && state.screen === 'playing');
  drawButton(ctx, { x: 1112, y: 8, w: 68, h: 40 }, state.screen === 'paused' ? '▶' : '❚❚', true, 17);
  drawButton(ctx, { x: 1188, y: 8, w: 68, h: 40 }, state.muted ? '🔇' : '🔊', true, 18);
  void now;
}

function drawButton(ctx, rect, label, enabled, fontSize = 19) {
  fillRR(ctx, rect.x, rect.y, rect.w, rect.h, 12, enabled ? '#4a3a75' : 'rgba(74,58,117,0.4)');
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.strokeStyle = enabled ? 'rgba(255,214,150,0.7)' : 'rgba(255,214,150,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1,
    `700 ${fontSize}px "Segoe UI", Verdana, sans-serif`,
    enabled ? PALETTE.cream : 'rgba(247,234,210,0.45)', 'center');
}

function drawPanels(ctx, state, now) {
  const shake = !state.frozen && now < state.shakeUntil
    ? Math.sin(now / 18) * 5 * ((state.shakeUntil - now) / 320)
    : 0;
  drawPanel(ctx, state, now, PANEL.leftX + shake, state.panelImages.left, 'Original', 'left');
  drawPanel(ctx, state, now, PANEL.rightX + shake, state.panelImages.right, 'Twin', 'right');
  // Sparkle particles burst over both panels.
  for (const p of state.particles) {
    const t = state.frozen ? 0.45 : (now - p.born) / p.life;
    if (t < 0 || t > 1) continue;
    const x = p.x + p.vx * t * 60;
    const y = p.y + p.vy * t * 60 + 26 * t * t;
    sparkle(ctx, x, y, p.r * (1 - t * 0.6), `rgba(255,213,110,${(1 - t).toFixed(3)})`);
  }
  // Score floaters rise and fade.
  for (const f of state.floaters) {
    const t = state.frozen ? 0.3 : (now - f.born) / 1100;
    if (t < 0 || t > 1) continue;
    text(ctx, f.label, f.x, f.y - t * 46, '700 26px Verdana, sans-serif',
      `rgba(255,217,138,${(1 - t).toFixed(3)})`, 'center');
  }
}

function drawPanel(ctx, state, now, panelX, image, label, side) {
  const y = PANEL.y;
  // Wooden gallery frame with a soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, panelX - 7, y - 5, PANEL.w + 14, PANEL.h + 16, 16);
  ctx.fill();
  fillRR(ctx, panelX - 8, y - 8, PANEL.w + 16, PANEL.h + 16, 16, '#6f4525');
  fillRR(ctx, panelX - 3, y - 3, PANEL.w + 6, PANEL.h + 6, 12, '#f2c14e');
  ctx.save();
  rr(ctx, panelX, y, PANEL.w, PANEL.h, 9);
  ctx.clip();
  ctx.drawImage(image, panelX, y);
  // Found markers: a gold ring and a check badge on both twins.
  for (const diff of state.level.differences) {
    if (!state.found.has(diff.id)) continue;
    drawFoundMarker(ctx, panelX + diff.x, y + diff.y, diff.r, state, now);
  }
  // Hint pulse rings around one unfound difference.
  if (state.hintPulse) {
    const diff = state.level.differences.find((d) => d.id === state.hintPulse.id);
    if (diff && !state.found.has(diff.id)) {
      const phase = state.frozen ? 0.45 : ((now - state.hintPulse.born) % 900) / 900;
      for (let i = 0; i < 2; i++) {
        const t = (phase + i * 0.5) % 1;
        ring(ctx, panelX + diff.x, y + diff.y, diff.r * (0.55 + t * 0.75),
          `rgba(123,201,111,${(0.95 - t * 0.8).toFixed(3)})`, 5 - t * 2.5);
      }
      circle(ctx, panelX + diff.x, y + diff.y, 5, 'rgba(123,201,111,0.95)');
    }
  }
  // Wrong-click marks fade out.
  for (const mark of state.wrongMarks) {
    if (mark.side !== side) continue;
    const t = state.frozen ? 0.25 : (now - mark.born) / 650;
    if (t < 0 || t > 1) continue;
    const alpha = 1 - t;
    const mx = panelX + mark.x, my = y + mark.y;
    ring(ctx, mx, my, 17, `rgba(228,87,46,${alpha.toFixed(3)})`, 4.5);
    ctx.strokeStyle = `rgba(228,87,46,${alpha.toFixed(3)})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - 8, my - 8); ctx.lineTo(mx + 8, my + 8);
    ctx.moveTo(mx + 8, my - 8); ctx.lineTo(mx - 8, my + 8);
    ctx.stroke();
  }
  ctx.restore();
  // Panel label chip.
  fillRR(ctx, panelX + 12, y + 12, 104, 30, 15, 'rgba(29,24,48,0.78)');
  text(ctx, label, panelX + 64, y + 28, '700 16px Georgia, serif', PALETTE.goldBright, 'center');
}

function drawFoundMarker(ctx, cx, cy, diffR, state, now) {
  const pulse = state.frozen ? 1 : 1 + 0.035 * Math.sin(now / 340 + cx);
  const r = diffR * 0.8 * pulse;
  ring(ctx, cx, cy, r + 4, 'rgba(43,33,53,0.55)', 7);
  ring(ctx, cx, cy, r, PALETTE.ring, 6);
  ring(ctx, cx, cy, r - 5, PALETTE.ringEdge, 2.4);
  // Check badge at the ring's shoulder.
  const bx = cx + r * 0.74, by = cy - r * 0.74;
  circle(ctx, bx, by, 15, PALETTE.good);
  ring(ctx, bx, by, 15, '#ffffff', 3);
  text(ctx, '✓', bx, by + 1, '700 17px Verdana, sans-serif', '#ffffff', 'center');
}

function drawFooter(ctx, state) {
  const message = state.message || 'Click a difference on either picture.';
  text(ctx, message, 28, FOOTER_TEXT_Y, FONT.body, PALETTE.parchment);
  text(ctx, 'H hint · P pause · R restart · M mute', 640, FOOTER_TEXT_Y,
    FONT.hudSmall, 'rgba(247,234,210,0.55)', 'center');
  drawButton(ctx, { x: 1112, y: 686, w: 68, h: 30 }, 'Menu', true, 15);
  drawButton(ctx, { x: 1188, y: 686, w: 68, h: 30 }, 'Restart', true, 15);
}

function drawMenu(ctx, state) {
  text(ctx, 'Twinlight', 640, 104, '700 76px Georgia, serif', PALETTE.cream, 'center');
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', 640, 152,
    '700 21px Verdana, sans-serif', PALETTE.goldBright, 'center');
  text(ctx, 'Three gallery pictures, each with a twin that is not quite identical.',
    640, 192, FONT.body, PALETTE.parchment, 'center');
  text(ctx, 'Click every change before the clock runs out. Wrong clicks cost time and a heart.',
    640, 220, FONT.body, PALETTE.parchment, 'center');
  state.levelCards.forEach((card, i) => {
    const level = state.levels[i];
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    rr(ctx, card.x + 4, card.y + 8, card.w, card.h, 18);
    ctx.fill();
    fillRR(ctx, card.x, card.y, card.w, card.h, 18, '#3d3166');
    rr(ctx, card.x, card.y, card.w, card.h, 18);
    ctx.strokeStyle = 'rgba(255,214,150,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Scene preview, cropped from the painted left panel.
    ctx.save();
    rr(ctx, card.x + 14, card.y + 14, card.w - 28, 196, 12);
    ctx.clip();
    ctx.drawImage(state.previews[i], 0, 40, 600, 330, card.x + 14, card.y + 14, card.w - 28, 196);
    ctx.restore();
    text(ctx, `${i + 1} · ${level.name}`, card.x + 22, card.y + 240, FONT.heading, PALETTE.cream);
    text(ctx, level.tagline, card.x + 22, card.y + 270, '400 15.5px Georgia, serif', 'rgba(247,234,210,0.85)');
    const best = state.bestScores[i];
    text(ctx, `${level.differences.length} differences · ${formatClock(level.seconds)}` +
      (best ? ` · best ${best.toLocaleString('en-US')}` : ''),
      card.x + 22, card.y + 300, FONT.hudSmall, PALETTE.goldBright);
    drawButton(ctx, { x: card.x + card.w - 122, y: card.y + 278, w: 100, h: 40 }, 'Play ▶', true, 18);
  });
  text(ctx, 'Keyboard: 1 / 2 / 3 pick a picture · H hint · P pause · M mute',
    640, 664, FONT.hudSmall, 'rgba(247,234,210,0.6)', 'center');
  drawButton(ctx, { x: 1188, y: 24, w: 68, h: 40 }, state.muted ? '🔇' : '🔊', true, 18);
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(18,13,34,0.66)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 5, y + 10, w, h, 22);
  ctx.fill();
  fillRR(ctx, x, y, w, h, 22, '#3d3166');
  rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = 'rgba(255,214,150,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  return { x, y };
}

function drawPaused(ctx, state) {
  const { y } = overlayCard(ctx, 520, 340);
  text(ctx, 'Paused', 640, y + 76, FONT.big, PALETTE.cream, 'center');
  text(ctx, `${state.level.name} · ${state.level.differences.length - state.found.size} still hiding`,
    640, y + 128, FONT.body, PALETTE.parchment, 'center');
  drawButton(ctx, { x: 490, y: 400, w: 300, h: 56 }, '▶  Keep hunting', true, 22);
  drawButton(ctx, { x: 490, y: 470, w: 300, h: 56 }, 'Gallery menu', true, 22);
}

function drawWon(ctx, state, now) {
  const { y } = overlayCard(ctx, 560, 430);
  const last = state.levelIndex >= 2;
  text(ctx, last ? 'Gallery complete!' : 'Picture complete!', 640, y + 62, FONT.big, PALETTE.cream, 'center');
  // Stars earned, gently twinkling in live play.
  for (let i = 0; i < 3; i++) {
    const sx = 640 + (i - 1) * 84;
    const tw = state.frozen ? 1 : 1 + 0.06 * Math.sin(now / 260 + i * 2.1);
    star(ctx, sx, y + 132, 5, 34 * tw, 15 * tw, i < state.stars ? PALETTE.gold : 'rgba(247,234,210,0.2)');
  }
  text(ctx, `${state.level.name} · all ${state.level.differences.length} differences found`,
    640, y + 190, FONT.body, PALETTE.parchment, 'center');
  text(ctx, `Time left ${formatClock(state.timeLeft)}   ·   Mistakes ${state.mistakes}   ·   Hints used ${state.hintsUsed}`,
    640, y + 224, FONT.hudSmall, 'rgba(247,234,210,0.85)', 'center');
  text(ctx, `Score  ${state.score.toLocaleString('en-US')}`, 640, y + 266,
    '700 32px Verdana, sans-serif', PALETTE.goldBright, 'center');
  if (last) {
    text(ctx, `Gallery total  ${state.totalScore.toLocaleString('en-US')}`, 640, y + 304,
      FONT.hud, PALETTE.cream, 'center');
  }
  const buttons = getButtons(state);
  for (const b of buttons) {
    const label = b.id === 'next' ? 'Next picture ▶' : b.id === 'replay' ? 'Replay' : 'Menu';
    drawButton(ctx, b, label, true, b.id === 'next' ? 22 : 19);
  }
}

function drawLost(ctx, state) {
  const { y } = overlayCard(ctx, 560, 400);
  const remaining = state.level.differences.length - state.found.size;
  text(ctx, state.hearts <= 0 ? 'Out of hearts' : "Time's up", 640, y + 70, FONT.big, PALETTE.cream, 'center');
  text(ctx, `${remaining} difference${remaining === 1 ? '' : 's'} still hiding in ${state.level.name}.`,
    640, y + 128, FONT.body, PALETTE.parchment, 'center');
  text(ctx, `Found ${state.found.size} of ${state.level.differences.length}   ·   Score ${state.score.toLocaleString('en-US')}`,
    640, y + 168, FONT.hud, PALETTE.goldBright, 'center');
  text(ctx, 'The twins keep their secrets — this time.', 640, y + 210, FONT.body,
    'rgba(247,234,210,0.8)', 'center');
  for (const b of getButtons(state)) {
    drawButton(ctx, b, b.id === 'replay' ? 'Try again' : 'Menu', true, 19);
  }
}
