// Garuda Derby — entry program for the make.fun game bounty.
// Copies game/ and screenshots/ into the output dir and writes dossier.json
// with the vendored dossier builder, unchanged.
//
// Grader notes: the program runs as `node /bot/main.ts` with working
// directory `/` (never /bot), on a read-only filesystem. So every repo path
// is resolved from this file's own location, the output dir comes from
// MAKEFUN_OUTPUT_DIR (default /output), and /output itself is never
// removed — it is a mount point the program cannot delete.

import { chmodSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(repoRoot, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The grader reads /output as another user, so every directory it holds
// must be 0755 and every file 0644, whatever the umask is. Copied files
// already arrive world-readable (0444) from the read-only repo; only the
// directories mkdir made and the dossier written below need it set
// explicitly. Never chmod /output itself — it is a mount point.
chmodSync(join(out, 'game'), 0o755);
chmodSync(join(out, 'screenshots'), 0o755);

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
chmodSync(join(out, 'dossier.json'), 0o644);
console.log(`wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
