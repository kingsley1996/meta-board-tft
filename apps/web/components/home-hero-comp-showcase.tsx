'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UnitHex, tierColor } from '@/components/ui';
import type { Tier } from '@/lib/tiers';

export type HeroCompCardData = {
  slug: string;
  href: string;
  title: string;
  style: string;
  tier: Tier;
  trend: 'up' | 'down';
  trendData: {
    series: { day: string; avg: number }[];
  } | null;
  avgPlacement: number | null;
  pickRatePct: number | null;
  carryCost: number;
  carryIcon: string | null;
  units: { name: string; cost: number; icon: string | null }[];
};

const VISIBLE_CARDS = 3;

function TrendSparkline({ series, color }: { series: { avg: number }[]; color: string }) {
  if (series.length < 2) return null;
  const width = 44;
  const height = 20;
  const pad = 2.5;
  const values = series.map((point) => point.avg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  // Lower average placement is better, so the best value sits at the top.
  const coords = values.map((value, index) => ({
    x: pad + (index / (values.length - 1)) * (width - pad * 2),
    y: pad + ((value - min) / span) * (height - pad * 2),
  }));
  const last = coords.at(-1)!;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-5 w-10 shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        points={coords.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="1.8" fill={color} />
    </svg>
  );
}

export function HomeHeroCompShowcase({
  cards,
  labels,
}: {
  cards: HeroCompCardData[];
  labels: { title: string; up: string; down: string; avg: string; pick: string };
}) {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || cards.length <= VISIBLE_CARDS) return;
    const reduce = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setOffset((value) => (value + 1) % cards.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [cards.length, paused]);

  if (!cards.length) return null;
  const visible = Array.from({ length: Math.min(VISIBLE_CARDS, cards.length) }, (_, index) => cards[(offset + index) % cards.length]!);

  return (
    <div
      className="relative mx-auto hidden h-[320px] w-full max-w-[440px] flex-col lg:flex"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/35 bg-page/75 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-brand uppercase backdrop-blur-sm">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-50" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
        </span>
        {labels.title}
      </span>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        {visible.map((card, slot) => {
          const color = tierColor[card.tier];
          const up = card.trend === 'up';
          const trendColor = up ? 'var(--color-tier-c)' : 'var(--color-tier-s)';
          return (
            <Link
              key={`${offset}-${card.slug}`}
              href={card.href}
              title={card.title}
              className={`${up ? 'hero-trend-rise' : 'hero-trend-fall'} smooth block w-[min(380px,92%)] ${
                slot === 0 ? 'self-start' : slot === 1 ? 'self-end' : 'self-center'
              }`}
              style={{ animationDelay: `${slot * 130}ms` }}
            >
              <div
                className="flex h-[72px] items-center gap-2 rounded-xl border border-line/85 bg-panel/90 px-2.5 shadow-[0_10px_26px_rgba(0,0,0,0.35)] backdrop-blur-md"
                style={{ borderColor: `color-mix(in srgb, ${color} 35%, var(--color-line))` }}
              >
                <span
                  className="grid h-5 w-5 shrink-0 place-items-center rounded font-display text-[10px] leading-none font-black"
                  style={{ backgroundColor: color, color: '#160b05' }}
                >
                  {card.tier}
                </span>
                <UnitHex name={card.title} cost={card.carryCost} icon={card.carryIcon} size={28} tip={false} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs leading-tight font-semibold text-fog">{card.title}</p>
                  <div className="mt-1 flex items-center gap-0.5">
                    {card.units.map((unit) => (
                      <UnitHex key={unit.name} name={unit.name} cost={unit.cost} icon={unit.icon} size={17} tip={false} />
                    ))}
                  </div>
                  <p className="mt-0.5 truncate text-[8.5px] font-semibold tracking-wide text-mist uppercase">
                    {card.style}
                    {card.pickRatePct != null ? ` · ${labels.pick} ${card.pickRatePct.toFixed(1)}%` : ''}
                    {card.avgPlacement != null ? ` · ${labels.avg} ${card.avgPlacement.toFixed(2)}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {card.trendData ? <TrendSparkline series={card.trendData.series} color={trendColor} /> : null}
                  <span
                    className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] leading-none font-bold uppercase"
                    style={{
                      color: trendColor,
                      backgroundColor: up ? 'rgba(105,219,124,0.13)' : 'rgba(255,84,112,0.13)',
                    }}
                  >
                    <span aria-hidden="true">{up ? '▲' : '▼'}</span>
                    {up ? labels.up : labels.down}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
