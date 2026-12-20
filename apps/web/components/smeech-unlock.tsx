'use client';

import { useEffect, useMemo, useState } from 'react';
import { UnitHex } from '@/components/ui';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import {
  DEFAULT_STARS,
  MAX_POOL,
  UNLOCK_ACTIVE_TRAITS,
  UNLOCK_LEVEL,
  evaluateBoard,
  findBestVariants,
  smeechChampions,
  smeechTarget,
  suggestComps,
  type BoardUnit,
  type CompHint,
  type TraitStatus,
  type Variant,
} from '@/lib/smeech-unlock';
import { iconFor, itemName, traitName } from '@/lib/tips';

const LEVELS = [8, 9, 10];
const VARIANTS_PAGE = 12;

const fold = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function SmeechUnlockBoard({ lang, compHints }: { lang: Lang; compHints: CompHint[] }) {
  const t = messages[lang].smeechUnlock;
  const champions = useMemo(() => smeechChampions(lang), [lang]);
  const target = useMemo(() => smeechTarget(lang), [lang]);
  const championByName = useMemo(() => new Map(champions.map((champion) => [champion.name, champion])), [champions]);

  const [level, setLevel] = useState(UNLOCK_LEVEL);
  const [pool, setPool] = useState<BoardUnit[]>([]);
  const [query, setQuery] = useState('');
  const [method, setMethod] = useState(false);
  const [visible, setVisible] = useState(VARIANTS_PAGE);

  const result = useMemo(() => findBestVariants(pool, level), [pool, level]);
  const bestBoard = result.variants[0]?.board;
  const bestStatus = useMemo(() => evaluateBoard(bestBoard ?? []), [bestBoard]);
  const best = result.variants[0];
  const comps = useMemo(
    () =>
      suggestComps(
        pool.map((unit) => unit.name),
        bestBoard?.map((unit) => unit.name) ?? [],
        compHints,
      ),
    [pool, bestBoard, compHints],
  );
  const remaining = Math.max(0, UNLOCK_ACTIVE_TRAITS - result.maxCount);
  const traitsReady = result.maxCount >= UNLOCK_ACTIVE_TRAITS;
  const unlocked = result.unlocked;
  const levelOk = level >= UNLOCK_LEVEL;
  const poolFull = pool.length >= MAX_POOL;

  useEffect(() => setVisible(VARIANTS_PAGE), [pool, level]);

  const needle = fold(query.trim());
  const visibleChampions = useMemo(() => {
    if (!needle) return champions;
    return champions.filter((champion) => {
      const haystack = `${champion.display} ${champion.name} ${champion.traits.map((trait) => traitName(trait, lang)).join(' ')} ${champion.traits.join(' ')}`;
      return fold(haystack).includes(needle);
    });
  }, [champions, lang, needle]);

  const add = (name: string) => {
    if (pool.some((unit) => unit.name === name) || pool.length >= MAX_POOL) return;
    setPool([...pool, { name, stars: DEFAULT_STARS }]);
  };

  const remove = (name: string) => setPool(pool.filter((unit) => unit.name !== name));

  const cycleStars = (name: string) =>
    setPool(pool.map((unit) => (unit.name === name ? { ...unit, stars: (unit.stars % 3) + 1 } : unit)));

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

  const variantCard = (variant: Variant, index: number) => (
    <li
      key={variant.board.map((unit) => unit.name).join('|')}
      className="flex flex-col gap-1.5 rounded-lg border border-line bg-page p-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">#{index + 1}</span>
        <span
          className={`text-[11px] font-semibold ${variant.activeCount >= UNLOCK_ACTIVE_TRAITS ? 'text-brand' : 'text-fog'}`}
        >
          {t.traitProgress(variant.activeCount, UNLOCK_ACTIVE_TRAITS)}
        </span>
      </div>
      <div className="flex flex-wrap gap-1">
        {variant.board.map((unit) => {
          const champion = championByName.get(unit.name);
          if (!champion) return null;
          return (
            <div key={unit.name} className="flex flex-col items-center" title={`${champion.display} ${unit.stars}★`}>
              <UnitHex
                name={champion.name}
                cost={champion.cost}
                icon={champion.icon}
                size={28}
                tip={false}
                locked={champion.locked}
                unlockLabel={champion.unlockLabel}
              />
              <span className="text-[9px] leading-none text-tier-b">{'★'.repeat(unit.stars)}</span>
            </div>
          );
        })}
      </div>
      <p
        className="line-clamp-2 text-[11px] leading-snug text-mist"
        title={variant.active.map((name) => traitName(name, lang)).join(' · ')}
      >
        {variant.active.map((name) => traitName(name, lang)).join(' · ')}
      </p>
    </li>
  );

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

      <div className="grid gap-4 xl:grid-cols-[270px_minmax(0,1fr)_300px]">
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
              const owned = pool.some((unit) => unit.name === champion.name);
              const title = champion.unlockLabel
                ? `${champion.display} — ${t.locked}: ${champion.unlockLabel}`
                : champion.display;
              return (
                <button
                  key={champion.name}
                  type="button"
                  disabled={owned || poolFull}
                  onClick={() => add(champion.name)}
                  title={title}
                  aria-label={champion.display}
                  className={`rounded-lg p-0.5 transition ${
                    owned ? 'cursor-not-allowed opacity-25' : poolFull ? 'cursor-not-allowed opacity-35' : 'hover:bg-util'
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
          <p className="text-xs leading-relaxed text-mist">{poolFull ? t.poolFull : t.pickHint}</p>
        </section>

        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-sm font-bold text-fog">{t.poolTitle}</h2>
                <span className="text-xs text-mist">{t.units(pool.length, MAX_POOL)}</span>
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
                      onClick={() => setLevel(entry)}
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
                  onClick={() => setPool([])}
                  disabled={!pool.length}
                  className="smooth rounded-full border border-line bg-panel px-4 py-1.5 text-xs font-semibold text-mist hover:border-brand hover:text-fog disabled:opacity-50"
                >
                  {t.clear}
                </button>
              </div>
            </div>

            {result.mode === 'complete' ? (
              <p className="text-xs leading-relaxed text-mist">{t.completionNote(result.size - result.poolSize)}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-page px-4 py-3">
              <span className="font-display text-3xl font-bold leading-none text-fog">
                {result.maxCount}
                <span className="text-lg text-mist">/{UNLOCK_ACTIVE_TRAITS}</span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-mist">{t.countLabel}</span>
              <div className="ml-auto min-w-0 text-right">
                {pool.length ? (
                  unlocked ? (
                    <span className="text-sm font-semibold text-brand">{t.ready}</span>
                  ) : traitsReady ? (
                    <span className="text-sm font-semibold text-fog">{t.traitsReady}</span>
                  ) : (
                    <span className="text-sm font-semibold text-fog">{t.needMore(remaining)}</span>
                  )
                ) : null}
                {pool.length && !unlocked && !levelOk ? (
                  <span className="block text-xs text-tier-a">{t.levelNeeded}</span>
                ) : null}
              </div>
            </div>

            {pool.length ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {pool.map((unit) => {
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
                  {t.traitProgress(best?.activeCount ?? 0, UNLOCK_ACTIVE_TRAITS)}
                </span>
              </h2>
              {bestStatus.active.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">{bestStatus.active.map((trait) => traitChip(trait, false))}</div>
              ) : (
                <p className="mt-2 text-xs text-mist">{t.noneActive}</p>
              )}
            </div>
            {bestStatus.close.length ? (
              <div className="border-t border-line/70 pt-3">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">{t.closeTitle}</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {bestStatus.close.slice(0, 10).map((trait) => traitChip(trait, true))}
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
            <div className="rounded-lg border border-line bg-page p-3">
              <p className="text-sm font-semibold text-fog">
                {!pool.length ? t.empty : traitsReady ? t.traitsReady : t.needMore(remaining)}
              </p>
              {pool.length && !levelOk ? <p className="mt-1 text-xs text-tier-a">{t.levelNeeded}</p> : null}
            </div>
          )}

          {comps.length ? (
            <div className="border-t border-line/70 pt-3">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">{t.compTitle}</h2>
              <ol className="mt-2 flex flex-col gap-2">
                {comps.map((comp) => {
                  const carry = comp.carry ? championByName.get(comp.carry) : null;
                  const compName = lang === 'vi' && comp.nameVi ? comp.nameVi : comp.name;
                  const items = comp.items.map((item) => itemName(item, lang)).join(' · ');
                  return (
                    <li key={comp.id} className="rounded-lg border border-line bg-page p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-fog" title={compName}>
                            {compName}
                          </p>
                          <p className="text-[10px] text-mist">
                            {t.compPicks(comp.picks, pool.length)} · {t.levelOption(comp.level)}
                          </p>
                        </div>
                        <a
                          href={`/${lang}/set-19?tab=comps&comp=${comp.id}`}
                          className="smooth shrink-0 rounded-md border border-brand bg-brand px-2 py-0.5 text-[10px] font-semibold text-on-brand hover:bg-brand-deep"
                        >
                          {t.compView}
                        </a>
                      </div>
                      {carry ? (
                        <div className="mt-2 flex items-center gap-2">
                          <UnitHex
                            name={carry.name}
                            cost={carry.cost}
                            icon={carry.icon}
                            size={26}
                            tip={false}
                            locked={carry.locked}
                            unlockLabel={carry.unlockLabel}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[10px] font-semibold text-fog">
                              {t.carry}: {carry.display}
                            </p>
                            {items ? (
                              <p className="line-clamp-2 text-[10px] leading-snug text-mist" title={items}>
                                {items}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : null}
        </section>
      </div>

      {result.variants.length ? (
        <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-fog">{traitsReady ? t.variantsTitle : t.closestTitle}</h2>
            <span className="text-xs text-mist">{t.variantsCount(result.variants.length, result.size)}</span>
          </div>
          {!traitsReady ? (
            <p className="text-xs leading-relaxed text-mist">{t.closestNote(result.maxCount, UNLOCK_ACTIVE_TRAITS)}</p>
          ) : null}
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {result.variants.slice(0, visible).map((variant, index) => variantCard(variant, index))}
          </ul>
          {visible < result.variants.length ? (
            <button
              type="button"
              onClick={() => setVisible((value) => value + VARIANTS_PAGE)}
              className="smooth self-center rounded-full border border-line bg-page px-4 py-1.5 text-xs font-semibold text-mist hover:border-brand hover:text-fog"
            >
              {t.showMore(Math.min(VARIANTS_PAGE, result.variants.length - visible))}
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
