// Level 1 picture: The Reading Nook. Paints the 600x560 scene; `alt` is the
// set of difference ids applied for the right-hand twin (empty for the left).

import { rr, fillRR, circle, ring, ellipse, poly, line, star, seeded, vGradient } from './draw-helpers.js';

export function paintReadingNook(ctx, alt) {
  paintWallAndFloor(ctx);
  paintWindow(ctx, alt);
  paintClock(ctx, alt);
  paintPicture(ctx, alt);
  paintBookshelf(ctx, alt);
  paintLampGlow(ctx);
  paintRug(ctx);
  paintSideTable(ctx, alt);
  paintArmchair(ctx);
  paintCat(ctx, alt);
  paintBookStack(ctx);
  paintFloorLamp(ctx, alt);
}

function paintWallAndFloor(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, 470, [[0, '#f6e7cb'], [1, '#eed7ae']]);
  ctx.fillRect(0, 0, 600, 470);
  // Wallpaper stripes, barely there.
  ctx.fillStyle = 'rgba(190,150,95,0.10)';
  for (let x = 14; x < 600; x += 44) ctx.fillRect(x, 0, 16, 470);
  // Wainscot with raised panels.
  ctx.fillStyle = '#b07a4f';
  ctx.fillRect(0, 402, 600, 68);
  ctx.fillStyle = '#96633d';
  ctx.fillRect(0, 402, 600, 7);
  for (let x = 18; x < 580; x += 92) {
    rr(ctx, x, 418, 72, 40, 5);
    ctx.strokeStyle = 'rgba(90,55,28,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Floorboards.
  ctx.fillStyle = vGradient(ctx, 470, 560, [[0, '#9a683f'], [1, '#7c4f2c']]);
  ctx.fillRect(0, 470, 600, 90);
  ctx.strokeStyle = 'rgba(70,42,20,0.5)';
  ctx.lineWidth = 2;
  for (let y = 492; y < 560; y += 22) line(ctx, 0, y, 600, y, 'rgba(70,42,20,0.45)', 2);
  const rnd = seeded(41);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 580;
    const y = 478 + rnd() * 74;
    line(ctx, x, y, x + 18 + rnd() * 30, y, 'rgba(70,42,20,0.28)', 2);
  }
}

