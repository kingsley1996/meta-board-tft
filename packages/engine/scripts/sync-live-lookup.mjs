// Downloads the current MetaTFT Set 19 lookup snapshot used to regenerate
// set19.dataset.json. Run `npm run dataset:sync` in packages/engine after a patch;
// put mid-patch/manual corrections in data/patches/set19.json.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const SOURCE = "https://data.metatft.com/lookups/TFTSet19_latest_en_us.json";
const OUTPUT = process.argv[2] ?? path.join(projectRoot, "data/lookup/metatft-set19-latest.json");

const response = await fetch(SOURCE, { signal: AbortSignal.timeout(60_000) });
if (!response.ok) throw new Error(`${response.status} for ${SOURCE}`);
const payload = await response.json();
if (!Array.isArray(payload.units) || !Array.isArray(payload.items) || !Array.isArray(payload.traits)) {
  throw new Error("Unexpected MetaTFT lookup shape");
}
await mkdir(path.dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(payload)}\n`);
console.log(JSON.stringify({
  output: OUTPUT,
  units: payload.units.length,
  items: payload.items.length,
  traits: payload.traits.length,
  metadata: payload._metadata,
}, null, 2));
