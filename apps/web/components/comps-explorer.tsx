'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchComps, getMe, type ApiComp, type CompSummary, type CompsInitial, type CompsResponse } from '@/lib/api';
import { tierRank, type Tier } from '@/lib/tiers';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { championOptions, compMatchesChampions, filterChampionOptions } from '@/lib/comp-search';
import { compVariants, variantRows } from '@/lib/variants';
import { teamCode } from '@/lib/team-code';
import { CoverBadge, costOf, tierColor, TierChip, TierTabs, UnitHex } from './ui';
import { CompPanel } from './comp-panel';

// Tier list ⇄ comp detail are separate routes rendering the same explorer;
// caching the payload keeps the list on screen during the client-side hop
// (no loading collapse, no scroll clamp). Refetched on every mount.
const cache: Record<string, CompsResponse> = {};

// Views are counted once per browser session per comp.
const viewed = new Set<string>();

// The board view the reader is actually looking at, read off localStorage before
// the first paint and kept across the list ⇄ detail hop so a remount does not
// render the other view for one frame. Null until the client has read it, which
// is what keeps the server's names-on HTML and the hydration render identical.
let namesView: boolean | null = null;

// A glide that an effect re-run (e.g. StrictMode's double fetch replacing
// `data`) cut short mid-flight — the next run must finish it. Module-level
// because list ⇄ detail navigations remount the explorer, and the check
// inside glide() has to see it across mounts.
let glidePending = false;

// A variant tab swaps the comp under the reader's eyes, so the glide that lands
// a fresh selection must not run for the comp it lands on — not on arrival, and
// not again when the mount fetch replaces the list. It is keyed by slug for that
// second pass, and spent as soon as the reader moves elsewhere. Module-level like
// glidePending: the detail route remounts the explorer, and the check inside
// glide() has to see it across mounts.
let heldSlug = '';

// The tier row whose panel the last glide landed, so a second pick inside that
// same row is left alone. Module-level like heldSlug: the detail route remounts
// the explorer, and the check inside glide() has to see it across mounts.
let landedRow = '';

// Which tier row a rendered row belongs to — the same key the board buckets comps
// into, read off the element that carries the detail.
const rowKeyOf = (row: HTMLElement) => row.dataset.tierRow ?? '';

// How much of the panel has to be showing before a pick counts as already read.
// The rail's crest and the toolbar live in the panel's first rows, so less than
// this is a sliver of border rather than the comp the reader clicked.
const PANEL_HEAD = 180;

// The reader's filters on the board live at module level like the names view:
// /en and /vi are different routes, so a locale switch remounts the explorer.
// The picked champion chips carry into a comp detail too, so the comps the
// reader was looking for stay lit while they read one (or pick a dimmed one).
let savedChampions: string[] = [];
let savedStyle = 'All';
let savedSort: 'default' | 'popular' = 'default';

// useLayoutEffect while hydrating in the browser, useEffect during SSR.
const useScrollEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// A detail page seeds only the open comp in full; its siblings arrive as
// summaries until the mount fetch replaces the list.
function isFullComp(comp: ApiComp | CompSummary): comp is ApiComp {
  return 'units' in comp;
}

