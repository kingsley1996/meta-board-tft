// @ts-nocheck
import { SET_DATA, SET_TRAITS, SET_ITEMS, SET_AUGMENTS, CHAMPION_DEFS, TRAIT_DEFS, ITEM_DEFS, MANAGER, ILLBEATS_PER_DB, RULES, HEX_ROW_H, Hex, hasAbility, _traitsData, traitsOf, countTraits, traitStatus, hasTrait, _itemsData, validateItems, tileNumber, tileFromNumber, TEAM_NAMES, SETUP_FLAGS, SETUP_REFS, variantsOf, AUTO_VARIANT, variantOf, champData, GOTO_GIVEUP, COLLAB_MAX, collabList, collabTraitsOf, tileLabel, parseTileLabel, remapSetupRefs, PLANT_RULES, setupToText, textToSetup, traitVarAt, PRODUCER_BANDS, MIX_KEYS, SETUP_PROPS, parseProp, propText, propsFor, setupExtraTraits, _augData, AUGMENT_MAX, augName, parseAugParam, augmentList, augmentsOpt, parseAugmentLine, augText, REC_FLAGS, REC_STATES, REC_F } from './legacy-shared';
import { SET_ICONS } from './legacy-icons';
import { compTile } from './comp-position';
import { BOARD_SUMMONS, SUMMON_ICONS } from './summon-icons';

export function initBuilder({ viewerUrl, comps = [], traitIcons = {}, locale = {} }: { viewerUrl: string; comps?: any[]; traitIcons?: Record<string, string>; locale?: any }) {
  const listeners = [];
  const origAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    listeners.push([this, type, listener, options]);
    return origAdd.call(this, type, listener, options);
  };
  try {

// ===================== BUILDER =====================
const $ = id => document.getElementById(id);
const CH = SET_DATA.champions, IT = SET_ITEMS;
const iconOf = n => SUMMON_ICONS[n] || ICONS.champions[n];
const COMPS = comps;
const TRAIT_ICONS = traitIcons;
const ICONS = typeof SET_ICONS !== 'undefined' ? SET_ICONS : { champions: {}, items: {} };
const ROWS = RULES.ROWS, COLS = RULES.COLS, HALF = ROWS / 2;
const COST_VAR = c => `var(--c${Math.min(5, Math.max(1, c))})`;
const ITEM_COL = { component: '#8b93a3', core: '#c9a227', artifact: '#b46cff', radiant: '#ffe23a', emblem: '#3fca63' };
const ITEM_CATS = { component: 'Thành phần', core: 'Trang bị ghép', artifact: 'Tạo tác', radiant: 'Ánh sáng', emblem: 'Ấn' };
const PLANT_ICON = { Instrument: '🎸', 'Infernal Idol': '🗿', 'Rakan Clone': '🪶' };      // icon vật đặt trên bàn theo tên (luật thêm/bớt: PLANT_RULES trong engine)
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cleanDesc = d => String(d || '').replace(/<br\s*\/?>/g, '\n').replace(/\\n|\r/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/%i:scale(\w+)%/g, '($1)').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
const statsText = d => String(d.statsText || '').replace(/\[(?:scale|TFT)?([^\]]+)\]\s*/g, '$1 ').trim();
const sideOf = row => (row >= HALF ? 0 : 1);
const TEAM_VN = ['Xanh', 'Đỏ'];

// ---------- tìm kiếm (giống sim.html): bỏ dấu, nhiều từ = phải khớp hết, khớp đầu từ ----------
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9$% ]+/g, '');
const matches = (q, ...fields) => {
  const hay = norm(fields.join(' ')), words = hay.split(/\s+/), nameWords = norm(fields[0]).split(/\s+/);
  const qs = norm(q).split(/\s+/).filter(Boolean);
  if (!qs.length) return true;
  const one = w => w.length <= 2 ? (words.includes(w) || nameWords.some(x => x.startsWith(w))) : words.some(x => x.startsWith(w));
  const compact = qs.join('');
  return qs.every(one) || (compact.length >= 4 && hay.replace(/\s+/g, '').includes(compact));
};
const STAT_WORDS = { ad: 'attack damage AD sat thuong vat ly', ap: 'ability power AP suc manh phep', as: 'attack speed AS toc danh',
  armor: 'armor giap', mr: 'magic resist MR khang phep', hp: 'health HP mau', manaRegen: 'mana regen hoi mana', critChance: 'crit chi mang',
  critDamage: 'crit damage sat thuong chi mang', damageAmp: 'damage amp khuech dai', durability: 'durability chong chiu giam sat thuong',
  omnivamp: 'omnivamp hut mau', range: 'range tam danh' };

// ---------- công thức ghép ----------
const compKey = n => (IT[n].apiName || '').replace(/^DA_Component_/, '');
const COMP_BY_KEY = Object.fromEntries(Object.values(IT).filter(x => x.category === 'component').map(x => [compKey(x.name), x.name]));
const RECIPE = {};                             // "A|B" (tên thành phần, đã sort) → tên trang bị
for (const x of Object.values(IT)) if ((x.composition || []).length === 2) {
  const parts = x.composition.map(k => COMP_BY_KEY[k]); if (parts.every(Boolean)) RECIPE[parts.sort().join('|')] = x.name;
}
const recipeOf = (a, b) => RECIPE[[a, b].sort().join('|')];
const compNames = n => (IT[n].composition || []).map(k => COMP_BY_KEY[k]).filter(Boolean);
const LOC = locale || {};
const trName = n => LOC.traitName?.[n] || n;
const itName = n => LOC.itemName?.[n] || n;
const chName = n => LOC.championName?.[n] || n;
const roleName = r => LOC.roles?.[r] || r;
const abName = n => LOC.abilityName?.[n] || CH[n]?.ability?.name || '';
const abDesc = n => LOC.abilityDesc?.[n] || CH[n]?.ability?.desc || '';
const itDesc = n => LOC.itemDesc?.[n] || IT[n]?.desc || '';
const trDesc = n => LOC.traitDesc?.[n] || (typeof SET_TRAITS !== 'undefined' ? SET_TRAITS[n]?.desc : '') || '';
const itCompNames = n => LOC.itemComp?.[n]?.length ? LOC.itemComp[n] : compNames(n).map(itName);

// ---------- ảnh ----------
const champImg = (n, cls = '') => iconOf(n) ? `<img src="${iconOf(n)}" alt="" draggable="false" class="${cls}">`
  : `<div class="ph ${cls}">${esc(n.slice(0, 3))}</div>`;
// data-icat: viền theo nhóm (Ánh sáng = vàng sáng, Tạo tác = tím) — CSS [data-icat]
const itemCat = n => { const c = IT[n] && IT[n].category; return c === 'radiant' || c === 'artifact' ? ` data-icat="${c}"` : ''; };
const itemImg = (n, attrs = '') => ICONS.items[n] ? `<img src="${ICONS.items[n]}" alt="" draggable="false"${itemCat(n)} ${attrs}>`
  : `<div class="ph"${itemCat(n)} ${attrs}>${esc(n.replace(/^Radiant /, '').split(/\s+/).map(w => w[0]).join('').slice(0, 3))}</div>`;
const unitItemImg = (n, attrs = '') => {
  const inner = ICONS.items[n] ? `<img src="${ICONS.items[n]}" alt="" draggable="false">`
    : `<div class="ph">${esc(n.replace(/^Radiant /, '').split(/\s+/).map(w => w[0]).join('').slice(0, 3))}</div>`;
  return `<span ${attrs}><span class="ihx-ring"></span><span class="ihx-face">${inner}</span></span>`;
};

// ---------- state ----------
let setup = loadSetup(), sel = null, addTeam = 0, addStar = 1, activeTab = 'artifact';
let collab = [];                              // tướng được thêm Collab ván này (opts.collab, tối đa COLLAB_MAX)
let augs = [[], []];                          // lõi mỗi đội (opts.augments: [{ name, ...tham số }], engine augmentList)
const undoStack = [];
function loadSetup() {
  try { const v = JSON.parse(localStorage.getItem('tftsim.setup'));
    if (Array.isArray(v) && v.every(p => p.plant || CH[p.name])) return v; } catch (e) {}
  return [];
}
function loadOpts() {
  try { const o = JSON.parse(localStorage.getItem('tftsim.builderOpts')) || {};
    if (o.seed) $('seed').value = o.seed; if (o.traits != null) $('useTraits').checked = o.traits;
    if (o.targeting) $('targeting').value = o.targeting; if (o.hype != null) $('hype').value = o.hype; if (o.level != null) $('plevel').value = o.level;
    if (o.critAvg != null) $('critAvg').checked = o.critAvg;
    collab = collabList(o.collab); augs = augmentsOpt(o.augments);
    for (const tm of [0, 1]) selectedComps[tm] = COMPS.some(c => c.id === o.comps?.[tm]) ? o.comps[tm] : null;
    if (o.star) addStar = o.star; if (o.team != null) addTeam = o.team;
    if (o.tab) activeTab = o.tab;
  } catch (e) {}
}
const opts = () => ({ seed: +$('seed').value || 1, traits: $('useTraits').checked, targeting: $('targeting').value,
  hype: Math.max(0, +$('hype').value || 0), level: Math.min(11, Math.max(1, +$('plevel').value || 8)), critAvg: $('critAvg').checked,
  collab: collab.slice(), augments: augs.map(l => l.map(a => ({ ...a }))) });
function saveOpts() { try { localStorage.setItem('tftsim.builderOpts', JSON.stringify({ ...opts(), star: addStar, team: addTeam, tab: activeTab, comps: selectedComps.slice() })); } catch (e) {} }
function save() { syncPlants(); try { localStorage.setItem('tftsim.setup', JSON.stringify(setup)); } catch (e) {} }
// mọi thay đổi đội hình đi qua đây: lưu bản để hoàn tác, lưu localStorage, vẽ lại
function mutate(fn) {
  const snap = JSON.stringify(setup), selIdx = setup.indexOf(sel);
  const r = fn();
  if (r === false) return false;
  undoStack.push({ snap, selIdx }); if (undoStack.length > 80) undoStack.shift();
  save(); renderAll(); return true;
}
function undo() {
  const u = undoStack.pop(); if (!u) { flash('Không còn gì để hoàn tác.'); return; }
  setup = JSON.parse(u.snap); sel = setup[u.selIdx] || null;
  selectedComps[0] = null; selectedComps[1] = null; restoreCompSelections(); saveOpts(); save(); renderAll(); renderCompPickers(); flash('Đã hoàn tác.');
}
let flashT = 0;
function flash(msg, kind = '') {
  const el = $('status'); el.textContent = msg; el.className = kind; clearTimeout(flashT);
  flashT = setTimeout(() => { el.textContent = ''; el.className = ''; }, 4000);
}