function paintWindow(ctx, alt) {
  const x = 42, y = 56, w = 170, h = 246;
  // Night sky.
  ctx.save();
  rr(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = vGradient(ctx, y, y + h, [[0, '#232c52'], [1, '#3d4a7d']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(7);
  for (let i = 0; i < 46; i++) {
    const sx = x + 8 + rnd() * (w - 16);
    const sy = y + 8 + rnd() * (h - 40);
    const r = rnd() * 1.7 + 0.7;
    circle(ctx, sx, sy, r, 'rgba(255,244,200,0.9)');
  }
  // Distant rooftops.
  ctx.fillStyle = '#1b2242';
  poly(ctx, [[x, y + h], [x, y + h - 42], [x + 44, y + h - 66], [x + 88, y + h - 42],
    [x + 122, y + h - 58], [x + w, y + h - 36], [x + w, y + h]], '#1b2242');
  // The moon: crescent on the left twin, full on the right.
  const mx = 152, my = 112;
  circle(ctx, mx, my, 27, '#f7e8b8');
  if (!alt.has('moon')) {
    circle(ctx, mx + 15, my - 7, 24, '#2c3763');
  } else {
    circle(ctx, mx - 9, my - 6, 5, '#e3cd8f');
    circle(ctx, mx + 8, my + 9, 4, '#e3cd8f');
    circle(ctx, mx + 12, my - 12, 3, '#e3cd8f');
  }
  ctx.restore();
  // Frame and cross bars.
  rr(ctx, x, y, w, h, 8);
  ctx.strokeStyle = '#7c4f2c';
  ctx.lineWidth = 10;
  ctx.stroke();
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#7c4f2c', 7);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#7c4f2c', 7);
  // Curtains with folds and tiebacks.
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 6 : x + w + 6;
    const dir = side === 0 ? 1 : -1;
    ctx.fillStyle = '#9c3b47';
    ctx.beginPath();
    ctx.moveTo(cx, y - 12);
    ctx.lineTo(cx + dir * 40, y - 12);
    ctx.quadraticCurveTo(cx + dir * 18, y + 120, cx + dir * 30, y + 196);
    ctx.quadraticCurveTo(cx + dir * 36, y + 240, cx + dir * 26, y + h + 14);
    ctx.lineTo(cx - dir * 4, y + h + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,25,35,0.6)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * i * 10, y - 8);
      ctx.quadraticCurveTo(cx + dir * (i * 6), y + 130, cx + dir * (8 + i * 6), y + h + 10);
      ctx.stroke();
    }
    circle(ctx, cx + dir * 27, y + 198, 6, '#f2b04e');
  }
  // Curtain rod and sill.
  line(ctx, x - 22, y - 16, x + w + 22, y - 16, '#6b4423', 6);
  circle(ctx, x - 26, y - 16, 8, '#f2b04e');
  circle(ctx, x + w + 26, y - 16, 8, '#f2b04e');
  fillRR(ctx, x - 12, y + h + 2, w + 24, 14, 4, '#8a5a38');
  // Potted plant on the sill.
  poly(ctx, [[66, 288], [94, 288], [89, 312], [71, 312]], '#c25e3a');
  fillRR(ctx, 63, 280, 34, 10, 3, '#a94f30');
  const leaf = (lx, ly, a) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a);
    ellipse(ctx, 0, -13, 6, 15, '#4e8d4e');
    ctx.restore();
  };
  leaf(80, 282, 0); leaf(72, 284, -0.55); leaf(88, 284, 0.55); leaf(76, 280, -0.25); leaf(84, 280, 0.25);
}

function paintClock(ctx, alt) {
  const cx = 295, cy = 100, r = 40;
  circle(ctx, cx, cy, r + 5, '#7c4f2c');
  circle(ctx, cx, cy, r, '#fdf6e3');
  ring(ctx, cx, cy, r - 3, '#d9c49a', 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    line(ctx, cx + Math.sin(a) * (r - (big ? 11 : 8)), cy - Math.cos(a) * (r - (big ? 11 : 8)),
      cx + Math.sin(a) * (r - 4), cy - Math.cos(a) * (r - 4), '#5b4632', big ? 4 : 2);
  }
  // Left twin reads 7:05, right twin 9:40.
  const [hour, minute] = alt.has('clock-time') ? [9.67, 40] : [7.08, 5];
  const ha = (hour / 12) * Math.PI * 2;
  const ma = (minute / 60) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ha) * 20, cy - Math.cos(ha) * 20, '#3a2c1e', 6);
  line(ctx, cx, cy, cx + Math.sin(ma) * 30, cy - Math.cos(ma) * 30, '#3a2c1e', 4);
  circle(ctx, cx, cy, 4.5, '#c25e3a');
}

