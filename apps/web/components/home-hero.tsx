import Link from 'next/link';
import { CtaLink, UnitHex, tierColor } from '@/components/ui';
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import season from '@tftiq/shared/data/set.json' with { type: 'json' };
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import type { Tier } from '@/lib/tiers';

type HeroComp = {
  slug: string;
  title: string;
  titleVi?: string | null;
  tier: string;
  style: string;
  carry: string;
  units: { name: string }[];
};

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));
const comps = meta.comps as HeroComp[];

function HeroCompCard({
  comp,
  lang,
  className,
  delay,
}: {
  comp: HeroComp;
  lang: Lang;
  className: string;
  delay?: string;
}) {
  const t = messages[lang].home;
  const tier = comp.tier as Tier;
  const champion = championByName.get(comp.carry);
  const title = lang === 'vi' && comp.titleVi ? comp.titleVi : comp.title;
  const units = comp.units
    .map((unit) => ({ name: unit.name, champion: championByName.get(unit.name) }))
    .filter((unit): unit is { name: string; champion: NonNullable<typeof unit.champion> } => Boolean(unit.champion))
    .slice(0, 6);
  const color = tierColor[tier];

  return (
    <div className={`hero-float absolute ${className}`} style={delay ? { animationDelay: delay } : undefined}>
      <div
        className="relative overflow-hidden rounded-2xl border p-3 shadow-[0_22px_55px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-3.5"
        style={{
          borderColor: `color-mix(in srgb, ${color} 55%, var(--color-line))`,
          background: 'linear-gradient(180deg, rgba(21,29,34,0.94) 0%, rgba(13,19,23,0.97) 100%)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
        />
        <div className="flex items-center justify-between gap-2">
          <span
            className="rounded-md px-1.5 py-0.5 font-display text-[10px] leading-none font-black tracking-wide sm:text-[11px]"
            style={{ backgroundColor: color, color: '#160b05' }}
          >
            {tier} TIER
          </span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        </div>
        <div className="mt-2.5 flex min-w-0 items-center gap-2.5 sm:mt-3">
          <UnitHex name={comp.carry} cost={champion?.cost ?? 1} icon={champion?.icon ?? null} size={40} tip={false} />
          <div className="min-w-0">
            <p className="line-clamp-2 font-display text-[13px] leading-tight font-bold text-fog sm:text-sm">{title}</p>
            <p className="mt-0.5 truncate text-[9px] font-semibold tracking-wide text-mist uppercase sm:text-[10px]">
              {comp.style} · {messages[lang].explorer.units(comp.units.length)}
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-nowrap items-center gap-1 overflow-hidden border-t border-line/60 pt-2 sm:mt-3 sm:gap-1.5">
          {units.map((unit) => (
            <UnitHex key={unit.name} name={unit.name} cost={unit.champion.cost} icon={unit.champion.icon} size={22} tip={false} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function HomeHero({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const featureA = comps.find((comp) => comp.slug === 'jazz-kayle') ?? comps.find((comp) => comp.tier === 'A')!;
  const featureB = comps.find((comp) => comp.slug === 'classical-jazz-jhin') ?? comps.find((comp) => comp.tier === 'B')!;

  return (
    <section
      data-section="hero"
      className="relative rounded-2xl bg-[linear-gradient(125deg,color-mix(in_srgb,var(--color-brand)_65%,transparent),var(--color-line)_35%,rgba(77,156,255,0.45))] p-px shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
    >
      <div className="relative overflow-hidden rounded-[15px] px-5 py-7 sm:px-8 sm:py-9 md:px-10 md:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat"
          style={{
            backgroundImage: `url("${season.banner}")`,
            backgroundPosition: '72% 42%',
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

          <div className="relative mx-auto hidden h-[330px] w-full max-w-[430px] lg:block">
            <HeroCompCard
              comp={featureB}
              lang={lang}
              className="right-[2%] bottom-[2%] z-10 w-[56%] max-w-[220px] rotate-[2.5deg]"
              delay="-2.6s"
            />
            <HeroCompCard
              comp={featureA}
              lang={lang}
              className="top-[3%] left-[1%] z-20 w-[60%] max-w-[248px] -rotate-[2.5deg]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
