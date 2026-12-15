// Level 3 picture: The Garden Party. Paints the 600x560 scene; `alt` is the
// set of difference ids applied for the right-hand twin (empty for the left).

import { rr, fillRR, circle, ellipse, poly, line, cloud, seeded, vGradient } from './draw-helpers.js';

export function paintGardenParty(ctx, alt) {
  paintSky(ctx, alt);
  paintLawnAndFence(ctx);
  paintTree(ctx, alt);
  paintSunflowers(ctx, alt);
  paintBalloons(ctx, alt);
  paintPicnic(ctx, alt);
  paintDog(ctx, alt);
  paintForeground(ctx, alt);
}

function paintSky(ctx, alt) {
  ctx.fillStyle = vGradient(ctx, 0, 340, [[0, '#8ec9e8'], [0.7, '#c4e6f2'], [1, '#e8f6e9']]);
  ctx.fillRect(0, 0, 600, 340);
  // Sun with soft rays, top right.
  ctx.save();
  ctx.translate(522, 68);
  ctx.fillStyle = 'rgba(255,214,110,0.35)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    poly(ctx, [[0, -8], [64, 0], [0, 8]], 'rgba(255,214,110,0.35)');
  }
  ctx.restore();
  circle(ctx, 522, 68, 34, '#ffd95e');
  circle(ctx, 522, 68, 28, '#ffe38a');
  cloud(ctx, 120, 66, 0.95, 'rgba(255,255,255,0.95)');
  cloud(ctx, 330, 44, 0.8, 'rgba(255,255,255,0.9)');
  cloud(ctx, 440, 118, 0.65, 'rgba(255,255,255,0.85)');
  // Bunting strung from the tree to a pole; the middle flag changes colour.
  const x0 = 128, y0 = 84, x1 = 578, y1 = 128, sag = 58;
  ctx.strokeStyle = 'rgba(90,70,50,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  const flagColors = ['#e4572e', '#2e8b8b', '#f2c14e', '#e58bb1', '#7d5ba6', '#4e9e57', '#e4572e', '#2e6da4', '#f2c14e'];
  const n = flagColors.length;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const fx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const fy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    let color = flagColors[i];
    if (alt.has('bunting') && i === 4) color = '#ff5d8f';
    poly(ctx, [[fx - 13, fy], [fx + 13, fy], [fx, fy + 27]], color);
  }
  // The pole the bunting ties to.
  line(ctx, 578, 128, 578, 330, '#8a6a48', 6);
  circle(ctx, 578, 124, 6, '#c25e3a');
}

function paintLawnAndFence(ctx) {
  // Rolling lawn with mow stripes.
  ctx.fillStyle = vGradient(ctx, 322, 560, [[0, '#8fce6a'], [1, '#5da244']]);
  ctx.fillRect(0, 322, 600, 238);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 6; i += 2) {
    poly(ctx, [[i * 100, 560], [i * 100 + 60, 322], [i * 100 + 130, 322], [i * 100 + 100, 560]],
      'rgba(255,255,255,0.07)');
  }
  // Picket fence across the middle ground.
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(0, 340, 600, 9);
  ctx.fillRect(0, 366, 600, 9);
  for (let x = 6; x < 600; x += 34) {
    poly(ctx, [[x, 384], [x, 326], [x + 9, 316], [x + 18, 326], [x + 18, 384]], '#fdf6e3');
    ctx.strokeStyle = 'rgba(160,130,90,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Bushes hugging the fence.
  const rnd = seeded(19);
  for (let i = 0; i < 9; i++) {
    const bx = 30 + i * 66 + rnd() * 18;
    circle(ctx, bx, 388, 24 + rnd() * 8, '#4e8d4e');
    circle(ctx, bx + 16, 396, 18, '#5da244');
    for (let f = 0; f < 4; f++) {
      circle(ctx, bx - 14 + rnd() * 32, 376 + rnd() * 20, 3.4,
        ['#e58bb1', '#f2c14e', '#ffffff'][Math.floor(rnd() * 3)]);
    }
  }
  // Scattered lawn flowers.
  for (let i = 0; i < 42; i++) {
    const x = rnd() * 600;
    const y = 400 + rnd() * 150;
    circle(ctx, x, y, 2.6, ['#ffffff', '#f2c14e', '#e58bb1'][Math.floor(rnd() * 3)]);
  }
}

