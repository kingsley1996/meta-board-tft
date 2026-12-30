import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const sig = JSON.parse(await readFile(new URL("../../shared/data/champion-fx.json", import.meta.url), "utf8"));
const multi = sig.multiTargetFx ?? {};
const perHitTag = sig.perHitTag ?? {};
const dataPath = new URL("../shared/data/set19.dataset.json", root);
const d = JSON.parse(await readFile(dataPath, "utf8"));

const KINDS = new Set(["slash", "burst", "circle", "spin", "line", "beam", "tether", "aura", "transform", "text", "cone", "hexes", "rain"]);
const PER_HIT_KINDS = new Set(["damage", "missiles", "damageOverTime", "zone"]);
let patched = 0, totalVisuals = 0, perHitVisuals = 0;

for (const c of Object.values(d.champions)) {
  const list = sig[c.name];
  if (!list || !list.length) continue;
  if (c.ability.canCast === false) continue; // passive-only: handled by onPassiveFx behavior
  // idempotent: drop previously-injected visual-only cast effect + strip prior per-hit visuals
  c.ability.castStartEffects = (c.ability.castStartEffects ?? []).filter((e) => e.kind !== "visual");
  for (const e of c.ability.effects ?? []) {
    if (Array.isArray(e.visuals)) e.visuals = e.visuals.filter((v) => !v._perHit);
  }
  const allEffects = [...(c.ability.castStartEffects ?? []), ...(c.ability.effects ?? [])];
  if (allEffects.some((e) => (e.visuals?.length ?? 0) > 0)) continue; // explicit visuals (e.g. Yone)

  const mt = multi[c.name];
  if (mt) {
    c.ability.castStartEffects ??= [];
    c.ability.castStartEffects = c.ability.castStartEffects.filter(
      (e) => !(e.kind === "visual" && e.targets === "adjacentEnemies"),
    );
    c.ability.castStartEffects.push({
      kind: "visual",
      targets: mt.targets ?? "adjacentEnemies",
      center: mt.center,
      radius: mt.radius,
      includeCenter: mt.includeCenter,
      visuals: mt.visuals,
    });
    patched++;
    totalVisuals += mt.visuals.length;
  }

  const map = (v) => {
    const out = { kind: v.kind, color: v.color ?? undefined, anchor: v.anchor, duration: v.duration };
    if (v.radius !== undefined) out.radius = v.radius;
    if (v.size !== undefined) out.size = v.size;
    if (v.width !== undefined) out.width = v.width;
    return out;
  };
  const perHit = list.filter((v) => v.perHit && KINDS.has(v.kind)).map(map);
  const once = list.filter((v) => !v.perHit && KINDS.has(v.kind)).map(map);

  const tag = perHitTag[c.name];
  const perHitTarget = tag
    ? (c.ability.effects ?? []).find((e) => e.effectTag === tag)
    : (c.ability.effects ?? []).find((e) => PER_HIT_KINDS.has(e.kind));
  if (perHit.length && perHitTarget) {
    perHitTarget.visuals = [...(perHitTarget.visuals ?? []), ...perHit.map((v) => ({ ...v, _perHit: true }))];
    perHitVisuals += perHit.length;
    patched++;
  } else if (perHit.length) {
    once.push(...perHit); // no damage effect to carry per-hit fx → emit once on cast (no regression)
  }
  if (once.length) {
    c.ability.castStartEffects ??= [];
    c.ability.castStartEffects = c.ability.castStartEffects.filter(
      (e) => e.kind !== "visual" || e.targets === "adjacentEnemies",
    );
    c.ability.castStartEffects.push({ kind: "visual", targets: "current", visuals: once });
    patched++;
    totalVisuals += once.length;
  }
}
await writeFile(dataPath, `${JSON.stringify(d, null, 2)}\n`);
console.log(JSON.stringify({ patched, totalVisuals, perHitVisuals }));