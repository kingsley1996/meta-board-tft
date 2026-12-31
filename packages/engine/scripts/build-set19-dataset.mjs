import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));

function argument(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function digest(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function plainText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function curveValue(unit, row, star = 1) {
  const values = unit?.ability?.attributeValues?.[row] ?? unit?.curveValues?.[row] ?? unit?.curveTable?.[row];
  if (!Array.isArray(values)) return undefined;
  if (Array.isArray(values[0])) return values.find(([column]) => column === star)?.[1] ?? values[0]?.[1];
  return values[star - 1] ?? values[0];
}

function starValues(unit, row) {
  const values = unit?.ability?.attributeValues?.[row];
  if (!Array.isArray(values)) return undefined;
  return values.slice(0, 3);
}

function normalizedCurveValues(rows) {
  if (!Array.isArray(rows)) return undefined;
  if (!rows.length) return undefined;
  if (!Array.isArray(rows[0])) return rows.slice(0, 4);
  const pairs = rows.filter((entry) => Array.isArray(entry) && typeof entry[0] === "number" && typeof entry[1] === "number");
  if (!pairs.length) return undefined;
  return [1, 2, 3, 4].map((star) => {
    const exact = pairs.find(([column]) => column === star);
    if (exact) return exact[1];
    const lower = pairs.filter(([column]) => column <= star).sort((a, b) => b[0] - a[0])[0];
    return lower?.[1] ?? pairs[0]?.[1];
  });
}

function curveRowValues(unit, row) {
  return normalizedCurveValues(unit?.curveValues?.[row] ?? unit?.curveTable?.[row])?.slice(0, 3);
}

function curveStarValues(unit, row) {
  return curveRowValues(unit, row);
}

function curveAttributes(unit) {
  const attributes = {};
  for (const [key, rows] of Object.entries({ ...(unit?.curveTable ?? {}), ...(unit?.curveValues ?? {}) })) {
    const values = normalizedCurveValues(rows);
    if (values) attributes[key] = values;
  }
  return attributes;
}

const baseHpOverrides = {
  DA_Tibbers19: 1000,
  DA_Locke19: 1000,
  DA_Shyvana19: 1000,
  DA_Sona19: 1000,
};

const passiveOnlyChampions = new Set([
  "DA_Gnar19",
  "DA_Jhin19",
  "DA_Kennen19",
  "DA_Olaf19",
]);

// Riot's per-attack mana follows the champion's role class (Tank 5, Caster 7,
// physical carries 10). Only sampled outliers need an explicit override.
function defaultAttackMana(role) {
  const tokens = String(role ?? "").toLowerCase().split(/[^a-z]+/);
  if (tokens.includes("tank") || tokens.includes("frontline")) return 5;
  if (tokens.includes("caster") || tokens.includes("mage")) return 7;
  return 10;
}

const attackManaOverrides = {
  DA_Kennen19: 10,
  DA_Teemo19: 7,
  DA_Zeri19: 7,
  DA_Draven19: 7,
  DA_Kaisa19: 10,
  DA_Samira19: 7,
  DA_Gnar19: 0,
  DA_Amumu19: 4.5,
  DA_Taliyah19: 7,
  DA_TwistedFate19: 10,
  DA_Mel19: 10,
  DA_Shyvana19: 5,
  // Smeech casts on a timer; his reference mana bar stays at 0.
  DA_Smeech19: 0,
  // Saved samples show a 7-mana attack jump for these casters.
  DA_Neeko19: 7,
  DA_Varus19: 7,
  DA_Zoe19: 7,
  DA_Lucian19: 7,
  DA_Lux19: 7,
  DA_Seraphine19_Indie: 7,
  DA_Ezreal19: 7,
  DA_Karthus19: 7,
  DA_Lulu19: 7,
  DA_RenataGlasc19: 7,
  DA_Tristana19: 7,
  DA_Senna19: 7,
  DA_Syndra19: 7,
  "DA_19_Ahri": 7,
  DA_Alune19: 7,
  DA_Malzahar19: 7,
};

const manaRegenOverrides = {
  DA_Mel19: 7,
  DA_Aurora19: 2,
  DA_Janna19: 2,
  DA_MissFortune19: 2,
  DA_Taliyah19: 2,
  DA_Teemo19: 2,
  DA_Xayah19: 2,
  DA_Yuumi19: 2,
  DA_Zeri19: 2,
  // The same samples show +1 mana every 0.5 seconds for these champions.
  DA_Neeko19: 2,
  DA_Varus19: 2,
  DA_Zoe19: 2,
  DA_Lucian19: 2,
  DA_Lux19: 2,
  DA_Seraphine19_Indie: 2,
  DA_Ezreal19: 2,
  DA_Karthus19: 2,
  DA_Lulu19: 2,
  DA_RenataGlasc19: 2,
  DA_Tristana19: 2,
  DA_Senna19: 2,
  DA_Syndra19: 2,
  "DA_19_Ahri": 2,
  DA_Alune19: 2,
  DA_Samira19: 2,
  DA_Malzahar19: 2,
  DA_Draven19: 2,
};

// Mana gained per point of damage taken. The engine only applies this to
// auto-attack damage (see CombatEngine.applyDirectDamage); spell/DoT/ricochet
// damage does not grant the victim mana, matching the sampled reference.
const DAMAGE_TAKEN_MANA_RATE = 0.05;

const noDamageTakenManaChampions = new Set([
  "DA_Aphelios19",
  "DA_Sona19",
  "DA_Teemo19",
  "DA_Zeri19",
  // Samples show no mana gain after taking damage for these champions.
  "DA_Kennen19",
  "DA_Olaf19",
  "DA_Kayn19",
  "DA_Katarina19",
  "DA_Yunara19",
  "DA_Gnar19",
  "DA_Camille19",
  "DA_Jax19",
  "DA_Qiyana19",
  "DA_Ashe19",
  "DA_Ezreal19",
  "DA_Karthus19",
  "DA_Lulu19",
  "DA_RenataGlasc19",
  "DA_Tristana19",
  "DA_Draven19",
  "DA_Evelynn19",
  "DA_Bard19",
  "DA_Briar19",
  "DA_Senna19",
  "DA_Syndra19",
  "DA_Viego19",
  "DA_19_Ahri",
  "DA_Akali_TrueDamage19",
  "DA_Smeech19",
]);

// Samples show Smeech's "Every 4 seconds, cast" ability on a fixed timer, not mana.
const castIntervalOverrides = {
  DA_Smeech19: 4.5,
};

const castTimeOverrides = {
  DA_Aphelios19: 2.2666666666666666,
  DA_Annie19: 1.0333333333333333,
  DA_Ashe19: 0,
  DA_Camille19: 1.0333333333333333,
  DA_Ezreal19: 1.0333333333333333,
  DA_Gragas19: 0.5333333333333333,
  DA_Illaoi19: 1.5,
  DA_Jax19: 0.43333333333333335,
  DA_Karthus19: 1.5,
  DA_Teemo19: 2,
  DA_Zeri19: 3.033333333333333,
  DA_Mel19: 2.3,
  DA_Draven19: 1.7666666666666666,
  DA_Amumu19: 1.5,
  DA_Shyvana19: 0.26666666666666666,
  DA_Samira19: 1.5,
  DA_Kaisa19: 0,
  DA_19_Ahri: 1.5,
  DA_AkaliKDA19: 0.7333333333333333,
  DA_Akali_TrueDamage19: 3.433333333333333,
  DA_Alistar19: 1.2,
  DA_Alune19: 1.5,
  DA_Aurora19: 2,
  DA_Bard19: 1.5,
  DA_BaronNashor19: 1.7,
  DA_Braum19: 1.0333333333333333,
  DA_Briar19: 1.3333333333333333,
  DA_DrMundo19: 0.26666666666666666,
  DA_Ekko19: 1.0333333333333333,
  DA_Evelynn19: 0.5333333333333333,
  DA_Galio19: 2.5,
  DA_Garen19: 1.8,
  DA_Graves19: 0,
  DA_Gwen19: 2,
  DA_Janna19: 1.5,
  DA_Jinx19: 2.3,
  DA_KSante19: 1.7,
  DA_Katarina19: 1.5,
  DA_Kayle19: 0.7,
  DA_Kayn19: 1.5,
  DA_Kobuko19: 0.26666666666666666,
  DA_LeeSin19: 1.5,
  DA_Leona19: 3.533333333333333,
  DA_Lillia19: 1.0333333333333333,
  DA_Locke19: 2,
  DA_Lucian19: 1.2,
  DA_Lulu19: 1.0333333333333333,
  DA_Malzahar19: 2.4,
  DA_MissFortune19: 1.0333333333333333,
  DA_Mordekaiser19: 1.5,
  DA_Nasus19: 2,
  DA_Nidalee19: 1.8666666666666667,
  DA_Nunu19: 0,
  DA_Pyke19: 0.7333333333333333,
  DA_Qiyana19: 1.0333333333333333,
  DA_Rakan19: 1.5,
  DA_Rell19: 0.26666666666666666,
  DA_RenataGlasc19: 1.5,
  DA_Renekton19: 2,
  DA_Senna19: 1.2,
  DA_Seraphine19_Indie: 3.033333333333333,
  DA_Smeech19: 0.26666666666666666,
  DA_Swain19: 1.5,
  DA_Syndra19: 2,
  DA_Taric19: 0.26666666666666666,
  DA_Thresh19: 3.033333333333333,
  DA_Tibbers19: 0.7666666666666667,
  DA_Tristana19: 0.6333333333333333,
  DA_Vayne19: 0.26666666666666666,
  DA_Vi19: 0.26666666666666666,
  DA_Viego19: 1.9,
  DA_Vladimir19: 0.7666666666666667,
  DA_Wukong19: 1.5,
  DA_Xayah19: 2.4,
  DA_Yasuo19: 1,
  DA_Yone19: 1.7,
  DA_Yorick19: 0.26666666666666666,
  DA_Yunara19: 0,
  DA_Yuumi19: 1.7,
  DA_Zac19: 3.333333333333333,
  DA_Zoe19: 2,
};

const impactDelayOverrides = {
  DA_Aphelios19: 1.0666666666666667,
  DA_Annie19: 0.4,
  DA_Camille19: 0.5,
  DA_Ezreal19: 1.0666666666666667,
  DA_Illaoi19: 0.8666666666666667,
  DA_Karthus19: 1,
  DA_Amumu19: 0.5666666666666667,
  DA_Teemo19: 1.4666666666666668,
  DA_Zeri19: 2.533333333333333,
  DA_Draven19: 1.3666666666666667,
  DA_19_Ahri: 1.1333333333333333,
  DA_AkaliKDA19: 0.23333333333333334,
  DA_Akali_TrueDamage19: 0.3,
  DA_Alistar19: 0.7,
  DA_Alune19: 0.9666666666666667,
  DA_Aurora19: 1,
  DA_Bard19: 0.9,
  DA_BaronNashor19: 1.5666666666666667,
  DA_Braum19: 0.6666666666666666,
  DA_Briar19: 1,
  DA_Ekko19: 0.4666666666666667,
  DA_Evelynn19: 0.26666666666666666,
  DA_Galio19: 1.5,
  DA_Garen19: 1.2333333333333334,
  DA_Gwen19: 0.06666666666666667,
  DA_Janna19: 1.6666666666666667,
  DA_Jinx19: 1.4666666666666666,
  DA_KSante19: 1.2,
  DA_Katarina19: 0.1,
  DA_Kayn19: 0.8,
  DA_LeeSin19: 0.3666666666666667,
  DA_Leona19: 0.7666666666666666,
  DA_Lillia19: 0.8,
  DA_Locke19: 0.7666666666666666,
  DA_Lucian19: 0.5,
  DA_Malzahar19: 0.4666666666666667,
  DA_MissFortune19: 2.433333333333333,
  DA_Mordekaiser19: 1.0666666666666667,
  DA_Nasus19: 1.0333333333333332,
  DA_Nidalee19: 0.3666666666666667,
  DA_Pyke19: 0.6333333333333333,
  DA_Qiyana19: 0.5,
  DA_Rakan19: 1.5666666666666667,
  DA_Rell19: 1.3,
  DA_RenataGlasc19: 1.2666666666666666,
  DA_Renekton19: 1.0333333333333332,
  DA_Senna19: 0.9666666666666667,
  DA_Seraphine19_Indie: 1.2333333333333334,
  DA_Smeech19: 0.26666666666666666,
  DA_Swain19: 0.6666666666666666,
  DA_Syndra19: 1.5666666666666667,
  DA_Tristana19: 1.2666666666666666,
  DA_Vayne19: 1.3,
  DA_Vi19: 0.3,
  DA_Viego19: 1.3333333333333333,
  DA_Vladimir19: 0.4,
  DA_Wukong19: 0.5,
  DA_Xayah19: 1.9333333333333333,
  DA_Yasuo19: 0.3,
  DA_Yone19: 0.6666666666666666,
  DA_Yorick19: 0.5333333333333333,
  DA_Yunara19: 0.3333333333333333,
  DA_Yuumi19: 1.3333333333333333,
  DA_Zac19: 2,
  DA_Zoe19: 1.8666666666666667,
};

const abilityOverrides = {
  DA_Annie19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 4,
          targets: "self",
        },
      ],
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          targets: "nearestEnemies",
          count: 2,
        },
        {
          kind: "status",
          statusName: "burn",
          displayName: "Burn",
          duration: 4,
          targets: "nearestEnemies",
          count: 2,
        },
        {
          kind: "status",
          statusName: "wound",
          displayName: "Wound",
          duration: 4,
          targets: "nearestEnemies",
          count: 2,
        },
      ],
    };
  },
  DA_Ashe19() {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "status",
          statusName: "Feelin' Shot Shot Shot",
          targets: "self",
        },
      ],
    };
  },
  DA_Camille19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"),
          damageType: "physical",
          targets: "nearestEnemies",
          count: 2,
        },
      ],
    };
  },
  DA_Ezreal19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "status",
          statusName: "ezreal-mark",
          displayName: "Ezreal Mark",
          duration: 1,
          targets: "current",
        },
      ],
      effects: [],
    };
  },
  DA_Gragas19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "status",
          statusName: "fan-clubbing",
          displayName: "Fan Clubbing",
          duration: curveValue(unit, "Duration") ?? 5,
          targets: "self",
        },
        {
          kind: "healOverTime",
          amount: 25,
          duration: curveValue(unit, "Duration") ?? 5,
          tickInterval: 0.25,
          effectTag: "Fan Clubbing",
          targets: "self",
        },
      ],
    };
  },
  DA_Illaoi19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "heal",
          amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"),
          targets: "self",
        },
      ],
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          targets: "current",
        },
      ],
    };
  },
  DA_Jax19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          healPercentDamage: curveValue(unit, "PercentHeal") ?? 0.2,
          targets: "current",
        },
        {
          kind: "attackSpeed",
          amount: curveValue(unit, "ASOnCast") ?? 0.15,
          targets: "self",
        },
        {
          kind: "status",
          statusName: "jax-as",
          displayName: "Jax AS",
          targets: "self",
        },
      ],
    };
  },
  DA_Karthus19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          targets: "current",
        },
      ],
    };
  },
  DA_Aphelios19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"),
          damageType: "physical",
          targets: "nearestEnemies",
          count: 3,
          effectTag: "bolt",
          canCrit: false,
        },
        {
          kind: "attackSpeed",
          amount: curveValue(unit, "PostCaseAS") ?? 0.75,
          duration: curveValue(unit, "PostCaseASDuration") ?? 4,
          targets: "self",
        },
      ],
    };
  },
  DA_Sona19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          targets: "allEnemies",
          splitAmongTargets: true,
          effectTag: "sonic wave",
        },
        {
          kind: "stun",
          duration: curveValue(unit, "ActiveStunDuration") ?? 2,
          targets: "allEnemies",
        },
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc2"),
          duration: curveValue(unit, "ActiveShieldDuration") ?? 5,
          targets: "allAlliesExceptSelf",
          splitAmongTargets: true,
        },
      ],
    };
  },
  DA_Teemo19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc3"),
          damageType: "magic",
          targets: "adjacentEnemies",
          radius: 3,
          center: "target",
          includeCenter: true,
          falloffPerHex: curveValue(unit, "PercentReductionFromCenter") ?? 0.2,
        },
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          duration: curveValue(unit, "ViralDuration") ?? 15,
          tickInterval: curveValue(unit, "DOTTickRate") ?? 0.5,
          damageType: "magic",
          targets: "adjacentEnemies",
          radius: 3,
          center: "target",
          includeCenter: true,
          effectTag: "Viral",
          statusName: "Viral",
        },
      ],
    };
  },
  DA_Zeri19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"),
          damageType: "physical",
          targets: "current",
          repeat: curveValue(unit, "NumLasers") ?? 6,
          armorPenetration: curveValue(unit, "ArmorPen") ?? 0.4,
          effectTag: "laser",
          canCrit: false,
        },
      ],
    };
  },
  DA_Elise19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "current" },
        { kind: "stun", duration: curveValue(unit, "StunDuration") ?? 1.5, targets: "current" },
      ],
    };
  },
  DA_Draven19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"), damageType: "physical", targets: "current" },
        {
          kind: "zone",
          zoneDamagePerSecond: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc2"),
          damageType: "physical",
          radius: 1,
          duration: 3,
          tickInterval: 0.5,
          center: "target",
          splitAmongTargets: true,
          effectTag: "vortex",
          zoneVisuals: {
            throw: { size: 0.6, duration: 0.25, color: "physical" },
            tick: { size: 0.4, duration: 0.18, color: "physical" },
            jump: { size: 0.4, duration: 0.18, color: "physical" },
          },
        },
      ],
    };
  },
  DA_Amumu19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "nearestEnemies", count: 4 },
        { kind: "stun", duration: curveStarValues(unit, "StunDuration") ?? 1.25, targets: "nearestEnemies", count: 4 },
      ],
    };
  },
  DA_Ziggs19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "current" },
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc2"), damageType: "magic", targets: "adjacentEnemies", radius: 1, center: "target" },
      ],
    };
  },
  DA_Neeko19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "current", repeat: 3 },
      ],
    };
  },
  DA_Varus19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"), damageType: "physical", targets: "current" },
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc2"), damageType: "physical", targets: "adjacentEnemies", radius: 1, center: "target" },
      ],
    };
  },
  DA_Sett19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"), damageType: "physical", targets: "current", repeat: 2 },
      ],
    };
  },
  DA_Lux19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "current" },
        abilityDamage(unit, "MagicDamageCalc2", "magic", "nearestToCurrent", { count: 1 }),
      ],
    };
  },
  DA_Kaisa19(unit) {
    return {
      status: "partial",
      effects: [{ kind: "attackSpeed", amount: curveValue(unit, "ASOnCast") ?? 0.15, targets: "self" }],
    };
  },
  DA_Samira19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "damage", amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"), damageType: "physical", targets: "current", repeat: 10 },
      ],
    };
  },
  DA_Taliyah19(unit) {
    return {
      status: "partial",
      // Rocks / surf wave are emitted by the Taliyah champion hook so every
      // 3rd cast can switch to the wave form.
      effects: [],
    };
  },
  DA_TwistedFate19() {
    // Card attacks, splash and temporary Attack Speed are implemented by the
    // Twisted Fate champion hook so the five empowered attacks stay in sync.
    return { status: "partial", effects: [] };
  },
  DA_Mel19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "missiles", amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"), damageType: "magic", targets: "nearestEnemies", count: 3, repeat: 30, primaryShare: 0.6, effectTag: "Blues", ampPerStacks: 0.05, ampStacksPer: 3, ampStackKey: "Blues" },
      ],
    };
  },
  DA_Shyvana19() {
    return {
      status: "partial",
      effects: [{ kind: "shield", amount: { ap: 4, maxHealth: 0.1 }, targets: "self" }],
    };
  },
};

