import Link from 'next/link';
import { ItemTile, UnitHex, tierColor } from '@/components/ui';
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import {
  DEFAULT_BEST_IN_SLOT_QUERY,
  bestInSlotHref,
  getTopArtifacts,
  type BestInSlotGrade,
} from '@/lib/best-in-slot';
import { getCompMap, type CompMapRow } from '@/lib/comp-map';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import type { Tier } from '@/lib/tiers';

const GRADE_TONE: Record<BestInSlotGrade, string> = {
  'S+': 'border-brand bg-brand text-on-brand',
  S: 'border-brand/60 bg-brand/15 text-brand',
  A: 'border-line bg-util text-fog',
};

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));

function compactGames(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

function compSnapshotRows(lang: Lang): { patch: string; groups: { tier: Tier; rows: CompMapRow[] }[] } {
  const map = getCompMap(lang);
  const ranked = map.rows
    .filter((row) => row.tier === 'S' || row.tier === 'A')
    .sort((a, b) => {
      const tier = (a.tier === 'S' ? 0 : 1) - (b.tier === 'S' ? 0 : 1);
      return tier || a.avg - b.avg || b.games - a.games;
    })
    .slice(0, 6);
  return {
    patch: map.patch,
    groups: (['S', 'A'] as const)
      .map((tier) => ({ tier, rows: ranked.filter((row) => row.tier === tier) }))
      .filter((group) => group.rows.length),
  };
}

export function HomeMetaArtifacts({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const snapshot = compSnapshotRows(lang);
  const artifacts = getTopArtifacts(lang, 6, 4);
  const allArtifactsHref = bestInSlotHref(lang, { ...DEFAULT_BEST_IN_SLOT_QUERY, view: 'item', category: 'artifact' });

  if (!snapshot.groups.length || !artifacts.length) return null;

  return (
    <section data-section="home-meta-artifacts" className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col rounded-2xl border border-line bg-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-fog">{t.metaCompsTitle}</h2>
              <span className="rounded-md border border-line bg-page px-2 py-0.5 text-[11px] font-semibold text-mist">{snapshot.patch}</span>
            </div>
            <p className="mt-1 text-sm text-mist">{t.metaCompsSub}</p>
          </div>
          <Link href={`/${lang}/tierlist/comps`} className="smooth shrink-0 text-xs font-semibold text-brand hover:text-fog">
            {t.metaCompsLink}
          </Link>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {snapshot.groups.map((group) => (
            <div key={group.tier} className="flex gap-2.5">
              <div
                className="flex w-8 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold text-page"
                style={{ background: tierColor[group.tier] }}
              >
                {group.tier}
              </div>
              <div className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-2">
                {group.rows.map((row) => {
                  const champion = championByName.get(row.carry);
                  return (
                    <Link
                      key={row.slug}
                      href={`/${lang}/tierlist/comps/${row.slug}`}
                      title={row.name}
                      className="smooth flex min-w-0 items-center gap-3 rounded-xl border border-line bg-page/50 p-2.5 hover:border-brand"
                      style={{ borderColor: `color-mix(in srgb, ${tierColor[row.tier]} 28%, var(--color-line))` }}
                    >
                      <UnitHex name={row.carry} cost={champion?.cost ?? 1} icon={row.icon} size={42} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-fog">{row.name}</p>
                        <p className="mt-1 truncate text-[11px] text-mist">
                          {t.metaCompsStat(row.avg.toFixed(2), compactGames(row.games))}
                        </p>
                      </div>
                      <span aria-hidden="true" className="text-mist">
                        {'\u203A'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-line bg-panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-fog">{t.artifactsTitle}</h2>
              <span className="rounded-md border border-brand/40 bg-brand/15 px-2 py-0.5 text-[11px] font-semibold text-brand">TOP 6</span>
            </div>
            <p className="mt-1 text-sm text-mist">{t.artifactsSub}</p>
          </div>
          <Link href={allArtifactsHref} className="smooth shrink-0 text-xs font-semibold text-brand hover:text-fog">
            {t.artifactsAll}
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {artifacts.map((card) => {
            const itemHref = bestInSlotHref(lang, { ...DEFAULT_BEST_IN_SLOT_QUERY, view: 'item', category: 'artifact', search: card.item.name });
            return (
              <article key={card.item.name} className="flex gap-3 rounded-xl border border-line bg-page/50 p-3">
                <Link href={itemHref} title={card.item.display} className="smooth flex w-[88px] shrink-0 flex-col items-center gap-2 rounded-lg hover:brightness-110">
                  <ItemTile name={card.item.name} icon={card.item.icon} size={46} />
                  <span className="line-clamp-2 text-center text-[11px] leading-tight font-semibold text-fog">{card.item.display}</span>
                </Link>
                <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
                  {card.units.map(({ unit, pair }) => (
                    <Link
                      key={unit.name}
                      href={`/${lang}/champions/${unit.slug}`}
                      aria-label={`${unit.display} ${pair.grade}`}
                      title={`${unit.display} · ${pair.grade}`}
                      className="smooth relative flex items-center justify-center rounded-lg border border-line/70 bg-panel/60 py-1.5 hover:border-brand"
                    >
                      <UnitHex name={unit.display} cost={unit.cost} icon={unit.icon} size={34} />
                      <span
                        className={`pointer-events-none absolute -top-1 -right-1 inline-flex h-[16px] min-w-[20px] items-center justify-center rounded-md border px-1 font-display text-[9px] leading-none font-bold ${GRADE_TONE[pair.grade]}`}
                      >
                        {pair.grade}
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
