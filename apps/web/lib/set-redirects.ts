// Set 18 stamped its number into every detail slug (da-18-ahri → da-19-ahri), so a rotation
// breaks every shared link unless the old slug is mapped forward. The map is generated from the
// previous catalog in git and joined by name, not by id: an entity that is gone from the set gets
// no entry, because a 404 is more honest than a redirect to a page about something else.
import redirects from './set-redirects.json';

export type RedirectSection = 'champions' | 'traits' | 'items' | 'augments';

const MAP = redirects as Record<RedirectSection, Record<string, string>>;

export const previousSlug = (section: RedirectSection, slug: string): string | null =>
  MAP[section]?.[slug] ?? null;