function abilityDamage(unit, row, damageType, targets, extra = {}) {
  return {
    kind: "damage",
    amount: starValues(unit, `TFTCalculationAttributes.${row}`),
    damageType,
    targets,
    ...extra,
  };
}

function abilityStatus(statusName, duration, targets, extra = {}) {
  return {
    kind: "status",
    statusName,
    displayName: statusName,
    ...(duration === null ? {} : { duration }),
    targets,
    ...extra,
  };
}

// Combat effects for these champions are generated by their dedicated modules
// in packages/engine/src/champions so star scaling and conditional mechanics
// stay in code; the dataset keeps stats, cast timings and ability attributes.
const championBehaviorDriven = new Set([
  "DA_Katarina19",
  "DA_Lillia19",
  "DA_Taric19",
  "DA_Annie19",
  "DA_Illaoi19",
  "DA_Lucian19",
  "DA_Renekton19",
  "DA_Tristana19",
  "DA_Amumu19",
  "DA_Nunu19",
  "DA_Draven19",
  "DA_Malzahar19",
  "DA_Garen19",
  "DA_Jinx19",
  "DA_Mel19",
  "DA_Wukong19",
  "DA_Yorick19",
  "DA_Zac19",
  "DA_LeeSin19",
  "DA_BaronNashor19",
  "DA_Rakan19",
  "DA_Bard19",
  "DA_Ekko19",
  "DA_Rell19",
  "DA_Nidalee19",
  "DA_Shyvana19",
  "DA_Locke19",
  "DA_Aurora19",
]);

