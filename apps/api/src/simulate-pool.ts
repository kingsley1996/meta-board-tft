import { Worker } from 'node:worker_threads';
import type { BattleInput } from '@tftiq/engine';

type Encoding = 'br' | 'gzip' | 'identity';
export type SimulationTimings = { sim: number; ser: number; str: number; cmp: number };
export type SimulationResult = { json?: string; body?: Buffer; timings?: SimulationTimings };
type WorkerMessage =
  | { id: number; ok: true; json?: string; body?: Uint8Array; timings?: SimulationTimings }
  | { id: number; ok: false; error: string };

// Render's container reports 8 CPUs but is capped by a small cgroup quota
// (0.15 CPU for starter); one worker avoids extra isolates competing for it.
// `npm start` also caps V8's GC pool/nursery because background GC threads burn
// that quota. Raise SIMULATE_WORKERS on a multi-core plan.
const WORKER_COUNT = Math.max(1, Math.min(4, Number(process.env.SIMULATE_WORKERS) || 1));
const MAX_QUEUE = Math.max(4, WORKER_COUNT * 2);

export class SimulateBusyError extends Error {
  constructor() {
    super('simulation queue full');
    this.name = 'SimulateBusyError';
  }
}

type Slot = {
  worker: Worker;
  jobId: number | null;
  resolve: ((result: SimulationResult) => void) | null;
  reject: ((error: Error) => void) | null;
};

type Job = {
  input: BattleInput;
  encoding: Encoding;
  resolve: (result: SimulationResult) => void;
  reject: (error: Error) => void;
};

const slots: Slot[] = [];
const queue: Job[] = [];
let nextJobId = 1;

function spawnSlot(): Slot {
  const worker = new Worker(new URL('./simulate-worker.ts', import.meta.url));
  const slot: Slot = { worker, jobId: null, resolve: null, reject: null };
  slots.push(slot);

  worker.on('message', (message: WorkerMessage) => {
    if (slot.jobId === null || message.id !== slot.jobId) return;
    const resolve = slot.resolve;
    const reject = slot.reject;
    slot.jobId = null;
    slot.resolve = null;
    slot.reject = null;
    if (message.ok) {
      resolve?.({
        ...(message.json !== undefined ? { json: message.json } : {}),
        ...(message.body ? { body: Buffer.from(message.body) } : {}),
        ...(message.timings ? { timings: message.timings } : {}),
      });
    } else {
      console.error('simulation worker failed', message.error);
      reject?.(new Error('simulation failed'));
    }
    dispatch();
  });

  const fail = (error: Error) => {
    const index = slots.indexOf(slot);
    if (index >= 0) slots.splice(index, 1);
    const reject = slot.reject;
    slot.jobId = null;
    slot.resolve = null;
    slot.reject = null;
    if (reject) {
      console.error('simulation worker crashed', error.message);
      reject(new Error('simulation failed'));
    }
    dispatch();
  };
  worker.on('error', fail);
  worker.on('exit', (code) => {
    if (slot.jobId !== null || slots.includes(slot)) {
      fail(new Error(`simulation worker exited with code ${code}`));
    }
  });
  // Nothing should keep the process alive after HTTP servers close (tests, CLI).
  worker.unref();
  return slot;
}

function ensureSlots(): void {
  while (slots.length < WORKER_COUNT) spawnSlot();
}

function assign(slot: Slot, job: Job): void {
  const id = nextJobId++;
  slot.jobId = id;
  slot.resolve = job.resolve;
  slot.reject = job.reject;
  slot.worker.postMessage({ id, input: job.input, encoding: job.encoding });
}

function dispatch(): void {
  while (queue.length) {
    let idle = slots.find((slot) => slot.jobId === null);
    if (!idle) {
      if (slots.length >= WORKER_COUNT) return;
      idle = spawnSlot();
    }
    const job = queue.shift()!;
    assign(idle, job);
  }
}

export function warmSimulationPool(): void {
  ensureSlots();
}

export function simulateInPool(input: BattleInput, encoding: Encoding): Promise<SimulationResult> {
  return new Promise((resolve, reject) => {
    ensureSlots();
    const idle = slots.find((slot) => slot.jobId === null);
    if (idle) {
      assign(idle, { input, encoding, resolve, reject });
      return;
    }
    if (queue.length >= MAX_QUEUE) {
      reject(new SimulateBusyError());
      return;
    }
    queue.push({ input, encoding, resolve, reject });
  });
}
