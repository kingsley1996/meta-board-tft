# Plan tích hợp bộ mô phỏng trận đấu vào TFTIQ

Ngày lập: 2026-12-30.
Trạng thái: đã triển khai; UI Builder/Viewer của `tft-set19-engine` được port nguyên sang React.

> **Cập nhật:** UI React tối giản v1 đã bỏ. Builder và Viewer của `tft-set19-engine` được port nguyên DOM/CSS/JS vào `apps/web/components/simulate/` (`simulate-builder.tsx`, `simulate-viewer.tsx`, `builder-app.ts`, `viewer-app.ts`, `legacy-shared.ts`, `legacy-icons.ts`, `legacy-three.js`, `remote.ts`). Route mới nằm trong route group `(simulate)` để có root layout riêng: `/[lang]/simulate` là Builder, `/[lang]/simulate/viewer` là Viewer 3D. `remote.ts` gọi `POST /api/simulate` thay vì bundle engine trong trình duyệt. Builder có thêm bộ chọn comp (Xanh/Đỏ) lấy từ danh sách comp (`meta.json`) qua `lib/simulate-comps.ts`. Các mục 6.2–6.4 mô tả UI React v1 đã bỏ; phần engine, dataset và API giữ nguyên.

Bộ mô phỏng là repo `tft-set19-engine`. File này có một bản sao y hệt tại `tft-set19-engine/docs/SIMULATOR-PLAN.md`. Bản gốc là bản trong tft-comps; sau khi sửa, copy sang repo kia.

## 1. Mục tiêu và phạm vi

Thêm một tool mới **Mô phỏng trận đấu** tại `/[lang]/simulate`. Người dùng chọn hai đội hình từ danh sách comp, hoặc dùng đội hình vừa dựng ở Builder. Kết quả gồm đội thắng, thời lượng, số liệu từng tướng và một replay trên bàn cờ.

Engine chuyển thành workspace package `@tftiq/engine` trong monorepo. Mô phỏng chạy trong `apps/api` qua `POST /api/simulate`; trình duyệt chỉ gọi API này.

**Trong phạm vi v1**

- Chuyển engine, test và dữ liệu vào monorepo.
- API `POST /api/simulate` kèm rate limit.
- Trang `/[lang]/simulate` với replay đơn giản.
- Hai nút vào tool: từ comp panel và từ Builder.
- Đăng ký tool trong nav và search, message en và vi.

**Ngoài phạm vi v1**

- Chạy nhiều seed và hiển thị tỷ lệ thắng.
- Vẽ FX trong replay.
- Coach AI gọi mô phỏng.
- Sửa đội hình trực tiếp trên trang mô phỏng, hoặc dán mã Team Planner.
- Đặt quyền truy cập theo gói membership.
- Sửa các lỗi độ chính xác của engine (mana lock, công thức kỹ năng từng tướng).

## 2. Bối cảnh

### 2.1 tft-comps hiện tại

- Monorepo npm workspaces: `apps/web` (Next.js 16), `apps/api` (Express 5, chạy TypeScript trực tiếp bằng Node 22.22.2), `packages/shared`.
- Workspace package xuất thẳng file `.ts`: `packages/shared/package.json` trỏ `exports` vào `./src/*.ts`. Web khai báo `transpilePackages: ['@tftiq/shared']`. API thêm `paths` trong `apps/api/tsconfig.json`.
- Dữ liệu JSON dùng chung nằm trong `packages/shared/data/` và được import qua `@tftiq/shared/data/<file>.json`.
- Một tool mới gồm sáu phần, như commit `12ecb2e` (Smeech unlock): `lib/tools.ts`, `app/[lang]/<tool>/page.tsx`, `components/<tool>.tsx`, `lib/<tool>.ts`, `lib/<tool>.test.ts`, `lib/messages.ts`.
- `lib/search.test.ts` kiểm tra mọi tool trong `tools.ts` phải có `messages[lang].nav[tool.label]` ở cả en và vi, và phải tìm được qua search.
- Mỗi unit trong `packages/shared/data/set19-comps.json` có `row`, `col`, `items`; `stars` luôn là `null`. Hàng 0 của comp là hàng tiền tuyến: 227 tướng cận chiến ở hàng 0, 158 tướng đánh xa ở hàng 3.
- Builder (`components/builder.tsx`) lưu đội hình trong URL `?b=` dưới dạng `{ u: [[name, row, col, stars, [items]]] }` trên bàn 4×7, cùng quy ước hàng 0 là hàng tiền tuyến.
- Web chưa có tính năng mô phỏng nào.