const observedAbilityOverrides = {
  DA_Katarina19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", {
          radius: 1,
          count: 2,
          delay: 0.1,
        }),
        abilityDamage(unit, "MagicDamageCalc2", "magic", "current", { delay: 1.0666666666666667 }),
        abilityStatus("Captivate", 8, "adjacentEnemies", { radius: 1, delay: 0.1 }),
        abilityStatus("Captivate", 8, "current", { delay: 1.0666666666666667 }),
      ],
    };
  },
  DA_Kayn19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 0.06666666666666667,
        targetSelector: "current",
        mode: "dash",
        destination: "towardTarget",
        maxDistance: 1.9,
        speed: 8,
      }],
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", { count: 2 }),
      ],
    };
  },
  DA_Kobuko19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        abilityStatus("Amp Up", curveValue(unit, "Duration") ?? 8, "self"),
        {
          kind: "healOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"),
          duration: curveValue(unit, "Duration") ?? 8,
          tickInterval: 1,
          effectTag: "Amp Up",
          targets: "self",
        },
      ],
      effects: [],
    };
  },
  DA_Lillia19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self", delay: 0.1 },
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
        }),
        abilityStatus("Weaken", curveValue(unit, "WeakenDuration") ?? 5, "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
          statusModifiers: { damageAmp: -0.1 },
        }),
      ],
    };
  },
  DA_Taric19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "Duration") ?? 4,
          targets: "self",
        },
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "Duration") ?? 4,
          targets: "lowestHpAlly",
        },
      ],
      effects: [],
    };
  },
  DA_Yunara19(unit) {
    return {
      status: "partial",
      effects: [abilityStatus("Yunara Orb", null, "self")],
    };
  },
  DA_Zoe19(unit) {
    return {
      status: "partial",
      effects: [abilityDamage(unit, "MagicDamageCalc1", "magic", "farthestEnemy")],
    };
  },
  DA_Lucian19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 0.06666666666666667,
        targetSelector: "current",
        mode: "dash",
        destination: "towardTargetColumn",
        maxDistance: 3,
        speed: 12,
      }],
      effects: [],
    };
  },
  DA_Lulu19() {
    return { status: "partial", effects: [] };
  },
  DA_Nasus19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "zone",
          zoneDamagePerSecond: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          radius: curveValue(unit, "FieldHexRange") ?? 2,
          duration: curveValue(unit, "FieldDuration") ?? 5,
          tickInterval: 0.5,
          center: "source",
          effectTag: "Art Guardian",
        },
        {
          kind: "healOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.GenericCalc2"),
          amountMode: "total",
          duration: curveValue(unit, "FieldDuration") ?? 5,
          tickInterval: 0.5,
          effectTag: "Art Guardian",
          targets: "self",
        },
        {
          kind: "healOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.HealthCalc3"),
          amountMode: "total",
          duration: curveValue(unit, "FieldDuration") ?? 5,
          tickInterval: 0.5,
          radius: 2,
          effectTag: "Art Guardian Ally",
          targets: "allAlliesExceptSelf",
        },
        // Captivate is applied by the Nasus hook only to lower-max-Health enemies.
      ],
    };
  },
  DA_Qiyana19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current"),
        abilityDamage(unit, "PhysicalDamageCalc2", "physical", "nearestToCurrent", { count: 2 }),
      ],
    };
  },
  DA_RenataGlasc19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc3"),
          duration: curveValue(unit, "ToxinDuration") ?? 15,
          tickInterval: 0.25,
          stacks: 2,
          damageType: "magic",
          targets: "current",
          effectTag: "Toxin",
          statusName: "Toxin",
        },
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc3"),
          duration: curveValue(unit, "ToxinDuration") ?? 15,
          tickInterval: 0.25,
          damageType: "magic",
          targets: "nearestToCurrent",
          count: 2,
          effectTag: "Toxin",
          statusName: "Toxin",
        },
        // Captivate durations and secondary targets are emitted by the Renata hook.
      ],
    };
  },
  DA_Renekton19(unit) {
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Crocodile Rock", null, "self")],
      effects: [
        { kind: "maxHealth", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "adjacentEnemies", {
          radius: 1,
          center: "source",
          repeat: 2,
        }),
      ],
    };
  },
  DA_Seraphine19_Indie(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          duration: 2.5,
          tickInterval: 0.1,
          damageType: "magic",
          targets: "current",
          effectTag: "stream",
          statusName: "Stream",
        },
      ],
    };
  },
  DA_Tristana19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", { delay: 1.2666666666666666 }),
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", { delay: 2.8 }),
        abilityDamage(unit, "PhysicalDamageCalc2", "physical", "nearestEnemies", { delay: 3.9 }),
      ],
    };
  },
  DA_Bard19(unit) {
    return {
      status: "partial",
      effects: [abilityDamage(unit, "MagicDamageCalc1", "magic", "current", { repeat: 7, effectTag: "meep" })],
    };
  },
  DA_Braum19(unit) {
    return {
      status: "partial",
      // AP + %max Health shield is emitted by the Braum hook.
      castStartEffects: [],
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", { radius: 1, center: "source" }),
        { kind: "stun", duration: curveValue(unit, "StunDuration") ?? 1.5, targets: "adjacentEnemies", radius: 1, center: "source" },
        abilityStatus("Knockup", curveValue(unit, "StunDuration") ?? 1.5, "adjacentEnemies", { radius: 1, center: "source" }),
      ],
    };
  },
  DA_Briar19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 0.5666666666666667,
        targetSelector: "farthestEnemy",
        mode: "dash",
        destination: "towardTarget",
        maxDistance: 2.64,
        speed: 6.6,
      }],
      castStartEffects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        abilityStatus("Frenzy", 3, "self"),
        { kind: "attackSpeed", amount: curveValue(unit, "FrenzyAS") ?? 2, duration: 3, targets: "self" },
      ],
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
        }),
      ],
    };
  },
  DA_Ekko19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self", delay: 0.13333333333333333 },
        abilityDamage(unit, "MagicDamageCalc1", "magic", "current"),
      ],
    };
  },
  DA_Evelynn19(unit) {
    const mrPen = curveValue(unit, "MRPercentIgnore") ?? 0.35;
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Malice", curveValue(unit, "PassiveDuration") ?? 15, "self")],
      effects: [
        { ...abilityDamage(unit, "MagicDamageCalc1", "magic", "current"), magicResistPenetration: mrPen },
        { ...abilityDamage(unit, "MagicDamageCalc2", "magic", "nearestEnemies", { count: 2 }), magicResistPenetration: mrPen },
      ],
    };
  },
  DA_Galio19(unit) {
    return {
      status: "partial",
      // AP + %max Health shield is emitted by the Galio hook.
      castStartEffects: [],
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "current"),
        { kind: "stun", duration: curveValue(unit, "StunDuration") ?? 1, targets: "current" },
      ],
    };
  },
  DA_KSante19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 1.2,
        targetSelector: "current",
        mode: "dash",
        destination: "towardTarget",
        maxDistance: 1.5,
        speed: 5,
      }],
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 4,
          targets: "self",
        },
      ],
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current"),
        { kind: "stun", duration: curveValue(unit, "StunDuration") ?? 1.25, targets: "current" },
        abilityStatus("Stun", curveValue(unit, "StunDuration") ?? 1.25, "current"),
      ],
    };
  },
  DA_Malzahar19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          duration: 2,
          tickInterval: 1 / 6,
          damageType: "magic",
          targets: "current",
          effectTag: "beam",
          statusName: "Shred",
        },
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc2"),
          duration: 2,
          tickInterval: 0.5,
          amountMode: "perTick",
          damageType: "magic",
          targets: "adjacentEnemies",
          radius: 1,
          center: "target",
          includeCenter: true,
          effectTag: "pulse",
          statusName: "Shred",
        },
        abilityStatus("Shred", curveValue(unit, "ShredDuration") ?? 4, "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
          statusModifiers: { percent: { magicResist: -0.3 } },
        }),
      ],
    };
  },
  DA_Senna19() {
    // Blast/mark and detonation are emitted by the Senna champion hook.
    return { status: "partial", effects: [] };
  },
  DA_Swain19(unit) {
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Demon Form", 5, "self")],
      effects: [
        { kind: "maxHealth", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        {
          kind: "zone",
          zoneDamagePerSecond: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          radius: 1,
          duration: 5,
          tickInterval: curveValue(unit, "HealAndDamageTickRate") ?? 0.5,
          center: "source",
          effectTag: "Demon Form",
        },
      ],
    };
  },
  DA_Syndra19(unit) {
    return {
      status: "partial",
      effects: [],
    };
  },
  DA_Tibbers19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 4,
          targets: "self",
        },
      ],
      effects: [],
    };
  },
  DA_Viego19() {
    // Sword count and kill-scaled stacks are emitted by the Viego hook.
    return { status: "partial", effects: [] };
  },
  DA_19_Ahri() {
    // Fox-fire count growth and heart casts are emitted by the Ahri hook.
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Fox-Fire", null, "self")],
      effects: [],
    };
  },
  DA_Alistar19(unit) {
    return {
      status: "partial",
      // The missing-Health scaled heal is emitted by the Alistar hook.
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", {
          radius: 3,
          center: "target",
          includeCenter: true,
        }),
        { kind: "stun", duration: curveValue(unit, "StunDuration") ?? 1.5, targets: "adjacentEnemies", radius: 3, center: "target", includeCenter: true },
        abilityStatus("Knockup", curveValue(unit, "StunDuration") ?? 1.5, "adjacentEnemies", {
          radius: 3,
          center: "target",
          includeCenter: true,
        }),
      ],
    };
  },
  DA_Alune19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "current"),
        abilityDamage(unit, "MagicDamageCalc3", "magic", "adjacentEnemies", {
          radius: 2,
          center: "target",
          includeCenter: true,
          splitAmongTargets: true,
        }),
      ],
    };
  },
  DA_Aurora19(unit) {
    return {
      status: "partial",
      movementPhases: [
        {
          trigger: "castStart",
          delay: 0.5666666666666667,
          mode: "blink",
          destination: "awayFromTarget",
          targetSelector: "current",
          maxDistance: 4,
        },
        {
          trigger: "castStart",
          delay: 1.7666666666666666,
          mode: "blink",
          destination: "castOrigin",
        },
      ],
      effects: [],
    };
  },
  DA_Garen19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self", delay: 0.03333333333333333 },
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", { count: 4 }),
        abilityStatus("Weaken", curveValue(unit, "WeakenDuration") ?? 4, "nearestEnemies", {
          count: 4,
          statusModifiers: { damageAmp: -0.1 },
        }),
      ],
    };
  },
  DA_Graves19() {
    return {
      status: "partial",
      movementPhases: [{
        // Reference clips: Graves only dashes when the target is not already
        // adjacent, lands on the closest free hex around the target, and the
        // dash lasts six ticks (0.2 s) regardless of how far that hex is.
        trigger: "castStart",
        delay: 0.03333333333333333,
        targetSelector: "current",
        mode: "dash",
        destination: "adjacentToTarget",
        duration: 0.2,
        skipIfTargetWithin: 1,
        requiresStatus: "Left Hand Free",
      }],
      castStartEffects: [abilityStatus("Left Hand Free", 3, "self")],
      effects: [],
    };
  },
  DA_Jinx19(unit) {
    return {
      status: "partial",
      effects: [
        {
          kind: "missiles",
          amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc1"),
          damageType: "physical",
          targets: "nearestEnemies",
          count: 3,
          repeat: 16,
          primaryShare: 0.6,
          effectTag: "missile",
        },
      ],
    };
  },
  DA_Kayle19(unit) {
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Ascension", curveValue(unit, "Duration") ?? 4, "self")],
      effects: [
        { kind: "attackSpeed", amount: curveValue(unit, "BonusAttackSpeed") ?? 0.8, duration: 4, targets: "self" },
        // After the 4 s Ascension (cast time 0.7 s) swords rain: area damage to all
        // enemies within 2 hexes. delay = castTime (0.7) + 4 + 1 s rain delay.
        abilityDamage(unit, "MagicDamageCalc2", "magic", "adjacentEnemies", {
          radius: 2,
          center: "target",
          includeCenter: true,
          delay: 5.7,
          effectTag: "sword rain",
        }),
      ],
    };
  },
  DA_Leona19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 4,
          targets: "self",
        },
      ],
      // Beams/repeat scale by star in the Leona hook.
      effects: [],
    };
  },
  DA_Locke19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 1.8,
        targetSelector: "farthestEnemy",
        targetRadius: curveValue(unit, "SearchHexRange") ?? 4,
        mode: "blink",
        destination: "adjacentToTarget",
        onArrival: [abilityDamage(unit, "MagicDamageCalc3", "magic", "current", { effectTag: "finale" })],
      }],
      effects: [],
    };
  },
  DA_Thresh19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        abilityStatus("Captivate", curveValue(unit, "CaptivateDuration") ?? 12, "farthestEnemy"),
        abilityStatus("Dark Passage Drained", curveValue(unit, "DrainDuration") ?? 3, "nearestEnemies", { count: 3 }),
        abilityStatus("Dark Passage", curveValue(unit, "DrainDuration") ?? 3, "self", {
          statusModifiers: { damageReduction: curveValue(unit, "Durability") ?? 0.15 },
        }),
      ],
    };
  },
  DA_Vayne19() {
    // Tumble durability and the next-3-attacks enhancement are emitted by the
    // Vayne champion hook so the cooldown stays in sync.
    return { status: "partial", effects: [] };
  },
  DA_Wukong19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: starValues(unit, "TFTCalculationAttributes.HealthCalc1"), targets: "self" },
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", {
          count: 3,
          repeat: 2,
        }),
        abilityStatus("Wukong Resist Steal", 5, "nearestEnemies", {
          count: 3,
          statusModifiers: (() => {
            const steal = curveValue(unit, "ResistStealPerHit") ?? 5;
            return { armor: -steal, magicResist: -steal };
          })(),
        }),
        abilityStatus("Wukong Stolen Defenses", 5, "self", {
          statusModifiers: (() => {
            const steal = curveValue(unit, "ResistStealPerHit") ?? 5;
            return { armor: steal * 3, magicResist: steal * 3 };
          })(),
        }),
      ],
    };
  },
  DA_Xayah19() {
    // Feather count (30/30/60) and Armor shred scale by star in the Xayah hook.
    return { status: "partial", effects: [] };
  },
  DA_Yasuo19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "dash", targets: "current" },
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", { count: 2 }),
      ],
    };
  },
  DA_Yone19(unit) {
    return {
      status: "partial",
      effects: [
        {
          ...abilityDamage(unit, "PhysicalDamageCalc1", "physical", "nearestEnemies", {
            count: 3,
            repeat: 10,
            primaryShare: 0.5,
            effectTag: "Yone strike",
          }),
          kind: "missiles",
          repeatInterval: 0.0777777778,
          visuals: [{ kind: "slash", color: "physical", duration: 0.15, size: 0.45 }],
        },
        {
          ...abilityDamage(unit, "PhysicalDamageCalc2", "physical", "current", {
            delay: 1.4666666667,
            effectTag: "final",
          }),
          visuals: [
            { kind: "slash", color: "arcane", duration: 0.25, size: 0.45 },
            { kind: "burst", color: "arcane", duration: 0.4, radius: 0.7 },
          ],
        },
      ],
    };
  },
  DA_Yorick19(unit) {
    const totalHeal = starValues(unit, "TFTCalculationAttributes.HealthCalc1") ?? [0, 0, 0];
    const upfrontPercent = curveValue(unit, "UpfrontHealPercent") ?? 0.4;
    const upfrontHeal = totalHeal.map((value) => value * upfrontPercent);
    const overTimeHeal = totalHeal.map((value, index) => value - (upfrontHeal[index] ?? 0));
    return {
      status: "partial",
      effects: [
        { kind: "heal", amount: upfrontHeal, targets: "self" },
        {
          kind: "healOverTime",
          amount: overTimeHeal,
          amountMode: "total",
          duration: 3,
          tickInterval: 0.25,
          effectTag: "solo heal",
          targets: "self",
        },
        {
          kind: "zone",
          zoneDamagePerSecond: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc2"),
          damageType: "magic",
          radius: curveValue(unit, "HexRange") ?? 2,
          duration: 5,
          tickInterval: 1,
          center: "source",
          effectTag: "solo",
        },
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", {
          radius: 2,
          center: "target",
          includeCenter: true,
          delay: 4.5,
          effectTag: "final note",
        }),
        abilityStatus("Slow", curveValue(unit, "DebuffDuration") ?? 4, "adjacentEnemies", {
          radius: 2,
          center: "target",
          includeCenter: true,
          delay: 4.5,
          statusModifiers: { percent: { attackSpeed: -0.2 } },
        }),
      ],
    };
  },
  DA_Yuumi19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "current"),
        abilityStatus("Yuumi Discs", null, "current"),
      ],
    };
  },
  DA_Zac19(unit) {
    const totalHeal = starValues(unit, "TFTCalculationAttributes.HealthCalc1") ?? [0, 0, 0];
    const upfrontPercent = curveValue(unit, "HealPercentInitial") ?? 0.4;
    const upfrontHeal = totalHeal.map((value) => value * upfrontPercent);
    const overTimeHeal = totalHeal.map((value, index) => value - (upfrontHeal[index] ?? 0));
    const durability = curveRowValues(unit, "Durability") ?? [0.15, 0.15, 0.5];
    return {
      status: "partial",
      castStartEffects: [
        { kind: "heal", amount: upfrontHeal, targets: "self" },
        {
          kind: "healOverTime",
          amount: overTimeHeal,
          amountMode: "total",
          duration: curveRowValues(unit, "ChargeDuration") ?? [2, 2, 1],
          tickInterval: 0.25,
          effectTag: "charge heal",
          targets: "self",
        },
        abilityStatus("Charging", curveRowValues(unit, "ChargeDuration") ?? [2, 2, 1], "self", {
          statusModifiers: durability.map((value) => ({ damageReduction: value })),
        }),
      ],
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
        }),
        { kind: "stun", duration: 1, targets: "adjacentEnemies", radius: 1, center: "target", includeCenter: true },
        abilityStatus("Knockup", 1, "adjacentEnemies", { radius: 1, center: "target", includeCenter: true }),
      ],
    };
  },
  DA_AkaliKDA19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        targetSelector: "nearestEnemies",
        mode: "dash",
        destination: "longestEnemyLine",
        speed: 5,
        onContact: [
          abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current", { effectTag: "skate" }),
          abilityStatus("Painted", null, "current", {
            statusModifiers: { vulnerable: curveValue(unit, "VunerablePercent") !== undefined ? curveValue(unit, "VunerablePercent") / 100 : 0.08 },
          }),
        ],
      }],
      effects: [],
    };
  },
  DA_Akali_TrueDamage19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 2.7,
        targetSelector: "current",
        mode: "blink",
        destination: "behindTarget",
      }],
      castStartEffects: [
        abilityStatus("Shroud", curveValue(unit, "StrikeDuration") ?? 1, "self", {
          statusModifiers: { damageReduction: curveValue(unit, "ShroudDurability") ?? 0.3 },
        }),
        { kind: "untargetable", duration: curveValue(unit, "StrikeDuration") ?? 1, targets: "self" },
      ],
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "current"),
        abilityDamage(unit, "MagicDamageCalc2", "magic", "current", { repeat: 10, repeatInterval: 1.5 }),
      ],
    };
  },
  DA_DrMundo19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        abilityStatus("Big Business", curveRowValues(unit, "Duration") ?? [5, 5, 3.5], "self"),
        {
          kind: "healOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.GenericCalc1"),
          amountMode: "total",
          duration: curveRowValues(unit, "Duration") ?? [5, 5, 3.5],
          tickInterval: 0.5,
          effectTag: "Big Business",
          targets: "self",
        },
      ],
      effects: [
        {
          kind: "damageOverTime",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc2"),
          duration: curveRowValues(unit, "Duration") ?? [5, 5, 3.5],
          tickInterval: 1,
          amountMode: "perTick",
          damageType: "magic",
          radius: 2,
          targets: "allEnemies",
          effectTag: "Big Business",
          statusName: "Big Business",
        },
      ],
    };
  },
  DA_Gwen19(unit) {
    const rowDamage = starValues(unit, "TFTCalculationAttributes.MagicDamageCalc3") ?? [0, 0, 0];
    const splitDamage = starValues(unit, "TFTCalculationAttributes.GenericCalc1") ?? [0, 0, 0];
    return {
      status: "partial",
      effects: [
        {
          kind: "damage",
          amount: rowDamage.map((value, index) => value + (splitDamage[index] ?? 0)),
          damageType: "magic",
          targets: "current",
          effectTag: "snip",
        },
      ],
    };
  },
  DA_Janna19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "MagicDamageCalc2", "magic", "nearestEnemies", {
          count: curveValue(unit, "NumMissiles") ?? 3,
          effectTag: "dragon",
        }),
      ],
    };
  },
  DA_LeeSin19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current", { delay: 0.3666666666666667, effectTag: "Dragon Slam" }),
        abilityDamage(unit, "PhysicalDamageCalc2", "physical", "current", { delay: 0.8666666666666667, effectTag: "Tempest Spin" }),
        abilityDamage(unit, "PhysicalDamageCalc3", "physical", "adjacentEnemies", {
          radius: 1,
          center: "target",
          includeCenter: true,
          delay: 1.2,
          effectTag: "aoe",
        }),
      ],
    };
  },
  DA_MissFortune19() {
    // Pinball bounces with per-hit falloff are emitted by the Miss Fortune hook.
    return { status: "partial", effects: [] };
  },
  DA_Mordekaiser19(unit) {
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Hand of Doom", 5, "self", {
        statusModifiers: { damageReduction: starValues(unit, "TFTCalculationAttributes.DurabilityCalc1")?.[0] ?? 0.4 },
      })],
      effects: [
        // Slam target/circle and the post-cast omnivamp are implemented in
        // champions/mordekaiser.ts; the dataset only needs the cast claw.
        abilityDamage(unit, "MagicDamageCalc3", "magic", "nearestEnemies", { count: 7, effectTag: "claw" }),
      ],
    };
  },
  DA_Nidalee19() {
    // Escalating pounces are emitted by the Nidalee hook.
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 0.1,
        targetSelector: "current",
        mode: "dash",
        destination: "towardTarget",
        maxDistance: 3.6,
        speed: 18,
        oncePerBattle: true,
      }],
      effects: [],
    };
  },
  DA_Nunu19(unit) {
    const duration = 7;
    const perSecond = curveRowValues(unit, "Damage") ?? [120, 180, 1500];
    return {
      status: "partial",
      castStartEffects: [abilityStatus("Disco Ball", null, "self")],
      effects: [
        {
          kind: "damageOverTime",
          amount: perSecond.map((value) => value * duration),
          amountMode: "total",
          duration,
          tickInterval: 0.5,
          damageType: "magic",
          targets: "allEnemies",
          effectTag: "disco ball",
          statusName: "Disco Ball",
        },
      ],
    };
  },
  DA_Pyke19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current", { effectTag: "X" }),
        abilityDamage(unit, "PhysicalDamageCalc2", "physical", "nearestEnemies", { count: 3, effectTag: "X" }),
      ],
    };
  },
  DA_Rell19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 4,
          targets: "self",
        },
        abilityStatus("Mounted", curveValue(unit, "ShieldDuration") ?? 4, "self"),
      ],
      // Rhythm Blaster (speaker) / Metal Pony Club damage is emitted by the Rell
      // champion hook so it can switch forms once Beat Master mounts her.
      effects: [],
    };
  },
  DA_Vi19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: 2,
          targets: "self",
        },
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc2"),
          duration: 2,
          targets: "nearestAllies",
          count: 2,
        },
      ],
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "current", {
          repeat: curveValue(unit, "BoardSlamsTotal") ?? 5,
        }),
        {
          kind: "damage",
          amount: starValues(unit, "TFTCalculationAttributes.PhysicalDamageCalc2"),
          damageType: "physical",
          targets: "adjacentEnemies",
          radius: 2,
          center: "target",
          includeCenter: false,
          repeat: curveValue(unit, "BoardSlamsTotal") ?? 5,
          effectTag: "splash",
        },
      ],
    };
  },
  DA_Vladimir19(unit) {
    return {
      status: "partial",
      effects: [
        abilityDamage(unit, "MagicDamageCalc1", "magic", "nearestEnemies", {
          count: curveValue(unit, "NumEnemiesMainCast") ?? 3,
        }),
        abilityStatus("Captivate", curveValue(unit, "CaptivateSpellDuration") ?? 3, "nearestEnemies", {
          count: curveValue(unit, "NumEnemiesMainCast") ?? 3,
        }),
      ],
    };
  },
  DA_BaronNashor19(unit) {
    return {
      status: "partial",
      effects: [
        { kind: "stun", duration: curveValue(unit, "KnockupDuration") ?? 1, targets: "allEnemies" },
        abilityStatus("Knockup", curveValue(unit, "KnockupDuration") ?? 1, "allEnemies"),
        abilityDamage(unit, "PhysicalDamageCalc2", "physical", "allEnemies", { splitAmongTargets: true, repeat: 3, effectTag: "ensemble" }),
        abilityDamage(unit, "MagicDamageCalc1", "magic", "allEnemies", { splitAmongTargets: true, repeat: 3, effectTag: "ensemble" }),
      ],
    };
  },
  DA_Rakan19(unit) {
    return {
      status: "partial",
      movementPhases: [{
        trigger: "castStart",
        delay: 0.06666666666666667,
        targetSelector: "nearestEnemies",
        targetCount: 3,
        mode: "dash",
        destination: "nearestGroup",
        speed: 6.5,
      }],
      effects: [
        {
          kind: "missiles",
          amount: starValues(unit, "TFTCalculationAttributes.MagicDamageCalc1"),
          damageType: "magic",
          targets: "adjacentEnemies",
          radius: 1,
          center: "target",
          includeCenter: true,
          repeat: curveValue(unit, "NumFeathers") ?? 8,
          effectTag: "feather",
        },
        { kind: "stun", duration: curveValue(unit, "KnockupDuration") ?? 0.75, targets: "adjacentEnemies", radius: 2, center: "target" },
      ],
    };
  },
  DA_Smeech19(unit) {
    return {
      status: "partial",
      castStartEffects: [
        {
          kind: "shield",
          amount: starValues(unit, "TFTCalculationAttributes.ShieldCalc1"),
          duration: curveValue(unit, "ShieldDuration") ?? 3,
          targets: "self",
        },
      ],
      effects: [
        abilityDamage(unit, "PhysicalDamageCalc1", "physical", "adjacentEnemies", {
          radius: 2,
          center: "source",
          includeCenter: true,
        }),
        // Beat-scaled strikes are emitted by the Smeech hook.
      ],
    };
  },
};

