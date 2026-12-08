// MetaTFT's PBE data is the first source with Set 19 strings in Vietnamese (Riot's own client
// files still stop at set 18) and the only source with PBE comp stats. This script does both jobs
// in one fetch pass:
//
//   1. merges the Vietnamese names/descriptions into packages/shared/data/set19.json, next to the
//      fields `scrape-set-update.mjs` writes — run that one first, this one last, because it
//      overrides the set-18 guesses with set-19 text;
//   2. writes packages/shared/data/set19-comps.json from the PBE comp clusters, enriches matched
//      comps with public TFT Academy Set 19 augments/tips/stages, and downloads the art they use.
//
// Run from apps/web: node scripts/scrape-metatft-pbe.mjs

import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = dirname(dirname(fileURLToPath(import.meta.url)));
const DATA = join(APP, '../../packages/shared/data/set19.json');
const COMPS = join(APP, '../../packages/shared/data/set19-comps.json');
const ITEM_DIR = join(APP, 'public/tft/set19/items');
const LOOKUP = (locale) => `https://data.metatft.com/lookups/TFTSet19_latest_${locale}.json`;
const API = 'https://api-hc.metatft.com/tft-comps-api';
const ACADEMY_API = 'https://tftacademy.com/api/tierlist/comps?set=19';
const ACADEMY_PAGE = 'https://tftacademy.com/tierlist/comps/set19';
const CDN_ITEM = (icon) => `https://cdn.metatft.com/file/metatft/items/${icon.toLowerCase()}.png`;
const CDN_AUGMENT = (apiName) => `https://cdn.metatft.com/file/metatft/augments/${apiName.toLowerCase()}.png`;
const AUGMENT_DIR = join(APP, 'public/tft/set19/augments');
// The Mystical Instrument units (Bongos, Maracas, …) are board slots, not champions, so the reveal
// page has no art for them and the comp board would show two initials in a hex.
const CDN_UNIT = (apiName) => `https://cdn.metatft.com/file/metatft/champions/${apiName.toLowerCase()}.png`;
const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' };

const getJson = async (url) => {
  const response = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90_000) });
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  return response.json();
};

// Descriptions carry `<TFTCurveTable row="X" [column="N"] [format="..."]/>` where a number belongs.
// The curve values are stage keyed (`[[stage, value], ...]`); `column` names the stage and its
// absence means the number does not change. Semantics below were checked against the English text
// on the reveal page, which spells the same numbers out (0.25 → "25%", 1.3 → "30%", 0.89 → "11%").
const PERCENT = (value) => `${Math.round(value * 100)}%`;
const FORMATS = {
  percent: PERCENT,
  Percent: PERCENT,
  p: PERCENT,
  percentMinusOne: (value) => PERCENT(value - 1),
  invertedPercent: (value) => PERCENT(1 - value),
};

function resolveDesc(desc, curveValues) {
  return desc
    .replace(/<TFTCurveTable([^>]*)\/>/g, (_, attrs) => {
      const attr = (name) => (attrs.match(new RegExp(`${name}="([^"]*)"`)) || [])[1];
      const row = attr('row');
      const values = curveValues?.[row];
      if (!values?.length) return '\u0000';
      const column = attr('column');
      // A row whose value changes with the stage cannot be written into a sentence that does not
      // say which stage (Boy Band's "2/2/9/9 clones"): the English text stays instead.
      if (!column && new Set(values.map(([, value]) => value)).size > 1) return '\u0000';
      const want = Number(column ?? 0) || 0;
      let picked = values[0][1];
      for (const [key, value] of values) if (key <= want) picked = value;
      const format = FORMATS[attr('format')];
      return format ? format(picked) : String(Math.round(picked * 100) / 100);
    })
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?[A-Za-z][^>]*>|<\/>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// A description that keeps a tag we cannot resolve is worse than the English one, so both are
// rejected the same way.
const usable = (text) => Boolean(text) && !text.includes('<') && !text.includes('\u0000');
const norm = (value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

async function mapConcurrency(items, worker, concurrency = 8) {
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await worker(items[index], index);
    }
  }));
}

