import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { simulateRequest } from "../src/contracts.ts";

const root = new URL("../", import.meta.url);
const dataset = JSON.parse(await readFile(new URL("../shared/data/set19.dataset.json", root), "utf8"));
const championByName = new Map(Object.values(dataset.champions).map((champion) => [champion.name, champion]));
const sampleIds = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];

function pairEvents(expected, actual, compatible) {
  const unused = new Set(actual);
  const pairs = [];
  for (const referenceEvent of expected) {
    let best;
    let bestDelta = Number.POSITIVE_INFINITY;
    for (const localEvent of unused) {
      if (!compatible(referenceEvent, localEvent)) continue;
      const delta = Math.abs(referenceEvent.t - localEvent.t);
      if (delta < bestDelta) {
        best = localEvent;
        bestDelta = delta;
      }
    }
    if (best) {
      unused.delete(best);
      pairs.push([referenceEvent, best]);
    }
  }
  return pairs;
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function compareEvents(referenceEvents, localEvents, compatible) {
  const pairs = pairEvents(referenceEvents, localEvents, compatible);
  return {
    reference: referenceEvents.length,
    local: localEvents.length,
    matched: pairs.length,
    targetMatches: pairs.filter(([referenceEvent, localEvent]) => referenceEvent.tgt === localEvent.tgt).length,
    meanTimeError: mean(pairs.map(([referenceEvent, localEvent]) => Math.abs(referenceEvent.t - localEvent.t))),
    meanAmountError: mean(pairs.map(([referenceEvent, localEvent]) =>
      Math.abs((referenceEvent.v ?? 0) - (localEvent.v ?? 0)),
    )),
  };
}

function visualTarget(effect) {
  return effect.tgt ?? effect.unit ?? effect.b ?? null;
}

function normalizeVisualEffects(effects) {
  return effects.map((effect) => ({
    ...effect,
    t: effect.t0,
    v: effect.t1 - effect.t0,
    tgt: visualTarget(effect),
  }));
}

function compareVisualEffects(referenceEffects, localEffects) {
  const pairs = pairEvents(
    referenceEffects,
    localEffects,
    (expected, actual) => expected.src === actual.src && expected.kind === actual.kind,
  );
  return {
    reference: referenceEffects.length,
    local: localEffects.length,
    matched: pairs.length,
    targetMatches: pairs.filter(([expected, actual]) =>
      visualTarget(expected) !== null && visualTarget(expected) === visualTarget(actual),
    ).length,
    meanTimeError: mean(pairs.map(([expected, actual]) => Math.abs(expected.t - actual.t))),
    meanDurationError: mean(pairs.map(([expected, actual]) => Math.abs(expected.v - actual.v))),
  };
}

function compareFrames(reference, local, endTime) {
  const healthErrors = [];
  const positionErrors = [];
  const frameCount = Math.min(reference.frames.length, local.frames.length);
  for (let index = 0; index < frameCount; index += 1) {
    const referenceFrame = reference.frames[index];
    const localFrame = local.frames[index];
    if (!referenceFrame || !localFrame || referenceFrame.t > endTime || localFrame.t > endTime) continue;
    for (const unitId of Object.keys(referenceFrame.u)) {
      const referenceUnit = referenceFrame.u[unitId];
      const localUnit = localFrame.u[unitId];
      if (!referenceUnit || !localUnit) continue;
      healthErrors.push(Math.abs(referenceUnit[2] - localUnit[2]));
      positionErrors.push(Math.hypot(referenceUnit[0] - localUnit[0], referenceUnit[1] - localUnit[1]));
    }
  }
  return {
    healthMaeFirst10s: mean(healthErrors),
    positionMaeFirst10s: mean(positionErrors),
  };
}

function firstCastEvents(record, unitId) {
  return record.ev
    .filter((event) => event.k === "castStart" && event.u === Number(unitId))
    .sort((a, b) => a.t - b.t);
}

function eventsInCastWindow(record, sourceId, start, nextStart, predicate) {
  const duration = Math.min(15, nextStart === undefined ? 15 : nextStart - start);
  return record.ev
    .filter((event) => event.src === Number(sourceId) && event.t >= start && event.t < start + duration && predicate(event))
    .map((event) => ({ ...event, t: event.t - start }));
}

function visualEffectsInCastWindow(record, sourceId, start, nextStart) {
  const duration = Math.min(15, nextStart === undefined ? 15 : nextStart - start);
  return normalizeVisualEffects(record.fx.filter((effect) =>
    effect.src === Number(sourceId) && effect.t0 >= start && effect.t0 < start + duration,
  )).map((effect) => ({ ...effect, t: effect.t - start }));
}

function compareFirstCasts(reference, local, sampleId, setupUnits) {
  const rows = [];
  for (const [unitId, unit] of Object.entries(reference.units)) {
    if (unit.summon || !setupUnits.has(`${unit.name}:${unit.team}`)) continue;
    if (championByName.get(unit.name)?.ability.sampleCoverage !== "first-cast-observed") continue;
    const refCasts = firstCastEvents(reference, unitId);
    if (!refCasts.length) continue;
    const localCasts = firstCastEvents(local, unitId);
    const refStart = refCasts[0].t;
    const localStart = localCasts[0]?.t;
    const refDamage = eventsInCastWindow(
      reference,
      unitId,
      refStart,
      refCasts[1]?.t,
      (event) => event.k === "dmg" && (event.ab || event.tag !== null && event.tag !== undefined),
    );
    const localDamage = localStart === undefined
      ? []
      : eventsInCastWindow(
        local,
        unitId,
        localStart,
        localCasts[1]?.t,
        (event) => event.k === "dmg" && (event.ab || event.tag !== null && event.tag !== undefined),
      );
    const damage = compareEvents(
      refDamage,
      localDamage,
      (expected, actual) => expected.type === actual.type,
    );
    const refAux = (kind) => eventsInCastWindow(reference, unitId, refStart, refCasts[1]?.t, (event) => event.k === kind);
    const localAux = (kind) => localStart === undefined
      ? []
      : eventsInCastWindow(local, unitId, localStart, localCasts[1]?.t, (event) => event.k === kind);
    const heals = compareEvents(refAux("heal"), localAux("heal"), (expected, actual) => expected.tgt === actual.tgt);
    const shields = compareEvents(refAux("shield"), localAux("shield"), (expected, actual) => expected.tgt === actual.tgt);
    const statuses = compareEvents(refAux("st"), localAux("st"), (expected, actual) =>
      expected.tgt === actual.tgt && expected.name === actual.name,
    );
    const fx = compareVisualEffects(
      visualEffectsInCastWindow(reference, unitId, refStart, refCasts[1]?.t),
      localStart === undefined ? [] : visualEffectsInCastWindow(local, unitId, localStart, localCasts[1]?.t),
    );
    rows.push([
      sampleId,
      unit.name,
      refStart.toFixed(3),
      localStart === undefined ? "" : localStart.toFixed(3),
      localStart === undefined ? "" : (localStart - refStart).toFixed(3),
      damage.reference,
      damage.local,
      damage.matched,
      damage.targetMatches,
      damage.meanTimeError.toFixed(3),
      damage.meanAmountError.toFixed(2),
      heals.reference,
      heals.local,
      shields.reference,
      shields.local,
      statuses.reference,
      statuses.local,
      fx.reference,
      fx.local,
      fx.matched,
      fx.targetMatches,
      fx.meanTimeError.toFixed(3),
      fx.meanDurationError.toFixed(3),
    ].join(","));
  }
  return rows;
}

const reports = [];
const abilityFirstCastRows = [];
for (const sampleId of sampleIds) {
  const readSample = async (name) => JSON.parse(gunzipSync(await readFile(new URL(`samples/${name}.json.gz`, root))).toString("utf8"));
  const request = await readSample(`request-sample${sampleId}`);
  const reference = (await readSample(`response-sample${sampleId}`)).rec;
  const local = simulateRequest(dataset, request).rec;
  const setupUnits = new Set(request.setup.map((unit) => `${unit.name}:${unit.team}`));
  const castStarts = compareEvents(
    reference.ev.filter((event) => event.k === "castStart"),
    local.ev.filter((event) => event.k === "castStart"),
    (expected, actual) => expected.u === actual.u,
  );
  const spellDamage = compareEvents(
    reference.ev.filter((event) => event.k === "dmg" && event.ab),
    local.ev.filter((event) => event.k === "dmg" && event.ab),
    (expected, actual) => expected.src === actual.src && expected.type === actual.type,
  );
  const heals = compareEvents(
    reference.ev.filter((event) => event.k === "heal"),
    local.ev.filter((event) => event.k === "heal"),
    (expected, actual) => expected.src === actual.src && expected.tgt === actual.tgt,
  );
  const shields = compareEvents(
    reference.ev.filter((event) => event.k === "shield"),
    local.ev.filter((event) => event.k === "shield"),
    (expected, actual) => expected.src === actual.src && expected.tgt === actual.tgt,
  );
  const statuses = compareEvents(
    reference.ev.filter((event) => event.k === "st"),
    local.ev.filter((event) => event.k === "st"),
    (expected, actual) => expected.src === actual.src && expected.tgt === actual.tgt && expected.name === actual.name,
  );
  const fx = compareVisualEffects(normalizeVisualEffects(reference.fx), normalizeVisualEffects(local.fx));
  abilityFirstCastRows.push(...compareFirstCasts(reference, local, sampleId, setupUnits));
  reports.push({
    sample: sampleId,
    winnerMatch: reference.winner === local.winner,
    durationDeltaSeconds: local.end - reference.end,
    castStarts,
    spellDamage,
    heals,
    shields,
    statuses,
    fx,
    ...compareFrames(reference, local, 10),
  });
}

const aggregate = (key) => ({
  reference: reports.reduce((sum, row) => sum + row[key].reference, 0),
  local: reports.reduce((sum, row) => sum + row[key].local, 0),
  matched: reports.reduce((sum, row) => sum + row[key].matched, 0),
  targetMatches: reports.reduce((sum, row) => sum + row[key].targetMatches, 0),
  meanTimeError: reports.reduce((sum, row) => sum + row[key].meanTimeError * row[key].matched, 0) /
    Math.max(1, reports.reduce((sum, row) => sum + row[key].matched, 0)),
  meanAmountError: reports.reduce((sum, row) => sum + row[key].meanAmountError * row[key].matched, 0) /
    Math.max(1, reports.reduce((sum, row) => sum + row[key].matched, 0)),
});
const aggregateFx = () => {
  const matched = reports.reduce((sum, row) => sum + row.fx.matched, 0);
  return {
    reference: reports.reduce((sum, row) => sum + row.fx.reference, 0),
    local: reports.reduce((sum, row) => sum + row.fx.local, 0),
    matched,
    targetMatches: reports.reduce((sum, row) => sum + row.fx.targetMatches, 0),
    meanStartTimeError: reports.reduce((sum, row) => sum + row.fx.meanTimeError * row.fx.matched, 0) /
      Math.max(1, matched),
    meanDurationError: reports.reduce((sum, row) => sum + row.fx.meanDurationError * row.fx.matched, 0) /
      Math.max(1, matched),
  };
};

console.log(JSON.stringify({
  method: "Events are greedily paired to nearest unused compatible events. FX pairs use source and kind; cast-window times are relative to each record's own first cast.",
  samples: reports.map((row) => ({
    sample: row.sample,
    winnerMatch: row.winnerMatch,
    durationDeltaSeconds: row.durationDeltaSeconds,
    castStarts: [row.castStarts.reference, row.castStarts.local, row.castStarts.matched, row.castStarts.meanTimeError],
    spellDamage: [
      row.spellDamage.reference,
      row.spellDamage.local,
      row.spellDamage.matched,
      row.spellDamage.targetMatches,
      row.spellDamage.meanTimeError,
      row.spellDamage.meanAmountError,
    ],
    heals: [row.heals.reference, row.heals.local, row.heals.matched, row.heals.meanAmountError],
    shields: [row.shields.reference, row.shields.local, row.shields.matched, row.shields.meanAmountError],
    statuses: [row.statuses.reference, row.statuses.local, row.statuses.matched],
    fx: [
      row.fx.reference,
      row.fx.local,
      row.fx.matched,
      row.fx.targetMatches,
      row.fx.meanTimeError,
      row.fx.meanDurationError,
    ],
    healthMaeFirst10s: row.healthMaeFirst10s,
    positionMaeFirst10s: row.positionMaeFirst10s,
  })),
  summary: {
    winnerMatches: reports.filter((row) => row.winnerMatch).length,
    meanDurationDeltaSeconds: mean(reports.map((row) => row.durationDeltaSeconds)),
    meanAbsDurationDeltaSeconds: mean(reports.map((row) => Math.abs(row.durationDeltaSeconds))),
    castStarts: aggregate("castStarts"),
    spellDamage: aggregate("spellDamage"),
    heals: aggregate("heals"),
    shields: aggregate("shields"),
    statuses: aggregate("statuses"),
    fx: aggregateFx(),
    healthMaeFirst10s: mean(reports.map((row) => row.healthMaeFirst10s)),
    positionMaeFirst10s: mean(reports.map((row) => row.positionMaeFirst10s)),
  },
  abilityFirstCastsCsv: [
    "sample,champion,ref_cast_start_s,local_cast_start_s,cast_start_delta_s,ref_damage,local_damage,matched_damage,target_matches,relative_hit_time_error_s,mean_mitigated_damage_error,ref_heals,local_heals,ref_shields,local_shields,ref_statuses,local_statuses,ref_fx,local_fx,matched_fx,fx_target_matches,relative_fx_start_error_s,mean_fx_duration_error_s",
    ...abilityFirstCastRows,
  ].join("\n"),
}, null, 2));
