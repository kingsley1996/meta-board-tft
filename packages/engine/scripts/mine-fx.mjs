import { readFile, readdir, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
const root = new URL("../samples/", import.meta.url);
const files = (await readdir(root)).filter((f) => /^response-.*\.json\.gz$/.test(f));
const byChamp = new Map(); // name -> Map(key -> {kind,color,count,durs,unitsrc,unitOther,radius,size})

function med(v) { if (!v.length) return 0; const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; }

for (const file of files) {
  let rec;
  try { rec = JSON.parse(gunzipSync(await readFile(new URL(file, root))).toString("utf8")).rec; } catch { continue; }
  if (!rec?.fx || !rec.units) continue;
  const nameOf = new Map(Object.values(rec.units).map((u) => [u.uid, u.name]));
  for (const fx of rec.fx) {
    const srcName = nameOf.get(fx.src);
    if (!srcName) continue;
    if (!byChamp.has(srcName)) byChamp.set(srcName, new Map());
    const map = byChamp.get(srcName);
    const key = `${fx.kind}|${fx.color ?? ""}`;
    if (!map.has(key)) map.set(key, { kind: fx.kind, color: fx.color ?? null, count: 0, durs: [], selfAnchor: 0, tgtAnchor: 0, radius: [], size: [], width: [] });
    const e = map.get(key);
    e.count++;
    e.durs.push((fx.t1 ?? fx.t0) - fx.t0);
    if (fx.unit != null && fx.unit === fx.src) e.selfAnchor++;
    else if (fx.unit != null) e.tgtAnchor++;
    if (typeof fx.radius === "number") e.radius.push(fx.radius);
    if (typeof fx.size === "number") e.size.push(fx.size);
    if (typeof fx.width === "number") e.width.push(fx.width);
  }
}

const out = {};
for (const [name, map] of byChamp) {
  const list = [];
  for (const e of map.values()) {
    const anchor = e.selfAnchor > e.tgtAnchor ? "source" : "target";
    const entry = { kind: e.kind, color: e.color, anchor, duration: Math.round(med(e.durs) * 100) / 100 };
    if (e.radius.length) entry.radius = Math.round(med(e.radius) * 100) / 100;
    if (e.size.length) entry.size = Math.round(med(e.size) * 100) / 100;
    if (e.width.length) entry.width = Math.round(med(e.width) * 100) / 100;
    list.push(entry);
  }
  list.sort((a, b) => (b.duration - a.duration));
  out[name] = list;
}
await writeFile(new URL("../../shared/data/champion-fx.json", import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
console.log(`Wrote ${Object.keys(out).length} champion FX signatures to packages/shared/data/champion-fx.json`);