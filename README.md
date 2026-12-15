# Twinlight — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/luckilyonetoo-spec/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/luckilyonetoo-spec/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An entry in the [make.fun](https://make.fun) bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Three gallery pictures, each with a twin that is not quite identical.
Click every change on either picture before the clock runs out: wrong
clicks cost five seconds and a heart, streaks of finds pay bonus points,
and three hints per picture pulse around a difference still hiding.

- **The Reading Nook** — a lamplit corner, a sleeping cat, 7 differences.
- **Harbor at Dusk** — sails, gulls and a lighthouse, 8 differences.
- **The Garden Party** — cake, balloons and one small dog, 9 differences.

Every scene is painted in code on a canvas; the two twins are drawn by the
same painter with a list of differences switched on for the right-hand
picture, so they can only differ exactly where the list says. Sound is
synthesised with WebAudio. No libraries, no network, no build step.

## Play

Serve `game/` with any static file server and open `index.html`, or open
the file directly in a desktop browser.

Keyboard: `1`/`2`/`3` pick a picture, `H` hint, `P` pause, `R` restart,
`M` mute.

## Layout

- `game/` — the playable game (static files, `index.html` at its root).
- `screenshots/` — renders of the game for the dossier.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.

MIT licensed; see `LICENSE`.
