// Twinlight hand-in program: copies game/ and screenshots/ from this
// repository to /output and writes /output/dossier.json with the kit's
// buildDossier, byte for byte as the gate rebuilds it. Runs twice in the
// grader; both runs must write the same bytes, so everything here is
// sorted, timestamp-free and deterministic. Node 22, standard library only.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir: string = process.env.MAKEFUN_BOT_DIR || dirname(fileURLToPath(import.meta.url));
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the gate holds this bounty to (RULES.txt, "The gate" and
// "The dossier"): dossier text 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1,000 UTF-8 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  const names: string[] = readdirSync(from).sort();
  for (const name of names) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTree(src, dst);
    else copyFileSync(src, dst);
  }
}

function main(): void {
  // /output is a grader mount: clear its contents, never delete it itself.
  mkdirSync(outputDir, { recursive: true });
  for (const name of readdirSync(outputDir)) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }
  copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
  copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));
  // Build the dossier from the handed-in copy, exactly as the gate does.
  const dossier: Uint8Array = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  if (!existsSync(join(outputDir, 'game', 'index.html'))) {
    throw new Error('game/index.html missing from output');
  }
}

main();
