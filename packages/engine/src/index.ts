export { CombatEngine, simulateBattle } from "./engine.ts";
export { normalizeSimulateRequest, serializeBattleRecord, simulateRequest, validateSimulateRequest } from "./contracts.ts";
export type {
  CombatRecord,
  OriginalSimulationOptions,
  OriginalUnitSetup,
  Quota,
  ReferenceEvent,
  ReferenceFx,
  ReferenceFrame,
  ReferenceProjectile,
  ReferenceTrait,
  ReferenceUnit,
  ReferenceUnitFrameTuple,
  SimulateRequest,
  SimulateResponse,
} from "./contracts.ts";
export { sampleReplay, stateLabel, eventsAt, validateBattleRecord } from "./replay.ts";
export { compareBattleRecords } from "./metrics.ts";
export type { AccuracyMetrics } from "./metrics.ts";
export { SET19_RULES, getOvertimeState, resolveRules } from "./rules.ts";
export type { GameRules, OvertimeState } from "./rules.ts";
export { DeterministicRng } from "./rng.ts";
export * from "./types.ts";
