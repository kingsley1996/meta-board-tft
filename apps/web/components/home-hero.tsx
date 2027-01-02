import Link from 'next/link';
import { CtaLink } from '@/components/ui';
import { HomeHeroCompShowcase, type HeroCompCardData } from '@/components/home-hero-comp-showcase';
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import season from '@tftiq/shared/data/set.json' with { type: 'json' };
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import type { Tier } from '@/lib/tiers';

type HeroTrendData = {
  avgDelta: number;
  pickDeltaPct: number;
  series: { day: string; avg: number }[];
};

type HeroComp = {
  slug: string;
  title: string;
  titleVi?: string | null;
  tier: string;
  style: string;
  trend?: 'up' | 'down' | null;
  trendData?: HeroTrendData | null;
  carry: string;
  units: { name: string }[];
};

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));
const comps = meta.comps as HeroComp[];

const hasTrend = (comp: HeroComp): comp is HeroComp & { trend: 'up' | 'down'; trendData: HeroTrendData } =>
  (comp.trend === 'up' || comp.trend === 'down')
  && comp.trendData != null
  && comp.trendData.series.length >= 2;

function heroCardData(comp: HeroComp & { trend: 'up' | 'down'; trendData: HeroTrendData }, lang: Lang): HeroCompCardData {
  const champion = championByName.get(comp.carry);
  const units = comp.units
    .map((unit) => ({ name: unit.name, champion: championByName.get(unit.name) }))
    .filter((unit): unit is { name: string; champion: NonNullable<typeof unit.champion> } => Boolean(unit.champion))
    .slice(0, 1)
    .map((unit) => ({ name: unit.name, cost: unit.champion.cost, icon: unit.champion.icon ?? null }));
  return {
    slug: comp.slug,
    title: lang === 'vi' && comp.titleVi ? comp.titleVi : comp.title,
    style: comp.style,
    tier: comp.tier as Tier,
    trend: comp.trend,
    trendData: {
      avgDelta: comp.trendData.avgDelta,
      pickDeltaPct: comp.trendData.pickDeltaPct,
      series: comp.trendData.series.map(({ day, avg }) => ({ day, avg })),
    },
    carryCost: champion?.cost ?? 1,
    carryIcon: champion?.icon ?? null,
    units,
  };
}

const SHOWCASE_SLUGS = [
  'trickshot-k-da-draven-kai-sa-reroll',
  'locke-aurora',
  'renegade-qiyana-reroll',
  'classical-jazz-jhin',
  'sett',
  'tibbers-i-can-t-see-the-stage-annie-hero-augment',
];
const TIER_ORDER = ['S', 'A', 'B', 'C', 'D', 'X'];

function showcaseComps(): Array<HeroComp & { trend: 'up' | 'down'; trendData: HeroTrendData }> {
  const bySlug = new Map(comps.map((comp) => [comp.slug, comp]));
  const picked = SHOWCASE_SLUGS
    .map((slug) => bySlug.get(slug))
    .filter((comp): comp is HeroComp & { trend: 'up' | 'down'; trendData: HeroTrendData } => Boolean(comp && hasTrend(comp)));
  if (picked.length < SHOWCASE_SLUGS.length) {
    const extra = comps
      .filter(hasTrend)
      .filter((comp) => !picked.some((chosen) => chosen.slug === comp.slug))
      .sort((a, b) =>
        TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)
        || Math.abs(b.trendData.avgDelta) - Math.abs(a.trendData.avgDelta));
    picked.push(...extra.slice(0, SHOWCASE_SLUGS.length - picked.length));
  }
  return picked;
}

export function HomeHero({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const showcaseCards = showcaseComps().map((comp) => heroCardData(comp, lang));

  return (
    <section
      data-section="hero"
      className="relative rounded-2xl bg-[linear-gradient(125deg,color-mix(in_srgb,var(--color-brand)_65%,transparent),var(--color-line)_35%,rgba(77,156,255,0.45))] p-px shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
    >
      <div className="relative overflow-hidden rounded-[15px] px-5 py-7 sm:px-8 sm:py-9 md:px-10 md:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat bg-[position:72%_42%] lg:bg-[length:100%_auto] lg:bg-[position:230px_100%]"
          style={{
            backgroundImage: `url("${season.banner}")`,
            filter: 'brightness(1.18) saturate(1.12)',
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-page/78 lg:hidden" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block lg:bg-[linear-gradient(90deg,var(--color-page)_0%,rgba(13,19,23,0.95)_34%,rgba(13,19,23,0.76)_54%,rgba(13,19,23,0.24)_76%,rgba(13,19,23,0.04)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand/15 blur-3xl"
        />
        <span aria-hidden="true" className="hex pointer-events-none absolute -bottom-14 -left-10 h-48 w-40 -rotate-12 bg-brand/10" />
        <span aria-hidden="true" className="hex pointer-events-none absolute top-8 right-[38%] hidden h-20 w-16 rotate-12 bg-[#4d9cff]/10 lg:block" />

        <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/45 bg-page/75 px-3.5 py-1 text-[10px] font-bold tracking-[0.16em] text-brand uppercase backdrop-blur-sm">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tier-c opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-tier-c" />
                </span>
                {t.heroLive(meta.source.patch)}
              </span>
            </div>

            <h1 className="mt-4 max-w-[600px] font-display text-[38px] leading-[1.02] font-bold tracking-tight text-fog drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-5xl lg:text-[54px]">
              {t.headline} <span className="text-brand">{t.headlineAccent}</span>
            </h1>
            <p className="mt-4 max-w-[510px] text-sm leading-relaxed text-mist drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:text-base">
              {t.sub}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <CtaLink href={`/${lang}/tierlist/comps`}>{t.browseComps}</CtaLink>
              <CtaLink href={`/${lang}/guides`} kind="ghost">{t.readGuides}</CtaLink>
              <Link
                href={`/${lang}/temple`}
                className="smooth inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-mist hover:text-brand"
              >
                <span aria-hidden="true">✦</span>
                {t.prayLuck}
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-line/80 bg-page/65 px-3 py-1 text-[11px] font-semibold text-fog backdrop-blur-sm">
                {t.heroStatComps(meta.comps.length)}
              </span>
              <span className="rounded-full border border-line/80 bg-page/65 px-3 py-1 text-[11px] font-semibold text-fog backdrop-blur-sm">
                {t.badge}
              </span>
              <span className="rounded-full border border-brand/35 bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand backdrop-blur-sm">
                {t.heroStatSim}
              </span>
            </div>
          </div>

          <HomeHeroCompShowcase
            cards={showcaseCards}
            labels={{ title: t.heroTrendTitle, up: t.heroTrendUp, down: t.heroTrendDown }}
          />
        </div>
      </div>
    </section>
  );
}
