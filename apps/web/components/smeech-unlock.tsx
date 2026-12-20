'use client';

import { useMemo, useState } from 'react';
import { UnitHex } from '@/components/ui';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import {
  UNLOCK_ACTIVE_TRAITS,
  UNLOCK_LEVEL,
  boardCapacity,
  canUnlockSmeech,
  DEFAULT_STARS,
  evaluateBoard,
  smeechChampions,
  smeechTarget,
  suggestChanges,
  type BoardUnit,
  type Suggestion,
  type TraitStatus,
} from '@/lib/smeech-unlock';
import { iconFor, traitName } from '@/lib/tips';

const LEVELS = [8, 9, 10];

const fold = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function SmeechUnlockBoard({ lang }: { lang: Lang }) {
  const t = messages[lang].smeechUnlock;
  const champions = useMemo(() => smeechChampions(lang), [lang]);
  const target = useMemo(() => smeechTarget(lang), [lang]);
  const championByName = useMemo(() => new Map(champions.map((champion) => [champion.name, champion])), [champions]);

  const [level, setLevel] = useState(UNLOCK_LEVEL);
  const [board, setBoard] = useState<BoardUnit[]>([]);
  const [query, setQuery] = useState('');
  const [method, setMethod] = useState(false);

  const capacity = boardCapacity(level);
  const full = board.length >= capacity;
  const status = useMemo(() => evaluateBoard(board), [board]);
  const suggestions = useMemo(() => suggestChanges(board, level), [board, level]);
  const unlocked = canUnlockSmeech(level, status.activeCount);
  const levelOk = level >= UNLOCK_LEVEL;
  const remaining = Math.max(0, UNLOCK_ACTIVE_TRAITS - status.activeCount);

  const needle = fold(query.trim());
  const visibleChampions = useMemo(() => {
    if (!needle) return champions;
    return champions.filter((champion) => {
      const haystack = `${champion.display} ${champion.name} ${champion.traits.map((trait) => traitName(trait, lang)).join(' ')} ${champion.traits.join(' ')}`;
      return fold(haystack).includes(needle);
    });
  }, [champions, lang, needle]);

  const displayOf = (name: string) => championByName.get(name)?.display ?? name;

  const add = (name: string) => {
    if (board.some((unit) => unit.name === name) || board.length >= capacity) return;
    setBoard([...board, { name, stars: DEFAULT_STARS }]);
  };

  const remove = (name: string) => setBoard(board.filter((unit) => unit.name !== name));

  const cycleStars = (name: string) =>
    setBoard(
      board.map((unit) => (unit.name === name ? { ...unit, stars: (unit.stars % 3) + 1 } : unit)),
    );

  const changeLevel = (next: number) => {
    setLevel(next);
    setBoard((current) => current.slice(0, boardCapacity(next)));
  };

  const traitChip = (trait: TraitStatus, showProgress: boolean) => {
    const icon = iconFor(trait.name);
    return (
      <span
        key={trait.name}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${
          trait.active ? 'border-brand/40 bg-brand/10 text-fog' : 'border-line bg-page text-mist'
        }`}
      >
        {icon ? <img src={icon} alt="" loading="lazy" className="h-4 w-4 object-contain" /> : null}
        <span>{traitName(trait.name, lang)}</span>
        {showProgress ? <span className="font-normal text-mist">{t.traitProgress(trait.count, trait.need)}</span> : null}
      </span>
    );
  };

  const suggestionUnit = (suggestion: Suggestion) =>
    championByName.get(suggestion.action.kind === 'upgrade' ? suggestion.action.name : suggestion.action.unit.name);

  const suggestionKey = (suggestion: Suggestion) => {
    const action = suggestion.action;
    if (action.kind === 'upgrade') return `upgrade:${action.name}:${action.stars}`;
    if (action.kind === 'swap') return `swap:${action.from}:${action.unit.name}`;
    return `add:${action.unit.name}`;
  };

  const actionText = (suggestion: Suggestion) => {
    const action = suggestion.action;
    if (action.kind === 'upgrade') return t.upgrade(displayOf(action.name), action.stars);
    if (action.kind === 'swap') return t.swap(displayOf(action.from), displayOf(action.unit.name));
    return t.add(displayOf(action.unit.name));
  };

  return (
    <div className="flex flex-col gap-5">
      <header data-section="page-head" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand">{t.kicker}</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-fog md:text-4xl">{t.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => setMethod((value) => !value)}
            aria-expanded={method}
            className="smooth inline-flex min-h-9 items-center rounded-lg border border-line bg-panel px-3 text-xs font-semibold text-mist hover:border-brand hover:text-fog"
          >
            {method ? t.methodClose : t.methodOpen}
          </button>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-mist">{t.sub}</p>
        {method ? (
          <div className="rounded-xl border border-line bg-panel p-4 text-xs leading-relaxed text-mist">
            <ul className="flex list-disc flex-col gap-1.5 pl-4">
              {t.method.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <div className="grid gap-4 xl:grid-cols-[270px_minmax(0,1fr)_320px]">
        <section className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-4">
          <h2 className="font-display text-sm font-bold text-fog">{t.pickerTitle}</h2>
          <input
            type="search"
            className="smooth w-full rounded-lg border border-line bg-page px-3 py-2 text-sm text-fog placeholder:text-mist"
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="grid max-h-[300px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:max-h-[460px]">
            {visibleChampions.map((champion) => {
              const onBoard = board.some((unit) => unit.name === champion.name);
              const title = champion.unlockLabel
                ? `${champion.display} — ${t.locked}: ${champion.unlockLabel}`
                : champion.display;
              return (
                <button
                  key={champion.name}
                  type="button"
                  disabled={onBoard || full}
                  onClick={() => add(champion.name)}
                  title={title}
                  aria-label={champion.display}
                  className={`rounded-lg p-0.5 transition ${
                    onBoard ? 'cursor-not-allowed opacity-25' : full ? 'cursor-not-allowed opacity-35' : 'hover:bg-util'
                  }`}
                >
                  <UnitHex
                    name={champion.name}
                    cost={champion.cost}
                    icon={champion.icon}
                    size={36}
                    tip={false}
                    locked={champion.locked}
                    unlockLabel={champion.unlockLabel}
                  />
                </button>
              );
            })}
            {!visibleChampions.length ? <p className="col-span-5 text-xs text-mist">{t.noMatch}</p> : null}
          </div>
          <p className="text-xs leading-relaxed text-mist">{full ? t.full : t.pickHint}</p>
        </section>

        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-sm font-bold text-fog">{t.boardTitle}</h2>
                <span className="text-xs text-mist">{t.units(board.length, capacity)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">{t.level}</span>
                  {LEVELS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      aria-pressed={level === entry}
                      aria-label={t.levelOption(entry)}
                      title={t.levelOption(entry)}
                      onClick={() => changeLevel(entry)}
                      className={`smooth h-9 w-9 rounded-full border text-xs font-semibold ${
                        level === entry
                          ? 'border-brand bg-brand text-on-brand'
                          : 'border-line bg-page text-mist hover:border-brand'
                      }`}
                    >
                      {entry}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setBoard([])}
                  disabled={!board.length}
                  className="smooth rounded-full border border-line bg-panel px-4 py-1.5 text-xs font-semibold text-mist hover:border-brand hover:text-fog disabled:opacity-50"
                >
                  {t.clear}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-page px-4 py-3">
              <span className="font-display text-3xl font-bold leading-none text-fog">
                {status.activeCount}
                <span className="text-lg text-mist">/{UNLOCK_ACTIVE_TRAITS}</span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-mist">{t.countLabel}</span>
              <div className="ml-auto min-w-0 text-right">
                {unlocked ? (
                  <span className="text-sm font-semibold text-brand">{t.ready}</span>
                ) : remaining > 0 ? (
                  <span className="text-sm font-semibold text-fog">{t.needMore(remaining)}</span>
                ) : (
                  <span className="text-sm font-semibold text-tier-b">{t.traitsReady}</span>
                )}
                {!levelOk && remaining > 0 ? <span className="block text-xs text-tier-a">{t.levelNeeded}</span> : null}
              </div>
            </div>

            {board.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {board.map((unit) => {
                  const champion = championByName.get(unit.name);
                  if (!champion) return null;
                  return (
                    <div
                      key={unit.name}
                      className="flex flex-col items-center gap-1 rounded-lg border border-line bg-page p-2"
                    >
                      <UnitHex
                        name={champion.name}
                        cost={champion.cost}
                        icon={champion.icon}
                        size={44}
                        tip={false}
                        locked={champion.locked}
                        unlockLabel={champion.unlockLabel}
                      />
                      <span className="w-full truncate text-center text-[11px] font-semibold text-fog" title={champion.display}>
                        {champion.display}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => cycleStars(unit.name)}
                          title={t.starsAria(champion.display, unit.stars)}
                          aria-label={t.starsAria(champion.display, unit.stars)}
                          className="smooth rounded-md border border-line px-1.5 py-0.5 text-[11px] font-semibold text-tier-b hover:border-brand"
                        >
                          {'★'.repeat(unit.stars)}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(unit.name)}
                          title={t.removeAria(champion.display)}
                          aria-label={t.removeAria(champion.display)}
                          className="smooth rounded-md border border-line px-1.5 py-0.5 text-[11px] font-semibold text-mist hover:border-tier-s hover:text-tier-s"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-xs text-mist">{t.empty}</p>
            )}
          </section>

          <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
            <div>
              <h2 className="font-display text-sm font-bold text-fog">
                {t.activeTitle}{' '}
                <span className="font-normal text-mist">
                  {t.traitProgress(status.activeCount, UNLOCK_ACTIVE_TRAITS)}
                </span>
              </h2>
              {status.active.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">{status.active.map((trait) => traitChip(trait, false))}</div>
              ) : (
                <p className="mt-2 text-xs text-mist">{t.noneActive}</p>
              )}
            </div>
            {status.close.length ? (
              <div className="border-t border-line/70 pt-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">{t.closeTitle}</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {status.close.slice(0, 10).map((trait) => traitChip(trait, true))}
                </div>
              </div>
            ) : null}
          </section>
        </div>

        <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center gap-3 rounded-lg border border-line bg-page p-3">
            <UnitHex name={target.name} cost={target.cost} icon={target.icon} size={40} tip={false} />
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-fog">{target.display}</p>
              <p className="text-[11px] text-mist">{t.requirement}</p>
            </div>
          </div>

          {unlocked ? (
            <div className="rounded-lg border border-brand/50 bg-brand/10 p-3">
              <p className="text-sm font-semibold text-fog">{t.ready}</p>
              <p className="mt-1 text-xs leading-relaxed text-mist">{t.readyNote}</p>
            </div>
          ) : (
            <>
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">{t.suggestionsTitle}</h2>
              {suggestions.length ? (
                <ol className="flex flex-col gap-2">
                  {suggestions.map((suggestion) => {
                    const unit = suggestionUnit(suggestion);
                    if (!unit) return null;
                    const isUpgrade = suggestion.action.kind === 'upgrade';
                    const gained = suggestion.gained.map((name) => traitName(name, lang)).join(', ');
                    const text = actionText(suggestion);
                    return (
                      <li
                        key={suggestionKey(suggestion)}
                        className="flex items-center gap-2 rounded-lg border border-line bg-page p-2"
                      >
                        <UnitHex
                          name={unit.name}
                          cost={unit.cost}
                          icon={unit.icon}
                          size={32}
                          tip={false}
                          locked={!isUpgrade && unit.locked}
                          unlockLabel={isUpgrade ? null : unit.unlockLabel}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-fog" title={text}>
                            {text}
                          </p>
                          <p className="truncate text-[11px] text-mist" title={`${gained} · ${t.gains(suggestion.delta)}`}>
                            {gained} · {t.gains(suggestion.delta)}
                          </p>
                          {suggestion.locked && unit.unlockLabel ? (
                            <p className="line-clamp-2 text-[10px] leading-snug text-tier-a">
                              {t.needsUnlock} {unit.unlockLabel}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => setBoard(suggestion.board)}
                          className="smooth shrink-0 rounded-md border border-brand bg-brand px-2.5 py-1 text-[11px] font-semibold text-on-brand hover:bg-brand-deep"
                        >
                          {t.apply}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="rounded-lg border border-line bg-page p-3 text-xs leading-relaxed text-mist">
                  {board.length ? t.noSuggestions : t.empty}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