// ---------- vật đặt trên bàn (giống sim.html) ----------
const champsOf = tm => setup.filter(p => p.team === tm && !p.plant);
// Beach Pop instruments are stored under their own names (Maracas/Ukelele) so
// the board matches the comp list art and placement.
function plantIcon(p) { return iconOf(p.plant === 'Instrument' ? 'Maracas' : p.plant); }
const at = (c, r) => setup.find(p => p.col === c && p.row === r);
function teamTraits(tm) {
  return traitStatus(champsOf(tm).map(p => ({ name: p.name, star: p.star || 1, data: champData(p.name, variantOf(p, setup)), extraTraits: setupExtraTraits(p, collab),
    itemTraits: validateItems(p.name, p.items || []).ok.map(n => (n.match(/^(.+) Emblem$/) || [])[1]).filter(Boolean) })));
}
// ô trống: hàng sau (tầm xa) hoặc hàng trước (cận chiến), ưu tiên giữa
function freeTile(tm, front = false) {
  const back = tm === 0 ? ROWS - 1 : 0, dir = tm === 0 ? -1 : 1;
  const rows = [...Array(HALF).keys()].map(k => back + dir * k); if (front) rows.reverse();
  for (const r of rows) for (const c of [3, 2, 4, 1, 5, 0, 6]) if (!at(c, r)) return { col: c, row: r };
  return null;
}
const INSTRUMENTS = ['Maracas', 'Ukelele'];
function syncPlants() {
  for (const tm of [0, 1]) {
    const want = [], tt = teamTraits(tm);
    for (const R of PLANT_RULES) { const tr = tt.find(x => x.name === R.trait), tier = tr ? tr.tier : -1;
      for (let i = 0; i < R.count(tier); i++) want.push({ n: R.name === 'Instrument' ? (INSTRUMENTS[i] || INSTRUMENTS[0]) : R.name, star: R.star ? R.star(tier) : 1, front: !!R.front }); }
    const have = setup.filter(p => p.team === tm && p.plant), keep = [];
    for (const w of want) { let p = have.find(q => q.plant === w.n && !keep.includes(q));
      if (!p) { const tile = freeTile(tm, w.front); if (!tile) continue; p = { plant: w.n, name: w.n, team: tm, ...tile }; setup.push(p); }
      p.name = w.n; p.star = w.star; keep.push(p); }
    for (const p of have) if (!keep.includes(p)) { setup.splice(setup.indexOf(p), 1); if (sel === p) sel = null; }
  }
}

// ---------- thao tác ----------
function placeChamp(name, c, r) {
  const team = sideOf(r), old = at(c, r);
  return mutate(() => {
    if (old && old.plant) { const t = freeTileExcept(team, c, r); if (!t) { flash('Hết ô trống để dời cây.', 'err'); return false; } old.col = t.col; old.row = t.row; }
    if (old && !old.plant) {
      if (old.name === name) { flash(`${name} đã ở ô này.`); return false; }
      const prev = old.name; old.name = name;
      old.items = validateItems(name, old.items || []).ok;
      sel = old; flash(`Thay ${prev} → ${name} (giữ trang bị hợp lệ).`); return;
    }
    const p = { name, team, col: c, row: r, star: addStar }; setup.push(p); sel = p;
    flash(`Đặt ${name} ${addStar}★ — đội ${TEAM_VN[team]} ô ${tileNumber(c, r)}.`);
  });
}
function freeTileExcept(tm, c0, r0) {
  const back = tm === 0 ? ROWS - 1 : 0, dir = tm === 0 ? -1 : 1;
  for (let k = 0; k < HALF; k++) for (const c of [3, 2, 4, 1, 5, 0, 6]) { const r = back + dir * k; if (!(c === c0 && r === r0) && !at(c, r)) return { col: c, row: r }; }
  return null;
}
function quickAdd(name) {
  const d = CH[name], tile = freeTile(addTeam, (d.stats.range || 1) <= 1);
  if (!tile) { flash(`Đội ${TEAM_VN[addTeam]} hết ô trống.`, 'err'); return; }
  placeChamp(name, tile.col, tile.row);
}
function moveUnit(p, c, r) {
  if (p.col === c && p.row === r) return;
  const other = at(c, r), toSide = sideOf(r), fromSide = sideOf(p.row);
  if (p.plant && toSide !== p.team) { flash('Vật đặt chỉ đứng ở nửa sân của đội nó.', 'err'); return; }
  if (other && other.plant && toSide !== fromSide) { flash('Không đổi chỗ với cây sang sân bên kia.', 'err'); return; }
  mutate(() => {
    const from = { col: p.col, row: p.row };
    if (other) { other.col = from.col; other.row = from.row; other.team = sideOf(from.row); }
    p.col = c; p.row = r; p.team = toSide; sel = p;
    remapSetupRefs(setup, [[tileLabel(from.col, from.row), tileLabel(c, r)]].concat(other ? [[tileLabel(c, r), tileLabel(from.col, from.row)]] : []));
    flash(other ? `Đổi chỗ ${p.name} ↔ ${other.name}.` : toSide !== fromSide ? `${p.name} sang đội ${TEAM_VN[toSide]}.` : `Di chuyển ${p.name}.`);
  });
}
function removeUnit(p) {
  if (p.plant) { flash('Vật đặt đi theo mốc tộc/hệ: bỏ bớt tướng của tộc/hệ đó để bỏ.', 'err'); return; }
  mutate(() => { setup.splice(setup.indexOf(p), 1); if (sel === p) sel = null; flash(`Bỏ ${p.name}.`); });
}
// thêm trang bị: thành phần + thành phần đang mang → ghép thành trang bị (như game)
function addItem(p, n) {
  if (!p || p.plant) { flash('Cây không mang trang bị.', 'err'); return false; }
  const items = (p.items || []).slice(), d = IT[n];
  if (d.category === 'component') {
    const i = items.findIndex(x => IT[x] && IT[x].category === 'component' && recipeOf(x, n));
    if (i >= 0) {
      const res = recipeOf(items[i], n), next = items.slice(); next[i] = res;
      const v = validateItems(p.name, next);
      if (!v.errors.length) return mutate(() => { p.items = next; sel = p; flash(`${items[i]} + ${n} → ${res} cho ${p.name}.`, 'ok'); });
    }
  }
  const next = [...items, n], v = validateItems(p.name, next);
  if (v.errors.length) { flash(`${p.name}: ${v.errors[v.errors.length - 1]}`, 'err'); return false; }
  return mutate(() => { p.items = next; sel = p; flash(`${n} → ${p.name}.`); });
}
function removeItem(p, k) { mutate(() => { const it = p.items[k]; p.items = p.items.filter((_, i) => i !== k); flash(`Gỡ ${it} khỏi ${p.name}.`); }); }
function moveItem(p, k, q) {
  if (p === q) return;
  const n = p.items[k]; if (!n) return;
  if (!q || q.plant) { flash('Cây không mang trang bị.', 'err'); return; }
  const v = validateItems(q.name, [...(q.items || []), n]);
  if (v.errors.length) { flash(`${q.name}: ${v.errors[v.errors.length - 1]}`, 'err'); return; }
  mutate(() => { p.items = p.items.filter((_, i) => i !== k); q.items = [...(q.items || []), n]; sel = q; flash(`${n}: ${p.name} → ${q.name}.`); });
}
function setStar(p, s) { if (!p || p.plant || p.star === s) return; mutate(() => { p.star = s; }); }
function setVariant(p, v) { if (!p || p.plant || variantOf(p, setup) === v) return; mutate(() => { p.variant = v; }); }

// ---------- render: pool tướng ----------
const champNames = Object.keys(CH).sort((a, b) => CH[a].cost - CH[b].cost || a.localeCompare(b));
function renderChampPool() {
  const q = $('champQ').value, onBoard = {};
  for (const p of setup) if (!p.plant) onBoard[p.name] = (onBoard[p.name] || 0) + 1;
  let html = '', total = 0;
  // mọi mức giá có trong data (Set 19 có tướng 7 vàng); giá 0 = tướng test, xếp cuối
  const costs = [...new Set(champNames.map(n => CH[n].cost))].sort((a, b) => (a === 0) - (b === 0) || a - b);
  for (const cost of costs) {
    const list = champNames.filter(n => CH[n].cost === cost).filter(n => { const d = CH[n];
      return matches(q, n, chName(n), d.traits.join(' '), d.traits.map(trName).join(' '), roleName(d.role), d.cost + '$', d.cost + ' vang', d.ability.name, abName(n), collab.includes(n) ? 'Collab' : ''); });
    if (!list.length) continue; total += list.length;
    html += `<h2 style="--cc:${COST_VAR(cost)}"><span class="cost-h">● ${cost ? cost + ' vàng' : 'Test'}</span><span class="n">${list.length}</span></h2><div class="cgrid">` +
      list.map(n => `<div class="ch" data-drag="champ" data-name="${esc(n)}" data-tip="champ" style="--cc:${COST_VAR(cost)}">` +
        champImg(n) + (onBoard[n] ? `<b class="cnt">${onBoard[n]}</b>` : '') + (hasAbility(n) ? '' : '<i class="nocode" title="chưa code kỹ năng"></i>') +
        (collab.includes(n) ? '<b class="clb" title="Collab ván này">C</b>' : '') +
        `<span>${esc(chName(n))}</span></div>`).join('') + '</div>';
  }
  $('champPool').innerHTML = html || '<div class="empty">Không có tướng khớp.</div>';
  $('champInfo').textContent = q ? `${total} tướng khớp` : `${champNames.length} tướng · kéo vào bàn, hoặc bấm để thêm vào đội ${TEAM_VN[addTeam]}`;
}
// ---------- render: pool trang bị ----------
const itemMatch = (x, q) => matches(q, x.name, itName(x.name), itDesc(x.name), ITEM_CATS[x.category], Object.keys(x.stats || {}).map(k => STAT_WORDS[k] || k).join(' '),
  compNames(x.name).join(' '), itCompNames(x.name).join(' '), x.category === 'emblem' ? 'emblem an' : '', x.category === 'radiant' ? 'anh sang radiant' : '', x.category === 'artifact' ? 'tao tac artifact' : '');
const itemsOf = (cat, q) => Object.values(IT).filter(x => x.category === cat && itemMatch(x, q)).sort((a, b) => a.name.localeCompare(b.name));
const itemTile = x => `<div class="it ${ITEM_DEFS[x.name] && ITEM_DEFS[x.name].status === 'not-simulated' ? 'ns' : ''}" data-drag="item" data-name="${esc(x.name)}" data-tip="item" style="--ic:${ITEM_COL[x.category]}">` +
  itemImg(x.name) + `<span>${esc(itName(x.name).replace(/^Radiant /, ''))}</span></div>`;