export function CompsExplorer({
  openSlug,
  lang,
  initial,
  pbe = false,
  hrefFor: hrefForProp,
  closeHref: closeHrefProp,
}: {
  openSlug?: string;
  lang: Lang;
  initial?: CompsInitial;
  // PBE reuses this explorer against the static scrape: no live refetch, no view
  // counting, no variant grouping, and comp links point back at the PBE route.
  pbe?: boolean;
  hrefFor?: (slug: string) => string;
  closeHref?: string;
}) {
  const t = messages[lang].explorer;
  const hrefFor = hrefForProp ?? ((slug: string) => `/${lang}/tierlist/comps/${slug}`);
  const closeHref = closeHrefProp ?? `/${lang}/tierlist/comps`;
  const [sort, setSort] = useState<'default' | 'popular'>(openSlug ? 'default' : savedSort);
  const [champions, setChampions] = useState<string[]>(() => [...savedChampions]);
  const [pickText, setPickText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickActive, setPickActive] = useState(0);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState(openSlug ? 'All' : savedStyle);
  const cacheKey = `${lang}:${sort}`;
  // `initial` is the payload the page already paid for while rendering, so the
  // list paints out of the document instead of waiting on a second round-trip.
  // The mount effect still refetches; this only removes the loading state in
  // front of it.
  const [data, setData] = useState<CompsInitial | null>(() => (pbe ? (initial ?? null) : (cache[cacheKey] ?? initial ?? null)));
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Names are the default view, so a server render paints with them. The saved
  // view is applied before paint below and remembered at module level, because
  // the detail route remounts the explorer: rendering the default first and
  // flipping after would re-lay the board out on every comp click — the rows
  // change width, and the glide measures against a layout that just moved.
  // Persisting still lives in the toggle's own handler, not in an effect keyed
  // on showNames: a write effect would flush the `true` default over the saved
  // '0' on the detail route's mount — and StrictMode's double effect pass then
  // reads that '1' back and locks names on.
  const [showNames, setShowNames] = useState(namesView ?? true);
  const router = useRouter();
  const tierRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const saved = localStorage.getItem('comps-show-names') !== '0';
    namesView = saved;
    setShowNames(saved);
  }, []);

  const toggleNames = () =>
    setShowNames((value) => {
      localStorage.setItem('comps-show-names', value ? '0' : '1');
      namesView = !value;
      return !value;
    });

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setPickerOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  useEffect(() => {
    if (pbe) return;
    let live = true;
    setError('');
    fetchComps(lang, sort === 'popular' ? 'popular' : undefined)
      .then((payload) => {
        cache[cacheKey] = payload;
        if (live) setData(payload);
      })
      .catch((reason) => {
        if (live) setError(reason instanceof Error ? reason.message : String(reason));
      });
    return () => {
      live = false;
    };
  }, [attempt, lang, sort, cacheKey, pbe]);

  // One eased glide per selection, like TFT Academy's comp list, animated
  // frame-by-frame with instant scrolls. Native behavior:'smooth' is
  // silently suppressed in some page states (observed in WebKit: the call
  // no-ops without firing a single scroll event) while instant scrolls
  // always land — so the ease-out curve is driven by rAF instead. The
  // target lands the tier row right under the sticky stack, whose height is
  // measured live (nav.tsx keeps both bars pinned on these routes). Settle
  // checks clean up late layout shifts; everything cancels as soon as
  // the user scrolls on their own.
  useScrollEffect(() => {
    if (!openSlug || !data) {
      heldSlug = '';
      return;
    }
    if (openSlug === heldSlug) return;
    heldSlug = '';
    let userTookOver = false;
    let animRaf = 0;
    let glided = false;
    const timers: number[] = [];
    const markUser = () => {
      userTookOver = true;
    };
    const liveStackBottom = () => {
      // The whole sticky stack as it visually covers the page: the header
      // when pinned, plus the menu whether it is pinned to the top or
      // sitting right under a pinned header (lg:top-16).
      const nav = document.querySelector<HTMLElement>('[data-section="nav"]');
      const menu = document.querySelector<HTMLElement>('[data-section="menu"]');
      const navRect = nav?.getBoundingClientRect();
      const menuRect = menu?.getBoundingClientRect();
      let bottom = 0;
      if (navRect && navRect.top <= 1 && navRect.bottom > 1) bottom = navRect.bottom;
      if (menuRect && menuRect.bottom > 1) {
        const pinnedTop = menuRect.top <= 1;
        const underNav = !!navRect && Math.abs(menuRect.top - navRect.bottom) < 4;
        if (pinnedTop || (underNav && bottom > 0)) bottom = Math.max(bottom, menuRect.bottom);
      }
      return bottom;
    };
    // Is the panel's head readable at this page position — enough of it showing
    // that the reader can see the comp they just picked, not a sliver of border.
    const panelShowsAt = (at: number) => {
      const panel = document.querySelector<HTMLElement>('[data-section="comp-detail"]');
      if (!panel) return false;
      const top = panel.getBoundingClientRect().top + (window.scrollY - at);
      return top >= liveStackBottom() && top <= window.innerHeight - PANEL_HEAD;
    };
    const jump = (target: number) => window.scrollTo(0, target);
    // Remember the row the panel is now hanging from. Only a finished landing
    // counts: a glide cut short must stay attributed to the row it was heading
    // for, so the re-run that resumes it still sees a different row.
    const markLanded = () => {
      const row = tierRef.current;
      if (row) landedRow = rowKeyOf(row);
    };
    const glideTo = (target: number) => {
      cancelAnimationFrame(animRaf);
      const from = window.scrollY;
      const distance = target - from;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || Math.abs(distance) <= 4) {
        jump(target);
        glidePending = false;
        markLanded();
        return;
      }
      const duration = Math.min(750, Math.max(250, Math.abs(distance) * 0.5));
      const start = performance.now();
      const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
      let animated = false;
      glidePending = true;
      animRaf = requestAnimationFrame(function step(now: number) {
        if (userTookOver) return;
        animated = true;
        const t = Math.min(1, (now - start) / duration);
        jump(Math.round(from + distance * easeOutCubic(t)));
        if (t < 1) animRaf = requestAnimationFrame(step);
        else {
          glidePending = false;
          markLanded();
        }
      });
      // rAF never fires in an occluded/throttled view (or a hidden tab);
      // land instantly instead of never arriving.
      timers.push(window.setTimeout(() => {
        if (!userTookOver && !animated && Math.abs(window.scrollY - from) < 2) {
          jump(target);
          glidePending = false;
          markLanded();
        }
      }, 250));
    };
    // Tiny residual offsets jump instantly (invisible); bigger ones glide.
    const settle = () => {
      const row = tierRef.current;
      if (!row || userTookOver || !glided) return;
      const off = Math.round(row.getBoundingClientRect().top - liveStackBottom());
      if (Math.abs(off) <= 6) {
        glidePending = false;
        markLanded();
        return;
      }
      const target = Math.max(0, Math.round(window.scrollY + off));
      if (Math.abs(off) <= 24) {
        jump(target);
        glidePending = false;
        markLanded();
      } else glideTo(target);
    };
    const glide = () => {
      const row = tierRef.current;
      if (!row || userTookOver) return;
      // A pending glide cut short by an effect re-run (e.g. StrictMode's double
      // fetch replacing `data`) must always be finished. Otherwise, a row that
      // already sits in the one slot under the bars stays put: the tierlist
      // keeps both bars pinned (nav.tsx), so there is a single correct landing
      // and anything else — near-top drift, deep in the panel, another tier —
      // glides to it.
      const nav = document.querySelector<HTMLElement>('[data-section="nav"]');
      const menu = document.querySelector<HTMLElement>('[data-section="menu"]');
      // The menu is display:none below lg, so its rect adds 0 there and the
      // header alone is the stack.
      const stack = (nav?.getBoundingClientRect().height ?? 0) + (menu?.getBoundingClientRect().height ?? 0);
      const from = window.scrollY;
      const rowDocTop = from + row.getBoundingClientRect().top;
      if (!glidePending && Math.abs(from - (rowDocTop - stack)) <= 6) {
        glidePending = false;
        markLanded();
        return;
      }
      // Picking a second comp from the row already holding the detail usually
      // needs no glide: the panel stays under that row and the reader is looking
      // at it. It only stays put when the landing spot would not reveal the panel
      // either — a tier row taller than the screen cannot show its own panel, and
      // the glide would drag the comp just clicked out of view for nothing.
      const target = Math.max(0, Math.round(rowDocTop - stack));
      if (!glidePending && landedRow && landedRow === rowKeyOf(row) && !panelShowsAt(target)) {
        glidePending = false;
        return;
      }
      if (Math.abs(from - target) <= 4) {
        glidePending = false;
        markLanded();
        return;
      }
      glided = true;
      glideTo(target);
      timers.push(window.setTimeout(settle, 500));
    };
    let innerRaf = 0;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(glide);
    });
    for (const delay of [900, 1700]) timers.push(window.setTimeout(settle, delay));
    window.addEventListener('wheel', markUser, { once: true, passive: true });
    window.addEventListener('touchmove', markUser, { once: true, passive: true });
    return () => {
      cancelAnimationFrame(outerRaf);
      cancelAnimationFrame(innerRaf);
      cancelAnimationFrame(animRaf);
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener('wheel', markUser);
      window.removeEventListener('touchmove', markUser);
    };
  }, [openSlug, data]);

  useEffect(() => {
    if (pbe || !openSlug || !data || viewed.has(openSlug)) return;
    viewed.add(openSlug);
    fetch(`/api/comps/${openSlug}/view`, { method: 'POST' }).catch(() => {});
  }, [openSlug, data, pbe]);

  const options = championOptions(lang);
  const optionByName = new Map(options.map((option) => [option.name, option]));
  const suggestions = filterChampionOptions(options, pickText, champions);
  const addChampion = (name: string) => {
    if (champions.includes(name)) return;
    const next = [...champions, name];
    savedChampions = next;
    setChampions(next);
    setPickText('');
    setPickActive(0);
    setPickerOpen(false);
  };
  const removeChampion = (name: string) => {
    const next = champions.filter((entry) => entry !== name);
    savedChampions = next;
    setChampions(next);
  };
  const onPickKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setPickerOpen(false);
      return;
    }
    if (event.key === 'Backspace' && !pickText && champions.length) {
      removeChampion(champions[champions.length - 1]);
      return;
    }
    if (!suggestions.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setPickerOpen(true);
      setPickActive((index) => (index + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setPickerOpen(true);
      setPickActive((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = suggestions[pickActive] ?? suggestions[0];
      if (option) addChampion(option.name);
    }
  };

  const comps = data?.comps ?? [];
  const styles = ['All', ...new Set(comps.map((comp) => comp.style))];
  // A carried-over filter only counts while the board in front of us still offers
  // it: a style the set dropped shows every tier row instead of an empty page.
  const styleOn = styles.includes(style) ? style : 'All';
  const styleComps = comps.filter((comp) => styleOn === 'All' || comp.style === styleOn);
  // PBE has no server to sort by popularity, so "most games" (views) is applied
  // here; and every cluster is its own comp, not a variant shell of a carry, so
  // the live carry-grouping is skipped and each keeps its own rail slot.
  const ordered = pbe && sort === 'popular' ? [...styleComps].sort((a, b) => ('views' in b ? b.views : 0) - ('views' in a ? a.views : 0)) : styleComps;
  // Search lights up comps whose board holds every picked champion and dims the
  // rest instead of dropping rows, the way the reference board keeps the whole
  // tier list in view. A lead lights up when any variant behind it matches, so
  // the tab strip stays reachable; the open comp always stays lit.
  const matches = (comp: ApiComp | CompSummary) => compMatchesChampions(comp, champions);
  const lit = new Set(
    ordered.filter((comp) => matches(comp) || (!pbe && compVariants(ordered, comp.slug).some(matches))).map((comp) => comp.slug),
  );
  const anyMatch = !champions.length || ordered.some(matches);
  const rows = pbe ? ordered.map((comp) => ({ comp, lead: true, siblings: 0 })) : variantRows(ordered);
  const shown = new Set(rows.filter((row) => row.lead).map((row) => row.comp.slug));
  const siblings = new Map(rows.map((row) => [row.comp.slug, row.siblings]));
  const slot = openSlug ? (pbe ? openSlug : (compVariants(ordered, openSlug)[0]?.slug ?? openSlug)) : '';

  return (
    <div className="flex flex-col gap-5">
      <div data-section="page-head" className="flex flex-wrap items-center justify-between gap-3">
        {pbe ? null : <TierTabs current="comps" lang={lang} />}
        <div className="flex flex-wrap items-center gap-2">
          <div ref={pickerRef} className="relative">
            <div className="smooth flex min-h-9 w-72 max-w-full flex-wrap items-center gap-1 rounded-lg border border-line bg-panel px-2 py-1">
              {champions.map((name) => {
                const option = optionByName.get(name);
                const label = option?.label ?? name;
                return (
                  <span key={name} title={label} className="flex items-center gap-1 rounded-md border border-line bg-util py-0.5 pl-0.5 pr-1 text-xs font-semibold text-fog">
                    {option?.icon ? <img src={option.icon} alt={label} draggable={false} className="h-5 w-5 rounded-sm object-cover" /> : label}
                    <button
                      type="button"
                      aria-label={t.removeChampion(label)}
                      onClick={() => removeChampion(name)}
                      className="grid h-4 w-4 place-items-center rounded-full text-mist hover:bg-panel hover:text-fog"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
              <input
                type="search"
                value={pickText}
                onChange={(event) => {
                  setPickText(event.target.value);
                  setPickActive(0);
                  setPickerOpen(true);
                }}
                onFocus={() => setPickerOpen(true)}
                onClick={() => setPickerOpen(true)}
                onKeyDown={onPickKeyDown}
                placeholder={champions.length ? '' : t.search}
                aria-label={t.search}
                className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-fog outline-none placeholder:text-mist"
              />
            </div>
            {pickerOpen ? (
              <ul role="listbox" aria-label={t.search} className="absolute top-full left-0 z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-line bg-panel p-1 shadow-xl">
                {suggestions.length ? (
                  suggestions.map((option, index) => (
                    <li key={option.name}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={index === pickActive}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => addChampion(option.name)}
                        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${index === pickActive ? 'bg-util text-fog' : 'text-mist hover:bg-util hover:text-fog'}`}
                      >
                        {option.icon ? <img src={option.icon} alt="" draggable={false} loading="lazy" className="h-6 w-6 rounded object-cover" /> : null}
                        <span>{option.label}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="px-2 py-1.5 text-sm text-mist">{t.noChampion}</li>
                )}
              </ul>
            ) : null}
          </div>
          <select
            value={styleOn}
            onChange={(event) => {
              savedStyle = event.target.value;
              setStyle(event.target.value);
            }}
            aria-label={t.style}
            className="smooth h-9 rounded-lg border border-line bg-panel px-3 text-sm font-semibold text-fog"
          >
            {styles.map((option) => (
              <option key={option} value={option}>{option === 'All' ? t.style : option}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(event) => {
              savedSort = event.target.value as 'default' | 'popular';
              setSort(savedSort);
            }}
            aria-label={t.sort}
            className="smooth h-9 rounded-lg border border-line bg-panel px-3 text-sm font-semibold text-fog"
          >
            <option value="default">{t.sortDefault}</option>
            <option value="popular">{t.sortPopular}</option>
          </select>
          <button
            type="button"
            role="switch"
            aria-checked={showNames}
            title={t.showNames}
            onClick={toggleNames}
            className="smooth flex h-9 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-xs font-semibold text-mist hover:border-brand hover:text-fog"
          >
            <span className={`relative h-4 w-7 rounded-full transition-colors ${showNames ? 'bg-brand' : 'bg-mist/40'}`}>
              <span className={`smooth absolute top-0.5 h-3 w-3 rounded-full bg-white ${showNames ? 'left-3.5' : 'left-0.5'}`} />
            </span>
            <span className="hidden whitespace-nowrap sm:inline">{t.showNames}</span>
          </button>
        </div>
      </div>
      {error ? (
        <p className="flex items-center justify-center gap-3 rounded-xl border border-line bg-panel p-8 text-center text-sm text-mist">
          {t.error} — {error}
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="smooth rounded-full border border-brand bg-brand px-4 py-1 text-xs font-semibold text-on-brand hover:bg-brand-deep"
          >
            {t.retry}
          </button>
        </p>
      ) : !data ? (
        <p className="rounded-xl border border-line bg-panel p-8 text-center text-sm text-mist">{t.loading}</p>
      ) : (
        <div data-section="tierlist" className="flex flex-col gap-4">
          {tierRank.map((tier) => {
            // Situational comps live in the X row no matter which band their
            // tier carries; the strong rows only hold comps that can be run.
            const tierComps = ordered.filter(
              (comp) =>
                shown.has(comp.slug) &&
                (tier === 'X' ? comp.situational || comp.tier === 'X' : comp.tier === tier && !comp.situational)
            );
            if (!tierComps.length) {
              // A tier nobody earned keeps its row: an empty S row reads as a
              // broken board, not as a patch without an S comp. A filter or an
              // empty payload keeps the old behaviour, because "no match"
              // already explains those.
              if (tier === 'X' || !ordered.length || champions.length || styleOn !== 'All') return null;
              return (
                <div key={tier} className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4">
                  <TierChip tier={tier} label={`${tier} Tier`} />
                  <div
                    className="relative flex flex-1 flex-col justify-center gap-1 rounded-xl border p-4"
                    style={{ borderColor: tierColor[tier] }}
                  >
                    <p className="font-display text-lg font-bold text-fog">{t.emptyTier(tier)}</p>
                    <p className="text-sm text-mist">{t.emptyTierBody(tier)}</p>
                  </div>
                </div>
              );
            }
            // The detail belongs to the open comp but sits under the row that
            // holds the group's slot, which for a sibling is the lead's row.
            const openComp =
              openSlug && tierComps.some((comp) => comp.slug === slot)
                ? comps.find((comp) => comp.slug === openSlug)
                : undefined;
            return (
              <div key={tier} className="flex flex-col gap-4">
                <div
                  ref={openComp ? tierRef : undefined}
                  data-tier-row={tier}
                  data-set={pbe ? '19' : undefined}
                  className="flex scroll-mt-16 flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4 lg:scroll-mt-12"
                >
                  {/* Tier rows read as "S Tier / A Tier / ..." in both locales. */}
                  <TierChip tier={tier} label={`${tier} Tier`} />
                  <div className="relative flex-1 rounded-xl border p-3" style={{ borderColor: tierColor[tier] }}>
                    {tier === 'X' ? (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-line bg-panel px-4 py-0.5 text-xs font-semibold uppercase tracking-wide text-tier-x">
                        {t.situational}
                      </span>
                    ) : null}
                    <div className="flex flex-wrap gap-3">
                      {tierComps.map((comp) => (
                        <CompCluster
                          key={comp.slug}
                          comp={comp}
                          active={comp.slug === slot}
                          lang={lang}
                          showNames={showNames}
                          siblings={siblings.get(comp.slug) ?? 0}
                          dimmed={champions.length > 0 && !lit.has(comp.slug) && comp.slug !== slot}
                          hrefFor={hrefFor}
                          pbe={pbe}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                {/* The detail form lives below its tier row — outside the tier
                    container — and closes via ✕ or by picking another comp. */}
                {openComp && isFullComp(openComp) ? (
                  <div data-section="comp-detail" className="relative">
                    <CompPanel
                      comp={openComp}
                      lang={lang}
                      pbe={pbe}
                      compHref={hrefFor}
                      toolbar={
                        <DetailToolbar
                          comps={comps}
                          comp={openComp}
                          lang={lang}
                          hrefFor={hrefFor}
                          pbe={pbe}
                          onSelect={(slug) => (heldSlug = slug)}
                          onClose={() => router.push(closeHref, { scroll: false })}
                        />
                      }
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
          {!ordered.length || !anyMatch ? (
            <p className="rounded-xl border border-line bg-panel p-8 text-center text-sm text-mist">{t.noMatch}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

function CompUnitChips({ comp, size = 22 }: { comp: ApiComp | CompSummary; size?: number }) {
  if (!isFullComp(comp)) return <span className="text-[11px] text-dim">…</span>;
  return (
    <>
      {comp.units.map((unit) => (
        <span key={unit.name} className="inline-flex items-center gap-1.5 rounded-lg border border-line/70 bg-page/70 py-1 pl-1 pr-2">
          <UnitHex name={unit.name} cost={unit.cost} icon={unit.icon} size={size} tip={false} locked={unit.locked} unlockLabel={unit.unlockLabel} />
          <span className="text-xs font-medium leading-none text-mist">{unit.name}</span>
        </span>
      ))}
    </>
  );
}

function CompPreviewCard({
  team,
  comp,
  color,
  lang,
}: {
  team: string;
  comp: ApiComp | CompSummary;
  color: string;
  lang: Lang;
}) {
  return (
    <div
      className="min-w-0 flex-1 rounded-2xl border p-4"
      style={{
        borderColor: `color-mix(in srgb, ${color} 42%, var(--color-line))`,
        background: `linear-gradient(180deg, color-mix(in srgb, ${color} 12%, var(--color-panel)) 0%, var(--color-panel) 58%)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,.05), 0 10px 26px rgba(0,0,0,.22)',
      }}
    >
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color }}>
        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: color }} />
        {team}
      </div>
      <div className="mt-3 flex items-start gap-3">
        <UnitHex name={comp.carry.name} cost={comp.carry.cost} icon={comp.carry.icon} size={54} tip={false} locked={comp.carry.locked} unlockLabel={comp.carry.unlockLabel} />
        <div className="min-w-0">
          <p className="font-display text-lg font-bold uppercase leading-tight tracking-tight text-fog">{comp.title}</p>
          <p className="mt-1 text-xs text-mist">
            {comp.style} · {messages[lang].explorer.units(isFullComp(comp) ? comp.units.length : comp.unitCount)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line/60 pt-3">
        <CompUnitChips comp={comp} />
      </div>
    </div>
  );
}

function SimulateOpponentPicker({
  mainComp,
  comps,
  lang,
  onClose,
}: {
  mainComp: ApiComp;
  comps: (ApiComp | CompSummary)[];
  lang: Lang;
  onClose: () => void;
}) {
  const t = messages[lang].compPanel;
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [loginGate, setLoginGate] = useState(false);
  const [checking, setChecking] = useState(false);
  const selected = selectedSlug ? comps.find((entry) => entry.slug === selectedSlug) ?? null : null;
  const simulateHref = selected
    ? `/${lang}/simulate?comp=${encodeURIComponent(mainComp.slug)}&vs=${encodeURIComponent(selected.slug)}`
    : '';
  const loginHref = simulateHref
    ? `/${lang}/login?next=${encodeURIComponent(simulateHref)}&reason=simulate`
    : `/${lang}/login`;
  async function startSimulate() {
    if (!selected || checking) return;
    setChecking(true);
    const user = await getMe().catch(() => null);
    setChecking(false);
    if (!user) {
      setLoginGate(true);
      return;
    }
    onClose();
    router.push(simulateHref);
  }
  const normalize = (value: string) =>
    value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  const championLabels = new Map(championOptions(lang).map((option) => [option.name, option.label]));
  const opponents = comps.filter((entry) => entry.slug !== mainComp.slug);
  const filtered = opponents.filter((entry) => {
    if (!tokens.length) return true;
    const unitNames = isFullComp(entry)
      ? entry.units.flatMap((unit) => [unit.name, championLabels.get(unit.name) ?? ''])
      : [];
    const hay = normalize([entry.title, 'titleVi' in entry ? entry.titleVi ?? '' : '', entry.style, ...unitNames].join(' '));
    return tokens.every((token) => hay.includes(token));
  });
  const grouped = tierRank
    .map((tier) => ({ tier, items: filtered.filter((entry) => entry.tier === tier) }))
    .filter((group) => group.items.length);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-2 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-opponent-title"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="flex max-h-[min(860px,calc(100vh-1rem))] w-full max-w-[min(1200px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-line bg-page shadow-[0_28px_90px_rgba(0,0,0,.75)]">
        <div className="relative flex items-start justify-between gap-4 border-b border-line bg-panel px-4 py-3.5 sm:px-5">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">
              <span aria-hidden>▶</span>{t.simulate}
            </p>
            <h3 id="sim-opponent-title" className="mt-0.5 font-display text-xl font-bold leading-tight text-fog">
              {loginGate ? t.simulateLoginTitle : selected ? t.simulateReadyTitle : t.simulatePick}
            </h3>
            {loginGate ? null : (
              <p className="mt-1 text-xs text-mist">
                {selected ? t.simulateReadyHint : <><span className="font-semibold text-fog">{mainComp.title}</span> · {t.simulatePickHint}</>}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.simulateClose}
            title={t.simulateClose}
            className="smooth flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-util text-sm font-bold text-mist hover:border-brand hover:text-fog"
          >
            {'\u2715'}
          </button>
        </div>

        {selected ? (
          loginGate ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-6 py-10 text-center">
              <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-full border border-brand/40 bg-brand/10 text-2xl text-brand">
                {'\u25B6'}
              </span>
              <p className="max-w-md text-sm leading-relaxed text-mist">{t.simulateLoginBody}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link
                  href={loginHref}
                  onClick={onClose}
                  className="smooth inline-flex h-10 items-center rounded-lg border border-brand bg-brand px-5 text-sm font-bold text-on-brand shadow-[0_8px_24px_rgba(255,107,61,.25)] hover:bg-brand-deep"
                >
                  {t.simulateLoginCta}
                </Link>
                <Link
                  href={`/${lang}/simulate`}
                  onClick={onClose}
                  className="smooth inline-flex h-10 items-center rounded-lg border border-line bg-util px-5 text-sm font-semibold text-fog hover:border-brand hover:text-brand"
                >
                  {t.simulateSampleCta}
                </Link>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(null);
                  setLoginGate(false);
                }}
                className="smooth text-xs font-semibold text-mist hover:text-fog"
              >
                ← {t.simulateBack}
              </button>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <CompPreviewCard team={t.simulateBlue} comp={mainComp} color="#4d9cff" lang={lang} />
                  <div className="flex shrink-0 items-center justify-center py-1 sm:px-1">
                    <span className="relative grid h-16 w-16 place-items-center rounded-full border border-brand/60 bg-[radial-gradient(circle_at_35%_25%,rgba(255,107,61,.38),rgba(13,19,23,.96)_68%)] font-display text-2xl font-black italic tracking-tight text-brand shadow-[0_0_0_5px_rgba(255,107,61,.08),0_0_30px_rgba(255,107,61,.28)]">
                      <span aria-hidden className="absolute inset-[5px] rounded-full border border-brand/25" />
                      <span className="relative">VS</span>
                    </span>
                  </div>
                  <CompPreviewCard team={t.simulateRed} comp={selected} color="#ff6b6b" lang={lang} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel/80 px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSlug(null);
                    setLoginGate(false);
                  }}
                  className="smooth inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-util px-3 text-xs font-semibold text-fog hover:border-brand hover:text-brand"
                >
                  ← {t.simulateBack}
                </button>
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => void startSimulate()}
                  className="smooth inline-flex h-10 items-center gap-2 rounded-lg border border-brand bg-brand px-5 text-sm font-bold text-on-brand shadow-[0_8px_24px_rgba(255,107,61,.25)] hover:bg-brand-deep disabled:opacity-60"
                >
                  <span aria-hidden>▶</span>{checking ? t.simulateChecking : t.simulate}
                </button>
              </div>
            </>
          )
        ) : (
          <>
            <div className="border-b border-line bg-panel/70 px-4 py-3 sm:px-5">
              <div className="relative">
                <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-mist stroke-2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.simulateSearch}
                  aria-label={t.simulateSearch}
                  className="h-10 w-full rounded-xl border border-line bg-page pl-9 pr-16 text-sm text-fog placeholder:text-dim focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-line bg-util px-2 py-0.5 text-[10px] font-semibold tabular-nums text-mist">
                  {filtered.length}/{opponents.length}
                </span>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {grouped.length ? grouped.map(({ tier, items }) => (
                <section key={tier} aria-label={`${tier} Tier`}>
                  <div className="sticky top-0 z-10 flex items-center gap-3 border-y border-line/70 bg-page/95 px-4 py-2.5 backdrop-blur sm:px-5">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl font-display text-xl font-black leading-none"
                      style={{ color: tierColor[tier], background: `color-mix(in srgb, ${tierColor[tier]} 18%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tierColor[tier]} 45%, transparent)` }}
                    >
                      {tier}
                    </span>
                    <span className="font-display text-xl font-bold uppercase tracking-wide" style={{ color: tierColor[tier] }}>
                      {tier} Tier
                    </span>
                    <span className="rounded-full border border-line bg-panel px-2 py-0.5 text-xs font-semibold tabular-nums text-mist">{items.length}</span>
                  </div>
                  <div className="flex flex-col gap-1.5 p-2">
                    {items.map((opponent) => {
                      const count = isFullComp(opponent) ? opponent.units.length : opponent.unitCount;
                      return (
                        <button
                          type="button"
                          key={opponent.slug}
                          onClick={() => {
                            setSelectedSlug(opponent.slug);
                            setLoginGate(false);
                          }}
                          title={`${opponent.title} — ${opponent.style}`}
                          className="smooth group flex w-full items-center gap-3 rounded-xl border border-line/80 bg-panel px-3 py-2.5 text-left hover:border-brand/70 hover:bg-util focus-visible:border-brand"
                        >
                          <span className="flex w-[196px] shrink-0 items-center gap-2.5 sm:w-[250px]">
                            <span className="relative block h-10 w-9 shrink-0">
                              <UnitHex name={opponent.carry.name} cost={opponent.carry.cost} icon={opponent.carry.icon} fill tip={false} locked={opponent.carry.locked} unlockLabel={opponent.carry.unlockLabel} />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[15px] font-semibold text-fog group-hover:text-brand">{opponent.title}</span>
                              <span className="block truncate text-xs text-mist">{opponent.style} · {messages[lang].explorer.units(count)}</span>
                            </span>
                          </span>
                          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                            <CompUnitChips comp={opponent} />
                          </span>
                          <span aria-hidden className="ml-auto shrink-0 text-base text-dim transition group-hover:translate-x-0.5 group-hover:text-brand">→</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )) : (
                <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-panel text-mist">?</span>
                  <p className="text-sm text-mist">{t.simulateNoMatch}</p>
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="smooth rounded-full border border-line bg-util px-3 py-1 text-xs font-semibold text-fog hover:border-brand hover:text-brand"
                    >
                      {t.simulateClear}
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// One bar at the head of the detail's content column: the variant tabs, then
// share and close at its right end: variants are full comp pages of their own,
// so the tabs stay plain links: back, forward and prefetch keep working and each
// tab carries its own tier. A comp with no siblings keeps its own tab so the bar
// never looks like a filter that dropped the row being read.
function DetailToolbar({
  comps,
  comp,
  lang,
  hrefFor,
  pbe = false,
  onSelect,
  onClose,
}: {
  comps: (ApiComp | CompSummary)[];
  comp: ApiComp;
  lang: Lang;
  hrefFor: (slug: string) => string;
  pbe?: boolean;
  onSelect: (slug: string) => void;
  onClose: () => void;
}) {
  const t = messages[lang].compPanel;
  const closeLabel = messages[lang].explorer.close;
  const tabs = pbe ? [] : compVariants(comps, comp.slug);
  const [copied, setCopied] = useState(false);
  const [opponentOpen, setOpponentOpen] = useState(false);
  const code = teamCode(comp.units);
  const copy = () => {
    if (!code) return;
    void navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <>
    <div data-section="comp-toolbar" className="flex items-center gap-1.5 rounded-xl border border-line bg-panel p-1.5">
      <nav aria-label={t.variants} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
        {(tabs.length ? tabs : [comp]).map((variant) => {
          const active = variant.slug === comp.slug;
          return (
            <Link
              key={variant.slug}
              href={hrefFor(variant.slug)}
              scroll={false}
              onClick={() => onSelect(variant.slug)}
              aria-current={active ? 'page' : undefined}
              className={`smooth flex shrink-0 items-center gap-2 rounded-lg border px-2 py-1 ${active ? 'border-brand bg-util' : 'border-transparent hover:bg-util'}`}
            >
              <span
                className="grid h-5 w-5 shrink-0 place-items-center rounded font-display text-[11px] font-bold leading-none"
                style={{ color: tierColor[variant.tier], background: `color-mix(in srgb, ${tierColor[variant.tier]} 20%, transparent)` }}
              >
                {variant.tier}
              </span>
              <UnitHex name={variant.carry.name} cost={variant.carry.cost} icon={variant.carry.icon} size={22} tip={true} locked={variant.carry.locked} unlockLabel={variant.carry.unlockLabel} />
              <span className="whitespace-nowrap text-xs font-semibold text-fog">{variant.title}</span>
            </Link>
          );
        })}
      </nav>
      {!pbe ? (
        <button
          type="button"
          onClick={() => setOpponentOpen(true)}
          title={t.simulate}
          className="smooth inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-brand bg-brand px-3 text-xs font-bold text-on-brand hover:bg-brand-deep"
        >
          <span aria-hidden>▶</span>{t.simulate}
        </button>
      ) : null}
      {code ? (
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? t.teamCodeCopied : t.teamCode}
          title={t.teamCode}
          className="smooth flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-util text-fog hover:border-brand"
        >
          {copied ? (
            <span aria-hidden className="text-sm font-bold text-brand">{'\u2713'}</span>
          ) : (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
          )}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={closeLabel}
        className="smooth flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand bg-brand text-sm font-bold text-on-brand hover:bg-brand-deep"
      >
        {'\u2715'}
      </button>
    </div>
    {opponentOpen ? (
      <SimulateOpponentPicker mainComp={comp} comps={comps} lang={lang} onClose={() => setOpponentOpen(false)} />
    ) : null}
    </>
  );
}

// Trend marker: a mini hexagon carrying two solid triangles, sized off the
// reference board — a 42x48 chip holds 16x11 triangles 3px apart, stacked a
// hair above centre, black at 0.92 for the leading one and 0.66 for the other.
// The corners are rounded by a same-colour stroke, and the alpha rides on the
// group instead of the paint so the overlap does not double-darken. The chip
// keeps a faint dark edge because it lands on champion art.
function TrendHex({ up, className = '' }: { up: boolean; className?: string }) {
  const shell = '6,0 12,3.464 12,10.392 6,13.856 0,10.392 0,3.464';
  // Measured outer box, pulled in by half the 0.9 stroke it is drawn with.
  const tri = (apex: number, base: number) => `6,${apex} 7.84,${base} 4.16,${base}`;
  const near = up ? tri(3.34, 5.61) : tri(9.66, 7.38);
  const far = up ? tri(7.38, 9.66) : tri(5.61, 3.34);
  const ink = (points: string, opacity: number) => (
    <g opacity={opacity}>
      <polygon points={points} fill="#000" stroke="#000" strokeWidth="0.9" strokeLinejoin="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 12 13.856" aria-hidden className={`h-auto ${className}`}>
      <polygon
        points={shell}
        fill={up ? 'var(--color-tier-c)' : 'var(--color-tier-s)'}
        stroke="rgba(6,9,14,0.35)"
        strokeWidth="0.5"
      />
      {ink(far, 0.66)}
      {ink(near, 0.92)}
    </svg>
  );
}

// The band a situational comp really earns, pinned to the corner the trend
// marker would use — same hex shell, so the two read as one family. Only a
// situational comp with a band of its own gets it; a bare-X one already sits
// in its rail row.
function TierLetterHex({ tier, className = '' }: { tier: Tier; className?: string }) {
  return (
    <svg viewBox="0 0 12 13.856" aria-hidden className={`h-auto ${className}`}>
      <polygon
        points="6,0 12,3.464 12,10.392 6,13.856 0,10.392 0,3.464"
        fill={tierColor[tier]}
        stroke="rgba(6,9,14,0.5)"
        strokeWidth="0.5"
      />
      <text x="6" y="9.7" textAnchor="middle" fontSize="7" fontWeight="700" fill="#0a0f18">
        {tier}
      </text>
    </svg>
  );
}

function CompCluster({
  comp,
  active,
  lang,
  showNames,
  siblings,
  dimmed,
  hrefFor,
  pbe = false,
}: {
  comp: ApiComp | CompSummary;
  active: boolean;
  lang: Lang;
  showNames: boolean;
  siblings: number;
  dimmed: boolean;
  hrefFor: (slug: string) => string;
  pbe?: boolean;
}) {
  const t = messages[lang].explorer;
  const trend = comp.trend === 'up'
    ? { up: true, label: t.trendingUp }
    : comp.trend === 'down'
      ? { up: false, label: t.trendingDown }
      : null;
  // A situational comp shows its real band on the hex; the letter outranks the
  // trend marker for the top-left corner, so trend gives way when both exist.
  const band = comp.situational && comp.tier !== 'X' && comp.tier !== 'D' ? comp.tier : null;
  const bandLabel = band ? `${t.situational} · ${band}` : '';
  const cornerLabel = band ? bandLabel : trend?.label ?? '';
  const group = siblings ? ` — ${t.groupCount(siblings)}` : '';
  const aria = `${comp.title} (${comp.style})${cornerLabel ? ` — ${cornerLabel}` : ''}${group}`;
  // Avatar-only mode: just the carry hex with the trend pinned to its
  // top-left corner; the full row (name + style + units) is the default.
  if (!showNames) {
    return (
      <Link
        href={hrefFor(comp.slug)}
        scroll={false}
        aria-label={aria}
        title={comp.title}
        className={`smooth block rounded-lg p-1.5 ${active ? 'bg-util ring-1 ring-brand' : 'hover:bg-util'} ${dimmed ? 'opacity-30' : ''}`}
      >
        {/* Smaller on phones so a tier still fits four carries per row under
            the now-larger tier bar; 64px from sm up. */}
        <span className="relative block w-12 sm:w-16" style={{ aspectRatio: '1 / 1.1547' }}>
          <UnitHex name={comp.carry.name} cost={comp.carry.cost} icon={comp.carry.icon} fill tip={false} locked={comp.carry.locked} unlockLabel={comp.carry.unlockLabel} />
          {comp.cover ? (
            <span className="absolute inset-x-0 -bottom-1 z-20 mx-auto w-fit">
              <CoverBadge cover={comp.cover} size={24} frame={costOf(comp.carry.cost)} />
            </span>
          ) : null}
          {band || trend ? (
            // Straddles the hexagon's upper-left slant, the way the reference
            // boards place it; the cover badge keeps the bottom point.
            <span title={cornerLabel} className="absolute -left-1 -top-1 z-20">
              <span className="sr-only">{cornerLabel}</span>
              {band ? (
                <TierLetterHex tier={band} className="w-[18px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] sm:w-6" />
              ) : trend ? (
                <TrendHex up={trend.up} className="w-[18px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] sm:w-6" />
              ) : null}
            </span>
          ) : null}
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={hrefFor(comp.slug)}
      scroll={false}
      aria-label={aria}
      title={comp.title}
      className={`flex items-center gap-3 rounded-lg p-2 ${active ? 'bg-util ring-1 ring-brand' : 'smooth hover:bg-util'} ${dimmed ? 'opacity-30' : ''}`}
    >
      <span className="relative shrink-0">
        <UnitHex name={comp.carry.name} cost={comp.carry.cost} icon={comp.carry.icon} size={52} tip={false} locked={comp.carry.locked} unlockLabel={comp.carry.unlockLabel} />
        {band || trend ? (
          <span title={cornerLabel} className="absolute -left-1.5 -top-1.5 z-20">
            <span className="sr-only">{cornerLabel}</span>
            {band ? (
              <TierLetterHex tier={band} className="w-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
            ) : trend ? (
              <TrendHex up={trend.up} className="w-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
            ) : null}
          </span>
        ) : null}
        {comp.cover ? (
          <span className="absolute inset-x-0 -bottom-1 z-20 mx-auto w-fit">
            <CoverBadge cover={comp.cover} size={24} frame={costOf(comp.carry.cost)} />
          </span>
        ) : null}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-fog">{comp.title}</span>
        <span className="text-xs font-semibold uppercase tracking-wide text-mist">
          {comp.style} · {t.units(isFullComp(comp) ? comp.units.length : comp.unitCount)}
        </span>
      </span>
    </Link>
  );
}
