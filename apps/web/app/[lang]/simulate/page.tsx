import type { Metadata } from 'next';
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import set19Comps from '@tftiq/shared/data/set19-comps.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import { BattleSim } from '@/components/battle-sim';
import { PatchBar } from '@/components/patch-bar';
import type { SimComp, SimInitial, SimStar } from '@/lib/battle-sim';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

const LIVE_SUMMONS = new Set(['Infernal Idol', 'Maracas', 'Ukelele']);
const liveUnitName = (name: string) => (name === 'Akali (True Damage)' ? 'Akali' : name);

const pbeComps: SimComp[] = set19Comps.comps.map((comp) => ({
  id: String(comp.id),
  name: comp.name,
  nameVi: comp.nameVi ?? null,
  units: comp.units.map((unit) => ({
    name: unit.name,
    row: unit.row,
    col: unit.col,
    items: unit.items.map((item) => item.name),
  })),
}));

// A live comp slug arrives from the comp panel button. Summon pseudo-units are
// spawned by traits, so they are not fielded in the setup.
function liveComp(slug: string): SimComp | null {
  const comp = meta.comps.find((entry) => entry.slug === slug) as
    | { slug: string; title: string; titleVi?: string | null; units: Array<{ name: string; row: number; col: number; items?: string[] }> }
    | undefined;
  if (!comp) return null;
  return {
    id: comp.slug,
    name: comp.title,
    nameVi: comp.titleVi ?? null,
    units: comp.units
      .filter((unit) => !LIVE_SUMMONS.has(unit.name))
      .map((unit) => ({
        name: liveUnitName(unit.name),
        row: unit.row,
        col: unit.col,
        items: Array.isArray(unit.items) ? [...unit.items] : [],
      })),
  };
}

const icons: Record<string, string | null> = Object.fromEntries(
  tft.champions.map((champion) => [
    champion.name === 'Akali (True Damage)' ? 'Akali' : champion.name,
    champion.icon as string | null,
  ]),
);

function param(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: messages[lang].meta.simulate.title, description: messages[lang].meta.simulate.description };
}

export default async function SimulatePage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{
    a?: string | string[];
    b?: string | string[];
    board?: string | string[];
    vs?: string | string[];
    star?: string | string[];
    seed?: string | string[];
  }>;
}) {
  const { lang } = await params;
  const query = await searchParams;
  const a = param(query.a);
  const b = param(query.b);
  const board = param(query.board);
  const vs = param(query.vs) ?? b;
  const comps = [...pbeComps];
  for (const slug of [a, b, vs]) {
    if (slug && !comps.some((comp) => comp.id === slug)) {
      const comp = liveComp(slug);
      if (comp) comps.push(comp);
    }
  }
  const parsedSeed = Number.parseInt(param(query.seed) ?? '', 10);
  const star: SimStar = param(query.star) === '3' ? 3 : 2;
  const initial: SimInitial = {
    a,
    b,
    board,
    vs: board ? vs : undefined,
    star,
    seed: Number.isFinite(parsedSeed) ? parsedSeed : 1,
  };
  return (
    <div className="flex flex-col gap-6">
      <PatchBar lang={lang} />
      <BattleSim lang={lang} comps={comps} icons={icons} initial={initial} />
    </div>
  );
}