function renderItemPool() {
  const q = $('itemQ').value;
  const sec = (cat, list) => `<h2><span>${ITEM_CATS[cat]}</span><span class="n">${list.length}</span></h2>` +
    (list.length ? `<div class="igrid">${list.map(itemTile).join('')}</div>` : '<div class="empty">—</div>');
  const comp = itemsOf('component', q), core = itemsOf('core', q);
  const tabs = ['artifact', 'radiant', 'emblem'].map(c => [c, itemsOf(c, q)]);
  // đang tìm mà tab hiện tại trống → nhảy sang tab có kết quả
  if (q && !tabs.find(t => t[0] === activeTab)[1].length) { const t = tabs.find(t => t[1].length); if (t) activeTab = t[0]; }
  const cur = tabs.find(t => t[0] === activeTab)[1];
  $('itemPool').innerHTML = sec('component', comp) + sec('core', core) +
    `<div class="tabs" role="tablist">${tabs.map(([c, l]) => `<button role="tab" data-tab="${c}" class="${c === activeTab ? 'on' : ''}">${ITEM_CATS[c]}<span class="n">${l.length}</span></button>`).join('')}</div>` +
    (cur.length ? `<div class="igrid">${cur.map(itemTile).join('')}</div>` : '<div class="empty">Không có trang bị khớp.</div>');
  const n = comp.length + core.length + tabs.reduce((a, t) => a + t[1].length, 0);
  $('itemInfo').textContent = q ? `${n} trang bị khớp` : 'Kéo lên tướng · thành phần + thành phần tự ghép · bấm = thêm cho tướng đang chọn';
}
// ---------- Đánh dấu theo tộc/hệ (cờ trong setup, mỗi đội 1 tướng; thêm tên cờ vào SETUP_FLAGS của engine) ----------
// MARKS[cờ] = { trait, icon, key (phím tắt), label, who, desc: p => chữ }. Không đánh dấu ai → tự chọn tướng đắt nhất của tộc.
// Set 18 có Alpha Mark (Riftbeast) và Rider BFF (Sprykin); Set 19 chưa có.
// max(tm): số tướng đánh dấu tối đa mỗi đội (mặc định 1; đánh dấu thêm → bỏ dấu cũ nhất). auto(tm, members): tướng sim tự chọn khi thiếu dấu.
const MARKS = {
  bias: { trait: 'Heartsteel', icon: '💗', key: 'b', label: 'Heartsteel Bias', who: 'Bias',
    minBp: 3, max: tm => { const tr = teamTraits(tm).find(x => x.name === 'Heartsteel'); return Math.max(1, (tr && traitVarAt('Heartsteel', 'NumBiases', tr.tier)) || 1); },
    desc: p => 'Heartsteel 3: 1 Bias · 5: 2 Bias (đánh dấu thiếu → sim tự chọn tướng Heartsteel đắt nhất).' },
  // any: đánh dấu được mọi tướng (không cần thuộc tộc/hệ), chỉ hiện khi đội có tộc/hệ đó
  spotlight: { trait: 'Manager', any: true, icon: '🔦', key: 's', label: 'Spotlight', who: 'tướng đứng ở ô Spotlight',
    max: tm => augs[tm].some(a => a.name === 'Stakeholder Management') ? 3 : 1,   // lõi Stakeholder Management: +2 ô
    auto: (tm, members) => { const t = tileFromNumber(MANAGER.DEFAULT_TILE, tm); return members.filter(p => p.col === t.col && p.row === t.row); },
    desc: p => `Manager: ô Spotlight = ô đầu trận của tướng được đánh dấu (không đánh dấu → góc phải dưới, ô ${MANAGER.DEFAULT_TILE}). ` +
      'Ai đứng ở ô đó lúc thưởng (đầu trận + mỗi 5 giây) mới nhận.' },
  contract: { trait: 'Record Mogul', any: true, icon: '📝', key: 'h', label: 'Hợp đồng', who: 'tướng có Hợp đồng thu âm',
    max: () => Infinity, auto: () => [],
    desc: p => 'Record Mogul (Dr. Mundo): tướng có hợp đồng +5% Damage Amp, mỗi hạ gục cho Mundo +25 máu. Đánh dấu được nhiều tướng (1 hợp đồng + 1 mỗi 4 vòng).' },
};
const markIcon = k => { const icon = TRAIT_ICONS[MARKS[k].trait]; return icon ? `<img class="mk-ic" src="${esc(icon)}" alt="" draggable="false">` : MARKS[k].icon; };
const traitNamesOf = p => [...new Set([...((champData(p.name, variantOf(p, setup)) || {}).traits || []), ...setupExtraTraits(p, collab),
  ...validateItems(p.name, p.items || []).ok.map(n => (n.match(/^(.+) Emblem$/) || [])[1]).filter(Boolean)])];
