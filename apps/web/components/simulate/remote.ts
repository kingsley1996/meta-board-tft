// Ported from tft-set19-engine web-src/remote-local.js; calls the app API instead of a browser bundle.
type AnyRecord = Record<string, any>;

// Results are deterministic and only output data, so an IndexedDB copy is safe
// and makes replaying the same board instant without calling the API.
// shortcut: an entry cached before a deploy can be served once until a fresh
// response observes the new x-sim-version; add a health check if that matters.
const DB_NAME = 'tftiq-sim-cache';
const STORE = 'records';
const VERSION_KEY = 'tftiq-sim-version';

type CacheEntry = { version: string; rec: AnyRecord };

function openCache(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readCache(key: string, version: string): Promise<AnyRecord | null> {
  const db = await openCache();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key) as IDBRequest<CacheEntry | undefined>;
      request.onsuccess = () => {
        const entry = request.result;
        resolve(entry && entry.version === version ? entry.rec : null);
      };
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeCache(key: string, version: string, rec: AnyRecord): Promise<void> {
  const db = await openCache();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ version, rec } satisfies CacheEntry, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function clearCache(): Promise<void> {
  const db = await openCache();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function requestKey(body: string): Promise<string | null> {
  try {
    const bytes = new TextEncoder().encode(body);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

export function createRemote() {
  const state = {
    user: { email: 'local@localhost' },
    quota: { used: 0, limit: 100, left: 100 },
    lastError: '',
  };

  function forViewer(record: AnyRecord) {
    return {
      ...record,
      frames: record.frames.map((frame: AnyRecord) => ({
        ...frame,
        u: Object.fromEntries(Object.entries(frame.u).map(([id, unit]) => [id, unit ?? record.units[id]?.final ?? null])),
      })),
    };
  }

  return {
    mode: 'server',
    get user() { return state.user; },
    get quota() { return state.quota; },
    get lastError() { return state.lastError; },
    ready: Promise.resolve(),
    paint() {},
    refresh: async () => {},
    login: async () => {},
    logout: async () => {},
    showLogin() {},
    authHeaders: async () => ({}),
    async record(setup: unknown, seed: unknown, options: unknown) {
      state.lastError = '';
      const requestBody = JSON.stringify({ setup, seed, opts: options });
      try {
        const storedVersion = localStorage.getItem(VERSION_KEY);
        const key = storedVersion ? await requestKey(`${storedVersion}:${requestBody}`) : null;
        if (storedVersion && key) {
          const cached = await readCache(key, storedVersion);
          if (cached) return forViewer(cached);
        }
        const response = await fetch('/api/simulate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: requestBody,
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.rec) {
          if (response.status === 401 || payload?.error === 'unauthenticated') {
            const lang = document.documentElement.lang || 'vi';
            const next = location.pathname + location.search + location.hash;
            location.href = `/${lang}/login?next=${encodeURIComponent(next)}`;
            throw new Error('Cần đăng nhập để mô phỏng.');
          }
          if (payload?.error === 'rate_limited' || payload?.error === 'busy') {
            throw new Error(`Quá nhiều lượt mô phỏng — thử lại sau ${payload.retryAfter ?? 1} giây.`);
          }
          throw new Error(payload?.error || `Máy chủ mô phỏng lỗi (${response.status})`);
        }
        const version = response.headers.get('x-sim-version');
        if (version) {
          try {
            if (storedVersion && storedVersion !== version) await clearCache();
            localStorage.setItem(VERSION_KEY, version);
            const newKey = await requestKey(`${version}:${requestBody}`);
            if (newKey) void writeCache(newKey, version, payload.rec);
          } catch {
            // Cache failures must never break a simulation result.
          }
        }
        state.quota = { used: state.quota.used + 1, limit: state.quota.limit, left: Math.max(0, state.quota.left - 1) };
        if (Array.isArray(payload.warnings) && payload.warnings.length) state.lastError = payload.warnings.join('; ');
        return forViewer(payload.rec);
      } catch (error) {
        state.lastError = error instanceof TypeError
          ? 'Không kết nối được máy chủ mô phỏng.'
          : error instanceof Error ? error.message : String(error);
        console.error('[simulate]', error);
        return null;
      }
    },
  };
}