### 2.2 tft-set19-engine hiện tại

- Engine thuần TypeScript, 44 file trong `src/`, 28 file test (116 test pass). Đồ thị import của `src/index.ts` không có `node:` nào và không dùng cú pháp TypeScript không thể xóa.
- Input là `SimulateRequest`: `{ setup: [{ name, team, col, row, star, items }], seed?, opts? }` trên bàn 7×8. Đội 1 ở hàng 0–3, đội 0 ở hàng 4–7.
- Tên tướng và trang bị trùng với catalog vì dataset được sinh từ `packages/shared/data/set19.json`.
- Mô phỏng không gọi mạng. Chỉ hai script ghi mẫu test (`capture-samples.mjs`, `capture-real-comps.mjs`) gọi API của trang tham chiếu.
- Repo chưa có commit nào. `src/.env` chứa một token; file này không được chuyển đi.

### 2.3 Số liệu đã đo

| Số liệu | Giá trị | Cách đo |
|---|---|---|
| Thời gian một trận (comp phổ biến, 17–18 tướng) | simulate 0,08–0,35 s; serialize 0,04–0,2 s | Máy dev Apple Silicon, Node 26, ba cặp comp nhiều trận nhất |
| Response của một trận | 1,1–1,7 MB raw; 90–140 KB gzip | Cùng ba cặp comp |
| Số cảnh báo mỗi trận | 41–49 | Cả 94 tướng đều có `ability.status === "partial"` |
| Dataset | 471 KB raw; 63 KB gzip | `data/set19.dataset.json` |
| Thư mục mẫu test | 55 MB raw; 2 MB gzip; 172 file | `samples/` |
| Log debug còn sót | 382 dòng mỗi trận có Zac | `console.log("[DEBUG] Zac …")` trong `src/engine.ts` |

## 3. Kiến trúc đích

```text
Trình duyệt                         apps/api (Express)                    packages
───────────                         ───────────────────                   ────────
/simulate?a=…&b=…
  │ compToSetup / builderToSetup
  ▼
POST /api/simulate  ──rewrite──▶  simulate.ts
                                   │ checkRateLimit
                                   │ validateSimulateRequest ─────────▶  @tftiq/engine
                                   │ simulateBattle          ─────────▶  @tftiq/engine
                                   │ serializeBattleRecord   ─────────▶  @tftiq/engine
                                   ▼
                                 { rec, warnings } ◀── dataset ──────────  @tftiq/shared/data/set19.dataset.json
  │
  ▼
summarize(rec), unitStatesAt(rec, t)
  │
  ▼
Bảng kết quả + replay
```

Engine nhận dataset làm tham số (`simulateBattle(dataset, input)`), không import trực tiếp. Vì vậy `@tftiq/engine` chỉ chứa code, còn dữ liệu nằm cùng các JSON dùng chung khác.

## 4. Chuyển engine vào monorepo

### 4.1 File chuyển đi và file ở lại

| Chuyển sang tft-comps | Ở lại hoặc bỏ |
|---|---|
| `src/` (trừ `web-server.ts`) → `packages/engine/src/` | `web-server.ts`: Next.js phục vụ React route |
| `test/` → `packages/engine/test/` | `scripts/build-web.mjs`; `web/` và `web-src/remote-local.js` → `apps/web/components/simulate/` |
| `tsconfig.json` → `packages/engine/tsconfig.json` | `tsconfig.build.json`, `dist/`: monorepo dùng mã nguồn |
| `data/set19.dataset.json`, `set19.provenance.json`, `champion-fx.json` → `packages/shared/data/` | `records/`, `scripts/_report.html`, `Root-cause per-champion sample9.html` |
| `data/example-*.json`, `sample-board-request.json` → `packages/engine/data/` | `docs/research/`, `RULES_COMPARISON.md` |
| `scripts/build-set19-dataset.mjs`, `patch-fx.mjs`, `mine-fx.mjs`, `compare-saved-samples.mjs` → `packages/engine/scripts/` | Các script `analyze-*`, `diag-*`, `*-map`, `*-report`, `combat-timeline`, `capture-*`: công cụ nghiên cứu dùng một lần |
| `docs/engine-architecture.md` → `docs/ENGINE.md` | `src/.env` |

### 4.2 `packages/engine/package.json`

