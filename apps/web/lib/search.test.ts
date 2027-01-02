import test from 'node:test';
import assert from 'node:assert/strict';
import { search } from './search.ts';
import { tools } from './tools.ts';
import { messages } from './messages.ts';

test('table pages and tools come back under their own search kinds', () => {
  const shopOdds = search('en', 'shop odds');
  assert.equal(shopOdds[0]?.kind, 'table');
  assert.equal(shopOdds[0]?.href, '/en/tables/shop-odds');

  const gold = search('vi', 'thu nhập vàng');
  assert.equal(gold[0]?.kind, 'table');
  assert.equal(gold[0]?.href, '/vi/tables/gold-income');

  // The tables hub leads when the reader types its nav name, ahead of near matches
  // (accent-folded "Bảng" also matches augments named "Băng …").
  for (const query of ['bảng', 'bảng cơ chế']) {
    const hub = search('vi', query)[0];
    assert.equal(hub?.kind, 'table');
    assert.equal(hub?.href, '/vi/tables');
  }
  assert.equal(search('en', 'tables')[0]?.href, '/en/tables');

  // The Set 19 loot snapshot renamed this page; its translation must reach the catalog.
  const rewards = search('vi', 'True Damage Rewards').find((result) => result.href === '/vi/tables/true-damage-cashouts');
  assert.equal(rewards?.name, 'Phần Thưởng True Damage');

  // Table contents lead to their page, not to a synthetic row result.
  const card = search('en', 'Heartsteel Prismatic Tour').find((result) => result.href === '/en/tables/prismatic-tours');
  assert.equal(card?.kind, 'table');

  // A table named for the query sorts ahead of entities with the same words, and
  // unrelated tables merely mentioning it in their rows stay out.
  for (const lang of ['vi', 'en'] as const) {
    const results = search(lang, 'true damage');
    assert.equal(results[0]?.href, `/${lang}/tables/true-damage-cashouts`);
    assert.deepEqual(
      results.filter((result) => result.kind === 'table').map((result) => result.href),
      [`/${lang}/tables/true-damage-cashouts`],
    );
  }

  const builder = search('en', 'team builder');
  assert.equal(builder[0]?.kind, 'tool');
  assert.equal(builder[0]?.href, '/en/builder');

  assert.ok(search('en', 'tools').some((result) => result.kind === 'tool'));
  assert.ok(search('vi', 'bảng').some((result) => result.kind === 'table'));

  // On an equal name match, a table page sorts ahead of an augment with the same name.
  const warpath = search('en', 'warpath');
  assert.equal(warpath[0]?.kind, 'table');
  assert.equal(warpath[0]?.href, '/en/tables/warpath');

  assert.equal(messages.en.nav.searchKinds.table, 'Tables');
  assert.equal(messages.en.nav.searchKinds.tool, 'Tools');
  assert.equal(messages.vi.nav.searchKinds.table, 'Bảng');
  assert.equal(messages.vi.nav.searchKinds.tool, 'Công cụ');
});

test('item searches also link to that item in best-in-slot', () => {
  const en = search('en', "Gambler's Blade");
  const enSlot = en.find((result) => result.kind === 'bestInSlot');
  assert.ok(enSlot, 'expected a best-in-slot result for an artifact');
  assert.equal(enSlot.href, '/en/best-in-slot?view=equip&equip=artifact&sort=rating&cost=all&heroType=all&q=Gambler%27s+Blade');
  assert.equal(enSlot.name, "Gambler's Blade");
  assert.ok(enSlot.preview?.length && enSlot.preview.length <= 4);
  assert.deepEqual(enSlot.preview?.map((unit) => unit.grade), ['S+', 'S', 'S', 'S']);
  assert.ok(enSlot.preview?.[0]?.icon);

  const vi = search('vi', 'Kiếm Của Tay Bạc');
  const viSlot = vi.find((result) => result.kind === 'bestInSlot');
  assert.ok(viSlot, 'expected a best-in-slot result for the Vietnamese item name');
  assert.match(viSlot.href, /^\/vi\/best-in-slot\?view=equip&equip=artifact&sort=rating&cost=all&heroType=all&q=/);

  assert.ok(!search('en', 'B.F. Sword').some((result) => result.kind === 'bestInSlot'), 'components have no best-in-slot page');
});

test('augment searches also surface comps that take the augment', () => {
  const en = search('en', 'Trade Sector');
  assert.ok(en.some((result) => result.kind === 'augment' && result.name === 'Trade Sector'));
  for (const slug of ['renegade-qiyana-reroll', 'k-da-ahri-akali-kai-sa', 'lulu-ashe-reroll', 'renekton-ashe-jax']) {
    assert.ok(
      en.some((result) => result.kind === 'comp' && result.href === `/en/tierlist/comps/${slug}`),
      `expected comp ${slug} for Trade Sector`,
    );
  }

  const vi = search('vi', 'Khu Giao Dịch');
  assert.ok(vi.some((result) => result.kind === 'comp' && result.href === '/vi/tierlist/comps/renegade-qiyana-reroll'));
});

test('every tool in the nav registry is searchable', () => {
  for (const tool of tools) {
    for (const lang of ['en', 'vi'] as const) {
      const label = messages[lang].nav[tool.label];
      const hit = search(lang, label).find((result) => result.kind === 'tool' && result.href === `/${lang}${tool.href}`);
      assert.ok(hit, `${lang} search should find tool ${tool.id} by "${label}"`);
    }
  }
});