const traitOverrides = {
  Arcanist: {
    status: "implemented",
    levels: {
      2: { modifiers: { percent: { abilityPower: 0.12 } }, memberModifiers: { percent: { abilityPower: 0.25 } } },
      4: { modifiers: { percent: { abilityPower: 0.18 } }, memberModifiers: { percent: { abilityPower: 0.5 } } },
      6: { modifiers: { percent: { abilityPower: 0.3 } }, memberModifiers: { percent: { abilityPower: 0.75 } } },
    },
  },
  Bodyguard: {
    status: "partial",
    levels: {
      2: { modifiers: { armor: 15, magicResist: 15 }, memberModifiers: { armor: 37, magicResist: 37 } },
      4: { modifiers: { armor: 15, magicResist: 15 }, memberModifiers: { armor: 70, magicResist: 70 } },
      6: { modifiers: { armor: 15, magicResist: 15 }, memberModifiers: { armor: 120, magicResist: 120 } },
    },
  },
  "Beat Master": {
    status: "partial",
  },
  Disco: {
    status: "partial",
  },
  Encore: {
    status: "implemented",
  },
  Frontman: {
    status: "partial",
    levels: {
      2: { modifiers: { hp: 100 }, memberModifiers: { hp: 100, percent: { hp: 0.15 } } },
      4: { modifiers: { hp: 100 }, memberModifiers: { hp: 100, percent: { hp: 0.22 } } },
      6: { modifiers: { hp: 100 }, memberModifiers: { hp: 100, percent: { hp: 0.35 } } },
    },
  },
  Hyperpop: {
    status: "partial",
    levels: {
      2: { memberModifiers: { hp: 100, percent: { attackSpeed: 0.1 } } },
      3: { memberModifiers: { hp: 150, percent: { attackSpeed: 0.15 } } },
      4: { memberModifiers: { hp: 200, percent: { attackSpeed: 0.2 } } },
      5: { memberModifiers: { hp: 350, percent: { attackSpeed: 0.33 } } },
    },
  },
  Illbeats: {
    status: "partial",
    levels: {
      2: { modifiers: { abilityPower: 8 }, memberModifiers: { abilityPower: 16 } },
    },
  },
  Prodigy: {
    status: "partial",
    levels: {
      2: { modifiers: { manaRegen: 1 }, memberModifiers: { manaRegen: 2 } },
      3: { modifiers: { manaRegen: 1 }, memberModifiers: { manaRegen: 3 } },
      4: { modifiers: { manaRegen: 1 }, memberModifiers: { manaRegen: 5 } },
      5: { modifiers: { manaRegen: 1 }, memberModifiers: { manaRegen: 6 } },
    },
  },
  Renegade: {
    status: "implemented",
    levels: {
      2: { memberModifiers: { critChance: 0.15, critMultiplier: 0.12 } },
      3: { memberModifiers: { critChance: 0.2, critMultiplier: 0.16 } },
      4: { memberModifiers: { critChance: 0.25, critMultiplier: 0.2 } },
      5: { memberModifiers: { critChance: 0.35, critMultiplier: 0.22, damageReduction: 0.1 } },
    },
  },
  Indie: {
    status: "partial",
    levels: {
      1: { memberModifiers: { hp: 180 } },
    },
  },
  Jazz: {
    status: "partial",
    levels: {
      3: { modifiers: { percent: { hp: 0.045 } } },
    },
  },
  Swiftstriker: {
    status: "partial",
    levels: {
      2: { modifiers: { percent: { attackSpeed: 0.1 } } },
    },
  },
  "Boy Band": {
    status: "implemented",
    startClones: {
      counts: [2, 2, 9],
      hpPercent: 0.5,
      damageAmp: -0.7,
      copyItemCategories: ["core", "radiant", "emblem"],
    },
  },
  "Ionic Spark": {
    status: "partial",
    levels: {
      3: { memberModifiers: { hp: 100 } },
      5: { memberModifiers: { hp: 225 } },
      7: { memberModifiers: { hp: 400 } },
      10: {},
    },
  },
};