```json
{
  "name": "@tftiq/engine",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.18.0" },
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "test": "node --test 'test/*.test.ts'",
    "typecheck": "tsc --noEmit",
    "simulate": "node src/cli.ts",
    "dataset": "node scripts/build-set19-dataset.mjs",
    "compare:samples": "node scripts/compare-saved-samples.mjs"
  }
}
```

`engines.node` hiện là `>=24`; đổi về `>=22.18.0` cho khớp monorepo.

### 4.3 Đường dẫn cần sửa sau khi chuyển

| Nhóm | Số file | Sửa thành |
|---|---|---|
| Test đọc dataset | 10 | `../../shared/data/set19.dataset.json` |
| Test đọc `samples/` | 8 | gọi `readSample(name)` từ `test/samples.ts` |
| Script đọc dataset | 4 script chuyển đi | `../../shared/data/set19.dataset.json` |
| Script đọc `samples/` (`compare-saved-samples.mjs`, `mine-fx.mjs`) | 2 | đọc file `.json.gz` |
| Script sinh dataset | 1 | `--catalog` mặc định `../../shared/data/set19.json`; `--lookup` bắt buộc |

### 4.4 Nén mẫu test

`samples/` chuyển thành `samples/*.json.gz`. Loader `packages/engine/test/samples.ts` dùng `gunzipSync` từ `node:zlib`:

```ts
export function readSample<T>(name: string): T {
  const bytes = gunzipSync(readFileSync(new URL(`../samples/${name}.json.gz`, import.meta.url)));
  return JSON.parse(bytes.toString("utf8")) as T;
}
```

### 4.5 Đăng ký trong monorepo

- Root `package.json`: thêm `"packages/engine"` vào `workspaces`; thêm `"test:engine": "npm test --workspace @tftiq/engine"`; thêm `npm run typecheck --workspace @tftiq/engine` vào script `typecheck`.
- `apps/api/package.json`: thêm `"@tftiq/engine": "*"`.
- `apps/api/tsconfig.json`: thêm `"@tftiq/engine": ["../../packages/engine/src/index.ts"]` vào `paths`.
- `.github/workflows/ci.yml`, bước "Unit tests": thêm `npm run test:engine`.

## 5. API `POST /api/simulate`

### 5.1 Request

```json
{
  "setup": [
    { "name": "Braum", "team": 0, "col": 4, "row": 4, "star": 2, "items": ["Gargoyle Stoneplate"] },
    { "name": "Jinx", "team": 1, "col": 6, "row": 0, "star": 2, "items": [] }
  ],
  "seed": 1,
  "opts": { "traits": true, "critAvg": false, "targeting": "path" }
}
```

Web dựng `setup` rồi gửi lên; API không biết gì về comp. Giới hạn phía engine đã có: tối đa 12 tướng mỗi đội, tối đa 3 trang bị, thời lượng tối đa 45 s, bước tick cố định 1/30 s nên client không thể làm request nặng hơn.

### 5.2 Response

| Status | Body | Khi nào |
|---|---|---|
| 200 | `{ rec: CombatRecord, warnings: string[] }` | Thành công. `rec` gồm `units`, `frames`, `ev`, `fx`, `traits`, `winner`, `end`, `dt` |
| 400 | `{ error: string }` | Body sai kiểu dữ liệu hoặc không qua kiểm tra của engine |
| 429 | `{ error: 'rate_limited', retryAfter: number }` | Vượt rate limit theo IP hoặc toàn process |
| 500 | `{ error: 'internal error' }` | Lỗi sau bước kiểm tra; qua error handler sẵn có |

### 5.3 Kiểm tra input

Engine ném `Error` thường cho cả lỗi input và lỗi nội bộ, nên route làm ba bước:

1. **Kiểm tra kiểu** trong route: `setup` là mảng 2–24 phần tử; mỗi phần tử có `name` là chuỗi, `team` là 0 hoặc 1, `items` là mảng. Lỗi trả 400.
2. **Kiểm tra của engine** qua hàm mới `validateSimulateRequest(dataset, request)` trong `packages/engine/src/contracts.ts`. Hàm này gọi `initializeUnits` (chỉ dựng unit, không mô phỏng, khoảng 1 ms) nên tái dùng toàn bộ kiểm tra sẵn có: star, vị trí, trùng hex, số trang bị, giới hạn mỗi đội. Lỗi trả 400.
3. **Mô phỏng.** Lỗi ném ra từ `simulateBattle` là lỗi thật và trả 500.

