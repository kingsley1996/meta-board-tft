'use client';

import { useEffect, useState } from 'react';
import { UnitHex } from '@/components/ui';

export type SamplePreviewUnit = {
  uid: number;
  name: string;
  team: 0 | 1;
  cost: number;
  icon: string | null;
};

type Labels = {
  lab: string;
  sample: string;
  blue: string;
  red: string;
  winnerBlue: string;
  winnerRed: string;
  chips: string[];
  caption: string;
};

type Props = {
  units: SamplePreviewUnit[];
  times: number[];
  hp: number[][];
  duration: number;
  winner: 0 | 1;
  labels: Labels;
};

const PLAY_MS = 11_000;
const HOLD_MS = 1_800;
const LOOP_MS = PLAY_MS + HOLD_MS;

function UnitCell({
  unit,
  hpPct,
  size,
}: {
  unit: SamplePreviewUnit;
  hpPct: number;
  size: number;
}) {
  const alive = hpPct > 0;
  return (
    <div className="flex flex-col items-center gap-0.5" style={{ width: size }}>
      <div
        className="transition-[opacity,filter] duration-300"
        style={{ opacity: alive ? 1 : 0.24, filter: alive ? 'none' : 'grayscale(0.85)' }}
      >
        <UnitHex name={unit.name} cost={unit.cost} icon={unit.icon} size={size} tip={false} />
      </div>
      <span className="block h-[3px] w-full overflow-hidden rounded-full bg-util">
        <span
          className="block h-full rounded-full transition-[width] duration-100 ease-linear"
          style={{ width: `${hpPct}%`, background: unit.team === 0 ? '#4d9cff' : '#ff6b6b' }}
        />
      </span>
    </div>
  );
}

function TeamGrid({
  units,
  hp,
  team,
  size,
  gap,
  className,
}: {
  units: SamplePreviewUnit[];
  hp: number[];
  team: 0 | 1;
  size: number;
  gap: string;
  className: string;
}) {
  return (
    <div className={`${className} ${gap} grid-cols-4 justify-items-center`}>
      {units.map((unit, index) => (
        <UnitCell key={unit.uid} unit={unit} hpPct={hp[index] ?? 0} size={size} />
      ))}
    </div>
  );
}

