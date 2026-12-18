import Link from 'next/link';
import { Chip } from '@/components/ui';
import type { LootCard, LootItem, LootOutcome, LootPlainTable } from '@/lib/loot';
import { lootCategories, lootLocalCards } from '@/lib/loot';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { translateText } from '@/lib/translate';

type HubCard = { slug: string; name: string; icon: string | null; splash: string | null };

export function LootHubCard({ href, name, icon, splash }: { href: string } & HubCard) {
  if (splash) {
    return (
      <Link
        href={href}
        className="group relative block aspect-[16/9] overflow-hidden rounded-xl border border-line bg-panel hover:border-brand"
      >
        <img src={splash} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3">
          {icon ? <img src={icon} alt="" loading="lazy" className="h-6 w-6 shrink-0 object-contain" /> : null}
          <span className="font-display text-sm font-bold text-white">{name}</span>
        </span>
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className="smooth flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-xl border border-line bg-panel p-3 text-center hover:border-brand"
    >
      {icon ? <img src={icon} alt="" loading="lazy" className="h-14 w-14 object-contain" /> : null}
      <span className="font-display text-sm font-bold text-fog">{name}</span>
    </Link>
  );
}

export function LootHub({ lang }: { lang: Lang }) {
  const t = messages[lang].tables.loot;
  return (
    <div className="flex flex-col gap-6">
      {lootCategories.map((category) => {
        const cards: HubCard[] = [
          ...lootLocalCards
            .filter((card) => card.category === category.heading)
            .map((card) => ({
              slug: card.slug,
              name: translateText(lang, 'loot', 'card-name', card.name, t.cardNames[card.name]),
              icon: card.icon,
              splash: null,
            })),
          ...category.pages.map((page) => ({
            slug: page.slug,
            name: translateText(lang, 'loot', 'page-name', page.name),
            icon: page.icon,
            splash: page.splash,
          })),
        ];
        return (
          <section key={category.heading} data-section={`loot-${category.heading.toLowerCase()}`} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-fog">
              <span className="text-brand">{'\u25C8'}</span>
              {translateText(lang, 'loot', 'category-heading', category.heading, t.categories[category.heading])}
              <span className="text-brand">{'\u25C8'}</span>
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {cards.map((card) => (
                <LootHubCard key={card.slug} href={`/${lang}/tables/${card.slug}`} {...card} />
              ))}
            </div>
          </section>
        );
      })}
      <p className="text-xs leading-relaxed text-mist">{t.source}</p>
    </div>
  );
}

export function LootItemRow({ item, lang }: { item: LootItem; lang: Lang }) {
  return (
    <span className="flex w-20 flex-col items-center gap-1 text-center">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-util/50">
        {item.icon ? <img src={item.icon} alt="" loading="lazy" className="h-10 w-10 object-contain" /> : null}
        {item.count ? (
          <span className="absolute -right-1.5 -top-1.5 rounded bg-page px-1 text-[10px] font-bold leading-4 text-fog">
            {item.count}
          </span>
        ) : null}
      </span>
      <span className="line-clamp-3 text-[11px] leading-tight text-mist">
        {translateText(lang, 'loot', 'outcome-item', item.name)}
      </span>
    </span>
  );
}

export function LootOutcomes({ outcomes, lang }: { outcomes: LootOutcome[]; lang: Lang }) {
  return (
    <ul className="flex flex-col">
      {outcomes.map((outcome, index) => (
        <li
          key={`${outcome.chance ?? index}`}
          className="flex items-start gap-3 border-b border-line/50 px-3 py-2 last:border-b-0"
        >
          <span className="w-9 shrink-0 pt-2 text-right text-xs font-bold tabular-nums text-fog">
            {outcome.chance ?? ''}
          </span>
          <span className="flex flex-1 flex-wrap gap-x-2 gap-y-2">
            {outcome.items.map((item, itemIndex) => (
              <LootItemRow key={`${item.name}-${itemIndex}`} item={item} lang={lang} />
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LootPlainTableView({ table, lang }: { table: LootPlainTable; lang: Lang }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        {table.headers.length ? (
          <thead>
            <tr>
              {table.headers.map((header, index) => (
                <th key={`${header}-${index}`} className="border-b border-line px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-mist">
                  {translateText(lang, 'loot', 'column-header', header)}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index} className="odd:bg-util/40">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="border-b border-line/50 px-3 py-1.5 text-mist">
                  <span className="flex items-center gap-1.5">
                    {cell.icon ? <img src={cell.icon} alt="" loading="lazy" className="h-4 w-4 object-contain" /> : null}
                    {translateText(lang, 'loot', 'cell', cell.value)}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LootCards({ cards, lang }: { cards: LootCard[]; lang: Lang }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card, index) => (
        <div key={`${card.name}-${index}`} className="flex flex-col gap-2 rounded-lg border border-line bg-util/40 p-3">
          <div className="flex items-center gap-2">
            {card.icon ? <img src={card.icon} alt="" loading="lazy" className="h-8 w-8 shrink-0 rounded" /> : null}
            <span className="font-display text-sm font-semibold text-fog">{translateText(lang, 'loot', 'card-name', card.name)}</span>
          </div>
          {card.meta.length ? (
            <div className="flex flex-wrap gap-1.5">
              {card.meta.map((meta, metaIndex) => (
                <Chip key={`${meta}-${metaIndex}`}>{translateText(lang, 'loot', 'owner-stage', meta)}</Chip>
              ))}
            </div>
          ) : null}
          {card.description ? (
            <p className="text-xs leading-relaxed text-mist">{translateText(lang, 'loot', 'card-description', card.description)}</p>
          ) : null}
          {card.items.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {card.items.map((item, itemIndex) => (
                <li key={`${item.name}-${itemIndex}`} className="flex items-center gap-1 rounded bg-panel px-1.5 py-0.5">
                  {item.icon ? <img src={item.icon} alt="" loading="lazy" className="h-4 w-4 object-contain" /> : null}
                  <span className="text-xs text-mist">{translateText(lang, 'loot', 'outcome-item', item.name)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function lootKindLabel(kind: string, lang: Lang) {
  const kinds = messages[lang].tables.loot.kinds;
  return kinds[kind] ?? kind;
}
