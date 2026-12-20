import set19Comps from '@tftiq/shared/data/set19-comps.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { CompHint } from './smeech-unlock';

const championNames = new Set(tft.champions.map((champion) => champion.name));
const aliased = tft.champions
  .map((champion) => ({
    name: champion.name,
    tag: (champion.name.match(/\(([^)]+)\)/)?.[1] ?? '').toLowerCase().replace(/[^a-z0-9]/g, ''),
  }))
  .filter((entry) => entry.tag);

const compUnitName = (unit: { name: string; api: string }) => {
  if (championNames.has(unit.name)) return unit.name;
  const api = unit.api.toLowerCase().replace(/[^a-z0-9]/g, '');
  return (
    aliased.find((entry) => entry.name.startsWith(`${unit.name} (`) && api.includes(entry.tag))?.name ??
    unit.name
  );
};

// Trimmed roster data for the helper's suggestion rail; comps that already
// field Smeech are skipped since they cannot help unlock him.
export function smeechCompHints(): CompHint[] {
  return set19Comps.comps.flatMap((comp) => {
    if (comp.units.some((unit) => unit.name === 'Smeech')) return [];
    const carryUnit = comp.units.find((unit) => unit.api === comp.carry);
    return [
      {
        id: comp.id,
        name: comp.name,
        nameVi: comp.nameVi ?? null,
        level: comp.level,
        units: comp.units.map(compUnitName),
        carry: carryUnit ? compUnitName(carryUnit) : null,
        items: carryUnit ? carryUnit.items.map((item) => item.name) : [],
      },
    ];
  });
}
