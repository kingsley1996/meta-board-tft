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

const SLOT_STYLES = [
  { left: '0%', top: '2%', zIndex: 20, opacity: 1, transform: 'rotate(-2.5deg)' },
  { left: '38%', top: '43%', zIndex: 10, opacity: 1, transform: 'rotate(2.5deg)' },
  { left: '18%', top: '94%', zIndex: 0, opacity: 0, transform: 'rotate(0deg) scale(0.94)' },
];

export function HomeHeroCompShowcase({ cards }: { cards: HeroCompCardData[] }) {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || cards.length < 2) return;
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
      {cards.map((card, index) => {
        const slot = (index - offset + cards.length) % cards.length;
        const position = SLOT_STYLES[Math.min(slot, SLOT_STYLES.length - 1)]!;
        const hidden = slot >= SLOT_STYLES.length - 1;
        const color = tierColor[card.tier];
        return (
          <div
            key={card.slug}
            aria-hidden={hidden}
            className="absolute w-[58%] max-w-[248px]"
            style={{
              left: position.left,
              top: position.top,
              zIndex: position.zIndex,
              opacity: position.opacity,
              transform: position.transform,
              transition: 'left 900ms cubic-bezier(.22,.8,.25,1), top 900ms cubic-bezier(.22,.8,.25,1), opacity 900ms ease, transform 900ms cubic-bezier(.22,.8,.25,1)',
            }}
          >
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
                  {card.tier} TIER
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-line/80 bg-page/70 px-1.5 py-0.5 font-mono text-[9px] leading-none font-bold text-fog">
                  <span className="text-brand">#{slot + 1}</span>
                </span>
              </div>
              <div className="mt-2.5 flex min-w-0 items-center gap-2.5 sm:mt-3">
                <UnitHex name={card.units[0]?.name ?? card.title} cost={card.carryCost} icon={card.carryIcon} size={40} tip={false} />
                <div className="min-w-0">
                  <p className="line-clamp-2 font-display text-[13px] leading-tight font-bold text-fog sm:text-sm">{card.title}</p>
                  <p className="mt-0.5 truncate text-[9px] font-semibold tracking-wide text-mist uppercase sm:text-[10px]">
                    {card.style} · {card.unitsLabel}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex flex-nowrap items-center gap-1 overflow-hidden border-t border-line/60 pt-2 sm:mt-3 sm:gap-1.5">
                {card.units.map((unit) => (
                  <UnitHex key={unit.name} name={unit.name} cost={unit.cost} icon={unit.icon} size={22} tip={false} />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