async function download(url, target) {
  let response;
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30_000) });
      if (response.ok) break;
      lastError = new Error(`${response.status} for ${url}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
  if (!response?.ok) throw lastError;
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
}

const [vi, en, scraped, academy, live] = await Promise.all([
  getJson(LOOKUP('vi_vn')),
  getJson(LOOKUP('en_us')),
  readFile(DATA, 'utf8').then(JSON.parse),
  getJson(ACADEMY_API),
  readFile(join(APP, '../../packages/shared/data/tft.json'), 'utf8').then(JSON.parse),
]);
const academyGuides = (academy.guides ?? []).filter((guide) => guide.isPublic && Number(guide.set) === 19);
if (academyGuides.length < 20) throw new Error(`tftacademy returned only ${academyGuides.length} public Set 19 guides`);
const enUnits = new Map(en.units.map((unit) => [unit.apiName, unit]));
const enTraits = new Map(en.traits.map((trait) => [trait.apiName, trait]));
const enUnitByIcon = new Map(en.units.map((unit) => [norm(unit.apiName), unit]));
const enTraitByIcon = new Map(en.traits.map((trait) => [norm(trait.apiName), trait]));

// MetaTFT keys units and traits by API name and ships the English name beside the localised one,
// so every join below is a name join on `en_name`; the localised `name` can be Vietnamese even in
// the English file (Wukong arrives as "Ngộ Không").
const viTraitByName = new Map(vi.traits.filter((trait) => trait.en_name).map((trait) => [trait.en_name, trait]));
const viTraitByApi = new Map(vi.traits.map((trait) => [trait.apiName, trait]));
const viUnitByName = new Map(vi.units.map((unit) => [unit.en_name, unit]));
const viUnitByApi = new Map(vi.units.map((unit) => [unit.apiName, unit]));
const viAugmentByName = new Map(vi.augments.filter((augment) => augment.en_name).map((augment) => [augment.en_name, augment]));
const viAugmentByApi = new Map(vi.augments.map((augment) => [augment.apiName, augment]));
const viItemByApi = new Map(vi.items.map((item) => [item.apiName, item]));
const liveItemByName = new Map((live.items ?? []).map((item) => [norm(item.name), item]));
const augmentRarity = { Silver: 1, Gold: 2, Prismatic: 3 };
const existingAugments = new Set(scraped.augments.map((augment) => augment.name));
const addedAugments = [];
for (const meta of en.augments) {
  const name = meta.en_name ?? meta.name;
  if (!name || existingAugments.has(name)) continue;
  const desc = resolveDesc(meta.desc ?? '', meta.curveValues);
  if (!usable(desc) || !augmentRarity[meta.rarity]) continue;
  const file = `${meta.apiName.toLowerCase()}.png`;
  scraped.augments.push({
    apiName: meta.apiName,
    name,
    desc,
    rarity: augmentRarity[meta.rarity],
    icon: { url: CDN_AUGMENT(meta.apiName), file },
  });
  addedAugments.push(scraped.augments.at(-1));
  existingAugments.add(name);
}

const keep = (meta, current) => (meta && meta !== '' ? meta : (current ?? null));
const stats = { traitName: 0, traitDesc: 0, unitName: 0, abilityName: 0, augmentName: 0, augmentDesc: 0, fallbacks: [] };

for (const trait of scraped.traits) {
  const iconKey = norm(trait.icon?.split('/').pop()?.replace(/\.[^.]+$/, ''));
  const english = enTraitByIcon.get(iconKey);
  const meta = english ? viTraitByApi.get(english.apiName) : viTraitByName.get(trait.name);
  if (!meta) continue;
  if (english) trait.apiName = english.apiName;
  // An untranslated string in this source is the English one again, so the value the set-18 merge
  // already found (same English name, same English description) is the better fallback.
  if (meta.name !== meta.en_name) {
    trait.nameVi = meta.name;
    stats.traitName++;
  }
  const desc = resolveDesc(meta.desc ?? '', meta.curveValues);
  const translated = meta.desc !== (enTraits.get(meta.apiName)?.desc ?? '');
  if (translated && usable(desc)) trait.descVi = desc;
  if (trait.descVi) stats.traitDesc++;
}

for (const champion of scraped.champions) {
  const iconKey = norm(champion.icon?.split('/').pop()?.replace(/\.[^.]+$/, ''));
  const english = enUnitByIcon.get(iconKey);
  const meta = english ? viUnitByApi.get(english.apiName) : viUnitByName.get(champion.name);
  if (!meta) continue;
  if (english) champion.apiName = english.apiName;
  champion.unlock = english?.unlock
    ? {
        en: english.unlock.manual_conditions ?? '',
        vi: meta.unlock?.manual_conditions ?? english.unlock.manual_conditions ?? '',
        levelRequired: meta.unlock?.levelRequired ?? english.unlock.levelRequired ?? null,
      }
    : null;
  if (meta.name !== meta.en_name) {
    champion.nameVi = meta.name;
    stats.unitName++;
  }
  // The reveal page and the game disagree on a few ability names (Elise: "Cocoon" there, "Bite
  // Marks" in the client) and the description numbers come from the reveal page, so only the
  // localised name is taken here and the scraped text stays the source of the numbers.
  const englishAbility = enUnits.get(meta.apiName)?.ability?.name;
  const viAbility = meta.ability?.name;
  if (viAbility && viAbility !== englishAbility) {
    champion.ability.nameVi = viAbility;
    stats.abilityName++;
  }
  champion.traitsVi = champion.traits.map((trait) => {
    const translated = viTraitByName.get(trait);
    return translated && translated.name !== translated.en_name ? translated.name : null;
  });
  if (!champion.traitsVi.some(Boolean)) champion.traitsVi = null;
}

const enAugments = new Map(en.augments.map((augment) => [augment.en_name, augment]));
const enAugmentByApi = new Map(en.augments.map((augment) => [augment.apiName, augment]));
// The reveal page ships tier variants under one display name ("Blind Box" at 5, 8 and 11 gold), and
// both lookups do the same, so a name join would hand the 11-gold card the 5-gold card's Vietnamese
// sentence. A name that spells more than one card gets no translation at all.
const sharedNames = new Set(scraped.augments.map((augment) => augment.name).filter((name, index, names) => names.indexOf(name) !== index));
for (const augment of scraped.augments) {
  const meta = viAugmentByName.get(augment.name);
  if (meta) augment.apiName = meta.apiName;
  if (!meta || sharedNames.has(augment.name)) {
    const candidates = en.augments.filter((entry) => (entry.en_name ?? entry.name) === augment.name && augmentRarity[entry.rarity] === augment.rarity);
    if (candidates.length === 1) augment.apiName = candidates[0].apiName;
    stats.fallbacks.push(augment.name);
    continue;
  }
  if (meta.name !== meta.en_name) augment.nameVi = meta.name;
  const desc = resolveDesc(meta.desc ?? '', meta.curveValues);
  const translated = meta.desc !== (enAugments.get(augment.name)?.desc ?? '');
  if (translated && usable(desc)) augment.descVi = desc;
  else if (translated) stats.fallbacks.push(augment.name);
}

const viEncounterByApi = new Map(vi.encounters.map((encounter) => [encounter.apiName, encounter]));
scraped.items = en.items.map((item) => {
  const localized = viItemByApi.get(item.apiName);
  const desc = resolveDesc(item.desc ?? '', item.curveValues);
  const viDesc = resolveDesc(localized?.desc ?? '', localized?.curveValues);
  return {
    apiName: item.apiName,
    name: item.en_name ?? item.name,
    nameVi: localized?.name && localized.name !== (item.en_name ?? item.name) ? localized.name : null,
    desc,
    descVi: localized?.desc && localized.desc !== item.desc && usable(viDesc) ? viDesc : null,
    icon: item.icon ? `/tft/set19/items/${item.icon.toLowerCase()}.png` : null,
    composition: item.composition ?? [],
    tags: item.tags ?? [],
  };
});
scraped.encounters = en.encounters.map((encounter) => {
  const localized = viEncounterByApi.get(encounter.apiName);
  return {
    apiName: encounter.apiName,
    name: encounter.en_name ?? encounter.name,
    nameVi: localized?.name && localized.name !== (encounter.en_name ?? encounter.name) ? localized.name : null,
    desc: resolveDesc(encounter.desc ?? '', encounter.curveValues),
    descVi: localized?.desc && localized.desc !== encounter.desc ? resolveDesc(localized.desc, localized.curveValues) : null,
    postSpawnDesc: encounter.postSpawnDesc ?? null,
    icon: null,
    tags: encounter.tags ?? [],
  };
});
scraped.lookupSource = { provider: 'MetaTFT', ...en._metadata };

await mkdir(AUGMENT_DIR, { recursive: true });
for (const augment of addedAugments) {
  const response = await fetch(augment.icon.url, { headers: UA, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    augment.icon = null;
    continue;
  }
  await writeFile(join(AUGMENT_DIR, augment.icon.file), Buffer.from(await response.arrayBuffer()));
  augment.icon = `/tft/set19/augments/${augment.icon.file}`;
}

await mkdir(ITEM_DIR, { recursive: true });
await mapConcurrency(scraped.items, async (item) => {
  if (!item.icon) return;
  const target = join(ITEM_DIR, item.icon.split('/').pop());
  const exists = await access(target).then(() => true, () => false);
  if (exists) return;
  try {
    await download(`https://cdn.metatft.com/file/metatft/items/${item.icon.split('/').pop().replace(/\.png$/, '')}`, target);
  } catch {
    item.icon = liveItemByName.get(norm(item.name))?.icon ?? null;
  }
});

