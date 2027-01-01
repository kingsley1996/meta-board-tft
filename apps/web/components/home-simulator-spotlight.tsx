import Link from 'next/link';
import { UnitHex } from '@/components/ui';
import meta from '@tftiq/shared/data/meta.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

type SimUnit = { name: string; stars?: number | null };
type SimComp = { slug: string; tier: string; title: string; units: SimUnit[] };

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));
const comps = meta.comps as SimComp[];

function findComp(slug: string, fallbackTier: string): SimComp | undefined {
  return comps.find((comp) => comp.slug === slug)
    ?? comps.find((comp) => comp.tier === fallbackTier && comp.units.some((unit) => championByName.has(unit.name)))
    ?? comps.find((comp) => comp.units.some((unit) => championByName.has(unit.name)));
}

function spotlightUnits(comp: SimComp | undefined) {
  if (!comp) return [];
  return comp.units
    .map((unit) => ({ ...unit, champion: championByName.get(unit.name) }))
    .filter((unit): unit is SimUnit & { champion: NonNullable<typeof unit.champion> } => Boolean(unit.champion))
    .slice(0, 8);
}

function TeamGrid({
  units,
  size,
  gap,
  className,
}: {
  units: ReturnType<typeof spotlightUnits>;
  size: number;
  gap: string;
  className: string;
}) {
  return (
    <div className={`${className} ${gap} grid-cols-4 justify-items-center`}>
      {units.map((unit, index) => (
        <UnitHex
          key={`${unit.name}-${index}`}
          name={unit.name}
          cost={unit.champion.cost}
          icon={unit.champion.icon ?? null}
          size={size}
          tip={false}
        />
      ))}
    </div>
  );
}

