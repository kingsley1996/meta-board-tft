import Link from 'next/link';
import { HomeSimulatorFrame } from '@/components/home-simulator-frame';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

export function HomeSimulatorSpotlight({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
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

      <div className="grid gap-7 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-10">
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

          <div className="mt-5 inline-flex items-center gap-2.5 rounded-lg border border-brand/30 bg-brand/10 px-3 py-2">
            <span className="font-display text-lg leading-none font-black text-brand">{t.simulatorAccuracyValue}</span>
            <span className="max-w-[360px] text-xs leading-relaxed text-mist">{t.simulatorAccuracyNote}</span>
          </div>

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

        <div className="relative min-w-0 overflow-hidden rounded-2xl border border-line bg-page/80 p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-3">
          <div aria-hidden="true" className="flex items-center justify-between gap-2 border-b border-line/70 px-1 pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-mist/40" />
                <span className="h-1.5 w-1.5 rounded-full bg-mist/25" />
              </span>
              <span className="truncate text-[10px] font-bold tracking-[0.14em] text-fog uppercase">{t.simulatorLab}</span>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-brand/35 bg-brand/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-brand uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
              {t.simulatorSample}
            </span>
          </div>

          <div className="mt-2 h-[300px] overflow-hidden rounded-xl border border-line/80 bg-page sm:h-[350px] xl:h-[365px]">
            <HomeSimulatorFrame
              src={`/${lang}/simulate?embed=1`}
              title={t.simulatorFrameTitle}
              poster="/images/tft/simulator-poster.jpg"
              loadingLabel={t.simulatorLoading}
            />
          </div>

          <div aria-hidden="true" className="mt-2.5 flex flex-wrap gap-1.5 px-0.5">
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
          <p aria-hidden="true" className="mt-2 px-0.5 text-[9px] leading-relaxed text-mist/75">{t.simulatorReplayCaption}</p>
        </div>
      </div>
    </section>
  );
}
