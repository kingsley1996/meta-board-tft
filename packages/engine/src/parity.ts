import { simulateRequest, type CombatRecord, type SimulateRequest } from "./contracts.ts";
import type { EngineDataset } from "./types.ts";

export interface ParityThresholds {
  minimumWinnerAccuracy: number;
  maximumDurationMaeSeconds: number;
  maximumCastCountRelativeError: number;
  maximumHealthMaeFirst10s: number;
}

export const PARITY_THRESHOLDS: ParityThresholds = {
  minimumWinnerAccuracy: 0.9,
  maximumDurationMaeSeconds: 2,
  maximumCastCountRelativeError: 0.1,
  maximumHealthMaeFirst10s: 100,
};

export interface ParitySample {
  id: string;
  request: SimulateRequest;
  reference: CombatRecord;
}

export interface ParitySampleResult {
  id: string;
  winnerMatch: boolean;
  referenceWinner: number;
  localWinner: number;
  referenceDuration: number;
  localDuration: number;
  durationErrorSeconds: number;
  referenceCasts: number;
  localCasts: number;
  castErrorCount: number;
  healthMaeFirst10s: number;
}

export interface ParityMetrics {
  sampleCount: number;
  winnerAccuracy: number;
  durationMaeSeconds: number;
  castCountRelativeError: number;
  healthMaeFirst10s: number;
}

export interface ParityReport {
  passed: boolean;
  metrics: ParityMetrics;
  failures: string[];
  samples: ParitySampleResult[];
}

function castCount(record: CombatRecord): number {
  return record.ev.filter((event) => event.k === "cast").length;
}

function frameHealthMae(reference: CombatRecord, local: CombatRecord, horizon: number): number {
  const localFrames = local.frames;
  let localIndex = 0;
  let total = 0;
  let pairs = 0;
  for (const referenceFrame of reference.frames) {
    if (referenceFrame.t > horizon + 1e-9) break;
    while (
      localIndex + 1 < localFrames.length
      && Math.abs(localFrames[localIndex + 1]!.t - referenceFrame.t) <= Math.abs(localFrames[localIndex]!.t - referenceFrame.t)
    ) {
      localIndex += 1;
    }
    const localFrame = localFrames[localIndex];
    if (!localFrame || Math.abs(localFrame.t - referenceFrame.t) > 0.05) continue;
    for (const [unitId, referenceTuple] of Object.entries(referenceFrame.u)) {
      const localTuple = localFrame.u[unitId];
      if (!referenceTuple || !localTuple) continue;
      total += Math.abs(referenceTuple[2] - localTuple[2]);
      pairs += 1;
    }
  }
  return pairs > 0 ? total / pairs : 0;
}

export function evaluateParity(
  dataset: EngineDataset,
  samples: readonly ParitySample[],
  thresholds: ParityThresholds = PARITY_THRESHOLDS,
): ParityReport {
  const results: ParitySampleResult[] = [];
  let referenceCastsTotal = 0;
  let castErrorTotal = 0;
  for (const sample of samples) {
    const local = simulateRequest(dataset, sample.request).rec;
    const referenceCasts = castCount(sample.reference);
    const localCasts = castCount(local);
    const castError = Math.abs(localCasts - referenceCasts);
    referenceCastsTotal += referenceCasts;
    castErrorTotal += castError;
    results.push({
      id: sample.id,
      winnerMatch: local.winner === sample.reference.winner,
      referenceWinner: sample.reference.winner,
      localWinner: local.winner,
      referenceDuration: sample.reference.end,
      localDuration: local.end,
      durationErrorSeconds: Math.abs(local.end - sample.reference.end),
      referenceCasts,
      localCasts,
      castErrorCount: castError,
      healthMaeFirst10s: frameHealthMae(sample.reference, local, 10),
    });
  }

  const sampleCount = results.length;
  const metrics: ParityMetrics = {
    sampleCount,
    winnerAccuracy: sampleCount > 0 ? results.filter((result) => result.winnerMatch).length / sampleCount : 0,
    durationMaeSeconds: sampleCount > 0
      ? results.reduce((total, result) => total + result.durationErrorSeconds, 0) / sampleCount
      : Number.POSITIVE_INFINITY,
    castCountRelativeError: referenceCastsTotal > 0
      ? castErrorTotal / referenceCastsTotal
      : castErrorTotal > 0 ? Number.POSITIVE_INFINITY : 0,
    healthMaeFirst10s: sampleCount > 0
      ? results.reduce((total, result) => total + result.healthMaeFirst10s, 0) / sampleCount
      : Number.POSITIVE_INFINITY,
  };

  const failures: string[] = [];
  if (sampleCount === 0) {
    failures.push("No parity samples loaded");
  } else {
    if (metrics.winnerAccuracy < thresholds.minimumWinnerAccuracy) {
      failures.push(`winner accuracy ${metrics.winnerAccuracy.toFixed(3)} < ${thresholds.minimumWinnerAccuracy}`);
    }
    if (metrics.durationMaeSeconds > thresholds.maximumDurationMaeSeconds) {
      failures.push(`duration MAE ${metrics.durationMaeSeconds.toFixed(3)}s > ${thresholds.maximumDurationMaeSeconds}s`);
    }
    if (metrics.castCountRelativeError > thresholds.maximumCastCountRelativeError) {
      failures.push(`cast count error ${(metrics.castCountRelativeError * 100).toFixed(1)}% > ${(thresholds.maximumCastCountRelativeError * 100).toFixed(0)}%`);
    }
    if (metrics.healthMaeFirst10s > thresholds.maximumHealthMaeFirst10s) {
      failures.push(`health MAE first 10s ${metrics.healthMaeFirst10s.toFixed(2)} > ${thresholds.maximumHealthMaeFirst10s}`);
    }
  }
  return { passed: failures.length === 0, metrics, failures, samples: results };
}
