// The tool pages in the nav, in one list: the header menu and the global search
// both read it, so a tool added here is searchable without a second edit.
// `label` is the key into messages[lang].nav; `href` is the path under /[lang].
export const tools = [
  { id: 'builder', label: 'builder', href: '/builder' },
  { id: 'smeech-unlock', label: 'smeechUnlock', href: '/smeech-unlock' },
  { id: 'simulate', label: 'simulate', href: '/simulate' },
  { id: 'assistant', label: 'assistant', href: '/assistant' },
  { id: 'tier-maker', label: 'tierMaker', href: '/tier-maker' },
  { id: 'quiz', label: 'quiz', href: '/quiz' },
  { id: 'item-priority', label: 'itemPriority', href: '/item-priority' },
  { id: 'best-in-slot', label: 'bestInSlot', href: '/best-in-slot' },
  { id: 'temple', label: 'temple', href: '/temple' },
] as const;

export type Tool = (typeof tools)[number];
