# Kế hoạch cải thiện toàn diện Combat Engine (Set 19)

Ngày lập: 2026-12-30. Trạng thái: **đang triển khai** — Phase 0/1 xong; Phase 2 đã có 13 trait implemented; Phase 3 bắt đầu.

Mục tiêu: đưa `@tftiq/engine` từ mức sample-calibrated/partial lên engine có thể tin cậy cho mọi comp Set 19, đồng thời **mỗi patch mới chỉ cần cập nhật dữ liệu, không sửa code chính**.

## 1. Nguyên tắc kiến trúc

1. **Tách số liệu khỏi code**:
   - `packages/engine/data/lookup/metatft-set19-latest.json`: snapshot MetaTFT lookup (stats tướng, attributeValues, curveTable item/trait/augment).
   - `packages/engine/data/patches/set19.json`: overlay delta của patch đang live (mid-patch server-side, trait override, item hook/stat override, version/source). Chỉ chứa ngoại lệ, không chứa lại toàn bộ bảng.
   - `packages/shared/data/set19.json`: catalog tên/mô tả/icon (dùng cho UI và description; không dùng để tính combat).
   - `packages/shared/data/set19.dataset.json`: output sinh tự động từ 3 nguồn trên — **không sửa tay**.
   - `packages/engine/scripts/patch-fx.mjs`: pass cuối chỉ thêm visuals, idempotent.
2. **Champion hook đọc số liệu từ dataset**: mọi hệ số/kỹ năng phải lấy từ `ability.attributes` (`attributeValues` của lookup) hoặc hiệu ứng data-driven; không hard-code mảng số trong `src/champions/*`.
3. **Cơ chế dùng chung đi qua hệ thống chung**: status, stat modifier, item trigger, trait hook, summon, damage/ heal/ shield, targeting đều tập trung ở `src/systems/` + `src/engine.ts`.
4. **Bằng chứng và coverage trung thực**: coverage `implemented/partial/unsupported` phải khớp thực tế; mỗi cơ chế mới có test và warning nếu còn thiếu.

## 2. Quy trình cập nhật khi ra patch mới

```bash
cd packages/engine
npm run dataset:sync     # tải lookup MetaTFT mới nhất -> data/lookup/...latest.json
# sửa data/patches/set19.json: livePatch, lookupPatch, version,
# thêm mid-patch champion overrides / trait levels / item deltas
npm run dataset          # build dataset + provenance (overlay merge)
npm run dataset:fx       # hoặc chạy đúng chuỗi sync: node scripts/patch-fx.mjs
npm test                 # gồm patch-data.test + audit hồi quy
```

Lưu ý: `dataset:sync` đã gồm `sync-live-lookup` + build + patch-fx. Snapshot lookup được commit để build offline reproducible; provenance lưu sha256 của catalog, lookup và overlay cùng `livePatch`, `lookupPatch`, `lookupRelease`.

### Overlay schema (`data/patches/set19.json`)

```jsonc
{
  "schema": 1,
  "set": "TFTSet19",
  "livePatch": "19.2b",
  "lookupPatch": "19.2",
  "version": "19.2b",
  "source": "...",
  "champions": {
    "DA_Annie19": {
      "stats": { /* patch stat nếu riêng */ },
      "abilityValues": { "TFTCalculationAttributes.ShieldCalc1": [300, 350, 475, 700] }
    }
  },
  "traits": {
    "Arcanist": { "levels": { "6": { "modifiers": {}, "memberModifiers": {} } } }
  },
  "items": {
    "DA_Example": { "stats": { "armor": 40 }, "percent": { "abilityPower": 0.1 }, "status": "partial" }
  }
}
```

- `champions.*.abilityValues` được áp vào lookup trước khi build override/effects nên các effect data-driven tự đổi theo (chỉ cần path/champion dùng `starValues(unit, row)`).
- `champions.*.stats` áp vào lookup stats.
- `traits.*` merge sâu `levels` với `traitOverrides` hiện có.
- `items.*` merge field vào item sinh ra (stats/percent/hook/status).
- Module hook đọc `unit.abilityAttributes` qua helper `abilityValue(unit, key, fallback)`; fallback chỉ để tránh crash nếu thiếu row, không phải nguồn số liệu chính.

## 3. Hiện trạng sau Phase 0 (đã làm trong lượt này)

- Dataset đã lên **19.2b**: Annie shield `[300,350,475]`, Jax damage `[190,285,450]`, Lillia heal `[330,400,600]`, Arcanist 6 `35%/80%`, 50 tướng đổi số theo lookup 19.2, item curves 19.2.
- Thêm lookup snapshot `data/lookup/metatft-set19-latest.json`, overlay `data/patches/set19.json`, script `sync-live-lookup.mjs`, npm `dataset:sync`.
- Thêm `ability.attributes` vào dataset runtime + `abilityAttributes` trên `UnitRuntime` + helper `abilityValue`.
- Migrate module hook sang đọc attributes: Aphelios, Ashe, Ekko, Gnar, Gragas, Gwen (passive), Jhin, Kayle, Kennen, Lulu (Health/zone), Mordekaiser, Olaf AS, Sona passive/shield, Teemo, Twisted Fate, Yone, Yunara, Ziggs.
- Đã sửa các lỗi nền tảng trước đó: DOT amountMode/stacks, target selector center, summon spawn, Twisted Fate, Taliyah stun, Evelynn bounds, Aurora max range; 126 test cũ pass + thêm test `patch-data.test.ts` (tổng 128 test khi hoàn tất Phase 0).
- Báo cáo kiểm toán chi tiết và bảng 94 tướng: `docs/COMBAT-AUDIT.md`.

### Phase 1 đã bắt đầu (commit tiếp theo sau Phase 0)

- **Status modifiers**: thêm `AbilityEffect.statusModifiers` + `ActiveStatus.statDeltas`; engine áp stat khi status bật, hoàn nguyên chính xác khi hết hạn/revive. Đã gắn số liệu cho: Lillia/Garen `Weaken` (-10% Damage Amp), Malzahar `Shred` (-30% MR), Yorick `Slow` (-20% AS), Vayne `Darkest Hour` (durability theo `DurabilityCalc1`).
- **Item trigger framework**: thêm `ItemDefinition.triggers` (`lowHealth`, `burnOnDamage`, `periodicHeal`, `periodicBurn`, `thorns`, `precision`, `tankDamageAmp`, `critAmpStack`). Đã cấu hình qua overlay cho: Bloodthirster, Protector's Vow, Sterak's Gage, Edge of Night, Giant Slayer, Jeweled Gauntlet, Infinity Edge, Morellonomicon, Red Buff, Sunfire Cape, Bramble Vest, Dragon's Claw, Striker's Flail. Sửa dedupe shred/sunder (không spam status) và trigger item/Tango trên cả spell (không chỉ attack).
- **Trait hook framework**: thêm `TraitDefinition.mechanics` + `src/traits/registry.ts` + hook files: `juggernaut`, `classical`, `swiftstriker`, `disco`; overlay cấu hình tiers. Đã triển khai Juggernaut durability theo missing HP, Classical Damage Amp theo captivated, Swiftstriker stack AS mỗi 2s, Disco Fever sau 6 cast, Tango partner cố định + burn/wound từ attack/ability.
- **Test**: thêm `test/phase1-systems.test.ts` (status restore, item passives, trait hooks); tổng 133 test engine pass.

### Phase 1.4 — Hoàn tất migrate champion hard-code (commit tiếp theo)

- Expose toàn bộ `curveTable`/`curveValues` của lookup thành `ability.attributes` (chuẩn hoá theo star 1–4, fallback mốc thấp hơn) và cho `abilityValue` đọc cả attribute lẫn curve key. Overlay `abilityValues` giờ override được cả curve key (nếu tồn tại) lẫn attribute row, nên patch mới chỉ sửa JSON.
- Migrate các module còn hard-code sang `abilityValue`/curve data: Taliyah, Olaf, Kai'Sa, Yuumi, Rell, Graves, Sona, Senna, Swain, Lulu, Gwen passive; bỏ toàn bộ mảng số literal damage/heal trong `src/champions/*` và các array literal heal/damage còn lại trong build script (Kobuko, Nasus, Garen, Wukong, Yorick, Zac, Dr. Mundo, Gwen, Nunu, Vi).
- Status modifiers bổ sung: Leona `-4` MR flat, Xayah `-ArmorReduction × NumFeathers` (theo star), Swain `Demon Form Damage Amp` (+5/8/12% Damage Amp), Wukong Resist Steal (-5 Armor/MR địch, +15 self), Evelynn `Malice` 50% Durability; `statusModifiers` hỗ trợ mảng theo star.
- Sửa các lỗi lộ ra khi migrate: Rell coi `Mounted` có thời hạn là mounted (trước đây damage = 0), Kai'Sa missile dùng PhysicalDamageCalc1 + physical, Lulu Whimsy dùng AttackSpeedCalc1 (0.8/0.9/1.0) và statusValue cho on-hit, Nunu Disco Ball `amountMode: total` (không cộng dồn 14x), Wukong bỏ heal trùng, Gwen snip = row + split theo lookup 19.2, Yorick/Zac heal chia upfront/over-time từ HealthCalc1 lookup, Dr. Mundo duration theo curve.
- Test: thêm test curve attributes/status modifiers/hook outputs vào `patch-data.test.ts` và per-star status modifier restore vào `phase1-systems.test.ts`; tổng 137 test engine pass. Phase 1 hoàn tất theo tiêu chí (status modifier, item trigger ≥10 passive, trait hook ≥4 trait, 0 literal array damage/heal trong module hook).

## 4. Lộ trình chi tiết

### Phase 1 — Nền tảng cơ chế (ưu tiên cao nhất)

Mục tiêu: mọi trait/item/status/champion dùng các primitive chung, không viết logic chồng chéo.

