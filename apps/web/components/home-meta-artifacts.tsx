import Link from 'next/link';
import { ItemTile, TierChip, UnitHex, tierColor } from '@/components/ui';
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import {
  DEFAULT_BEST_IN_SLOT_QUERY,
  bestInSlotHref,
  getTopArtifacts,
  type BestInSlotGrade,
} from '@/lib/best-in-slot';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import type { Tier } from '@/lib/tiers';

const GRADE_TONE: Record<BestInSlotGrade, string> = {
  'S+': 'border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-on-brand)]',
  S: 'border-[var(--color-tier-a)] bg-[var(--color-tier-a)] text-[#160b05]',
  A: 'border-[var(--color-tier-b)] bg-[var(--color-tier-b)] text-[#160b05]',
};

type HomeMetaComp = {
  slug: string;
  title: string;
  titleVi?: string | null;
  tier: string;
  style: string;
  carry: string;
  units: { name: string }[];
  stats: { avg: number | null; games: number };
};

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));

function snapshotRows(): { patch: string; groups: { tier: Tier; rows: HomeMetaComp[] }[] } {
  const eligible = (meta.comps as HomeMetaComp[])
    .filter((comp) => (comp.tier === 'S' || comp.tier === 'A') && comp.stats.avg != null);
  const boardKey = (comp: HomeMetaComp) => [...new Set(comp.units.map((unit) => unit.name))].sort().join('|');
  const uniqueBoards = (comps: HomeMetaComp[]) => {
    const seen = new Set<string>();
    return comps.filter((comp) => {
      const key = boardKey(comp);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const ranked = (comps: HomeMetaComp[]) => [...comps].sort(
    (a, b) => a.stats.avg! - b.stats.avg! || b.stats.games - a.stats.games,
  );
  const pickDiverse = (comps: HomeMetaComp[], count: number) => {
    const picked: HomeMetaComp[] = [];
    for (const comp of ranked(uniqueBoards(comps))) {
      const units = new Set(comp.units.map((unit) => unit.name));
      const overlap = picked.some((chosen) => {
        const other = new Set(chosen.units.map((unit) => unit.name));
        const shared = [...units].filter((name) => other.has(name)).length;
        const union = new Set([...units, ...other]).size;
        return union > 0 && shared / union >= 0.45;
      });
      if (!overlap) picked.push(comp);
      if (picked.length === count) break;
    }
    return picked;
  };
  return {
    patch: meta.source.patch,
    groups: [
      { tier: 'S', rows: pickDiverse(eligible.filter((comp) => comp.tier === 'S'), 2) },
      { tier: 'A', rows: pickDiverse(eligible.filter((comp) => comp.tier === 'A'), 4) },
    ].filter((group) => group.rows.length) as { tier: Tier; rows: HomeMetaComp[] }[],
  };
}

export function HomeMetaArtifacts({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const { patch, groups } = snapshotRows();
  const artifacts = getTopArtifacts(lang, 6, 4);
  const allArtifactsHref = bestInSlotHref(lang, { ...DEFAULT_BEST_IN_SLOT_QUERY, view: 'item', category: 'artifact' });

  if (!groups.length || !artifacts.length) return null;

  return (
    <section data-section="home-meta-artifacts" className="grid items-stretch gap-4 lg:grid-cols-[1.06fr_1fr]">
      <div className="flex min-w-0 flex-col rounded-2xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-fog">{t.metaCompsTitle}</h2>
              <span className="rounded-md border border-line bg-page px-2 py-0.5 text-[10px] font-semibold text-mist">{patch}</span>
            </div>
            <p className="mt-0.5 text-xs text-mist">{t.metaCompsSub}</p>
          </div>
          <Link href={`/${lang}/tierlist/comps`} className="smooth shrink-0 text-[11px] font-semibold text-brand hover:text-fog">
            {t.metaCompsLink}
          </Link>
        </div>

        <div className="mt-3.5 flex flex-1 flex-col gap-3">
          {groups.map((group, index) => (
            <div
              key={group.tier}
              className={`flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4 ${index === groups.length - 1 ? 'flex-1' : ''}`}
            >
              <TierChip tier={group.tier} label={`${group.tier} Tier`} />
              <div className="relative flex flex-1 flex-col rounded-xl border p-3" style={{ borderColor: tierColor[group.tier] }}>
                <div className="grid flex-1 gap-1 sm:grid-cols-2">
                  {group.rows.map((comp) => {
                    const champion = championByName.get(comp.carry);
                    const title = lang === 'vi' && comp.titleVi ? comp.titleVi : comp.title;
                    return (
                      <Link
                        key={comp.slug}
                        href={`/${lang}/tierlist/comps/${comp.slug}`}
                        title={title}
                        className="smooth flex min-w-0 items-center gap-3 rounded-lg p-2 hover:bg-util"
                      >
                        <span className="relative shrink-0">
                          <UnitHex name={comp.carry} cost={champion?.cost ?? 1} icon={champion?.icon ?? null} size={44} tip={false} />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="line-clamp-2 text-sm leading-tight font-semibold text-fog">{title}</span>
                          <span className="truncate text-xs font-semibold tracking-wide text-mist uppercase">
                            {comp.style} · {messages[lang].explorer.units(comp.units.length)}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col rounded-2xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-fog">{t.artifactsTitle}</h2>
              <span className="rounded-md border border-brand/40 bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">TOP 6</span>
            </div>
            <p className="mt-0.5 text-xs text-mist">{t.artifactsSub}</p>
          </div>
          <Link href={allArtifactsHref} className="smooth shrink-0 text-[11px] font-semibold text-brand hover:text-fog">
            {t.artifactsAll}
          </Link>
        </div>

        <div className="mt-3.5 grid flex-1 auto-rows-fr gap-2.5 sm:grid-cols-2">
          {artifacts.map((card) => {
            const itemHref = bestInSlotHref(lang, { ...DEFAULT_BEST_IN_SLOT_QUERY, view: 'item', category: 'artifact', search: card.item.name });
            return (
              <article key={card.item.name} className="flex h-full min-w-0 flex-col rounded-xl border border-line bg-page/50 p-2">
                <Link href={itemHref} title={card.item.display} className="smooth flex min-w-0 items-center gap-2 hover:brightness-110">
                  <ItemTile name={card.item.name} icon={card.item.icon} size={30} />
                  <span className="line-clamp-2 text-[10.5px] leading-tight font-semibold text-fog">{card.item.display}</span>
                </Link>
                <div
                  className="mt-auto grid gap-1 border-t border-line/60 pt-1.5"
                  style={{ gridTemplateColumns: `repeat(${card.units.length}, minmax(0, 1fr))` }}
                >
                  {card.units.map(({ unit, pair }) => (
                    <Link
                      key={unit.name}
                      href={`/${lang}/champions/${unit.slug}`}
                      aria-label={`${unit.display} ${pair.grade}`}
                      title={`${unit.display} · ${pair.grade}`}
                      className="smooth flex items-center justify-center rounded-lg border border-line/70 bg-panel/60 py-0.5 hover:border-brand"
                    >
                      <span className="relative inline-flex">
                        <UnitHex name={unit.display} cost={unit.cost} icon={unit.icon} size={28} />
                        <span
                          className={`pointer-events-none absolute -top-1.5 -right-1.5 z-10 inline-flex h-[17px] min-w-[22px] items-center justify-center rounded-md border px-1 font-display text-[9px] leading-none font-bold shadow-[0_2px_5px_rgba(0,0,0,0.55)] ring-2 ring-page ${GRADE_TONE[pair.grade]}`}
                        >
                          {pair.grade}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
