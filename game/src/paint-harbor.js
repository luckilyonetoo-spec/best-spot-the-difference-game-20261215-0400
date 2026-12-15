// Level 2 picture: Harbor at Dusk. Paints the 600x560 scene; `alt` is the
// set of difference ids applied for the right-hand twin (empty for the left).

import { rr, fillRR, circle, ellipse, poly, line, star, cloud, seeded, vGradient } from './draw-helpers.js';

const HORIZON = 300;

export function paintHarborDusk(ctx, alt) {
  paintSky(ctx, alt);
  paintSea(ctx);
  paintDistantBoats(ctx);
  paintLighthouse(ctx, alt);
  paintBigSailboat(ctx, alt);
  paintBuoy(ctx, alt);
  paintDock(ctx, alt);
  paintGulls(ctx, alt);
}

function paintSky(ctx, alt) {
  ctx.fillStyle = vGradient(ctx, 0, HORIZON, [
    [0, '#2b2757'], [0.45, '#6b3d6e'], [0.78, '#c65b63'], [1, '#f2a65a'],
  ]);
  ctx.fillRect(0, 0, 600, HORIZON);
  const rnd = seeded(31);
  for (let i = 0; i < 40; i++) {
    const x = rnd() * 600;
    const y = rnd() * 120;
    circle(ctx, x, y, rnd() * 1.5 + 0.6, 'rgba(255,240,210,0.85)');
  }
  // The setting sun, half sunk at the horizon.
  const sunGlow = ctx.createRadialGradient(178, 278, 8, 178, 278, 130);
  sunGlow.addColorStop(0, 'rgba(255,190,110,0.55)');
  sunGlow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(40, 140, 280, 180);
  circle(ctx, 178, 278, 48, '#ffd98a');
  circle(ctx, 178, 278, 41, '#ffca6a');
  // A cloud band crosses the sun on the left twin only.
  if (!alt.has('sun-cloud')) {
    cloud(ctx, 186, 252, 0.82, 'rgba(96,60,110,0.88)');
    cloud(ctx, 148, 264, 0.55, 'rgba(120,76,122,0.85)');
  }
  cloud(ctx, 90, 84, 0.9, 'rgba(70,48,96,0.75)');
  cloud(ctx, 420, 64, 1.1, 'rgba(70,48,96,0.7)');
  cloud(ctx, 520, 120, 0.75, 'rgba(90,56,104,0.7)');
  // Headlands on both sides of the bay.
  poly(ctx, [[0, HORIZON], [0, 262], [70, 238], [150, 268], [205, HORIZON]], '#3a2c58');
  poly(ctx, [[600, HORIZON], [600, 250], [520, 228], [452, 262], [410, HORIZON]], '#3a2c58');
  // Tiny lit windows on the far shore.
  const wr = seeded(97);
  for (let i = 0; i < 12; i++) {
    const x = 8 + wr() * 150;
    const y = 272 + wr() * 20;
    ctx.fillStyle = 'rgba(255,205,120,0.95)';
    ctx.fillRect(x, y, 4, 5);
  }
}

function paintSea(ctx) {
  ctx.fillStyle = vGradient(ctx, HORIZON, 560, [[0, '#7a4a72'], [0.25, '#4a3a6e'], [1, '#2b2757']]);
  ctx.fillRect(0, HORIZON, 600, 560 - HORIZON);
  // Sun glitter path.
  const rnd = seeded(53);
  for (let i = 0; i < 90; i++) {
    const t = rnd();
    const y = HORIZON + 6 + t * 240;
    const spread = 26 + t * 95;
    const x = 178 + (rnd() - 0.5) * 2 * spread;
    const w = 8 + rnd() * (14 + t * 30);
    ctx.fillStyle = `rgba(255,${180 + Math.floor(rnd() * 50)},110,${0.55 - t * 0.3})`;
    rr(ctx, x - w / 2, y, w, 3.2, 1.6);
    ctx.fill();
  }
  // General wave sparkle.
  for (let i = 0; i < 110; i++) {
    const x = rnd() * 600;
    const y = HORIZON + 8 + rnd() * 244;
    const w = 6 + rnd() * 20;
    ctx.fillStyle = 'rgba(200,190,235,0.20)';
    rr(ctx, x, y, w, 2.6, 1.3);
    ctx.fill();
  }
  // Horizon light line.
  ctx.fillStyle = 'rgba(255,205,140,0.65)';
  ctx.fillRect(0, HORIZON - 1.5, 600, 3);
}