function paintTree(ctx, alt) {
  // Trunk and branches.
  poly(ctx, [[112, 430], [124, 250], [142, 250], [156, 430]], '#7c5233');
  poly(ctx, [[128, 300], [70, 220], [82, 208], [136, 272]], '#7c5233');
  poly(ctx, [[140, 280], [214, 216], [224, 230], [148, 300]], '#7c5233');
  ellipse(ctx, 134, 434, 44, 10, 'rgba(50,80,30,0.35)');
  // Canopy: layered leafy blobs.
  const blobs = [
    [150, 150, 104, '#4e8d4e'], [84, 190, 62, '#5da244'], [216, 186, 66, '#5da244'],
    [118, 96, 62, '#67b04f'], [196, 104, 58, '#67b04f'], [150, 196, 70, '#579a45'],
  ];
  for (const [x, y, r, c] of blobs) circle(ctx, x, y, r, c);
  const rnd = seeded(43);
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 96;
    circle(ctx, 150 + Math.cos(a) * d, 152 + Math.sin(a) * d * 0.82, 5 + rnd() * 7,
      rnd() > 0.5 ? 'rgba(140,205,110,0.5)' : 'rgba(50,110,50,0.35)');
  }
  // Apples: six on the left twin, four on the right.
  const apples = [[104, 128], [168, 96], [206, 158], [128, 196], [182, 206], [86, 176]];
  apples.forEach(([x, y], i) => {
    if (alt.has('apples') && (i === 1 || i === 4)) return;
    circle(ctx, x, y, 10, '#d94f3d');
    circle(ctx, x - 3, y - 3, 3.4, 'rgba(255,255,255,0.65)');
    line(ctx, x, y - 9, x + 2, y - 15, '#5b4632', 2.5);
    ellipse(ctx, x + 7, y - 13, 6, 3.4, '#4e8d4e');
  });
  // Swing hanging from the right branch; a teddy rides it on the right twin.
  line(ctx, 172, 238, 172, 338, '#8a6a48', 3.5);
  line(ctx, 206, 232, 206, 338, '#8a6a48', 3.5);
  fillRR(ctx, 160, 338, 58, 10, 4, '#a06a42');
  if (alt.has('swing-teddy')) {
    const tx = 189, ty = 306;
    ellipse(ctx, tx, ty + 18, 15, 17, '#b07a4f');
    circle(ctx, tx, ty - 6, 13, '#c08a58');
    circle(ctx, tx - 11, ty - 17, 6, '#b07a4f');
    circle(ctx, tx + 11, ty - 17, 6, '#b07a4f');
    circle(ctx, tx - 11, ty - 17, 3, '#e8c98f');
    circle(ctx, tx + 11, ty - 17, 3, '#e8c98f');
    ellipse(ctx, tx, ty - 2, 6.5, 5, '#e8c98f');
    circle(ctx, tx - 4.5, ty - 9, 1.9, '#3a2c1e');
    circle(ctx, tx + 4.5, ty - 9, 1.9, '#3a2c1e');
    ellipse(ctx, tx, ty + 20, 8.5, 10, '#e8c98f');
    ellipse(ctx, tx - 16, ty + 12, 6, 10, '#b07a4f');
    ellipse(ctx, tx + 16, ty + 12, 6, 10, '#b07a4f');
  }
}

