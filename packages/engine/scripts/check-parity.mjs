import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { evaluateParity, PARITY_THRESHOLDS } from "../src/parity.ts";

const args = process.argv.slice(2);
const dirArg = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : "samples/current-19.2b";
const dir = new URL(`${dirArg.replace(/\/$/, "")}/`, new URL("../", import.meta.url));
const dataset = JSON.parse(await readFile(new URL("../../shared/data/set19.dataset.json", new URL("../", import.meta.url)), "utf8"));

async function readJson(fileUrl) {
  const bytes = await readFile(fileUrl);
  const text = fileUrl.pathname.endsWith(".gz") ? gunzipSync(bytes).toString("utf8") : bytes.toString("utf8");
  return JSON.parse(text);
}

const manifest = await readJson(new URL("manifest.json", dir));
if (manifest.patch !== "19.2b" || dataset.version !== "19.2b") {
  console.error(JSON.stringify({ error: `Patch mismatch: manifest ${manifest.patch}, dataset ${dataset.version}, expected 19.2b` }, null, 2));
  process.exit(1);
}
if (!Array.isArray(manifest.samples) || manifest.samples.length === 0) {
  console.error(JSON.stringify({ error: `No samples listed in ${new URL("manifest.json", dir).pathname}` }, null, 2));
  process.exit(1);
}
const samples = [];
for (const entry of manifest.samples) {
  const request = await readJson(new URL(entry.request, dir));
  const response = await readJson(new URL(entry.response, dir));
  samples.push({ id: entry.id, request, reference: response.rec ?? response });
}
const report = evaluateParity(dataset, samples, PARITY_THRESHOLDS);
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