const inTrait = (p, tr) => !p.plant && traitNamesOf(p).includes(tr);
const canMark = (p, k) => !p.plant && (MARKS[k].any ? teamTraits(p.team).some(x => x.name === MARKS[k].trait) : inTrait(p, MARKS[k].trait));
const marksOf = p => Object.keys(MARKS).filter(k => canMark(p, k));
function markInfo(k, tm) {
  const M = MARKS[k], tr = teamTraits(tm).find(x => x.name === M.trait);
  const victim = sacrificeOf(tm), members = champsOf(tm).filter(p => M.any || inTrait(p, M.trait));
  const max = M.max ? M.max(tm) : 1, marked = members.filter(p => p[k] && p !== victim);
  const autos = marked.length >= max ? [] : M.auto ? (marked.length ? [] : M.auto(tm, members))
    : members.filter(p => p !== victim && !p[k]).sort((a, b) => CH[b.name].cost - CH[a.name].cost).slice(0, max - marked.length);
  const auto = autos[0] || null;
  const min = M.minBp ?? (tr ? tr.breakpoints[0] : ((typeof SET_TRAITS !== 'undefined' && SET_TRAITS[M.trait] || {}).breakpoints || [3])[0]);
  return { active: !!tr && tr.count >= min, count: tr ? tr.count : 0, min, marked, auto, autos, victim, max };
}
// tướng bị tộc/hệ loại khỏi trận trước khi đánh (Set 18: ô hiến tế Blackthorn) → không được chọn làm tướng đánh dấu
function sacrificeOf(tm) { return null; }
const allMarkInfo = () => [0, 1].map(tm => Object.fromEntries(Object.keys(MARKS).map(k => [k, markInfo(k, tm)])));
function markBadges(p, info) {
  if (p.plant) return '';
  return Object.keys(MARKS).map((k, i) => {
    const a = info[p.team][k], cls = `mk mk-${k} n${i}`;
    if (p[k]) return `<div class="${cls} ${a.active && p !== a.victim ? '' : 'off'}">${markIcon(k)}</div>`;
    return a.autos.includes(p) && a.active ? `<div class="${cls} auto">${markIcon(k)}</div>` : '';
  }).join('');
}
function toggleMark(p, k) {
  const M = MARKS[k];
  if (!p || !canMark(p, k)) { flash(M.any ? `${M.label}: đội chưa có tướng ${M.trait}.` : `${M.label} chỉ dùng cho tướng ${M.trait}.`, 'err'); return; }
  mutate(() => {
    const on = !p[k], max = M.max ? M.max(p.team) : 1;
    if (on) { const others = setup.filter(q => q !== p && q.team === p.team && q[k]);   // tối đa `max` tướng mỗi đội: bỏ dấu cũ nhất
      for (const q of others.slice(0, Math.max(0, others.length - max + 1))) delete q[k]; }
    if (on) p[k] = true; else delete p[k];
    const a = markInfo(k, p.team);
    flash(on ? `${M.label} → ${p.name}.` + (a.active ? '' : ` (đội mới có ${a.count}/${a.min} ${M.trait}: chưa có tác dụng)`)
      : `Bỏ ${M.label} ${p.name}` + (a.auto ? ` — sim sẽ tự chọn ${a.auto.name}.` : '.'), on ? 'ok' : '');
  });
}
// ---------- render: bàn cờ ----------
const W = 100 / 7.5, PITCH = 0.866, GAP = 0.22;
function renderBoard() {
  let html = '';
  const MK = allMarkInfo();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const left = (c + (r & 1 ? 0.5 : 0)) * W, top = (r * PITCH + (r >= HALF ? GAP : 0)) * W;
    const p = at(c, r);
    html += `<div class="cell s${sideOf(r)}" data-c="${c}" data-r="${r}" style="left:${left}cqw;top:${top}cqw"><div class="bg"></div>`;
    if (p) {
      const cost = p.plant ? 1 : CH[p.name].cost, okItems = p.plant ? [] : validateItems(p.name, p.items || []).ok;
      const items = p.items || [];
      html += `<div class="u ${p.plant ? 'plant' : ''} ${p === sel ? 'sel' : ''}" data-drag="unit" data-c="${c}" data-r="${r}" data-tip="unit" aria-label="${esc(p.name)}" style="--cc:${COST_VAR(cost)}">` +
        `<div class="hx ring"></div><div class="hx face">${p.plant ? (plantIcon(p) ? `<img src="${plantIcon(p)}" alt="" draggable="false">` : `<span class="pt">${PLANT_ICON[p.plant] || '🌱'}</span>`) : iconOf(p.name) ? `<img src="${iconOf(p.name)}" alt="" draggable="false">` : ''}</div>` +
        (p.star >= 3 ? `<div class="stars s3">${'★'.repeat(p.star)}</div>` : '') + markBadges(p, MK) +
        `<div class="uit">${items.map((n, k) => unitItemImg(n, `class="ihx ${okItems.includes(n) ? '' : 'bad'}${items.length === 3 && k === 1 ? ' low' : ''}" data-drag="uitem" data-c="${c}" data-r="${r}" data-k="${k}" data-tip="item" data-name="${esc(n)}"`)).join('')}</div></div>`;
    }
    const lb = tileLabel(c, r), going = setup.filter(q => !q.plant && q.goto === lb);
    if (going.length) html += `<div class="gt ${going.includes(sel) ? 'on' : ''}">📍${going.map(q => esc(q.name)).join(', ')}</div>`;
    if (sel && !sel.plant && sel.target === lb && p && p.team !== sel.team) html += '<div class="tg">🎯</div>';
    html += '</div>';
  }
  $('board').innerHTML = html;
}
// ---------- render: tộc/hệ ----------
let traitTips = {};
function renderTraits() {
  traitTips = {};
  for (const tm of [0, 1]) {
    // số ô đội hình: tướng chiếm nhiều ô (CHAMPION_DEFS[..].teamSlots, vd Baron Nashor 2); so với cấp người chơi
    const list = teamTraits(tm), n = champsOf(tm).reduce((k, p) => k + ((CHAMPION_DEFS[p.name] || {}).teamSlots || 1), 0);
    const lvl = Math.min(11, Math.max(1, +$('plevel').value || 8)), over = n > lvl;
    $('traits' + tm).innerHTML = `<span class="who" style="color:var(${tm ? '--red' : '--blue'})" title="ô đội hình đã dùng / cấp người chơi">${TEAM_VN[tm]} · <span style="${over ? 'color:var(--red);font-weight:700' : ''}">${n}/${lvl}</span></span>` + (list.map(tr => {
      const def = TRAIT_DEFS[tr.name], ns = !def || def.status === 'not-simulated';
      const id = tm + ':' + tr.name; traitTips[id] = tr;
      const on = tr.tier >= 0, top = on && tr.next == null;
      const icon = TRAIT_ICONS[tr.name];
      const bps = tr.breakpoints.map((bp, i) => `<span class="bp ${i === tr.tier ? 'cur' : i < tr.tier ? 'hit' : ''}">${bp}</span>`).join('<span class="bp-sep">›</span>');
      return `<span class="tr ${on ? 'on' : ''} ${top ? 'top' : ''}" data-tip="trait" data-name="${esc(id)}">` +
        `<span class="tr-ic"><span class="tr-ic-in">${icon ? `<img src="${esc(icon)}" alt="" draggable="false" loading="lazy">` : `<i>${esc(tr.name.slice(0, 1))}</i>`}</span></span>` +
        `<span class="tr-main"><span class="tr-top"><span class="tr-count">${tr.count}</span><span class="tr-name">${esc(trName(tr.name))}${ns ? '*' : ''}</span></span>` +
        `<span class="tr-bps">${bps}</span></span></span>`;
    }).join('') || '<span class="tr tr-empty">chưa có tướng</span>');
  }
}
// ---------- render: chi tiết tướng đang chọn ----------
function renderDetail() {
  const p = sel && setup.includes(sel) ? sel : null; sel = p;
  if (!p) {
    $('detail').innerHTML = `<div class="hints"><ul style="margin:0;padding-left:18px">
      <li><b>Kéo tướng</b> từ trái vào ô — nửa dưới là đội Xanh, nửa trên là Đỏ. Thả lên tướng có sẵn = thay tướng.</li>
      <li><b>Bấm tướng</b> ở pool = thêm vào đội đang chọn (cận chiến hàng trước, tầm xa hàng sau).</li>
      <li><b>Kéo tướng trên bàn</b> sang ô khác = di chuyển / đổi chỗ (kéo sang nửa kia = đổi đội). Kéo ra ngoài bàn hoặc chuột phải = bỏ.</li>
      <li><b>Kéo trang bị</b> lên tướng. Thành phần thả lên tướng đang có thành phần → tự ghép. Kéo trang bị dưới tướng sang tướng khác / ra ngoài = chuyển / gỡ.</li>
      <li>Phím: <b>1 2 3</b> = sao · <b>Delete</b> = bỏ tướng · <b>Ctrl+Z</b> = hoàn tác · <b>/</b> = tìm tướng · <b>Ctrl+Enter</b> = bắt đầu.</li>
      <li>Chấm xám ở góc icon = tướng chưa code kỹ năng (chỉ đánh thường). * = chưa mô phỏng hiệu ứng.</li></ul></div>`;
    return;
  }
  if (p.plant) {
    const pIcon = plantIcon(p);
    $('detail').innerHTML = `<div class="nmL">${pIcon ? `<img src="${pIcon}" alt="" style="width:28px;height:28px;vertical-align:middle;border-radius:4px;margin-right:6px;object-fit:cover">` : (PLANT_ICON[p.plant] || '')} ${esc(p.plant)} · ${p.star}★</div><div class="desc">Vật đặt trên bàn (do tộc/hệ tạo): không phải tướng, không tính tộc/hệ, không gắn trang bị. Đội ${TEAM_VN[p.team]}, tự thêm/bớt theo mốc tộc/hệ. Kéo để đổi chỗ trong sân nhà.${/^(Instrument|Maracas|Ukelele)$/.test(p.plant || '') ? '\nNhạc cụ Beach Pop: tăng sức mạnh cho đồng minh đứng kề (≤1 ô).' : p.plant === 'Infernal Idol' ? '\nThần Tượng Hỏa Ngục (Rock): vào trận được triệu hồi tại ô này và đánh như một tướng.' : p.plant === 'Rakan Clone' ? '\nRakan Clone (Boy Band): bản sao của Rakan, đánh và nhận trang bị như Rakan.' : ''}</div>`;
    return;
  }
  const d = CH[p.name], def = CHAMPION_DEFS[p.name], items = p.items || [], v = validateItems(p.name, items);
  let markCtl = '', markTxt = '';
  for (const k of marksOf(p)) {
    const M = MARKS[k], a = markInfo(k, p.team), note = M.desc(p);
    markCtl += `<button data-mark="${k}" class="mk-${k} ${p[k] ? 'mkOn' : ''}" title="${M.label} (phím ${M.key.toUpperCase()})">${markIcon(k)} ${M.label}${p[k] ? ' ✓' : ''}</button>`;
    markTxt += `<div class="${a.active ? 'desc' : 'warn'}" style="margin-top:6px">${M.trait} ${a.count}${a.active ? '' : '/' + a.min} · ` +
      (!a.active ? `chưa đủ ${a.min} ${M.trait}: ${M.label} chưa có tác dụng.`
        : p === a.victim ? `tướng này bị tộc/hệ loại trước trận — sim chọn ${M.who} khác: ${(a.marked[0] || a.auto || {}).name || '–'}.`
        : p[k] ? `tướng này là ${M.who}.` : a.autos.includes(p) ? `chưa đánh dấu — sim đang tự chọn tướng này${M.auto ? '' : ' (đắt nhất)'}.`
        : `${M.who}: ${[...a.marked, ...a.autos].map(q => q.name).join(', ') || '–'}.`) + (note ? '\n' + esc(note) : '') + '</div>';
  }
  let slots = '';
  for (let k = 0; k < RULES.ITEM_SLOTS; k++) {
    const n = items[k];
    slots += n ? `<div class="slot full" data-tip="item" data-name="${esc(n)}">${itemImg(n)}<span>${esc(itName(n))}</span><button class="x" data-rmitem="${k}" title="Gỡ">×</button></div>`
      : `<div class="slot"><span class="e">ô trống — kéo trang bị vào tướng</span></div>`;
  }
  $('detail').innerHTML = `<div class="top" style="--cc:${COST_VAR(d.cost)}">${champImg(p.name)}<div class="meta">
      <div class="nmL">${esc(chName(p.name))} <span class="sub">· ${d.cost}$ · ${esc(roleName(d.role))} · đội ${TEAM_VN[p.team]} ô ${tileNumber(p.col, p.row)}</span></div>
      <div class="sub">${esc(traitNamesOf(p).map(trName).join(' · '))}</div>
      <div class="row"><span class="seg">${[1, 2, 3].map(s => `<button data-setstar="${s}" class="${p.star === s ? 'on' : ''}">${s}★</button>`).join('')}</span>
        ${variantsOf(p.name).length ? `<span class="seg" title="Cấp nâng TỰ ĐỘNG theo bàn (Seraphine: 1 tướng 3★ cùng đội → Rising Star, 4 → Superstar)">${variantsOf(p.name).map(v => `<button disabled data-setvariant="${esc(v)}" class="${variantOf(p, setup) === v ? 'on' : ''}">${esc(v)}</button>`).join('')}</span>` : ''}
        ${markCtl}<button id="delSel" style="margin-left:auto">Bỏ tướng</button></div></div></div>
    ${markTxt}
    ${propCtl(p)}
    ${startCtl(p)}
    <div class="slots">${slots}</div>
    ${v.errors.length ? `<div class="warn">${v.errors.map(esc).join('<br>')}</div>` : ''}
    <div class="desc"><b>${esc(abName(p.name))}</b>: ${esc(cleanDesc(abDesc(p.name)))}</div>
    ${hasAbility(p.name) ? '' : '<div class="warn">Chưa code kỹ năng: tướng chỉ đánh thường.</div>'}
    ${def && def.notes ? `<div class="desc" style="margin-top:6px"><b>Giả định:</b> ${esc(def.notes)}</div>` : ''}`;
}
// ---------- thuộc tính đặc biệt (engine SETUP_PROPS): lựa chọn / tiến trình ngoài trận ----------
// team: lựa chọn của cả đội → ghi cho mọi tướng của tộc/hệ đó trong đội.
const propKeys = p => propsFor(p.name, traitNamesOf(p));
const teamTier = (tm, tr) => (teamTraits(tm).find(x => x.name === tr) || { tier: -1 }).tier;
function propCtl(p) {
  const keys = propKeys(p); if (!keys.length) return '';
  let h = '';
  for (const k of keys) {
    const P = SETUP_PROPS[k], v = p[k];
    const seg = (vals, cur, lab = x => x) => `<span class="seg">${vals.map(x => `<button data-prop="${k}" data-val="${esc(x ?? '')}" class="${(cur ?? '') === (x ?? '') ? 'on' : ''}">${esc(lab(x))}</button>`).join('')}</span>`;
    if (k === 'band') h += `<div class="prow"><span class="sub">🎤 ${P.label}:</span>${seg([null, ...P.values], v ?? null, x => x || 'chưa chọn')}</div>` +
      `<div class="desc">Sona nhận tộc/hệ của ban được chọn (tính vào số đếm). AD% / tốc đánh% cộng thêm đổi thành AP.${v === 'Heartsteel' ? ' Heartsteel: Sona là Bias → +2/2/30 hồi mana; cả đội +5% hồi máu/khiên.' : ''}</div>`;
    else if (P.type === 'int') h += `<div class="prow"><span class="sub">${k === 'instruments' ? '🎻' : '❤️'} ${P.label}:</span>` +
      `<input type="number" data-prop="${k}" min="${P.min}" max="${P.max}" value="${v ?? P.min}">` +
      `<span class="sub">${k === 'instruments' ? `cả đội +${3 * (v || 0)}% AP, Malzahar +${6 * (v || 0)}% (tối đa 5)` : 'máu tích qua các ván (hạ gục của tướng có hợp đồng)'}</span></div>`;
    else if (k === 'side') { const on = teamTier(p.team, P.trait) >= 0;
      h += `<div class="prow"><span class="sub">💿 ${P.label}:</span>${seg(P.values, v || 'A', x => 'Mặt ' + x)}` +
        `<span class="sub">${(v || 'A') === 'A' ? 'A (thắng): +18/30% sát thương chuẩn' : 'B (thua): không có hiệu ứng trong trận'} · cả đội${on ? '' : ' (True Damage chưa kích hoạt)'}</span></div>`; }
    else if (k === 'mix') {
      const tier = teamTier(p.team, P.trait), total = tier >= 0 ? traitVarAt('Illbeats', 'Remix', tier) : 0;
      const mult = tier >= 0 ? traitVarAt('Illbeats', 'StatMult', tier) : 1, cap = traitVarAt('Illbeats', 'MaxRemixPerChannel', 0) || 10;
      const cur = v || {}, used = MIX_KEYS.reduce((a, x) => a + (cur[x] || 0), 0);
      const names = { hp: 'Máu', ad: 'AD', ap: 'AP', gold: 'Vàng rơi' };
      h += `<div class="prow"><span class="sub">🎚️ ${P.label} — cả đội:</span><span class="sub">${v ? `${used}/${total || '?'} dB` : 'tự chia (sát thương AD/AP trước, dư vào máu)'}</span>` +
        (v ? '<button data-prop="mix" data-val="">Tự chia</button>' : '') + `</div><div class="mix">` +
        MIX_KEYS.map(x => `<span>${names[x]}</span><input type="number" data-mix="${x}" min="0" max="${cap}" value="${cur[x] || 0}">` +
          `<span class="sub">= ${+(((cur[x] || 0) * ILLBEATS_PER_DB * mult) * 100).toFixed(1)}%</span><span></span>`).join('') + '</div>' +
        `<div class="${tier >= 0 && used > total ? 'warn' : 'desc'}">1 dB = 1.6% (tối đa ${cap} dB = 16% mỗi chỉ số)${mult > 1 ? `, mốc 4 ×${mult}` : ''}; tướng không phải Illbeats nhận 50%.` +
        (tier < 0 ? ' Illbeats chưa kích hoạt.' : used > total ? ` Vượt ${total} dB của mốc: sim cắt bớt theo thứ tự máu → AD → AP → vàng.` : '') + '</div>';
    }
  }
  return `<div class="props"><div class="ph">Thuộc tính đặc biệt</div>${h}</div>`;
}
function setProp(p, k, v) {
  const P = SETUP_PROPS[k];
  mutate(() => {
    const list = P.team ? setup.filter(q => !q.plant && q.team === p.team && propKeys(q).includes(k)) : [p];
    for (const q of list) { if (v == null) delete q[k]; else q[k] = typeof v === 'object' ? { ...v } : v; }
    sel = p; flash(`${P.label}: ${v == null ? 'mặc định' : typeof v === 'object' ? propText(k, v) : v}${P.team ? ` (cả đội ${TEAM_VN[p.team]})` : ''}.`, 'ok');
  });
}
// ---------- cài đặt đầu giao tranh: mục tiêu + ô đi tới (engine SETUP_REFS) ----------
let pickGoto = null;                               // tướng đang chờ bấm ô để đặt goto
function startCtl(p) {
  const foes = setup.filter(q => q.team !== p.team).sort((a, b) => tileNumber(a.col, a.row) - tileNumber(b.col, b.row));
  const tgtOk = !p.target || foes.some(q => tileLabel(q.col, q.row) === p.target);
  const opt = (v, l) => `<option value="${esc(v)}" ${p.target === v ? 'selected' : ''}>${esc(l)}</option>`;
  return `<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap;align-items:center">
    <span class="sub">Đầu trận:</span>
    <label class="sub">🎯 Mục tiêu <select id="selTarget">${opt('', 'tự động')}${foes.map(q => opt(tileLabel(q.col, q.row), `${chName(q.name)} · ${tileLabel(q.col, q.row)}`)).join('')}
      ${tgtOk ? '' : opt(p.target, `(trống) · ${p.target}`)}</select></label>
    <button id="pickGoto" class="${pickGoto === p ? 'mkOn' : ''}" style="--mc:#2a6b4a" title="Bấm rồi chọn ô trên bàn (phím G)">📍 Đi tới: ${p.goto ? esc(p.goto) : 'tự động'}</button>
    ${p.goto ? '<button id="clrGoto" title="Bỏ ô đi tới">×</button>' : ''}</div>` +
    (tgtOk ? '' : `<div class="warn">Không có địch ở ô ${esc(p.target)}: vào trận sẽ tự chọn mục tiêu.</div>`) +
    (p.target || p.goto ? `<div class="desc" style="margin-top:4px">Mục tiêu đặt sẵn được giữ tới đòn đánh đầu tiên (hoặc khi nó chết). Ô đi tới: đi thẳng tới đó trước, chưa đánh / chưa cast; bị chặn quá ${GOTO_GIVEUP}s thì bỏ.</div>` : '');
}
function setStartTarget(p, v) { mutate(() => { if (v) p.target = v; else delete p.target; sel = p; flash(v ? `${p.name}: mục tiêu đầu trận ${v}.` : `${p.name}: tự chọn mục tiêu.`, 'ok'); }); }
function setPickGoto(p) { pickGoto = p && pickGoto !== p ? p : null; document.body.classList.toggle('pickGoto', !!pickGoto);
  if (pickGoto) flash(`Bấm ô trên bàn để ${p.name} đi tới đầu trận (Esc = hủy).`); renderDetail(); }
