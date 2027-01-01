// Static sample matchups used by the public /simulate demo before sign-in.
// Kept out of the API so anonymous visitors never run the engine. The pairs
// come from the live meta comp list (one pair each for tiers S, A and B).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { simulateRequest } from "../src/contracts.ts";

const engineRoot = new URL("../", import.meta.url);
const dataset = JSON.parse(await readFile(new URL("../shared/data/set19.dataset.json", engineRoot), "utf8"));
const meta = JSON.parse(await readFile(new URL("../shared/data/meta.json", engineRoot), "utf8"));

const PAIRS = [
  { tier: "S", left: "renegade-qiyana-reroll", right: "trickshot-k-da-draven-kai-sa-reroll", seed: 1 },
  { tier: "A", left: "k-da-ahri-yuumi", right: "bodyguard-jax-edm-reroll", seed: 2 },
  { tier: "B", left: "sett", right: "jazz-jinx-yuumi-mel", seed: 3 },
];
const BOARD_SUMMONS = new Set(["Infernal Idol", "Maracas", "Ukelele"]);
const unitName = (name) => (name === "Akali (True Damage)" ? "Akali" : name);
const compStar = (stars) => (stars && stars >= 3 ? 3 : 2);
const compTile = (team, unit) => team === 0
  ? { col: unit.col, row: 4 + unit.row }
  : { col: 6 - unit.col, row: 3 - unit.row };
const tileNumber = (col, row) => row >= 4 ? (7 - row) * 7 + col + 1 : row * 7 + (6 - col) + 1;

function compSetup(comp, team) {
  return comp.units.map((unit) => {
    const { col, row } = compTile(team, unit);
    const plant = BOARD_SUMMONS.has(unit.name);
    return {
      name: unitName(unit.name),
      team,
      ...{ col, row },
      star: plant ? 1 : compStar(unit.stars),
      items: plant ? [] : (unit.items || []).slice(),
      ...(plant ? { plant: unit.name } : {}),
    };
  });
}

function setupText(units, seed) {
  const lines = [0, 1].map((team) => "Xanh Đỏ".split(" ")[team] + ": " + units
    .filter((unit) => unit.team === team)
    .sort((a, b) => tileNumber(a.col, a.row) - tileNumber(b.col, b.row))
    .map((unit) => {
      const tile = `@${tileNumber(unit.col, unit.row)}`;
      if (unit.plant) return `${unit.plant}${tile} (cây)`;
      const items = unit.items.length ? ` [${unit.items.join(" + ")}]` : "";
      return `${unit.name}${tile} ${unit.star}★${items}`;
    }).join(" | "));
  lines.push(`Cài đặt: seed ${seed} · tộc hệ bật · nhắm path · hype 0 · cấp 8`);
  return lines.join("\n");
}

const outputDir = new URL("../../apps/web/public/simulate/", engineRoot);
const sampleDir = new URL("samples/", outputDir);
await mkdir(sampleDir, { recursive: true });
await rm(new URL("sample.json", outputDir), { force: true });

const manifest = [];
for (const pair of PAIRS) {
  const left = meta.comps.find((comp) => comp.slug === pair.left);
  const right = meta.comps.find((comp) => comp.slug === pair.right);
  if (!left || !right) throw new Error(`Unknown comp in sample pair ${pair.tier}`);
  if (left.tier !== pair.tier || right.tier !== pair.tier) throw new Error(`Tier mismatch for sample pair ${pair.tier}`);
  const setup = [...compSetup(left, 0), ...compSetup(right, 1)];
  const request = {
    setup,
    seed: pair.seed,
    opts: { traits: true, critAvg: false, targeting: "path", hype: 0, level: 8, collab: [], augments: [[], []] },
  };
  const { rec } = simulateRequest(dataset, request);
  const text = setupText(request.setup, pair.seed);
  const id = pair.tier.toLowerCase();
  const url = `/simulate/samples/${id}.json`;
  await writeFile(new URL(`${id}.json`, sampleDir), JSON.stringify({ setup: text, rec }));
  manifest.push({
    id,
    tier: pair.tier,
    label: `${pair.tier} · ${left.carry} vs ${right.carry}`,
    title: `${left.title} vs ${right.title}`,
    url,
  });
  console.log(`Wrote ${fileURLToPath(new URL(id + ".json", sampleDir))} (${left.title} vs ${right.title}: ${rec.ev.length} events, ${rec.frames.length} frames)`);
}
await writeFile(new URL("samples.json", outputDir), JSON.stringify({ samples: manifest }, null, 2) + "\n");