await writeFile(DATA, `${JSON.stringify(scraped, null, 2)}\n`);

// --- comps ---------------------------------------------------------------------------------------

const [clusterId, clusterInfo, compsStats] = await Promise.all([
  getJson(`${API}/latest_cluster_id?tft_set=TFTSet19`),
  getJson(`${API}/latest_cluster_info?tft_set=TFTSet19`),
  getJson(`${API}/comps_stats?tft_set=TFTSet19`),
]);
const clusterEntries = clusterInfo.cluster_info.cluster_details.clusters;
const clusters = clusterEntries.map((entry) => entry.Cluster);
const clusterById = new Map(clusterEntries.map((entry) => [entry.Cluster, entry]));

const totalGames = compsStats.results.find((r) => r.cluster === '')?.places[0] || 1;
const statsByCluster = new Map();
for (const r of compsStats.results) {
  if (!r.cluster) continue;
  let placeSum = 0;
  let count = 0;
  let top4 = 0;
  let win = 0;
  r.places.forEach((c, idx) => {
    if (idx < 8) {
      if (idx < 4) top4 += c;
      if (idx === 0) win += c;
      placeSum += (idx + 1) * c;
      count += c;
    }
  });
  const avg = count ? placeSum / count : 0;
  statsByCluster.set(Number(r.cluster), {
    count,
    avg: Number(avg.toFixed(2)),
    winRate: Number(((win / count) * 100).toFixed(1)),
    top4Rate: Number(((top4 / count) * 100).toFixed(1)),
    pickRate: Number(((count / totalGames) * 100).toFixed(2)),
    places: r.places.slice(0, 8),
  });
}

