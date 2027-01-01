// @ts-nocheck
import './legacy-three';
import { SUMMON_ICONS } from './summon-icons';
import { SET_DATA, SET_TRAITS, SET_ITEMS, SET_AUGMENTS, CHAMPION_DEFS, TRAIT_DEFS, ITEM_DEFS, MANAGER, ILLBEATS_PER_DB, RULES, HEX_ROW_H, Hex, hasAbility, _traitsData, traitsOf, countTraits, traitStatus, hasTrait, _itemsData, validateItems, tileNumber, tileFromNumber, TEAM_NAMES, SETUP_FLAGS, SETUP_REFS, variantsOf, AUTO_VARIANT, variantOf, champData, GOTO_GIVEUP, COLLAB_MAX, collabList, collabTraitsOf, tileLabel, parseTileLabel, remapSetupRefs, PLANT_RULES, setupToText, textToSetup, traitVarAt, PRODUCER_BANDS, MIX_KEYS, SETUP_PROPS, parseProp, propText, propsFor, setupExtraTraits, _augData, AUGMENT_MAX, augName, parseAugParam, augmentList, augmentsOpt, parseAugmentLine, augText, REC_FLAGS, REC_STATES, REC_F } from './legacy-shared';
import { SET_ICONS } from './legacy-icons';
import { createRemote } from './remote';

export function initViewer({ locale = {}, sampleIndexUrl, sampleLoginUrl, embed = false }: { locale?: any; sampleIndexUrl?: string; sampleLoginUrl?: string; embed?: boolean } = {}) {
  const THREE = (globalThis as any).THREE;
  const REMOTE = createRemote();
  const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let __disposed = false;
  let disposeRenderer = () => {};
  let loadTicker = 0;
  let embedLoopTimer = 0;
  const listeners = [];
  const origAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    listeners.push([this, type, listener, options]);
    return origAdd.call(this, type, listener, options);
  };
  try {

// ===================== VIEWER 3D (chỉ đọc bản ghi trận) =====================
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const ICONS = typeof SET_ICONS !== 'undefined' ? SET_ICONS : { champions: {}, items: {} };
const ITEM_EDGE = { radiant: '#ffe23a', artifact: '#b46cff' };   // viền icon trang bị: Ánh sáng = vàng sáng, Tạo tác = tím
const TEAM_COL = ['#4d9cff', '#ff6b6b'];
const TEAM_NAME = ['Xanh', 'Đỏ'];
// màu hiệu ứng theo tên (A.fx color) — số bay theo quy ước game: vật lý cam, phép xanh, chuẩn trắng
const FXC = { physical: '#ff8a3d', magic: '#5aa2ff', true: '#ffffff', heal: '#46d37a', shield: '#e8eef7', fire: '#ff6a2a', web: '#d6c8ff',
  electric: '#ffe45a', rage: '#ff4d4d', gold: '#ffc94a', arcane: '#c07bff', skill: '#ffc94a', taunt: '#e65ae6', attack: '#ffffff', toxic: '#8fdc4a' };
// kiểu đạn (style do file tướng đặt): màu, cỡ đầu đạn, cỡ đuôi. Không có style: đòn đánh = màu đội, kỹ năng = vàng
const PSTYLE = { rock: { col: '#d08a4a', size: 0.13, tail: 0.05 }, volley: { col: '#9fd0ff', size: 0.06, tail: 0.03, spread: 3 },
  shotgun: { col: '#ffb36b', size: 0.06, tail: 0.025, spread: 3 }, heavy: { col: '#ffc94a', size: 0.12, tail: 0.045 },
  bolt: { col: '#e7e0ff', size: 0.08, tail: 0.035 }, rocket: { col: '#ff6a3c', size: 0.09, tail: 0.05 }, disc: { col: '#ff9a3c', size: 0.17, tail: 0.06 }, card: { col: '#ffd76a', size: 0.09, tail: 0.03 } };
const FONT = '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif';
const NUM_COL = { physical: '#ff9a3c', magic: '#74b4ff', true: '#ffffff' };
const CC_VI = { Stun: 'Choáng', Knockup: 'Hất tung', Root: 'Trói', Silence: 'Câm lặng', Disarm: 'Tước vũ khí', Sleep: 'Ngủ', Untargetable: 'Không thể chọn', Invulnerable: 'Bất tử' };
const STATE_VI = { IDLE: 'đứng', MOVING: 'đi', DASH: 'lướt', ATTACKING: 'đánh', CASTING: 'cast', STUNNED: 'bị khống chế', ROOTED: 'bị trói', BLOCKED: 'bị chặn', DEAD: 'chết' };
// đội hình mặc định khi mở viewer lần đầu (chưa có đội hình nào lưu trong trình duyệt)
const DEMO_DEFAULT = "Xanh: Draven@1 2★ [Adaptive Helm + Guinsoo's Rageblade] | Kai'Sa@2 1★ | Samira@3 1★ | Gnar@7 1★ | Amumu@25 2★ [Warmog's Armor + Gargoyle Stoneplate + Crownguard]\n" +
  'Đỏ: Taliyah@1 1★ | Twisted Fate@2 1★ | Mel@7 2★ [Adaptive Helm + Void Staff + Spear of Shojin] | Shyvana@25 2★\n' +
  'Cài đặt: seed 1 · tộc hệ bật · nhắm path · hype 0 · cấp 8';
const DEMO_1 ='Xanh: Elise@25 2★ | Kennen@24 2★ | Sett@26 2★ | Olaf@23 2★ | Neeko@2 2★ | Ziggs@3 2★ | Varus@4 2★ | Zoe@5 2★\n' +
  'Đỏ: Kayn@22 2★ | Lillia@24 2★ | Kobuko@25 2★ | Taric@26 2★ | Katarina@27 2★ | Yunara@3 2★ | Gnar@4 2★';

// ---------------- trạng thái ----------------
let rec = null;            // bản ghi trận (recordBattle)
let T = 0, playing = false, selected = null, hoverUid = null;
const F = REC_F;
const L = Object.assign({ bars: true, nums: true, names: true, targets: true, tiles: true, fx: true, skill: true, items: true }, store.get('tftview.layers.v2', {}));
if (embed) { L.names = false; L.targets = false; L.skill = false; }
// UI kỹ năng (tập trung): chỉ hiện hiệu ứng / đạn / số sát thương KỸ NĂNG của tướng đang chọn (chưa chọn → mọi tướng), ẩn đòn đánh thường
const skillFocus = uid => selected == null || uid == null ? true : +uid === selected;
const fxOn = () => L.fx || L.skill;

// ---------------- THREE: cảnh, camera ----------------
const glCanvas = $('gl'), hud = $('hud'), hctx = hud.getContext('2d'), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true });
  disposeRenderer = () => renderer.dispose();
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
const HR = Math.sqrt(3) / 2;                                // engine HEX_ROW_H
const CX = (RULES.COLS - 0.5) / 2, CZ = (RULES.ROWS - 1) * HR / 2;   // tâm bàn (hệ Hex.pos)
const root = new THREE.Group(); root.position.set(-CX, 0, -CZ); scene.add(root);   // con của root dùng toạ độ bàn: (x, cao, y)
// camera: nhìn vào tâm bàn (+ dịch tx, tz), nghiêng pitch độ, cách dist, xoay yaw độ, góc nhìn fov
const CAM_DEF = { fov: 34, pitch: 56, dist: 13.2, yaw: 0, tx: 0, tz: 0.35 };
const CAM_RANGE = { fov: [15, 75, 0.5, 'Góc nhìn (°)'], pitch: [20, 90, 0.5, 'Nghiêng (°)'], dist: [5, 30, 0.1, 'Khoảng cách'],
  yaw: [-45, 45, 0.5, 'Xoay (°)'], tx: [-4, 4, 0.05, 'Dịch ngang'], tz: [-4, 4, 0.05, 'Dịch dọc'] };
const cam = embed ? Object.assign({}, CAM_DEF) : Object.assign({}, CAM_DEF, store.get('tftview.cam', {}));
function applyCamera() {
  const p = cam.pitch * Math.PI / 180, y = cam.yaw * Math.PI / 180;
  const tgt = new THREE.Vector3(cam.tx, 0, cam.tz);
  // Keep the full board inside narrow/portrait viewports without changing the saved camera preset.
  const fit = camera.aspect < 1.10 ? 1.10 / Math.max(0.35, camera.aspect) : 1;
  const dist = cam.dist * (1 + (fit - 1) * 0.9);
  camera.fov = cam.fov;
  camera.position.set(tgt.x + dist * Math.cos(p) * Math.sin(y), dist * Math.sin(p), tgt.z + dist * Math.cos(p) * Math.cos(y));
  camera.up.set(0, 1, 0);
  if (cam.pitch > 89.5) camera.up.set(0, 0, -1);
  camera.lookAt(tgt); camera.updateProjectionMatrix();
}
function resize() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setSize(r.width, r.height, false);
  hud.width = Math.round(r.width * dpr); hud.height = Math.round(r.height * dpr);
  hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  camera.aspect = r.width / Math.max(1, r.height); applyCamera();
  drawTimeline(); if (curTab === 'hp') drawHpChart();
}
new ResizeObserver(resize).observe(stage);

