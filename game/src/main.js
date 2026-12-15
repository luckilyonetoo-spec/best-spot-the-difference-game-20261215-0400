// Twinlight boot and game state: screens, the hunt itself (guesses, streaks,
// hearts, hints, the clock), and the animation loop. Painting lives in the
// paint-*.js modules, drawing in render.js, input geometry in input.js.

import { PANEL, RULES } from './config.js';
import { LEVELS, levelByIndex } from './scenes.js';
import { drawFrame } from './render.js';
import { attachInput, buttonAt, panelGuessAt } from './input.js';
import { shotFromUrl, applyShot, burstParticles } from './shots.js';
import {
  setMuted, isMuted, playFind, playWrong, playHint, playClick, playTick, playWin, playLose,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'menu',
  levels: LEVELS,
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  score: 0,
  totalScore: 0,
  timeLeft: LEVELS[0].seconds,
  hearts: RULES.hearts,
  hintsLeft: RULES.hintsPerLevel,
  hintsUsed: 0,
  streak: 0,
  mistakes: 0,
  stars: 0,
  message: '',
  particles: [],
  floaters: [],
  wrongMarks: [],
  hintPulse: null,
  shakeUntil: 0,
  muted: false,
  frozen: false,
  panelImages: { left: null, right: null },
  previews: [],
  levelCards: LEVELS.map((_, i) => ({ x: 64 + i * 400, y: 252, w: 384, h: 348 })),
  bestScores: loadBestScores(),
};

function loadBestScores() {
  try {
    const raw = window.localStorage.getItem('twinlight-best');
    const parsed = raw ? JSON.parse(raw) : [];
    return LEVELS.map((_, i) => Number(parsed[i]) || 0);
  } catch {
    return LEVELS.map(() => 0);
  }
}

function saveBestScore(index, score) {
  if (score <= state.bestScores[index]) return;
  state.bestScores[index] = score;
  try {
    window.localStorage.setItem('twinlight-best', JSON.stringify(state.bestScores));
  } catch {
    // Private mode: best scores simply do not persist.
  }
}

// Paint a level's two twins once, offscreen; the frame loop only blits them.
function paintPanels(level) {
  const make = (alt) => {
    const off = document.createElement('canvas');
    off.width = PANEL.w;
    off.height = PANEL.h;
    level.paint(off.getContext('2d'), alt);
    return off;
  };
  return {
    left: make(new Set()),
    right: make(new Set(level.differences.map((d) => d.id))),
  };
}

function startLevel(index) {
  state.levelIndex = index;
  state.level = levelByIndex(index);
  state.panelImages = paintPanels(state.level);
  state.found = new Set();
  state.score = 0;
  state.timeLeft = state.level.seconds;
  state.hearts = RULES.hearts;
  state.hintsLeft = RULES.hintsPerLevel;
  state.hintsUsed = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.stars = 0;
  state.particles = [];
  state.floaters = [];
  state.wrongMarks = [];
  state.hintPulse = null;
  state.message = `${state.level.differences.length} differences hide in the twin. Click one!`;
  state.screen = 'playing';
  state.lastWholeSecond = Math.ceil(state.timeLeft);
}

function remainingDiffs() {
  return state.level.differences.filter((d) => !state.found.has(d.id));
}

function guess(side, x, y, now) {
  if (state.screen !== 'playing' || state.frozen) return 'ignored';
  const hit = remainingDiffs().find(
    (d) => Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, RULES.minHitRadius),
  );
  if (hit) return findDifference(hit, side, now);
  return wrongGuess(side, x, y, now);
}

function findDifference(diff, side, now) {
  state.found.add(diff.id);
  state.streak += 1;
  const points = RULES.findBaseScore +
    Math.min(RULES.streakCap, (state.streak - 1) * RULES.streakStep);
  state.score += points;
  const panelX = side === 'left' ? PANEL.leftX : PANEL.rightX;
  state.floaters.push({ label: `+${points}`, x: panelX + diff.x, y: PANEL.y + diff.y - diff.r, born: now });
  state.particles.push(...burstParticles(diff, now));
  if (state.hintPulse && state.hintPulse.id === diff.id) state.hintPulse = null;
  const left = remainingDiffs().length;
  state.message = left === 0
    ? `That was the last one — ${diff.name}!`
    : `Found ${diff.name}! ${left} to go.`;
  playFind(state.streak);
  if (left === 0) winLevel(now);
  return 'found';
}

