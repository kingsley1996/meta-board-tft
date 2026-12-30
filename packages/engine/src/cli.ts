import { readFile, writeFile } from "node:fs/promises";
import { simulateRequest } from "./contracts.ts";
import type { SimulateRequest } from "./contracts.ts";
import type { EngineDataset } from "./types.ts";

const [datasetPath, inputPath, outputPath] = process.argv.slice(2);
if (!datasetPath || !inputPath) {
  console.error("Usage: npm run simulate -- <dataset.json> <simulate-request.json> [simulate-response.json]");
  process.exit(1);
}

try {
  const dataset = JSON.parse(await readFile(datasetPath, "utf8")) as EngineDataset;
  const input = JSON.parse(await readFile(inputPath, "utf8")) as SimulateRequest;
  const response = simulateRequest(dataset, input);
  const json = JSON.stringify(response, null, 2);
  if (outputPath) await writeFile(outputPath, json);
  else console.log(json);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
