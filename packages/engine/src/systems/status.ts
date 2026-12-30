import { CC_BITS } from "../constants.ts";
import type { ActiveStatus, CcFlag, UnitRuntime } from "../types.ts";

let statusSequence = 0;

export type StatusStackingPolicy = "strongest-or-longest" | "refresh" | "stack" | "independent";

export function applyStatus(
  unit: UnitRuntime,
  status: Omit<ActiveStatus, "id" | "targetId" | "startedAt">,
  policy: StatusStackingPolicy = "strongest-or-longest",
  now: number,
): ActiveStatus {
  const existing = unit.statuses.find((candidate) => candidate.effectType === status.effectType);
  if (!existing || policy === "independent") {
    const applied: ActiveStatus = { ...status, id: `status-${++statusSequence}`, targetId: unit.id, startedAt: now };
    unit.statuses.push(applied);
    if (status.effectType === "burn") {
      unit.burnUntil = applied.expiresAt;
      unit.burnSourceId = applied.sourceId ?? null;
      unit.nextBurnAt = now + 1;
    }
    return applied;
  }
  if (policy === "stack") {
    existing.stacks += status.stacks;
    existing.expiresAt = Math.max(existing.expiresAt, status.expiresAt);
    return existing;
  }
  if (policy === "refresh") {
    existing.expiresAt = Math.max(existing.expiresAt, status.expiresAt);
    existing.sourceId = status.sourceId;
    return existing;
  }
  const oldValue = Number(existing.params.value ?? 0);
  const newValue = Number(status.params.value ?? 0);
  if (newValue > oldValue || (newValue === oldValue && status.expiresAt > existing.expiresAt)) {
    existing.sourceId = status.sourceId;
    existing.expiresAt = status.expiresAt;
    existing.params = { ...status.params };
    existing.stacks = Math.max(existing.stacks, status.stacks);
  } else if (newValue === oldValue) {
    existing.expiresAt = Math.max(existing.expiresAt, status.expiresAt);
  }
  return existing;
}

export function removedStatuses(unit: UnitRuntime, time: number): ActiveStatus[] {
  const expired = unit.statuses.filter((status) => status.expiresAt <= time + 1e-9);
  unit.statuses = unit.statuses.filter((status) => status.expiresAt > time + 1e-9);
  return expired;
}

export function hasStatus(unit: UnitRuntime, effectType: string): boolean {
  return unit.statuses.some((status) => status.effectType === effectType);
}

export function isActionLocked(unit: UnitRuntime, time: number): boolean {
  return unit.statuses.some((status) => {
    const duration = status.params.actionLockDuration;
    return typeof duration === "number" && duration > 0 && status.startedAt + duration > time + 1e-9;
  });
}

export function statusValue(unit: UnitRuntime, effectType: string): number {
  return Number(unit.statuses.find((status) => status.effectType === effectType)?.params.value ?? 0);
}

export function syncCcFromStatuses(unit: UnitRuntime, time: number): void {
  for (const flag of Object.keys(unit.cc) as CcFlag[]) unit.cc[flag] = 0;
  for (const status of unit.statuses) {
    if (status.effectType in CC_BITS) unit.cc[status.effectType as CcFlag] = Math.max(0, status.expiresAt - time);
  }
}

export function syncStatusFields(unit: UnitRuntime, _time: number): void {
  const burn = unit.statuses.find((status) => status.effectType === "burn");
  const wound = unit.statuses.find((status) => status.effectType === "wound");
  const shred = unit.statuses.find((status) => status.effectType === "shred");
  unit.burnUntil = burn?.expiresAt ?? 0;
  unit.burnSourceId = burn?.sourceId ?? null;
  // nextBurnAt is initialized in applyStatus, only sync expiresAt
  unit.woundUntil = wound?.expiresAt ?? 0;
  unit.mrdShredUntil = shred?.expiresAt ?? 0;
  unit.mrdShredAmount = Number(shred?.params.amount ?? 0);
}