export function HomeSimulatorSpotlight({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const blueUnits = spotlightUnits(findComp('renegade-qiyana-reroll', 'S'));
  const redUnits = spotlightUnits(findComp('k-da-ahri-yuumi', 'A'));
  const chips = [t.simulatorChipReplay, t.simulatorChipDamage, t.simulatorChipTimeline];

  return (
    <section
      data-section="simulator-spotlight"
      className="relative isolate overflow-hidden rounded-2xl border border-brand/35 bg-gradient-to-br from-brand/15 via-panel to-panel p-5 shadow-[0_16px_48px_color-mix(in_srgb,var(--color-brand)_12%,transparent)] md:p-8"
    >
      <span aria-hidden="true" className="hex pointer-events-none absolute -top-20 -left-16 -z-10 h-64 w-52 -rotate-12 bg-brand/10" />
      <span aria-hidden="true" className="hex pointer-events-none absolute -right-12 -bottom-24 -z-10 h-64 w-52 rotate-12 bg-[#4d9cff]/10" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        style={{ backgroundImage: 'radial-gradient(circle at 78% 35%, rgba(255,107,61,.16), transparent 42%)' }}
      />

      <div className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-10">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-brand uppercase">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_8px_var(--color-brand)]" />
            {t.simulatorKicker}
          </p>
          <h2 className="mt-2 max-w-[520px] font-display text-3xl leading-[1.08] font-bold tracking-tight text-fog md:text-4xl">
            {t.simulatorTitle}
          </h2>
          <p className="mt-3 max-w-[530px] text-sm leading-relaxed text-mist md:text-base">{t.simulatorBody}</p>

          <ul className="mt-5 flex flex-col gap-2.5">
            {t.simulatorPoints.map((point, index) => (
              <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-mist">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-brand/35 bg-brand/10 font-display text-[10px] leading-none font-bold text-brand">
                  {index + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/${lang}/simulate`}
              className="smooth inline-flex items-center gap-2 rounded-lg border border-brand bg-brand px-5 py-2.5 text-sm font-bold text-on-brand shadow-[0_8px_24px_rgba(255,107,61,0.25)] hover:bg-brand-deep"
            >
              <span aria-hidden="true">▶</span>
              {t.simulatorCta}
            </Link>
            <span className="max-w-[280px] text-xs leading-relaxed text-mist">{t.simulatorNote}</span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative min-w-0 overflow-hidden rounded-2xl border border-line bg-page/80 p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line/70 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-mist/40" />
                <span className="h-1.5 w-1.5 rounded-full bg-mist/25" />
              </span>
              <span className="truncate text-[10px] font-bold tracking-[0.14em] text-fog uppercase">{t.simulatorLab}</span>
            </div>
            <span className="shrink-0 rounded-full border border-brand/35 bg-brand/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-brand uppercase">
              {t.simulatorSample}
            </span>
          </div>

          <div className="mt-3 flex items-stretch gap-1.5 sm:gap-3">
            <div className="min-w-0 flex-1 rounded-xl border border-[#4d9cff]/30 bg-gradient-to-b from-[#4d9cff]/15 to-transparent p-1.5 sm:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[9px] font-bold tracking-[0.12em] text-[#8cc0ff] uppercase sm:mb-2 sm:text-[10px]">
                <span className="truncate">{t.simulatorBlue}</span>
                <span className="shrink-0 tabular-nums opacity-70">{blueUnits.length}</span>
              </div>
              <TeamGrid units={blueUnits} size={22} gap="gap-1" className="grid sm:hidden" />
              <TeamGrid units={blueUnits} size={32} gap="gap-2" className="hidden sm:grid" />
            </div>

            <div className="flex shrink-0 flex-col items-center justify-center gap-1">
              <span className="relative grid h-9 w-9 place-items-center rounded-full border border-brand/60 bg-[radial-gradient(circle_at_35%_25%,rgba(255,107,61,.42),rgba(13,19,23,.96)_68%)] font-display text-sm font-black tracking-tight text-brand italic shadow-[0_0_0_4px_rgba(255,107,61,.08),0_0_24px_rgba(255,107,61,.28)] sm:h-12 sm:w-12 sm:text-xl">
                <span className="absolute inset-[3px] rounded-full border border-brand/25 sm:inset-[5px]" />
                <span className="relative">VS</span>
              </span>
              <span className="text-[8px] font-bold tracking-[0.16em] text-mist uppercase sm:text-[9px]">8v8</span>
            </div>

            <div className="min-w-0 flex-1 rounded-xl border border-[#ff6b6b]/30 bg-gradient-to-b from-[#ff6b6b]/15 to-transparent p-1.5 sm:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[9px] font-bold tracking-[0.12em] text-[#ffb3b3] uppercase sm:mb-2 sm:text-[10px]">
                <span className="truncate">{t.simulatorRed}</span>
                <span className="shrink-0 tabular-nums opacity-70">{redUnits.length}</span>
              </div>
              <TeamGrid units={redUnits} size={22} gap="gap-1" className="grid sm:hidden" />
              <TeamGrid units={redUnits} size={32} gap="gap-2" className="hidden sm:grid" />
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-line/70 bg-panel/70 px-2.5 py-2 sm:px-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-brand/50 bg-brand/15 text-[9px] text-brand sm:h-7 sm:w-7 sm:text-[10px]">▶</span>
            <div className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-util">
              <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-[#4d9cff] via-brand to-[#ff6b6b]" />
              <span className="absolute top-1/2 left-[14%] h-2.5 w-px -translate-y-1/2 bg-page/80" />
              <span className="absolute top-1/2 left-[33%] h-2.5 w-px -translate-y-1/2 bg-page/80" />
              <span className="absolute top-1/2 left-[58%] h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-fog" />
            </div>
            <span className="shrink-0 font-mono text-[9px] text-mist tabular-nums sm:text-[10px]">14.2s</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-panel/80 px-2 py-1 text-[9px] font-semibold tracking-wide text-mist uppercase sm:text-[10px]"
              >
                <span className="h-1 w-1 rounded-full bg-brand" />
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