function paintSunflowers(ctx, alt) {
  const flower = (x, headY, s) => {
    line(ctx, x, 470, x, headY + 16 * s, '#4e8d4e', 6 * s);
    ellipse(ctx, x - 14 * s, headY + 62 * s, 15 * s, 7 * s, '#5da244');
    ellipse(ctx, x + 14 * s, headY + 88 * s, 15 * s, 7 * s, '#4e8d4e');
    ctx.save();
    ctx.translate(x, headY);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ellipse(ctx, 0, -24 * s, 7.5 * s, 15 * s, '#f2c14e');
    }
    ctx.restore();
    circle(ctx, x, headY, 17 * s, '#7c5233');
    const rnd = seeded(61);
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2;
      const d = rnd() * 12 * s;
      circle(ctx, x + Math.cos(a) * d, headY + Math.sin(a) * d, 1.9 * s, '#5b3a20');
    }
  };
  flower(520, 408, 0.82);
  // The tall sunflower is gone on the right twin.
  if (!alt.has('sunflower')) flower(556, 378, 1.05);
}

function paintBalloons(ctx, alt) {
  const tieX = 508, tieY = 352;
  // One balloon is red on the left twin, purple on the right.
  const balloons = [
    [478, 150, '#2e8b8b'], [505, 122, alt.has('balloon') ? '#7d5ba6' : '#e4572e'],
    [534, 152, '#f2c14e'], [505, 182, '#e58bb1'],
  ];
  for (const [x, y] of balloons) {
    ctx.strokeStyle = 'rgba(90,70,50,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 34);
    ctx.quadraticCurveTo(x + (tieX - x) * 0.3, (y + tieY) / 2, tieX, tieY);
    ctx.stroke();
  }
  for (const [x, y, color] of balloons) {
    ellipse(ctx, x, y, 27, 33, color);
    ellipse(ctx, x - 9, y - 12, 8, 13, 'rgba(255,255,255,0.5)');
    poly(ctx, [[x - 5, y + 32], [x + 5, y + 32], [x, y + 40]], color);
  }
  circle(ctx, tieX, tieY, 5, '#c25e3a');
}

