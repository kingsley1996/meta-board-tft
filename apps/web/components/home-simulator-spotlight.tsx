import Link from 'next/link';
import { HomeSampleReplay } from '@/components/home-sample-replay';
import preview from '@/lib/simulate-sample-preview.json' with { type: 'json' };
import tft from '@tftiq/shared/data/tft.json' with { type: 'json' };
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

const championByName = new Map(tft.champions.map((champion) => [champion.name, champion]));

export function HomeSimulatorSpotlight({ lang }: { lang: Lang }) {
  const t = messages[lang].home;
  const units = preview.units.map((unit) => {
    const champion = championByName.get(unit.name);
    return {
      uid: unit.uid,
      name: unit.name,
      team: unit.team as 0 | 1,
      cost: champion?.cost ?? 1,
      icon: champion?.icon ?? null,
    };
  });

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

        <HomeSampleReplay
          units={units}
          times={preview.times}
          hp={preview.hp}
          duration={preview.duration}
          winner={preview.winner as 0 | 1}
          labels={{
            lab: t.simulatorLab,
            sample: t.simulatorSample,
            blue: t.simulatorBlue,
            red: t.simulatorRed,
            winnerBlue: t.simulatorWinnerBlue,
            winnerRed: t.simulatorWinnerRed,
            chips: [t.simulatorChipReplay, t.simulatorChipDamage, t.simulatorChipTimeline],
            caption: t.simulatorReplayCaption,
          }}
        />
      </div>
    </section>
  );
}
