import type { BattleInput, EngineDataset } from "../src/types.ts";

export const fixtureDataset: EngineDataset = {
  set: "test",
  version: "1",
  source: "fixture",
  champions: {
    duelist: {
      id: "duelist",
      name: "Duelist",
      cost: 1,
      traits: ["Duel"],
      role: "Melee",
      stats: {
        hp: 1000,
        damage: 100,
        attackSpeed: 1,
        armor: 50,
        magicResist: 50,
        range: 1,
        critChance: 0.25,
        critMultiplier: 1.5,
        initialMana: 0,
        mana: 100,
        abilityPower: 100,
        manaRegen: 0,
      },
      ability: {
        name: "Test Strike",
        description: "Deal magic damage to the current target.",
        castTime: 0,
        status: "implemented",
        effects: [{ kind: "damage", amount: { ap: 2 }, damageType: "magic", targets: "current" }],
      },
    },
    ranger: {
      id: "ranger",
      name: "Ranger",
      cost: 1,
      traits: ["Duel"],
      role: "Ranged",
      stats: {
        hp: 900,
        damage: 90,
        attackSpeed: 1,
        armor: 25,
        magicResist: 25,
        range: 4,
        critChance: 0,
        critMultiplier: 1.5,
        initialMana: 0,
        mana: 100,
        abilityPower: 100,
        manaRegen: 0,
      },
      ability: {
        name: "Test Shot",
        description: "Deal physical damage to the current target.",
        castTime: 0,
        status: "implemented",
        effects: [{ kind: "damage", amount: { ad: 1.5 }, damageType: "physical", targets: "current" }],
      },
    },
  },
  traits: {
    Duel: {
      id: "Duel",
      name: "Duel",
      description: "Gain attack damage.",
      breakpoints: [2],
      levels: { 2: { modifiers: { damage: 20 } } },
    },
  },
  items: {},
  augments: {},
};

export function fixtureInput(overrides: Partial<BattleInput> = {}): BattleInput {
  return {
    setup: [
      { id: "blue", championId: "duelist", team: 0, position: { col: 3, row: 7 }, star: 1 },
      { id: "red", championId: "duelist", team: 1, position: { col: 3, row: 4 }, star: 1 },
    ],
    options: {
      seed: 12345,
      traits: false,
      critAvg: false,
      targeting: "path",
      hype: 0,
      level: 8,
      collab: [],
      augments: [[], []],
      tickInterval: 1 / 30,
      maxTime: 10,
    },
    ...overrides,
  };
}