function paintDistantBoats(ctx) {
  // Tiny boat near the headland.
  sailboat(ctx, 408, 330, 0.42, '#4a3560', '#e8d9c0');
  // Small boat to the left.
  sailboat(ctx, 104, 356, 0.62, '#5b3a5e', '#f3e2c7');
}

function sailboat(ctx, cx, waterY, s, hullColor, sailColor) {
  ellipse(ctx, cx, waterY + 8 * s, 52 * s, 7 * s, 'rgba(20,16,48,0.35)');
  poly(ctx, [[cx - 46 * s, waterY - 12 * s], [cx + 46 * s, waterY - 12 * s],
    [cx + 32 * s, waterY + 8 * s], [cx - 30 * s, waterY + 8 * s]], hullColor);
  line(ctx, cx, waterY - 12 * s, cx, waterY - 108 * s, '#3a2c1e', 4 * s);
  poly(ctx, [[cx + 4 * s, waterY - 104 * s], [cx + 4 * s, waterY - 16 * s], [cx + 40 * s, waterY - 16 * s]], sailColor);
  poly(ctx, [[cx - 4 * s, waterY - 92 * s], [cx - 4 * s, waterY - 16 * s], [cx - 34 * s, waterY - 16 * s]], sailColor);
}

function paintLighthouse(ctx, alt) {
  const cx = 512;
  // Light beam sweeping left over the bay.
  const beam = ctx.createLinearGradient(cx, 132, 250, 210);
  beam.addColorStop(0, 'rgba(255,232,160,0.5)');
  beam.addColorStop(1, 'rgba(255,232,160,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[cx - 8, 124], [cx - 8, 144], [248, 238], [248, 178]], beam);
  // Rocks.
  poly(ctx, [[448, 448], [470, 402], [512, 388], [556, 404], [578, 448]], '#3d3358');
  poly(ctx, [[470, 448], [492, 414], [532, 412], [556, 448]], '#4c4068');
  ellipse(ctx, 512, 452, 74, 10, 'rgba(20,16,48,0.4)');
  // Tower with stripes: red on the left twin, teal on the right.
  const stripe = alt.has('lighthouse-stripes') ? '#2e8b8b' : '#c0392b';
  const topW = 21, botW = 30, topY = 156, botY = 404;
  ctx.save();
  poly(ctx, [[cx - topW, topY], [cx + topW, topY], [cx + botW, botY], [cx - botW, botY]], '#f6ead2');
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY);
  ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, botY);
  ctx.lineTo(cx - botW, botY);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = stripe;
  for (const [sy, sh] of [[188, 34], [256, 38], [328, 42]]) {
    ctx.fillRect(cx - botW, sy, botW * 2, sh);
  }
  // Shading on the right side.
  ctx.fillStyle = 'rgba(60,40,80,0.18)';
  ctx.fillRect(cx + 6, topY, botW, botY - topY);
  ctx.restore();
  // Door and windows.
  fillRR(ctx, cx - 9, 368, 18, 36, 8, '#4a3220');
  circle(ctx, cx + 4, 388, 2.6, '#f2b04e');
  for (const wy of [222, 300]) {
    fillRR(ctx, cx - 7, wy, 14, 19, 6, '#ffd98a');
    rr(ctx, cx - 7, wy, 14, 19, 6);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // Gallery and lamp room.
  fillRR(ctx, cx - 30, 146, 60, 11, 4, '#3a2c4e');
  for (let i = 0; i < 7; i++) line(ctx, cx - 26 + i * 9, 146, cx - 26 + i * 9, 132, '#3a2c4e', 2.5);
  fillRR(ctx, cx - 17, 112, 34, 34, 4, '#ffe9b0');
  rr(ctx, cx - 17, 112, 34, 34, 4);
  ctx.strokeStyle = '#3a2c4e';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, cx, 129, 9, '#fff6d8');
  poly(ctx, [[cx - 24, 112], [cx, 88], [cx + 24, 112]], '#8e3324');
  circle(ctx, cx, 86, 4, '#f2b04e');
  // Keeper's cottage at the foot.
  fillRR(ctx, 446, 404, 52, 36, 3, '#e8d9c0');
  poly(ctx, [[442, 406], [472, 386], [502, 406]], '#8e3324');
  fillRR(ctx, 462, 416, 13, 16, 2, '#ffd98a');
  fillRR(ctx, 482, 418, 11, 22, 2, '#4a3220');
}

