import type { HexPosition } from "./types.ts";

export const COLS = 7;
export const ROWS = 8;
export const HEX_ROW_H = Math.sqrt(3) / 2;

export interface Cube {
  x: number;
  y: number;
  z: number;
}

export function inBounds(col: number, row: number): boolean {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS;
}

export function sameHex(a: HexPosition, b: HexPosition): boolean {
  return a.col === b.col && a.row === b.row;
}

export function key(position: HexPosition): string {
  return `${position.col},${position.row}`;
}

export function fromKey(value: string): HexPosition {
  const [col, row] = value.split(",").map(Number);
  if (col === undefined || row === undefined || !inBounds(col, row)) {
    throw new Error(`Invalid hex key: ${value}`);
  }
  return { col, row };
}

export function cube(position: HexPosition): Cube {
  const x = position.col - (position.row - (position.row & 1)) / 2;
  return { x, y: -x - position.row, z: position.row };
}

export function distance(a: HexPosition, b: HexPosition): number {
  const ac = cube(a);
  const bc = cube(b);
  return Math.max(Math.abs(ac.x - bc.x), Math.abs(ac.y - bc.y), Math.abs(ac.z - bc.z));
}

export function neighbors(position: HexPosition): HexPosition[] {
  const odd = position.row & 1;
  const directions = odd
    ? ([[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] as const)
    : ([[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]] as const);
  return directions
    .map(([dc, dr]) => ({ col: position.col + dc, row: position.row + dr }))
    .filter((p) => inBounds(p.col, p.row));
}

export const HEX_DIRECTIONS = [
  [1, -1, 0], [-1, 1, 0], [1, 0, -1],
  [-1, 0, 1], [0, 1, -1], [0, -1, 1],
] as const;

export function rayPositions(start: HexPosition, directionIndex: number): HexPosition[] {
  const ac = cube(start);
  const direction = HEX_DIRECTIONS[directionIndex] ?? HEX_DIRECTIONS[0]!;
  const tiles: HexPosition[] = [];
  for (let step = 1; step <= 32; step += 1) {
    const x = ac.x + direction[0] * step;
    const z = ac.z + direction[2] * step;
    const position = { col: x + (z - (z & 1)) / 2, row: z };
    if (!inBounds(position.col, position.row)) break;
    tiles.push(position);
  }
  return tiles;
}

export function linePositions(start: HexPosition, target: HexPosition, length: number): HexPosition[] {
  const ac = cube(start);
  const tc = cube(target);
  const dx = tc.x - ac.x;
  const dy = tc.y - ac.y;
  const dz = tc.z - ac.z;
  let best: readonly [number, number, number] = HEX_DIRECTIONS[0]!;
  let bestDot = Number.NEGATIVE_INFINITY;
  for (const direction of HEX_DIRECTIONS) {
    const dot = dx * direction[0] + dy * direction[1] + dz * direction[2];
    if (dot > bestDot) {
      bestDot = dot;
      best = direction;
    }
  }
  const tiles: HexPosition[] = [];
  for (let step = 1; step <= Math.max(0, Math.floor(length)); step += 1) {
    const x = ac.x + best[0] * step;
    const z = ac.z + best[2] * step;
    const position = { col: x + (z - (z & 1)) / 2, row: z };
    if (inBounds(position.col, position.row)) tiles.push(position);
  }
  return tiles;
}

export function positionToWorld(position: HexPosition): { x: number; y: number } {
  return { x: position.col + (position.row & 1 ? 0.5 : 0), y: position.row * HEX_ROW_H };
}

export function euclideanDistance(a: HexPosition, b: HexPosition): number {
  const pa = positionToWorld(a);
  const pb = positionToWorld(b);
  return Math.hypot(pa.x - pb.x, pa.y - pb.y);
}

export function tilesInRadius(center: HexPosition, radius: number): HexPosition[] {
  const tiles: HexPosition[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const tile = { col, row };
      if (distance(center, tile) <= radius) tiles.push(tile);
    }
  }
  return tiles;
}

export function tileNumber(col: number, row: number): number {
  return row >= ROWS / 2
    ? (ROWS - 1 - row) * COLS + col + 1
    : row * COLS + (COLS - 1 - col) + 1;
}

export function tileFromNumber(value: number, team: 0 | 1): HexPosition {
  const index = value - 1;
  const col = index % COLS;
  const rowOffset = Math.floor(index / COLS);
  return team === 0
    ? { col, row: ROWS - 1 - rowOffset }
    : { col: COLS - 1 - col, row: rowOffset };
}

export function tileLabel(position: HexPosition): string {
  return `${position.row >= ROWS / 2 ? "X" : "Đ"}${tileNumber(position.col, position.row)}`;
}

export function shortestPath(
  start: HexPosition,
  goal: HexPosition,
  blocked: ReadonlySet<string> = new Set(),
): HexPosition[] {
  if (sameHex(start, goal)) return [start];
  const goalKey = key(goal);
  const open: Array<{ position: HexPosition; f: number; g: number }> = [
    { position: start, f: distance(start, goal), g: 0 },
  ];
  const cameFrom = new Map<string, string>();
  const costs = new Map<string, number>([[key(start), 0]]);
  const closed = new Set<string>();

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || key(a.position).localeCompare(key(b.position)));
    const current = open.shift();
    if (!current) break;
    const currentKey = key(current.position);
    if (currentKey === goalKey) {
      const path: HexPosition[] = [goal];
      let cursor = goalKey;
      while (cursor !== key(start)) {
        const previous = cameFrom.get(cursor);
        if (!previous) break;
        cursor = previous;
        path.push(fromKey(cursor));
      }
      return path.reverse();
    }
    if (closed.has(currentKey)) continue;
    closed.add(currentKey);

    for (const next of neighbors(current.position)) {
      const nextKey = key(next);
      if (nextKey !== goalKey && blocked.has(nextKey)) continue;
      const tentative = current.g + 1;
      const known = costs.get(nextKey) ?? Number.POSITIVE_INFINITY;
      if (tentative >= known) continue;
      costs.set(nextKey, tentative);
      cameFrom.set(nextKey, currentKey);
      open.push({ position: next, f: tentative + distance(next, goal), g: tentative });
    }
  }

  return [];
}