function setGoto(p, lb) { pickGoto = null; document.body.classList.remove('pickGoto');
  mutate(() => { if (lb) p.goto = lb; else delete p.goto; sel = p; flash(lb ? `${p.name}: đầu trận đi tới ô ${lb}.` : `${p.name}: bỏ ô đi tới.`, 'ok'); }); }
// đang chọn ô goto: bấm ô bất kỳ (kể cả ô có tướng) → đặt; chặn kéo thả
$('board').addEventListener('pointerdown', e => {
  if (!pickGoto) return;
  const c = e.target.closest('.cell'); e.preventDefault(); e.stopPropagation();
  if (c) setGoto(pickGoto, tileLabel(+c.dataset.c, +c.dataset.r));
}, true);
function renderAll() { renderBoard(); renderTraits(); renderDetail(); renderChampPool(); renderCollab(); renderAugs(); }
// ---------- Collab: 7 ô lục giác, kéo tướng vào (pool / bàn cờ), kéo ô ↔ ô = đổi chỗ, kéo ra / chuột phải = bỏ ----------
function renderCollab() {
  $('collabSlots').innerHTML = [...Array(COLLAB_MAX).keys()].map(i => { const n = collab[i];
    return n ? `<div class="cslot full" data-cslot="${i}" data-drag="collab" data-i="${i}" data-tip="champ" data-name="${esc(n)}" title="${esc(chName(n))}">` +
        `<div class="hx ring"></div><div class="hx face">${champImg(n)}</div><span class="nm">${esc(chName(n))}</span></div>`
      : `<div class="cslot" data-cslot="${i}" title="Kéo tướng vào đây (hoặc chọn tướng trên bàn rồi bấm ô này)">` +
        `<div class="hx ring"></div><div class="hx face"><span class="plus">+</span></div><span class="no">${i + 1}</span></div>`; }).join('');
  $('collabN').textContent = `${collab.length}/${COLLAB_MAX}`;
}
function setCollab(list) { collab = collabList(list); saveOpts(); syncPlants(); renderAll(); }
const collabSlotAt = (x, y) => { const el = document.elementFromPoint(x, y), c = el && el.closest('.cslot'); return c ? { el: c, i: +c.dataset.cslot } : null; };
// thả tướng `name` vào ô i (from = ô gốc khi kéo từ ô Collab). Đã có ở ô khác → đổi chỗ; ô có tướng → thay.
function dropCollab(i, name, from) {
  const list = collab.slice(), j = from ?? list.indexOf(name);
  if (j >= 0) { if (i >= list.length) { list.splice(j, 1); list.push(name); } else [list[j], list[i]] = [list[i], list[j]]; }
  else if (i < list.length) list[i] = name;
  else if (list.length < COLLAB_MAX) list.push(name);
  setCollab(list);
}
function removeCollab(i) { const n = collab[i]; if (!n) return; setCollab(collab.filter((_, k) => k !== i)); flash(`Bỏ ${n} khỏi Collab.`); }
// bấm ô trống khi đang chọn tướng trên bàn = thêm tướng đó
$('collabSlots').addEventListener('click', e => { const c = e.target.closest('.cslot:not(.full)');
  if (c && sel && !sel.plant) dropCollab(+c.dataset.cslot, sel.name); });
$('collabClear').onclick = () => { setCollab([]); flash('Đã bỏ hết tướng Collab.'); };

// ---------- tooltip ----------
const tip = $('tip');
function tipHtml(kind, name) {
  if (kind === 'champ' || kind === 'unit') {
    const d = CH[name]; if (!d) return `<div class="h">${esc(chName(name))}</div><div class="s">Vật đặt trên bàn</div>`;
    return `<div class="h" style="color:${COST_VAR(d.cost)}">${esc(chName(name))} <span class="s">· ${d.cost}$ · ${esc(roleName(d.role))}</span></div>` +
      `<div class="s">${esc([...new Set([...d.traits, ...collabTraitsOf(name, collab)])].map(trName).join(' · '))} · HP ${d.stats.hp} · tầm ${d.stats.range}</div>` +
      `<div class="d"><b>${esc(abName(name))}</b>: ${esc(cleanDesc(abDesc(name)).slice(0, 420))}</div>` +
      (hasAbility(name) ? '' : '<div class="d" style="color:var(--gold)">Chưa code kỹ năng.</div>');
  }
  if (kind === 'item') {
    const d = IT[name]; if (!d) return esc(name);
    const parts = itCompNames(name), def = ITEM_DEFS[name];
    let h = `<div class="h" style="color:${ITEM_COL[d.category]}">${esc(itName(name))}</div><div class="s">${ITEM_CATS[d.category]}${d.unique ? ' · unique' : ''}` +
      `${parts.length ? ' · ' + parts.map(esc).join(' + ') : ''}</div>`;
    if (d.statsText) h += `<div class="d">${esc(statsText(d))}</div>`;
    const desc = itDesc(name); if (desc) h += `<div class="d">${esc(cleanDesc(desc).slice(0, 500))}</div>`;
    if (def && def.status === 'not-simulated') h += `<div class="d" style="color:var(--gold)">* Chưa mô phỏng hiệu ứng.</div>`;
    if (d.category === 'component') {
      const outs = Object.keys(COMP_BY_KEY).map(k => COMP_BY_KEY[k]).map(o => [o, recipeOf(name, o)]).filter(x => x[1]);
      h += `<div class="rec">${outs.map(([o, r]) => `<span>${itemImg(o)}→${itemImg(r)}</span>`).join('')}</div>`;
    }
    return h;
  }
  if (kind === 'trait') {
    const tr = traitTips[name]; if (!tr) return '';
    const D = typeof SET_TRAITS !== 'undefined' ? SET_TRAITS : {}, d = D[tr.name] || {}, def = TRAIT_DEFS[tr.name];
    const levels = LOC.traitLevels?.[tr.name]?.length ? LOC.traitLevels[tr.name].map(l => `(${l.n}) ${cleanDesc(l.text)}`).join('\n')
      : Object.entries(d.levels || {}).map(([k, v]) => `(${k}) ${cleanDesc(v)}`).join('\n');
    return `<div class="h">${esc(trName(tr.name))} <span class="s">${tr.count} · ${tr.breakpoints.join('/')}</span></div>` +
      (trDesc(tr.name) ? `<div class="d">${esc(cleanDesc(trDesc(tr.name)))}</div>` : '') +
      (levels ? `<div class="d">${esc(levels)}</div>` : '') +
      (def && def.notes ? `<div class="d s">Sim: ${esc(def.notes)}</div>` : '');
  }
  return '';
}
let tipEl = null;
document.addEventListener('pointerover', e => {
  if (drag || e.pointerType === 'touch') return;
  const el = e.target.closest('[data-tip]');
  if (el === tipEl) return; tipEl = el;
  if (!el) { tip.style.display = 'none'; return; }
  let name = el.dataset.name;
  if (el.dataset.tip === 'unit') { const p = at(+el.dataset.c, +el.dataset.r); name = p ? p.name : ''; }
  const h = tipHtml(el.dataset.tip, name); if (!h) { tip.style.display = 'none'; return; }
  tip.innerHTML = h; tip.style.display = 'block'; posTip(e);
});
document.addEventListener('pointermove', e => { if (tip.style.display === 'block' && !drag) posTip(e); });
function posTip(e) {
  const w = tip.offsetWidth, h = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
  let x = e.clientX + 16, y = e.clientY + 16;
  if (x + w > vw - 8) x = e.clientX - w - 12; if (y + h > vh - 8) y = Math.max(8, vh - h - 8);
  tip.style.left = Math.max(8, x) + 'px'; tip.style.top = y + 'px';
}