const flatCurveKeys = {
  Health: "hp",
  BaseHealth: "hp",
  Base_Health: "hp",
  BaseHP: "hp",
  HealthBonus: "hp",
  HealthMax: "hp",
  Armor: "armor",
  BaseArmor: "armor",
  ArmorBase: "armor",
  MagicResist: "magicResist",
  BaseMagicResist: "magicResist",
  Base_MagicResist: "magicResist",
  Base_MR: "magicResist",
  BaseMR: "magicResist",
  MagicResistBase: "magicResist",
  ManaRegen: "manaRegen",
  ManaPerSecond: "manaRegen",
  Base_ManaPerSecond: "manaRegen",
  BaseManaPerSecond: "manaRegen",
  BaseManaRegen: "manaRegen",
  Base_ManaRegen: "manaRegen",
  ManaRegenBase: "manaRegen",
  HealthBase: "hp",
  HealthMaxBase: "hp",
  BaseRangeIncrease: "range",
  AttackRange: "range",
  CritChance: "critChance",
  CritChanceBase: "critChance",
  CriticalStrikeChance: "critChance",
};

const percentCurveKeys = {
  "AD%": "damage",
  AP: "abilityPower",
  BaseAP: "abilityPower",
  Base_AP: "abilityPower",
  AbilityPower: "abilityPower",
  AbilityPowerBase: "abilityPower",
  APBase: "abilityPower",
  AbilityPowerMultiplier: "abilityPower",
  AttackDamage: "damage",
  BaseAD: "damage",
  Base_AD: "damage",
  ADBase: "damage",
  ADBonus: "damage",
  APBonus: "abilityPower",
};