// ---------------- hình học dùng chung ----------------
const G = {
  hex: new THREE.CircleGeometry(0.545, 6, Math.PI / 6),           // ô lục giác đỉnh nhọn theo hàng (odd-r)
  hexTile: new THREE.CircleGeometry(0.52, 6, Math.PI / 6),
  pedestal: new THREE.CylinderGeometry(0.40, 0.46, 0.085, 6, 1, false, Math.PI / 6),
  hexLine: (() => { const g = new THREE.BufferGeometry(), pts = [];
    for (let i = 0; i <= 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; pts.push(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return g; })(),
  disc: new THREE.CircleGeometry(1, 48),
  ring: new THREE.RingGeometry(0.86, 1, 64),
  thinRing: new THREE.RingGeometry(0.94, 1, 64),
  sphere: new THREE.SphereGeometry(1, 16, 12),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12, 1, true),
  plane: new THREE.PlaneGeometry(1, 1),
};
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const matBasic = (color, opacity = 1, add = true) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false,
  side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
function flat(geo, mat) { const m = new THREE.Mesh(geo, mat); m.rotation.order = 'YXZ'; m.rotation.x = Math.PI / 2; return m; }   // nằm trên sàn: local (x,y) = bàn (x,y)
const V = (x, y, h = 0) => new THREE.Vector3(x, h, y);                  // toạ độ bàn → local của root

// ---------------- sàn bàn cờ (vẽ 1 lần lên texture) ----------------
const PW = 8.6, PH = 8.2;
function buildFloor() {
  const cw = 2048, ch = Math.round(cw * PH / PW), c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), sx = cw / PW, x0 = CX - PW / 2, y0 = CZ - PH / 2;
  const P = (x, y) => [(x - x0) * sx, (y - y0) * sx];
  const hexPath = (cx, cy, r) => {
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
    g.closePath();
  };
  const [bx0, by0] = P(-0.96, -1.08), [bx1, by1] = P(7.46, (RULES.ROWS - 1) * HR + 1.08);
  // thick 3D slab side + shadow
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 48; g.shadowOffsetY = 24;
  g.fillStyle = '#04070c'; g.beginPath(); g.roundRect(bx0, by0 + 0.19 * sx, bx1 - bx0, by1 - by0, 54); g.fill(); g.restore();
  // slab top surface
  const slab = g.createLinearGradient(0, by0, 0, by1);
  slab.addColorStop(0, '#2c3e56'); slab.addColorStop(0.45, '#1a283b'); slab.addColorStop(1, '#101a29');
  g.fillStyle = slab; g.beginPath(); g.roundRect(bx0, by0, bx1 - bx0, by1 - by0, 54); g.fill();
  g.strokeStyle = 'rgba(214,176,96,.74)'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = 'rgba(255,231,170,.20)'; g.lineWidth = 2; g.beginPath(); g.roundRect(bx0 + 12, by0 + 12, bx1 - bx0 - 24, by1 - by0 - 24, 44); g.stroke();
  for (let r = 0; r < RULES.ROWS; r++) for (let col = 0; col < RULES.COLS; col++) {
    const p = Hex.pos(col, r), [cx, cy] = P(p.x, p.y), R = 0.53 * sx, own = r >= RULES.ROWS / 2 ? 0 : 1;
    const tint = own ? [255, 107, 107] : [77, 156, 255];
    // hex side/extrusion
    g.save(); g.translate(0, 0.07 * sx); hexPath(cx, cy, R); g.fillStyle = '#04070b'; g.fill(); g.restore();
    // metallic gold rim
    hexPath(cx, cy, R);
    const rim = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, '#f8e1a5'); rim.addColorStop(0.2, '#d4ad64'); rim.addColorStop(0.48, '#8b6a35');
    rim.addColorStop(0.72, '#c9a35b'); rim.addColorStop(0.88, '#5b4522'); rim.addColorStop(1, '#2c2111');
    g.fillStyle = rim; g.fill();
    g.strokeStyle = 'rgba(3,6,10,.8)'; g.lineWidth = 2; g.stroke();
    // lighter metallic inset tile
    const Ri = R - 7;
    hexPath(cx, cy, Ri);
    const hg = g.createLinearGradient(cx - Ri, cy - Ri, cx + Ri, cy + Ri);
    hg.addColorStop(0, own ? '#5f3844' : '#3d577e');
    hg.addColorStop(0.42, own ? '#3c2632' : '#263b5b');
    hg.addColorStop(1, own ? '#211722' : '#15243b');
    g.fillStyle = hg; g.fill();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.stroke();
    // metallic specular sheen clipped to the tile face
    g.save(); hexPath(cx, cy, Ri - 1); g.clip();
    const spec = g.createLinearGradient(cx - Ri, cy - Ri, cx + Ri, cy + Ri);
    spec.addColorStop(0, 'rgba(255,255,255,.22)'); spec.addColorStop(0.22, 'rgba(255,255,255,.07)');
    spec.addColorStop(0.42, 'rgba(255,255,255,0)'); spec.addColorStop(0.62, 'rgba(255,255,255,.02)');
    spec.addColorStop(0.8, `rgba(${tint[0]},${tint[1]},${tint[2]},.12)`); spec.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = spec; g.fillRect(cx - Ri, cy - Ri, Ri * 2, Ri * 2);
    const glow = g.createRadialGradient(cx, cy - Ri * 0.25, 2, cx, cy, Ri * 1.05);
    glow.addColorStop(0, `rgba(${tint[0]},${tint[1]},${tint[2]},.22)`); glow.addColorStop(0.7, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(cx - Ri, cy - Ri, Ri * 2, Ri * 2);
    g.restore();
    hexPath(cx, cy, Ri - 4); g.strokeStyle = `rgba(255,255,255,.14)`; g.lineWidth = 2; g.stroke();
    hexPath(cx, cy, Ri - 8); g.strokeStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},.20)`; g.lineWidth = 2; g.stroke();
    if (L.tiles) {
      g.fillStyle = 'rgba(238,226,198,.60)'; g.font = `700 ${Math.round(0.15 * sx)}px Segoe UI, system-ui, sans-serif`; g.textAlign = 'center';
      g.fillText((own ? 'Đ' : 'X') + tileNumber(col, r), cx, cy + R * 0.70);
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
const floorMat = new THREE.MeshBasicMaterial({ map: buildFloor(), side: THREE.DoubleSide, transparent: true, depthWrite: false });
const floor = flat(new THREE.PlaneGeometry(PW, PH), floorMat); floor.position.set(CX, 0, CZ); floor.renderOrder = -10; root.add(floor);   // vẽ sàn trước mọi vật trong suốt (không thì sắp theo khoảng cách → sàn đè lên đạn ở nửa sân xa camera)
function rebuildFloor() { floorMat.map.dispose(); floorMat.map = buildFloor(); floorMat.needsUpdate = true; }

// ---------------- pool đối tượng 3D (tạo khi cần, xóa khi không còn dùng) ----------------
const pool = new Map();
let usedKeys = new Set();
function obj(key, make) {
  usedKeys.add(key);
  let o = pool.get(key); if (!o) { o = make(); o.userData.key = key; pool.set(key, o); root.add(o); }
  o.visible = true; return o;
}
function sweepPool() {
  for (const [k, o] of pool) if (!usedKeys.has(k)) { root.remove(o); o.traverse(m => { if (m.material) { (m.material.map && m.userData.ownMap) && m.material.map.dispose(); m.material.dispose(); }
    if (m.geometry && m.userData.ownGeo) m.geometry.dispose(); }); pool.delete(k); }
  usedKeys = new Set();
}

// ---------------- icon tướng (texture tròn, viền màu đội) ----------------
const imgCache = new Map();
function img(src) { if (!src) return null; let i = imgCache.get(src); if (!i) { i = new Image(); i.src = src; imgCache.set(src, i); } return i; }
const texCache = new Map();
function unitTexture(name, cost) {
  const key = name + '|' + cost; if (texCache.has(key)) return texCache.get(key);
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  const cx = S / 2, cy = S / 2, R = 118;
  const rings = {
    1: ['#f3f6fb', '#a7b4c7', '#3a4556'],
    2: ['#c5f8d8', '#4ade80', '#145230'],
    3: ['#c3e1ff', '#4d9cff', '#14346b'],
    4: ['#ead4ff', '#b779ff', '#472575'],
    5: ['#ffeda9', '#f5c451', '#795312'],
  };
  const pal = rings[cost] || rings[1];
  const paint = im => {
    g.clearRect(0, 0, S, S);
    // outer dark rim
    g.beginPath(); g.arc(cx, cy, R + 3, 0, Math.PI * 2); g.fillStyle = 'rgba(4,7,12,.92)'; g.fill();
    // metallic cost-colored ring
    const rim = g.createLinearGradient(0, 0, S, S);
    rim.addColorStop(0, pal[0]); rim.addColorStop(0.38, pal[1]); rim.addColorStop(0.72, pal[2]); rim.addColorStop(1, pal[0]);
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = rim; g.fill();
    g.strokeStyle = 'rgba(5,8,13,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - 1, 0, Math.PI * 2); g.stroke();
    // dark inner bezel
    g.beginPath(); g.arc(cx, cy, R - 13, 0, Math.PI * 2); g.fillStyle = '#070b12'; g.fill();
    // portrait
    const R3 = R - 19;
    g.save(); g.beginPath(); g.arc(cx, cy, R3, 0, Math.PI * 2); g.clip();
    if (im && im.complete && im.naturalWidth) {
      const iw = im.naturalWidth, ih = im.naturalHeight, side = R3 * 2;
      const scale = Math.max(side / iw, side / ih), dw = iw * scale, dh = ih * scale;
      g.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      g.fillStyle = '#243149'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#eef4ff'; g.font = '800 78px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(name.replace(/[^A-Za-z]/g, '').slice(0, 2), cx, cy + 4);
    }
    const gloss = g.createLinearGradient(0, 0, 0, S);
    gloss.addColorStop(0, 'rgba(255,255,255,.18)'); gloss.addColorStop(0.26, 'rgba(255,255,255,0)');
    gloss.addColorStop(0.74, 'rgba(0,0,0,0)'); gloss.addColorStop(1, 'rgba(0,0,0,.28)');
    g.fillStyle = gloss; g.fillRect(0, 0, S, S);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R3, 0, Math.PI * 2); g.stroke();
    tex.needsUpdate = true;
  };
  const im = img(iconOf(name));
  paint(im); if (im && !im.complete) im.addEventListener('load', () => paint(im), { once: true });
  texCache.set(key, tex); return tex;
}

// ---------------- tra cứu bản ghi theo thời gian ----------------
const fIdx = t => clamp(Math.floor(t / rec.dt + 1e-6), 0, rec.frames.length - 1);
function uAt(uid, i) {
  const fr = rec.frames[i], a = fr.u[uid]; if (a) return a;
  const m = rec.units[uid]; return m.deadAt != null && m.deadAt <= fr.t + 1e-9 ? m.final : null;
}
// trạng thái nội suy (vị trí) tại thời điểm t
function uLerp(uid, t) {
  const i = fIdx(t), a = uAt(uid, i); if (!a) return null;
  const b = i + 1 < rec.frames.length ? uAt(uid, i + 1) || a : a, k = clamp(t / rec.dt - i, 0, 1);
  return { x: lerp(a[F.X], b[F.X], k), y: lerp(a[F.Y], b[F.Y], k), a };
}
const STATE_IDX = Object.fromEntries(REC_STATES.map((s, i) => [s, i]));
const isDeadArr = a => a[F.STATE] === STATE_IDX.DEAD;
const champ = name => SET_DATA.champions[name] || {};
const iconOf = name => ICONS.champions[name] || SUMMON_ICONS[name];
const isMelee = uid => ((champ(rec.units[uid].name).stats || {}).range || 1) <= 1;
const LOC = locale || {};
const itName = n => LOC.itemName?.[n] || n;
const abName = n => LOC.abilityName?.[n] || (champ(n).ability || {}).name || '';
const abDesc = n => LOC.abilityDesc?.[n] || (champ(n).ability || {}).desc || '';
const unitLabel = m => (m && LOC.championName?.[m.name]) || (m && m.label) || '';

// ---------------- vẽ 3D theo thời gian T ----------------
const tmpV = new THREE.Vector3();
function setOpacity(o, v) { o.material.opacity = v; }
function drawUnits3D(t) {
  const i = fIdx(t);
  for (const uid in rec.units) {
    const m = rec.units[uid], p = uLerp(uid, t); if (!p) continue;
    const a = p.a, dead = isDeadArr(a), since = dead ? t - m.deadAt : 0;
    if (dead && since > 0.6) continue;
    const g = obj('u' + uid, () => {
      const grp = new THREE.Group();
      const cost = m.cost || (SET_DATA.champions[m.name] && SET_DATA.champions[m.name].cost) || 1;
      const shadow = flat(G.disc, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
      shadow.scale.setScalar(0.36); shadow.position.y = 0.006; grp.add(shadow);
      const ring = flat(G.ring, matBasic(TEAM_COL[m.team], 0.8, false)); ring.scale.setScalar(0.42); ring.position.y = 0.01; grp.add(ring);
      const sel = flat(G.thinRing, matBasic(0xf0c24b, 0, false)); sel.scale.setScalar(0.47); sel.position.y = 0.012; grp.add(sel);
      const cast = flat(G.ring, matBasic(0xffc94a, 0)); cast.scale.setScalar(0.51); cast.position.y = 0.014; grp.add(cast);
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: unitTexture(m.name, cost), transparent: true, depthWrite: false }));
      spr.scale.setScalar(m.summon ? 0.64 : 0.9); spr.position.y = m.summon ? 0.34 : 0.46; spr.renderOrder = 2; grp.add(spr);
      grp.userData.parts = { shadow, ring, sel, cast, spr };
      return grp;
    });
    const P = g.userData.parts;
    g.position.set(p.x, 0, p.y);
    const fade = dead ? Math.max(0, 1 - since / 0.6) : 1;
    const untarget = a[F.FLAGS] & REC_FLAGS.untargetable;
    P.spr.material.opacity = fade * (untarget ? 0.38 : 1);
    P.spr.material.color.set(dead ? 0x777777 : 0xffffff);
    P.ring.material.opacity = 0.42 * fade; P.shadow.material.opacity = 0.42 * fade;
    P.sel.material.opacity = +uid === selected ? 0.95 : +uid === hoverUid ? 0.4 : 0;
    const casting = a[F.STATE] === STATE_IDX.CASTING && !dead;
    P.cast.material.opacity = casting ? 0.35 + 0.25 * Math.sin(t * 18) : 0;
    P.cast.scale.setScalar(casting ? 0.51 + 0.04 * Math.sin(t * 9) : 0.51);
    // nảy nhẹ khi bị khống chế
    P.spr.position.y = (m.summon ? 0.34 : 0.46) + ((a[F.FLAGS] & REC_FLAGS.stun) && !dead ? 0.04 * Math.abs(Math.sin(t * 10)) : 0);
    // vệt lướt: từ đầu cú lướt tới vị trí hiện tại
    if (!dead && a[F.STATE] === STATE_IDX.DASH && L.fx) {
      let j = i; while (j > 0 && (uAt(uid, j - 1) || [])[F.STATE] === STATE_IDX.DASH) j--;
      const s0 = uAt(uid, Math.max(0, j - 1)) || a;
      ribbon('dash' + uid, s0[F.X], s0[F.Y], p.x, p.y, 0.34, TEAM_COL[m.team], 0.35, 0.02);
    }
  }
}
// dải phẳng trên sàn từ (x0,y0) → (x1,y1), rộng w
function ribbon(key, x0, y0, x1, y1, w, color, op, h = 0.015) {
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1e-3) return null;
  const m = obj(key, () => flat(G.plane, matBasic(color, op)));
  m.material.color.set(color); m.material.opacity = op;
  m.scale.set(len, w, 1); m.position.set((x0 + x1) / 2, h, (y0 + y1) / 2); m.rotation.y = -Math.atan2(y1 - y0, x1 - x0);
  return m;
}
// ống (tia) nối 2 điểm 3D
function tube(key, a, b, r, color, op) {
  const d = tmpV.copy(b).sub(a), len = d.length(); if (len < 1e-3) return null;
  const m = obj(key, () => new THREE.Mesh(G.cyl, matBasic(color, op)));
  m.material.color.set(color); m.material.opacity = op;
  m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(Y_AXIS, d.normalize());
  return m;
}
// đĩa rìu Draven (dùng chung: vòng xoáy đứng yên + đĩa đang bay): tâm (cx,cy), góc quay rot, bán kính r, độ mờ fe, n lưỡi
function drawAxeDisc(key, cx, cy, rot, r, fe, n = 3) {
        const H = 0.3, face = obj(key + 'f', () => flat(G.disc, matBasic('#2a1a10', 1, false))); face.position.set(cx, H - 0.01, cy); face.scale.setScalar(0.62 * r); face.renderOrder = 5; face.material.opacity = 0.4 * fe;
        const rim = obj(key + 'm', () => { const me = flat(new THREE.RingGeometry(0.56, 0.68, 40), matBasic('#ffc94a', 1)); me.userData.ownGeo = true; return me; });
        rim.position.set(cx, H, cy); rim.renderOrder = 6; rim.scale.setScalar(r); rim.material.opacity = 0.95 * fe;
        for (let j = 0; j < n; j++) {
          const a0 = rot + j * Math.PI * 2 / n;
          const b = obj(key + 'b' + j, () => { const me = flat(new THREE.RingGeometry(0.66, 1.15, 16, 1, 0, 0.55), matBasic('#fff4d6', 1)); me.userData.ownGeo = true; return me; });
          b.position.set(cx, H + 0.01, cy); b.renderOrder = 7; b.rotation.z = a0; b.scale.setScalar(r); b.material.opacity = 0.95 * fe;
          const tr = obj(key + 't' + j, () => { const me = flat(new THREE.RingGeometry(0.95, 1.12, 24, 1, 0, 1.4), matBasic('#ffc94a', 1)); me.userData.ownGeo = true; return me; });
          tr.position.set(cx, H - 0.005, cy); tr.rotation.z = a0 - 1.4; tr.scale.setScalar(r); tr.material.opacity = 0.45 * fe;
        }
        const hub = obj(key + 'c', () => flat(G.disc, matBasic('#ffffff', 1))); hub.position.set(cx, H + 0.02, cy); hub.scale.setScalar(0.1 * r); hub.material.opacity = 0.9 * fe;
}
function drawProjectiles(t) {
  const i = fIdx(t), fr = rec.frames[i], nx = rec.frames[Math.min(i + 1, rec.frames.length - 1)], k = clamp(t / rec.dt - i, 0, 1);
  const nextPos = new Map(nx.p.map(q => [q[0], q])), hAtk = 0.55;
  for (const q of fr.p) {
    const pr = rec.proj[q[0]], n = nextPos.get(q[0]) || q, x = lerp(q[1], n[1], k), y = lerp(q[2], n[2], k);
    // UI kỹ năng: chỉ đạn của tướng đang chọn (gồm cả đạn đánh thường của nó); chưa chọn ai → chỉ đạn kỹ năng
    if (L.skill && (!skillFocus(pr.from) || (selected == null && pr.kind !== 'line' && pr.color !== 'skill' && !pr.style))) continue;
    const team = pr.team ?? 0;
    if (pr.kind === 'line') {
      const col = pr.style === 'web' ? FXC.web : pr.style === 'paddle' ? FXC.arcane : FXC.gold;
      if (fxOn()) ribbon('pl' + q[0], pr.origin.x, pr.origin.y, x, y, pr.width * 2, col, 0.16, 0.02);   // dải = bề rộng trúng
      const head = obj('ph' + q[0], () => new THREE.Mesh(G.sphere, matBasic(col, 1)));
      head.scale.setScalar(pr.style === 'paddle' ? 0.16 : 0.13); head.position.set(x, hAtk, y);
      const tail = obj('pt' + q[0], () => new THREE.Mesh(G.cyl, matBasic(col, 0.5)));
      const back = V(x - pr.dir.x * 0.7, y - pr.dir.y * 0.7, hAtk);
      const d = tmpV.copy(V(x, y, hAtk)).sub(back); tail.position.copy(back).addScaledVector(d, 0.5); tail.scale.set(0.05, d.length(), 0.05);
      tail.quaternion.setFromUnitVectors(Y_AXIS, d.normalize());
      continue;
    }
    // đĩa rìu Draven bay: vẽ nguyên đĩa xoay (giống vòng xoáy) thay vì viên đạn
    if (pr.style === 'disc') { drawAxeDisc('pd' + q[0], x, y, t * 2.2 * Math.PI * 2, 0.7, 1); continue; }
    const skill = pr.color === 'skill', st = PSTYLE[pr.style] || (skill ? { col: FXC.gold, size: 0.1, tail: 0.03 } : { col: TEAM_COL[team], size: 0.065, tail: 0.025 });
    const pf = rec.frames[Math.max(0, i - 3)].p.find(z => z[0] === q[0]);     // đuôi: vị trí 3 tick trước
    const nOff = st.spread || 1, px0 = pf ? pf[1] : x, py0 = pf ? pf[2] : y, dl = Math.hypot(x - px0, y - py0) || 1;
    for (let k = 0; k < nOff; k++) {         // nhiều viên (mưa tên, shotgun): tỏa ngang hướng bay
      const off = (k - (nOff - 1) / 2) * 0.12, ox = -(y - py0) / dl * off, oy = (x - px0) / dl * off;
      const head = obj('ph' + q[0] + '_' + k, () => new THREE.Mesh(G.sphere, matBasic(st.col, 1)));
      head.scale.setScalar(st.size); head.position.set(x + ox, hAtk, y + oy);
      if (pf) tube('pt' + q[0] + '_' + k, V(px0 + ox, py0 + oy, hAtk), V(x + ox, y + oy, hAtk), st.tail, st.col, 0.45);
    }
  }
}

// ---------------- UI KỸ NĂNG CHUNG (mọi tướng) — suy ra từ bản ghi trận, không đổi kết quả mô phỏng ----------------
// • sát thương kỹ năng tầm xa không có đạn ghi sẵn → vệt sáng bay từ tướng tới mục tiêu, chạm đúng lúc gây sát thương
// • mỗi lần trúng: vòng loé dưới mục tiêu (màu theo loại sát thương)
// • trạng thái do tướng gây ra (choáng / làm chậm / buff…): vòng dưới chân mục tiêu, cung còn lại = thời gian còn lại, kèm tên
// • khiên do tướng tạo: bong bóng xanh quanh người nhận tới khi khiên hết
const SKILL_COL = { physical: '#ff9a3c', magic: '#74b4ff', true: '#ffffff', cc: '#c77dff', buff: '#ffd34a', debuff: '#ff7a59', shield: '#6fe3ff', heal: '#5fe08f' };
let projEndsCache = null;
function projEnds() {             // đạn thật đã ghi: (nguồn → các thời điểm chạm) để không vẽ trùng vệt bay
  if (projEndsCache && projEndsCache.rec === rec) return projEndsCache.m;
  const m = new Map(); for (const p of Object.values(rec.proj)) { if (p.from == null) continue; (m.get(p.from) || m.set(p.from, []).get(p.from)).push(p.t1); }
  projEndsCache = { rec, m }; return m;
}
const unitDead = (uid, t) => { const u = rec.units[uid]; return !u || (u.deadAt != null && t >= u.deadAt); };
function activeSkillStatuses(t) {       // trạng thái còn hiệu lực do tướng đang tập trung gây ra: Map tgt → [{name, t0, t1, kind}]
  const out = new Map(), last = new Map();
  for (let k = evFrom(t - 20); k < rec.ev.length && rec.ev[k].t <= t; k++) { const e = rec.ev[k];
    if (e.k !== 'st' || !e.dur || !skillFocus(e.src)) continue;
    last.set(e.tgt + '|' + e.name, e); }
  for (const e of last.values()) {
    if (t > e.t + e.dur || unitDead(e.tgt, t)) continue;
    const kind = e.cc ? 'cc' : rec.units[e.tgt]?.team === rec.units[e.src]?.team ? 'buff' : 'debuff';
    (out.get(e.tgt) || out.set(e.tgt, []).get(e.tgt)).push({ name: e.name, t0: e.t, t1: e.t + e.dur, kind });
  }
  return out;
}
function drawSkillUI(t) {
  if (!L.skill) return;
  const pe = projEnds(), hAtk = 0.55;
  for (let k = evFrom(t - 1); k < rec.ev.length && rec.ev[k].t <= t + 0.3; k++) { const e = rec.ev[k];
    if (e.k === 'dmg' && e.ab && !e.dot && e.src != null && e.src !== e.tgt && skillFocus(e.src)) {
      const col = SKILL_COL[e.type] || SKILL_COL.magic;
      // vệt bay (0.25s trước khi chạm), chỉ khi tầm xa và không có đạn thật chạm cùng lúc
      if (t >= e.t - 0.25 && t <= e.t) {
        const a = uLerp(e.src, e.t - 0.25), b = uLerp(e.tgt, t), ends = pe.get(e.src) || [];
        if (a && b && Math.hypot(b.x - a.x, b.y - a.y) > 1.3 && !ends.some(x => Math.abs(x - e.t) < 0.06)) {
          const f = clamp((t - (e.t - 0.25)) / 0.25, 0, 1), x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f);
          const f0 = Math.max(0, f - 0.35), x0 = lerp(a.x, b.x, f0), y0 = lerp(a.y, b.y, f0);
          const hd = obj('sk' + k, () => new THREE.Mesh(G.sphere, matBasic(col, 1))); hd.scale.setScalar(0.1); hd.position.set(x, hAtk, y);
          ribbon('skt' + k, x0, y0, x, y, 0.09, col, 0.55, hAtk);
        }
      }
      // vòng loé khi trúng
      if (t >= e.t && t <= e.t + 0.35) { const p = uLerp(e.tgt, t); if (p) { const age = (t - e.t) / 0.35;
        const m = obj('skh' + k, () => flat(G.ring, matBasic(col, 1))); m.position.set(p.x, 0.05, p.y); m.scale.setScalar(0.35 + 0.3 * age); m.material.opacity = 0.9 * (1 - age); } }
    }
    // khiên do tướng tạo: bong bóng tới khi khiên hết (giá trị khiên trong frame về 0) hoặc hết thời gian
    if (e.k === 'shield' && e.src != null && skillFocus(e.src) && t >= e.t && t <= e.t + (e.dur || 4)) {
      const p = uLerp(e.tgt, t); if (p && p.a[F.SHIELD] > 0.5) {
        const m = obj('sks' + k, () => new THREE.Mesh(G.sphere, matBasic(SKILL_COL.shield, 1)));
        m.scale.setScalar(0.42 + 0.02 * Math.sin(t * 8)); m.position.set(p.x, 0.42, p.y); m.material.opacity = 0.16;
        const r = obj('sksr' + k, () => flat(G.ring, matBasic(SKILL_COL.shield, 1))); r.position.set(p.x, 0.06, p.y); r.scale.setScalar(0.5); r.material.opacity = 0.8;
      }
    }
  }
  // vòng trạng thái: cung còn lại = thời gian còn lại
  for (const [tgt, list] of activeSkillStatuses(t)) { const p = uLerp(tgt, t); if (!p) continue;
    list.forEach((st, j) => { const rem = clamp((st.t1 - t) / Math.max(1e-3, st.t1 - st.t0), 0, 1), key = 'sst' + tgt + '_' + j;
      const m = obj(key, () => { const me = flat(new THREE.RingGeometry(0.86, 1, 40, 1, 0, Math.PI * 2), matBasic(SKILL_COL[st.kind], 1)); me.userData.ownGeo = true; return me; });
      m.geometry.dispose(); m.geometry = new THREE.RingGeometry(0.86, 1, 40, 1, Math.PI / 2, Math.max(0.02, Math.PI * 2 * rem));
      m.material.color.set(SKILL_COL[st.kind]); m.position.set(p.x, 0.035 + 0.003 * j, p.y); m.scale.setScalar(0.5 + 0.09 * j); m.material.opacity = 0.9; });
  }
}
// tên trạng thái + giây còn lại dưới chân mục tiêu (chữ 2D)
function drawSkillStatusLabels(t) {
  for (const [tgt, list] of activeSkillStatuses(t)) { const p = uLerp(tgt, t); if (!p) continue;
    const s = ppu(p.x, p.y, 0.6), h = project(p.x, p.y, 0), fs = clamp(s * 0.1, 9, 13);
    hctx.font = `700 ${fs}px ${FONT}`; hctx.textAlign = 'center'; hctx.lineWidth = 3; hctx.strokeStyle = 'rgba(0,0,0,.85)';
    list.slice(0, 3).forEach((st, j) => { const txt = `${CC_VI[st.name] || st.name} ${Math.max(0, st.t1 - t).toFixed(1)}s`, y = h.y + s * 0.1 + j * (fs + 2);
      hctx.strokeText(txt, h.x, y); hctx.fillStyle = SKILL_COL[st.kind]; hctx.fillText(txt, h.x, y); });
  }
}
// hiệu ứng: bản ghi rec.fx (A.fx của file tướng + vfx engine)
function fxPos(f, which) {          // vị trí điểm của fx: bám theo tướng nếu có uid
  const uid = f[which === 'a' ? 'a' : 'b'];
  if (uid != null) { const p = uLerp(uid, T); if (p) return p; }
  return which === 'a' ? f.from : f.to;
}
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function drawFx(t) {
  if (!fxOn()) return;
  rec.fx.forEach((f, idx) => {
    if (t < f.t0 || t > f.t1) return;
    if (L.skill && !skillFocus(f.src)) return;
    const dur = Math.max(1e-3, f.t1 - f.t0), age = isFinite(f.ttl) ? (t - f.t0) / dur : 0, fade = isFinite(f.ttl) ? 1 - age : 1;
    const col = FXC[f.color] || FXC.skill, key = 'fx' + idx;
    switch (f.kind) {
      case 'hexes': f.tiles.forEach((tl, j) => {
        const p = Hex.pos(tl.col, tl.row), inn = Math.min(1, age * 6), al = (f.alpha ?? 1) * (f.hold ? 1 : fade);   // hold: không mờ dần
        const m = obj(key + 'h' + j, () => flat(G.hex, matBasic(col, 0))); m.position.set(p.x, 0.02, p.y); m.material.opacity = 0.42 * (f.hold ? 1 : inn) * al;
        const o = obj(key + 'o' + j, () => { const l = new THREE.LineLoop(G.hexLine, new THREE.LineBasicMaterial({ color: col, transparent: true, depthWrite: false }));
          l.rotation.x = Math.PI / 2; return l; });
        o.position.set(p.x, 0.025, p.y); o.material.opacity = 0.9 * al; }); break;
      case 'burst': {
        const m = obj(key, () => flat(G.ring, matBasic(col, 1))), r = f.radius * (0.25 + 0.75 * Math.sqrt(age));
        m.position.set(f.center.x, 0.03, f.center.y); m.scale.setScalar(Math.max(0.01, r)); m.material.opacity = 0.9 * fade;
        const d = obj(key + 'd', () => flat(G.disc, matBasic(col, 1))); d.position.set(f.center.x, 0.022, f.center.y); d.scale.setScalar(Math.max(0.01, r)); d.material.opacity = 0.22 * fade;
        break; }
      case 'circle': {
        const d = obj(key, () => flat(G.disc, matBasic(col, 1))); d.position.set(f.center.x, 0.022, f.center.y); d.scale.setScalar(f.radius); d.material.opacity = 0.3 * fade; break; }
      case 'cone': {
        const m = obj(key, () => { const me = flat(new THREE.CircleGeometry(1, 32, f.dir - f.half, 2 * f.half), matBasic(col, 1)); me.userData.ownGeo = true; return me; });
        m.position.set(f.origin.x, 0.025, f.origin.y); m.scale.setScalar(f.range); m.material.opacity = 0.38 * fade; break; }
      case 'line': ribbon(key, f.from.x, f.from.y, f.to.x, f.to.y, Math.max(0.12, f.width * 2), col, 0.35 * fade, 0.025); break;
      case 'tether': case 'beam': {
        const a = fxPos(f, 'a'), b = fxPos(f, 'b'), h = 0.5;
        if ((a.a && isDeadArr(a.a)) || (b.a && isDeadArr(b.a))) break;      // tia bám tướng: 1 đầu đã chết → tắt
        if (f.style === 'zap') {
          const line = obj(key, () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 8), 3));
            const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); l.userData.ownGeo = true; return l; });
          const pos = line.geometry.attributes.position, seed = Math.floor(t * 30) + idx * 7;
          for (let j = 0; j < 8; j++) { const k = j / 7, jit = j === 0 || j === 7 ? 0 : (hash(seed + j) - 0.5) * 0.25;
            pos.setXYZ(j, lerp(a.x, b.x, k) + jit, h + (hash(seed + j + 50) - 0.5) * 0.2, lerp(a.y, b.y, k) - jit); }
          pos.needsUpdate = true; line.material.opacity = fade;
          tube(key + 'c', V(a.x, a.y, h), V(b.x, b.y, h), 0.03, col, 0.35 * fade);
        } else tube(key, V(a.x, a.y, f.kind === 'tether' ? 0.3 : h), V(b.x, b.y, f.kind === 'tether' ? 0.3 : h), (f.width || 0.06) / 2, col, (f.kind === 'tether' ? 0.5 : 0.75) * fade);
        break; }
      case 'slash': {
        const at = f.unit != null ? (uLerp(f.unit, t) || f.at) : f.at, dir = Math.atan2(at.y - f.from.y, at.x - f.from.x);
        const sweep = Math.PI * 0.9 * Math.min(1, age * 3);
        const m = obj(key, () => { const me = flat(new THREE.RingGeometry(0.78, 1, 24, 1, 0, 1), matBasic(col, 1)); me.userData.ownGeo = true; return me; });
        m.geometry.dispose(); m.geometry = new THREE.RingGeometry(0.72, 1, 24, 1, dir + Math.PI - sweep / 2, Math.max(0.01, sweep));
        m.position.set(at.x, 0.35 + 0.15 * age, at.y); m.scale.setScalar(f.size || 0.45); m.material.opacity = 0.95 * fade; break; }
      case 'aura': {
        const p = uLerp(f.unit, t); if (!p || isDeadArr(p.a)) break;
        const m = obj(key, () => flat(G.thinRing, matBasic(col, 1)));
        m.position.set(p.x, 0.03, p.y); m.scale.setScalar(f.radius * (1 + 0.06 * Math.sin(t * 6 + idx))); m.material.opacity = 0.7 * fade;
        const d = obj(key + 'd', () => flat(G.disc, matBasic(col, 1))); d.position.set(p.x, 0.018, p.y); d.scale.setScalar(f.radius); d.material.opacity = 0.1 * fade;
        for (let j = 0; j < (f.orbs || 0); j++) { const an = t * 3 + j * Math.PI * 2 / f.orbs;
          const o = obj(key + 'b' + j, () => new THREE.Mesh(G.sphere, matBasic(col, 1))); o.scale.setScalar(0.06);
          o.position.set(p.x + Math.cos(an) * f.radius * 0.9, 0.55 + 0.08 * Math.sin(an * 2), p.y + Math.sin(an) * f.radius * 0.9); o.material.opacity = fade; }
        break; }
      case 'rain': {
        for (let j = 0; j < f.count; j++) {
          const tl = f.tiles[j % f.tiles.length], p = Hex.pos(tl.col, tl.row), ox = (hash(idx * 31 + j) - 0.5) * 0.6, oy = (hash(idx * 17 + j) - 0.5) * 0.5;
          const delay = hash(idx + j * 3) * 0.35, k = clamp((age - delay) / 0.45, 0, 1); if (k <= 0) continue;
          const yTop = 3.2 * (1 - k), x = p.x + ox, y = p.y + oy;
          tube(key + 'r' + j, V(x - 0.25, y, yTop + 0.5), V(x, y, yTop), 0.018, col, 0.9 * (1 - Math.max(0, age - 0.8) / 0.2));
        } break; }
      case 'spin': {                      // vật xoay tại chỗ (đĩa rìu Draven): lưỡi quay + vùng ô bị cắt nhấp nháy theo nhịp sát thương
        const age2 = t - f.t0, rot = age2 * (f.rps ?? 2.2) * Math.PI * 2, n = f.blades ?? 3, fe = isFinite(f.ttl) ? Math.min(1, (f.t1 - t) / 0.25) : 1;
        const pulse = f.tick ? Math.max(0, 1 - ((age2 % f.tick) / f.tick) * 3) : 0, r = f.radius ?? 1;
        if (f.tiles) f.tiles.forEach((tl, j) => { const p = Hex.pos(tl.col, tl.row);
          const m = obj(key + 'h' + j, () => flat(G.hex, matBasic(col, 0))); m.position.set(p.x, 0.02, p.y); m.material.opacity = (0.06 + 0.3 * pulse) * fe;
          const o = obj(key + 'o' + j, () => { const l = new THREE.LineLoop(G.hexLine, new THREE.LineBasicMaterial({ color: col, transparent: true, depthWrite: false })); l.rotation.x = Math.PI / 2; return l; });
          o.position.set(p.x, 0.025, p.y); o.material.opacity = (0.55 + 0.45 * pulse) * fe; });
        // đĩa rìu: mặt đĩa tối + viền vàng, n lưỡi rìu hình lưỡi liềm ở mép quay tròn, vệt mờ phía sau mỗi lưỡi
        drawAxeDisc(key, f.center.x, f.center.y, rot, r, fe, n);
        const ring = obj(key + 'r', () => flat(G.ring, matBasic(col, 1))); ring.position.set(f.center.x, 0.03, f.center.y); ring.scale.setScalar(r * (1 + 0.15 * pulse)); ring.material.opacity = (0.4 + 0.5 * pulse) * fe;
        break; }
      case 'transform': {
        const p = uLerp(f.unit, t); if (!p) break;
        const m = obj(key, () => new THREE.Mesh(G.cyl, matBasic(col, 1)));
        m.position.set(p.x, 0.9 * (0.5 + age), p.y); m.scale.set(0.42 * (1 - age * 0.4), 1.8 * (0.5 + age), 0.42 * (1 - age * 0.4)); m.material.opacity = 0.35 * fade; break; }
    }
  });
}
// đánh thường trúng: cận chiến = vết chém nhỏ, đánh xa = tia lửa nhỏ
function drawHits(t) {
  if (!L.fx || L.skill) return;            // UI kỹ năng: ẩn vệt đòn đánh thường
  for (let k = evFrom(t - 0.2); k < rec.ev.length && rec.ev[k].t <= t; k++) {
    const e = rec.ev[k]; if (e.k !== 'hit' || e.tgt == null) continue;
    const age = (t - e.t) / 0.2, p = uLerp(e.tgt, t); if (!p) continue;
    if (isMelee(e.u)) {
      const src = uLerp(e.u, t) || p, dir = Math.atan2(p.y - src.y, p.x - src.x), sweep = Math.PI * 0.7 * Math.min(1, age * 3);
      const m = obj('hit' + k, () => { const me = flat(new THREE.RingGeometry(0.8, 1, 16), matBasic('#ffffff', 1)); me.userData.ownGeo = true; return me; });
      m.geometry.dispose(); m.geometry = new THREE.RingGeometry(0.8, 1, 16, 1, dir + Math.PI - sweep / 2, Math.max(0.01, sweep));
      m.position.set(p.x, 0.45, p.y); m.scale.setScalar(0.34); m.material.opacity = 0.8 * (1 - age);
    } else {
      const m = obj('hit' + k, () => flat(G.ring, matBasic(TEAM_COL[rec.units[e.u].team], 1)));
      m.position.set(p.x, 0.04, p.y); m.scale.setScalar(0.12 + 0.2 * age); m.material.opacity = 0.8 * (1 - age);
    }
  }
}
// chỉ số sự kiện đầu tiên có t >= x (rec.ev đã theo thời gian)
function evFrom(x) { let lo = 0, hi = rec.ev.length; while (lo < hi) { const m = (lo + hi) >> 1; if (rec.ev[m].t < x) lo = m + 1; else hi = m; } return lo; }

// ---------------- HUD 2D: thanh máu, số, chữ ----------------
let SW = 1, SH = 1;
function project(x, y, h) { tmpV.set(x - CX, h, y - CZ).project(camera); return { x: (tmpV.x + 1) / 2 * SW, y: (1 - tmpV.y) / 2 * SH, z: tmpV.z }; }
function ppu(x, y, h) { const a = project(x, y, h), b = project(x + 0.5, y, h); return Math.hypot(b.x - a.x, b.y - a.y) * 2; }   // pixel / 1 ô
const hudUnits = [];         // vị trí màn hình để bấm/chọn
function rr(x, y, w, h, r) { hctx.beginPath(); hctx.roundRect(x, y, w, h, r); }
function drawHud(t) {
  const r = stage.getBoundingClientRect(); SW = r.width; SH = r.height;
  hctx.clearRect(0, 0, SW, SH); hudUnits.length = 0;
  if (!rec) return;
  const i = fIdx(t), fr = rec.frames[i];
  // đường tới mục tiêu
  if (L.targets) for (const uid in fr.u) {
    const a = uAt(uid, i); if (!a || isDeadArr(a) || a[F.TARGET] == null) continue;
    const p = uLerp(uid, t), q = uLerp(a[F.TARGET], t); if (!p || !q || isDeadArr(q.a)) continue;
    const s0 = project(p.x, p.y, 0.05), s1 = project(q.x, q.y, 0.05);
    hctx.strokeStyle = rec.units[uid].team ? 'rgba(230,103,103,.45)' : 'rgba(57,135,229,.5)'; hctx.setLineDash([5, 5]); hctx.lineWidth = 1.5;
    hctx.beginPath(); hctx.moveTo(s0.x, s0.y); hctx.lineTo(s1.x, s1.y); hctx.stroke(); hctx.setLineDash([]);
  }
  // tướng: thanh máu/mana, sao, trạng thái — sắp xa → gần để thanh gần đè lên
  const list = [];
  for (const uid in rec.units) { const p = uLerp(uid, t); if (!p || isDeadArr(p.a)) continue; list.push({ uid: +uid, p }); }
  list.sort((a, b) => a.p.y - b.p.y);
  for (const { uid, p } of list) {
    const m = rec.units[uid], a = p.a, head = project(p.x, p.y, m.summon ? 0.69 : 0.92), foot = project(p.x, p.y, 0), ctr = project(p.x, p.y, m.summon ? 0.34 : 0.46);
    const s = ppu(p.x, p.y, 0.6);
    hudUnits.push({ uid, x: ctr.x, y: ctr.y, r: s * 0.36 });
    if (!L.bars) continue;
    const W = clamp(s * 0.84, 34, 120), H = clamp(s * 0.085, 4, 10), x = head.x - W / 2, y = head.y - H - 6;
    const hp = a[F.HP], mx = a[F.MAXHP], sh = a[F.SHIELD], tot = Math.max(mx, hp + sh);
    // máu
    rr(x - 1.5, y - 1.5, W + 3, H + 3, 3); hctx.fillStyle = 'rgba(5,7,10,.85)'; hctx.fill();
    hctx.fillStyle = TEAM_COL[m.team]; hctx.fillRect(x, y, W * hp / tot, H);
    if (sh > 0) { hctx.fillStyle = '#eef2f8'; hctx.fillRect(x + W * hp / tot, y, W * sh / tot, H); }
    // vạch mỗi 300 máu
    hctx.fillStyle = 'rgba(5,7,10,.55)'; const step = 300;
    if (mx / step < 40) for (let v = step; v < tot; v += step) hctx.fillRect(x + W * v / tot - 0.5, y, 1, H * (v % 1000 ? 0.55 : 1));
    // mana (xám khi bị khóa mana)
    const mm = a[F.MAXMANA];
    if (mm > 0) { const my = y + H + 2, mh = Math.max(2, H * 0.45);
      hctx.fillStyle = 'rgba(5,7,10,.85)'; hctx.fillRect(x - 1.5, my - 1, W + 3, mh + 2);
      hctx.fillStyle = a[F.FLAGS] & REC_FLAGS.manaLock ? '#6b7486' : '#6fb6ff'; hctx.fillRect(x, my, W * clamp(a[F.MANA] / mm, 0, 1), mh); }
    // sao
    const fs = clamp(s * 0.13, 9, 15);
    hctx.font = `700 ${fs}px ${FONT}`; hctx.textAlign = 'center'; hctx.textBaseline = 'alphabetic';
    hctx.fillStyle = '#f0c24b'; hctx.strokeStyle = 'rgba(0,0,0,.8)'; hctx.lineWidth = 3;
    if (!m.summon) { const st = '★'.repeat(m.star); hctx.strokeText(st, head.x, y - 3); hctx.fillText(st, head.x, y - 3); }
    let top = y - 3 - fs;
    if (L.names) { hctx.font = `600 ${fs}px ${FONT}`; hctx.fillStyle = '#e6e9ef'; hctx.strokeText(unitLabel(m), head.x, top); hctx.fillText(unitLabel(m), head.x, top); top -= fs + 2; }
    // khống chế
    const sts = (fr.st[uid] || []).filter(x => x[3] || CC_VI[x[0]]);
    if (sts.length) {
      hctx.font = `700 ${fs * 0.85}px ${FONT}`;
      const txt = sts.slice(0, 2).map(x => (CC_VI[x[0]] || x[0]) + (x[1] > 0 ? ' ' + x[1].toFixed(1) + 's' : '')).join(' · ');
      const tw = hctx.measureText(txt).width + 10, th = fs * 1.15;
      rr(head.x - tw / 2, top - th + 3, tw, th, th / 2); hctx.fillStyle = 'rgba(120,62,18,.92)'; hctx.fill();
      hctx.fillStyle = '#ffd9b8'; hctx.fillText(txt, head.x, top - 1);
    }
    // trang bị dưới chân
    if (L.items && m.items.length) {
      const z = clamp(s * 0.28, 14, 25), y0 = foot.y + s * 0.06;
      m.items.forEach((n, j) => { const im = img(ICONS.items[n]), xx = foot.x - (m.items.length * (z + 3)) / 2 + j * (z + 3);
        rr(xx - 1, y0 - 1, z + 2, z + 2, 4); hctx.fillStyle = 'rgba(7,11,18,.9)'; hctx.fill();
        if (im && im.complete && im.naturalWidth) hctx.drawImage(im, xx, y0, z, z); else { hctx.fillStyle = '#3a4456'; hctx.fillRect(xx, y0, z, z); }
        const ic = ITEM_EDGE[(SET_ITEMS[n] || {}).category];      // Ánh sáng = vàng sáng, Tạo tác = tím
        if (ic) { hctx.save(); hctx.strokeStyle = ic; hctx.lineWidth = 2; hctx.shadowColor = ic; hctx.shadowBlur = 5;
          hctx.strokeRect(xx + 1, y0 + 1, z - 2, z - 2); hctx.restore(); }
        else { hctx.strokeStyle = 'rgba(214,176,96,.55)'; hctx.lineWidth = 1; hctx.strokeRect(xx, y0, z, z); } });
    }
  }
  drawFloatTexts(t);
}
// UI kỹ năng: thanh vận chiêu (castStart → cast) trên đầu tướng + số giây đã vận, để so thời gian tung chiêu với video
function drawCastBars(t) {
  const open = new Map();
  for (let k = evFrom(t - 6); k < rec.ev.length && rec.ev[k].t <= t; k++) { const e = rec.ev[k];
    if (e.k === 'castStart') open.set(e.u, { t0: e.t, t1: null });
    else if (e.k === 'cast' && open.has(e.u)) open.get(e.u).t1 = e.t; }
  for (const [uid, c] of open) {
    if (!skillFocus(uid)) continue;
    let t1 = c.t1; if (t1 == null) { for (let k = evFrom(t); k < rec.ev.length; k++) { const e = rec.ev[k]; if (e.k === 'cast' && e.u === uid) { t1 = e.t; break; } } }
    if (t1 == null) continue;
    const shownUntil = t1 + 0.6; if (t > shownUntil) continue;
    const p = uLerp(uid, t); if (!p) continue;
    const s = ppu(p.x, p.y, 0.6), h = project(p.x, p.y, 1.0), w = clamp(s * 0.7, 40, 110), bh = 5, x0 = h.x - w / 2, y0 = h.y - s * 0.62;
    const tot = Math.max(1e-3, t1 - c.t0), f = clamp((t - c.t0) / tot, 0, 1);
    hctx.globalAlpha = t > t1 ? 1 - (t - t1) / 0.6 : 1;
    hctx.fillStyle = 'rgba(0,0,0,.7)'; hctx.fillRect(x0 - 1, y0 - 1, w + 2, bh + 2);
    hctx.fillStyle = '#ffc94a'; hctx.fillRect(x0, y0, w * f, bh);
    hctx.font = `700 11px ${FONT}`; hctx.textAlign = 'center'; hctx.lineWidth = 3; hctx.strokeStyle = 'rgba(0,0,0,.85)';
    const txt = `cast ${Math.min(t, t1) - c.t0 >= 0 ? (Math.min(t, t1) - c.t0).toFixed(2) : '0.00'} / ${tot.toFixed(2)}s`;
    hctx.strokeText(txt, h.x, y0 - 3); hctx.fillStyle = '#ffe9b0'; hctx.fillText(txt, h.x, y0 - 3);
  }
  hctx.globalAlpha = 1;
}
// số sát thương / hồi máu / chữ kỹ năng nổi lên
function drawFloatTexts(t) {
  if (L.skill) { drawCastBars(t); drawSkillStatusLabels(t); }
  if (L.nums || L.skill) {
    // số trên cùng 1 mục tiêu ra gần nhau (< 0.3s) → xếp tầng lên trên, so le trái/phải
    const k0 = evFrom(t - 1.2), slots = new Map();
    for (let k = k0; k < rec.ev.length && rec.ev[k].t <= t; k++) {
      const e = rec.ev[k]; if ((e.k !== 'dmg' && e.k !== 'heal') || e.tgt == null) continue;
      if (L.skill && ((e.k === 'dmg' && !e.ab) || !skillFocus(e.src))) continue;   // UI kỹ năng: chỉ số của kỹ năng
      const v = Math.floor(e.v + 1e-9); if (v < 1) continue;
      const prev = slots.get(e.tgt), slot = prev && e.t - prev.t < 0.3 ? prev.slot + 1 : 0;
      slots.set(e.tgt, { t: prev && slot ? prev.t : e.t, slot });
      if (e.t < t - 0.9) continue;
      const p = uLerp(e.tgt, t); if (!p) continue;
      const age = (t - e.t) / 0.9, s = ppu(p.x, p.y, 0.6), h = project(p.x, p.y, 1.0) ;
      h.y -= (slot % 4) * clamp(s * 0.19, 11, 24);
      const off = (slot % 2 ? 1 : -1) * Math.min(slot, 1) * s * 0.18, big = e.crit ? 1.35 : e.ab ? 1.1 : 0.92;
      const fs = clamp(s * 0.2, 11, 26) * big * (age < 0.12 ? 0.8 + age * 1.7 : 1);
      hctx.globalAlpha = age < 0.7 ? 1 : 1 - (age - 0.7) / 0.3;
      hctx.font = `${e.crit ? 800 : 700} ${fs}px ${FONT}`; hctx.textAlign = 'center';
      hctx.lineWidth = 3.5; hctx.strokeStyle = 'rgba(0,0,0,.85)';
      const col = e.k === 'heal' ? '#5fe08f' : NUM_COL[e.type] || '#fff', txt = (e.k === 'heal' ? '+' : '') + v + (e.crit ? '!' : '');
      const y = h.y - 30 - age * s * 0.55;
      hctx.strokeText(txt, h.x + off, y); hctx.fillStyle = col; hctx.fillText(txt, h.x + off, y);
    }
    hctx.globalAlpha = 1;
  }
  // tên kỹ năng lúc bắt đầu cast + chữ A.fx.text
  const items = [];
  for (let k = evFrom(t - 0.9); k < rec.ev.length && rec.ev[k].t <= t; k++) { const e = rec.ev[k];
    if (!embed && e.k === 'castStart' && (!L.skill || skillFocus(e.u))) items.push({ uid: e.u, txt: abName(rec.units[e.u].name) || 'Cast', col: '#ffc94a', age: (t - e.t) / 0.9 }); }
  if (!embed && fxOn()) for (const f of rec.fx) if (f.kind === 'text' && (!L.skill || skillFocus(f.src || f.unit)) && t >= f.t0 && t <= f.t1) items.push({ uid: f.unit, txt: f.text, col: FXC[f.color] || '#fff', age: (t - f.t0) / Math.max(0.01, f.t1 - f.t0), lift: 1 });
  const seenTxt = new Set();
  for (const it of items) {
    if (it.txt === undefined || it.txt === null) continue;
    const kTxt = it.uid + '|' + String(it.txt).toLowerCase(); if (seenTxt.has(kTxt)) continue; seenTxt.add(kTxt);   // chữ kỹ năng trùng tên kỹ năng lúc cast
    const p = uLerp(it.uid, t); if (!p) continue;
    const s = ppu(p.x, p.y, 0.6), h = project(p.x, p.y, 1.0), fs = clamp(s * 0.12, 9, 15);
    hctx.globalAlpha = it.age < 0.75 ? 1 : 1 - (it.age - 0.75) / 0.25;
    hctx.font = `italic 700 ${fs}px ${FONT}`; hctx.textAlign = 'center'; hctx.lineWidth = 3; hctx.strokeStyle = 'rgba(0,0,0,.85)';
    const y = h.y - s * (it.lift ? 0.5 : 0.36) - it.age * s * 0.12;
    hctx.strokeText(it.txt, h.x, y); hctx.fillStyle = it.col; hctx.fillText(it.txt, h.x, y);
  }
  hctx.globalAlpha = 1;
}

// ---------------- vòng lặp ----------------
let lastTs = performance.now(), lastPanel = 0;
function frame(ts) {
  if (__disposed) return;
  const dt = Math.min(0.1, (ts - lastTs) / 1000); lastTs = ts;
  if (rec && playing) {
    T += dt * +$('speed').value;
    if (T >= rec.end) {
      T = rec.end; playing = false; updatePlayBtn();
      if (embed && sampleIndexUrl && !reduceMotion) {
        clearTimeout(embedLoopTimer);
        embedLoopTimer = setTimeout(() => {
          if (__disposed || playing || !rec || T < rec.end - 1e-6) return;
          T = 0; playing = true; updatePlayBtn(); panelDirty = true;
        }, 2600);
      }
    }
  }
  if (rec) {
    usedKeys = new Set();
    drawUnits3D(T); drawProjectiles(T); drawFx(T); drawHits(T); drawSkillUI(T);
    sweepPool();
  }
  renderer.render(scene, camera);
  drawHud(T);
  if (rec) {
    updateTimeUI();
    if (!embed && (ts - lastPanel > (playing ? 150 : 0) || !playing)) {
      if (panelDirty || playing) { renderPanel(); panelDirty = false; }
      lastPanel = ts;
    }
  }
  if (!__disposed) requestAnimationFrame(frame);
}
let panelDirty = true;
function seek(t) { if (!rec) return; T = clamp(t, 0, rec.end); panelDirty = true; }

// ---------------- chạy trận ----------------
let loadStartedAt = 0;
function setBusyOverlay(title = 'Đang mô phỏng trận đấu…', detail = 'Đang tính toán combat') {
  const empty = $('empty');
  empty.hidden = false;
  empty.classList.add('busy'); empty.classList.remove('idle');
  $('emptyTitle').textContent = title;
  loadStartedAt = performance.now();
  const paint = () => { $('emptySub').textContent = `${detail} · ${((performance.now() - loadStartedAt) / 1000).toFixed(1)}s`; };
  paint();
  clearInterval(loadTicker);
  loadTicker = setInterval(paint, 100);
  $('stage').setAttribute('aria-busy', 'true');
}
function setIdleOverlay(title, sub) {
  clearInterval(loadTicker);
  const empty = $('empty');
  empty.hidden = false;
  empty.classList.remove('busy'); empty.classList.add('idle');
  $('emptyTitle').textContent = title;
  $('emptySub').textContent = sub;
  $('stage').setAttribute('aria-busy', 'false');
}
function hideOverlay() {
  clearInterval(loadTicker);
  $('empty').hidden = true;
  $('stage').setAttribute('aria-busy', 'false');
}
function activateRecord(_rec, txt, seed, { persist = true, sample = false } = {}) {
  rec = _rec;
  rec.setupText = txt;
  if (persist) store.set('tftview.setupText', txt);
  usedKeys = new Set(); sweepPool();
  T = 0; playing = !(embed && reduceMotion); selected = null; panelDirty = true; logCache = null; buildHpSeries(); stableOrder = null;
  hideOverlay(); updatePlayBtn();
  const cnt = tm => Object.values(rec.units).filter(u => u.team === tm && !u.summon).length;
  $('matchInfo').innerHTML = `${sample ? '<b>Bản mẫu</b> · ' : ''}seed <b>${seed}</b> · Xanh <b>${cnt(0)}</b> vs Đỏ <b>${cnt(1)}</b> · ${rec.winner === -1 ? 'Hòa' : '<b style="color:' + TEAM_COL[rec.winner] + '">' + TEAM_NAME[rec.winner] + ' thắng</b>'} · ${rec.end.toFixed(2)}s`;
  drawTimeline();
}
let sampleLoadToken = 0;
const sampleCache = new Map();
function configureSampleMode() {
  if (embed) $('speed').value = '2';
  const lang = document.documentElement.lang || 'vi';
  const loginUrl = sampleLoginUrl || `/${lang}/login?next=${encodeURIComponent(location.pathname)}`;
  $('btnLogin')?.remove();
  const link = document.createElement('a');
  link.id = 'btnLogin';
  link.href = loginUrl;
  link.textContent = 'Đăng nhập để mô phỏng';
  link.style.cssText = 'display:inline-flex;align-items:center;height:34px;padding:0 12px;border:1px solid rgba(255,160,125,.85);border-radius:9px;text-decoration:none;color:#160b05;font-weight:700;white-space:nowrap;background:linear-gradient(180deg,#ff8a60,#ff6b3d)';
  const top = $('top'), sp = top.querySelector('.sp');
  if (sp) top.insertBefore(link, sp); else top.appendChild(link);
  $('sampleNotice')?.remove();
  const notice = document.createElement('div');
  notice.id = 'sampleNotice';
  notice.setAttribute('role', 'status');
  notice.style.cssText = 'position:absolute;left:12px;bottom:12px;z-index:6;display:flex;flex-direction:column;gap:8px;max-width:min(680px,calc(100% - 24px));padding:10px 14px;border:1px solid rgba(255,107,61,.55);border-radius:12px;background:linear-gradient(180deg,rgba(24,33,39,.96),rgba(13,19,23,.96));box-shadow:0 12px 32px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.05);color:var(--fg);font-size:12.5px;line-height:1.45;backdrop-filter:blur(12px)';
  const badge = document.createElement('b');
  badge.textContent = 'BẢN MẪU';
  badge.style.cssText = 'flex:0 0 auto;padding:3px 8px;border-radius:999px;background:var(--gold);color:#160b05;font-size:10.5px;letter-spacing:.08em;white-space:nowrap';
  const title = document.createElement('span');
  title.id = 'sampleTitle';
  title.style.cssText = 'flex:1 1 220px;min-width:0;font-weight:700';
  const cta = document.createElement('a');
  cta.href = loginUrl;
  cta.textContent = 'Đăng nhập để tự mô phỏng →';
  cta.style.cssText = 'flex:0 0 auto;color:var(--gold);font-weight:700;text-decoration:none';
  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
  head.append(badge, title, cta);
  const pickerRow = document.createElement('div');
  pickerRow.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
  const pickerLabel = document.createElement('span');
  pickerLabel.textContent = 'Chọn cặp mẫu:';
  pickerLabel.style.cssText = 'flex:0 0 auto;color:var(--fg-2)';
  const picker = document.createElement('span');
  picker.id = 'samplePicker';
  picker.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap';
  pickerRow.append(pickerLabel, picker);
  const hint = document.createElement('span');
  hint.textContent = 'Trận minh hoạ có sẵn từ danh sách comp meta — không phải đội hình của bạn.';
  hint.style.cssText = 'color:var(--fg-2);font-size:11.5px';
  notice.append(head, pickerRow, hint);
  $('stage').appendChild(notice);
  for (const id of ['btnBuilder', 'btnSetup', 'btnShare']) {
    const el = $(id);
    if (el) { el.hidden = true; el.style.display = 'none'; }
  }
  $('setupPanel').hidden = true;
  $('sharePanel').hidden = true;
}
async function loadSample(sample) {
  const token = ++sampleLoadToken;
  if (!sample || typeof sample.url !== 'string') return false;
  $('sampleTitle').textContent = sample.title || sample.label || '';
  setBusyOverlay('Đang tải bản mẫu…', sample.title || 'Đang tải bản ghi mẫu');
  try {
    let data = sampleCache.get(sample.url);
    if (!data) {
      const res = await fetch(sample.url);
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.rec) throw new Error(payload?.error || 'Không tải được bản mẫu.');
      data = payload;
      sampleCache.set(sample.url, data);
    }
    if (token !== sampleLoadToken || __disposed) return false;
    const txt = typeof data.setup === 'string' && data.setup.trim() ? data.setup : DEMO_DEFAULT;
    $('setupText').value = txt;
    activateRecord(data.rec, txt, data.rec.seed ?? 1, { persist: false, sample: true });
    return true;
  } catch (error) {
    if (token !== sampleLoadToken || __disposed) return false;
    const message = error instanceof TypeError ? 'Không kết nối được máy chủ.' : (error instanceof Error ? error.message : String(error));
    setIdleOverlay('Không tải được bản mẫu', message);
    return false;
  }
}
async function runFromText(txt, seedOverride) {
  const { setup, opts, errors } = textToSetup(txt);
  if (!setup.filter(p => !p.plant).length) {
    if (!rec) setIdleOverlay('Chưa có trận', 'Bấm ⚔ Đội hình để chạy.');
    $('setupMsg').textContent = 'Đội hình rỗng.' + (errors.length ? '\n' + errors.join('\n') : ''); return false;
  }
  const seed = seedOverride ?? opts.seed ?? (+$('seed').value || 1);
  $('seed').value = seed;
  if (opts.traits != null) $('useTraits').checked = opts.traits;
  if (opts.critAvg != null) $('critAvg').checked = opts.critAvg;
  const t0 = performance.now();
  setBusyOverlay();
  $('setupMsg').textContent = 'Đang chạy trận…';
  const _rec = await REMOTE.record(setup, seed, { traits: $('useTraits').checked, critAvg: $('critAvg').checked, targeting: opts.targeting, hype: opts.hype, level: opts.level, collab: opts.collab, augments: opts.augments });
  if (!_rec) {
    if (rec) hideOverlay();
    else setIdleOverlay('Chưa chạy được trận', 'Bấm ⚔ Đội hình để thử lại.');
    $('setupMsg').textContent = REMOTE.lastError || 'Chưa chạy được trận.'; $('setupPanel').hidden = false; return false;
  }
  const ms = performance.now() - t0;
  $('setupMsg').textContent = (errors.length ? 'Bỏ qua: ' + errors.join('; ') + '\n' : '') + (REMOTE.lastError ? REMOTE.lastError + '\n' : '') + `Đã chạy trận (${ms.toFixed(0)} ms).`;
  activateRecord(_rec, txt, seed);
  return true;
}
$('run').onclick = async () => { if (await runFromText($('setupText').value)) $('setupPanel').hidden = true; };
// đội mẫu theo giá: tướng cùng giá xen kẽ 2 đội, cận chiến ô 22–28 (hàng trước), đánh xa ô 1–7 (hàng sau), thừa thì hàng giữa
function demoFor(cost) {
  if (+cost === 1) return DEMO_1;
  const list = Object.keys(SET_DATA.champions).filter(n => SET_DATA.champions[n].cost === +cost).sort();
  const teams = [[], []]; list.forEach((n, i) => teams[i % 2].push(n));
  const line = tm => {
    const front = [25, 24, 26, 23, 27, 22, 28, 18, 17, 19, 16, 20], back = [4, 3, 5, 2, 6, 1, 7, 11, 10, 12, 9, 13], used = new Set();
    return TEAM_NAME[tm] + ': ' + teams[tm].map(n => { const melee = ((SET_DATA.champions[n].stats || {}).range || 1) <= 1;
      const pool = melee ? front.concat(back) : back.concat(front), tile = pool.find(x => !used.has(x)); used.add(tile);
      return `${n}@${tile} 2★`; }).join(' | ');
  };
  return line(0) + '\n' + line(1);
}
$('demoCost').onchange = e => { if (e.target.value) $('setupText').value = demoFor(e.target.value); e.target.value = ''; };
$('fromSim').onclick = () => {
  try { const v = JSON.parse(localStorage.getItem('tftsim.setup')); if (Array.isArray(v) && v.length) { $('setupText').value = setupToText(v); $('setupMsg').textContent = 'Đã lấy đội hình đang lưu ở builder / sim.'; return; } } catch (e) {}
  $('setupMsg').textContent = 'Chưa có đội hình lưu ở builder / sim.';
};

// ---------------- chia sẻ mô phỏng ----------------
function shareSetupText() {
  const parsed = textToSetup($('setupText').value);
  if (!parsed.setup.some(p => !p.plant)) throw new Error('Đội hình trống hoặc không hợp lệ.');
  const seed = +$('seed').value || parsed.opts.seed || 1;
  const opts = { ...parsed.opts, seed, traits: $('useTraits').checked, critAvg: $('critAvg').checked };
  return setupToText(parsed.setup, opts);
}
async function copyShareUrl() {
  const input = $('shareUrl');
  if (!input || !input.value) return false;
  try { await navigator.clipboard.writeText(input.value); return true; } catch (e) {}
  input.focus(); input.select();
  try { return document.execCommand('copy'); } catch (e) { return false; }
}
let shareRequest = 0;
async function createShare() {
  const requestId = ++shareRequest;
  const status = $('shareStatus'), urlInput = $('shareUrl'), copyBtn = $('shareCopy');
  status.className = 'msg'; status.textContent = 'Đang lưu mô phỏng…';
  urlInput.value = ''; copyBtn.disabled = true;
  let text;
  try { text = shareSetupText(); }
  catch (error) { status.className = 'msg err'; status.textContent = error instanceof Error ? error.message : String(error); return; }
  try {
    const res = await fetch('/api/simulations', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok || !payload?.id) {
      if (res.status === 429) throw new Error(`Thử lại sau ${payload?.retryAfter ?? 60} giây.`);
      throw new Error(payload?.error || `Không lưu được (${res.status}).`);
    }
    if (requestId !== shareRequest) return;
    const lang = document.documentElement.lang || 'vi';
    const link = `${location.origin}/${lang}/simulate/viewer?sim=${encodeURIComponent(payload.id)}`;
    urlInput.value = link;
    copyBtn.disabled = false;
    const copied = await copyShareUrl();
    if (requestId !== shareRequest) return;
    status.className = 'msg ok';
    status.textContent = copied ? 'Đã lưu và sao chép link chia sẻ.' : 'Đã lưu mô phỏng. Bấm Sao chép để lấy link.';
  } catch (error) {
    if (requestId !== shareRequest) return;
    status.className = 'msg err';
    status.textContent = error instanceof TypeError ? 'Không kết nối được máy chủ.' : (error instanceof Error ? error.message : String(error));
  }
}
$('shareCopy').onclick = async () => {
  const copied = await copyShareUrl();
  const status = $('shareStatus');
  status.className = 'msg ' + (copied ? 'ok' : 'err');
  status.textContent = copied ? 'Đã sao chép link.' : 'Không sao chép tự động được — chọn link và Ctrl+C.';
};

// ---------------- điều khiển phát lại ----------------
function updatePlayBtn() { $('tPlay').textContent = playing ? '❚❚' : '▶'; }
function togglePlay() { if (!rec) return; if (!playing && T >= rec.end - 1e-6) T = 0; playing = !playing; updatePlayBtn(); panelDirty = true; }
$('tPlay').onclick = togglePlay;
$('tStart').onclick = () => seek(0);
$('tEnd').onclick = () => { playing = false; updatePlayBtn(); seek(rec ? rec.end : 0); };
const stepBy = d => { playing = false; updatePlayBtn(); seek(Math.round(T / rec.dt) * rec.dt + d); };
$('tBack').onclick = e => rec && stepBy(e.shiftKey ? -1 : -rec.dt);
$('tFwd').onclick = e => rec && stepBy(e.shiftKey ? 1 : rec.dt);
function updateTimeUI() {
  $('time').textContent = `${T.toFixed(2)}s / ${rec.end.toFixed(2)}s · tick ${fIdx(T)}`;
  drawTimelineHead();
  const done = T >= rec.end - 1e-6;
  $('banner').hidden = !done;
  if (done) {
    const english = document.documentElement.lang === 'en';
    $('banner').innerHTML = rec.winner === -1
      ? (english ? 'Draw' : 'Hòa')
      : `<span style="color:${TEAM_COL[rec.winner]}">${english ? (rec.winner === 0 ? 'Blue wins' : 'Red wins') : `${TEAM_NAME[rec.winner]} thắng`}</span> · ${rec.end.toFixed(2)}s`;
  }
}
// timeline: vạch cast (màu đội, trên) + tướng chết (dưới) + đầu phát
const tl = $('tl'), tctx = tl.getContext('2d');
let tlBase = null;
function drawTimeline() {
  const r = tl.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  tl.width = Math.round(r.width * dpr); tl.height = Math.round(r.height * dpr);
  tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height, c = document.createElement('canvas'); c.width = tl.width; c.height = tl.height;
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#1c222c'; g.beginPath(); g.roundRect(0, H / 2 - 3, W, 6, 3); g.fill();
  if (rec) {
    const X = t => t / rec.end * W;
    for (let s = 0; s <= rec.end; s += 5) { g.fillStyle = '#4a5466'; g.fillRect(X(s), H - 9, 1, 5); g.fillStyle = '#7c8596'; g.font = '10px Segoe UI, sans-serif'; g.textAlign = 'center'; if (s > 0 && X(s) < W - 12) g.fillText(s + 's', X(s), H - 0.5); }
    for (const e of rec.ev) {
      if (e.k === 'castStart') { g.fillStyle = TEAM_COL[rec.units[e.u].team]; g.fillRect(X(e.t) - 1, 2, 2, 9); }
      if (e.k === 'death') { const x = X(e.t), y = H / 2; g.fillStyle = TEAM_COL[rec.units[e.u].team]; g.strokeStyle = '#0b0e13'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.closePath(); g.fill(); g.stroke(); }
    }
  }
  tlBase = c; drawTimelineHead();
}
function drawTimelineHead() {
  if (!tlBase) return;
  const r = tl.getBoundingClientRect(), W = r.width, H = r.height;
  tctx.clearRect(0, 0, W, H); tctx.drawImage(tlBase, 0, 0, W, H);
  if (!rec) return;
  const x = T / rec.end * W;
  tctx.fillStyle = 'rgba(240,194,75,.25)'; tctx.fillRect(0, H / 2 - 3, x, 6);
  tctx.fillStyle = '#f0c24b'; tctx.fillRect(x - 1, 0, 2, H);
}
let tlDrag = false;
const tlSeek = e => { if (!rec) return; const r = tl.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * rec.end); };
tl.addEventListener('pointerdown', e => { tlDrag = true; tl.setPointerCapture(e.pointerId); playing = false; updatePlayBtn(); tlSeek(e); });
tl.addEventListener('pointermove', e => { if (tlDrag) tlSeek(e); });
tl.addEventListener('pointerup', () => { tlDrag = false; });
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName || '') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = { ' ': togglePlay, ArrowLeft: () => rec && stepBy(e.shiftKey ? -1 : -rec.dt), ArrowRight: () => rec && stepBy(e.shiftKey ? 1 : rec.dt),
    Home: () => seek(0), End: () => $('tEnd').click(), f: toggleFull, F: toggleFull, p: toggleSide, P: toggleSide, k: toggleSkill, K: toggleSkill, Escape: () => { selected = null; panelDirty = true; } }[e.key];
  if (k) { e.preventDefault(); k(); }
});

// ---------------- toàn màn hình, bảng bên, popup ----------------
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else $('app').requestFullscreen().catch(() => {}); }
function toggleSide() { $('app').classList.toggle('noside'); $('btnSide').classList.toggle('on', !$('app').classList.contains('noside')); store.set('tftview.side', !$('app').classList.contains('noside')); }
if (store.get('tftview.side', true) === false) $('app').classList.add('noside');
$('btnSide').classList.toggle('on', !$('app').classList.contains('noside'));
$('btnFull').onclick = toggleFull; $('btnSide').onclick = toggleSide;
const floats = ['setupPanel', 'camPanel', 'layerPanel', 'sharePanel'];
const openFloat = id => { for (const f of floats) $(f).hidden = f === id ? !$(f).hidden : true; };
$('btnSetup').onclick = () => openFloat('setupPanel');
$('btnCam').onclick = () => openFloat('camPanel');
$('btnLayers').onclick = () => openFloat('layerPanel');
$('btnShare').onclick = () => {
  const opening = $('sharePanel').hidden;
  openFloat('sharePanel');
  if (opening) void createShare();
};
// camera
function renderCamSliders() {
  $('camSliders').innerHTML = Object.entries(CAM_RANGE).map(([k, [a, b, st, lb]]) =>
    `<div class="slider"><label for="cam_${k}">${lb}</label><input type="range" id="cam_${k}" min="${a}" max="${b}" step="${st}" value="${cam[k]}"><output id="camo_${k}">${(+cam[k]).toFixed(st < 0.1 ? 2 : 1)}</output></div>`).join('');
  for (const k in CAM_RANGE) $('cam_' + k).oninput = e => { cam[k] = +e.target.value; $('camo_' + k).textContent = cam[k].toFixed(CAM_RANGE[k][2] < 0.1 ? 2 : 1); applyCamera(); store.set('tftview.cam', cam); };
}
renderCamSliders();
$('camReset').onclick = () => { Object.assign(cam, CAM_DEF); store.set('tftview.cam', cam); renderCamSliders(); applyCamera(); };
$('camTop').onclick = () => { Object.assign(cam, { pitch: 90, yaw: 0, tx: 0, tz: 0, fov: 34, dist: 14 }); store.set('tftview.cam', cam); renderCamSliders(); applyCamera(); };
// lớp hiển thị
const LAYERS = { bars: 'Thanh máu / mana', nums: 'Số sát thương', fx: 'Hiệu ứng kỹ năng & đạn', skill: 'UI kỹ năng (tập trung: chỉ kỹ năng của tướng đang chọn)', items: 'Trang bị', names: 'Tên tướng', targets: 'Đường tới mục tiêu', tiles: 'Số ô trên sàn' };
$('layerList').innerHTML = Object.entries(LAYERS).map(([k, l]) => `<div><label><input type="checkbox" id="ly_${k}"${L[k] ? ' checked' : ''}> ${l}</label></div>`).join('');
for (const k in LAYERS) $('ly_' + k).onchange = e => { L[k] = e.target.checked; store.set('tftview.layers.v2', L); if (k === 'tiles') rebuildFloor(); if (k === 'skill') syncSkillBtn(); };
function syncSkillBtn() { $('btnSkill').classList.toggle('on', !!L.skill); $('btnSkill').style.background = L.skill ? '#ff6b3d' : ''; $('btnSkill').style.color = L.skill ? '#160b05' : ''; $('ly_skill').checked = !!L.skill; }
function toggleSkill() { L.skill = !L.skill; store.set('tftview.layers.v2', L); syncSkillBtn(); }
$('btnSkill').onclick = toggleSkill; syncSkillBtn();

// ---------------- chuột trên sân: chọn tướng, xoay/dịch/zoom camera ----------------
let camDrag = null;
const pickAt = (x, y) => { let best = null, bd = 1e9; for (const h of hudUnits) { const d = Math.hypot(h.x - x, h.y - y); if (d < Math.max(14, h.r) && d < bd) { bd = d; best = h.uid; } } return best; };
const localXY = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
glCanvas.addEventListener('contextmenu', e => e.preventDefault());
glCanvas.addEventListener('pointerdown', e => {
  for (const f of floats) $(f).hidden = true;
  const m = localXY(e);
  if (e.button === 2 || e.button === 1 || e.shiftKey) { camDrag = { x: m.x, y: m.y, pan: e.button === 1 || e.shiftKey, c: { ...cam } }; glCanvas.setPointerCapture(e.pointerId); stage.classList.add('grab'); return; }
  const u = pickAt(m.x, m.y); selected = u; panelDirty = true;
  if (u != null && curTab !== 'unit' && curTab !== 'log') {}       // giữ tab đang xem
});
glCanvas.addEventListener('pointermove', e => {
  const m = localXY(e);
  if (camDrag) {
    const dx = m.x - camDrag.x, dy = m.y - camDrag.y;
    if (camDrag.pan) { const k = cam.dist / 600; cam.tx = clamp(camDrag.c.tx - dx * k, -4, 4); cam.tz = clamp(camDrag.c.tz - dy * k, -4, 4); }
    else { cam.yaw = clamp(camDrag.c.yaw - dx * 0.2, -45, 45); cam.pitch = clamp(camDrag.c.pitch + dy * 0.2, 20, 90); }
    applyCamera(); return;
  }
  const u = pickAt(m.x, m.y); hoverUid = u;
  const tip = $('tip');
  if (u == null || !rec) { tip.hidden = true; return; }
  const a = uAt(u, fIdx(T)), mm = rec.units[u];
  tip.hidden = false; tip.style.left = (m.x + 14) + 'px'; tip.style.top = (m.y + 10) + 'px';
  tip.innerHTML = `<b style="color:${TEAM_COL[mm.team]}">${esc(unitLabel(mm))}</b> ${'★'.repeat(mm.star)}<br>Máu ${Math.ceil(a[F.HP])} / ${Math.round(a[F.MAXHP])}${a[F.SHIELD] > 0 ? ' · khiên ' + Math.round(a[F.SHIELD]) : ''}` +
    (a[F.MAXMANA] > 0 ? `<br>Mana ${Math.floor(a[F.MANA])} / ${Math.round(a[F.MAXMANA])}` : '') + `<br><span style="color:var(--dim)">${STATE_VI[REC_STATES[a[F.STATE]]] || ''}</span>`;
});
glCanvas.addEventListener('pointerleave', () => { hoverUid = null; $('tip').hidden = true; });
const endCamDrag = () => { if (camDrag) { camDrag = null; stage.classList.remove('grab'); store.set('tftview.cam', cam); renderCamSliders(); } };
glCanvas.addEventListener('pointerup', endCamDrag); glCanvas.addEventListener('pointercancel', endCamDrag);
if (!embed) glCanvas.addEventListener('wheel', e => { e.preventDefault(); cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.08), 5, 30); applyCamera(); store.set('tftview.cam', cam); renderCamSliders(); }, { passive: false });

// ---------------- bảng phân tích ----------------
let curTab = 'unit';
for (const b of $('tabs').querySelectorAll('button')) b.onclick = () => {
  curTab = b.dataset.tab;
  for (const x of $('tabs').querySelectorAll('button')) x.classList.toggle('on', x === b);
  for (const p of ['unit', 'dmg', 'hp', 'log']) $('pane-' + p).hidden = p !== curTab;
  panelDirty = true; renderPanel(); if (curTab === 'hp') drawHpChart();
};
function renderPanel() {
  if (!rec) { $('pane-unit').innerHTML = '<div class="hint">Chạy một trận để xem phân tích.</div>'; return; }
  if (curTab === 'unit') renderUnitPane(); else if (curTab === 'dmg') renderDmgPane(); else if (curTab === 'hp') drawHpChart(); else renderLogPane();
}
// tổng sát thương / chịu / hồi tới thời điểm t
function totals(t) {
  const o = {}; for (const uid in rec.units) o[uid] = { dealt: { physical: 0, magic: 0, true: 0 }, taken: { physical: 0, magic: 0, true: 0 }, heal: 0, shield: 0, atk: 0, ab: 0, other: 0, tags: {} };
  for (const e of rec.ev) {
    if (e.t > t) break;
    if (e.k === 'dmg') {
      if (e.src != null && o[e.src]) { const d = o[e.src]; d.dealt[e.type] += e.v;
        if (e.atk && !e.ab) d.atk += e.v; else if (e.ab && !e.tag) d.ab += e.v; else { d.tags[e.tag || (e.ab ? 'kỹ năng' : 'khác')] = (d.tags[e.tag || (e.ab ? 'kỹ năng' : 'khác')] || 0) + e.v; } }
      if (o[e.tgt]) o[e.tgt].taken[e.type] += e.v;
    } else if (e.k === 'heal' && o[e.tgt]) o[e.tgt].heal += e.v;
    else if (e.k === 'shield' && o[e.tgt]) o[e.tgt].shield += e.v;
  }
  return o;
}
const sum3 = d => d.physical + d.magic + d.true;
const fmt = v => v >= 10000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v).toString();
function unitHead(uid) {
  const m = rec.units[uid], src = iconOf(m.name);
  return `<div class="uhead">${src ? `<img src="${src}" alt="" style="border-color:${TEAM_COL[m.team]}">` : `<div class="noimg" style="border-color:${TEAM_COL[m.team]}">${esc(m.name.slice(0, 2))}</div>`}` +
    `<div><div class="nm">${esc(unitLabel(m))} <span class="stars">${'★'.repeat(m.star)}</span></div><div class="hint">Đội ${TEAM_NAME[m.team]}${m.summon ? ' · triệu hồi' : ` · ${champ(m.name).cost || '?'} vàng`}${m.variant ? ' · ' + esc(m.variant) : ''}</div></div></div>`;
}
function renderUnitPane() {
  const el = $('pane-unit');
  if (selected == null || !rec.units[selected]) {
    const alive = tm => Object.values(rec.units).filter(u => u.team === tm && !u.summon);
    el.innerHTML = '<div class="hint" style="margin-bottom:10px">Bấm vào một tướng trên sân (hoặc bên dưới) để xem chi tiết tại thời điểm đang xem.</div>' +
      [0, 1].map(tm => `<div class="sub" style="color:${TEAM_COL[tm]}">${TEAM_NAME[tm]}</div><div style="margin-bottom:10px">` +
        alive(tm).map(u => `<button data-sel="${u.uid}" style="margin:0 4px 4px 0">${esc(unitLabel(u))} ${'★'.repeat(u.star)}</button>`).join('') + '</div>').join('');
    el.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { selected = +b.dataset.sel; panelDirty = true; });
    return;
  }
  const uid = selected, m = rec.units[uid], i = fIdx(T), a = uAt(uid, i), fr = rec.frames[i], tt = totals(T)[uid];
  if (!a) { el.innerHTML = unitHead(uid) + '<div class="hint" style="margin-top:8px">Chưa xuất hiện ở thời điểm này.</div>'; return; }
  const dead = isDeadArr(a), d = champ(m.name), def = CHAMPION_DEFS[m.name] || {};
  const rows = [['Máu', `${Math.ceil(a[F.HP])} / ${Math.round(a[F.MAXHP])}`], ['Khiên', Math.round(a[F.SHIELD])],
    ['Mana', a[F.MAXMANA] > 0 ? `${a[F.MANA].toFixed(1)} / ${Math.round(a[F.MAXMANA])}${a[F.FLAGS] & REC_FLAGS.manaLock ? ' (khóa)' : ''}` : '—'],
    ['Sát thương vật lý (AD)', a[F.AD].toFixed(1)], ['Sức mạnh phép (AP)', a[F.AP].toFixed(0)], ['Tốc đánh', a[F.AS].toFixed(3)],
    ['Giáp / Kháng phép', `${a[F.ARMOR].toFixed(0)} / ${a[F.MR].toFixed(0)}`],
    ['Trạng thái', dead ? 'chết' : STATE_VI[REC_STATES[a[F.STATE]]] || REC_STATES[a[F.STATE]]],
    ['Mục tiêu', a[F.TARGET] != null && rec.units[a[F.TARGET]] ? esc(unitLabel(rec.units[a[F.TARGET]])) : '—']];
  const sts = (fr.st[uid] || []).map(x => `<span class="chip ${x[3] ? 'cc' : ''}">${esc(CC_VI[x[0]] || x[0])}${x[2] > 1 ? ' ×' + (+x[2].toFixed(2)) : ''}${x[1] >= 0 ? ' · ' + x[1].toFixed(1) + 's' : ''}</span>`).join('') || '<span class="hint">—</span>';
  const dealt = sum3(tt.dealt), taken = sum3(tt.taken);
  const brk = [['Đánh thường', tt.atk], ['Kỹ năng', tt.ab], ...Object.entries(tt.tags)].filter(x => x[1] > 0.5);
  el.innerHTML = `<div class="card">${unitHead(uid)}</div>` +
    `<div class="card"><div class="sub">Chỉ số lúc ${T.toFixed(2)}s</div><table class="kv">${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` +
    `<div class="sub" style="margin-top:8px">Hiệu ứng đang có</div>${sts}</div>` +
    `<div class="card"><div class="sub">Tới ${T.toFixed(2)}s</div><table class="kv">` +
    `<tr><td>Gây sát thương</td><td>${fmt(dealt)}</td></tr>` + brk.map(([k, v]) => `<tr><td style="padding-left:10px">${esc(k)}</td><td>${fmt(v)}</td></tr>`).join('') +
    `<tr><td>Chịu sát thương</td><td>${fmt(taken)}</td></tr><tr><td>Hồi máu</td><td>${fmt(tt.heal)}</td></tr><tr><td>Nhận khiên</td><td>${fmt(tt.shield)}</td></tr></table></div>` +
    (d.ability ? `<div class="card"><div class="sub">Kỹ năng · ${esc(abName(m.name))}</div><div class="desc">${esc(cleanDesc(abDesc(m.name) || ''))}</div>` +
      (def.notes ? `<div class="desc" style="color:var(--dim)">Sim: ${esc(def.notes)}</div>` : '') + '</div>' : '') +
    (m.items.length ? `<div class="card"><div class="sub">Trang bị</div>${m.items.map(n => { const ic = ITEM_EDGE[(SET_ITEMS[n] || {}).category];
      return `<span class="chip"${ic ? ` style="box-shadow:inset 0 0 0 3px ${ic}"` : ''}>${esc(itName(n))}</span>`; }).join('')}</div>` : '');
}
function cleanDesc(d) { return String(d).replace(/<br\s*\/?>/g, '\n').replace(/\\n|\r/g, '\n').replace(/<[^>]+>/g, '').replace(/%i:scale(\w+)%/g, '($1)').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n'); }
// sát thương: thanh ngang xếp chồng theo loại; thứ tự cố định theo tổng cuối trận (không nhảy khi phát)
let dmgMode = 'dealt', stableOrder = null;
function renderDmgPane() {
  const el = $('pane-dmg'), now = totals(T);
  if (!stableOrder) { const fin = totals(rec.end); stableOrder = { fin };
    for (const md of ['dealt', 'taken', 'heal']) stableOrder[md] = Object.keys(rec.units).sort((a, b) => val(fin[b], md) - val(fin[a], md)); }
  const fin = stableOrder.fin, max = Math.max(1, ...Object.keys(rec.units).map(u => val(fin[u], dmgMode)));
  const seg = (v, col, last) => v > 0 ? `<span style="width:${v / max * 100}%;background:${col}"></span>` : '';
  const rows = tm => stableOrder[dmgMode].filter(u => rec.units[u].team === tm && (val(fin[u], dmgMode) > 0 || !rec.units[u].summon)).map(u => {
    const d = now[u], m = rec.units[u], tot = val(d, dmgMode);
    const parts = dmgMode === 'heal' ? seg(d.heal, '#2f9e5f') + seg(d.shield, '#8b95a7') : seg(d[dmgMode].physical, 'var(--phys)') + seg(d[dmgMode].magic, 'var(--magic)') + seg(d[dmgMode].true, 'var(--true)');
    const tip = dmgMode === 'heal' ? `Hồi máu ${fmt(d.heal)} · khiên ${fmt(d.shield)}` : `Vật lý ${fmt(d[dmgMode].physical)} · Phép ${fmt(d[dmgMode].magic)} · Chuẩn ${fmt(d[dmgMode].true)}`;
    return `<div class="brow${+u === selected ? ' sel' : ''}" data-sel="${u}" title="${esc(unitLabel(m))}: ${tip}"><div class="bname"><i style="background:${TEAM_COL[m.team]}"></i>${esc(unitLabel(m))} ${'★'.repeat(m.star)}</div>` +
      `<div class="btrack">${parts}</div><div class="bval">${fmt(tot)}</div></div>`;
  }).join('');
  const legend = dmgMode === 'heal' ? '<span><i style="background:#2f9e5f"></i>Hồi máu</span><span><i style="background:#8b95a7"></i>Khiên</span>'
    : '<span><i style="background:var(--phys)"></i>Vật lý</span><span><i style="background:var(--magic)"></i>Phép</span><span><i style="background:var(--true)"></i>Chuẩn</span>';
  el.innerHTML = `<div class="seg">${[['dealt', 'Gây ra'], ['taken', 'Chịu'], ['heal', 'Hồi máu & khiên']].map(([k, l]) => `<button data-mode="${k}" class="${k === dmgMode ? 'on' : ''}">${l}</button>`).join('')}</div>` +
    `<div class="legend">${legend}</div><div class="hint">Cộng dồn tới ${T.toFixed(2)}s · thang đo = giá trị lớn nhất cả trận.</div>` +
    `<div class="bars">${[0, 1].map(tm => `<div class="gh" style="color:${TEAM_COL[tm]}">${TEAM_NAME[tm]} · ${fmt(stableOrder[dmgMode].filter(u => rec.units[u].team === tm).reduce((s, u) => s + val(now[u], dmgMode), 0))}</div>${rows(tm)}`).join('')}</div>`;
  el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { dmgMode = b.dataset.mode; renderDmgPane(); });
  el.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { selected = +b.dataset.sel; panelDirty = true; });
}
function val(d, md) { return md === 'heal' ? d.heal + d.shield : sum3(d[md]); }
// máu theo thời gian (% máu tối đa)
let hpSeries = null, hpHover = null;
function buildHpSeries() {
  hpSeries = {};
  for (const uid in rec.units) { const pts = [];
    for (let i = 0; i < rec.frames.length; i += 2) { const a = uAt(uid, i); if (!a) continue; pts.push([rec.frames[i].t, a[F.HP] / a[F.MAXHP], a[F.HP], a[F.MAXHP]]); if (isDeadArr(a)) break; }
    hpSeries[uid] = pts; }
}
const hpc = $('hpChart'), hp2 = hpc.getContext('2d');
function drawHpChart() {
  if (!rec || curTab !== 'hp') return;
  const r = hpc.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (hpc.width !== Math.round(r.width * dpr)) { hpc.width = Math.round(r.width * dpr); hpc.height = Math.round(r.height * dpr); }
  hp2.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height, ml = 34, mr = 8, mt = 8, mb = 22, X = t => ml + t / rec.end * (W - ml - mr), Y = v => mt + (1 - v) * (H - mt - mb);
  hp2.clearRect(0, 0, W, H);
  hp2.font = '11px Segoe UI, sans-serif'; hp2.fillStyle = '#7c8596'; hp2.strokeStyle = '#232a36'; hp2.lineWidth = 1;
  for (const v of [0, 0.5, 1]) { hp2.beginPath(); hp2.moveTo(ml, Y(v)); hp2.lineTo(W - mr, Y(v)); hp2.stroke(); hp2.textAlign = 'right'; hp2.fillText(v * 100 + '%', ml - 5, Y(v) + 4); }
  hp2.textAlign = 'center'; for (let s = 0; s <= rec.end; s += 5) hp2.fillText(s + 's', X(s), H - 6);
  const order = Object.keys(hpSeries).sort((a, b) => (+a === selected) - (+b === selected));
  for (const uid of order) {
    const pts = hpSeries[uid], m = rec.units[uid], sel = +uid === selected; if (!pts.length) continue;
    hp2.strokeStyle = TEAM_COL[m.team]; hp2.globalAlpha = selected == null ? 0.75 : sel ? 1 : 0.22; hp2.lineWidth = sel ? 2.5 : 1.5;
    hp2.beginPath(); pts.forEach((p, k) => k ? hp2.lineTo(X(p[0]), Y(p[1])) : hp2.moveTo(X(p[0]), Y(p[1]))); hp2.stroke();
    const last = pts[pts.length - 1];
    if (rec.units[uid].deadAt != null) { hp2.fillStyle = TEAM_COL[m.team]; hp2.beginPath(); hp2.arc(X(last[0]), Y(0), sel ? 4 : 3, 0, Math.PI * 2); hp2.fill(); }
    if (sel) { hp2.globalAlpha = 1; hp2.fillStyle = '#e6e9ef'; hp2.textAlign = 'left'; hp2.font = '600 11px Segoe UI, sans-serif';
      const lx = Math.min(X(last[0]) + 5, W - 70); hp2.fillText(unitLabel(m), lx, Y(last[1]) - 5); }
  }
  hp2.globalAlpha = 1;
  hp2.strokeStyle = '#f0c24b'; hp2.lineWidth = 1.5; hp2.beginPath(); hp2.moveTo(X(T), mt); hp2.lineTo(X(T), H - mb); hp2.stroke();
  if (hpHover) { hp2.strokeStyle = 'rgba(230,233,239,.5)'; hp2.lineWidth = 1; hp2.beginPath(); hp2.moveTo(X(hpHover.t), mt); hp2.lineTo(X(hpHover.t), H - mb); hp2.stroke();
    if (hpHover.p) { hp2.fillStyle = TEAM_COL[rec.units[hpHover.uid].team]; hp2.strokeStyle = '#151a22'; hp2.lineWidth = 2; hp2.beginPath(); hp2.arc(X(hpHover.p[0]), Y(hpHover.p[1]), 4.5, 0, Math.PI * 2); hp2.fill(); hp2.stroke(); } }
  // bảng giá trị tại T (thay cho xem bằng màu)
  const rowsHtml = [0, 1].map(tm => Object.keys(rec.units).filter(u => rec.units[u].team === tm && !rec.units[u].summon).map(u => { const a = uAt(u, fIdx(T));
    return a ? `<tr data-sel="${u}" style="cursor:pointer${+u === selected ? ';background:#262f3d' : ''}"><td><span style="color:${TEAM_COL[tm]}">●</span> ${esc(unitLabel(rec.units[u]))}</td><td>${Math.ceil(a[F.HP])} / ${Math.round(a[F.MAXHP])}</td></tr>` : ''; }).join('')).join('');
  $('hpTable').innerHTML = `<div class="sub" style="margin-top:12px">Máu lúc ${T.toFixed(2)}s</div><table class="kv">${rowsHtml}</table>`;
  $('hpTable').querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { selected = +b.dataset.sel; panelDirty = true; drawHpChart(); });
}
const hpPos = e => { const r = hpc.getBoundingClientRect(), W = r.width, H = r.height, ml = 34, mr = 8, mt = 8, mb = 22;
  const t = clamp((e.clientX - r.left - ml) / (W - ml - mr), 0, 1) * rec.end, v = 1 - (e.clientY - r.top - mt) / (H - mt - mb); return { t, v }; };
hpc.addEventListener('pointermove', e => {
  if (!rec) return; const { t, v } = hpPos(e); let best = null, bd = 1e9;
  for (const uid in hpSeries) { const pts = hpSeries[uid]; if (!pts.length || t < pts[0][0] - 0.1 || t > pts[pts.length - 1][0] + 0.1) continue;
    const p = pts.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a), d = Math.abs(p[1] - v); if (d < bd) { bd = d; best = { uid, p }; } }
  hpHover = { t, ...(best && bd < 0.12 ? best : {}) };
  const tip = $('tip');
  if (best && bd < 0.12) { const sr = stage.getBoundingClientRect(); tip.hidden = false;
    tip.style.left = Math.max(4, e.clientX - sr.left - 180) + 'px'; tip.style.top = (e.clientY - sr.top + 10) + 'px';
    tip.innerHTML = `<b style="color:${TEAM_COL[rec.units[best.uid].team]}">${esc(unitLabel(rec.units[best.uid]))}</b> · ${best.p[0].toFixed(2)}s<br>Máu ${Math.ceil(best.p[2])} / ${Math.round(best.p[3])} (${Math.round(best.p[1] * 100)}%)`; }
  else tip.hidden = true;
  drawHpChart();
});
hpc.addEventListener('pointerleave', () => { hpHover = null; $('tip').hidden = true; drawHpChart(); });
hpc.addEventListener('click', e => { if (!rec) return; const { t } = hpPos(e); playing = false; updatePlayBtn(); seek(t); if (hpHover && hpHover.uid) selected = +hpHover.uid; drawHpChart(); });
// log: bấm dòng để tua tới thời điểm đó
const LOG_CATS = { dmg: 'Sát thương', skill: 'Kỹ năng', cc: 'Khống chế', heal: 'Hồi/khiên', target: 'Mục tiêu', death: 'Chết', info: 'Khác' };
const logOn = Object.assign(Object.fromEntries(Object.keys(LOG_CATS).map(k => [k, k !== 'target'])), store.get('tftview.logOn', {}));
$('logFilters').innerHTML = Object.entries(LOG_CATS).map(([k, l]) => `<label><input type="checkbox" id="lc_${k}"${logOn[k] ? ' checked' : ''}> ${l}</label>`).join('');
for (const k in LOG_CATS) $('lc_' + k).onchange = e => { logOn[k] = e.target.checked; store.set('tftview.logOn', logOn); logCache = null; panelDirty = true; };
$('logSelOnly').onchange = () => { logCache = null; panelDirty = true; };
let logCache = null;
function renderLogPane() {
  const box = $('logBox'), sig = selected + '|' + $('logSelOnly').checked;
  if (!logCache || logCache.sig !== sig) {
    const lab = selected != null && rec.units[selected] ? rec.units[selected].label : null;
    const rows = rec.log.map((l, k) => ({ l, k })).filter(({ l }) => logOn[l.cat] && (!$('logSelOnly').checked || !lab || l.msg.includes(lab)));
    box.innerHTML = rows.map(({ l, k }) => `<div class="l ${l.cat}" data-k="${k}" data-t="${l.t}"><span class="tt">${l.t.toFixed(2)}</span> ${esc(l.msg)}</div>`).join('') || '<div class="hint">Không có dòng nào.</div>';
    logCache = { sig, els: [...box.querySelectorAll('.l')], last: null };
  }
  let cur = null;
  for (const d of logCache.els) { const fut = +d.dataset.t > T + 1e-6; d.classList.toggle('future', fut); if (!fut) cur = d; }
  if (logCache.last !== cur) { logCache.last && logCache.last.classList.remove('now'); cur && cur.classList.add('now'); logCache.last = cur;
    if (cur && $('logFollow').checked) { const pane = $('pane-log'), top = cur.offsetTop - pane.clientHeight / 2; pane.scrollTop = top; } }
}
$('logBox').addEventListener('click', e => { const d = e.target.closest('.l'); if (!d) return; playing = false; updatePlayBtn(); seek(+d.dataset.t + 1e-4); });

// ---------------- khởi động ----------------
(function init() {
  applyCamera();
  if (sampleIndexUrl) {
    configureSampleMode();
    setBusyOverlay('Đang tải bản mẫu…', 'Đang tải danh sách cặp mẫu');
    fetch(sampleIndexUrl)
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        const samples = Array.isArray(payload?.samples)
          ? payload.samples.filter((sample) => sample && typeof sample.url === 'string' && sample.url.startsWith('/'))
          : [];
        if (!res.ok || !samples.length) throw new Error(payload?.error || 'Không tải được danh sách bản mẫu.');
        const picker = $('samplePicker');
        picker.textContent = '';
        const buttons = samples.map((sample, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = sample.label || `Mẫu ${index + 1}`;
          button.title = sample.title || sample.label || '';
          button.style.cssText = 'padding:4px 9px;font-size:11.5px;white-space:nowrap';
          button.onclick = () => {
            for (const other of picker.children) other.classList.toggle('on', other === button);
            void loadSample(sample);
          };
          picker.appendChild(button);
          return button;
        });
        buttons[0].classList.add('on');
        await loadSample(samples[0]);
      })
      .catch((error) => {
        const message = error instanceof TypeError ? 'Không kết nối được máy chủ.' : (error instanceof Error ? error.message : String(error));
        setIdleOverlay('Không tải được bản mẫu', message);
      })
      .finally(() => { if (!__disposed) requestAnimationFrame(frame); });
    return;
  }
  const simId = new URLSearchParams(location.search).get('sim');
  if (simId) {
    setBusyOverlay('Đang tải mô phỏng…', 'Đang lấy đội hình từ link chia sẻ');
    fetch(`/api/simulations/${encodeURIComponent(simId)}`)
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        if (!res.ok || typeof payload?.text !== 'string' || !payload.text.trim()) {
          throw new Error(res.status === 404 ? 'Không tìm thấy mô phỏng này.' : (payload?.error || 'Không tải được mô phỏng.'));
        }
        const txt = payload.text;
        $('setupText').value = txt;
        const parsed = textToSetup(txt);
        if (!parsed.setup.some(p => !p.plant)) throw new Error('Đội hình trong link không hợp lệ.');
        if (parsed.opts.seed != null) $('seed').value = parsed.opts.seed;
        return runFromText(txt);
      })
      .catch((error) => {
        const message = error instanceof TypeError ? 'Không kết nối được máy chủ.' : (error instanceof Error ? error.message : String(error));
        setIdleOverlay('Không mở được mô phỏng', message);
        $('setupMsg').textContent = message;
        $('setupPanel').hidden = false;
      })
      .finally(() => { if (!__disposed) requestAnimationFrame(frame); });
    return;
  }
  const h = new URLSearchParams(location.hash.slice(1));
  let txt = h.get('setup');
  if (txt) history.replaceState(null, '', location.pathname + location.search);
  txt = txt || store.get('tftview.setupText', null) || DEMO_DEFAULT;
  $('setupText').value = txt;
  if (h.get('seed')) $('seed').value = +h.get('seed');
  runFromText(txt, h.get('seed') ? +h.get('seed') : undefined);
  if (!__disposed) requestAnimationFrame(frame);
})();
// builder bấm 🎥 lần nữa → tab này nhận đội hình mới qua hash
window.addEventListener('hashchange', () => {
  if (sampleIndexUrl) return;
  const h = new URLSearchParams(location.hash.slice(1)), txt = h.get('setup'); if (!txt) return;
  history.replaceState(null, '', location.pathname + location.search);
  $('setupText').value = txt; runFromText(txt, h.get('seed') ? +h.get('seed') : undefined);
});

  } finally {
    EventTarget.prototype.addEventListener = origAdd;
  }
  return () => {
    __disposed = true;
    clearInterval(loadTicker);
    clearTimeout(embedLoopTimer);
    try { disposeRenderer(); } catch (e) {}
    for (const [target, type, listener, options] of listeners) target.removeEventListener(type, listener, options);
  };
}