// ---------- kéo thả (pointer events: chuột + cảm ứng) ----------
let drag = null;
const ghost = $('ghost');
function cellAt(x, y) { const el = document.elementFromPoint(x, y); const c = el && el.closest('.cell'); return c ? { el: c, c: +c.dataset.c, r: +c.dataset.r } : null; }
function onBoardArea(x, y) { const b = $('board').getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }
document.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const el = e.target.closest('[data-drag]'); if (!el) return;
  const kind = el.dataset.drag, d = { kind, el, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId };
  if (kind === 'champ' || kind === 'item') d.name = el.dataset.name;
  else if (kind === 'collab') { d.i = +el.dataset.i; d.name = collab[d.i]; if (!d.name) return; }
  else { d.unit = at(+el.dataset.c, +el.dataset.r); if (!d.unit) return; if (kind === 'uitem') d.k = +el.dataset.k, d.name = d.unit.items[d.k]; }
  e.preventDefault(); e.stopPropagation(); drag = d;
  // preventDefault giữ focus ở ô tìm kiếm → phím 1/2/3, Delete sẽ gõ vào ô đó; bỏ focus khi bấm tướng trên bàn
  if ((kind === 'unit' || kind === 'uitem') && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
});
let hot = null;
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.moved) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    drag.moved = true; document.body.classList.add('dragging'); tip.style.display = 'none'; tipEl = null;
    const isItem = drag.kind === 'item' || drag.kind === 'uitem';
    ghost.className = isItem ? 'item' : '';
    ghost.innerHTML = isItem ? itemImg(drag.name) : drag.kind === 'champ' || drag.kind === 'collab' ? champImg(drag.name)
      : drag.unit.plant ? (plantIcon(drag.unit) ? `<img src="${plantIcon(drag.unit)}" alt="" draggable="false">` : `<div class="ph" style="font-size:26px">${PLANT_ICON[drag.unit.plant] || '🌱'}</div>`) : champImg(drag.unit.name);
    ghost.style.display = 'block';
    if (drag.kind === 'unit' || drag.kind === 'collab') drag.el.classList.add('lift');
  }
  ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
  const t = cellAt(e.clientX, e.clientY), cs = !t && collabSlotAt(e.clientX, e.clientY), next = t ? t.el : cs ? cs.el : null;
  if (hot !== next) { if (hot) hot.classList.remove('hot', 'bad'); hot = next;
    if (hot) hot.classList.add((t ? dropOk(drag, t) : collabDropOk(drag)) ? 'hot' : 'bad'); }
});
// thả vào ô Collab: tướng từ pool, tướng trên bàn (không phải vật đặt), ô Collab khác
const collabDropOk = d => d.kind === 'champ' || d.kind === 'collab' || (d.kind === 'unit' && !d.unit.plant);
function dropOk(d, t) {
  const p = at(t.c, t.r);
  if (d.kind === 'champ') return true;
  if (d.kind === 'collab') return false;              // ô Collab → chỉ kéo sang ô Collab khác / ra ngoài để bỏ
  if (d.kind === 'unit') { if (d.unit.plant) return sideOf(t.r) === d.unit.team; return !(p && p.plant && sideOf(t.r) !== sideOf(d.unit.row)); }
  return !!p && !p.plant;                          // trang bị: phải thả lên tướng
}
function endDrag(e, cancel) {
  const d = drag; drag = null;
  if (hot) { hot.classList.remove('hot', 'bad'); hot = null; }
  ghost.style.display = 'none'; document.body.classList.remove('dragging');
  if (!d) return;
  if (d.kind === 'unit' || d.kind === 'collab') d.el.classList.remove('lift');
  if (cancel) return;
  if (!d.moved) { click(d); return; }
  const cs = collabSlotAt(e.clientX, e.clientY);
  if (cs && collabDropOk(d)) {
    if (d.kind === 'unit') renderBoard();            // tướng vẫn ở trên bàn, chỉ thêm tên vào Collab
    dropCollab(cs.i, d.kind === 'unit' ? d.unit.name : d.name, d.kind === 'collab' ? d.i : undefined); return; }
  if (d.kind === 'collab') { removeCollab(d.i); return; }
  const t = cellAt(e.clientX, e.clientY), target = t && at(t.c, t.r);
  if (d.kind === 'champ') { if (t) placeChamp(d.name, t.c, t.r); return; }
  if (d.kind === 'unit') {
    if (t) moveUnit(d.unit, t.c, t.r);
    else if (!onBoardArea(e.clientX, e.clientY)) removeUnit(d.unit);
    else renderBoard();
    return;
  }
  if (d.kind === 'item') { if (target) addItem(target, d.name); else if (t) flash('Thả trang bị lên một tướng.', 'err'); return; }
  if (d.kind === 'uitem') {
    if (target) moveItem(d.unit, d.k, target);
    else if (!onBoardArea(e.clientX, e.clientY)) removeItem(d.unit, d.k);
  }
}
document.addEventListener('pointerup', e => endDrag(e, false));
document.addEventListener('pointercancel', e => endDrag(e, true));
function click(d) {
  if (d.kind === 'collab') return;
  if (d.kind === 'champ') quickAdd(d.name);
  else if (d.kind === 'item') { if (sel && !sel.plant) addItem(sel, d.name); else flash('Chọn một tướng trên bàn trước (hoặc kéo trang bị lên tướng).', 'err'); }
  else { sel = d.unit; renderBoard(); renderDetail(); }        // luôn chọn (bỏ chọn: Esc / bấm ô trống)
}
// chuột phải: bỏ tướng / gỡ trang bị
document.addEventListener('contextmenu', e => {
  const cs = e.target.closest('[data-drag="collab"]'); if (cs) { e.preventDefault(); removeCollab(+cs.dataset.i); return; }
  const el = e.target.closest('[data-drag="unit"],[data-drag="uitem"]'); if (!el) return;
  e.preventDefault(); const p = at(+el.dataset.c, +el.dataset.r); if (!p) return;
  if (el.dataset.drag === 'uitem') removeItem(p, +el.dataset.k); else removeUnit(p);
});
// bấm vào nền bàn (ô trống) = bỏ chọn
$('board').addEventListener('pointerdown', e => { if (!e.target.closest('[data-drag]') && sel) { sel = null; renderBoard(); renderDetail(); } });