Thêm `Number.isInteger` cho `col` và `row` vào `validateSetup` (`packages/engine/src/systems/modifiers.ts`) để chặn vị trí như `col: 1.5`. Hiện engine chấp nhận vị trí này và đơn vị đứng ở một hex không tồn tại.

### 5.4 Bảo vệ server

- `checkRateLimit` có sẵn trong `apps/api/src/assistant/rate-limit.ts`: 12 lần mỗi phút, in-memory, có cơ chế dọn key. Thêm tham số `perWindow` tùy chọn để đặt giới hạn khác nhau cho hai khóa:
  - `simulate:ip:<req.ip>`: 12 lần mỗi phút.
  - `simulate:all`: 60 lần mỗi phút cho cả process.
- Engine chạy đồng bộ. Trong lúc một trận chạy, mọi request khác của API phải chờ. Với hai giới hạn trên, tần suất tối đa khoảng một trận mỗi giây.
- Turnstile chỉ dùng ở login và register; `/api/subscribe` công khai không có. v1 giữ như `/api/subscribe`.
- Worker thread không làm trong v1.

### 5.5 Khung route

```ts
// apps/api/src/simulate.ts
const router = Router();
router.post('/simulate', (req, res) => {
  const limit = checkRateLimit(`simulate:ip:${req.ip}`);
  const overall = limit.allowed ? checkRateLimit('simulate:all', 60) : limit;
  if (!overall.allowed) return res.status(429).json({ error: 'rate_limited', retryAfter: overall.retryAfter });
  const shapeError = checkShape(req.body);
  if (shapeError) return res.status(400).json({ error: shapeError });
  try {
    validateSimulateRequest(dataset, req.body);
  } catch (error) {
    return res.status(400).json({ error: (error as Error).message });
  }
  const input = normalizeSimulateRequest(dataset, req.body);
  const record = simulateBattle(dataset, input);
  return res.json({ rec: serializeBattleRecord(dataset, record), warnings: record.warnings });
});
```

Mount trong `apps/api/src/index.ts` bằng `app.use('/api', simulateRouter)`, đặt trước catch-all 404 ở cuối file.

## 6. Web

### 6.1 URL

| Tham số | Ý nghĩa |
|---|---|
| `a`, `b` | Slug của comp A và comp B |
| `board` | Payload `?b=` của Builder, dùng thay cho comp A |
| `vs` | Slug của comp đối phương khi dùng `board` |
| `star` | `2` (mặc định) hoặc `3` |
| `seed` | Số nguyên, mặc định `1` |

Page là server component, đọc comp từ `packages/shared/data/set19-comps.json` như `lib/smeech-comps.ts` đang làm, rồi truyền vào client component.

### 6.2 `apps/web/lib/battle-sim.ts`

```ts
// Hàng 0 của comp là hàng tiền tuyến. Đội 0 đứng ở hàng 4–7, đội 1 ở hàng 0–3.
export function compToSetup(comp: Comp, team: 0 | 1, star: 1 | 2 | 3): OriginalUnitSetup[] {
  return comp.units.map((unit) => ({
    name: unit.name,
    team,
    col: unit.col,
    row: team === 0 ? 4 + unit.row : 3 - unit.row,
    star,
    ...(unit.items.length ? { items: unit.items.map((item) => item.name) } : {}),
  }));
}
```

Script `capture-real-comps.mjs` của engine đang dùng `7 - row` và `row`, tức là đặt tanker ở hàng cuối. Không copy hàm `toTeam` từ script đó.

Các hàm khác trong file:

- `builderToSetup(payload, star)`: đổi payload `?b=` thành `setup[]` cho đội 0, cùng công thức hàng.
- `requestSimulation(body)`: `fetch('/api/simulate')`. Trả về `{ ok: true, rec, warnings }` hoặc `{ ok: false, status, error, retryAfter }`.
- `summarize(rec)`: đội thắng, thời lượng; với mỗi tướng: tổng sát thương gây ra (Σ `dmg.v` theo `src`), hồi máu (Σ `heal.v`), còn sống hay không.
- `unitStatesAt(rec, t)`: chọn frame `floor(t / rec.dt)`, nội suy `x`, `y`, `hp` với frame kế tiếp. Tướng đã chết lấy `rec.units[id].final`.

### 6.3 Giao diện

