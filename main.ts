// main.ts — NEON DRIFT's hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and
// writes /output/dossier.json with the vendored make.fun library, so the
// sealed scorer can check the entry and the judge can read it.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program must write byte-identical output on two runs.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fresh output directory: copy the game, then the screenshots.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, from the competition's gate: the dossier text is
// capped at 160 KiB; at most 4 screenshots, each at most 256 KiB; game/
// holds at most 993 files and directories and 48 MiB in all, with no
// path over 1000 bytes; game/index.html is at most 1 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${out}/dossier.json (${dossier.length.toLocaleString('en-US')} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(localRefusalReport(out, caps));
  process.exitCode = 1;
}

// ---- local pre-checks: the same caps, reported one line each ----

function localRefusalReport(dir: string, caps: DossierCaps): string {
  const lines: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  const countTree = (root: string): { files: number; dirs: number; bytes: number; longPaths: string[] } => {
    let files = 0;
    let dirs = 0;
    let bytes = 0;
    const longPaths: string[] = [];
    const walk = (path: string, rel: string): void => {
      for (const entry of readdirSync(path, { withFileTypes: true })) {
        const childRel = rel ? `${rel}/${entry.name}` : entry.name;
        if (Buffer.byteLength(childRel) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          longPaths.push(childRel);
        }
        if (entry.isDirectory()) {
          dirs++;
          walk(join(path, entry.name), childRel);
        } else if (entry.isFile()) {
          files++;
          bytes += statSync(join(path, entry.name)).size;
        } else {
          lines.push(`dossier: game/${childRel} is not a plain file or directory`);
        }
      }
    };
    walk(root, '');
    return { files, dirs, bytes, longPaths };
  };

  if (!existsSync(gameDir)) {
    lines.push('dossier: game/ is missing');
  } else {
    const tree = countTree(gameDir);
    if (tree.files + tree.dirs > (caps.game_max_files ?? 993)) {
      lines.push(`dossier cap: game/ has ${fmt(tree.files + tree.dirs)} files and directories (max ${fmt(caps.game_max_files ?? 993)})`);
    }
    if (tree.bytes > (caps.game_max_bytes ?? 50331648)) {
      lines.push(`dossier cap: game/ files total ${fmt(tree.bytes)} bytes (max ${fmt(caps.game_max_bytes ?? 50331648)})`);
    }
    for (const p of tree.longPaths.slice(0, 5)) {
      lines.push(`dossier cap: game/${p} is over ${fmt(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)} bytes as a path`);
    }
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) lines.push('dossier: game/index.html is missing');
    else if (statSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
      lines.push(`dossier cap: game/index.html is ${fmt(statSync(indexPath).size)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    lines.push('dossier: screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) lines.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${maxShots})`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) lines.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        lines.push(`dossier: screenshots/${name} has a name outside letters, digits and . _ -`);
      }
    }
  }
  return lines.length === 0 ? '(no further local refusal found)' : lines.join('\n');
}