// ---------- các nút ----------
$('detail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !sel) return;
  if (b.dataset.setstar) setStar(sel, +b.dataset.setstar);
  else if (b.dataset.setvariant) setVariant(sel, b.dataset.setvariant);
  else if (b.dataset.rmitem != null) removeItem(sel, +b.dataset.rmitem);
  else if (b.dataset.mark) toggleMark(sel, b.dataset.mark);
  else if (b.dataset.prop) setProp(sel, b.dataset.prop, b.dataset.val === '' ? null : parseProp(b.dataset.prop, b.dataset.val));
  else if (b.id === 'delSel') removeUnit(sel);
  else if (b.id === 'pickGoto') setPickGoto(sel);
  else if (b.id === 'clrGoto') setGoto(sel, null);
});
$('detail').addEventListener('change', e => {
  if (!sel) return;
  if (e.target.id === 'selTarget') setStartTarget(sel, e.target.value);
  else if (e.target.dataset.prop) setProp(sel, e.target.dataset.prop, parseProp(e.target.dataset.prop, e.target.value));
  else if (e.target.dataset.mix) { const m = { ...(sel.mix || {}) }; m[e.target.dataset.mix] = Math.min(10, Math.max(0, Math.round(+e.target.value || 0)));
    setProp(sel, 'mix', m); }
});
$('itemPool').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { activeTab = b.dataset.tab; saveOpts(); renderItemPool(); } });
function setTeam(t) { addTeam = t; $('team0').classList.toggle('on', t === 0); $('team1').classList.toggle('on', t === 1); saveOpts(); renderChampPool(); }
$('team0').onclick = () => setTeam(0); $('team1').onclick = () => setTeam(1);
function setAddStar(s) { addStar = s; for (const b of $('starSeg').children) b.classList.toggle('on', +b.dataset.star === s); saveOpts(); }
$('starSeg').onclick = e => { const b = e.target.closest('[data-star]'); if (b) setAddStar(+b.dataset.star); };
$('undo').onclick = undo;
$('clear0').onclick = () => { selectedComps[0] = null; saveOpts(); openCompPicker = null; renderCompPickers(); if (champsOf(0).length) mutate(() => { setup = setup.filter(p => p.team !== 0); sel = null; flash('Đã xóa đội Xanh (Ctrl+Z để hoàn tác).'); }); };
$('clear1').onclick = () => { selectedComps[1] = null; saveOpts(); openCompPicker = null; renderCompPickers(); if (champsOf(1).length) mutate(() => { setup = setup.filter(p => p.team !== 1); sel = null; flash('Đã xóa đội Đỏ (Ctrl+Z để hoàn tác).'); }); };
// Đội mẫu thật từ tier list Set 19 (packages/shared/data/set19-comps.json): hex + trang bị đúng.
const SAMPLE_TEAMS = {"arcanist":{"label":"Arcanist Shyvana","setup":[{"name":"Annie","team":0,"col":3,"row":6,"star":2},{"name":"Braum","team":0,"col":4,"row":4,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Galio","team":0,"col":2,"row":4,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Jinx","team":0,"col":6,"row":7,"star":2,"items":["Guinsoo's Rageblade","Infinity Edge","Last Whisper"]},{"name":"Lucian","team":0,"col":4,"row":7,"star":2},{"name":"Mel","team":0,"col":0,"row":7,"star":2,"items":["Blue Buff","Morellonomicon","Void Staff"]},{"name":"Shyvana","team":0,"col":3,"row":4,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Smeech","team":0,"col":2,"row":6,"star":2,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Yuumi","team":0,"col":1,"row":7,"star":2,"items":["Blue Buff","Jeweled Gauntlet","Striker's Flail"]},{"name":"Amumu","team":1,"col":3,"row":3,"star":3,"items":["Evenshroud","Gargoyle Stoneplate","Sunfire Cape"]},{"name":"Briar","team":1,"col":5,"row":1,"star":3,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Camille","team":1,"col":0,"row":0,"star":2},{"name":"Kayn","team":1,"col":6,"row":0,"star":2},{"name":"Viego","team":1,"col":6,"row":1,"star":3,"items":["Edge of Night","Hand Of Justice","Infinity Edge"]},{"name":"Yasuo","team":1,"col":1,"row":0,"star":2,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Yone","team":1,"col":5,"row":0,"star":2,"items":["Last Whisper","Sterak's Gage","Titan's Resolve"]}]},"slayer":{"label":"Slayer Viego Amumu","setup":[{"name":"Amumu","team":0,"col":3,"row":4,"star":3,"items":["Evenshroud","Gargoyle Stoneplate","Sunfire Cape"]},{"name":"Briar","team":0,"col":1,"row":6,"star":3,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Camille","team":0,"col":6,"row":7,"star":2},{"name":"Kayn","team":0,"col":0,"row":7,"star":2},{"name":"Viego","team":0,"col":0,"row":6,"star":3,"items":["Edge of Night","Hand Of Justice","Infinity Edge"]},{"name":"Yasuo","team":0,"col":5,"row":7,"star":2,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Yone","team":0,"col":1,"row":7,"star":2,"items":["Last Whisper","Sterak's Gage","Titan's Resolve"]},{"name":"Annie","team":1,"col":3,"row":1,"star":2},{"name":"Braum","team":1,"col":2,"row":3,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Galio","team":1,"col":4,"row":3,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Jinx","team":1,"col":0,"row":0,"star":2,"items":["Guinsoo's Rageblade","Infinity Edge","Last Whisper"]},{"name":"Lucian","team":1,"col":2,"row":0,"star":2},{"name":"Mel","team":1,"col":6,"row":0,"star":2,"items":["Blue Buff","Morellonomicon","Void Staff"]},{"name":"Shyvana","team":1,"col":3,"row":3,"star":2,"items":["Gargoyle Stoneplate","Spirit Visage","Warmog's Armor"]},{"name":"Smeech","team":1,"col":4,"row":1,"star":2,"items":["Bloodthirster","Sterak's Gage","Titan's Resolve"]},{"name":"Yuumi","team":1,"col":5,"row":0,"star":2,"items":["Blue Buff","Jeweled Gauntlet","Striker's Flail"]}]}};
function loadSample(key) {
  const s = SAMPLE_TEAMS[key]; if (!s) return;
  mutate(() => {
    setup = s.setup.map(p => ({ ...p, items: p.items ? p.items.slice() : undefined }));
    sel = null; selectedComps[0] = null; selectedComps[1] = null; openCompPicker = null; syncPlants();
    restoreCompSelections(); saveOpts(); renderCompPickers();
    flash(`Đã tải đội mẫu: ${s.label} (Ctrl+Z để hoàn tác).`);
  });
}
$('sampleArcanist').onclick = () => loadSample('arcanist');
$('sampleSlayer').onclick = () => loadSample('slayer');
function loadComp(team, id) {
  const c = COMPS.find(x => x.id === id); if (!c) return;
  mutate(() => {
    const units = c.units.map(u => {
      const tile = compTile(team, u);
      if (BOARD_SUMMONS.has(u.name)) return { plant: u.name, name: u.name, team, col: tile.col, row: tile.row, star: 1 };
      const items = (u.items || []).filter(n => IT[n]);
      return { name: u.name, team, col: tile.col, row: tile.row, star: u.star || 2,
        ...(items.length ? { items: items.slice() } : {}) };
    });
    setup = [...setup.filter(p => p.team !== team), ...units];
    sel = null; syncPlants();
    flash(`Đã nạp comp ${c.label} cho đội ${TEAM_VN[team]} (Ctrl+Z để hoàn tác).`);
  });
}
// ---------- comp picker: hiển thị tên + danh sách tướng như danh sách comp ----------
const compInfo = c => {
  const m = String(c.label || '').match(/^([SABCX])\s*·\s*(.+)$/);
  return {
    tier: m ? m[1] : '',
    name: m ? m[2] : (c.label || c.id),
    units: [...new Set((c.units || []).map(u => u.name).filter(n => CH[n] && !BOARD_SUMMONS.has(n)))],
  };
};
const compUnitChip = name => {
  const d = CH[name] || {};
  return `<span class="comp-unit"><span class="cu-ic" style="--cc:${COST_VAR(d.cost || 1)}">${iconOf(name) ? `<img src="${iconOf(name)}" alt="" draggable="false">` : `<i>${esc(chName(name).slice(0, 2))}</i>`}</span><span class="cu-nm">${esc(chName(name))}</span></span>`;
};
const compTitleHtml = info => `<span class="comp-title">${info.tier ? `<b class="tier t-${esc(info.tier)}">${esc(info.tier)}</b>` : ''}<span>${esc(info.name)}</span></span>`;
const COMP_LIST = COMPS.map(c => ({ c, info: compInfo(c) }));
const selectedComps = [null, null];
const inferComp = team => {
  const names = new Set(champsOf(team).map(p => p.name)); if (!names.size) return null;
  let best = null;
  for (const { c, info } of COMP_LIST) {
    const cu = new Set(info.units);
    if ([...names].some(n => !cu.has(n))) continue;
    const extra = [...cu].filter(n => !names.has(n)).length;
    if (extra <= Math.max(1, Math.floor(names.size * 0.25)) && (!best || extra < best.extra)) best = { id: c.id, extra };
  }
  return best ? best.id : null;
};
const restoreCompSelections = () => {
  for (const tm of [0, 1]) if (!selectedComps[tm] || !COMPS.some(c => c.id === selectedComps[tm])) selectedComps[tm] = inferComp(tm);
};
const compQueries = ['', ''];
let openCompPicker = null;
const compFiltered = team => {
  const q = compQueries[team];
  return q.trim() ? COMP_LIST.filter(({ info }) => matches(q, [
    info.name, ...info.units.flatMap(n => [n, chName(n), ...(((CH[n] || {}).traits) || []).flatMap(t => [t, trName(t)])]),
  ].join(' '))) : COMP_LIST;
};
const compOptionsHtml = team => {
  const list = compFiltered(team);
  if (!list.length) return '<div class="comp-no-results">Không có comp chứa tướng khớp.</div>';
  return list.map(({ c, info }) =>
    `<button type="button" role="option" aria-selected="${c.id === selectedComps[team]}" class="comp-opt ${c.id === selectedComps[team] ? 'on' : ''}" data-comp-id="${esc(c.id)}">${compTitleHtml(info)}<span class="comp-units">${info.units.map(compUnitChip).join('')}</span></button>`).join('');
};
function updateCompOptions(team) {
  const el = $('compPick' + team); if (!el) return;
  const opts = el.querySelector('.comp-opts'); if (!opts) return;
  opts.innerHTML = compOptionsHtml(team);
  const count = el.querySelector('.comp-search-n');
  if (count) count.textContent = `${compFiltered(team).length}/${COMP_LIST.length}`;
}
function renderCompPicker(team) {
  const el = $('compPick' + team); if (!el) return;
  const cur = COMPS.find(c => c.id === selectedComps[team]);
  const info = cur ? compInfo(cur) : null;
  const listCount = compFiltered(team).length;
  el.classList.toggle('comp-open', openCompPicker === team);
  el.innerHTML = `<button type="button" class="comp-btn" aria-haspopup="listbox" aria-expanded="${openCompPicker === team}" title="Chọn comp cho đội ${TEAM_VN[team]}">` +
    (info ? `<span class="comp-selected">${compTitleHtml(info)}<span class="comp-champs">${esc(info.units.map(chName).join(' · '))}</span></span>`
          : '<span class="comp-empty">— Chọn comp —</span>') +
    '<span class="comp-caret">▾</span></button>' +
    `<div class="comp-menu"${openCompPicker === team ? '' : ' hidden'}>` +
      `<div class="comp-search"><input type="search" class="comp-search-in" value="${esc(compQueries[team])}" placeholder="Tìm tướng trong comp…" aria-label="Tìm tướng trong comp đội ${TEAM_VN[team]}">` +
      `<span class="comp-search-n">${listCount}/${COMP_LIST.length}</span></div>` +
      `<div class="comp-opts" role="listbox">${compOptionsHtml(team)}</div>` +
    '</div>';
  el.querySelector('.comp-btn').onclick = e => {
    e.stopPropagation();
    const opening = openCompPicker !== team;
    openCompPicker = opening ? team : null;
    if (opening) compQueries[team] = '';
    renderCompPickers();
    if (opening) el.querySelector('.comp-search-in')?.focus();
  };
  const input = el.querySelector('.comp-search-in');
  if (input) {
    input.onclick = e => e.stopPropagation();
    input.oninput = () => { compQueries[team] = input.value; updateCompOptions(team); };
  }
  const opts = el.querySelector('.comp-opts');
  if (opts) opts.onclick = e => {
    const opt = e.target.closest('.comp-opt'); if (!opt) return;
    e.stopPropagation();
    const id = opt.dataset.compId;
    selectedComps[team] = id; saveOpts(); openCompPicker = null; compQueries[team] = ''; renderCompPickers();
    loadComp(team, id);
  };
}
function renderCompPickers() { [0, 1].forEach(renderCompPicker); }
document.addEventListener('click', e => {
  if (openCompPicker !== null && !e.target.closest('.comp-picker')) {
    openCompPicker = null; compQueries[0] = ''; compQueries[1] = ''; renderCompPickers();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openCompPicker !== null) {
    openCompPicker = null; compQueries[0] = ''; compQueries[1] = ''; renderCompPickers();
  }
});
$('swapTeams').onclick = () => mutate(() => {
  const flip = lb => lb && (lb[0] === 'X' ? 'Đ' : 'X') + lb.slice(1);
  for (const p of setup) { const t = tileFromNumber(tileNumber(p.col, p.row), 1 - p.team); p.team = 1 - p.team; p.col = t.col; p.row = t.row;
    if (p.target) p.target = flip(p.target); if (p.goto) p.goto = flip(p.goto); }
  [selectedComps[0], selectedComps[1]] = [selectedComps[1], selectedComps[0]];
  saveOpts();
  openCompPicker = null; renderCompPickers();
  flash('Đã đổi đội Xanh ↔ Đỏ.');
});
$('champQ').oninput = renderChampPool;
$('itemQ').oninput = renderItemPool;
for (const id of ['seed', 'useTraits', 'targeting', 'hype', 'plevel', 'critAvg']) $(id).onchange = saveOpts;
$('plevel').onchange = () => { saveOpts(); renderTraits(); };   // số ô đội hình / cấp
// ---------- Lõi (augment) ----------
const AUG = typeof SET_AUGMENTS !== 'undefined' ? SET_AUGMENTS : {};
const AUG_COL = { Silver: '#b8c4d0', Gold: '#e2b44a', Prismatic: '#c084fc' };
const augTag = d => (d.tier || '') + (d.status === 'empty' ? ' · chưa mô phỏng' : d.status === 'partial' ? ' · 1 phần' : '');
$('augNames').innerHTML = Object.values(AUG).sort((a, b) => a.name.localeCompare(b.name))
  .map(a => `<option value="${esc(a.name)}">${esc(augTag(a))}</option>`).join('');