function paintPicnic(ctx, alt) {
  // Checkered blanket in gentle perspective.
  const top = 428, bottom = 538, tl = 232, tr = 438, bl = 198, br = 472;
  ctx.save();
  poly(ctx, [[tl, top], [tr, top], [br, bottom], [bl, bottom]], '#fdf6e3');
  ctx.beginPath();
  ctx.moveTo(tl, top); ctx.lineTo(tr, top); ctx.lineTo(br, bottom); ctx.lineTo(bl, bottom);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(217,79,61,0.78)';
  const cols = 7, rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 !== 0) continue;
      const y0 = top + (r / rows) * (bottom - top);
      const y1 = top + ((r + 1) / rows) * (bottom - top);
      const spread = (y) => {
        const t = (y - top) / (bottom - top);
        return [tl + (bl - tl) * t, tr + (br - tr) * t];
      };
      const [l0, r0] = spread(y0);
      const [l1, r1] = spread(y1);
      poly(ctx, [
        [l0 + (c / cols) * (r0 - l0), y0], [l0 + ((c + 1) / cols) * (r0 - l0), y0],
        [l1 + ((c + 1) / cols) * (r1 - l1), y1], [l1 + (c / cols) * (r1 - l1), y1],
      ], 'rgba(217,79,61,0.78)');
    }
  }
  ctx.restore();
  poly(ctx, [[tl, top], [tr, top], [br, bottom], [bl, bottom]], 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.moveTo(tl, top); ctx.lineTo(tr, top); ctx.lineTo(br, bottom); ctx.lineTo(bl, bottom);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(160,60,45,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cake on a stand; two cherries go missing on the right twin.
  const cx = 330;
  ellipse(ctx, cx, 492, 46, 9, 'rgba(90,50,30,0.25)');
  line(ctx, cx, 466, cx, 490, '#9aa5b1', 6);
  ellipse(ctx, cx, 492, 26, 6, '#c3ccd6');
  ellipse(ctx, cx, 466, 48, 10, '#e8eef4');
  fillRR(ctx, cx - 40, 430, 80, 34, 8, '#fdf3da');
  fillRR(ctx, cx - 40, 430, 80, 13, 7, '#e58bb1');
  fillRR(ctx, cx - 29, 404, 58, 28, 8, '#fdf3da');
  fillRR(ctx, cx - 29, 404, 58, 11, 6, '#e58bb1');
  const cherries = [[-20, 400], [0, 396], [20, 400], [-10, 406], [11, 406]];
  cherries.forEach(([dx, dy], i) => {
    if (alt.has('cherries') && i >= 3) return;
    circle(ctx, cx + dx, dy, 7, '#c0392b');
    circle(ctx, cx + dx - 2, dy - 2, 2.2, 'rgba(255,255,255,0.7)');
  });

  // Lemonade jug; its stripe vanishes on the right twin.
  const jx = 274, jy = 478;
  ellipse(ctx, jx, jy + 34, 26, 6, 'rgba(90,50,30,0.22)');
  poly(ctx, [[jx - 17, jy - 26], [jx + 17, jy - 26], [jx + 21, jy + 32], [jx - 21, jy + 32]], '#f7d774');
  poly(ctx, [[jx - 17, jy - 26], [jx + 17, jy - 26], [jx + 18, jy - 12], [jx - 18, jy - 12]], '#fdf3da');
  if (!alt.has('jug-stripe')) {
    ctx.fillStyle = '#e4572e';
    ctx.fillRect(jx - 19.5, jy + 6, 39, 9);
  }
  ctx.beginPath();
  ctx.arc(jx + 24, jy + 2, 13, -1.2, 1.2);
  ctx.strokeStyle = '#d9b84e';
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, jx - 6, jy + 22, 6, '#f2e3a0');
  circle(ctx, jx + 8, jy + 16, 5, '#f2e3a0');

  // Plates, sandwiches, cups and a watermelon slice.
  ellipse(ctx, 398, 492, 30, 11, '#ffffff');
  poly(ctx, [[382, 488], [398, 474], [414, 488]], '#f3e2c7');
  poly(ctx, [[388, 488], [398, 479], [408, 488]], '#7bc96f');
  ellipse(ctx, 252, 522, 27, 10, '#ffffff');
  poly(ctx, [[236, 518], [252, 505], [268, 518]], '#f3e2c7');
  poly(ctx, [[242, 518], [252, 510], [262, 518]], '#e58bb1');
  for (const [cupX, cupY] of [[300, 516], [372, 452]]) {
    poly(ctx, [[cupX - 10, cupY], [cupX + 10, cupY], [cupX + 7, cupY + 15], [cupX - 7, cupY + 15]], '#2e8b8b');
    ellipse(ctx, cupX, cupY, 10, 3.6, '#f7d774');
  }
  ctx.save();
  ctx.translate(420, 530);
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = '#e4572e';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#4e8d4e';
  ctx.lineWidth = 6;
  ctx.stroke();
  for (const [sx, sy] of [[-11, 12], [0, 16], [11, 12]]) circle(ctx, sx, sy, 2, '#3a2c1e');
  ctx.restore();
  // Picnic basket at the blanket's corner.
  fillRR(ctx, 210, 452, 52, 36, 6, '#b07a4f');
  fillRR(ctx, 206, 444, 60, 14, 6, '#96633d');
  ctx.strokeStyle = '#96633d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(236, 446, 20, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(90,55,28,0.5)';
  for (let i = 0; i < 4; i++) ctx.fillRect(216 + i * 13, 460, 4, 26);
}