function paintPicture(ctx, alt) {
  const x = 356, y = 76, w = 72, h = 72;
  fillRR(ctx, x - 6, y - 6, w + 12, h + 12, 4, '#7c4f2c');
  ctx.save();
  rr(ctx, x, y, w, h, 2);
  ctx.clip();
  if (!alt.has('picture')) {
    // A little sailboat.
    ctx.fillStyle = vGradient(ctx, y, y + h, [[0, '#bfe0ea'], [0.62, '#eaf6f8'], [0.63, '#3e7ca6'], [1, '#2e5f82']]);
    ctx.fillRect(x, y, w, h);
    circle(ctx, x + 56, y + 15, 8, '#f7d774');
    poly(ctx, [[x + 36, y + 14], [x + 36, y + 44], [x + 54, y + 44]], '#ffffff');
    poly(ctx, [[x + 33, y + 20], [x + 33, y + 44], [x + 19, y + 44]], '#f2e3c2');
    poly(ctx, [[x + 16, y + 46], [x + 56, y + 46], [x + 49, y + 56], [x + 23, y + 56]], '#8a4b2a');
  } else {
    // A little house instead.
    ctx.fillStyle = vGradient(ctx, y, y + h, [[0, '#cfe8f2'], [0.7, '#eef7ea'], [0.71, '#7fae5a'], [1, '#67934a']]);
    ctx.fillRect(x, y, w, h);
    circle(ctx, x + 14, y + 14, 8, '#f7d774');
    fillRR(ctx, x + 20, y + 34, 32, 24, 2, '#f6ead2');
    poly(ctx, [[x + 15, y + 36], [x + 36, y + 18], [x + 57, y + 36]], '#b84a39');
    fillRR(ctx, x + 32, y + 44, 9, 14, 2, '#7c4f2c');
    fillRR(ctx, x + 23, y + 40, 7, 7, 1, '#9fd0e8');
    fillRR(ctx, x + 43, y + 40, 7, 7, 1, '#9fd0e8');
  }
  ctx.restore();
}

function paintBookshelf(ctx, alt) {
  const x = 438, y = 64, w = 140, h = 384;
  fillRR(ctx, x, y, w, h, 6, '#6f4525');
  fillRR(ctx, x + 8, y + 8, w - 16, h - 16, 4, '#59371d');
  const shelfTops = [y + 86, y + 176, y + 266, y + 356];
  const spineColors = ['#b84a39', '#2e6da4', '#4e8d4e', '#e0a83c', '#7d5ba6', '#c96f4a', '#3f7d7a', '#a63d63'];
  shelfTops.forEach((shelfY, row) => {
    const rnd = seeded(100 + row * 17);
    let bx = x + 14;
    const baseY = shelfY;
    while (bx < x + w - 26) {
      const bw = 11 + rnd() * 7;
      const bh = 52 + rnd() * 22;
      const color = spineColors[Math.floor(rnd() * spineColors.length)];
      // The missing book: one red spine on the second shelf vanishes.
      const isGapBook = row === 1 && bx > 486 && bx < 512;
      if (!(alt.has('book-gap') && isGapBook)) {
        fillRR(ctx, bx, baseY - bh, bw, bh, 2, isGapBook ? '#c0392b' : color);
        ctx.fillStyle = 'rgba(255,240,210,0.75)';
        ctx.fillRect(bx + 2, baseY - bh + 7, bw - 4, 3);
        ctx.fillRect(bx + 2, baseY - 12, bw - 4, 3);
      }
      bx += bw + 2.5;
    }
    fillRR(ctx, x + 8, shelfY, w - 16, 9, 3, '#7c4f2c');
  });
  // A vase and a trailing plant on top.
  poly(ctx, [[492, 64], [500, 40], [512, 40], [520, 64]], '#3f7d7a');
  ellipse(ctx, 506, 64, 15, 5, '#356b68');
  circle(ctx, 498, 34, 7, '#e58bb1');
  circle(ctx, 514, 30, 8, '#f2b04e');
  circle(ctx, 506, 22, 6, '#e4572e');
  line(ctx, 506, 42, 498, 36, '#4e8d4e', 3);
  line(ctx, 506, 42, 514, 34, '#4e8d4e', 3);
}

function paintLampGlow(ctx) {
  const g = ctx.createRadialGradient(405, 182, 10, 405, 182, 165);
  g.addColorStop(0, 'rgba(255,196,96,0.42)');
  g.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = g;
  ctx.fillRect(240, 17, 330, 330);
}