function modifiersFromCurves(entity, rarity) {
  const stats = {};
  const percent = {};
  const table = entity?.curveTable ?? entity?.curveValues ?? {};
  for (const [key, rows] of Object.entries(table)) {
    const value = Array.isArray(rows?.[0]) ? rows[0]?.[1] : rows;
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    const rarityKey = rarity && key.endsWith(`_${rarity}`) ? key.slice(0, -rarity.length - 1) : key;
    const flat = flatCurveKeys[rarityKey];
    const scaled = percentCurveKeys[rarityKey];
    if (flat) stats[flat] = (stats[flat] ?? 0) + value;
    else if (scaled) percent[scaled] = (percent[scaled] ?? 0) + value;
    else if (["AS", "AttackSpeed", "BaseAS", "Base_AS", "Base_AttackSpeed", "BaseAttackSpeed", "AttackSpeedBase"].includes(rarityKey)) {
      const bonus = value > 1 ? value - 1 : value;
      percent.attackSpeed = (percent.attackSpeed ?? 0) + bonus;
    } else if (rarityKey === "HealthMaxMultiplier") {
      percent.hp = (percent.hp ?? 0) + value - 1;
    }
  }
  const result = {};
  if (Object.keys(stats).length) result.stats = stats;
  if (Object.keys(percent).length) result.percent = percent;
  return result;
}

function asStatModifier(modifier) {
  return {
    ...(modifier.stats ?? {}),
    ...(modifier.percent ? { percent: modifier.percent } : {}),
  };
}

function itemCategory(item) {
  if (item.apiName.includes("Component")) return "component";
  if (item.apiName.includes("Radiant") || item.name.includes("Radiant")) return "radiant";
  if (item.apiName.includes("Artifact")) return "artifact";
  if ((item.associatedTraits ?? []).length > 0 || item.name.includes("Emblem")) return "emblem";
  return "core";
}

const catalogPath = argument("--catalog", path.join(projectRoot, "../shared/data/set19.json"));
const lookupPath = argument("--lookup", null);
if (!lookupPath) {
  console.error("Usage: npm run dataset -- --lookup <metatft lookup-en.json> [--catalog <set19.json>] [--patch <set19.json>] [--out <dataset.json>]");
  process.exit(1);
}
const overlayPath = argument("--patch", path.join(projectRoot, "data/patches/set19.json"));
const outputPath = argument("--out", path.join(projectRoot, "../shared/data/set19.dataset.json"));
const provenancePath = argument("--provenance", path.join(projectRoot, "../shared/data/set19.provenance.json"));

const [catalogBuffer, lookupBuffer, overlayBuffer] = await Promise.all([
  readFile(catalogPath),
  readFile(lookupPath),
  readFile(overlayPath),
]);
const catalog = JSON.parse(catalogBuffer.toString("utf8"));
const lookup = JSON.parse(lookupBuffer.toString("utf8"));
const patchOverlay = JSON.parse(overlayBuffer.toString("utf8"));
// A patch overlay carries only deltas (mid-patch serverside buffs/nerfs and
// manual overrides) on top of the lookup snapshot, so a new public patch is
// just: sync lookup -> add deltas here -> regenerate dataset.
for (const [apiName, patch] of Object.entries(patchOverlay.champions ?? {})) {
  const unit = lookup.units.find((candidate) => candidate.apiName === apiName);
  if (!unit) throw new Error(`Patch overlay references unknown champion ${apiName}`);
  if (patch.stats) Object.assign(unit.stats, patch.stats);
  if (patch.abilityValues) {
    unit.ability ??= {};
    unit.ability.attributeValues ??= {};
    for (const [key, values] of Object.entries(patch.abilityValues)) {
      if (key.startsWith("TFT")) {
        const before = unit.ability.attributeValues[key];
        unit.ability.attributeValues[key] = values;
        const calc = unit.ability.attributeCalcs?.[key];
        if (Array.isArray(before) && calc?.terms) {
          for (const term of calc.terms) {
            if (!Array.isArray(term.coefficient)) continue;
            term.coefficient = term.coefficient.map((coef, index) => {
              const oldValue = before[index];
              const newValue = values[index] ?? values[values.length - 1];
              return oldValue ? coef * newValue / oldValue : coef;
            });
          }
        }
      } else if (unit.curveTable?.[key] !== undefined || unit.curveValues?.[key] !== undefined) {
        const rows = values.map((value, index) => [index + 1, value]);
        if (unit.curveTable?.[key] !== undefined) unit.curveTable[key] = rows;
        if (unit.curveValues?.[key] !== undefined) unit.curveValues[key] = rows;
      } else {
        unit.ability.attributeValues[`TFTCalculationAttributes.${key}`] = values;
      }
    }
  }
}
const lookupUnits = new Map(lookup.units.filter((unit) => unit.shopUnit).map((unit) => [unit.apiName, unit]));
const lookupItems = new Map(lookup.items.map((item) => [item.apiName, item]));
const catalogTraits = new Map(catalog.traits.map((trait) => [trait.apiName, trait]));
const traitNameByApi = new Map(lookup.traits.map((trait) => [trait.apiName, trait.name]));