1. **Status stat modifiers**
   - Chuẩn hoá status có hiệu lực số học: `Weaken` (giảm Damage Amp đang có), `Shred` (% MR), `Sunder` (% Armor), `Slow` (% Attack Speed), `Durability` (% giảm damage), `Damage Amp` buff, `Resist Steal`.
   - Lưu snapshot stat gốc + source/stack; restore chính xác khi hết hạn; hỗ trợ nhiều nguồn không cộng dồn sai.
   - Bổ sung `statusValue` cho các override ability (Lillia Weaken 10%, Malzahar Shred 30%, Leona/Xayah shred, Yorick slow, Swain amp, Vayne durability...).
   - Test: unit test restore stat sau expiry, stacking policy, damage trước/sau khi có status.
2. **Item trigger framework**
   - Lifecycle hooks: `onEquip/combatStart`, `onAttack`, `onBasicHit`, `onSpellDamage`, `onDamageTaken`, `onKill`, `onDeath`, `onPeriodic(interval/condition)`, `onThreshold(hpRatio)`.
   - Item definitions trong dataset/overlay khai báo hook + tham số; engine xử lý chung, cooldown/once-per-combat, có event chuẩn.
   - Sửa bug đang biết: Void Staff/Last Whisper/Tango chỉ trigger trên basic attack (cần trigger đúng attacks + abilities nhưng không spam status log mỗi tick; dedupe refresh).
   - Test sample cho các item priority: Bloodthirster, Crownguard, Protector's Vow, Sterak, Edge of Night, Giant Slayer, JG/IE, Morello/Red/ Sunfire, Bramble/Dragon's Claw.
3. **Trait hook framework**
   - Trait definition có `type`/`params`/`hooks` (static modifiers, periodic, threshold, stack, team buff, summon, on-hit conversion...), registry trong `src/traits/` + `systems/traits.ts`.
   - Không nhét luật trait riêng vào engine.ts; chỉ primitive dùng chung.
