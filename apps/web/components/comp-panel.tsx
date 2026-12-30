import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import type { ApiComp, ApiUnit } from '@/lib/api';
import { itemTierByName, unitStats, units } from '@/lib/data';
import set19 from '@tftiq/shared/data/set19.json';
import { economyForComp, economyStrategyByName } from '@/lib/economy';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { translateText } from '@/lib/translate';
import { championNameToSlug, traitStyleForNumber } from '@/lib/tips';
import { HexBoard } from './hex-board';
import { VoteButton } from './vote-button';
import { AugmentTile, Chip, costOf, CoverBadge, ItemHex, itemHref, ItemTile, LevelBars, Panel, tierColor, UnitHex } from './ui';

// Fallback hexes (row-major index) for comps saved before the board editor existed.
const fallbackCells = [3, 9, 10, 17, 23, 24, 30];

// Comp context for the hover card: trait counts and the unit's MetaTFT
// item priority, read via data-tip-traits / data-tip-items.
function unitTipContext(comp: ApiComp, unit: ApiUnit) {
  const counts = new Map(comp.traits.map((trait) => [trait.name, trait.count]));
  const champTraits = units.find((entry) => entry.name === unit.name)?.traits
    ?? set19.champions.find((entry) => entry.name === unit.name)?.traits
    ?? [];
  const traits = champTraits
    .filter((name) => (counts.get(name) ?? 0) > 0)
    .map((name) => `${name}:${counts.get(name)}`)
    .join(',');
  const priority = (unit.items.length ? unit.items.map((item) => item.name) : unitStats[unit.name]?.items) ?? [];
  return { traits, items: priority.slice(0, 3).join('|') };
}

// Alt builds carry their own items, so show those instead of MetaTFT priority.
function altTipContext(comp: ApiComp, unit: ApiUnit) {
  const context = unitTipContext(comp, unit);
  return { ...context, items: unit.items.length ? unit.items.map((item) => item.name).join('|') : context.items };
}

