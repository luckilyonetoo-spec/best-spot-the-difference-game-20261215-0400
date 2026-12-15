// Twinlight layout constants and palette. One design space: 1280x720,
// scaled by CSS to fit the window. Each picture panel is 600x560 scene units.

export const VIEW = { w: 1280, h: 720 };

export const PANEL = { w: 600, h: 560, y: 118, leftX: 24, rightX: 656 };

export const HUD = { h: 100 };

export const FOOTER_Y = 692;

export const PALETTE = {
  ink: '#2b2135',
  cream: '#f7ead2',
  parchment: '#f3e2c7',
  gold: '#f2b04e',
  goldBright: '#ffd98a',
  ring: '#ffb52e',
  ringEdge: '#fff3d6',
  teal: '#2e8b8b',
  rust: '#c25e3a',
  plum: '#342a55',
  plumDeep: '#241d3d',
  good: '#7bc96f',
  bad: '#e4572e',
};

export const FONT = {
  title: '700 34px Georgia, "Times New Roman", serif',
  heading: '700 26px Georgia, "Times New Roman", serif',
  hud: '700 21px "Segoe UI", Verdana, sans-serif',
  hudSmall: '600 16px "Segoe UI", Verdana, sans-serif',
  body: '400 19px Georgia, "Times New Roman", serif',
  big: '700 54px Georgia, "Times New Roman", serif',
};

export const RULES = {
  hearts: 5,
  hintsPerLevel: 3,
  wrongTimePenalty: 5,
  hintScoreCost: 50,
  findBaseScore: 100,
  streakStep: 25,
  streakCap: 100,
  clearBonusPerSecond: 2,
  minHitRadius: 38,
};