const details = [];
for (let index = 0; index < clusters.length; index += 6) {
  const batch = clusters.slice(index, index + 6);
  details.push(...(await Promise.all(batch.map((comp) => getJson(`${API}/comp_details?comp=${comp}&cluster_id=${clusterId.cluster_id}&tft_set=TFTSet19`)))));
}

const championByName = new Map(scraped.champions.map((champion) => [champion.name, champion]));
const traitStyle = (trait) => {
  const label = viTraitByName.get(trait);
  return label ? label.name : trait;
};
const itemEntry = (api) => {
  const item = viItemByApi.get(api);
  if (!item) return null;
  return {
    name: item.en_name ?? item.name,
    nameVi: item.name,
    icon: `/tft/set19/items/${item.icon.toLowerCase()}.png`,
  };
};
const scrapedAugmentByName = new Map(scraped.augments.map((augment) => [augment.name, augment]));
const augmentEntry = (api) => {
  const meta = viAugmentByApi.get(api) ?? enAugmentByApi.get(api);
  if (!meta) return null;
  const name = meta.en_name ?? meta.name;
  const local = scrapedAugmentByName.get(name);
  return {
    api,
    name,
    nameVi: local?.nameVi ?? (meta.name !== name ? meta.name : null),
    icon: local?.icon ?? null,
  };
};
const enNameByApi = new Map([...en.units, ...en.traits, ...en.augments].map((entry) => [entry.apiName, entry.en_name ?? entry.name]));
const viNameByApi = new Map([...vi.units, ...vi.traits, ...vi.augments].map((entry) => [entry.apiName, entry.name]));
const compName = (cluster, names) => {
  const raw = cluster?.name_string || cluster?.name?.map((entry) => entry.name).join(', ') || '';
  return raw.split(/,\s*/).map((api) => names.get(api) ?? api).filter(Boolean).join(' ');
};

