import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { TEAM_CODE_SET, teamCode } from './team-code.ts';

const shared = (file: string) => JSON.parse(readFileSync(new URL(`../../../packages/shared/data/${file}`, import.meta.url), 'utf8'));
const catalog: { name: string }[] = shared('tft.json').champions;
const pad = (slots: string) => `${slots}${'0'.repeat(30 - slots.length)}`;

describe('team code', () => {
  it('builds the Riot layout: 02, ten 3-char slots, the set suffix', () => {
    assert.equal(teamCode([{ name: 'Ahri' }, { name: 'Zoe' }]), `02${pad('3e9445')}TFTSet19`);
  });

  it('keeps board order and writes a unit named twice once', () => {
    assert.equal(teamCode([{ name: 'Zoe' }, { name: 'Ahri' }, { name: 'Zoe' }]), `02${pad('4453e9')}TFTSet19`);
  });

  it('skips board pieces the planner has no slot for', () => {
    assert.equal(teamCode([{ name: 'Ahri' }, { name: 'Maracas' }, { name: 'Infernal Idol' }]), `02${pad('3e9')}TFTSet19`);
  });

  it('offers no code when a champion is absent from the table', () => {
    assert.equal(teamCode([{ name: 'Ahri' }, { name: 'Not A Champion' }]), null);
    assert.equal(teamCode([{ name: 'Maracas' }]), null);
  });

  it('covers every champion in the live catalog', () => {
    for (const champion of catalog) assert.ok(teamCode([champion]), `no slot for ${champion.name}`);
  });

  it('is the table of the set set.json names', () => {
    assert.equal(TEAM_CODE_SET, shared('set.json').number);
  });
});
