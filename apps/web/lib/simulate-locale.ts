import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from './i18n.ts';

export type SimTraitLevel = { n: number; text: string };

export type SimLocale = {
  lang: Lang;
  traitName: Record<string, string>;
  traitDesc: Record<string, string>;
  traitLevels: Record<string, SimTraitLevel[]>;
  itemName: Record<string, string>;
  itemDesc: Record<string, string>;
  itemComp: Record<string, string[]>;
  championName: Record<string, string>;
  championTraits: Record<string, string[]>;
  abilityName: Record<string, string>;
  abilityDesc: Record<string, string>;
  augmentName: Record<string, string>;
  augmentDesc: Record<string, string>;
  roles: Record<string, string>;
};

const ROLE_EN: Record<string, string> = {
  Tank: 'Tank', Tank_Manaless: 'Manaless Tank', Fighter: 'Fighter', Caster: 'Caster',
  Marksman: 'Marksman', Assassin: 'Assassin', Specialist: 'Specialist',
  Specialist_Ammo: 'Ammo Specialist', Specialist_Time: 'Time Specialist',
};
const ROLE_VI: Record<string, string> = {
  Tank: 'Đỡ Đòn', Tank_Manaless: 'Đỡ Đòn (Không Mana)', Fighter: 'Đấu Sĩ', Caster: 'Pháp Sư',
  Marksman: 'Xạ Thủ', Assassin: 'Sát Thủ', Specialist: 'Chuyên Gia',
  Specialist_Ammo: 'Chuyên Gia (Đạn Dược)', Specialist_Time: 'Chuyên Gia (Thời Gian)',
};

const pick = (lang: Lang, en: string | null | undefined, vi: string | null | undefined) =>
  (lang === 'vi' && vi ? vi : en) || '';

// Builds the display strings the simulator needs from the localized catalog.
// Engine keys stay English; only labels/descriptions handed to the UI change.
export function simulateLocale(lang: Lang): SimLocale {
  const traitName: Record<string, string> = {};
  const traitDesc: Record<string, string> = {};
  const traitLevels: Record<string, SimTraitLevel[]> = {};
  for (const trait of tft.traits) {
    traitName[trait.name] = pick(lang, trait.name, trait.nameVi);
    traitDesc[trait.name] = pick(lang, trait.desc, trait.descVi);
    const bps = lang === 'vi' && trait.breakpointsVi?.length ? trait.breakpointsVi : trait.breakpoints;
    traitLevels[trait.name] = (bps ?? []).map((bp) => ({ n: bp.minUnits, text: bp.text }));
  }

  const itemName: Record<string, string> = {};
  const itemDesc: Record<string, string> = {};
  const itemComp: Record<string, string[]> = {};
  for (const item of tft.items) {
    itemName[item.name] = pick(lang, item.name, item.nameVi);
    itemDesc[item.name] = pick(lang, item.desc, item.descVi);
    const comp = lang === 'vi' && item.compositionVi?.length ? item.compositionVi : item.composition;
    itemComp[item.name] = comp ?? [];
  }

  const championName: Record<string, string> = {};
  const championTraits: Record<string, string[]> = {};
  const abilityName: Record<string, string> = {};
  const abilityDesc: Record<string, string> = {};
  for (const champion of tft.champions) {
    championName[champion.name] = pick(lang, champion.name, champion.nameVi);
    championTraits[champion.name] = champion.traits.map((trait) => traitName[trait] ?? trait);
    if (champion.ability) {
      abilityName[champion.name] = pick(lang, champion.ability.name, champion.ability.nameVi);
      abilityDesc[champion.name] = pick(lang, champion.ability.desc, champion.ability.descVi);
    }
  }
  // The simulator uses Akali for True Damage Akali; the live catalog keeps the longer key.
  const trueDamageAkali = tft.champions.find((champion) => champion.name === 'Akali (True Damage)');
  if (trueDamageAkali) {
    championName.Akali = 'Akali';
    championTraits.Akali = trueDamageAkali.traits.map((trait) => traitName[trait] ?? trait);
    if (trueDamageAkali.ability) {
      abilityName.Akali = pick(lang, trueDamageAkali.ability.name, trueDamageAkali.ability.nameVi);
      abilityDesc.Akali = pick(lang, trueDamageAkali.ability.desc, trueDamageAkali.ability.descVi);
    }
  }

  const augmentName: Record<string, string> = {};
  const augmentDesc: Record<string, string> = {};
  for (const augment of tft.augments) {
    augmentName[augment.name] = pick(lang, augment.name, augment.nameVi);
    augmentDesc[augment.name] = pick(lang, augment.desc, augment.descVi);
  }

  return {
    lang,
    traitName,
    traitDesc,
    traitLevels,
    itemName,
    itemDesc,
    itemComp,
    championName,
    championTraits,
    abilityName,
    abilityDesc,
    augmentName,
    augmentDesc,
    roles: lang === 'vi' ? ROLE_VI : ROLE_EN,
  };
}