const champions = {};
for (const champion of catalog.champions) {
  const unit = lookupUnits.get(champion.apiName);
  if (!unit) throw new Error(`Missing MetaTFT stats for ${champion.apiName}`);
  const stats = unit.stats;
  const override = (abilityOverrides[champion.apiName] ?? observedAbilityOverrides[champion.apiName])?.(unit);
  const behaviorDriven = championBehaviorDriven.has(champion.apiName);
  champions[champion.apiName] = {
    id: champion.apiName,
    name: champion.apiName === "DA_AkaliKDA19" ? "Akali (K/DA)" : champion.name,
    cost: champion.cost,
    traits: champion.traits,
    role: champion.role,
    stats: {
      hp: stats.hp ?? baseHpOverrides[champion.apiName] ?? 0,
      damage: stats.damageByStar?.[0] ?? stats.damage,
      attackSpeed: stats.attackSpeed,
      armor: stats.armor,
      magicResist: stats.magicResist,
      range: stats.range,
      critChance: stats.critChance,
      critMultiplier: stats.critMultiplier,
      initialMana: stats.initialMana,
      mana: passiveOnlyChampions.has(champion.apiName) ? 0 : stats.mana,
      abilityPower: 100,
      manaRegen: 0,
    },
    damageByStar: stats.damageByStar?.slice(0, 3) ?? stats.damage,
    attackMana: attackManaOverrides[champion.apiName] ?? defaultAttackMana(champion.role),
    damageTakenManaRate: noDamageTakenManaChampions.has(champion.apiName) || champion.apiName === "DA_TwistedFate19" ? 0 : DAMAGE_TAKEN_MANA_RATE,
    ...(champion.apiName === "DA_Jax19" ? { maxChaseCycles: 999 } : {}),
    manaRegenOverride: manaRegenOverrides[champion.apiName],
    ability: {
      name: champion.ability.name,
      description: plainText(champion.ability.desc),
      attributes: { ...(unit.ability?.attributeValues ?? {}), ...curveAttributes(unit) },
      ...(unit.ability?.attributeCalcs ? { calcs: unit.ability.attributeCalcs } : {}),
      castTime: castTimeOverrides[champion.apiName] ?? 0.25,
      ...(castIntervalOverrides[champion.apiName] === undefined ? {} : { castInterval: castIntervalOverrides[champion.apiName] }),
      ...(passiveOnlyChampions.has(champion.apiName) ? { canCast: false } : {}),
      ...(observedAbilityOverrides[champion.apiName] ? { sampleCoverage: "first-cast-observed" } : {}),
      impactDelay: override?.impactDelay ?? impactDelayOverrides[champion.apiName],
      status: passiveOnlyChampions.has(champion.apiName) ? "partial" : override?.status ?? "unsupported",
      ...(!behaviorDriven && override?.castStartEffects ? { castStartEffects: override.castStartEffects } : {}),
      ...(override?.movementPhases ? { movementPhases: override.movementPhases } : {}),
      effects: behaviorDriven ? [] : override?.effects ?? [],
    },
  };
}

function annotateEffectCalcs(effects, unit) {
  if (!effects?.length) return;
  const rows = Object.entries(unit?.ability?.attributeValues ?? {});
  const calcKeys = new Set(Object.keys(unit?.ability?.attributeCalcs ?? {}));
  for (const effect of effects) {
    for (const [field, calcField] of [
      ["amount", "amountCalc"],
      ["secondaryAmount", "secondaryAmountCalc"],
      ["zoneDamagePerSecond", "zoneDamagePerSecondCalc"],
    ]) {
      const value = effect[field];
      if (!Array.isArray(value)) continue;
      const values = value.slice(0, 3);
      const matches = rows
        .filter(([key, row]) => calcKeys.has(key) && Array.isArray(row) && row.length >= values.length
          && row.slice(0, values.length).every((entry, index) => Math.abs(entry - values[index]) < 1e-6))
        .map(([key]) => key);
      if (!matches.length) continue;
      const preferred = effect.damageType === "magic"
        ? matches.find((key) => /Magic/.test(key))
        : effect.damageType === "physical"
          ? matches.find((key) => /Physical/.test(key))
          : undefined;
      effect[calcField] = preferred ?? matches[0];
    }
    annotateEffectCalcs(effect.onArrival, unit);
    annotateEffectCalcs(effect.onContact, unit);
  }
}

for (const champion of Object.values(champions)) {
  const unit = lookupUnits.get(champion.id);
  annotateEffectCalcs(champion.ability.effects, unit);
  annotateEffectCalcs(champion.ability.castStartEffects, unit);
}

const TRAIT_STAT_WHITELIST = new Set([
  "Pentakill",
  "Collab",
  "Hitmaker",
  "Manager",
  "Slayer",
  "Renegade",
  "Prodigy",
  "Beach Pop",
]);

function parseTraitLevels(localized) {
  if (!localized || !TRAIT_STAT_WHITELIST.has(localized.name)) return {};
  const levels = {};
  for (const entry of localized.breakpoints ?? []) {
    const text = String(entry.text ?? "");
    const mod = {};
    const pct = {};
    let match;
    const addPercent = (key, value) => { pct[key] = (pct[key] ?? 0) + value; };
    const addFlat = (key, value) => { mod[key] = (mod[key] ?? 0) + value; };
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Attack damage Ability power/))) {
      addPercent("damage", Number(match[1]) / 100);
      addPercent("abilityPower", Number(match[1]) / 100);
    } else {
      if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Attack damage/))) addPercent("damage", Number(match[1]) / 100);
      if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Ability power/))) addPercent("abilityPower", Number(match[1]) / 100);
    }
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+(?:AS|Attack Speed)/))) addPercent("attackSpeed", Number(match[1]) / 100);
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Health\b/)) && !/heal/i.test(text)) addPercent("hp", Number(match[1]) / 100);
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Omnivamp/))) addFlat("omnivamp", Number(match[1]) / 100);
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Damage Reduction/))) addFlat("damageReduction", Number(match[1]) / 100);
    if ((match = text.match(/(\d+(?:\.\d+)?)%\s+Critical strike (?:change|chance)/))) addFlat("critChance", Number(match[1]) / 100);
    if ((match = text.match(/(\d+(?:\.\d+)?)\s+Armor Magic resist/))) {
      addFlat("armor", Number(match[1]));
      addFlat("magicResist", Number(match[1]));
    }
    if ((match = text.match(/(\d+(?:\.\d+)?)\s+Mana Regen/))) addFlat("manaRegen", Number(match[1]));
    const member = { ...mod };
    if (Object.keys(pct).length) member.percent = pct;
    if (!Object.keys(member).length) continue;
    if (levels[entry.count] === undefined) levels[entry.count] = { memberModifiers: member };
  }
  return levels;
}

const traits = {};
for (const trait of lookup.traits) {
  const localized = catalogTraits.get(trait.apiName);
  const breakpoints = [...new Set(localized?.breakpoints?.length
    ? localized.breakpoints.map((entry) => entry.count)
    : (trait.effects ?? []).map((effect) => effect.minUnits).filter(Number.isFinite))].sort((a, b) => a - b);
  const baseOverride = traitOverrides[trait.name];
  const patchOverride = patchOverlay.traits?.[trait.name];
  const override = baseOverride || patchOverride
    ? {
        ...baseOverride,
        ...patchOverride,
        ...(baseOverride?.levels || patchOverride?.levels
          ? { levels: { ...(baseOverride?.levels ?? {}), ...(patchOverride?.levels ?? {}) } }
          : {}),
      }
    : undefined;
  const parsedLevels = override?.levels ?? parseTraitLevels(localized);
  traits[trait.name] = {
    id: trait.name,
    name: trait.name,
    description: plainText(localized?.desc ?? trait.desc),
    breakpoints,
    levels: parsedLevels,
    unique: override?.unique !== undefined ? override.unique : trait.type === "unique",
    countMode: trait.name === "K/DA" ? "stars" : trait.name === "Jazz" ? "activeTraits" : "units",
    ...(override?.startClones ? { startClones: override.startClones } : {}),
    ...(override?.mechanics ? { mechanics: override.mechanics } : {}),
    status: override?.status ?? (Object.keys(parsedLevels).length ? "partial" : "unsupported"),
  };
}

