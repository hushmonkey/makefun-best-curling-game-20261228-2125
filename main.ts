// Entry point for the curling entry: copies game/ and screenshots/ beside this file to /output
// and writes /output/dossier.json, the summary the judge reads, with the vendored make.fun library.
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader container MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { type DossierCaps, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), Buffer.from(dossier));
  console.log('dossier ok ->', join(out, 'dossier.json'));
  process.exit(0);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused:', err.message, 'limit:', (err as any).limit);
  } else {
    console.error('dossier error:', (err as Error).message);
  }
  process.exit(1);
}
