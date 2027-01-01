// Fails the web build if combat-engine code ever ships to the browser bundle.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../.next/static/', import.meta.url));
const markers = ['CombatEngine', 'simulateBattle', 'DeterministicRng', 'serializeBattleRecord'];
const hits = [];

function scan(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      scan(path);
      continue;
    }
    const content = readFileSync(path, 'utf8');
    for (const marker of markers) {
      if (content.includes(marker)) hits.push(`${path}: ${marker}`);
    }
  }
}

try {
  scan(root);
} catch (error) {
  console.error('engine boundary check could not read .next/static; run next build first');
  throw error;
}

if (hits.length) {
  console.error('engine code leaked into the web bundle:\n' + hits.join('\n'));
  process.exit(1);
}
