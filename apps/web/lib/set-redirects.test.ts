import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
const tft = JSON.parse(readFileSync(new URL('../../../packages/shared/data/tft.json', import.meta.url), 'utf8')) as Record<
  'champions' | 'traits' | 'items' | 'augments',
  { slug: string }[]
>;
const redirects = JSON.parse(readFileSync(new URL('./set-redirects.json', import.meta.url), 'utf8')) as Record<
  'champions' | 'traits' | 'items' | 'augments',
  Record<string, string>
>;

const sections = ['champions', 'traits', 'items', 'augments'] as const;

describe('set redirect map', () => {
  it('sends every old slug to a page that exists in this catalog', () => {
    for (const section of sections) {
      const live = new Set(tft[section].map((entry) => entry.slug));
      for (const [from, to] of Object.entries(redirects[section])) {
        assert.ok(!live.has(from), `${section}: ${from} is still a live slug`);
        assert.ok(live.has(to), `${section}: ${from} → ${to} is not in the catalog`);
      }
    }
  });
});
