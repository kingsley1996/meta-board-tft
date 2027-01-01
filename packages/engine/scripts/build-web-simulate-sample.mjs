// Static sample used by the public /simulate demo before sign-in. Kept out of
// the API so anonymous visitors never run the engine.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { simulateRequest } from "../src/contracts.ts";

const engineRoot = new URL("../", import.meta.url);
const dataset = JSON.parse(await readFile(new URL("../shared/data/set19.dataset.json", engineRoot), "utf8"));
const request = JSON.parse(await readFile(new URL("data/sample-board-request.json", engineRoot), "utf8"));
const setup = [
  "Xanh: Draven@1 2★ [Adaptive Helm + Guinsoo's Rageblade] | Kai'Sa@2 1★ | Samira@3 1★ | Gnar@7 1★ | Amumu@25 2★ [Warmog's Armor + Gargoyle Stoneplate + Crownguard]",
  "Đỏ: Taliyah@1 1★ | Twisted Fate@2 1★ | Mel@7 2★ [Adaptive Helm + Void Staff + Spear of Shojin] | Shyvana@25 2★",
  "Cài đặt: seed 1 · tộc hệ bật · nhắm path · hype 0 · cấp 8",
].join("\n");
const output = new URL("../../apps/web/public/simulate/sample.json", engineRoot);
const { rec } = simulateRequest(dataset, request);
await mkdir(dirname(fileURLToPath(output)), { recursive: true });
await writeFile(output, JSON.stringify({ setup, rec }));
console.log(`Wrote ${fileURLToPath(output)} (${rec.ev.length} events, ${rec.frames.length} frames)`);