function paintBigSailboat(ctx, alt) {
  const cx = 256, waterY = 428;
  ellipse(ctx, cx, waterY + 16, 96, 11, 'rgba(20,16,48,0.4)');
  // Reflection shimmer under the hull.
  const rnd = seeded(71);
  for (let i = 0; i < 16; i++) {
    const x = cx - 70 + rnd() * 140;
    const y = waterY + 22 + rnd() * 26;
    ctx.fillStyle = 'rgba(230,210,240,0.22)';
    rr(ctx, x, y, 14 + rnd() * 22, 3, 1.5);
    ctx.fill();
  }
  // Hull.
  poly(ctx, [[cx - 88, waterY - 26], [cx + 88, waterY - 26], [cx + 62, waterY + 12], [cx - 58, waterY + 12]], '#7c3f2a');
  poly(ctx, [[cx - 88, waterY - 26], [cx + 88, waterY - 26], [cx + 80, waterY - 12], [cx - 80, waterY - 12]], '#a8573a');
  fillRR(ctx, cx - 30, waterY - 44, 58, 20, 5, '#f3e2c7');
  fillRR(ctx, cx - 22, waterY - 40, 14, 12, 3, '#ffd98a');
  fillRR(ctx, cx + 2, waterY - 40, 14, 12, 3, '#ffd98a');
  // Mast and boom.
  line(ctx, cx, waterY - 26, cx, 248, '#4a3220', 6);
  line(ctx, cx, waterY - 34, cx + 76, waterY - 40, '#4a3220', 5);
  // Mainsail with its emblem: a star on the left twin, a moon on the right.
  poly(ctx, [[cx + 6, 258], [cx + 6, waterY - 42], [cx + 74, waterY - 48]], '#fdf3da');
  poly(ctx, [[cx + 6, 258], [cx + 30, 330], [cx + 6, waterY - 42]], 'rgba(190,160,120,0.35)');
  if (!alt.has('sail-emblem')) {
    star(ctx, cx + 26, 348, 5, 17, 7.5, '#c65b63');
  } else {
    circle(ctx, cx + 26, 348, 15, '#e0a83c');
    circle(ctx, cx + 33, 342, 12.5, '#fdf3da');
  }
  // Jib.
  poly(ctx, [[cx - 6, 272], [cx - 6, waterY - 40], [cx - 68, waterY - 34]], '#f6ead2');
  poly(ctx, [[cx - 6, 272], [cx - 34, 340], [cx - 6, waterY - 40]], 'rgba(190,160,120,0.3)');
  // Rigging.
  line(ctx, cx, 252, cx - 84, waterY - 28, 'rgba(40,28,50,0.65)', 2);
  line(ctx, cx, 252, cx + 84, waterY - 28, 'rgba(40,28,50,0.65)', 2);
  // Pennant at the masthead: red on the left twin, yellow on the right.
  const flag = alt.has('pennant') ? '#f2c14e' : '#d94f3d';
  poly(ctx, [[cx, 248], [cx + 34, 256], [cx, 266]], flag);
  circle(ctx, cx, 246, 4.5, '#f2b04e');
  // Lantern at the stern.
  line(ctx, cx - 80, waterY - 26, cx - 80, waterY - 52, '#4a3220', 4);
  circle(ctx, cx - 80, waterY - 58, 7, '#ffd98a');
  ringGlow(ctx, cx - 80, waterY - 58, 20);
}