const comps = details.map(({ results: comp }) => {
  // Boards live in `options` keyed by level; the deepest level with games is the finished comp.
  // `unit_stats` cannot be used for the board: it lists every unit that ever touched the comp.
  // The level the comp is finished at most often — not the deepest one, because the handful of
  // level 10 boards would turn every card into a ten-unit wall.
  const levels = Object.keys(comp.options ?? {})
    .map(Number)
    .filter((level) => comp.options[level]?.length);
  const gamesAt = (level) => comp.options[level].reduce((sum, entry) => sum + entry.count, 0);
  const level = levels.reduce((best, entry) => (gamesAt(entry) > gamesAt(best) ? entry : best));
  const board = comp.options[level].reduce((best, entry) => (entry.count > best.count ? entry : best));
  const units = board.units_list.split('&').map((api) => vi.units.find((unit) => unit.apiName === api)).filter(Boolean);

  // One build per unit keeps the card readable: the most played three-item build for each unit of
  // this board, and nothing for the units that never carry. Every unit has a best build (a 0.3%
  // one is noise), so only the three most built units on this board show their items.
  const buildsByUnit = new Map();
  for (const build of comp.builds ?? []) {
    if (build.num_items !== 3) continue;
    const current = buildsByUnit.get(build.unit);
    if (!current || build.count > current.count) buildsByUnit.set(build.unit, build);
  }
  const carrierList = units
    .map((unit) => buildsByUnit.get(unit.apiName))
    .filter(Boolean)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((build) => build.unit);

  // Positioning keys reuse the set-18 api name for a champion whose model carried over
  // (DA_Kobuko19 on the board, DA_18_Kobuko in `positioning`), so try the direct key then the
  // two alias shapes. cell_1..28 in Riot engine runs back-to-front (cell 1 = backline left).
  // MetaTFT maps engine cells to board display (row 0 = frontline at top) via 27 - ((1 + m) * 7 - g).
  const posUnits = comp.positioning?.units ?? {};
  const positionsOf = (api) => {
    const base = api.replace(/^DA_/, '').replace(/19$/, '');
    return (posUnits[api] ?? posUnits[`DA_18_${base}`] ?? posUnits[`DA_${base}18`])?.positions ?? [];
  };
  // Every unit's single most-played cell clusters tanks on the same front hex, so claim cells in
  // order of how strongly each unit owns its top cell and fall back to that unit's next real
  // position when the cell is taken. The board then spreads the way players actually place it.
  const taken = new Set();
  const placement = new Map();
  const byPreference = [...units].sort((a, b) => (positionsOf(b.apiName)[0]?.count ?? 0) - (positionsOf(a.apiName)[0]?.count ?? 0));
  for (const unit of byPreference) {
    for (const pos of positionsOf(unit.apiName)) {
      const f = Number(pos.cell.replace('cell_', ''));
      const m = Math.floor((f - 1) / 7);
      const g = ((f - 1) % 7) + 1;
      const posIndex = 27 - ((1 + m) * 7 - g);
      if (taken.has(posIndex)) continue;
      taken.add(posIndex);
      placement.set(unit.apiName, { row: Math.floor(posIndex / 7), col: posIndex % 7, hexCell: pos.cell });
      break;
    }
    if (!placement.has(unit.apiName)) placement.set(unit.apiName, { row: null, col: null, hexCell: null });
  }
  const cellOf = (api) => placement.get(api) ?? { row: null, col: null, hexCell: null };

  // The star level a unit is most often played at, from the tier distribution MetaTFT keeps per
  // unit. A unit with no stats (never built) gets no star plate rather than a guessed one.
  const statsByUnit = new Map((comp.unit_stats ?? []).map((entry) => [entry.unit, entry]));
  const starsOf = (api) => {
    const tiers = statsByUnit.get(api)?.tiers ?? [];
    if (!tiers.length) return null;
    const topTier = tiers.reduce((best, tier) => (tier.pcnt > best.pcnt ? tier : best)).tier;
    return topTier >= 3 ? topTier : null;
  };

  // Early board: the level with the most games, then its most played unit list. Early lists name
  // carried-over champions by their set-18 api, so resolve through the same alias the board uses.
  const lookupUnit = (api) => {
    const direct = vi.units.find((unit) => unit.apiName === api);
    if (direct) return direct;
    const base = api.replace(/^DA_18_/, '').replace(/^DA_/, '').replace(/1[89]$/, '').replace(/_.*$/, '');
    return vi.units.find((unit) => unit.apiName === `DA_${base}19`);
  };
  const earlyLevels = Object.keys(comp.early_options ?? {}).map(Number).filter((level) => comp.early_options[level]?.length);
  let early = [];
  let earlyLevel = null;
  if (earlyLevels.length) {
    const gamesAtEarly = (level) => comp.early_options[level].reduce((sum, entry) => sum + entry.count, 0);
    earlyLevel = earlyLevels.reduce((best, entry) => (gamesAtEarly(entry) > gamesAtEarly(best) ? entry : best));
    const best = comp.early_options[earlyLevel].reduce((best, entry) => (entry.count > best.count ? entry : best));
    early = best.unit_list.split('&').map(lookupUnit).filter(Boolean).map((unit) => ({
      api: unit.apiName,
      name: unit.en_name,
      nameVi: unit.name !== unit.en_name ? unit.name : null,
      cost: unit.cost,
      icon: championByName.get(unit.en_name)?.icon ?? null,
      locked: Boolean(unit.unlock),
      unlockLabel: unit.unlock?.manual_conditions ?? null,
    }));
  }

  // Level by stage: the level most games are at when that stage begins, which is the curve a
  // player reads as "hit 6 at 3-2, 8 at 4-2". Pre-game rows (empty stage) are dropped.
  const byStage = new Map();
  for (const entry of comp.levels ?? []) {
    if (!entry.stage) continue;
    const current = byStage.get(entry.stage);
    if (!current || entry.count > current.count) byStage.set(entry.stage, entry);
  }
  const curve = [...byStage.entries()].sort((a, b) => Number(a[0]) - Number(b[0])).map(([stage, entry]) => ({ stage, level: entry.level }));

  // Matchups: the comps this one places best / worst against. `against` is a cluster id the page
  // resolves back to a comp title; self and identical boards (similarity 1) are not matchups.
  const counters = (comp.counters ?? [])
    .filter((entry) => entry.against !== Number(comp.cluster) && entry.similarity < 1)
    .sort((a, b) => Math.abs(b.place_change) - Math.abs(a.place_change))
    .slice(0, 6)
    .map((entry) => ({ against: entry.against, placeChange: entry.place_change }));

  // `traits_list` names each trait with its breakpoint tier ("..._3"), not its unit count, so the
  // count players recognise ("K/DA 8") is counted off the board instead.
  const traitCounts = new Map();
  for (const unit of units) for (const api of unit.traitApiNames ?? []) traitCounts.set(api, (traitCounts.get(api) ?? 0) + 1);

  const traits = board.traits_list
    .split('&')
    .map((entry) => {
      const tier = Number(entry.split('_').at(-1));
      const api = entry.slice(0, entry.lastIndexOf('_'));
      const meta = vi.traits.find((trait) => trait.apiName === api);
      if (!meta?.en_name || !Number.isFinite(tier)) return null;
      return {
        name: meta.en_name,
        nameVi: meta.name !== meta.en_name ? meta.name : null,
        tier,
        count: traitCounts.get(api) ?? 0,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.tier - a.tier || b.count - a.count);

  // A trait sitting at one unit is not active; those are the solo artist traits every champion
  // carries, and they bury the breakpoints the comp actually hits.
  const active = traits.filter((trait) => trait.count >= 2);

  const stat = statsByCluster.get(Number(comp.cluster));
  const avg = stat?.avg ?? Number(comp.overall.avg.toFixed(2));

  return {
    id: Number(comp.cluster),
    name: compName(clusterById.get(Number(comp.cluster)), enNameByApi),
    nameVi: compName(clusterById.get(Number(comp.cluster)), viNameByApi),
    nameString: clusterById.get(Number(comp.cluster))?.name_string ?? null,
    level,
    count: stat?.count ?? comp.overall.count,
    avg,
    winRate: stat?.winRate ?? null,
    top4Rate: stat?.top4Rate ?? null,
    pickRate: stat?.pickRate ?? null,
    places: stat?.places ?? null,
    traits: active.length ? active : traits,
    carry: carrierList[0] ?? null,
    carriers: carrierList,
    earlyLevel,
    early,
    curve,
    counters,
    augments: [],
    augmentTypes: [],
    tips: '',
    stages: [],
    academy: null,
    units: units.map((unit) => ({
      api: unit.apiName,
      name: unit.en_name,
      nameVi: unit.name !== unit.en_name ? unit.name : null,
      cost: unit.cost,
      icon: championByName.get(unit.en_name)?.icon ?? null,
      locked: Boolean(unit.unlock),
      unlockLabel: unit.unlock?.manual_conditions ?? null,
      ...cellOf(unit.apiName),
      stars: starsOf(unit.apiName),
      items: (buildsByUnit.get(unit.apiName)?.buildName ?? []).map(itemEntry).filter(Boolean),
    })),
  };
});

comps.sort((a, b) => a.avg - b.avg || b.count - a.count);

const sortedAvgs = comps.map((comp) => comp.avg).sort((a, b) => a - b);
const cutAt = (share) => sortedAvgs[Math.min(sortedAvgs.length - 1, Math.floor(sortedAvgs.length * share))];
const cuts = { S: cutAt(0.1), A: cutAt(0.3), B: cutAt(0.6), C: cutAt(0.85) };
for (const comp of comps) {
  comp.tier = comp.avg <= cuts.S ? 'S' : comp.avg <= cuts.A ? 'A' : comp.avg <= cuts.B ? 'B' : comp.avg <= cuts.C ? 'C' : 'D';
}

const academyCandidates = [];
for (const comp of comps) {
  const board = new Set(comp.units.map((unit) => unit.api));
  for (const guide of academyGuides) {
    if (guide.mainChampion?.apiName !== comp.carry) continue;
    const guideBoard = new Set((guide.finalComp ?? []).map((unit) => unit.apiName));
    const shared = [...board].filter((api) => guideBoard.has(api)).length;
    const union = new Set([...board, ...guideBoard]).size;
    const score = union ? shared / union : 0;
    if (score >= 0.6) academyCandidates.push({ comp, guide, score, shared });
  }
}
academyCandidates.sort((a, b) => b.score - a.score || b.shared - a.shared);
const usedComps = new Set();
const usedGuides = new Set();
const difficultyByAcademy = { EASY: 1, MEDIUM: 2, HARD: 3 };
let academyMatches = 0;
for (const candidate of academyCandidates) {
  const { comp, guide, score, shared } = candidate;
  if (usedComps.has(comp.id) || usedGuides.has(guide.compSlug)) continue;
  usedComps.add(comp.id);
  usedGuides.add(guide.compSlug);
  const url = `${ACADEMY_PAGE.replace(/\/set19$/, '')}/${guide.compSlug}`;
  comp.augments = (guide.augments ?? []).filter((augment) => !augment.disabled).map((augment) => augmentEntry(augment.apiName)).filter(Boolean);
  comp.augmentTypes = (guide.augmentTypes ?? []).map(String);
  comp.stages = (guide.tips ?? []).filter((tip) => tip.stage && tip.tip).map((tip) => ({ stage: String(tip.stage), text: String(tip.tip) }));
  comp.tips = [String(guide.augmentsTip ?? '').trim(), `TFT Academy: ${url}`].filter(Boolean).join('\n\n');
  comp.academy = {
    slug: guide.compSlug,
    title: guide.metaTitle || guide.title || guide.compSlug,
    url,
    tier: guide.tier || null,
    style: guide.style || null,
    difficulty: difficultyByAcademy[guide.difficulty] ?? null,
    updated: guide.updated || null,
    match: { score: Number(score.toFixed(3)), sharedUnits: shared },
  };
  academyMatches += 1;
}

// Self-check: a cluster whose board failed to parse produces an empty unit list, which would look
// like a legitimately tiny comp on the page.
const problems = [];
if (comps.length < 30) problems.push(`comps: ${comps.length} < 30`);
for (const comp of comps) {
  if (comp.units.length < 5) problems.push(`comp ${comp.id}: ${comp.units.length} units`);
  if (!comp.traits.length) problems.push(`comp ${comp.id}: no traits`);
  if (!comp.name || !comp.nameVi || /\b(?:DA_|TFT)/.test(comp.name) || /\b(?:DA_|TFT)/.test(comp.nameVi)) {
    problems.push(`comp ${comp.id}: missing localized MetaTFT name`);
  }
}
if (problems.length) throw new Error(problems.join('\n'));

const CHAMPION_DIR = join(APP, 'public/tft/set19/champions');
await mkdir(CHAMPION_DIR, { recursive: true });
for (const [apiName, units] of Map.groupBy(comps.flatMap((comp) => comp.units).filter((unit) => !unit.icon), (unit) => unit.api)) {
  if (!apiName) continue;
  const file = `${apiName.toLowerCase()}.png`;
  const response = await fetch(CDN_UNIT(apiName), { headers: UA, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) continue;
  await writeFile(join(CHAMPION_DIR, file), Buffer.from(await response.arrayBuffer()));
  for (const unit of units) unit.icon = `/tft/set19/champions/${file}`;
}

const updated = new Date(Math.max(clusterId.updated, compsStats.updated, ...details.map((detail) => detail.updated ?? 0))).toISOString();
const fetchedAt = new Date().toISOString();
await writeFile(COMPS, `${JSON.stringify({
  cluster: clusterId.cluster_id,
  updated,
  fetchedAt,
  queue: 'pbe',
  source: { primary: 'MetaTFT', editorial: 'TFT Academy', editorialUrl: ACADEMY_PAGE },
  comps,
}, null, 2)}\n`);

await mkdir(ITEM_DIR, { recursive: true });
const icons = new Set(comps.flatMap((comp) => comp.units.flatMap((unit) => unit.items.map((item) => item.icon.split('/').pop()))));
let downloaded = 0;
const failed = [];
for (const file of icons) {
  const target = join(ITEM_DIR, file);
  const exists = await access(target).then(() => true, () => false);
  if (exists) continue;
  const response = await fetch(CDN_ITEM(file.replace(/\.png$/, '')), { headers: UA, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    failed.push(file);
    continue;
  }
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
  downloaded++;
}

const count = (rows, field) => rows.filter((row) => (field.includes('.') ? field.split('.').reduce((value, key) => value?.[key], row) : row[field])).length;
console.log(
  [
    `champions ${scraped.champions.length} · traits ${scraped.traits.length} · augments ${scraped.augments.length}`,
    `catalog: ${scraped.items.length} items · ${scraped.encounters.length} encounters · ${scraped.champions.filter((champion) => champion.unlock).length} unlockable champions`,
    `VI: trait names ${count(scraped.traits, 'nameVi')}, trait descs ${count(scraped.traits, 'descVi')}, unit names ${count(scraped.champions, 'nameVi')}, ability names ${count(scraped.champions, 'ability.nameVi')}, augment names ${count(scraped.augments, 'nameVi')}, augment descs ${count(scraped.augments, 'descVi')}`,
    `comps ${comps.length} (id ${clusterId.cluster_id}, ${comps[0].count}..${comps.at(-1).count} games)`,
    `TFT Academy: ${academyMatches}/${comps.length} comps matched from ${academyGuides.length} public guides`,
    `item icons: ${icons.size} referenced, ${downloaded} downloaded${failed.length ? `, ${failed.length} missing (${failed.slice(0, 4).join(', ')})` : ''}`,
    `left in English: ${[...new Set(stats.fallbacks)].slice(0, 8).join(', ')}${stats.fallbacks.length > 8 ? '…' : ''}`,
  ].join('\n'),
);
