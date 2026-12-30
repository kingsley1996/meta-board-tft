import type { UnitRuntime } from "../types.ts";

export interface EncoreProc {
  count: number;
  fraction: number;
}

export function resolveEncoreProc(source: UnitRuntime, tier: number): EncoreProc | null {
  if (!source.traits.includes("Encore") || tier < 0) return null;
  return { count: tier + 1, fraction: 0.25 };
}