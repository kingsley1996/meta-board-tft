import { fileURLToPath } from 'node:url';

export type SharedDataFile =
  | 'comp-extras.json'
  | 'economy.json'
  | 'loot-tables.json'
  | 'mechanics-knowledge.json'
  | 'meta.json'
  | 'patch-notes.json'
  | 'set19.dataset.json'
  | 'set19.json'
  | 'tft.json'
  | 'translation-catalog.json';

export function sharedDataPath(file: SharedDataFile): string {
  return fileURLToPath(import.meta.resolve(`@tftiq/shared/data/${file}`));
}