export function HomeSampleReplay({ units, times, hp, duration, winner, labels }: Props) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const reduce = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setFrame(times.length - 1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) % LOOP_MS;
      const ratio = Math.min(1, elapsed / PLAY_MS);
      const index = Math.min(times.length - 1, Math.floor(ratio * (times.length - 1)));
      setFrame((previous) => (previous === index ? previous : index));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [times.length]);

  const blue = units.map((unit, index) => ({ unit, index })).filter((entry) => entry.unit.team === 0);
  const red = units.map((unit, index) => ({ unit, index })).filter((entry) => entry.unit.team === 1);
  const currentHp = hp[frame] ?? [];
  const blueHp = blue.map((entry) => currentHp[entry.index] ?? 0);
  const redHp = red.map((entry) => currentHp[entry.index] ?? 0);
  const blueAlive = blueHp.filter((value) => value > 0).length;
  const redAlive = redHp.filter((value) => value > 0).length;
  const blueUnits = blue.map((entry) => entry.unit);
  const redUnits = red.map((entry) => entry.unit);
  const isDone = frame >= times.length - 1;
  const progress = Math.min(1, (times[frame] ?? 0) / duration);
  const label = isDone
    ? (winner === 0 ? labels.winnerBlue : labels.winnerRed)
    : `${(times[frame] ?? 0).toFixed(1)}s`;

  return (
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
          <span className="truncate text-[10px] font-bold tracking-[0.14em] text-fog uppercase">{labels.lab}</span>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-brand/35 bg-brand/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-brand uppercase">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
          {labels.sample}
        </span>
      </div>

      <div className="mt-3 flex items-stretch gap-1.5 sm:gap-3">
        <div
          className="min-w-0 flex-1 rounded-xl border border-[#4d9cff]/30 bg-gradient-to-b from-[#4d9cff]/15 to-transparent p-1.5 transition-shadow duration-500 sm:p-3"
          style={isDone && winner === 0 ? { boxShadow: '0 0 0 1px rgba(77,156,255,.28), 0 0 26px rgba(77,156,255,.16)' } : undefined}
        >
          <div className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[9px] font-bold tracking-[0.12em] text-[#8cc0ff] uppercase sm:mb-2 sm:text-[10px]">
            <span className="truncate">{labels.blue}</span>
            <span className="shrink-0 tabular-nums opacity-70">{blueAlive}/{blueUnits.length}</span>
          </div>
          <TeamGrid units={blueUnits} hp={blueHp} team={0} size={22} gap="gap-1" className="grid sm:hidden" />
          <TeamGrid units={blueUnits} hp={blueHp} team={0} size={32} gap="gap-2" className="hidden sm:grid" />
        </div>

        <div className="flex shrink-0 flex-col items-center justify-center gap-1">
          <span className="relative grid h-9 w-9 place-items-center rounded-full border border-brand/60 bg-[radial-gradient(circle_at_35%_25%,rgba(255,107,61,.42),rgba(13,19,23,.96)_68%)] font-display text-sm font-black tracking-tight text-brand italic shadow-[0_0_0_4px_rgba(255,107,61,.08),0_0_24px_rgba(255,107,61,.28)] sm:h-12 sm:w-12 sm:text-xl">
            <span className="absolute inset-[3px] rounded-full border border-brand/25 sm:inset-[5px]" />
            <span className="relative">VS</span>
          </span>
          <span className="text-[8px] font-bold tracking-[0.16em] text-mist uppercase sm:text-[9px]">8v8</span>
        </div>

        <div
          className="min-w-0 flex-1 rounded-xl border border-[#ff6b6b]/30 bg-gradient-to-b from-[#ff6b6b]/15 to-transparent p-1.5 transition-shadow duration-500 sm:p-3"
          style={isDone && winner === 1 ? { boxShadow: '0 0 0 1px rgba(255,107,107,.28), 0 0 26px rgba(255,107,107,.16)' } : undefined}
        >
          <div className="mb-1.5 flex items-center justify-between gap-1 px-0.5 text-[9px] font-bold tracking-[0.12em] text-[#ffb3b3] uppercase sm:mb-2 sm:text-[10px]">
            <span className="truncate">{labels.red}</span>
            <span className="shrink-0 tabular-nums opacity-70">{redAlive}/{redUnits.length}</span>
          </div>
          <TeamGrid units={redUnits} hp={redHp} team={1} size={22} gap="gap-1" className="grid sm:hidden" />
          <TeamGrid units={redUnits} hp={redHp} team={1} size={32} gap="gap-2" className="hidden sm:grid" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-line/70 bg-panel/70 px-2.5 py-2 sm:px-3">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-brand/50 bg-brand/15 text-[9px] text-brand sm:h-7 sm:w-7 sm:text-[10px]">▶</span>
        <div className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-util">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4d9cff] via-brand to-[#ff6b6b]"
            style={{ width: `${progress * 100}%` }}
          />
          <span className="absolute top-1/2 left-[14%] h-2.5 w-px -translate-y-1/2 bg-page/80" />
          <span className="absolute top-1/2 left-[33%] h-2.5 w-px -translate-y-1/2 bg-page/80" />
        </div>
        <span
          className={`min-w-[54px] shrink-0 text-right font-mono text-[9px] tabular-nums sm:text-[10px] ${isDone ? 'font-semibold text-brand' : 'text-mist'}`}
        >
          {label}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {labels.chips.map((chip) => (
          <span
            key={chip}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-panel/80 px-2 py-1 text-[9px] font-semibold tracking-wide text-mist uppercase sm:text-[10px]"
          >
            <span className="h-1 w-1 rounded-full bg-brand" />
            {chip}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[9px] leading-relaxed text-mist/75">{labels.caption}</p>
    </div>
  );
}
