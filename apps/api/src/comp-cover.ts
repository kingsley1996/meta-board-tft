export type DerivedCover = { kind: 'item' | 'augment'; name: string };

// The badge a comp card shows when no editor mapped one. Falls back in the order
// the board itself does: an emblem anywhere on the board, the hero augment the
// comp's own title names ("Punch Line Sett Reroll" is built around Punch Line),
// then the carry's signature item. Without this a new set ships with no badge at
// all: comp-extras.json only covers boards an editor has visited.
export function deriveCover({
  title,
  boardItems,
  carryItems,
  augmentNames,
}: {
  title: string;
  boardItems: string[];
  /** The carry's items in priority order (comp_items); empty when it has none. */
  carryItems: string[];
  augmentNames: string[];
}): DerivedCover | null {
  const emblem = boardItems.find((name) => name.endsWith(' Emblem'));
  if (emblem) return { kind: 'item', name: emblem };
  const headline = `${title} `.toLowerCase();
  // Longest first, so "Band of Thieves II" wins over a shorter name it starts with.
  const named = [...augmentNames]
    .sort((a, b) => b.length - a.length)
    .find((name) => headline.startsWith(`${name.toLowerCase()} `));
  if (named) return { kind: 'augment', name: named };
  const item = carryItems[0] ?? boardItems[0];
  return item ? { kind: 'item', name: item } : null;
}