function paintDog(ctx, alt) {
  const x = 466, y = 470;
  ellipse(ctx, x, y + 44, 40, 9, 'rgba(50,80,30,0.35)');
  // Tail wagging up behind.
  ctx.strokeStyle = '#f6ead2';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 30);
  ctx.quadraticCurveTo(x + 52, y + 16, x + 50, y - 8);
  ctx.stroke();
  // Sitting body and haunches.
  ellipse(ctx, x, y + 14, 34, 34, '#f6ead2');
  ellipse(ctx, x - 26, y + 38, 17, 13, '#f6ead2');
  ellipse(ctx, x + 26, y + 38, 17, 13, '#f6ead2');
  // The brown spot that vanishes on the right twin.
  if (!alt.has('dog-spot')) ellipse(ctx, x + 13, y + 8, 16, 20, '#a06a42');
  // Front legs and paws.
  fillRR(ctx, x - 19, y + 22, 13, 26, 6, '#f6ead2');
  fillRR(ctx, x + 7, y + 22, 13, 26, 6, '#f6ead2');
  ellipse(ctx, x - 13, y + 49, 11, 6, '#efe0c4');
  ellipse(ctx, x + 14, y + 49, 11, 6, '#efe0c4');
  // Head with floppy ears.
  circle(ctx, x, y - 26, 27, '#f6ead2');
  ellipse(ctx, x - 26, y - 22, 10, 20, '#a06a42');
  ellipse(ctx, x + 26, y - 22, 10, 20, '#a06a42');
  ellipse(ctx, x, y - 14, 14, 11, '#efe0c4');
  circle(ctx, x, y - 19, 5.5, '#3a2c1e');
  ctx.strokeStyle = '#7a5c3e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y - 15, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  circle(ctx, x - 11, y - 32, 3.6, '#3a2c1e');
  circle(ctx, x + 11, y - 32, 3.6, '#3a2c1e');
  circle(ctx, x - 12, y - 33.5, 1.3, '#ffffff');
  circle(ctx, x + 10, y - 33.5, 1.3, '#ffffff');
  // Red collar with a tag.
  ctx.strokeStyle = '#d94f3d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y - 6, 20, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  circle(ctx, x, y + 15, 5, '#f2c14e');
}

function paintForeground(ctx, alt) {
  // Watering can by the flower bed.
  const wx = 76, wy = 502;
  ellipse(ctx, wx, wy + 34, 34, 7, 'rgba(50,80,30,0.3)');
  poly(ctx, [[wx - 24, wy], [wx + 24, wy], [wx + 19, wy + 34], [wx - 19, wy + 34]], '#2e8b8b');
  poly(ctx, [[wx - 24, wy + 8], [wx - 52, wy - 14], [wx - 46, wy - 20], [wx - 18, wy - 2]], '#2e8b8b');
  ellipse(ctx, wx - 50, wy - 18, 9, 6, '#237070');
  ctx.beginPath();
  ctx.arc(wx + 26, wy + 12, 15, -1.2, 1.2);
  ctx.strokeStyle = '#237070';
  ctx.lineWidth = 6;
  ctx.stroke();
  ellipse(ctx, wx, wy, 24, 6, '#3aa3a3');
  // Flower beds in the near corners.
  const rnd = seeded(29);
  for (const [bx, bw] of [[0, 190], [428, 172]]) {
    ellipse(ctx, bx + bw / 2, 556, bw / 2, 30, '#4e8d4e');
    for (let i = 0; i < 26; i++) {
      const x = bx + rnd() * bw;
      const y = 528 + rnd() * 28;
      circle(ctx, x, y, 4.6, ['#e4572e', '#f2c14e', '#e58bb1', '#ffffff'][Math.floor(rnd() * 4)]);
      circle(ctx, x, y, 1.8, '#fff3d6');
    }
  }
  // Butterflies: the orange one is gone on the right twin.
  butterfly(ctx, 252, 214, '#5b8dd9', 0.9);
  if (!alt.has('butterfly')) butterfly(ctx, 392, 248, '#f2994a', 1.05);
}

function butterfly(ctx, x, y, color, s) {
  ellipse(ctx, x - 11 * s, y - 6 * s, 12 * s, 8 * s, color);
  ellipse(ctx, x + 11 * s, y - 6 * s, 12 * s, 8 * s, color);
  ellipse(ctx, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, color);
  ellipse(ctx, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, color);
  ellipse(ctx, x, y, 3.4 * s, 11 * s, '#3a2c1e');
  line(ctx, x, y - 10 * s, x - 7 * s, y - 19 * s, '#3a2c1e', 2);
  line(ctx, x, y - 10 * s, x + 7 * s, y - 19 * s, '#3a2c1e', 2);
}