const items = {};
for (const localized of catalog.items) {
  const item = lookupItems.get(localized.apiName);
  if (!item) throw new Error(`Missing MetaTFT item data for ${localized.apiName}`);
  const category = itemCategory(item);
  const modifier = modifiersFromCurves(item);
  // Items whose MetaTFT stat block is wrong; replace with reference frame-0 deltas
  // (flat stats + percent of a 2★ Sett base), measured by scripts/patch-items.mjs.
  const itemStatOverrides = {
    DA_RanduinsOmen: { armor: 40, magicResist: 40 },
    DA_ZekesHerald: { percent: { attackSpeed: 0.33 } },
    DA_NashorsTooth: { hp: 195, critChance: 0.2, percent: { abilityPower: 0.15, attackSpeed: 0.15 } },
    DA_SunfireCape: { hp: 342, armor: 20 },
    DA_Bloodthirster: { magicResist: 20, omnivamp: 0.2, percent: { damage: 0.15, abilityPower: 0.15 } },
    DA_HextechGunblade: { manaRegen: 1, omnivamp: 0.15, percent: { damage: 0.2, abilityPower: 0.2 } },
    DA_KrakensFury: { magicResist: 20, percent: { attackSpeed: 0.1, damage: 0.1 } },
    DA_TitansResolve: { armor: 20, percent: { attackSpeed: 0.1 } },
    DA_ProtectorsVow: { magicResist: 25, manaRegen: 1, armor: 25, initialMana: 20 },
    DA_SteraksGage: { hp: 390, percent: { damage: 0.45 } },
    DA_IonicSpark: { hp: 455, magicResist: 35, percent: { abilityPower: 0.15 } },
    DA_BlueBuff: { manaRegen: 6, percent: { abilityPower: 0.15, damage: 0.15 }, initialMana: 10 },
  };
  if (itemStatOverrides[item.apiName]) {
    modifier.stats = itemStatOverrides[item.apiName];
    delete modifier.percent;
  } else if (typeof modifier.stats?.hp === "number") {
    // Reference grants 1.3× the flat Health MetaTFT curve data reports.
    modifier.stats.hp = Math.round(modifier.stats.hp * 1.3);
  }
  if (item.apiName === "DA_WarmogsArmor") modifier.percent = { ...(modifier.percent ?? {}), hp: 0.2 };
  // Bramble Vest / Dragon's Claw grant max Health via their "Gain 6% max Health"
  // tooltip; MetaTFT curve data only exposes their armor / magic resist.
  if (item.apiName === "DA_BrambleVest" || item.apiName === "DA_DragonsClaw") {
    modifier.percent = { ...(modifier.percent ?? {}), hp: 0.06 };
  }
  if (item.apiName === "DA_AdaptiveHelm") modifier.stats = { ...(modifier.stats ?? {}), magicResist: 20, manaRegen: 3 };
  const itemTraits = (item.associatedTraits ?? []).map((apiName) => traitNameByApi.get(apiName)).filter(Boolean);
  const curveTable = item.curveTable ?? item.curveValues ?? {};
  const curveScalar = (key) => {
    const rows = curveTable[key];
    const value = Array.isArray(rows?.[0]) ? rows[0]?.[1] : rows;
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
  };
  const adMultiplier = curveScalar("ADMultiplier");
  const apMultiplier = curveScalar("APMultiplier");
  const magicResistShredPerHit = item.apiName === "DA_Artifact_BlightingJewel" ? curveScalar("MagicResistShred") : undefined;
  const magicResistShredManaGain = item.apiName === "DA_Artifact_BlightingJewel" ? curveScalar("ManaGain") : undefined;
  const magicResistShredDotCooldown = item.apiName === "DA_Artifact_BlightingJewel" ? curveScalar("DOTCooldown") : undefined;
  const fullyImplemented = new Set([
    "DA_LastWhisper",
    "DA_Deathblade",
    "DA_DeathbladeRadiant",
    "DA_RabadonsDeathcap",
    "DA_RabadonsDeathcap_Radiant",
    "DA_Artifact_BlightingJewel",
  ]);
  const status = fullyImplemented.has(item.apiName)
    ? "implemented"
    : category === "component" && Object.keys(modifier).length
      ? "implemented"
      : category === "emblem" && itemTraits.length
        ? "implemented"
        : Object.keys(modifier).length
          ? "partial"
          : "not-simulated";
  items[item.apiName] = {
    id: item.apiName,
    name: item.name,
    description: plainText(localized.desc),
    category,
    composition: item.composition ?? [],
    slots: item.apiName === "DA_ThiefsGloves" ? 3 : 1,
    stats: asStatModifier(modifier),
    ...(adMultiplier !== undefined && adMultiplier !== 1 ? { adMultiplier } : {}),
    ...(apMultiplier !== undefined && apMultiplier !== 1 ? { apMultiplier } : {}),
    traits: itemTraits,
    unique: Boolean(item.unique),
    manaPerAttack: item.apiName === "DA_SpearOfShojin" ? 5 : undefined,
    attackSpeedPerSecondPercent: item.apiName === "DA_GuinsoosRageblade" ? 0.07 : undefined,
    shieldPercent: item.apiName === "DA_Crownguard" ? 0.2 : undefined,
    shieldDuration: item.apiName === "DA_Crownguard" ? 8 : undefined,
    healingShieldingMultiplier: item.apiName === "DA_Crownguard" ? 0.25 : undefined,
    armorPerTargetingEnemy: item.apiName === "DA_GargoyleStoneplate" ? 10 : undefined,
    magicResistPerTargetingEnemy: item.apiName === "DA_GargoyleStoneplate" ? 10 : undefined,
    shredPercent: item.apiName === "DA_VoidStaff" ? 0.3 : undefined,
    shredDuration: item.apiName === "DA_VoidStaff" ? 5 : undefined,
    sunderPercent: item.apiName === "DA_LastWhisper" ? 0.3 : undefined,
    sunderDuration: item.apiName === "DA_LastWhisper" ? 3 : undefined,
    ...(magicResistShredPerHit !== undefined ? {
      magicResistShredPerHit,
      magicResistShredManaGain: magicResistShredManaGain ?? 2,
      magicResistShredDotCooldown: magicResistShredDotCooldown ?? 0.5,
    } : {}),
    status,
  };
  const itemPatch = patchOverlay.items?.[item.apiName];
  if (itemPatch) {
    const { stats: patchStats, percent: patchPercent, ...rest } = itemPatch;
    Object.assign(items[item.apiName], rest);
    if (patchStats || patchPercent) {
      items[item.apiName].stats = {
        ...(items[item.apiName].stats ?? {}),
        ...(patchStats ?? {}),
        ...(patchPercent ? { percent: { ...(items[item.apiName].stats?.percent ?? {}), ...patchPercent } } : {}),
      };
    }
  }
}

const augments = {};
const augmentOccurrences = new Map();
for (const localized of catalog.augments) {
  const augment = lookup.augments.find((candidate) => candidate.apiName === localized.apiName && candidate.name === localized.name)
    ?? lookup.augments.find((candidate) => candidate.apiName === localized.apiName);
  if (!augment) throw new Error(`Missing MetaTFT augment data for ${localized.apiName}`);
  const occurrenceKey = `${localized.apiName}::${localized.name}`;
  const occurrence = (augmentOccurrences.get(occurrenceKey) ?? 0) + 1;
  augmentOccurrences.set(occurrenceKey, occurrence);
  const id = `${localized.apiName}::${localized.name}::${occurrence}`;
  const modifier = modifiersFromCurves(augment, augment.rarity);
  augments[id] = {
    id,
    apiName: augment.apiName,
    name: augment.name,
    tier: augment.rarity,
    description: plainText(localized.desc),
    modifiers: asStatModifier(modifier),
    status: Object.keys(modifier).length ? "partial" : "empty",
  };
  const patchAugment = patchOverlay.augments?.[`${augment.apiName}::${augment.name}`]
    ?? patchOverlay.augments?.[augment.apiName];
  if (patchAugment) Object.assign(augments[id], patchAugment);
}

function statusCounts(rows, selector) {
  return rows.reduce((counts, row) => {
    const status = selector(row);
    counts[status] = (counts[status] ?? 0) + 1;
    return counts;
  }, {});
}

const dataset = {
  set: "TFTSet19",
  version: patchOverlay.version ?? `${catalog.set.patch}-pbe-${String(lookup._metadata.coreHash).slice(0, 8)}`,
  source: patchOverlay.source ?? "tft-comps/set19.json + MetaTFT TFTSet19 PBE lookup",
  champions,
  traits,
  items,
  augments,
};

const provenance = {
  generatedAt: new Date().toISOString(),
  patch: {
    livePatch: patchOverlay.livePatch ?? null,
    lookupPatch: patchOverlay.lookupPatch ?? null,
    lookupRelease: lookup._metadata?.release ?? null,
  },
  inputs: [
    { path: catalogPath, sha256: digest(catalogBuffer), bytes: catalogBuffer.length },
    { path: lookupPath, sha256: digest(lookupBuffer), bytes: lookupBuffer.length },
    { path: overlayPath, sha256: digest(overlayBuffer), bytes: overlayBuffer.length },
  ],
  counts: {
    champions: Object.keys(champions).length,
    traits: Object.keys(traits).length,
    items: Object.keys(items).length,
    augments: Object.keys(augments).length,
  },
  coverage: {
    abilities: statusCounts(Object.values(champions), (champion) => champion.ability.status),
    traits: statusCounts(Object.values(traits), (trait) => trait.status),
    items: statusCounts(Object.values(items), (item) => item.status),
    augments: statusCounts(Object.values(augments), (augment) => augment.status),
  },
  references: [
    "https://tactics.tools/info/set-update",
    "https://data.metatft.com/lookups/TFTSet19_latest_en_us.json",
    "https://tftips.app/api/catalog/pbe/en/champs",
    "https://app.blitz.gg/fr/tft/set19",
    "https://www.youtube.com/watch?v=ehNDT_IYjSQ",
  ],
  assumptions: [
    "Base Ability Power is 100 because the lookup does not expose it as a unit stat.",
    "Health uses 1/1.8/3.24 star scaling; attack damage uses damageByStar; AP, armor and magic resist do not star scale.",
    "Sample-derived champion overrides record attack mana, damage-taken mana rate, mana regen and cast time where the public lookup does not expose them.",
    "Sampled casters gain 7 mana per attack plus 2 mana per second, while sampled marksmen and fighters gain 10 per attack; sampled ranged champions do not gain mana from damage taken. Unobserved champions fall back to the role default (Tank 5, Caster 7, otherwise 10).",
    "Adaptive Helm, Guinsoo's Rageblade, Warmog's Armor, Gargoyle Stoneplate, Crownguard, Void Staff and Spear of Shojin have evidence-backed combat hooks; other items remain partial or empty.",
    "Arcanist, Bodyguard, Frontman, Hyperpop, Illbeats, Indie, Jazz, Slayer and Swiftstriker have sample-backed stat levels; their ramp, mix, threshold and conditional parts remain partial.",
    "Emo, Tango and Trickshot have evidence-backed combat hooks; other traits remain explicitly unsupported.",
    "Draven's direct-hit delay and persistent vortex timing/radius/splitting are modeled from the public skill description and sample-sim response; exact AD/AP scaling remains uncalibrated.",
    "Only the listed ability overrides are simulated; all other abilities are explicitly unsupported.",
  ],
};

await writeFile(outputPath, `${JSON.stringify(dataset, null, 2)}\n`);
await writeFile(provenancePath, `${JSON.stringify(provenance, null, 2)}\n`);
console.log(JSON.stringify({ outputPath, provenancePath, ...provenance.counts }, null, 2));
