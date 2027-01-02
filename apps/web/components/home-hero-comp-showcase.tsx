'use client';

import { useEffect, useState } from 'react';
import { UnitHex, tierColor } from '@/components/ui';
import type { Tier } from '@/lib/tiers';

export type HeroCompCardData = {
  slug: string;
  title: string;
  style: string;
  tier: Tier;
  unitsLabel: string;
  carryCost: number;
  carryIcon: string | null;
  units: { name: string; cost: number; icon: string | null }[];
};

const VISIBLE_ROWS = 4;
const ROW_STEP = 72;
const HIDDEN_TOP = 286;

export function HomeHeroCompShowcase({
  cards,
  rankingLabel,
}: {
  cards: HeroCompCardData[];
  rankingLabel: string;
}) {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || cards.length <= VISIBLE_ROWS) return;
    const reduce = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setOffset((value) => (value + 1) % cards.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [cards.length, paused]);

  if (!cards.length) return null;

  return (
    <div
      className="relative mx-auto hidden h-[330px] w-full max-w-[430px] lg:block"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center justify-between px-1">
        <span className="flex items-center gap-2 rounded-full border border-brand/35 bg-page/75 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-brand uppercase backdrop-blur-sm">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
          </span>
          {rankingLabel}
        </span>
        <span className="rounded-full border border-line/70 bg-page/65 px-2 py-0.5 font-mono text-[9px] text-mist backdrop-blur-sm">#1–#{VISIBLE_ROWS}</span>
      </div>

      <div className="relative mt-2.5 h-[292px]">
        {cards.map((card, index) => {
          const slot = (index - offset + cards.length) % cards.length;
          const hidden = slot >= VISIBLE_ROWS;
          const top = hidden ? HIDDEN_TOP : slot * ROW_STEP;
          const color = tierColor[card.tier];
          return (
            <div
              key={card.slug}
              aria-hidden={hidden}
              className="absolute inset-x-0 flex h-16 items-center gap-2 rounded-xl border px-2.5 shadow-[0_10px_26px_rgba(0,0,0,0.35)] backdrop-blur-md sm:gap-2.5"
              style={{
                top,
                zIndex: VISIBLE_ROWS - slot,
                opacity: hidden ? 0 : 1,
                borderColor: slot === 0
                  ? `color-mix(in srgb, ${color} 62%, var(--color-line))`
                  : 'var(--color-line)',
                background: slot === 0
                  ? `linear-gradient(180deg, color-mix(in srgb, ${color} 12%, var(--color-panel)) 0%, rgba(13,19,23,0.96) 100%)`
                  : 'linear-gradient(180deg, rgba(21,29,34,0.92) 0%, rgba(13,19,23,0.96) 100%)',
                transition: 'top 900ms cubic-bezier(.22,.8,.25,1), opacity 700ms ease, border-color 500ms ease, background 500ms ease',
              }}
            >
              <span
                className="w-6 shrink-0 text-center font-display text-sm leading-none font-black"
                style={{ color: slot === 0 ? 'var(--color-brand)' : 'var(--color-mist)' }}
              >
                #{slot + 1}
              </span>
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md font-display text-[11px] leading-none font-black"
                style={{ backgroundColor: color, color: '#160b05' }}
              >
                {card.tier}
              </span>
              <UnitHex name={card.units[0]?.name ?? card.title} cost={card.carryCost} icon={card.carryIcon} size={34} tip={false} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xs leading-tight font-bold text-fog sm:text-[13px]">{card.title}</p>
                <p className="mt-0.5 truncate text-[9px] font-semibold tracking-wide text-mist uppercase sm:text-[10px]">
                  {card.style} · {card.unitsLabel}
                </p>
              </div>
              <div className="hidden shrink-0 items-center gap-1 sm:flex">
                {card.units.slice(0, 4).map((unit) => (
                  <UnitHex key={unit.name} name={unit.name} cost={unit.cost} icon={unit.icon} size={17} tip={false} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