1. Hai ô chọn comp (A và B), ô chọn cấp sao, ô nhập seed, nút **Chạy mô phỏng**.
2. Trong lúc chờ: trạng thái "Đang mô phỏng…".
3. Kết quả: dải đội thắng, thời lượng, bảng từng tướng (icon, sao, sát thương, hồi máu, còn sống), trait tier của hai đội lấy từ `rec.traits`.
4. Replay: hai `HexBoard` chồng nhau (4×7 trên là đội 1, dưới là đội 0). Token của từng tướng đặt theo vị trí absolute tính từ `x`, `y` của `unitStatesAt`. Kèm thanh máu, nút play/pause, thanh thời gian.
5. Ghi chú cố định "kết quả mang tính tham khảo" và seed cạnh kết quả. Không in `warnings` như lỗi, vì mỗi trận có 41–49 dòng.

### 6.4 Message cần thêm (`apps/web/lib/messages.ts`, en và vi)

`nav.simulate`, `meta.simulate.title`, `meta.simulate.description`, và mục `simulate` gồm khoảng 24 khóa: tiêu đề, mô tả ngắn, nhãn đội A và đội B, cấp sao, seed, chạy, đang mô phỏng, thắng hoặc hòa, thời lượng, các cột bảng, các nhãn replay, ghi chú tham khảo, thông báo 429, thông báo request không hợp lệ, thông báo lỗi kết nối.

### 6.5 Hai nút vào tool

- `components/comp-panel.tsx`: nút "Mô phỏng trận" cạnh link Coach AI hiện có, dẫn tới `/simulate?a=<slug>`.
- `components/builder.tsx`: nút "Mô phỏng với đội này", dẫn tới `/simulate?board=<payload>&vs=<slug>`.

## 7. Danh sách file thay đổi

| File | Việc | Ước tính |
|---|---|---|
| `packages/engine/**` | mục 4.1 | chuyển 72 file |
| `packages/engine/test/samples.ts` | loader đọc `.json.gz` | ~15 dòng |
| `packages/engine/src/contracts.ts` | export `validateSimulateRequest` | ~6 dòng |
| `packages/engine/src/systems/modifiers.ts` | `Number.isInteger` cho vị trí | 1 dòng |
| root `package.json` | `workspaces`, `test:engine`, `typecheck` | 3 dòng |
| `.github/workflows/ci.yml` | thêm `npm run test:engine` | 1 dòng |
| `apps/api/package.json` | `"@tftiq/engine": "*"` | 1 dòng |
| `apps/api/tsconfig.json` | `paths` cho `@tftiq/engine` | 1 dòng |
| `apps/api/src/simulate.ts` | router, kiểm tra kiểu, rate limit | ~70 dòng |
| `apps/api/src/simulate.test.ts` | 200, 400, 429; dựng `express()` riêng, không cần DB nên luôn chạy | ~70 dòng |
| `apps/api/src/index.ts` | import và mount router | 2 dòng |
| `apps/api/src/assistant/rate-limit.ts` | tham số `perWindow` tùy chọn | 3 dòng |
| `apps/web/lib/battle-sim.ts` | các hàm ở mục 6.2 | ~130 dòng |
| `apps/web/lib/battle-sim.test.ts` | ánh xạ hàng, kết quả theo seed, tổng số liệu, `fetch` giả cho 400 và 429 | ~90 dòng |
| `apps/web/components/battle-sim.tsx` | giao diện và replay | ~220 dòng |
| `apps/web/app/[lang]/simulate/page.tsx` | đọc tham số URL, truyền comp | ~25 dòng |
| `apps/web/lib/messages.ts` | mục 6.4 | ~90 dòng |
| `apps/web/lib/tools.ts` | một mục `{ id: 'simulate', label: 'simulate', href: '/simulate' }` | 1 dòng |
| `apps/web/components/comp-panel.tsx`, `builder.tsx` | hai nút vào tool | ~10 dòng |
| `docs/SET19-PREP.md`, `docs/ENGINE.md` | ghi tool mới và cách sinh lại dataset | ~10 dòng |

Tổng code mới phía web khoảng 580 dòng, phía API khoảng 150 dòng.

## 8. Các bước thực hiện

### Bước 0: Dọn engine trước khi chuyển