function paintRug(ctx) {
  ellipse(ctx, 300, 510, 198, 42, '#9c3b47');
  ellipse(ctx, 300, 510, 172, 35, '#c96f4a');
  ellipse(ctx, 300, 510, 140, 28, '#e8c98f');
  ellipse(ctx, 300, 510, 104, 21, '#a85751');
  const rnd = seeded(23);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    circle(ctx, 300 + Math.cos(a) * 156, 510 + Math.sin(a) * 31, 3.4, '#f3e2c7');
  }
  void rnd;
}

function paintSideTable(ctx, alt) {
  // Pedestal table with a teapot and cup.
  ellipse(ctx, 158, 502, 34, 8, 'rgba(60,35,15,0.35)');
  poly(ctx, [[150, 398], [166, 398], [172, 498], [144, 498]], '#6f4525');
  ellipse(ctx, 158, 394, 56, 13, '#8a5a38');
  ellipse(ctx, 158, 390, 56, 13, '#a06a42');
  // Teapot: red on the left twin, blue on the right.
  const pot = alt.has('teapot') ? '#2e6da4' : '#c0392b';
  ellipse(ctx, 146, 372, 27, 19, pot);
  poly(ctx, [[122, 366], [104, 354], [108, 348], [128, 358]], pot);
  ctx.beginPath();
  ctx.arc(176, 368, 11, -1.1, 1.1);
  ctx.strokeStyle = pot;
  ctx.lineWidth = 6;
  ctx.stroke();
  ellipse(ctx, 146, 355, 13, 6, pot);
  circle(ctx, 146, 349, 4.5, '#5b4632');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  for (const dx of [-7, 5]) {
    ctx.beginPath();
    ctx.moveTo(146 + dx, 342);
    ctx.quadraticCurveTo(140 + dx, 330, 148 + dx, 318);
    ctx.stroke();
  }
  // Cup and saucer.
  ellipse(ctx, 196, 388, 17, 5, '#e8dcc2');
  poly(ctx, [[184, 372], [208, 372], [204, 388], [188, 388]], '#fdf6e3');
  ellipse(ctx, 196, 372, 12, 4, '#8a5a38');
}

function paintArmchair(ctx) {
  const fabric = '#c25e3a';
  const shade = '#a94f30';
  ellipse(ctx, 300, 504, 104, 15, 'rgba(60,35,15,0.35)');
  // Back.
  fillRR(ctx, 224, 268, 152, 168, 42, fabric);
  fillRR(ctx, 240, 284, 120, 130, 34, shade);
  // Tufting buttons.
  for (const [bx, by] of [[272, 318], [300, 310], [328, 318], [272, 352], [300, 344], [328, 352]]) {
    circle(ctx, bx, by, 4, 'rgba(90,40,20,0.55)');
  }
  // Seat cushion.
  fillRR(ctx, 238, 398, 124, 52, 18, '#d1744c');
  // Arms.
  fillRR(ctx, 206, 348, 46, 128, 22, fabric);
  fillRR(ctx, 348, 348, 46, 128, 22, fabric);
  ellipse(ctx, 229, 352, 23, 15, '#d1744c');
  ellipse(ctx, 371, 352, 23, 15, '#d1744c');
  // Throw blanket over the left arm.
  poly(ctx, [[206, 360], [252, 360], [248, 448], [210, 448]], '#3f7d7a');
  ctx.fillStyle = '#f2b04e';
  ctx.fillRect(208, 384, 42, 7);
  ctx.fillRect(209, 414, 41, 7);
  // Cushion.
  ctx.save();
  ctx.translate(322, 392);
  ctx.rotate(0.1);
  fillRR(ctx, -30, -30, 60, 60, 14, '#e8c98f');
  ring(ctx, 0, 0, 13, '#c96f4a', 4);
  circle(ctx, 0, 0, 4, '#c96f4a');
  ctx.restore();
  // Wooden feet.
  fillRR(ctx, 226, 472, 14, 30, 4, '#6f4525');
  fillRR(ctx, 360, 472, 14, 30, 4, '#6f4525');
  // An open book left on the seat.
  poly(ctx, [[262, 424], [292, 416], [292, 436], [262, 442]], '#fdf6e3');
  poly(ctx, [[322, 424], [292, 416], [292, 436], [322, 442]], '#f3e8cf');
  line(ctx, 292, 416, 292, 436, '#c9b48a', 2);
}

