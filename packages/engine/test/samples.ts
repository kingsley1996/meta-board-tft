import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

/** Reads a saved sample (gzip-compressed in `samples/`) by file name without `.json.gz`. */
export function readSample<T>(name: string): T {
  const bytes = gunzipSync(readFileSync(new URL(`../samples/${name}.json.gz`, import.meta.url)));
  return JSON.parse(bytes.toString("utf8")) as T;
}