- Xóa ba khối `console.log("[DEBUG] Zac …")` trong `src/engine.ts` (dòng 184–186, 706–708, 710–712 tại thời điểm lập plan).
- Thêm `if (healed <= 0) return;` vào `heal()` trong `src/engine.ts`; thêm một assert không còn sự kiện hồi máu 0.
- Thêm `Number.isInteger` vào `validateSetup`.
- Thêm `validateSimulateRequest` vào `src/contracts.ts` kèm test.
- Đổi `engines.node`.

Kiểm tra: `npm test` và `npm run typecheck` của engine pass.

### Bước 1: Tạo `packages/engine`

- Copy `src/`, `test/`, `tsconfig.json`, `data/example-*.json`, `data/sample-board-request.json`, bốn script và `docs/engine-architecture.md` theo mục 4.1.
- Tạo `packages/engine/package.json`.
- Nén `samples/` thành `.json.gz`; viết loader; sửa đường dẫn theo mục 4.3.
- Cập nhật root `package.json` và `ci.yml`.

Kiểm tra: `npm install && npm run test:engine` pass trên Node 22. Đây là lần đầu engine chạy trên Node 22 thay vì 24.

### Bước 2: Chuyển dữ liệu và script sinh

- Chuyển ba file dữ liệu sang `packages/shared/data/`.
- Sửa mặc định `--catalog` của script sinh dataset.

Kiểm tra: chạy script sinh với `--lookup <snapshot>`; output phải khớp hoàn toàn với dataset đã commit. `docs/ENGINE.md` ghi pipeline tái tạo đúng từng byte.

### Bước 3: API route

- Thêm dependency và `paths`.
- Thêm tham số `perWindow` vào `checkRateLimit`.
- Viết `apps/api/src/simulate.ts`, `simulate.test.ts`; mount trong `index.ts`.

Kiểm tra: `npm run test:server` và `npm run typecheck --workspace @tftiq/api` pass. Gọi thủ công:

```sh
curl -s -X POST localhost:4000/api/simulate -H 'content-type: application/json' \
  -d '{"setup":[{"name":"Braum","team":0,"col":4,"row":4},{"name":"Jinx","team":1,"col":6,"row":0}]}' | head -c 200
```

### Bước 4: Web lib

- Viết `apps/web/lib/battle-sim.ts` và test.

Kiểm tra: `npm run test:web` pass.

### Bước 5: Giao diện và đăng ký tool

- Viết component, page, message; thêm mục vào `tools.ts`.

Kiểm tra: `npm run typecheck` pass. `search.test.ts` tự kiểm tra đủ message en và vi. Mở `/vi/simulate?a=<slug>&b=<slug>` và `/en/simulate` trên `npm run dev:web` với `npm run dev:api` đang chạy.

### Bước 6: Hai nút vào tool và kiểm tra end-to-end

- Thêm nút ở comp panel và Builder.

Kiểm tra thủ công:

- Mô phỏng comp với comp: ra kết quả và replay.
- Mô phỏng từ Builder: đội hình giữ đúng vị trí.
- Trong replay, tanker đứng ở hàng tiền tuyến ở cả hai đội.
- Gửi một tướng lạ: trang hiện thông báo lỗi 400.
- Bấm liên tiếp hơn 12 lần trong một phút: trang hiện thông báo 429 kèm số giây chờ.

### Bước 7: Commit và lưu trữ

- Một commit trong tft-comps, subject ASCII, ví dụ `Add Set 19 battle simulator tool`.
- Đổi tên thư mục engine cũ thành archive, hoặc xóa sau khi đã chắc chắn mọi thứ cần đã chuyển.

## 9. Kiểm thử

| Lớp | File | Nội dung |
|---|---|---|
| Engine | `packages/engine/test/*.test.ts` | 116 test hiện có, cộng test cho `validateSimulateRequest`, vị trí không nguyên và hồi máu 0 |
| API | `apps/api/src/simulate.test.ts` | 200 với body hợp lệ; 400 với tướng lạ, vị trí không nguyên, `items` không phải mảng; 429 khi vượt giới hạn |
| Web lib | `apps/web/lib/battle-sim.test.ts` | `compToSetup` cho đội 0 và đội 1; `builderToSetup`; kết quả cố định theo seed; tổng số liệu khớp tổng sự kiện; `requestSimulation` với `fetch` giả trả 400 và 429 |
| Web, có sẵn | `apps/web/lib/search.test.ts` | Mọi tool đủ message en và vi và tìm được qua search |
| Build | CI | `typecheck`, `test:web`, `test:server`, `test:engine`, production build của web |