function augParamInput(tm, i, k, P, val) {
  const at = `data-augp="${tm}:${i}:${esc(k)}" title="${esc(P.label)}"`;
  if (P.type === 'int') return `<label>${esc(k)} <input type="number" min="${P.min}" max="${P.max}" value="${val ?? P.default ?? 0}" ${at}></label>`;
  const opts = P.type === 'champ' ? [...new Set(champsOf(tm).map(p => p.name))].sort()
    : Object.keys(SET_TRAITS).filter(n => SET_TRAITS[n].category !== 'unique').sort();
  return `<label>${esc(k)} <select ${at}><option value="">${P.type === 'champ' ? '(tự chọn)' : '(chưa chọn)'}</option>` +
    opts.map(n => `<option${n === val ? ' selected' : ''}>${esc(n)}</option>`).join('') + '</select></label>';
}
function renderAugs() {
  $('augCols').innerHTML = [0, 1].map(tm => `<div class="augcol"><div class="t" style="color:${tm === 0 ? 'var(--blue)' : 'var(--red)'}">` +
    `${TEAM_NAMES[tm]} · ${augs[tm].length}/${AUGMENT_MAX}</div>` +
    augs[tm].map((a, i) => { const d = AUG[a.name] || {};
      const tip = (d.desc || '') + (d.missing ? '\n[Chưa có] ' + d.missing : '') + ((d.assumed || []).length ? '\n[Giả định] ' + d.assumed.join(' · ') : '');
      return `<div class="aug st-${d.status}" style="--tc:${AUG_COL[d.tier] || 'var(--line)'}" title="${esc(tip)}"><span class="nm">${esc(a.name)}</span>` +
        `<span class="tg">${esc(augTag(d))}</span>` +
        Object.entries(d.params || {}).map(([k, P]) => augParamInput(tm, i, k, P, a[k])).join('') +
        `<button class="x" data-augx="${tm}:${i}" title="Bỏ lõi">×</button></div>`; }).join('') +
    (augs[tm].length < AUGMENT_MAX ? `<input class="add" list="augNames" data-augadd="${tm}" placeholder="+ thêm lõi (gõ tên)…" aria-label="Thêm lõi ${TEAM_NAMES[tm]}">` : '') +
    '</div>').join('');
}
function setAugs(tm, list) { augs[tm] = augmentList(list); saveOpts(); renderAugs(); renderBoard(); renderDetail(); }
$('augCols').addEventListener('change', e => {
  const add = e.target.dataset.augadd, p = e.target.dataset.augp;
  if (add != null) { const n = augName(e.target.value);
    if (!n) { flash(`Không có lõi "${e.target.value}".`, 'err'); return; }
    if (augs[+add].some(a => a.name === n)) { flash(`${n}: đã có.`, 'err'); e.target.value = ''; return; }
    setAugs(+add, [...augs[+add], { name: n }]); flash(`Thêm lõi ${n} cho ${TEAM_NAMES[+add]}.`, 'ok');
    const el = $('augCols').querySelector(`[data-augadd="${add}"]`); if (el) el.focus(); return; }
  if (p != null) { const [tm, i, k] = p.split(':'); const list = augs[+tm].map(a => ({ ...a }));
    if (e.target.value === '') delete list[+i][k]; else list[+i][k] = e.target.value;
    setAugs(+tm, list); }
});
$('augCols').addEventListener('click', e => { const x = e.target.closest('[data-augx]'); if (!x) return;
  const [tm, i] = x.dataset.augx.split(':').map(Number); const n = augs[tm][i].name;
  setAugs(tm, augs[tm].filter((_, k) => k !== i)); flash(`Bỏ lõi ${n}.`); });
$('augClear').onclick = () => { augs = [[], []]; saveOpts(); renderAugs(); flash('Đã bỏ hết lõi.'); };
$('copyText').onclick = async () => {
  const txt = setupToText(setup, opts()); $('setupText').value = txt; let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {}
  if (!ok) { $('setupText').focus(); $('setupText').select(); try { ok = document.execCommand('copy'); } catch (e) {} }
  flash(ok ? 'Đã chép đội hình vào clipboard.' : 'Không chép tự động được: chữ đã chọn sẵn, nhấn Ctrl+C.', ok ? 'ok' : 'err');
};
$('loadText').onclick = () => {
  const { setup: st, opts: o, errors } = textToSetup($('setupText').value);
  if (!st.length) { flash('Không đọc được tướng nào.' + (errors.length ? ' ' + errors.join('; ') : ''), 'err'); return; }
  mutate(() => { setup = st; sel = null; selectedComps[0] = null; selectedComps[1] = null; restoreCompSelections(); saveOpts(); renderCompPickers(); });
  if (o.seed != null) $('seed').value = o.seed; if (o.traits != null) $('useTraits').checked = o.traits;
  if (o.targeting && [...$('targeting').options].some(x => x.value === o.targeting)) $('targeting').value = o.targeting;
  if (o.hype != null) $('hype').value = o.hype; if (o.level != null) $('plevel').value = o.level;
  $('critAvg').checked = !!o.critAvg;
  collab = collabList(o.collab);                  // chữ không có "collab …" = không tướng nào có Collab
  augs = augmentsOpt(o.augments);                 // chữ không có "Lõi …" = không lõi
  saveOpts(); renderAll();
  flash(`Đã nạp ${st.filter(p => !p.plant).length} tướng.` + (errors.length ? ' Bỏ qua: ' + errors.join('; ') : ''), errors.length ? 'err' : 'ok');
};
$('textBox').addEventListener('toggle', () => { if ($('textBox').open && !$('setupText').value) $('setupText').value = setupToText(setup, opts()); });

// ▶ Bắt đầu: lưu rồi chuyển sang trình mô phỏng trong cùng tab với đội hình trong URL.
// Giữ Ctrl/Cmd/Shift để mở tab mới nếu muốn so sánh builder và viewer cạnh nhau.
function start(event) {
  if (!champsOf(0).length || !champsOf(1).length) { flash('Cần ít nhất 1 tướng mỗi đội.', 'err'); return; }
  save(); saveOpts();
  const url = viewerUrl + '#setup=' + encodeURIComponent(setupToText(setup, opts()));
  if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) {
    const w = window.open(url, 'tftsim-play');
    if (!w) flash('Trình duyệt chặn mở tab mới — cho phép popup hoặc bấm thường để chạy cùng tab.', 'err');
    return;
  }
  location.href = url;
}
$('start').onclick = start;

document.addEventListener('keydown', e => {
  const typing = /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); start(); return; }
  if (typing) { if (e.key === 'Escape') document.activeElement.blur(); return; }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); return; }
  if (e.key === '/') { e.preventDefault(); $('champQ').focus(); $('champQ').select(); return; }
  if (e.key === 'Escape' && pickGoto) { setPickGoto(null); return; }
  if (e.key === 'Escape') { if (drag) endDrag(e, true); sel = null; renderBoard(); renderDetail(); return; }
  if (!sel) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeUnit(sel); }
  else if (['1', '2', '3'].includes(e.key)) setStar(sel, +e.key);
  else if ((e.key === 'g' || e.key === 'G') && !sel.plant && !e.ctrlKey && !e.metaKey) setPickGoto(sel);
  else if (!e.ctrlKey && !e.metaKey && !e.altKey) { const k = Object.keys(MARKS).find(k => MARKS[k].key === e.key.toLowerCase()); if (k) toggleMark(sel, k); }
});
// đổi đội hình ở tab sim → cập nhật ở đây
window.addEventListener('storage', e => {
  if (e.key !== 'tftsim.setup') return;
  const v = loadSetup(); if (JSON.stringify(v) === JSON.stringify(setup)) return;
  setup = v; sel = null; renderAll();
  selectedComps[0] = null; selectedComps[1] = null; restoreCompSelections(); renderCompPickers();
});

loadOpts(); restoreCompSelections(); renderCompPickers(); setTeam(addTeam); setAddStar(addStar); syncPlants(); renderAll(); renderItemPool();
// Nút "Mô phỏng" ở chi tiết comp mở /simulate?comp=<slug>&vs=<slug> → nạp 2 comp vào 2 đội rồi bỏ query để F5 dùng state đã lưu.
const simParams = new URLSearchParams(location.search);
const simComp = simParams.get('comp'), simVs = simParams.get('vs'), simTeam = simParams.get('team') === '1' ? 1 : 0;
const mainComp = COMPS.find(c => c.id === simComp);
const oppComp = COMPS.find(c => c.id === simVs && c.id !== simComp);
if (mainComp) {
  const oppTeam = 1 - simTeam;
  selectedComps[simTeam] = mainComp.id;
  if (oppComp) selectedComps[oppTeam] = oppComp.id;
  setTeam(simTeam);
  loadComp(simTeam, mainComp.id);
  if (oppComp) {
    loadComp(oppTeam, oppComp.id);
    flash(`Đã nạp ${mainComp.label} (${TEAM_VN[simTeam]}) vs ${oppComp.label} (${TEAM_VN[oppTeam]}).`);
  }
  undoStack.length = 0;
  saveOpts();
  renderCompPickers();
  history.replaceState(null, '', location.pathname + location.hash);
}

  } finally {
    EventTarget.prototype.addEventListener = origAdd;
  }
  return () => {
    for (const [target, type, listener, options] of listeners) target.removeEventListener(type, listener, options);
  };
}