function ringGlow(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,215,140,0.55)');
  g.addColorStop(1, 'rgba(255,215,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function paintBuoy(ctx, alt) {
  const x = 432, y = 458;
  ellipse(ctx, x, y + 16, 30, 6, 'rgba(200,190,235,0.3)');
  ellipse(ctx, x, y + 22, 42, 7, 'rgba(200,190,235,0.16)');
  // Red on the left twin, green on the right.
  const body = alt.has('buoy') ? '#3f9e57' : '#d94f3d';
  poly(ctx, [[x - 17, y + 14], [x + 17, y + 14], [x + 11, y - 12], [x - 11, y - 12]], body);
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(x - 14.5, y - 2, 29, 8);
  line(ctx, x, y - 12, x, y - 28, '#3a2c1e', 4);
  circle(ctx, x, y - 33, 6, '#ffd98a');
  ringGlow(ctx, x, y - 33, 17);
}

function paintDock(ctx, alt) {
  // Foreground boardwalk sweeping in from the bottom-left.
  poly(ctx, [[0, 560], [0, 486], [268, 452], [330, 560]], '#5d4030');
  poly(ctx, [[0, 486], [268, 452], [276, 466], [0, 502]], '#77543c');
  ctx.strokeStyle = 'rgba(40,24,14,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const t = i / 7;
    line(ctx, 6 + t * 300, 560, 2 + t * 262, 490 - t * 34, 'rgba(40,24,14,0.5)', 3);
  }
  // Posts going into the water.
  for (const [px, py] of [[288, 462], [318, 500]]) {
    fillRR(ctx, px, py, 13, 62, 4, '#4a3220');
    ellipse(ctx, px + 6, py + 62, 17, 5, 'rgba(200,190,235,0.25)');
  }
  // Lantern post: lit on the left twin, dark on the right.
  line(ctx, 92, 470, 92, 392, '#3a2c1e', 7);
  line(ctx, 92, 396, 118, 396, '#3a2c1e', 6);
  const lit = !alt.has('lantern');
  if (lit) ringGlow(ctx, 118, 416, 44);
  fillRR(ctx, 106, 398, 24, 32, 4, lit ? '#ffe9b0' : '#4c4068');
  rr(ctx, 106, 398, 24, 32, 4);
  ctx.strokeStyle = '#2b2135';
  ctx.lineWidth = 3;
  ctx.stroke();
  poly(ctx, [[102, 398], [118, 386], [134, 398]], '#2b2135');
  if (lit) circle(ctx, 118, 414, 6, '#fff6d8');
  // Crate stack: three high on the left twin, two on the right.
  const crate = (x, y, s) => {
    fillRR(ctx, x, y, s, s, 3, '#9a6b42');
    rr(ctx, x, y, s, s, 3);
    ctx.strokeStyle = '#6f4a28';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, x, y, x + s, y + s, 'rgba(111,74,40,0.7)', 3);
    line(ctx, x + s, y, x, y + s, 'rgba(111,74,40,0.7)', 3);
  };
  crate(140, 500, 54);
  crate(198, 506, 48);
  crate(152, 452, 48);
  if (!alt.has('crates')) crate(160, 408, 42);
  // Barrels and a coiled rope.
  for (const bx of [36, 74]) {
    fillRR(ctx, bx, 496, 34, 48, 9, '#77543c');
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(bx, 506, 34, 5);
    ctx.fillRect(bx, 528, 34, 5);
    ellipse(ctx, bx + 17, 498, 17, 6, '#8f6a48');
  }
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  for (const r of [17, 12, 7]) {
    ctx.beginPath();
    ctx.ellipse(262, 536, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintGulls(ctx, alt) {
  const gulls = [[120, 150, 1], [210, 104, 0.8], [332, 108, 1.05], [392, 156, 0.85], [470, 92, 0.75]];
  ctx.strokeStyle = 'rgba(38,30,64,0.9)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  gulls.forEach(([x, y, s], i) => {
    if (alt.has('gull') && i === 2) return;
    ctx.beginPath();
    ctx.moveTo(x - 15 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 15 * s, y);
    ctx.stroke();
  });
}