// A unit tile is the hexagon plus the items carried on it. It fills its parent
// box, which every caller sizes with --hex-w; the item row is a share of that
// box, so a 48px alt and a 62px strip carry read as the same object. The plates
// wear the carrier's cost colour rather than the item's tier, so a row of items
// reads as belonging to the champion above it. Each plate is a fixed third of
// the box (three plates + two gaps = the full width): a carrier with one item
// must not get a plate three times the size of a carrier with three.
// The strip hugs the hex's lower facets instead of hanging off its tip: left and
// right plates sit level at the shoulders, the middle one drops onto the bottom
// vertex, and the whole cluster rides inside the hex. Board rows overlap the
// lower quarter of the row above, so plates out there would be hidden under an
// adjacent unit; drop shadow keeps them legible over the art.
function UnitTile({ unit, context, interactive = true }: { unit: ApiUnit; context?: { traits: string; items: string }; interactive?: boolean }) {
  const items = unit.items.slice(0, 3);
  return (
    <div
      data-tip-traits={interactive ? context?.traits || undefined : undefined}
      data-tip-items={interactive ? context?.items || undefined : undefined}
      className="absolute inset-[2px]"
    >
      <UnitHex name={unit.name} cost={unit.cost} icon={unit.icon} fill stars={unit.stars && unit.stars >= 3 ? unit.stars : undefined} tip={interactive} locked={unit.locked} unlockLabel={unit.unlockLabel} />
      {items.length ? (
        <span className="absolute inset-x-0 bottom-[8%] z-20 flex justify-center gap-[1.5%] [filter:drop-shadow(0_2px_3px_rgba(0,0,0,0.75))]">
          {items.map((item, index) => (
            <ItemHex
              key={`${item.name}-${index}`}
              name={item.name}
              icon={item.icon}
              frame={costOf(unit.cost)}
              tip={interactive ? `item:${item.name}` : undefined}
              fill
              className={`w-[30%] shrink-0 ${items.length === 3 && index === 1 ? 'translate-y-[40%]' : ''}`}
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}

function PositioningBoard({ comp, pbe = false }: { comp: ApiComp; pbe?: boolean }) {
  const cells = new Map<string, ApiUnit>();
  // Units without a hex (saved before the board editor, or lost to a grid merge)
  // take the next fallback hex that is still free. The cursor counts unplaced
  // units, not board slots: indexing by the unit's own position skipped every
  // unit whose index ran past the list and could evict a placed one.
  let next = 0;
  for (const unit of comp.units) {
    // A unit keeps its stored hex; the rest scan for the next free fallback.
    let seat = unit.row === null || unit.col === null ? null : { row: unit.row, col: unit.col };
    while (!seat && next < fallbackCells.length) {
      const row = Math.floor(fallbackCells[next] / 7);
      const col = fallbackCells[next] % 7;
      next += 1;
      if (row <= 3 && !cells.has(`${row}:${col}`)) seat = { row, col };
    }
    if (seat) cells.set(`${seat.row}:${seat.col}`, unit);
  }

  return (
    <HexBoard
      renderCell={(row, col) => {
        const unit = cells.get(`${row}:${col}`);
        return unit ? <UnitTile unit={unit} context={unitTipContext(comp, unit)} interactive={true} /> : null;
      }}
    />
  );
}

// Trait badge like the in-game tracker: icon + count on the active tier's
// colour. Only traits that reached at least one threshold are shown.
function TraitChip({ trait, pbe = false }: { trait: ApiComp['traits'][number]; pbe?: boolean }) {
  const level = trait.thresholds.reduce((best, threshold, index) => (trait.count >= threshold ? index : best), -1);
  if (level < 0) return null;
  const style = traitStyleForNumber(trait.styles[level]);
  return (
    <span
      data-tip={`trait:${trait.name}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5"
      style={{ background: style.fill, boxShadow: `inset 0 0 0 1px ${style.edge}` }}
    >
      {trait.icon ? (
        <img src={trait.icon} alt="" draggable={false} loading="lazy" className="h-5 w-5 object-contain brightness-0 opacity-75" />
      ) : null}
      <span className="text-sm font-bold text-black">{trait.count}</span>
    </span>
  );
}

// A unit slot links to the champion page on the live set; on PBE there is no
// champion route for a set-19 name, so the same box renders without a link.
function UnitSlot({ href, label, className, children }: { href?: string; label?: string; className: string; children: ReactNode }) {
  return href ? (
    <Link href={href} aria-label={label} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

export function CompPanel({
  comp,
  lang,
  toolbar,
  pbe = false,
  compHref,
}: {
  comp: ApiComp;
  lang: Lang;
  toolbar?: ReactNode;
  // PBE renders the same panel from the static scrape: hover tips, champion /
  // item links and votes stay live-only; editorial blocks appear when the scrape has them.
  pbe?: boolean;
  compHref?: (slug: string) => string;
}) {
  const t = messages[lang].compPanel;
  const hrefComp = compHref ?? ((slug: string) => `/${lang}/tierlist/comps/${slug}`);
  const championHref = (name: string) => (pbe ? undefined : `/${lang}/champions/${championNameToSlug[name]}`);
  const difficultyLabels = [t.difficultyEasy, t.difficultyAverage, t.difficultyHard];
  const difficultyTones = ['easy', 'average', 'hard'] as const;
  // Prerender runs against whichever API is live, and Render boots on its own
  // clock after a push — a payload without `flex` is a real window (18.5c build died).
  const flex = comp.flex ?? [];
  // A payload from an API that predates the field is a window, not a crash.
  const levelNine = comp.levelNine ?? [];
  const showAugments = !pbe || comp.augments.length > 0;
  const showAugmentTypes = !pbe || comp.augmentTypes.length > 0;
  const economy = economyForComp({ style: comp.style, carry: comp.carry, units: comp.units });
  const tier = tierColor[comp.tier];
  // PBE has no editorial round plan; its curve is the modal level per stage
  // straight from the scrape. Live keeps the translated round-plan text.
  const curve = pbe
    ? (comp.pbeCurve ?? []).map((entry) => ({ stage: entry.stage, text: `${t.level} ${entry.level}` }))
    : economy.levelCurve.map((entry) => ({ stage: entry.stage, text: translateText(lang, 'economy', 'round-plan', entry.text) }));
  // Built once because the plan splits across two lists: four rounds visible,
  // the remainder inside the disclosure.
  const rounds = curve.map((entry) => (
    <li key={entry.stage} className="flex flex-col gap-1 border-b border-line/50 pb-2 last:border-b-0 last:pb-0 sm:flex-row sm:gap-4">
      <span className="w-16 shrink-0 font-display text-sm font-bold text-brand">{entry.stage}</span>
      <span className="text-sm leading-relaxed text-fog">{entry.text}</span>
    </li>
  ));
  return (
    <div data-section="comp-panel" data-set={pbe ? "19" : undefined} className="grid gap-4 rounded-xl border border-line bg-page p-4 pt-16 lg:grid-cols-[300px_1fr]">
      {/* Left rail after TFT Academy's comp card, in TFTIQ's palette:
          a crest that breaks out through the rail's perforated top edge, a tier
          stamp cocked into the opposite corner, then the meta chips and the
          sectioned traits / augments / augment priority / matchups exactly as
          before. The wash, the ghost tier letter and the perforation live in
          their own clipped layer so the rail itself does not have to cut the
          crest off; `isolate` keeps that negative-z background inside the rail
          instead of behind the page. The panel's extra top padding is the room
          the crest escapes into. */}
      <aside
        className="isolate relative flex flex-col gap-4 rounded-lg border bg-panel p-4 pt-[88px]"
        style={{ borderColor: `color-mix(in srgb, ${tier} 40%, var(--color-line))` }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-lg">
          <span
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${tier} 38%, transparent) 0px, color-mix(in srgb, ${tier} 17%, transparent) 260px, transparent 560px)`,
            }}
          />
          <span
            className="absolute -top-2 -right-4 select-none font-display text-[230px] font-black leading-[0.8] tracking-tighter"
            style={{ color: `color-mix(in srgb, ${tier} 18%, transparent)` }}
          >
            {comp.tier}
          </span>
          <span
            className="absolute inset-x-0 top-0 h-3 border-b border-dashed"
            style={{
              borderColor: `color-mix(in srgb, ${tier} 45%, var(--color-line))`,
              backgroundImage: 'repeating-linear-gradient(90deg, var(--color-page) 0 5px, transparent 5px 11px)',
            }}
          />
        </span>
        <div data-pv="carry" className="absolute -top-[52px] left-4" style={{ filter: `drop-shadow(0 10px 22px rgba(0,0,0,.55))` }}>
          <UnitHex name={comp.carry.name} cost={comp.carry.cost} icon={comp.carry.icon} size={104} stars={comp.carry.stars && comp.carry.stars >= 3 ? comp.carry.stars : undefined} frame={tier} tip={true} />
          {comp.cover ? (
            <span data-section="comp-cover" data-pv="cover" className="absolute -left-1 bottom-3 z-20">
              <CoverBadge cover={comp.cover} size={36} frame={tier} />
            </span>
          ) : null}
        </div>
        <span
          data-pv="rating"
          className="absolute -top-4 right-3 -rotate-[10deg] rounded border-2 border-double px-3 py-1.5 text-center font-display text-[14px] font-bold uppercase leading-none tracking-[0.18em]"
          style={{ borderColor: tier, color: tier, background: `color-mix(in srgb, var(--color-panel) 80%, transparent)` }}
        >
          {comp.tier} Tier
          <small className="mt-1 block text-[9px] tracking-[0.24em] opacity-75">TFTIQ</small>
        </span>
        <div className="flex flex-col items-start gap-2">
          <h3 data-pv="title" className="font-display text-2xl font-bold uppercase leading-tight tracking-tight text-fog">{comp.title}</h3>
          {pbe ? null : (
            <p data-pv="playstyle" className="text-xs font-semibold uppercase tracking-wide text-brand">
              {t.playstyleLabel}: {comp.playstyle}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {pbe ? null : (
              <Link
                href={`/${lang}/assistant?comp=${comp.slug}`}
                className="smooth inline-flex rounded-full border border-line bg-util px-3 py-1.5 text-xs font-semibold text-fog hover:border-brand hover:text-fog"
              >
                {t.askAssistant}
              </Link>
            )}
            <Link
              href={`/${lang}/simulate?a=${comp.slug}`}
              className="smooth inline-flex rounded-full border border-line bg-util px-3 py-1.5 text-xs font-semibold text-fog hover:border-brand hover:text-fog"
            >
              {messages[lang].simulate.fromComp}
            </Link>
          </div>
        </div>
        <div data-pv="chips" className="flex flex-wrap items-center justify-center gap-1.5">
          <Chip>{comp.style}</Chip>
          {pbe ? null : (
            <Link href={`/${lang}/economy#${economyStrategyByName[economy.strategy]?.id ?? ''}`} className="smooth">
              <Chip tone="brand">{translateText(lang, 'economy', 'strategy-name', economy.strategy)}</Chip>
            </Link>
          )}
          {/* Filled, unlike the two outline chips beside it, in the colour of its
              level: how hard a comp is to run is the one chip here the reader has
              to act on. */}
          <Chip tone={comp.situational ? 'conditional' : difficultyTones[comp.difficulty - 1]}>
            {comp.situational ? t.difficultyConditional : <><LevelBars level={comp.difficulty} /> {difficultyLabels[comp.difficulty - 1]}</>}
          </Chip>
        </div>
        <div data-pv="counters" className="flex flex-wrap items-center justify-center gap-1.5">
          {pbe ? null : <VoteButton slug={comp.slug} votes={comp.votes} lang={lang} />}
          <Chip>{comp.views} {pbe ? t.games : t.views}</Chip>
        </div>
        {comp.traits?.length ? (
          <div data-pv="traits" className="flex flex-col gap-2 border-t border-line/60 pt-4">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.activeTraits}</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {comp.traits.map((trait) => <TraitChip key={trait.name} trait={trait} pbe={pbe} />)}
            </div>
          </div>
        ) : null}
        {showAugments ? (
          <div data-pv="augments" className="flex flex-col gap-2 border-t border-line/60 pt-4">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.augments}</p>
            <div className="grid grid-cols-4 justify-items-center gap-2">
              {comp.augments.slice(0, 8).map((augment, index) => (
                <AugmentTile key={`${augment.name}-${index}`} name={augment.name} icon={augment.icon} size={52} />
              ))}
            </div>
          </div>
        ) : null}
        {showAugmentTypes ? (
          <div data-pv="augment-types" className="flex flex-col gap-2 border-t border-line/60 pt-4">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.augmentPriority}</p>
            <div className="flex flex-wrap items-center justify-center gap-1 text-xs font-semibold">
              {(comp.augmentTypes.length ? comp.augmentTypes : ['ECON', 'ITEMS', 'COMBAT']).map((type, index) => {
                const labels: Record<string, string> = { ITEMS: t.items, ECON: t.economy, COMBAT: t.combat, EMBLEM: t.emblem };
                const label = labels[type] ?? type;
                return (
                  <span key={type} className="flex items-center gap-1">
                    {index > 0 ? <span className="text-fog">{'\u25B8'}</span> : null}
                    <span className="rounded-full border border-brand/60 bg-util px-3 py-1 text-brand">{label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        ) : null}
        {comp.matchups?.length ? (
          <div data-pv="matchups" className="flex flex-col gap-2 border-t border-line/60 pt-4">
            <p className="text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.matchups}</p>
            <div className="flex flex-col gap-1.5">
              {(['good', 'bad'] as const).map((kind) => {
                const entries = comp.matchups.filter((entry) => entry.kind === kind);
                if (!entries.length) return null;
                return (
                  <div key={kind} className="flex flex-wrap items-center justify-center gap-1.5">
                    <span className={`text-xs font-bold ${kind === 'good' ? 'text-tier-c' : 'text-tier-s'}`}>
                      {kind === 'good' ? t.matchupGood : t.matchupBad}
                    </span>
                    {entries.map((entry) => (
                      <Link
                        key={entry.slug}
                        href={hrefComp(entry.slug)}
                        className="smooth rounded-md border border-line bg-util px-2 py-0.5 text-xs font-semibold text-fog hover:border-brand hover:text-fog"
                      >
                        {entry.title}
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </aside>
      <div className="flex min-w-0 flex-col gap-4">
        {/* Variant tabs and the share/close controls sit at the head of the
            content column, over the team strip — not above the rail. */}
        {toolbar}
        {/* The row of carries is its own label, so this panel drops the heading
            and its vertical padding: it reads as the team strip, not a section. */}
        {/* One --hex-w per breakpoint drives the whole tile — hexagon, star
            plate and item row all read it. 56px is the ceiling: past it the
            strip stops reading as a row of carries and turns into portraits. */}
        <Panel section="team-strip" pv="board" className="px-4 py-3 lg:py-4">
          <div className="flex flex-wrap items-center justify-center gap-2 [--hex-w:48px] lg:gap-2.5 lg:[--hex-w:56px]">
            {/* Summons (Infernal Idol, Maracas, Ukelele) arrive at cost 0 and
                hold a board hex; they belong on the positioning board, not in
                the row of champions. */}
            {comp.units.filter((unit) => unit.cost > 0).map((unit) => (
              <UnitSlot key={unit.name} href={championHref(unit.name)} label={unit.name} className="smooth relative block aspect-[1/1.1547] w-[var(--hex-w)] shrink-0">
                <UnitTile unit={unit} context={unitTipContext(comp, unit)} interactive={true} />
              </UnitSlot>
            ))}
            {/* TFT Academy's level-up row: a `+` after the board, then the units
                the comp adds on the way up, each wearing the level it comes in
                at — a 7-unit reroll board adds at 8 as well as at 9. */}
            {levelNine.length ? (
              <>
                <span aria-hidden="true" className="px-0.5 text-2xl font-light leading-none text-fog">+</span>
                {[...levelNine].sort((a, b) => (a.level ?? 9) - (b.level ?? 9)).map((unit) => (
                  <UnitSlot key={unit.name} href={championHref(unit.name)} label={`${unit.name} · ${t.level} ${unit.level ?? 9}`} className="smooth relative block aspect-[1/1.1547] w-[var(--hex-w)] shrink-0">
                    <UnitTile unit={unit} context={altTipContext(comp, unit)} interactive={true} />
                    <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 z-30 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-on-brand">{unit.level ?? 9}</span>
                  </UnitSlot>
                ))}
              </>
            ) : null}
          </div>
        </Panel>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel pv="early" className="p-4">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.earlyUnits}</p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 [--hex-w:40px] lg:gap-2 lg:[--hex-w:48px]">
              {comp.early.map((unit) => (
                <UnitSlot key={unit.name} href={championHref(unit.name)} label={unit.name} className="smooth relative block aspect-[1/1.1547] w-[var(--hex-w)] shrink-0">
                  <UnitHex name={unit.name} cost={unit.cost} icon={unit.icon} fill tip={true} locked={unit.locked} unlockLabel={unit.unlockLabel} />
                </UnitSlot>
              ))}
            </div>
          </Panel>
          <Panel pv="items" className="p-4">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.itemPriority}</p>
            {/* One row, same ▸ language as the rail's augment priority; the tier
                ring on each tile still carries ItemRanking's colour information. */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {comp.items.map(({ name, icon }, index) => (
                <Fragment key={`${name}-${index}`}>
                  {index > 0 ? <span className="text-xs text-fog">{'\u25B8'}</span> : null}
                  <ItemTile name={name} icon={icon} tier={itemTierByName[name]} size={38} href={pbe ? undefined : itemHref(name, lang)} />
                </Fragment>
              ))}
            </div>
          </Panel>
        </div>
        <div className={flex.length || comp.alt.length ? 'grid gap-4 md:grid-cols-[1fr_200px]' : ''}>
          <Panel pv="positioning" className="p-4">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.positioning}</p>
            <PositioningBoard comp={comp} pbe={pbe} />
          </Panel>
          {flex.length || comp.alt.length ? (
            <div className="flex flex-col gap-4">
              {flex.length ? (
                <Panel section="flex-units" pv="flex" className="p-4">
                  <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.flexUnits}</p>
                  {/* Pair language from TFT Academy: the big hex is the unit
                      that comes in, the small corner hex is the one it swaps. */}
                  <div className="flex flex-wrap items-start justify-center gap-x-4 gap-y-3 px-3 pt-2 [--hex-w:52px] lg:[--hex-w:60px]">
                    {flex.map((pair, index) => {
                      const label = t.flexReplaces(pair.name, pair.replaces.name);
                      return (
                        <Link
                          key={`${pair.name}-${pair.replaces.name}-${index}`}
                          href={`/${lang}/champions/${championNameToSlug[pair.name]}`}
                          aria-label={label}
                          title={label}
                          className="smooth relative block aspect-[1/1.1547] w-[var(--hex-w)] shrink-0"
                        >
                          <UnitHex name={pair.name} cost={pair.cost} icon={pair.icon} fill locked={pair.locked} unlockLabel={pair.unlockLabel} />
                          {/* The shadow keeps the swapped unit readable where it
                              bites into the art of the unit replacing it. */}
                          <span className="absolute -left-2 -top-2 z-20 aspect-[1/1.1547] w-[50%]" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.8))' }}>
                            <UnitHex name={pair.replaces.name} cost={pair.replaces.cost} icon={pair.replaces.icon} fill locked={pair.replaces.locked} unlockLabel={pair.replaces.unlockLabel} />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </Panel>
              ) : null}
              {comp.alt.length ? (
                <Panel section="alt-builds" pv="alt" className="flex flex-col items-start gap-3 p-4">
                  <p className="w-full text-center text-xs font-semibold uppercase tracking-wide text-fog">{t.altBuilds}</p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 self-center pt-2 [--hex-w:48px] lg:[--hex-w:60px]">
                    {comp.alt.map((unit, index) => (
                      <Link key={`${unit.name}-${index}`} href={`/${lang}/champions/${championNameToSlug[unit.name]}`} aria-label={unit.name} className="smooth relative block aspect-[1/1.1547] w-[var(--hex-w)] shrink-0">
                        <UnitTile unit={unit} context={altTipContext(comp, unit)} />
                      </Link>
                    ))}
                  </div>
                </Panel>
              ) : null}
            </div>
          ) : null}
        </div>
        {comp.tips ? (
          <Panel pv="tips" className="p-4">
            <p className="mb-2 flex justify-center">
              <span className="rounded-full border border-line bg-util px-4 py-1 text-xs font-semibold text-fog">{t.tips}</span>
            </p>
            <p className="text-center text-sm leading-relaxed text-fog">{comp.tips}</p>
          </Panel>
        ) : null}
        {comp.stages.length ? (
          <div data-pv="stages" className="grid gap-4 md:grid-cols-3">
            {comp.stages.map((stage) => (
              <Panel key={stage.stage} className="p-4">
                <p className="mb-2 flex justify-center">
                  <span className="rounded-full border border-line bg-util px-3 py-0.5 text-xs font-semibold text-fog">{stage.stage}</span>
                </p>
                <p className="text-sm leading-relaxed text-fog">{stage.text}</p>
              </Panel>
            ))}
          </div>
        ) : null}
        {curve.length ? (
          <Panel pv="economy" className="flex flex-col gap-3 p-4">
            <p className="flex items-center justify-center gap-2">
              <span className="rounded-full border border-brand/60 bg-util px-3 py-0.5 text-xs font-semibold text-brand">
                {pbe ? t.levelCurve : <>{messages[lang].economy.plan} · {translateText(lang, 'economy', 'strategy-name', economy.strategy)}</>}
              </span>
            </p>
            {/* Nine to twelve rounds is the longest thing on the page, so the
                plan opens on its first four and the rest sits behind a
                disclosure. `details` rather than state: this stays a server
                component and the toggle still works without a JS chunk. */}
            <div className="flex flex-col gap-2">
              <ol className="flex flex-col gap-2">{rounds.slice(0, 4)}</ol>
              {rounds.length > 4 ? (
                /* The button has to be the details' first child, so it is pinned
                   to the bottom edge instead and pb-8 reserves its row. Flex on
                   the details would look the same but kills the height ramp: the
                   content box then gets its size from the flex algorithm, which
                   Chrome recomputes in one step instead of transitioning. */
                <details className="smooth-disclosure group relative pb-8">
                  <summary className="smooth absolute inset-x-0 bottom-0 cursor-pointer list-none rounded-full border border-line bg-util px-3 py-1 text-center text-xs font-semibold text-fog hover:border-brand hover:text-fog">
                    <span className="group-open:hidden">{t.showAll}</span>
                    <span className="hidden group-open:inline">{t.hide}</span>
                  </summary>
                  <ol className="flex flex-col gap-2">{rounds.slice(4)}</ol>
                </details>
              ) : null}
            </div>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}
