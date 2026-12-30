'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { CombatRecord } from '@tftiq/engine';
import { HexBoard } from '@/components/hex-board';
import { UnitHex } from '@/components/ui';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import {
  builderToSetup,
  compToSetup,
  requestSimulation,
  summarize,
  unitStatesAt,
  type SimComp,
  type SimInitial,
  type SimStar,
  type UnitState,
} from '@/lib/battle-sim';

const ROW_H = Math.sqrt(3) / 2;
const HEX_H = 2 / Math.sqrt(3);
const BOARD_H = 3 * ROW_H + HEX_H;

const compLabel = (lang: Lang, comp: SimComp) => (lang === 'vi' && comp.nameVi ? comp.nameVi : comp.name);
const selectClass = 'smooth w-full rounded-lg border border-line bg-page px-2 py-1.5 text-xs font-semibold text-fog';

function TeamBoard({ team, states, icons }: { team: 0 | 1; states: UnitState[]; icons: Record<string, string | null> }) {
  const baseY = team === 0 ? 4 * ROW_H : 0;
  return (
    <div className="relative">
      <HexBoard />
      <div className="pointer-events-none absolute inset-[14px_12px]">
        {states.filter((state) => state.team === team).map((state) => {
          const top = ((state.y - baseY + HEX_H / 2) / BOARD_H) * 100;
          const left = ((state.x + 0.5) / 7.5) * 100;
          const hp = state.maxHp > 0 ? Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100)) : 0;
          return (
            <div
              key={state.uid}
              className="absolute w-[30px] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%`, top: `${top}%`, opacity: state.alive ? 1 : 0.25 }}
            >
              <UnitHex
                name={state.name}
                cost={state.cost}
                icon={icons[state.name] ?? null}
                size={30}
                tip={false}
                frame={team === 0 ? '#3b82f6' : '#ef4444'}
              />
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded bg-black/70">
                <div className="h-full bg-emerald-400" style={{ width: `${hp}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BattleSim({
  lang,
  comps,
  icons,
  initial,
}: {
  lang: Lang;
  comps: SimComp[];
  icons: Record<string, string | null>;
  initial: SimInitial;
}) {
  const t = messages[lang].simulate;
  const board = initial.board;
  const [aId, setAId] = useState(() =>
    initial.a && comps.some((comp) => comp.id === initial.a) ? initial.a : comps[0]?.id ?? '',
  );
  const initialB = board ? initial.vs : initial.b;
  const [bId, setBId] = useState(() =>
    initialB && comps.some((comp) => comp.id === initialB) ? initialB : comps[1]?.id ?? comps[0]?.id ?? '',
  );
  const [star, setStar] = useState<SimStar>(initial.star);
  const [seed, setSeed] = useState(String(initial.seed));
  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState<CombatRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  const compA = comps.find((comp) => comp.id === aId);
  const compB = comps.find((comp) => comp.id === bId);
  const summary = useMemo(() => (rec ? summarize(rec) : null), [rec]);
  const states = useMemo(() => (rec ? unitStatesAt(rec, time) : []), [rec, time]);

  useEffect(() => {
    if (!playing || !rec) return;
    const id = setInterval(() => setTime((value) => Math.min(rec.end, value + 0.05)), 50);
    return () => clearInterval(id);
  }, [playing, rec]);

  useEffect(() => {
    if (playing && rec && time >= rec.end) setPlaying(false);
  }, [playing, rec, time]);

  const run = async () => {
    const setup = [
      ...(board ? builderToSetup(board, star) : compA ? compToSetup(compA, 0, star) : []),
      ...(compB ? compToSetup(compB, 1, star) : []),
    ];
    const parsedSeed = Number.parseInt(seed, 10);
    setLoading(true);
    setError(null);
    setRec(null);
    setPlaying(false);
    setTime(0);
    const response = await requestSimulation({ setup, seed: Number.isFinite(parsedSeed) ? parsedSeed : 1 });
    setLoading(false);
    if (response.ok) {
      setRec(response.rec);
      setTime(0);
      return;
    }
    if (response.status === 429) setError(t.rateLimited(Math.max(1, Math.ceil(response.retryAfter ?? 60))));
    else if (response.status === 400) setError(`${t.invalid}: ${response.error}`);
    else if (response.status === 0) setError(t.offline);
    else setError(t.failed);
  };

  return (
    <div data-section="battle-sim" className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">{t.kicker}</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-fog">{t.title}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-mist">{t.sub}</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-panel p-4">
        <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-xs font-semibold text-mist">
          {t.teamA}
          {board ? (
            <span className="flex flex-col gap-1 rounded-lg border border-line bg-page px-2 py-1.5 text-xs font-normal text-fog">
              <span>{t.fromBuilder}</span>
              <Link href={`/${lang}/builder?b=${board}`} className="smooth text-xs font-semibold text-brand hover:text-brand-deep">
                {t.editBoard}
              </Link>
            </span>
          ) : (
            <select value={aId} onChange={(event) => setAId(event.target.value)} className={selectClass}>
              {comps.map((comp) => (
                <option key={comp.id} value={comp.id}>{compLabel(lang, comp)}</option>
              ))}
            </select>
          )}
        </label>
        <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-xs font-semibold text-mist">
          {t.teamB}
          <select value={bId} onChange={(event) => setBId(event.target.value)} className={selectClass}>
            {comps.map((comp) => (
              <option key={comp.id} value={comp.id}>{compLabel(lang, comp)}</option>
            ))}
          </select>
        </label>
        <label className="flex w-24 flex-col gap-1 text-xs font-semibold text-mist">
          {t.stars}
          <select value={star} onChange={(event) => setStar(Number(event.target.value) as SimStar)} className={selectClass}>
            <option value={2}>{t.starOption(2)}</option>
            <option value={3}>{t.starOption(3)}</option>
          </select>
        </label>
        <label className="flex w-24 flex-col gap-1 text-xs font-semibold text-mist">
          {t.seed}
          <input
            type="number"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            className="smooth w-full rounded-lg border border-line bg-page px-2 py-1.5 text-xs font-semibold text-fog"
          />
        </label>
        <button
          type="button"
          onClick={run}
          disabled={loading}
          className="smooth rounded-full border border-brand bg-brand px-5 py-2 text-sm font-semibold text-on-brand hover:bg-brand-deep disabled:opacity-50"
        >
          {loading ? t.running : t.run}
        </button>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-line bg-panel px-4 py-3 text-sm text-tier-a">{error}</p>
      ) : null}

      {rec && summary ? (
        <div className="flex flex-col gap-4">
          <section className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-line bg-panel px-4 py-3">
            <p className="font-display text-xl font-bold text-fog">
              {summary.winner === 0 ? t.teamAWins : summary.winner === 1 ? t.teamBWins : t.draw}
            </p>
            <span className="text-sm text-mist">{t.duration(summary.duration.toFixed(1))}</span>
            <span className="text-xs text-mist">{t.seedLabel(rec.seed)}</span>
            <span className="w-full text-xs text-mist">{t.referenceNote}</span>
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            {([0, 1] as const).map((team) => (
              <section key={team} className="rounded-xl border border-line bg-panel p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mist">
                  {team === 0 ? t.teamA : t.teamB} · {t.activeTraits}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(rec.traits[String(team)] ?? [])
                    .filter((trait) => trait.tier >= 0)
                    .sort((a, b) => b.tier - a.tier || b.count - a.count)
                    .map((trait) => (
                      <span key={trait.name} className="rounded-full border border-line bg-util px-2 py-0.5 text-[11px] font-semibold text-fog">
                        {trait.name} <span className="text-brand">{trait.count}</span>
                      </span>
                    ))}
                </div>
              </section>
            ))}
          </div>

          <section className="overflow-x-auto rounded-xl border border-line bg-panel p-4">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-mist">
                <tr>
                  <th className="pb-2 pr-3">{t.colUnit}</th>
                  <th className="pb-2 pr-3">{t.colStars}</th>
                  <th className="pb-2 pr-3">{t.colDamage}</th>
                  <th className="pb-2 pr-3">{t.colHealing}</th>
                  <th className="pb-2">{t.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {[...summary.units].sort((a, b) => a.team - b.team || b.damage - a.damage).map((unit) => (
                  <tr key={unit.uid} className="border-t border-line/60 text-fog">
                    <td className="py-1.5 pr-3">
                      <span className="flex items-center gap-2">
                        <UnitHex name={unit.name} cost={unit.cost} icon={icons[unit.name] ?? null} size={26} tip={false} />
                        <span>
                          {unit.name}
                          <span className="ml-1.5 text-[10px] font-semibold uppercase text-mist">
                            {unit.team === 0 ? t.teamA : t.teamB}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="py-1.5 pr-3 text-tier-b">{'★'.repeat(unit.star)}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{Math.round(unit.damage).toLocaleString(lang)}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{Math.round(unit.healing).toLocaleString(lang)}</td>
                    <td className={`py-1.5 text-xs font-semibold ${unit.alive ? 'text-emerald-400' : 'text-mist'}`}>
                      {unit.alive ? t.alive : t.dead}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-display text-sm font-bold uppercase tracking-wide text-fog">{t.replay}</p>
              <button
                type="button"
                onClick={() => {
                  if (time >= rec.end) setTime(0);
                  setPlaying((value) => !value);
                }}
                className="smooth rounded-full border border-line bg-util px-3 py-1 text-xs font-semibold text-fog hover:border-brand"
              >
                {playing ? t.pause : t.play}
              </button>
              <input
                type="range"
                min={0}
                max={rec.end}
                step={0.05}
                value={time}
                aria-label={t.timeline}
                onChange={(event) => {
                  setPlaying(false);
                  setTime(Number(event.target.value));
                }}
                className="min-w-[160px] flex-1"
              />
              <span className="tabular-nums text-xs text-mist">{time.toFixed(1)}s / {rec.end.toFixed(1)}s</span>
            </div>
            <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <p className="text-center text-xs font-semibold uppercase tracking-wide text-mist">{t.teamB}</p>
                <TeamBoard team={1} states={states} icons={icons} />
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="text-center text-xs font-semibold uppercase tracking-wide text-mist">{t.teamA}</p>
                <TeamBoard team={0} states={states} icons={icons} />
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
