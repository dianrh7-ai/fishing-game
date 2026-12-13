// Mochi's Big Catch — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Node standard library only.

import { buildDossier } from "./vendor/makefun-game.ts";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// Clear only the entries inside the output directory. The directory
// itself may be a mount point in the grader, so it is never removed,
// renamed or chmodded.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  chmodSync(toDir, 0o755);
  const names = readdirSync(fromDir).sort();
  for (const name of names) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
    }
  }
}

for (const part of ["game", "screenshots"]) {
  const source = join(repoRoot, part);
  if (!existsSync(source)) throw new Error(`missing ${part}/ beside main.ts`);
  copyTree(source, join(outputDir, part));
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
});
writeFileSync(join(outputDir, "dossier.json"), dossier, { mode: 0o644 });
console.log(`dossier.json written (${dossier.length} bytes) to ${outputDir}`);