function paintCat(ctx, alt) {
  // Curled asleep on the rug; the orange back patch vanishes on the right.
  ellipse(ctx, 304, 494, 58, 13, 'rgba(60,35,15,0.30)');
  ellipse(ctx, 308, 480, 54, 27, '#f0dfc2');
  if (!alt.has('cat-patch')) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(308, 480, 54, 27, 0, 0, Math.PI * 2);
    ctx.clip();
    ellipse(ctx, 322, 464, 30, 17, '#e08a3c');
    ellipse(ctx, 282, 492, 18, 10, '#e08a3c');
    ctx.restore();
  }
  // Tail curled around with stripes.
  ctx.beginPath();
  ctx.arc(310, 484, 52, 0.25, 2.5);
  ctx.strokeStyle = '#e8d3ae';
  ctx.lineWidth = 13;
  ctx.stroke();
  ctx.strokeStyle = '#c98d4e';
  ctx.lineWidth = 4;
  for (const a of [0.7, 1.15, 1.6]) {
    line(ctx, 310 + Math.cos(a) * 46, 484 + Math.sin(a) * 46,
      310 + Math.cos(a) * 58, 484 + Math.sin(a) * 58, '#c98d4e', 4);
  }
  // Head resting on paws.
  circle(ctx, 262, 472, 24, '#f0dfc2');
  poly(ctx, [[244, 458], [240, 438], [258, 450]], '#f0dfc2');
  poly(ctx, [[276, 452], [284, 434], [290, 454]], '#f0dfc2');
  poly(ctx, [[246, 454], [244, 444], [254, 451]], '#e8a7a7');
  poly(ctx, [[279, 449], [283, 441], [287, 452]], '#e8a7a7');
  // Closed eyes and nose.
  ctx.strokeStyle = '#7a5c3e';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(252, 472, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(272, 472, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  poly(ctx, [[259, 480], [265, 480], [262, 484]], '#d97b7b');
  // Little "z" of sleep.
  ctx.fillStyle = 'rgba(90,70,110,0.8)';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('z', 232, 442);
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('z', 222, 428);
}

function paintBookStack(ctx) {
  const books = [['#2e6da4', 58], ['#b84a39', 50], ['#4e8d4e', 42]];
  let y = 530;
  books.forEach(([color, w], i) => {
    fillRR(ctx, 168 - w / 2 + i * 3, y - 15, w, 15, 3, color);
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(168 - w / 2 + i * 3 + 4, y - 12, w - 8, 3);
    y -= 15;
  });
  star(ctx, 168, 476, 5, 9, 4, '#f2b04e');
}

function paintFloorLamp(ctx, alt) {
  ellipse(ctx, 405, 504, 30, 8, 'rgba(60,35,15,0.35)');
  line(ctx, 405, 224, 405, 498, '#5b4632', 7);
  ellipse(ctx, 405, 500, 27, 8, '#5b4632');
  // Shade: warm amber on the left twin, teal on the right.
  const shade = alt.has('lamp-shade') ? '#2e8b8b' : '#f2b04e';
  const shadeDark = alt.has('lamp-shade') ? '#237070' : '#d99a35';
  poly(ctx, [[378, 140], [432, 140], [446, 224], [364, 224]], shade);
  poly(ctx, [[378, 140], [405, 140], [405, 224], [364, 224]], shadeDark);
  ellipse(ctx, 405, 224, 41, 8, '#ffe1a3');
  ellipse(ctx, 405, 140, 27, 6, shadeDark);
  circle(ctx, 405, 216, 9, '#fff3cf');
}
