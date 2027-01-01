// Builds the compact homepage replay timeline from the real public sample s.
// Run: node apps/web/scripts/build-sim-preview.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const source = new URL('../public/simulate/samples/s.json', import.meta.url);
const output = new URL('../lib/simulate-sample-preview.json', import.meta.url);
const { rec } = JSON.parse(readFileSync(source, 'utf8'));

const units = Object.values(rec.units)
  .sort((a, b) => a.uid - b.uid)
  .map((unit) => ({ uid: unit.uid, name: unit.name, team: unit.team }));

const sampledFrames = [];
for (let index = 0; index < rec.frames.length; index += 3) sampledFrames.push(rec.frames[index]);
const lastFrame = rec.frames[rec.frames.length - 1];
if (lastFrame && sampledFrames[sampledFrames.length - 1] !== lastFrame) sampledFrames.push(lastFrame);

const times = sampledFrames.map((frame) => Number(frame.t.toFixed(2)));
const hp = sampledFrames.map((frame) => units.map((unit) => {
  const deadAt = rec.units[unit.uid]?.deadAt;
  if (deadAt !== undefined && frame.t >= deadAt) return 0;
  const tuple = frame.u[String(unit.uid)];
  if (!tuple || tuple[3] <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((tuple[2] / tuple[3]) * 100)));
}));

writeFileSync(output, JSON.stringify({
  source: 'samples/s.json',
  duration: Number(rec.end.toFixed(2)),
  winner: rec.winner,
  units,
  times,
  hp,
}) + '\n');
console.log(`wrote ${output.pathname}: ${units.length} units, ${times.length} frames`);
