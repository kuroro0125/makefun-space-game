// main.ts — STARWARD ATLAS hand-in program for make.fun.
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// and writes dossier.json with the kit's buildDossier, so the dossier is
// byte-identical to what the scorer computes from the same tree.
//
// Grader constraints honoured here:
//  - The grader runs this as uid 65534 with the repo tree READ-ONLY and
//    /output a root-owned 0777 mount that starts EMPTY. The output dir
//    itself is NEVER deleted (rmSync of it would EPERM and kill the run);
//    only entries INSIDE it are cleared, if any exist.
//  - cpSync preserves the repo's read-only modes, so copied files are
//    normalised to 0644 and directories to 0755, and dossier.json is
//    pinned to 0644 explicitly.
//  - Running twice in a row produces a byte-identical dossier.json:
//    buildDossier is deterministic and no timestamps are written.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

const OUT_DIR: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// Repo root: Node 22 exposes import.meta.dirname; Bun exposes import.meta.dir.
const META = import.meta as unknown as { dirname?: string; dir?: string };
const ROOT: string = META.dirname ?? META.dir ?? new URL('.', import.meta.url).pathname;

/** Remove every entry inside `dir` (never `dir` itself). */
function clearInside(dir: string): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

/** Recursively pin directories to 0755 and files to 0644 under `dir`. */
function normalizeModes(dir: string): void {
  chmodSync(dir, 0o755);
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) normalizeModes(path);
    else chmodSync(path, 0o644);
  }
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  clearInside(OUT_DIR);
  // Copy each payload tree, then normalise modes per file: the game tree
  // recursively, and screenshots file-by-file as well (screenshot bytes are
  // part of the dossier, so a stray read-only mode must never survive).
  const gameSrc = join(ROOT, 'game');
  const gameDst = join(OUT_DIR, 'game');
  cpSync(gameSrc, gameDst, { recursive: true });
  normalizeModes(gameDst);
  const shotsSrc = join(ROOT, 'screenshots');
  if (existsSync(shotsSrc)) {
    const shotsDst = join(OUT_DIR, 'screenshots');
    cpSync(shotsSrc, shotsDst, { recursive: true });
    chmodSync(shotsDst, 0o755);
    for (const name of readdirSync(shotsDst)) {
      const path = join(shotsDst, name);
      if (!statSync(path).isDirectory()) chmodSync(path, 0o644);
    }
  }
  const dossier = buildDossier(OUT_DIR, CAPS);
  const dossierPath = join(OUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
}

main();