function wrongGuess(side, x, y, now) {
  state.streak = 0;
  state.mistakes += 1;
  state.hearts -= 1;
  state.timeLeft = Math.max(0, state.timeLeft - RULES.wrongTimePenalty);
  state.wrongMarks.push({ side, x, y, born: now });
  state.shakeUntil = now + 320;
  state.message = state.hearts > 0
    ? `Not there — minus ${RULES.wrongTimePenalty} seconds and a heart.`
    : 'Not there — that was the last heart.';
  playWrong();
  if (state.hearts <= 0 || state.timeLeft <= 0) loseLevel();
  return 'wrong';
}

function useHint(now) {
  if (state.screen !== 'playing' || state.frozen) return 'ignored';
  const left = remainingDiffs();
  if (state.hintsLeft <= 0 || left.length === 0) {
    state.message = 'No hints left — trust your eyes.';
    return 'none';
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - RULES.hintScoreCost);
  const diff = left[Math.floor(Math.random() * left.length)];
  state.hintPulse = { id: diff.id, born: now };
  state.message = `Hint: look for ${diff.name}. (-${RULES.hintScoreCost})`;
  playHint();
  return 'hint';
}

function winLevel(now) {
  const bonus = Math.ceil(state.timeLeft) * RULES.clearBonusPerSecond;
  state.score += bonus;
  state.totalScore += state.score;
  state.stars = state.mistakes === 0 && state.hintsUsed <= 1 ? 3
    : state.mistakes <= 2 ? 2 : 1;
  state.screen = 'won';
  saveBestScore(state.levelIndex, state.score);
  playWin();
  void now;
}

function loseLevel() {
  state.screen = 'lost';
  playLose();
}

function pressButton(id, now) {
  playClick();
  if (id === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
  } else if (id.startsWith('level-')) {
    state.totalScore = 0;
    startLevel(Number(id.slice(6)));
  } else if (id === 'hint') {
    useHint(now);
  } else if (id === 'pause') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
  } else if (id === 'resume') {
    state.screen = 'playing';
  } else if (id === 'restart' || id === 'replay') {
    startLevel(state.levelIndex);
  } else if (id === 'next') {
    startLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1));
  } else if (id === 'menu') {
    state.screen = 'menu';
    state.hintPulse = null;
  }
}

function onPress(x, y) {
  const now = performance.now();
  const button = buttonAt(state, x, y);
  if (button) {
    pressButton(button, now);
    return;
  }
  if (state.screen !== 'playing') return;
  const guessPoint = panelGuessAt(x, y);
  if (guessPoint) guess(guessPoint.side, guessPoint.x, guessPoint.y, now);
}

function onKey(key) {
  const now = performance.now();
  const k = key.toLowerCase();
  if (k === 'm') pressButton('mute', now);
  else if (state.screen === 'menu' && ['1', '2', '3'].includes(k)) {
    state.totalScore = 0;
    startLevel(Number(k) - 1);
  } else if (k === 'h') useHint(now);
  else if (k === 'p' || k === 'escape') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    else if (state.screen === 'won' || state.screen === 'lost') state.screen = 'menu';
  } else if (k === 'r' && state.screen !== 'menu') startLevel(state.levelIndex);
  else if ((k === 'enter' || k === ' ') && state.screen === 'won') {
    if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
    else state.screen = 'menu';
  } else if ((k === 'enter' || k === ' ') && state.screen === 'lost') {
    startLevel(state.levelIndex);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastWholeSecond) {
      state.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
    }
    if (state.hintPulse && now - state.hintPulse.born > 3200) state.hintPulse = null;
    state.particles = state.particles.filter((p) => now - p.born < p.life);
    state.floaters = state.floaters.filter((f) => now - f.born < 1100);
    state.wrongMarks = state.wrongMarks.filter((m) => now - m.born < 650);
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseLevel();
    }
  }
  drawFrame(ctx, state, now);
  requestAnimationFrame(frame);
}

// Menu previews are the painted originals; paint them once up front.
state.previews = LEVELS.map((level) => paintPanels(level).left);
state.panelImages = paintPanels(state.level);

const shot = shotFromUrl();
if (shot) applyShot(state, shot, startLevel);

attachInput(canvas, { onPress, onKey });
requestAnimationFrame(frame);

// A small handle for automated play-testing in a headless browser.
window.__twinlight = {
  state,
  startLevel,
  guess: (side, x, y) => guess(side, x, y, performance.now()),
  useHint: () => useHint(performance.now()),
  press: (x, y) => onPress(x, y),
  key: (k) => onKey(k),
  isMuted,
};