4. **Champion hook API mở rộng**
   - Cho hook đọc `abilityValue`, `statusApplier`, event trigger; bỏ toàn bộ mảng số hard-code còn lại (Graves, Kai'Sa, Rell, Senna, Sona mana, Gwen, Nunu...).
   - Bổ sung test cho `abilityValue` fallback + patch overlay.

### Phase 2 đã triển khai (commit tiếp theo sau Phase 1.4)

- Mở rộng `TraitHook` với `combatStartEffects` (shield/status), `statModifiers` (team stat grants) và sửa registry để hook team-wide chạy cho mọi trait active của team (không chỉ unit sở hữu trait); gate toàn bộ trait hooks/disco/beat-master theo `opts.traits`.
- **Choreographer** (`implemented`): shield front 2 rows (150/225/375/550), Damage Amp cho các hàng sau (6/9/13/18%), Choreographer nhận gấp đôi.
- **Heartsteel** (`partial`): bonus team-wide từ từng thành viên (Sett +75 HP, Kayn +7% AD, Ezreal +10% crit, K'Sante +8 Armor/MR, Alune +7% AP, Yone +5% Omnivamp, Aphelios +6% AS), mốc 7 nhân thêm 120%; thiếu chọn Bias (3/5) nên để partial.
- **K/DA** (`partial`): giảm mana cost 8% (10% ở mốc 10★), shield 12% max HP / 8s ở 5★, decaying AS 45% / 8s ở 7★, boost 25% ở 10★, stun 0.8s toàn địch ở 13★; thiếu DOT 15★ và 4-star 21★.
- **Emo** (`implemented`): Amumu +25/40/55 Armor/MR theo star nếu không có đồng minh kề; bỏ hard-code khỏi `modifiers.ts`.
- **Country** (`implemented`): Alistar mạnh nhất nhận 15% Durability nếu bonus Health > 450.
- Coverage trait hiện tại: **8 implemented / 21 partial / 21 unsupported**; test engine **142 pass** (thêm test Choreographer, Heartsteel, K/DA, Emo, Country; cập nhật test sample cũ cho Heartsteel delta).

### Phase 2.3 — Bodyguard alive condition (commit tiếp theo)

- Thêm `TraitHook.onTeamUpdate` (chạy team-level mỗi tick) + `bodyguard` hook: khi không còn Bodyguard sống thì trừ bonus Armor/MR khỏi toàn team/bodyguard, nếu một Bodyguard sống lại thì cộng lại chính xác.
- Bodyguard chuyển sang `implemented`; trait coverage **14 implemented / 17 partial / 19 unsupported**. Test engine **188 pass**.

### Phase 2.4 — Pentakill execute (commit tiếp theo)

- Thêm `TraitHook.postDamage` + callback `damage` trong context; engine gọi sau mỗi damage event khi target còn sống.
- **Pentakill** (`partial`): khi enemy tụt dưới 10% Health sẽ bị execute (true damage bằng HP + shield còn lại), giới hạn 2/3/4 enemy theo tier; `target` được guard để không execute lặp. Còn thiếu summon ghoul.
- Test engine **189 pass**.

### Phase 2.5 — True Damage A-Side (commit tiếp theo)

- Thêm `TraitHook.postDamage` nhận thêm `tag`; **True Damage** (`partial`): A-Side members gây thêm true damage bằng `18%/30%/67%` (theo tier) của damage đã gây, không retrigger từ damage passive; B-Side/Bling ngoài combat chưa mô phỏng.
- Trait coverage: **14 implemented / 18 partial / 18 unsupported**. Test engine **190 pass**.

### Phase 2.6 — Jazz đầy đủ + Manager + Hyperpop (commit tiếp theo)

- **Jazz** (`implemented`): đủ levels 2/3/4 cho Health% và Damage Amp, tier 4 Jazz members nhận 50% thêm; giữ giá trị tier 3 khớp sample reference.
- **Manager** (`implemented`): spotlight ally (gần tâm hàng trước nhất) nhận +6% AD/AP; tier 3 cộng 8 Mana mỗi 5 giây; manager hook `statModifiers` + `onUpdate` có callback `addMana`.
- **Hyperpop** (`implemented`): phần combat (Health + Attack Speed theo tier 2-5) đã đủ, Hype/reward ngoài combat bỏ qua.
- Trait coverage: **17 implemented / 15 partial / 18 unsupported**. Test engine **192 pass**.

### Phase 2.7 — Collab, Rock, Beach Pop hooks (commit tiếp theo)

- Thêm `postDamageTaken` trait hook + `heal` callback vào trait context/engine.
- **Collab** (`implemented`): bỏ static modifier; champion trở nên Inspired sau 8 instance damage dealt/taken, cộng AD/AP 12%/25% một lần.
- **Beach Pop** (`partial`): heal 2% max Health mỗi 3s cho team, Beach Pop champs nhận thêm Mana mỗi 3s; giữ static AS tier 3/5/7.
- **Rock** (`partial`): tier 4+ heal 10% damage dealt cho Rock champions; thiếu Infernal Idol summon/blast.
- Trait coverage: **18 implemented / 15 partial / 17 unsupported**. Test engine **234 pass**.

### Phase 2.8 — R&B + Goth (commit tiếp theo)

- Thêm `TraitHook.abilityDamageReduction` + engine trừ damage từ spell/ability.
- **R&B** (`partial`): bỏ unique để tier 1/2 đếm đúng; team nhận 6% giảm damage từ Ability (`AbilityDamageBlocked`); tier soul-link Mel/Rell chưa mô phỏng.
- **Goth** (`implemented`): lần đầu Zeri damage enemy mỗi combat, steal 8% AD của target và cộng cho Zeri.
- Coverage trait: **19 implemented / 16 partial / 15 unsupported**. Test engine **235 pass**.

### Phase 2.9 — R&B soul-link (commit tiếp theo)

- **R&B** (`implemented`): tier 2 Mel + Rell — 70% damage Mel nhận được redirect sang Rell (engine `applyDirectDamage` dùng `traitDamageRedirect`), Rell hồi 25% damage Mel gây; tier 1 vẫn giảm 6% ability damage.
- Coverage trait: **20 implemented / 15 partial / 15 unsupported**. Test engine **236 pass**.

### Phase 2.10 — Synthwave, Melodic Heart, Windblessed (commit tiếp theo)

- Thêm `shield` callback vào trait context/engine; tracking `healingShieldReceived` trong heal/shield; hỗ trợ `statModifiers` trong `TraitCombatStartEffect`.
- **Synthwave** (`implemented`): tại 35% Health, shield = 50% tổng Healing/Shielding đã nhận trong combat, duration 6s, một lần.
- **Melodic Heart** (`partial`): strongest Gwen có Mist 12s (`dodgeChance 100%`, không bị attack target), ally trong bán kính 2 nhận 10% Durability.
- **Windblessed** (`partial`): Janna thả tornado đầu combat, stun 3 enemy gần nhất duration 1.25/1.75/99 theo star (xấp xỉ đường đi).
- Coverage trait: **21 implemented / 17 partial / 13 unsupported**. Test engine **237 pass**.

### Phase 2.11 — One Monster Band + EDM activation (commit tiếp theo)

- **One Monster Band** (`implemented`): Baron unstoppable suốt combat; lần cast đầu steal `5%/30%/30%` AD/AP/AS/Crit từ toàn bộ enemy và cộng cho Baron (một lần).
- **EDM** (`implemented`): Jax/Vi chỉ nhận upgrade khi có >=2 EDM ally (trait active), không kích hoạt khi chỉ có 1.
- Coverage trait: **23 implemented / 17 partial / 10 unsupported**. Test engine **238 pass**.

### Phase 2.12 — Classical roses, Disco/Beat Master complete (commit tiếp theo)

- **Classical** (`implemented`): tiers 8/20/35% Damage Amp + captured DR 10%; từ 4 Classical, Captivated enemy chết heal Classical mạnh nhất 10% max Health.
- **Disco** (`implemented`): team heal 0.8% max HP/s và Fever sau 6 cast (+125% AS) đã đủ.
- **Beat Master** (`implemented`): Rell mount tại 50% HP, giảm max Mana 45, heal 1.5s, mở khóa Metal Pony Club; cập nhật test.
- Coverage trait: **26 implemented / 14 partial / 10 unsupported**. Test engine **241 pass**.

### Phase 2.13 — Ionic Spark gifts + Illbeats tiers (commit tiếp theo)

- **Ionic Spark** (`implemented`): mỗi 4s Ionic Spark members heal 2% max HP và +7% Attack Speed; từ 5 members nhận personalized gift +22% AD (Attack role) hoặc AP (role khác) một lần.
- **Illbeats**: bổ sung levels 3/4 (ước lượng theo curve Remix/StatMult), vẫn partial vì chưa có mixer lựa chọn.
- Coverage trait: **27 implemented / 13 partial / 10 unsupported**. Test engine **245 pass**.

### Phase 2.14 — K/DA 15-star Firestarter DOT (commit tiếp theo)

- Thêm `damage` callback vào `updateTraitMechanics`.
- **K/DA**: tier 15★ (`tier >= 5`) gây 10% max Health magic damage lên toàn địch trong 8s (1% mỗi giây, tick 1s), không double-fire.
- Vẫn giữ K/DA `partial` vì mốc 21★ (4-star) chưa mô phỏng.
- Test engine **246 pass**.

### Phase 2 — Trait coverage (ưu tiên theo ảnh hưởng combat)

Thứ tự triển khai:
1. `K/DA` (star tổng, song buffs theo mốc 3/5/7/10...)
2. `Heartsteel` (Bias, mốc 1/3/5/7, enhanced effect)
3. `True Damage` (A/B side, Bling, stat bonus, penalty loss)
4. `Juggernaut` (Durability theo missing health)
5. `Classical` (Captivate, Damage Amp tăng mỗi 6s)
6. `Tango` (partner cố định, 15% AS, burn/wound từ damage)
7. `Choreographer` (shield front 2 rows, damage amp còn lại, double cho Choreographer)
8. `Rock`, `Beach Pop`, `Boy Band` (triệu hồi/đặt vật, buff kề, mana/AS regen, clone copy item)
9. `Disco` (Disco Fever sau 6 cast, 125% AS)
10. `Manager`, `Swiftstriker`, `Hyperpop`, `Illbeats`, `Pentakill`, `Hitmaker`, `Renegade`, `Prodigy`, `Collab`, `Ionic Spark`, `Emo`, `Country`, `Melodic Heart`, `Windblessed`, `Goth`, `Synthwave`, `Hype Man`, `One Monster Band`, `Record Mogul`, `Mariachi`, `Composer`, `8-Bit`, `Producer`, `Freestyle`, `Mystical Instrument`.
Với mỗi trait: lấy số từ catalog/lookup, đưa vào overlay nếu lookup thiếu; test 1v1 + comp sample; cập nhật `status` implemented khi đủ các nhánh chính.

### Phase 3.1 đã triển khai (commit tiếp theo sau Phase 2)

- Thêm `ChampionBehavior.onCombatStart` và effect `removeStatus` (xóa status, revert stat delta/amount, phát `statusRemoved`).
- **Dr. Mundo**: Pumped Up passive — đạt 3000 max Health thì nhân max Health theo curve `PumpedUp_PercentHealthGain`, attack cộng thêm `PumpedUp_DamagePercentHealth` × max Health + `PumpedUp_FlatDamage` magic damage; duration Big Business/DoT lấy theo curve `Duration`.
- **Gwen**: passive Glimmer thêm cone damage `MagicDamageCalc2` lên kẻ địch kề target; active snip đã là row + split lookup 19.2.
- **Lux**: beam chính + damage phụ `MagicDamageCalc2` lên kẻ địch gần target nhất (`nearestToCurrent`).
- **Briar**: 3 đòn Frenzy sau cast thay đổi attack thường thành slash `PhysicalDamageCalc2` (magic/physical theo data) với `NumFrenzyAttacks`.
- **Senna**: chuyển blast/mark và detonate sang hook — cast lên target chưa mark thì blast `PhysicalDamageCalc1` + mark 10s; cast lên target đã mark thì detonate `PhysicalDamageCalc2`, xóa mark và nhận status +8% Damage Amp (`BonusDA`).
- Test: thêm `test/phase3-champions.test.ts`; tổng **147 test engine pass**.

### Phase 2.2 — Trait data + more implemented traits (commit tiếp theo)

- Sửa base trait levels theo lookup/catalog: Bodyguard (team 15, member 37/70/120), Frontman (team +100 Health, member +100 + 15/22/35%), Prodigy (team +1 Mana Regen), Hyperpop đủ 2/3/4/5, Renegade thêm crit damage + 5 Durability + Precision.
- **Trickshot** (`implemented`): ricochet count/percent lấy từ mechanics overlay (1/1/2 bounce, 22/30/30%).
- **Renegade** (`implemented`): Precision hook cho ability crit + critChance/critMultiplier/Durability levels.
- **Gu Feng** (`partial`): stats theo player level (2% AD/AP + 2 Armor/MR mỗi level, +2% Health mỗi level từ 3 tướng); thiếu Scroll tier 4.
- **Slayer** (`implemented`): AS scaling theo missing Health lên tới +100%, Omnivamp scaling đã có.
- **Frontman** (`implemented`): member Health tăng từ pre-cast lên post-cast ở lần cast đầu.
- **Hitmaker** (`implemented`): toàn team member +12% AD, top 1/2 item holders thành Big Shots nhận thêm 20/45% AD.
- Coverage trait: **13 implemented / 18 partial / 19 unsupported**. Test engine **154 pass**; sample trait regression test trở lại so khớp reference thuần (Bodyguard/Frontman + Heartsteel khớp).

### Phase 3.2 — Champion behavior ưu tiên (commit tiếp theo)

- Thêm `ChampionBehavior.onKill` + `ChampionUpdateApi` cho `onUpdate`.
- **Karthus**: recast 70% effectiveness khi target chết, chain scale 0.7 mỗi lần recast từ `PercentDamageOfPreviousCast`.
- **Camille**: passive hookshot damage `PhysicalDamageCalc2` lên mục tiêu gần nhất khi target chết.
- **Senna**: kill target đang mark nhận Damage Amp `BonusDA` (8%) ngoài nhánh detonate.
- **Thresh**: passive mỗi 6s Captivate enemy xa nhất chưa bị Captivate trong 12s; active thêm self `Dark Passage` 15% Durability khi drain.
- Test engine **184 pass** (thêm test Karthus/Camille/Senna/Thresh behavior).

### Phase 3.3 — Thêm behavior Janna/Yasuo/Nunu/Mordekaiser (commit tiếp theo)

- **Janna**: `abilityEffectsForCast` kích hoạt Heaven's Gale sau 4/4/1 cast, DoT toàn địch 45s theo `MagicDamageCalc1`.
- **Yasuo**: mỗi cast thứ 3 thêm knockup damage `PhysicalDamageCalc2`, stun 1s và slam AoE `GenericCalc1 + GenericCalc2` (bán kính 1/2 theo 3★).
- **Nunu & Willump**: passive `ManaRegen` 10/10/40 cộng vào stats lúc combat start.
- **Mordekaiser**: Hand of Doom có 40% Durability (`DurabilityCalc1`), cast xong cộng +1 Attack Range (không cộng dồn khi recast).
- Test engine **187 pass**.

### Phase 3.4 — Champion behavior: Sett, Alistar, Vayne (commit tiếp theo)

- **Sett**: passive `BonusMaxHealth` ×1.3 max Health lúc combat start.
- **Alistar**: heal active scale theo missing Health tới +100% (`HealthCalc1` × (1 + missing)), chuyển khỏi dataset effect sang hook.
- **Vayne**: passive tumble (50% Durability 2s, cooldown 4s) kích hoạt khi cast hoặc nhận damage; active đánh dấu 3 đòn kế tiếp thành `PhysicalDamageCalc1` + true damage `% max Health` (`PercentMaxHealthDamage`), thay cho damage tức thời cũ.
- `onDamageTaken` nhận thêm timestamp; test engine **194 pass**.

### Phase 3.5 — Shyvana, Pyke, Vi, Rakan behavior (commit tiếp theo)

- **Shyvana**: transform Dragon Form tại ngưỡng Health (`TransformHealthThreshold`), cộng `DragonHealth`, nhân Attack Speed `DragonAttackSpeed`, đòn thứ 3 gây splash magic `MagicDamageCalc1` quanh target.
- **Pyke**: thêm `ChampionBehavior.executeThreshold`, engine dùng chung với item execute; ngưỡng = `ExecuteBase + ExecuteAP` (10% / 93% ở 3★).
- **Vi**: EDM upgrade thêm 1 slam và heal 15% damage dealt (`EDMUpgradeHealPercent`) khi có trait EDM.
- **Rakan**: knockup duration lấy `KnockupDuration` 0.75s thay vì hard-code 1s.
- Test engine **196 pass**.

### Phase 3.6 — Locke behavior + champion damage amp hook (commit tiếp theo)

- Thêm `ChampionBehavior.damageAmp(unit, target)` và hook vào engine damage calculation (cộng cùng item/trait amp).
- **Locke** (`locke.ts`): đòn đánh cộng bonus magic damage `MagicDamageCalc2`; damage lên mục tiêu có `Locke Mark` tăng 15%/mark (`BonusPercentPerNail`).
- Test engine **197 pass**.

### Phase 3.7 — Miss Fortune, Vladimir behavior (commit tiếp theo)

- **Miss Fortune**: pinball 12 hit, mỗi hit giảm 30% damage và sàn 20% (`DamageReductionPerHit`, `MinimumDamagePercent`), delay 0.05s giữa các hit.
- **Vladimir**: passive cộng Omnivamp 30%/30%/100% lúc combat start; mỗi cast thứ 5 (3★: mọi cast) thả chandelier damage toàn địch có falloff 10%/hex từ target (`MagicDamageCalc2`).
- Test engine **199 pass**.

### Phase 3.8 — Xayah, Zoe behavior + overkill tracking (commit tiếp theo)

- **Xayah**: hook tự sinh feather theo star (`NumFeathers` 30/30/60), Armor shred = `ArmorReduction × feathers` (−30/−30/−60), thay dataset effect cũ.
- **Zoe**: engine lưu `lastOverkill` khi kill; Zoe `onKill` ném phần overkill sang kẻ địch gần nhất (ricochet).
- Thêm regression test cho data-driven Leona/Wukong; test engine **202 pass**.

### Phase 3.9 — Leona, Smeech, Rell behavior (commit tiếp theo)

- **Leona**: hook sinh missile theo star `NumLasers` 7/7/25 và MR shred `MRShred`; giữ shield trong dataset.
- **Smeech**: đòn đánh tích Beats (deterministic cycle trong BeatGainMin..Max), cast strike 4 lần với damage = `BaseDamagePerStrike + DamagePerBeat × Beats`; AoE vẫn từ dataset.
- **Rell**: test regression mounted attack lần 3 (Metal Pony Club center + split damage trong bán kính 2).
- Test engine **204 pass**.

### Phase 3.10 — Akali (K/DA), Ahri behavior (commit tiếp theo)

- **Akali (K/DA)**: `abilityEffectsForCast` đếm cast, mỗi cast thứ 3 (`NumCastsForMegaCast`) gây ignite `PhysicalDamageCalc3` lên allEnemies; Painted status có `vulnerable` (`VunerablePercent`/100).
- **Ahri**: combat start 6 fox-fires; mỗi cast cộng `FoxFiresPerCast` tới `MaxFoxFires` 14; cast đầu bắn fox-fires × `MagicDamageCalc1`, các cast sau thêm heart `MagicDamageCalc2`.
- Test engine **206 pass**.

### Phase 3.11 — Samira, Akali True Damage (commit tiếp theo)

- Thêm `ChampionBehavior.onCrit(unit, target, applyStatus)` và engine gọi khi crit damage resolve.
- **Samira**: crit lên địch → Captivate 7s (`CaptivateDuration`).
- **Akali (True Damage)**: damageAmp +50% lên Tank (`TankDamageIncrease`), Shroud cast-start có 30% Durability (`ShroudDurability`) và untargetable trong `StrikeDuration` 1s.
- Test engine **207 pass**.

### Phase 3.12 — Nidalee, Alune behavior (commit tiếp theo)

- **Nidalee** (`partial`): Pounce Party emit repeat `NumPounces` (4/4/99) với `repeatDamageMultiplier = 1 + ExtraDamagePercentPerPounce` (1.4/1.75) và interval 0.1s; thiếu nhánh Dance of Life/Mariachi.
- **Alune**: `onKill` chia `lastOverkill` cho 2 kẻ địch gần nhất (`OverkillNumTargets`).
- Test engine **208 pass**.

### Phase 3.13 — Jax EDM, Kobuko Hype passive (commit tiếp theo)

- **Jax**: khi có trait EDM, cast bắn beam vào 2 kẻ địch gần nhất (`EDM_NumBeams`, `EDM_APDamage`).
- **Kobuko**: onCombatStart cộng max Health bằng 75% Hyperpop Hype (`HealthPerHype`, đọc `options.hype`).
- Test engine **210 pass**.

### Phase 3.14 — Braum/Galio shield scaling hook (commit tiếp theo)

- Thêm `ChampionBehavior.castStartEffectsForCast` và engine gọi khi startCast (cùng dataset castStartEffects).
- **Braum** & **Galio**: shield = `ShieldAP` + 10% max Health (`ShieldHPPercent`), thay shield tĩnh trong dataset.
- Test engine **211 pass**.

### Phase 3.15 — K'Sante Heartsteel upgrade + Tristana test (commit tiếp theo)

- **K'Sante**: khi có >=3 Heartsteel trong đội (Bias active), nhận +25 Armor/MR và đòn đánh cộng bonus physical = `(Armor + MR) × HeartsteelStan_ArmorMRPercentDamageOnAttack` (0.5/0.75/1.2).
- Thêm regression test Tristana 3 delayed bombs, final blast = 2× normal.
- Test engine **213 pass**.

### Phase 3.16 — Sona/Wukong/Seraphine regression tests (commit tiếp theo)

- Test Sona passive: Mana per tick 30/100, số enemy target 3/10 theo star, shield 2/2/5 ally và amount/duration scale theo star.
- Test Wukong data effects (heal [508,608,2108], resist steal −5/−5) và Seraphine Stream DOT (2.5s, [520,780,1150]).
- Test engine **215 pass**.

### Phase 3.17 — Neeko, Varus, Kayn behavior (commit tiếp theo)

- **Neeko**: `onKill` cộng 1% Ability Power vĩnh viễn (`APGain`).
- **Varus**: cast thêm Slow 20%/4s lên target và kẻ địch kề (`SlowLevel`, `SlowDuration`, `AOEHexRange`).
- **Kayn**: Heartsteel upgrade — tại 70% Health với >=3 Heartsteel, chuyển Shadow Assassin, cộng 35% damageAmp (`HeartsteelStan_MagicDamagePostTransform`), chỉ kích hoạt một lần.
- Test engine **217 pass**.

### Phase 3.18 — Nasus conditional Captivate + Lillia/Taric tests (commit tiếp theo)

- **Nasus**: bỏ Captivate tĩnh khỏi dataset; hook chỉ Captivate kẻ địch trong field bán kính `FieldHexRange` có max Health thấp hơn Nasus (tối đa 4), duration `FieldDuration`.
- Thêm regression test Lillia heal/Weaken và Taric 2 shield castStart.
- Test engine **219 pass**.

### Phase 3.19 — Renata Glasc Captivate behavior (commit tiếp theo)

- **Renata Glasc**: bỏ Captivate tĩnh; hook Captivate target + 2 enemy gần target ưu tiên chưa nhiễm Toxin (`NumSecondaryTargets`), duration `CaptivateDurationLong` 6s nếu star thấp hơn Renata, ngược lại 3s.
- Test engine **220 pass**.

### Phase 3.20 — Tibbers enrage behavior (commit tiếp theo)

- **Tibbers**: tại 30% Health (`EnrageThreshold`), enrage lần duy nhất: cộng `EnrageHealth`, +100% AD (`EnrageAD`), +200% AS (`EnrageAS`); shield active vẫn từ dataset.
- Test engine **221 pass**.

### Phase 3.21 — Regression tests Annie/Katarina/Illaoi/Lucian/Ezreal (commit tiếp theo)

- Test dataset effects: Annie shield 300/350/475 + burn/wound; Katarina 2 Captivate 8s; Illaoi heal [300,350,550] + damage; Lucian 2 delayed shots; Ezreal main + AoE bán kính 1.
- Test engine **222 pass**.

### Phase 3.22 — Elise transform/heal behavior + dataset tests (commit tiếp theo)

- **Elise**: `castStartEffectsForCast` — cast đầu cộng max Health `HealthCalc2` (280/330/400), các cast sau heal `HealthCalc1` (230/300/350); webbing damage/stun vẫn từ dataset.
- Thêm regression test Qiyana/Syndra/Bard/Seraphine/Viego dataset effects.
- Test engine **224 pass**.

### Phase 3.23 — Test matrix 94/94 tướng (commit tiếp theo)

- Thêm `test/all-champions.test.ts`: chạy 1v1 deterministic cho tất cả 94 champion (seed cố định, đối thủ Amumu 2★), kiểm tra winner/end deterministic, end hữu hạn, có ít nhất một event từ champion, mọi frame stat hữu hạn.
- Test engine **225 pass** (gồm matrix 94 tướng + các unit test behavior riêng).

### Phase 3.24 — Ezreal Heartsteel upgrade + Syndra bounce (commit tiếp theo)

- **Ezreal**: hook sinh main + detonation; với >=3 Heartsteel (Bias) tăng 25% damage (`HeartsteelStan_PercentIncreasedAbilityDamage`) và mỗi cast thứ 3 mở bán kính nổ lên 2 hex.
- **Syndra**: hook sinh damage chính + bounce tới `nearestToCurrent` sau 0.4s; bỏ effect tĩnh khỏi dataset.
- Test engine **227 pass**.

### Phase 3.25 — Qiyana ring colors behavior (commit tiếp theo)

- Thêm `ChampionBehavior.postDamage` (engine gọi sau damage của champion).
- **Qiyana**: ring xoay vòng mỗi 1.5s (`TimeRingChange`) qua Red/Green/Blue/Gold:
  - Red: +20% damage (`RedBonusDamagePercent`).
  - Green: heal 20% damage dealt (`GreenHealPercent`).
  - Blue: hoàn 10 Mana khi cast xong (`BlueManaRefund`).
- Test engine **228 pass**.

### Phase 3.26 — Viego sword stacks behavior (commit tiếp theo)

- **Viego**: hook đếm kill, mỗi `KillsToGainSword` (8) kill cộng `SwordPerStack` (1) sword; cast phóng `NumBaseSwords` (10) + sword stacks, mỗi sword dùng `PhysicalDamageCalc1`; bỏ effect tĩnh khỏi dataset.
- Thêm test Mel missile amp params và Renekton maxHealth/damage repeat.
- Test engine **230 pass**.

### Phase 3.27 — Bard falloff + Seraphine forms (commit tiếp theo)

- Thêm `AbilityEffect.falloffPerTarget` / `minimumFalloff`; engine áp giảm damage theo thứ tự mục tiêu trong một effect.
- **Bard**: hook sinh meep wave đánh 7 enemy gần nhất, falloff 30%/mục tiêu, sàn theo `MinimumDamagePercent` (0.25).
- **Seraphine**: Rising Star thêm bonus notes `MagicDamageCalc2` quanh target; Superstar thêm high notes `MagicDamageCalc3` toàn địch; Indie stream vẫn từ dataset.
- Test engine **231 pass**.

### Phase 3.28 — Aurora secondary + Lux mana refund (commit tiếp theo)

- Thêm `AbilityEffect.excludeHighestHpCount` để loại các mục tiêu HP cao nhất khỏi selector allEnemies.
- **Aurora**: hook thêm secondary damage `MagicDamageCalc1` lên các enemy còn lại (loại 2 highest HP).
- **Lux**: `onKill` hoàn `ManaRefundOnKill` (8) Mana.
- Test engine **232 pass**.

### Phase 3.29 — Regression tests nhóm data-driven còn lại (commit tiếp theo)

- Thêm test cho Yorick (zone/HoT total), Zac (Charging durability, AoE radius), Lee Sin (3 combo tag), Rakan (8 feather, knockup 0.75s), Amumu (stun 1.25/1.5/1.75), Garen (Weaken -10% amp), Jinx (16 missiles), Baron (AoE stun allEnemies), Malzahar (2 DOT).
- Test engine **233 pass**.

### Phase 3 — Champion abilities (94/94)

Quy trình từng tướng:
1. Đọc description hiện tại + lookup attributes/curveTable + patch notes.
2. Đối chiếu effect data-driven/hook hiện tại; ghi thiếu ở `COMBAT-AUDIT.md`.
3. Migrate số hard-code sang `abilityValue`/dataset attributes.
4. Bổ sung hiệu ứng thiếu bằng primitive Phase 1 (không thêm logic ad-hoc vào engine).
5. Test 1v1 có kiểm tra cast time, số hit, damage/heal/shield, status, target, mana, death/recast.

Nhóm ưu tiên sửa nặng trước:
- Gwen, Nunu, Rell, Dr. Mundo, Karthus, Lux, Briar, Camille, Senna, Thresh, Zoe, Swain, Yorick, Wukong, Vayne, Sona, Twisted Fate, Taliyah, Aurora, Evelynn, Jax (EDM), Ashe/Graves (on-hit effectiveness), Lulu (on-hit effectiveness + AS), Kai'Sa, Graves.
- Sau đó rà 94 tướng còn lại; mục tiêu coverage implemented cho toàn bộ kỹ năng chính, partial chỉ còn hiệu ứng phụ chưa có bằng chứng.

### Phase 4.1 — Item passives + radiant mapping (commit tiếp theo)

- Thêm item fields/trigger hỗ trợ: `attackDamageReduction`, `aura`, `abilityPowerPercentPerInterval`, `healLowestAllyPercentDamage`, `manaPerAttackCritBonus`, `durabilityThreshold`, `handOfJusticeBonus`, trigger `missingHealthPercent`; fix Guinsoo dùng rate từng item (radiant 16%/s).
- Wire overlay đầy đủ cho core + radiant: Blue Buff (+10/+20 Mana), Crownguard (20%/30% shield, 25%/50% heal-shield), Bramble (5%/10% attack DR, 100/200 thorns), Dragon's Claw (3%/5% max HP periodic heal), Edge of Night, Giant Slayer, Guinsoo, JG/IE Precision + extra 10% crit damage khi có 2 nguồn Precision, Morello/Red Buff/Sunfire (1%/2% burn), Protector's Vow (+20/+40 Mana), Sterak, Striker's Flail, Shojin (+5/+10 mana/attack), Void Staff/Last Whisper (duration 999 cho radiant), Gargoyle, Warmog.
- Implement thêm: Spirit Visage regen missing HP 2%/4% mỗi giây, Archangel +20%/40% AP mỗi 5s, Hextech Gunblade heal lowest-HP ally 20%/40% damage dealt, Nashor's Tooth +2/+4 mana on attack (+crit bonus), Steadfast Heart durability threshold 5→15% / 10→30%, Hand of Justice dynamic double AD/AP hoặc Omnivamp, aura Chalice/Randuin/Zeke.
- Item coverage: core **30 implemented / 11 partial / 16 not-simulated (chủ yếu consumable/quest/tactician)**, radiant **27 implemented / 8 partial / 2 not-simulated**; tổng **65 implemented / 70 partial / 24 not-simulated**. Test engine **162 pass** (thêm `phase4-items.test.ts`).

### Phase 4.2 — Remaining core item passives (commit tiếp theo)

- **Adaptive Helm** (`implemented` core+radiant): nhân mana từ mọi nguồn 15%/30%, role bonus lấy từ data (35/85 Armor-MR cho Tank/Fighter hoặc 10%/35% AD-AP cho role khác), stats radiant MR40 + Mana Regen 6.
- **Quicksilver** (`implemented` core+radiant): CC immunity 18s/45s qua `ccImmuneDuration`, stacking AS 3%/6% mỗi giây, thêm critChance 20%/40% theo lookup.
- **Kraken's Fury** (`implemented` core+radiant): 15 stack AD (3.5%/7% mỗi đòn), đủ stack cộng 15%/30% AS.
- **Titan's Resolve** (`implemented` core+radiant): stack 2%/4% AD-AP khi đánh hoặc bị đánh (tối đa 25), đủ stack tăng max Health 15%/30% và Unstoppable.
- Hỗ trợ `unitIsCcImmune` chung cho item/status Unstoppable; `addMana` nhân mana gain theo item.
- Item coverage: core **34 implemented / 7 partial / 16 not-simulated**, radiant **31 implemented / 5 partial / 1 not-simulated**. Test engine **166 pass**.

### Phase 4.3 — Evenshroud & Ionic Spark (commit tiếp theo)

- **Evenshroud** (`implemented` core+radiant): aura 30% Sunder bán kính 2/3 hex refresh mỗi tick, timed Armor/MR +15 trong 15s / +50 trong 20s.
- **Ionic Spark** (`implemented` core+radiant): aura 30% Shred bán kính 2 hex; khi địch cast gây magic damage bằng 150%/300% Mana spent.
- Thêm cơ chế item aura shred/sunder dùng chung (`updateItemAuras`) và timed resist buff.
- Core item coverage: **36 implemented / 5 partial / 16 not-simulated**; radiant **33 implemented / 3 partial / 1 not-simulated**. Test engine **169 pass**.

### Phase 4.4 — Augment combat hook framework (commit tiếp theo)

- Thêm `AugmentDefinition.mechanics` + `src/augments/registry.ts` với hook dùng chung: `statModifiers`, `precision`, `onUpdate` (callback applyStatus/heal/damage), tích hợp modifiers + engine damage/precision/step.
- Hỗ trợ overlay `augments.<apiName>` / `apiName::name` để cấu hình mechanics/status không sửa code.
- Triển khai 33 augment combat: Boxing Lessons, Makeshift Armor I/II, Celestial Blessing I/II/III, Crit Rune, Bodyguard Training, Cybernetic Implants/Uplink, Find Your Center, Focused Fire, Partial Ascension/Ascension, Espresso, Cry Me A River, Early Learnings, Late Game Scaling, Gilded Steel, Jeweled Lotus (Precision), Legion of Threes, Plot Armor, Double Trouble, Solo Plate, Rock All Nite, Forever Burning Brighter, Corrosion, Arcane Viktor-y, The Drop I/II, Light up the Sky, Verticality I/II, Twin Guardians.
- Augment coverage: **18 implemented / 40 partial / 314 empty** (58 augment có hiệu ứng, tăng 33 so với trước). Test engine **174 pass** (thêm `phase4-augments.test.ts`).

### Phase 4.5 — Mở rộng augment combat hooks (commit tiếp theo)

- Thêm hook `onCombatStart`, `onUnitDeath` và các mechanics: `glassCannon`, `standUnited`, `bronzeForLife`, `knowYourEnemy`, `wandOverflow`, `healingOrbs`, `Verticality III`.
- Glass Cannon giảm 20% starting Health hàng sau để đổi lấy Damage Amp 16%/25%; Healing Orbs I/II heal ally gần nhất 250/575 khi địch chết; Stand United/Bronze For Life/Know Your Enemy đếm active traits; Wand Overflow +5% AS mỗi Needlessly Large Rod.
- Augment coverage: **24 implemented / 43 partial / 305 empty** (67 augment có hiệu ứng, tăng 9 so với Phase 4.4). Test engine **178 pass**.

### Phase 4.6 — Artifact hooks + emblems (commit tiếp theo)

- Wire nhiều artifact: Gold Collector execute <12%, Hellfire Hatchet bonus %maxHP + AS theo missing Health, Hullcrusher isolated bonus, Lightshield Crest periodic/on-death shield theo Armor+MR, Manazane chưa làm, Statikk Shiv proc mỗi 3 đòn, Titanic Hydra cleave, Flickerblades stack AS/AD-AP, Zhonya's Paradox invulnerable/untargetable, Sniper's Focus +40% Damage Amp xa >=4 hex, Mogul's Mail stack, Infinity Force implemented.
- Toàn bộ 22 emblem được đánh dấu `implemented` (engine đã cộng trait từ item).
- Artifact/emblem coverage tăng; test engine **181 pass**.

### Phase 4.7 — Group Hug I/II + Challenger's Grace augment hooks (commit tiếp theo)

- **Group Hug I/II** (`implemented`): thay static modifier bằng stack Armor/MR +7/+10 cho mỗi đồng minh kề.
- **Challenger's Grace** (`implemented`): đầu combat toàn team +30% Attack Speed (`baseAttackSpeed * 0.3`) trong 4s, hết hạn trừ lại chính xác.
- Augment coverage: **27 implemented / 41 partial / 304 empty**. Test engine **239 pass**.

### Phase 4.8 — Thêm combat augments (commit tiếp theo)

- **Fighter Flight I/II** (`implemented`): Fighter/Assassin +10%/+18% AS, gấp đôi khi dưới 50% HP.
- **Clockwork Accelerator** (`implemented`): toàn team +12% AS mỗi 3s trong combat.
- **Retribution** (`implemented`): chỉ ally cầm Hand of Justice nhận +15% crit và Precision.
- **Tons of Stats! I/II** (`implemented`): bổ sung đủ HP/AD/AP/Armor/MR/AS/starting Mana.
- Augment coverage: **33 implemented / 35 partial / 304 empty**. Test engine **244 pass**.

### Phase 4.9 — Hold the Line, Soul Awakening, Strange Duet, Giant and Mighty (commit tiếp theo)

- **Giant and Mighty** (`implemented`): team +225 HP +10% max Health.
- **Hold the Line** (`implemented`): ally ở 2 hàng sau +11% AD/AP cho mỗi ally ở hàng trước.
- **Soul Awakening** (`implemented`): team +1.5% AD/AP mỗi giây (tối đa 10 stack = +15%), đủ stack +10% damageAmp.
- **Strange Duet I/II/III** (`implemented`): ally tạo thành cặp tách biệt (component kề size 2) nhận 3/5/8% Durability và 5/8/14% Damage Amp.
- Augment coverage: **39 implemented / 35 partial / 298 empty**. Test engine **248 pass**.

### Phase 4.10 — Sweet Treats, Overflow, Baron's Lair, Golden Dragon (commit tiếp theo)

- **Sweet Treats** (`implemented`): team +16 HP cho mỗi item đang equip trên các champion.
- **Belt Overflow** (`implemented`): mỗi Giant's Belt cộng +85 HP cho holder.
- **Sword Overflow** (`implemented`): mỗi B.F. Sword cộng +4% Attack Speed cho holder.
- **Baron's Lair** (`implemented`): sau 8s, team +4% AD/AP mỗi giây.
- **The Golden Dragon** (`implemented`): holder Mogul's Mail cộng +600 HP và 15% Durability (bỏ qua giới hạn +1 team slot).
- Augment coverage: **44 implemented / 35 partial / 293 empty**. Test engine **250 pass**.

### Phase 4.11 — Silvermere Dawn + Manazane artifact passives (commit tiếp theo)

- **Silvermere Dawn** (`implemented`): stun immunity, Attack Speed lock `0.5`, đòn đánh stun target `0.8s`, cộng `omnivamp 0.3` từ lookup.
- **Manazane** (`implemented`): sau cast đầu tiên nhận `110` Mana rải đều trong `5s` (dùng accumulator theo thời gian).
- Test engine **252 pass**.

### Phase 4.12 — Hoàn thiện 15 augment partial (commit tiếp theo)

- Đánh dấu `implemented` các augment đã đủ hiệu ứng combat chính: Crit Rune(+), Glass Cannon I/II, Cry Me A River, Cybernetic Implants/Uplink, Double Trouble, Gilded Steel, Late Game Scaling, Legion of Threes, Light up the Sky, Solo Plate, Wand Overflow.
- **Bronze For Life II**: hook tính thêm Armor/MR theo số Bronze trait (+2.5 mỗi trait) thay vì static.
- Augment coverage: **59 implemented / 20 partial / 293 empty**. Test engine **253 pass**.

### Phase 4.13 — Celestial Blessing, Mad Science, Spirit of Redemption, Submit to the Pit (commit tiếp theo)

- **Celestial Blessing I/II/III** (`implemented`): team Omnivamp (12/18/25%), healing vượt quá max HP chuyển thành shield capped 200/400/1000.
- **It's Me, Baby** (`implemented`): championship hex nhận +15% Damage Amp và +15% Attack Speed.
- **Mad Science** (`implemented`): ally chia huge/tiny theo hash ổn định; huge +12% max HP, +20% AD/AP; tiny +11% Durability, +20% Attack Speed.
- **Jeweled Lotus II** (`implemented`): +25% crit chance, +10% crit multiplier.
- **Spirit Of Redemption** (`implemented`): holder Spirit Visage heal ally trong bán kính 1 hex mỗi 5s bằng 8% missing Health.
- **Submit to the Pit** (`implemented`): ally ở 2 hàng trước nhận +3% AD/AP mỗi giây.
- Augment coverage: **67 implemented / 16 partial / 289 empty**. Test engine **256 pass**.

### Phase 4.14 — Electrocharge, The Tower, Our Hearts Aligned, Deadlier items, Battle of the Bands (commit tiếp theo)

- Thêm augment hooks `onCast`, `onDamageTaken`, `onKill` và context `shield`.
- **Electrocharge I/II** (`implemented`): mỗi 4 đòn đánh vào một ally gây magic damage (25–80 / 55–110 theo stage ước lượng từ level) cho enemy trong 1 hex, cooldown 1s.
- **The Tower** (`implemented`): mỗi 4s zap 3 enemy gần nhất 5% max Health true damage (dùng ally đầu tiên làm mốc thay vì summon Training Dummy).
- **Our Hearts Aligned** (`implemented`): Ionic Spark champions tích lũy max Mana mỗi lần cast; đủ 650 Mana shield 10% max Health trong 6s cho toàn bộ Ionic Spark champions.
- **Deadlier Blades / Deadlier Caps** (`implemented`): takedown tăng 1% AD / 1% AP cho holder item tương ứng (Caps còn +1 Mana Regen).
- **Battle of the Bands** (`implemented`): có ≥2 active Bands thì team +18% AD/AP.
- Augment coverage: **74 implemented / 16 partial / 282 empty**. Test engine **261 pass**.

### Phase 3.30 — Wire champion onKill + dedicated tests cho 9 tướng còn lại (commit tiếp theo)

- **Engine**: gọi `ChampionBehavior.onKill` thực sự trong combat, áp dụng hiệu ứng trả về (Karthus recast, Camille hookshot, Senna mark, Zoe/Alune overkill, Neeko AP, Lux mana, Viego sword stacks); `lastOverkill` chỉ ghi nhận damage ability/spell và reset đúng khi execute/lethal passive.
- **Magic resist penetration**: thêm `AbilityEffect.magicResistPenetration`, `resolveDamage` dùng cho damage magic; Evelynn lấy `MRPercentIgnore=0.35` từ lookup.
- **Gragas**: passive attack trong Fan Clubbing nhân thêm 12% cho mỗi K/DA ally 3★.
- **Evelynn**: durability 50% chỉ áp dụng khi còn ≥3 ally sống (`PassiveNumAllies`).
- **Graves**: kill trong cửa sổ Left Hand Free cộng thêm attack (`ExtraAttackPerKill`).
- **Dedicated behavior tests** cho 9 tướng trước đây chưa có: Yunara, Gragas, Evelynn, Graves, Jhin, Kayle, Aphelios, Teemo, Zeri; cộng integration test Karthus onKill recast.
- Direct champion test coverage: **94/94**. Test engine **275 pass**.


### Phase 3.31 — 20 champion behavior modules còn thiếu (commit tiếp theo)

- Thêm module behavior riêng cho 20 tướng trước đây chỉ chạy effect dataset: Katarina, Lillia, Taric, Annie, Illaoi, Lucian, Renekton, Tristana, Amumu, Draven, Malzahar, Garen, Jinx, Mel, Wukong, Yorick, Zac, Lee Sin, Baron Nashor, Rakan; registry hiện có đủ **94/94** behavior.
- Build script chuyển 20 tướng sang `championBehaviorDriven` (dataset giữ stats/cast/attributes; effect combat sinh từ module để đọc số liệu lookup) và regenerate dataset.
- Cơ chế combat bổ sung: Taric shield ally bị thương (`lowestHpDamagedAlly`), Illaoi line 2 hex, Tristana khóa 3 mục tiêu gần nhất theo cast (`targetId`), Amumu heal lúc cast start, Jinx missile theo bonus AS, Mel 3★ 60 missile, Wukong stolen defenses theo số mục tiêu thực, Zac radius/knockup/durability theo star, Lee Sin combo tăng dần + splash + knockup + mark/400% true damage (`requiresStatus`), Baron 9 minion × 4 attack, Rakan 3★ 32 feather + Boy Band 2/2/9 clone copy completed/Radiant/Emblem item.
- Bỏ qua phần quest kinh tế: Illaoi Fame/Platinum cần gold ngoài combat chưa có trong engine; ghi chú ngay trong module.
- Thêm `champion-combat-behaviors.test.ts` (13 test) cover cả 20 tướng + integration Illaoi line, Rakan clone/item, selector mới; cập nhật test patch-data/phase3.

### Phase 3.32 — Nunu & Willump disco ball lăn khắp bàn (commit tiếp theo)

- Chuyển `DA_Nunu19` sang behavior module: bỏ DoT toàn bản đồ trong dataset, thay bằng passive quả cầu lăn theo vòng chu vi bàn (đổi hướng theo team), gây damage `Damage` cho enemy trong bán kính, cooldown 1s mỗi mục tiêu (`DamageCooldown`).
- Mỗi lần cast active cộng dồn `SizeDamageIncrease` vào bán kính/damage và `MoveSpeed` vào tốc độ lăn cho hết combat; thêm hook `movementSpeedMultiplier` trong engine cho tốc độ di chuyển riêng của tướng, `canBasicAttack: false` để Nunu chỉ lăn/cast.
- Thêm test unit + integration kiểm tra đường lăn, cooldown, stack active và speed; test engine **290 pass**.

### Phase 3.33 — Audit các behavior lỗi tương tự Nunu (commit tiếp theo)

- **Bard**: dataset từng lặp 7 hit single-target cộng thêm hiệu ứng wave của module → xóa dataset effects, module chỉ còn wave 7 mục tiêu có falloff.
- **Ekko**: dataset heal cộng thêm module heal trùng flat Heal; module cũ trả rỗng khi không có rewind nên cast mất cả heal lẫn damage → chuyển sang module luôn trả heal (rewind + flat) và damage.
- **Rell**: bỏ status `Mounted` sai trong castStart (Beat Master mới mount ở 50% HP); thêm Rhythm Blaster (3 speaker hit mỗi giây trong 4s) khi chưa mount, Metal Pony Club (center + split radius 2) khi đã mount; sửa đòn 3 của Beat Master dùng % Armor+MR theo star.
- **Nidalee**: thêm form switching theo Mariachi: trên 75% HP cast Pounce Party (Cougar), dưới ngưỡng cast Dance of Life (heal + javelin + 3 flower), dưới 50% HP về Human.
- **Taliyah**: dùng `WaveEveryNthCast` (3★ mỗi cast) và `KnockupDuration` (3★ 10s) thay vì hard-code 3 cast/0.5s.
- **Shyvana**: active shield dùng `ShieldAP` theo star + 10% max Health thay vì AP×4 cố định.
- **Akali (K/DA)**: ignite chỉ hit enemy có status `Painted` (`requiresStatus`).
- Thêm test cho các case trên; test engine **297 pass**.

### Phase 3.34 — Sửa Locke target skill và Aurora damage (commit tiếp theo)

- **Aurora**: bỏ `repeat: 3` ở primary blast (dataset cũ gây damage 3 lần cho 2 mục tiêu highest HP → damage quá lớn); giờ primary đánh 2 mục tiêu cao máu nhất 1 lần, module secondary đánh các mục tiêu còn lại 1 lần.
- **Locke**: chuyển active sang module; 3 Soul Nails nhắm furthest enemy trong `SearchHexRange` (4 hex, thêm radius filter cho target selector), không còn bắn xuyên giới hạn/không đánh nhầm mục tiêu; mỗi nail cộng 1 stack Locke Mark trên mục tiêu bị đánh (thêm status stacking trong engine), teleport/blink tới đúng mục tiêu furthest đó thay vì current target; damageAmp đọc số stack thật.
- Thêm test integration cho Locke (target furthest trong 4 hex, mark stack làm final damage ×1.45) và Aurora (3 target chỉ nhận tổng 3 spell hit, không phải 7).
- Test engine **299 pass**.

### Phase 3.35 — Đối chiếu Locke/Aurora với sample4 và chỉnh sát reference (commit tiếp theo)

- **Locke**: sample4 xác nhận 3 nail bắn cách nhau 1/3s (bắt đầu castStart+0.767s), mỗi nail nổ bán kính 1 hex quanh mục tiêu furthest trong 4 hex, stack +1 Locke Mark lên mọi enemy trúng mỗi nail, rồi finale ở castStart+1.8s nhắm mục tiêu furthest; đã cập nhật module + movementPhase delay 1.8/mode blink/effectTag `finale` và hit test target/AoE/mark.
- **Aurora**: sample4 xác nhận blast chỉ trúng enemy trên **best line rộng 1 hex mỗi bên** (6 enemy trong sample), 2 enemy current-HP cao nhất trên line nhận primary, còn lại nhận secondary; gộp thành 1 effect snapshot để tránh primary làm đổi thứ hạng secondary; sửa blink `awayFromTarget` chọn tile xa target nhất trong maxDistance (giúp local sample4 trúng đúng tập 6 target như reference).
- Test engine **299 pass**.

### Phase 3.36 — FX cho Aurora (commit tiếp theo)

- Thêm `secondaryVisuals` cho AbilityEffect: Aurora blast phát burst `magic` tại từng enemy trúng line — primary radius `0.7`, secondary radius `0.45` (đúng sample4 FX); giữ cast transform/burst sẵn có.
- Test kiểm tra local sample4 Aurora sinh đủ 6 burst tại thời điểm blast + FX cast.

### Phase 3.37 — Đường line FX cho Aurora (commit tiếp theo)

- Thêm `lineVisuals` + `bestLineDirection` trong engine: Aurora phát 1 vệt `line` màu magic dọc theo best line từ vị trí blink tới mép bàn, kèm burst primary/secondary tại từng enemy trúng.
- Test sample4 local xác nhận có FX `line` + 6 burst tại thời điểm blast.

### Phase 3.38 — Aurora line FX bản to phủ hết target (commit tiếp theo)

- `emitBestLineVisuals` tính projection/perpendicular của tất cả target trên best line: mở rộng chiều dài line tới **cuối bàn** (`maxProjection + 0.35`, tối thiểu `length-to-edge + 0.6` theo bán kính hex viewer), đặt half-width tối thiểu `0.5` và `maxPerpendicular + 0.35` để ribbon (viewer vẽ width×2) chạm trọn mọi target, kể cả target lệch ±1 hex so với trục giữa.
- Test kiểm tra từng hit-target đều nằm trong bề rộng line FX.

### Phase 3.39 — Sửa hướng dash Lucian theo sample (commit tiếp theo)

- Đối chiếu sample2 + các real samples: Lucian dash **3 hex ngang cùng hàng** theo hướng cột của target (target cùng cột → tie sang trái); nếu đích ra ngoài bàn thì **không dash**. Không còn dash thẳng lên theo vector target.
- Thêm movement destination `towardTargetColumn`; build override Lucian dùng destination này (`maxDistance: 3`, speed 12); test synthetic xác nhận dash phải/trái/no-op ngoài bàn.

### Phase 3.40 — Sửa dash Graves theo sample (commit tiếp theo)

- Đối chiếu sample4 + real-rock-vayne-swain-vs-beach-pop-zac-graves: Graves **không dash khi target đã kề** (`skipIfTargetWithin: 1`), và khi dash thì đáp xuống **hex trống gần nhất quanh target** (`destination: "adjacentToTarget"`) thay vì bay thẳng 2.8 theo hướng target.
- Thời gian dash cố định **0.2s** (6 tick) như reference cho mọi khoảng cách; trước đó local dash 2–3 hex mất 0.167–0.233s tùy distance/speed 12.
- Build override Graves cập nhật movement phase (`duration: 0.2`, bỏ `maxDistance`/`speed`, thêm `skipIfTargetWithin: 1`); test synthetic xác nhận không dash khi kề target, dash 2 hex đúng 0.2s và dừng ở hex kề target.

### Phase 4 — Item & Augment

- Items: stats tự động từ lookup; passive theo trigger framework; ưu tiên core item (Bloodthirster, Blue Buff, Crownguard, Deathblade, Ionic Spark, Rabadon, Shojin, Last Whisper, Void Staff, Morello, Red Buff, Sunfire, Bramble, Dragon's Claw, Warmog, Protector, Sterak, Edge of Night, Giant Slayer, JG/IE, Striker's Flail, Adaptive Helm, Gargoyle, Guinsoo, Nashor, etc.) rồi artifact/radiant/emblem.
- Augments: static modifiers tự động + script combat cho các augment ảnh hưởng trực tiếp; overlay cho thay đổi patch; coverage empty giảm dần.
- Test theo từng nhóm; cập nhật `status` và warnings chính xác.

### Phase 5 — Độ chính xác, hiệu năng, CI

- Tạo bộ capture reference mới cho 19.2b (nếu có quota/API) gồm 1v1 toàn tướng + comp thật + item probes; lưu dưới `samples/current-19.2b/`.
- Script compare: winner, duration delta, cast timing/target match, heal/shield/status/event parity, frame health/position MAE, FX; ngưỡng CI hồi quy.
- Benchmark: thời gian simulate < 200ms/trận, gzip record ổn định; kiểm tra memory rò rỉ status/zone/DOT.
- Test property: determinism, finite numbers, no orphan status, no unit ngoài board, no negative stat.

## 5. Tiêu chí hoàn thành từng phase

- **Phase 1**: status modifiers có test restore/stack; item trigger framework chạy ít nhất 10 item passive; trait framework có ít nhất 4 trait mới; không còn hard-code số kỹ năng trong module hook (0 mảng số literal cho damage/heal). **Đạt.**
- **Phase 2**: ít nhất 80% trait combat cốt lõi `implemented`; warning chỉ còn cho hiệu ứng ngoài combat không ảnh hưởng mô phỏng.
- **Phase 3**: 94/94 tướng có test cast/passive riêng; `status` implemented cho kỹ năng chính; chỉ còn partial ở phần có điều kiện đặc biệt chưa có bằng chứng.
- **Phase 4**: core items + ít nhất 70% augment combat có hiệu ứng; stats tự động theo lookup + overlay.
- **Phase 5**: reference 19.2b winner ≥ 90%, duration MAE ≤ 2s, cast count error ≤ 10%, health MAE 10s ≤ 100; CI chạy toàn bộ.

## 6. Việc bắt đầu ngay sau Phase 0

1. Phase 1.1 — Status stat modifiers + set `statusValue` cho Lillia/Malzahar/Leona/Xayah/Yorick/Swain/Vayne; test restore.
2. Phase 1.2 — Item trigger framework + sửa trigger shred/sunder/Tango và implement nhóm item passive ưu tiên.
3. Phase 1.3 — Trait registry + K/DA, Heartsteel, Juggernaut, Classical, True Damage.
4. Phase 3.1 — Sửa Gwen, Nunu, Rell, Dr. Mundo, Karthus, Lux, Briar, Camille, Senna, TF/Sona.
5. Mỗi bước commit nhỏ kèm test; cập nhật `COMBAT-AUDIT.md` và coverage trong provenance.

### Phase 3.41 — Sample accuracy audit: ability crit + role mana/regen (commit tiếp theo)

- **Ability crit**: bỏ rule "physical ability luôn được crit"; mọi ability damage chỉ crit khi có nguồn Precision (Jeweled Gauntlet/Infinity Edge/Renegade/augment precision). Encore và area behavior damage cũng theo rule này. Đây là root cause làm nhiều physical ability (Yasuo, Xayah, Wukong, Lee Sin...) crit sai và lệch RNG crit của các đòn sau.
- **Mana policy**: attack mana mặc định theo role từ sample: Tank/Frontline 5, Caster/Mage 7, còn lại 10 (thay vì hard-code 10 cho tất cả). Bổ sung mana regen 2/s cho các caster có sample (Aurora, Janna, Miss Fortune, Taliyah, Teemo, Xayah, Yuumi, Zeri); Teemo/Zeri dùng attack mana 7 thay vì 9.5. Swain Demon Form lấy `tickInterval` từ `HealAndDamageTickRate` = 0.5s.
- **Đo lại 10 sample reference**: spell damage matched 1714 → 1772, mean amount error 25.1 → 23.2, mean cast time error 1.37s → 1.15s, duration MAE 4.67s → 3.56s, health MAE 10s đầu 136.0 → 132.6. Test engine 304 pass.
- **Còn lại ưu tiên tiếp**: Gwen active snip line/split, Seraphine stream retarget khi target chết, Kayle sword rain/recast timing, Miss Fortune pinball bounce timing, Wukong clone hit count/targets, Lulu Whimsy damage attribution.

### Phase 3.42 — Ability damage scaling theo AD/AP/Health hiện tại (commit tiếp theo)

- **Root cause AD under-damage**: dataset chỉ chứa `attributeValues` đã bake ở mốc 1★/AP 100, nên damage/heal/shield của ability không tăng theo item, buff trait hay máu tối đa hiện tại. Ví dụ Jhin 2★ với IE + Shojin + Rabadon trước đây violin 25 / 4th shot 90; sau khi scale đúng thành 35 / 140 (raw 58.27 / 221.38) khớp reference `item-carry`.
- **Generator**: giữ `attributeCalcs` vào `ability.calcs`; patch overlay `abilityValues` scale luôn coefficient tương ứng (Jax/Annie); tự gắn `amountCalc`/`secondaryAmountCalc`/`zoneDamagePerSecondCalc` cho các effect dataset có mảng giá trị khớp attribute row (55/63 effect, ưu tiên Physical/Magic theo damageType).
- **Runtime**: `abilityValue` và `effectAmount` ưu tiên tính động từ `calcs` theo stats hiện tại: AttackDamage × `currentAD / baseAD(star)`, AbilityPower × `AP/100`, HealthMax/Health × max HP, Armor/MagicResist × stat; hỗ trợ term lồng nhau (GenericCalc/PhysicalDamageCalc) và phép add/multiply/divide/override; fallback về attribute tĩnh khi gặp runtime/Stack/Level chưa resolve. Module behavior và dataset effect đều đi qua cùng evaluator.
- **Đo lại 10 sample**: spell damage matched 1772 → 1794, mean amount error 23.2 → 22.63, cast time error 1.15s → 1.11s, duration MAE 3.56s → 3.65s, health MAE 10s đầu 132.6 → 130.5, winner 8/10. Test engine **305 pass** (thêm test ability scaling + cập nhật bound heal Dr. Mundo).
- **Còn lại**: Deathblade/Rabadon `ADMultiplier`/`APMultiplier` (item stats vẫn map phần flat percent), Yone chọn nhánh AD/AP theo stat cao hơn, Gwen snip cộng hai calc row, và các ability có term runtime/Stack chưa resolve.

### Phase 3.43 — Audit lỗi scaling tương tự (item stats, HoJ/Archangel, Jhin crit, shred)

- **Item stat mapping/override**: map thêm các key live (`BaseAD`, `ADBase`, `APBase`, `AbilityPowerBase`, `HealthBase`, `BaseManaRegen`, `CritChanceBase`, `AttackSpeedBase`, ...); cập nhật override theo 19.2: Bloodthirster 15% AD/AP + 20% omnivamp, Sterak 45% AD + 390 HP, Gunblade 20% AD/AP + 15% omnivamp + 1 Mana Regen, Blue Buff 15% AD/AP, Nashor 15% AS, Randuin 40 Armor/MR. Hand of Justice có thêm 20% critChance và 1 Mana Regen. Sửa `applyItemStatMultipliers` cho Deathblade/Rabadon: `ADMultiplier`/`APMultiplier` (1.15 / 1.3 radiant) nhân sau khi cộng percent stats; đánh dấu 4 item implemented.
- **Archangel's Staff**: mỗi 5s cộng additive `+20 AP` (Radiant `+40`) thay vì nhân dồn `×1.2`; khớp reference probe `130 → 150 → 170 → 190...`.
- **Hand of Justice**: sửa bug mỗi tick cộng dồn lại bonus trên stats đã tăng (AD/AP trôi lên 125/139 thay vì 122/136); dùng base AD / AP 100, ổn định qua các tick; probe khớp 122.4/136.
- **Jhin**: bỏ `canCrit:false` cho 4th shot vì reference sample cho thấy đòn thứ 4 crit bình thường (90 → 125 khi crit, có IE crit 200 với raw 227.05); thêm assert crit/non-crit trong test.
- **Shred/Sunder**: bỏ rounding về bội 5 (Void Staff/Last Whisper/Ionic Spark) để giảm đúng 30% (60 → 42, 165 → 115.5) thay vì 60 → 40.
- **Kiểm tra lại probe stats**: các item probe khớp stat (trừ Sett +30% HP passive khác reference cũ); engine **307 pass**, web 120, API 8. Ghi nhận còn lại: Jhin passive chuyển bonus AS thành AD chưa có, Yone chưa tự chọn nhánh AD/AP theo stat cao hơn, Gwen snip chưa nối 2 calc row động, multiplier Deathblade/Rabadon chỉ áp lúc init (không nhân lại các stack động sau này như Archangel/HoJ).

### Phase 3.44 — Audit combat giữa các comp thật + sửa Lee Sin mark

- Chạy **198 trận** (12 comp meta S/A/B, pairwise × 3 seed, đủ item/star, bỏ board-summon chưa có trong dataset): không có lỗi runtime, NaN/stat âm, draw, trận <4s hay >45s.
- **Lee Sin lỗi mark**: `Lee Sin Mark` trước đây không bị tiêu thụ và luôn được apply lại, nên từ punch thứ 2 trở đi mọi punch đều kích core `400% bonus true damage` (2★ với 2 item ~4.9k true/punch; avg damage 19.9k/trận, outlier nhất). Thêm `AbilityEffect.unlessStatus`/`consumesStatus` + snapshot status đầu batch impact: mark chỉ apply khi target chưa marked, core tiêu thụ mark, mỗi 2 punch mới core đúng `PunchesForBonus = 2`; đưa mark effect lên trước physical punch để không mark nhầm target kế tiếp khi punch giết target. Avg Lee Sin giảm còn ~16.3k, core chỉ còn mỗi 2 punch cùng target.
- Các outlier khác đã kiểm tra và không phải bug engine: Jax ~12 cast/trận (Shojin + attack speed stack), Ashe ~8.7 cast/trận (3★ + Guinsoo/Kraken + 10 mana/attack), carry chiếm >55% team damage (Lee Sin/Vladimir/Ashe 3★ có 3 item), `castStart` không có `cast` chủ yếu do cast time dài bị stun/chết giữa chừng (Leona 3.53s, Galio 2.5s...).
- Còn ghi nhận chưa sửa: Jhin passive-only (max mana 0) vẫn tích mana trong frame (cosmetic), cảnh báo `partial` của ability/trait/item vẫn nhiều như hiện trạng.

### Phase 3.45 — Root cause carry damage thấp: mana regen item, Blighting Jewel, multiplier động, Jhin passive

- **Mana regen override ghi đè item**: `manaRegenOverride` (2/s cho 26 caster, Mel 7/s) trước đây được gán đè sau khi đã cộng item, làm mất `+6 Mana Regen` của Blue Buff, Shojin/Void Staff/Morello... trên Xayah/Mel/Ahri/Yuumi. Đổi thành cộng vào base stats (`baseStats` + summon), item mana regen cộng dồn đúng; test `champion mana regen overrides stack with item mana regen`.
- **Blighting Jewel**: implement đúng live curve 19.2: mỗi hit magic damage giảm 2 Magic Resist (DoT cooldown 0.5s/enemy), khi MR mục tiêu đã 0 thì holder được +2 Mana; thêm field dataset `magicResistShredPerHit`/`magicResistShredManaGain`/`magicResistShredDotCooldown`, update `applyVoidShred` cập nhật `params.amount` khi shred đổi. Test synthetic xác nhận shred về 0 và mana gain.
- **Deathblade/Rabadon cho stack động**: thêm `adMultiplier`/`apMultiplier` trên `UnitRuntime` + helper `addDynamicDamage`/`addDynamicAbilityPower`; áp dụng cho Archangel/HoJ, Kraken/Titan/Flickerblades, các augment stack (Focused Fire/Soul Awakening/Submit/Baron's Lair). Test Archangel + Deathblade xác nhận stack +20 AP được nhân 1.15.
- **Jhin passive**: chuyển bonus Attack Speed → Attack Damage (0.8% AD cho mỗi 1% bonus AS, scale theo `ASToADRatio`, nhân Deathblade), và sau 3 lần 4th-shot (1 lần ở 3★) có infinite range + pierce 40% (giảm 60% mỗi target, theo `MinDamagePercent`/`DamageReductionPerHit`). Thêm test passive AD và pierce.
- **Trait breakpoints trùng**: generator dedupe breakpoint (Heartsteel `[1,3,5,7]`, Pentakill `[3,5,7]`, True Damage `[3,5]`) khớp reference trait summary. Dataset regenerate bằng generator + `patch-fx`.
- **Đo lại**: engine **313 pass**, web 120, API 8, typecheck pass. Compare 10 sample: winner 8/10 → **9/10**, meanAbsDurationDelta 3.65s → **3.08s**, spell matched 1794 → **1806**, mean amount error 22.65, health MAE 131.2. Carry audit 8 đối thủ × 2 seed: Mel 5.6k → **8.0k**, Xayah 3.2k → **4.4k** (trận ngắn hơn 16–20s do team mạnh hơn), Jhin 2.8k → 2.76k (pierce chỉ bật sau 12 đòn), Ahri ~7.3k.
- **Còn lại**: Rock chưa summon Infernal Idol (lookup có data nhưng generator chỉ lấy `shopUnit`), Lich Bane/Luden's Tempest/Dawncore/Thief's Gloves, mana lock/UI frame (reset mana ở cast start), Yone adaptive AD/AP, Gwen snip composite.
