import type { MetadataRoute } from 'next';
import type { CompsResponse } from '@/lib/api';
import { backendJson } from '@/lib/backend';
import { locales } from '@/lib/i18n';
import { lootIsCurrent, lootPages } from '@/lib/loot';
import { slugToPatch } from '@/lib/patches';
import { previewPageActive } from '@/lib/season-window';
import tft from '@tftiq/shared/data/tft.json';
import pbeFile from '@tftiq/shared/data/pbe.json';
import season from '@tftiq/shared/data/set.json';

export const dynamic = 'force-dynamic';

const base = process.env.SITE_URL ?? 'http://localhost:4173';
type Meta = { changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>; priority: number };
const top: Meta = { changeFrequency: 'daily', priority: 0.9 };
const page: Meta = { changeFrequency: 'weekly', priority: 0.6 };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Sitemap generation must not fail the build when the backend is down.
  const comps = (await backendJson<CompsResponse>('/api/comps').catch(() => null))?.comps ?? [];
  const guides = (await backendJson<{ guides: { slug: string }[] }>('/api/guides').catch(() => null))?.guides ?? [];
  const patches =
    (await backendJson<{ guides: { slug: string }[] }>('/api/guides?kind=patch_notes').catch(() => null))?.guides ?? [];

  const paths: { path: string; meta?: Meta; priority?: number }[] = [
    { path: '', priority: 1 },
    { path: 'tierlist/comps', meta: top },
    { path: 'tierlist/map', meta: top },
    { path: 'tierlist/items', meta: top },
    { path: 'tierlist/augments', meta: top },
    { path: 'champions', meta: top },
    ...comps.map((comp) => ({ path: `tierlist/comps/${comp.slug}`, meta: top })),
    ...tft.champions.map((champion) => ({ path: `champions/${champion.slug}`, meta: page })),
    { path: 'items', meta: page },
    { path: 'item-priority', meta: page },
    { path: 'best-in-slot', meta: page },
    { path: 'augments', meta: page },
    ...(season.features.wisps ? [{ path: 'wisps', meta: page }] : []),
    { path: 'traits', meta: page },
    ...tft.traits.map((trait) => ({ path: `traits/${trait.slug}`, meta: page })),
    ...(season.features.encounters ? [{ path: 'encounters', meta: page }] : []),
    { path: 'tables', meta: page },
    { path: 'tables/gold-income', meta: page },
    { path: 'economy', meta: page },
    ...(previewPageActive(season, 19) ? [{ path: 'set-19', meta: page }] : []),
    ...lootPages.filter(() => lootIsCurrent).map((loot) => ({ path: `tables/${loot.slug}`, meta: page })),
    { path: 'builder', meta: page },
    { path: 'tier-maker', meta: page },
    { path: 'quiz', meta: page },
    { path: 'assistant', meta: page },
    { path: 'assistant/guide', meta: page },
    { path: 'membership', meta: page },
    { path: 'guides', meta: page },
    ...guides.map((entry) => ({ path: `guides/${entry.slug}`, meta: page })),
    { path: 'patches', meta: page },
    // The preview patch has no row in the store — that is what makes it a preview — so its URL
    // comes from the data file. Once Riot ships, the store has it too and the set keeps one. A
    // file with nothing to preview has no patch number, so it adds no URL either.
    ...[
      ...new Set([...patches.map((entry) => slugToPatch(entry.slug)), ...(pbeFile.patch ? [pbeFile.patch] : [])]),
    ].map((patch) => ({ path: `patches/${patch}`, meta: page })),
    { path: 'about', meta: page },
    { path: 'legal/privacy', meta: page },
    { path: 'legal/terms', meta: page },
  ];

  return locales.flatMap((lang) =>
    paths.map(({ path, meta, priority }) => ({
      url: `${base}/${lang}${path ? `/${path}` : ''}`,
      changeFrequency: meta?.changeFrequency ?? 'weekly',
      priority: priority ?? meta?.priority ?? 0.6,
    }))
  );
}
