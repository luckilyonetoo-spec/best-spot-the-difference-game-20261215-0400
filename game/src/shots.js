// Deterministic screenshot staging: ?shot=1..4 freezes the clock and poses
// exact game states, so the dossier screenshots are real renders of the game
// at its most complete — markers ringed, several differences still hiding,
// the counter readable. Normal play never touches this module's states.

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const n = Number(params.get('shot'));
  return Number.isInteger(n) && n >= 1 && n <= 4 ? n : null;
}

export function applyShot(state, shot, startLevel) {
  state.frozen = true;
  if (shot === 1) {
    // Cover: the nook mid-hunt, three ringed, four still hiding.
    startLevel(0);
    stage(state, {
      found: ['lamp-shade', 'moon', 'cat-patch'],
      timeLeft: 84, score: 450, hearts: 5, hintsLeft: 3, streak: 3,
      message: 'Nice find! The lamp shade changed colour.',
      sparklesAt: 'cat-patch',
    });
  } else if (shot === 2) {
    // The harbor, hunt just begun.
    startLevel(1);
    stage(state, {
      found: ['gull'],
      timeLeft: 132, score: 100, hearts: 5, hintsLeft: 3, streak: 1,
      message: 'One gull has flown away. Seven changes remain.',
      sparklesAt: 'gull',
    });
  } else if (shot === 3) {
    // The garden, two to go, a hint pulsing on the butterfly.
    startLevel(2);
    stage(state, {
      found: ['apples', 'balloon', 'dog-spot', 'bunting', 'sunflower', 'jug-stripe', 'swing-teddy'],
      timeLeft: 47, score: 1150, hearts: 4, hintsLeft: 2, streak: 2, mistakes: 1, hintsUsed: 1,
      message: 'Two to go — the hint is showing you one.',
      hintId: 'butterfly',
    });
  } else if (shot === 4) {
    // The nook completed: every ring in place under the win card.
    startLevel(0);
    stage(state, {
      found: state.level.differences.map((d) => d.id),
      timeLeft: 63, score: 1085, hearts: 5, hintsLeft: 2, streak: 7, hintsUsed: 1,
      message: 'Every difference found — the twins match at last.',
    });
    state.screen = 'won';
    state.stars = 3;
    state.totalScore = state.score;
  }
}

function stage(state, pose) {
  state.found = new Set(pose.found);
  state.timeLeft = pose.timeLeft;
  state.score = pose.score;
  state.hearts = pose.hearts;
  state.hintsLeft = pose.hintsLeft;
  state.streak = pose.streak || 0;
  state.mistakes = pose.mistakes || 0;
  state.hintsUsed = pose.hintsUsed || 0;
  state.message = pose.message;
  state.wrongMarks = [];
  state.floaters = [];
  state.particles = [];
  state.hintPulse = pose.hintId ? { id: pose.hintId, born: 0 } : null;
  if (pose.sparklesAt) {
    const diff = state.level.differences.find((d) => d.id === pose.sparklesAt);
    if (diff) state.particles = burstParticles(diff, 0);
  }
}

// A ring of sparkles around a found difference, on both panels. In live play
// main.js spawns these with the current time; shots freeze them mid-burst.
export function burstParticles(diff, born) {
  const particles = [];
  for (const panelX of [24, 656]) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      particles.push({
        x: panelX + diff.x + Math.cos(a) * diff.r * 0.55,
        y: 118 + diff.y + Math.sin(a) * diff.r * 0.55,
        vx: Math.cos(a) * 0.9,
        vy: Math.sin(a) * 0.9 - 0.35,
        r: 7 + (i % 3) * 2.5,
        born,
        life: 750,
      });
    }
  }
  return particles;
}
