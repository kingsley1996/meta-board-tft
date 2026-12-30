import type { UnitRuntime } from "../types.ts";

let shieldSequence = 0;

export function addTimedShield(unit: UnitRuntime, sourceId: string, amount: number, expiresAt: number): void {
  if (amount <= 0) return;
  unit.shields.push({
    id: `shield-${++shieldSequence}`,
    sourceId,
    remaining: amount,
    expiresAt,
  });
  syncShield(unit);
}

export function syncShield(unit: UnitRuntime): void {
  unit.shield = unit.shields.reduce((total, shield) => total + Math.max(0, shield.remaining), 0);
}

export function expireShields(unit: UnitRuntime, time: number): void {
  const before = unit.shields.length;
  unit.shields = unit.shields.filter((shield) => shield.remaining > 0 && shield.expiresAt > time + 1e-9);
  if (unit.shields.length !== before) syncShield(unit);
}

export function absorbShieldDamage(unit: UnitRuntime, damage: number): number {
  let remaining = damage;
  const ordered = [...unit.shields].sort((a, b) => a.expiresAt - b.expiresAt || a.id.localeCompare(b.id));
  for (const shield of ordered) {
    if (remaining <= 0) break;
    const absorbed = Math.min(shield.remaining, remaining);
    shield.remaining -= absorbed;
    remaining -= absorbed;
  }
  unit.shields = unit.shields.filter((shield) => shield.remaining > 0);
  syncShield(unit);
  return damage - remaining;
}
