// Ported from tft-set19-engine web-src/remote-local.js; calls the app API instead of a browser bundle.
type AnyRecord = Record<string, any>;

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
      try {
        const response = await fetch('/api/simulate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ setup, seed, opts: options }),
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.rec) {
          if (response.status === 401 || payload?.error === 'unauthenticated') {
            const lang = document.documentElement.lang || 'vi';
            const next = location.pathname + location.search + location.hash;
            location.href = `/${lang}/login?next=${encodeURIComponent(next)}`;
            throw new Error('Cần đăng nhập để mô phỏng.');
          }
          if (payload?.error === 'rate_limited') {
            throw new Error(`Quá nhiều lượt mô phỏng — thử lại sau ${payload.retryAfter} giây.`);
          }
          throw new Error(payload?.error || `Máy chủ mô phỏng lỗi (${response.status})`);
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