Tiêu chí hoàn thành:

- `npm run typecheck`, `npm run test:web`, `npm run test:server`, `npm run test:engine` và `npm run build --workspace @tftiq/web` đều pass trên Node 22.
- `POST /api/simulate` với request hợp lệ trả 200; một trận trên máy dev dưới 1 s.
- Công cụ xuất hiện trong nav và search ở cả hai ngôn ngữ.
- Sáu trường hợp kiểm tra thủ công ở bước 6 đều đạt.

## 10. Cần quyết định

| # | Vấn đề | Đề xuất | Lý do |
|---|---|---|---|
| 1 | Chuyển engine hẳn sang monorepo hay giữ hai bản | Chuyển hẳn | Một bản engine và một bản dataset; CI chạy test engine. Giữ hai bản thì lệch nhau sau lần regenerate đầu tiên |
| 2 | Lưu `samples/` trong git thế nào | Nén gzip | 55 MB thành 2 MB. Không nén thì repo tăng 55 MB vĩnh viễn; `.git` hiện là 74 MB |
| 3 | Ẩn danh hay phải đăng nhập | Ẩn danh, rate limit theo IP | Giống `/api/subscribe`. Có thể gắn quota membership sau |
| 4 | Hai giới hạn rate limit | 12 mỗi phút mỗi IP, 60 mỗi phút cả process | Con số ban đầu, chỉnh qua biến môi trường khi có số liệu thật |
| 5 | `opts.targeting` | `"path"` | Các mẫu comp thật đã capture với `"path"` |
| 6 | Nén response | Dựa vào Vercel, xác nhận bằng `curl` sau deploy | Nếu Vercel không nén response đi qua rewrite thì thêm middleware `compression` |

## 11. Rủi ro và cách xử lý

| Rủi ro | Tác động | Cách xử lý |
|---|---|---|
| API dùng chung một process với Coach AI, voice và temple; engine chạy đồng bộ | Một trận chặn mọi request khác 0,15–0,6 s trên máy dev, ước tính 0,5–1,5 s trên Render | Rate limit theo IP và giới hạn toàn process. Khi 429 xuất hiện thường xuyên, chuyển mô phỏng sang worker thread hoặc tách service riêng |
| Response 1–2 MB mỗi lần bấm nếu không nén | Chậm trên mạng yếu | Xác nhận Vercel nén; nếu không, thêm `compression` |
| Serialize chiếm khoảng một phần ba thời gian mỗi request | Tăng thời gian chờ | Làm cùng lúc audit engine mục 8: đưa các phần tính lại giống nhau ở mọi frame ra ngoài vòng lặp trong `serializeBattleRecord` |
| Độ chính xác của engine | Kết quả có thể sai | 9/10 trận mẫu khớp đội thắng với bản tham chiếu; mọi kỹ năng đều là `partial`. Trang ghi rõ "tham khảo" và seed |
| Node 22 | Engine chưa chạy trên phiên bản này | Bước 1 xác nhận. Scan tĩnh chưa thấy cú pháp không thể xóa |
| Token trong `src/.env` | Lộ token nếu copy sang | Không copy file này. `.gitignore` của tft-comps đã loại `.env*` |

## 12. Sau v1

- Chạy N seed và hiển thị tỷ lệ thắng, trong Web Worker phía trình duyệt hoặc worker thread phía API.
- Vẽ FX từ `record.fx`. `docs/ENGINE.md` ghi FX đang bị nhân đôi, nên vá emitter trước.
- Coach AI gọi mô phỏng: thêm tool `simulate_battle` vào `apps/api/src/assistant/tool-registry.ts`. Route đã có sẵn hàm kiểm tra và mô phỏng để tái dùng; mỗi lần gọi tốn 0,1–0,6 s CPU server nên phải đi qua quota của assistant.
- Sửa đội hình trực tiếp trên trang mô phỏng, hoặc dán mã Team Planner.

## 13. Chưa kiểm tra

- Chưa đo thời gian trên Render; con số chậm hơn 2–3 lần là ước tính từ 0,5 CPU của plan starter.
- Chưa xác nhận Vercel nén response đi qua rewrite.
- Chưa chạy engine trên Node 22 thật; máy lập plan dùng Node 26.
- Chưa đọc `apps/api/src/assistant/tool-registry.ts` và `orchestrator.ts` chi tiết; mục Coach AI chỉ dựa trên tên file và test.
