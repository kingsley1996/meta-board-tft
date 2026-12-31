# Kiểm toán Combat Engine — TFT Set 19 (patch 19.2b)
Ngày kiểm tra: 2026-12-30 (cập nhật sau Phase 0 của `docs/ENGINE-IMPROVEMENT-PLAN.md`). Phạm vi: `packages/engine`, `packages/shared/data/set19.dataset.json`, `set19.json`, patch notes Riot/MetaTFT dữ liệu hiện hành.
## 1. Kết luận nhanh
- Engine chạy đúng kỹ thuật: deterministic, 128 test pass (sau khi thêm test hồi quy + patch-data), API/viewer ổn định.
- **Dữ liệu đã cập nhật live 19.2b** qua lookup MetaTFT 19.2 + overlay `data/patches/set19.json` (50 tướng, Arcanist 6, Annie/Jax mid-patch). Tuy nhiên một số override legacy trong build script/module vẫn sample-derived hoặc hard-code (Gwen, Nunu, Rell, Graves, Kai'Sa, Senna, Sona mana...), nên chưa thể coi toàn bộ là đúng live.
- Độ phủ ability: **94/94 đều `partial`**; trait sau Phase 2.13: 27 implemented (Arcanist, Choreographer, Country, Emo, Encore, Frontman, Hitmaker, Juggernaut, Renegade, Slayer, Swiftstriker, Tango, Trickshot), 18 partial, 19 unsupported; item: 9 implemented, 124 partial, 26 not-simulated; augment: 25 partial, 347 empty.
- So với 10 sample reference cũ (capture PBE trước launch): winner khớp 8/10, sai số thời lượng trung bình 3.10s, cast local 412 vs reference 345, spell damage event khớp 1687/2290, frame-health MAE 10s đầu ~134.6. Đây là bằng chứng engine chưa đạt parity đầy đủ ngay cả trên dữ liệu cũ.

## 2. Patch mới nhất và sai lệch dữ liệu
- Live hiện tại: **19.2 (2026-12-15) + mid-patch 19.2b (2026-12-18)**. 19.3 mới ở PBE, dự kiến 2027-01-06 (Locke heal, Karthus floor, Star Power trở lại) — không nên áp vào live.
- 19.2b: Annie Shield 325/375/525 → **300/350/475**; Jax empowered attack 200/300/480 → **190/285/450**. Đã đưa vào overlay và dataset 19.2b.
- 19.2 main thay đổi 50 tướng so với lookup engine cũ; Phase 0 đã regenerate dataset theo lookup 19.2 (chi tiết ở mục 5). Ví dụ: Lillia heal 305→330, Neeko 70/105→74/110, Varus mana 70→65, Ziggs passive 40/60/90→33/50/75, Jax EDM 50/75→42/63, Ashe/Graves on-hit effectiveness 60→45/40%, K'Sante shield 550→600, Jinx missile 49/74→51/77 (theo lookup), Dr Mundo armor/MR 60→65, Sona mana 220→240, ...
- Trait 19.2: Arcanist 6 (30/75→35/80%) đã đưa vào overlay; Classical/Heartsteel/Hitmaker/True Damage vẫn chưa có cơ chế engine (dù text data có thể đã đổi).
- Item: lookup 19.2 đổi 13 item (Randuin AllyResists 33→40, Adaptive Helm tank 30→35, Blighting Jewel MR shred 3→2, Forbidden Idol shield conversion 40→50, Gold Collector gold chance 33→25, Lich Bane proc 200→175, RFC amp 105→108%, Seeker Armguard 10→15/omnivamp 20→25%, Dragon's Claw HP 6→9%, Nashor AS 10→15%, Steadfast HP 250→300...). Ngoài ra 19.1 đã đổi nhiều core item nhưng dataset vẫn dùng `itemStatOverrides` đo từ sample cũ.
- `set19.json` catalog vẫn là snapshot 2026-11-29 (tên/mô tả/icon), nhưng `set19.dataset.json` đã regenerate từ lookup 19.2 + overlay 19.2b; lần cập nhật patch sau chạy `cd packages/engine && npm run dataset:sync` rồi thêm delta vào `data/patches/set19.json`.

## 3. Đã sửa trong lượt kiểm tra này
- **DOT `amountMode`**: sửa Renata Glasc (Toxin tổng chia đều theo tick, 2 stack lên target + 1 stack lên 2 mục tiêu gần nhất), Malzahar pulse (`perTick`), Dr. Mundo Big Business (`perTick`). Thêm hỗ trợ `stacks` cho DoT (khóa riêng từng stack, không ghi đè nhau).
- **Target selector**: `adjacentEnemies` trước đây luôn gồm cả center dù `includeCenter` không bật; `nearestToCurrent` luôn gồm chính current target. Đã sửa (Renata/Qiyana hưởng lợi; first tick Renata khớp reference 4 event 5 damage: 2 stack target + 2 mục tiêu kề).
- **Summon spawn**: `spawnSummon` trước đây coi ô của source là trống (loại trừ source khỏi check occupied) nên Boy Band clone 1 đè lên Rakan. Đã sửa; sample 7 clone hexes giờ khớp reference `(2,0)` và `(2.5,0.87)`.
- **Twisted Fate**: bỏ double-count (dataset từng áp card/splash ngay khi cast + cộng 100% AS vĩnh viễn), chuyển sang module: 5 đòn card thay basic attack, splash 2 mục tiêu khác (không bắn vào bản thân), AS +100% tạm thời rồi trả lại, card có `ab` flag. Giá trị card vẫn dùng bảng cũ chờ update 19.2.
- **Taliyah**: wave dùng `kind: "stun"` thật thay vì status tên "Stun" không có CC.
- **Evelynn**: teleport behind target bị kẹp trong bàn (trước đây có thể ra ngoài board, gây lỗi path/occupancy).
- **Aurora**: thêm `maxDistance: 4` cho blink away (19.2 giảm 10→4 hex).
- Thêm `packages/engine/test/audit-fixes.test.ts` (7 test hồi quy cho các lỗi trên).
- **Phase 1 systems** đã bắt đầu: statusModifiers, item triggers, trait hooks, Tango partner, test phase1-systems; xem `docs/ENGINE-IMPROVEMENT-PLAN.md`.
- **Phase 0 patch pipeline**: thêm `data/lookup/metatft-set19-latest.json`, overlay `data/patches/set19.json`, script `sync-live-lookup.mjs`, npm `dataset:sync`; dataset có `ability.attributes`, `UnitRuntime.abilityAttributes`, helper `abilityValue`; đã migrate 18 module hook sang đọc số liệu từ dataset (Aphelios, Ashe, Ekko, Gnar, Gragas, Gwen, Jhin, Kayle, Kennen, Lulu, Mordekaiser, Olaf, Sona, Teemo, Twisted Fate, Yone, Yunara, Ziggs); thêm `patch-data.test.ts`.

### Cập nhật Phase 3.31 — 20 tướng có behavior module riêng
- Đã tạo module combat riêng cho Katarina, Lillia, Taric, Annie, Illaoi, Lucian, Renekton, Tristana, Amumu, Draven, Malzahar, Garen, Jinx, Mel, Wukong, Yorick, Zac, Lee Sin, Baron Nashor, Rakan; registry đủ 94/94 tướng và dataset của 20 tướng đã chuyển sang effect sinh từ module.
- Các cơ chế combat mới: Taric shield đồng minh bị thương, Illaoi line 2 hex, Tristana bomb khóa mục tiêu, Amumu heal cast-start, Jinx missile scale bonus AS, Mel 3★ 60 missile, Wukong clone steal defenses động, Zac star-scaling radius/knockup/durability, Lee Sin combo/splash/mark/400% true damage, Baron minion attacks, Rakan 3★ feather + Boy Band clone copy item.
- Quest Illaoi (Fame/Platinum/gold) chưa mô phỏng vì engine chưa có trạng thái gold/economy trong combat.

### Cập nhật Phase 3.33 — audit behavior tương tự Nunu
- Đã sửa: **Bard** double active effect; **Ekko** double heal/mất cast khi không có rewind; **Rell** thiếu active Rhythm Blaster/Metal Pony Club + Mounted sai; **Nidalee** thiếu Dance of Life/form Mariachi; **Taliyah** 3★ sai tần suất wave/knockup; **Shyvana** shield sai star scale; **Akali (K/DA)** ignite hit cả enemy không Painted.
- Còn partial đã biết (chưa sửa trong đợt này): Mordekaiser thiếu pull + 25% bonus cho 4 mục tiêu gần; Akali (K/DA) chưa track painted hex; Bard chưa mô phỏng passive bonus Mana/XP; Janna storm tick 0.5s trong data nhưng module 1s; Pyke/Gwen/Zac thiếu một phần movement/passive phụ.

### Cập nhật Phase 3.34 — Locke & Aurora
- **Aurora**: sửa primary blast bị `repeat: 3` khiến damage to gấp 3 lần; giờ primary 1 hit cho 2 mục tiêu highest HP + secondary 1 hit cho phần còn lại.
- **Locke**: sửa targeting: 3 nail nhắm furthest enemy trong 4 hex, stack 3 Locke Mark lên mục tiêu hit, blink tới đúng mục tiêu đó rồi final damage; damage amp tính theo số stack mark.

### Cập nhật Phase 3.35 — đối chiếu sample4 cho Locke/Aurora
- Đã đối chiếu `response-sample4`: Locke nail AoE 1 hex quanh furthest trong 4 hex, spacing 1/3s sau impactDelay, mark stack mỗi nail, finale castStart+1.8s; Aurora best-line width 1 hex, primary 2 enemy current-HP cao nhất trên line + secondary phần còn lại, blink away chọn tile xa target nhất.
- Sau chỉnh sửa, local sample4 Aurora trúng đúng tập 6 target như reference; Locke cast1 trúng AoE quanh furthest, finale đúng target; sai số giá trị còn lại do crit/Renegade/timing toàn cục chưa parity tuyệt đối.

## 4. Lỗi/cơ chế còn thiếu hoặc sai (ưu tiên cao)
1. **Status modifiers (Phase 1)**: `AbilityEffect.statusModifiers` đã áp dụng cho Lillia/Garen Weaken, Malzahar Shred, Yorick Slow, Vayne Darkest Hour, Leona MR shred, Xayah shred, Swain Demon Form Damage Amp, Wukong Resist Steal/Stolen Defenses, Evelynn Malice durability; còn `Country`/`Melodic Heart`... chưa gắn modifier. Item Void Staff/Last Whisper/Tango đã trigger trên attack+spell với dedupe nhưng cần test reference lại.
2. **Trait coverage**: sau Phase 2 có 8 implemented (thêm Choreographer, Emo, Country) và K/DA/Heartsteel partial; K/DA còn DOT 15★/4-star 21★, Heartsteel thiếu Bias; còn 21 trait unsupported gồm True Damage, Rock, Manager, Beach Pop, Melodic Heart, Windblessed, Goth, Synthwave, Hype Man, One Monster Band, Record Mogul, Mariachi, Composer, 8-Bit, Producer, Freestyle, EDM...; Boy Band/Bodyguard/Disco/Classical vẫn partial.
3. **Item coverage**: nền tảng trigger Phase 1 đã có cho Bloodthirster, Protector's Vow, Sterak, Edge of Night, Giant Slayer, JG/IE Precision, Morello/Red Buff/Sunfire, Bramble, Dragon's Claw, Striker's Flail, Crownguard initial shield; 9 item vẫn là implemented chính thức, 124 partial/26 not-simulated cần cập nhật status khi verify từng item; vẫn thiếu nhiều passive/radiant/artifact và item stat override cũ cần rà theo 19.2.
4. **Augment coverage**: 347/372 augment `empty`, 25 chỉ có static modifier; mọi augment combat phức tạp đều chỉ cảnh báo "not implemented".
5. **Mana/targeting/timing là sample-calibrated, chưa live**: rules.version `19.1-pbe`; `rules.mana.manaPerAttackByRole` và `manaPerDamageTaken` không được engine dùng; tướng không có override dùng mặc định 10 mana/attack, 0.05 damage-taken, castTime 0.25s. Cast drift/over-cast: 412 vs 345 casts trên 10 sample; sample 8 và 9 sai winner.
6. **Champion hook hard-code (Phase 1.4)**: đã migrate toàn bộ module còn lại sang `abilityValue`/curve lookup và bỏ array literal damage/heal. Đã sửa Rell mounted có thời hạn, Kai'Sa physical missile, Lulu Whimsy AS/on-hit, Nunu Disco Ball total damage, Wukong heal trùng, Gwen/Yorick/Zac/DrMundo values theo lookup 19.2. Vẫn còn thiếu logic phức tạp: Dr Mundo Pumped Up, Nunu rolling ball movement, Yuumi disc stack/topple, Senna mark detonate condition, Zoe/Lux/Briar/Camille/Karthus/Thresh... các nhánh ability; bảng chi tiết từng tướng ở mục 6.
7. **Sai lệch thứ tự tấn công/target/position**: health MAE 10s đầu ~134.6, position MAE ~0.269; nhiều target hit khớp amount nhưng lệch target (spellDamage targetMatches 593/2290). Cần coi các con số này là sai số thực tế của engine hiện tại.

## 5. 50 tướng có thay đổi số liệu giữa lookup engine (PBE 2026-11-29) và lookup 19.2 (2026-12-15)
Đây là các giá trị cần đưa vào dataset/patch layer; Annie/Jax còn thêm thay đổi 19.2b tay (shield/empowered attack).

- **Ahri** (`DA_19_Ahri`): MagicDamageCalc1 [28,42,400,680]→[27,40,400,680]
- **Akali** (`DA_Akali_TrueDamage19`): MagicDamageCalc1 [520,780,9999,20000]→[550,835,9999,20000]; MagicDamageCalc2 [86.6667,130,1666.5,3333.3333]→[91.6667,139.1667,1666.5,3333.3333]; DurabilityCalc1 [1.25,1.25,1.25,1.25]→[1.3,1.3,1.3,1.3]
- **Alune** (`DA_Alune19`): MagicDamageCalc2 [30,45,72,122]→[35,52,72,122]
- **Aphelios** (`DA_Aphelios19`): AD 60→65; Mana đầu 40→50; PhysicalDamageCalc1 [375,565,3300,9500]→[375,565,8300,9500]; PhysicalDamageCalc2 [56.25,84.75,3300,9500]→[56.25,84.75,8300,9500]; PhysicalDamageCalc3 [7,10,200,300]→[9,14,200,300]
- **Bard** (`DA_Bard19`): MagicDamageCalc1 [265,400,650,1105]→[265,400,690,1175]
- **Briar** (`DA_Briar19`): PhysicalDamageCalc2 [80,120,190,340]→[83,125,210,355]
- **Camille** (`DA_Camille19`): PhysicalDamageCalc1 [240,360,585,1030]→[255,380,610,1055]
- **Dr. Mundo** (`DA_DrMundo19`): Armor 60→65; MR 60→65; HealthCalc2 [130,130,1300,1300]→[156,156,1300,1300]; GenericCalc1 [555,605,4300,5300]→[606,706,4300,5300]
- **Evelynn** (`DA_Evelynn19`): GenericCalc1 [1.4,1.4,1.4,1.4]→[1.35,1.35,1.35,1.35]
- **Ezreal** (`DA_Ezreal19`): PhysicalDamageCalc1 [220,330,510,870]→[230,345,530,905]; PhysicalDamageCalc2 [72.6,108.9,168.3,287.1]→[75.9,113.85,174.9,298.65]
- **Galio** (`DA_Galio19`): ShieldCalc1 [435,510,660,810]→[410,460,660,810]
- **Garen** (`DA_Garen19`): HealthCalc1 [506,556,2556,2156]→[531,591,1656,2156]; PhysicalDamageCalc1 [70,105,2800,1020]→[70,105,1500,2000]
- **Gragas** (`DA_Gragas19`): HealthCalc1 [79,85,93,104]→[74,79,84,94]
- **Gwen** (`DA_Gwen19`): GenericCalc1 [830,1300,8000,99999]→[870,1375,8000,99999]
- **Jax** (`DA_Jax19`): MagicDamageCalc2 [50,75,115,200]→[42,63,100,170]
- **Jinx** (`DA_Jinx19`): PhysicalDamageCalc1 [49,74,380,690]→[51,77,380,690]
- **Kai'Sa** (`DA_Kaisa19`): PhysicalDamageCalc1 [39,59,95,160]→[41,62,100,170]
- **Kayle** (`DA_Kayle19`): MagicDamageCalc1 [40,60,500,380]→[45,67,500,380]; MagicDamageCalc3 [42,63,480,800]→[45,68,480,800]
- **K'Sante** (`DA_KSante19`): ShieldCalc1 [550,650,800,950]→[600,700,850,1000]
- **Lee Sin** (`DA_LeeSin19`): HP 1200→1300; PhysicalDamageCalc1 [190,300,10560,10560]→[215,340,10560,10560]; PhysicalDamageCalc2 [256.5,405,14256,14256]→[290.25,459,14256,14256]; GenericCalc1 [85.5,135,4752,4752]→[96.75,153,4752,4752]; PhysicalDamageCalc3 [475,750,26400,26400]→[483.75,765,23760,23760]
- **Leona** (`DA_Leona19`): ShieldCalc1 [600,750,2000,3500]→[625,775,1500,2500]
- **Lillia** (`DA_Lillia19`): HealthCalc1 [305,375,575,775]→[330,400,600,800]
- **Locke** (`DA_Locke19`): AS 0.9→0.85
- **Malzahar** (`DA_Malzahar19`): MagicDamageCalc1 [260,390,625,1105]→[275,415,660,1122]
- **Miss Fortune** (`DA_MissFortune19`): AD 80→85; AS 0.8→0.85
- **Mordekaiser** (`DA_Mordekaiser19`): HP 1200→1250; MagicDamageCalc1 [300,480,3000,3000]→[315,500,3000,3000]
- **Neeko** (`DA_Neeko19`): MagicDamageCalc1 [70,105,155,275]→[74,110,165,285]
- **Nidalee** (`DA_Nidalee19`): MagicDamageCalc1 [360,540,3000,9999]→[360,540,8000,9999]; MagicDamageCalc2 [140,210,2000,3400]→[150,225,4000,4000]; HealthCalc1 [325,500,2000,5100]→[350,525,2000,5100]
- **Pyke** (`DA_Pyke19`): PhysicalDamageCalc1 [320,515,4000,4000]→[300,470,8000,8000]; PhysicalDamageCalc2 [100,150,800,1360]→[90,135,1000,1360]
- **Rakan** (`DA_Rakan19`): MagicDamageCalc1 [115,190,2400,6000]→[125,210,2400,6000]
- **Renata Glasc** (`DA_RenataGlasc19`): MagicDamageCalc3 [160,240,580,985]→[175,260,600,1000]
- **Seraphine** (`DA_Seraphine19_Indie`): MagicDamageCalc1 [550,825,1240,2110]→[520,780,1150,1955]
- **Smeech** (`DA_Smeech19`): PhysicalDamageCalc3 [215,325,2600,3400]→[215,330,2600,3400]; PhysicalDamageCalc2 [12,18,350,500]→[10,15,350,500]; ShieldCalc1 [250,375,40000,40000]→[250,325,40000,40000]; PhysicalDamageCalc1 [100,150,4000,4000]→[225,350,6600,6600]
- **Sona** (`DA_Sona19`): Mana tối đa 220→240; MagicDamageCalc1 [1650,2600,9999999,9999999]→[1750,2750,9999999,9999999]; ShieldCalc2 [250,500,99999,99999]→[300,650,99999,99999]
- **Thresh** (`DA_Thresh19`): MagicDamageCalc1 [80,100,1000,1700]→[50,75,1000,1700]; HealthCalc1 [300,400,2000,2550]→[340,475,1500,2550]; GenericCalc1 [6.6667,8.3333,83.3333,141.6667]→[4.1667,6.25,83.3333,141.6667]
- **Tristana** (`DA_Tristana19`): PhysicalDamageCalc1 [140,210,315,530]→[155,230,345,585]; PhysicalDamageCalc2 [280,420,630,1060]→[310,460,690,1170]
- **Twisted Fate** (`DA_TwistedFate19`): MagicDamageCalc2 [110,165,2000,5000]→[125,190,2000,5000]
- **Varus** (`DA_Varus19`): Mana tối đa 70→65
- **Vayne** (`DA_Vayne19`): GenericCalc1 [0.25,0.25,0.25,0.25]→[0.2222,0.2222,0.2222,0.2222]; GenericCalc2 [2,2,2,2]→[1.8,1.8,1.8,1.8]; DurabilityCalc1 [0.75,0.75,0.75,0.75]→[0.7778,0.7778,0.7778,0.7778]
- **Vi** (`DA_Vi19`): ShieldCalc1 [300,400,500,625]→[300,400,2500,625]; PhysicalDamageCalc1 [130,200,1000,1000]→[130,200,8000,1000]; PhysicalDamageCalc2 [35,55,400,680]→[35,55,500,680]
- **Vladimir** (`DA_Vladimir19`): MagicDamageCalc1 [120,180,999,999]→[110,165,1500,2000]
- **Wukong** (`DA_Wukong19`): HealthCalc1 [483,558,2108,2608]→[508,608,2108,2608]
- **Xayah** (`DA_Xayah19`): PhysicalDamageCalc1 [25,38,166,282]→[26,40,166,282]
- **Yone** (`DA_Yone19`): PhysicalDamageCalc1 [40,60,350,595]→[42,63,350,595]; PhysicalDamageCalc2 [185,280,1500,1500]→[235,350,1500,1500]; MagicDamageCalc1 [40,60,350,595]→[42,63,350,595]; MagicDamageCalc2 [185,280,1500,1500]→[235,350,1500,1500]; GenericCalc1 [1.25,1.25,1.25,1.25]→[1.3,1.3,1.3,1.3]
- **Yorick** (`DA_Yorick19`): HealthCalc1 [544,629,2104,2104]→[579,669,1604,2104]
- **Yunara** (`DA_Yunara19`): PhysicalDamageCalc1 [16,25,37,62]→[17,26,40,68]
- **Yuumi** (`DA_Yuumi19`): MagicDamageCalc1 [195,295,1500,2550]→[200,300,1500,2550]
- **Zac** (`DA_Zac19`): HealthCalc1 [631,681,2656,10155]→[631,681,1656,3156]
- **Zeri** (`DA_Zeri19`): GenericCalc1 [1.4,1.4,1.4,1.4]→[1.35,1.35,1.35,1.35]
- **Ziggs** (`DA_Ziggs19`): MagicDamageCalc3 [40,60,90,150]→[33,50,75,130]

## 6. Kiểm tra từng tướng (94/94)
Cột `Effect` là các effect data-driven hiện có trong dataset (không tính visual); `Hook` là module `champions/*.ts`. Tất cả 94 đều `status=partial`; các ghi chú nêu phần thiếu/rủi ro chính.

| Tướng | Cost | Hook | Effect data-driven | Δ19.2 | Ghi chú kiểm tra |
|---|---:|---|---|---|---|
| **Elise** (`DA_Elise19`) | 1 | — | damage→current; stun→current | — | Stun + damage hiện tại; thiếu dạng nhện/đổi kỹ năng và một phần hiệu ứng. |
| **Gnar** (`DA_Gnar19`) | 1 | gnarBehavior | — | — | Passive đòn thứ 3 (module) + +9% AS; giá trị module hard-code, chưa theo bảng 19.2. |
| **Katarina** (`DA_Katarina19`) | 1 | — | damage→adjacentEnemies×2; damage→current; status:Captivate→adjacentEnemies; status:Captivate→current | — | 2 lần damage + Captivate; thiếu các nhánh hiệu ứng dao găm/điều kiện. |
| **Kayn** (`DA_Kayn19`) | 1 | — | damage→nearestEnemies×2 | — | Dash + damage; thiếu dạng Shadow Assassin/Heartsteel upgrade. |
| **Kennen** (`DA_Kennen19`) | 1 | kennenBehavior | — | — | Tick điện mỗi giây + giảm sát thương phẳng; giảm sát thương chưa scale AP; không cast (đúng passive). |
| **Kobuko** (`DA_Kobuko19`) | 1 | — | status:Amp Up→self; healOverTime:Amp Up→self | — | HoT hard-code 50/60/75 (lookup hiện tại 42/52/67); thiếu passive Hype → max Health. |
| **Lillia** (`DA_Lillia19`) | 1 | — | heal→self; damage→adjacentEnemies; status:Weaken→adjacentEnemies | có | Heal + damage + Weaken; Weaken chưa giảm Damage Amp; heal 305 chưa cập nhật 19.2 (330). |
| **Neeko** (`DA_Neeko19`) | 1 | — | damage→current×3 | có | 3 hit hiện tại; thiếu cộng AP vĩnh viễn khi kill; damage 70/105/155 chưa cập nhật 19.2 (74/110/165). |
| **Olaf** (`DA_Olaf19`) | 1 | olafBehavior | — | — | Attack heal + lethal revive/drain (module); thiếu mana/AS chuẩn theo patch nếu có khác. |
| **Sett** (`DA_Sett19`) | 1 | — | heal→self; damage→current×2 | — | Heal + 2 hit; thiếu Heartsteel upgrade và passive heal mỗi 4s. |
| **Taric** (`DA_Taric19`) | 1 | — | shield→self; shield→lowestHpAlly | — | Shield self + lowest HP ally; thiếu hiệu ứng/phụ thuộc khác. |
| **Varus** (`DA_Varus19`) | 1 | — | damage→current; damage→adjacentEnemies | có | Damage chính + nổ phụ; mana 30/70 chưa cập nhật 19.2 (30/65); thiếu Slow 20%. |
| **Yunara** (`DA_Yunara19`) | 1 | yunaraBehavior | status:Yunara Orb→self | có | Chỉ status đánh dấu; orb passive module nhận [16,25,37] chưa cập nhật 19.2 (17/26/40). |
| **Ziggs** (`DA_Ziggs19`) | 1 | ziggsBehavior | damage→current; damage→adjacentEnemies | có | Bomb active data-driven; passive on-hit [40,60,90] trong module chưa cập nhật 19.2 (33/50/75). |
| **Zoe** (`DA_Zoe19`) | 1 | — | damage→farthestEnemy | — | Damage farthest; passive spell drop chưa mô phỏng; values chưa cập nhật 19.2 nếu có. |
| **Annie** (`DA_Annie19`) | 2 | — | shield→self; damage→nearestEnemies×2; status:burn→nearestEnemies×2; status:wound→nearestEnemies×2 | — | Shield 325/375/525 chưa cập nhật 19.2b (300/350/475); burn/wound có status nhưng Wound chỉ giảm heal 33% cứng khi có status. |
| **Ashe** (`DA_Ashe19`) | 2 | asheBehavior | status:Feelin' Shot Shot Shot→self | — | Module 6 attack bắn 3 mũi; chưa mô phỏng on-hit effectiveness 45% của 19.2; giá trị arrow/chỉ số cũ. |
| **Camille** (`DA_Camille19`) | 2 | camilleBehavior | damage→nearestEnemies×2 | có | Phase 3.2: passive hookshot `PhysicalDamageCalc2` khi target chết. |
| **Ezreal** (`DA_Ezreal19`) | 2 | — | status:ezreal-mark→current; damage→current; damage→adjacentEnemies | có | Hai damage + mark; thiếu nâng cấp Heartsteel; giá trị chưa cập nhật 19.2. |
| **Gragas** (`DA_Gragas19`) | 2 | gragasBehavior | status:fan-clubbing→self; healOverTime:Fan Clubbing→self | có | Cast status + HoT hard-code 25/tick + bonus attack module [117,137,157]; heal chưa lấy từ lookup 19.2 (74/79/84), hiệu ứng K/DA 3★ chưa nhân. |
| **Illaoi** (`DA_Illaoi19`) | 2 | — | heal→self; damage→current | — | Heal + damage; thiếu quest Fame/Platinum. |
| **Jax** (`DA_Jax19`) | 2 | — | damage→current; attackSpeed→self; status:jax-as→self | có | Damage/AS buff; thiếu EDM laser beams; damage 200/300/480 chưa cập nhật 19.2b (190/285/450). |
| **Karthus** (`DA_Karthus19`) | 2 | karthusBehavior | damage→current | — | Phase 3.2: recast 70% khi target chết (chain scale 0.7). |
| **Lucian** (`DA_Lucian19`) | 2 | — | damage→current; damage→current | — | Dash + 2 hit; thiếu một số hiệu ứng đòn/phụ. |
| **Lulu** (`DA_Lulu19`) | 2 | luluBehavior | — | — | Module Whimsy/Wild Growth; attack speed [0.45,0.55,0.65] lệch lookup hiện tại [0.8,0.9,1]; on-hit effectiveness 19.2 chưa xử lý. |
| **Lux** (`DA_Lux19`) | 2 | — | damage→current; damage→nearestToCurrent | — | Phase 3.1 thêm beam phụ MagicDamageCalc2 lên mục tiêu gần target; thiếu mana refund on kill. |
| **Nasus** (`DA_Nasus19`) | 2 | — | zone:Art Guardian; healOverTime:Art Guardian→self; healOverTime:Art Guardian Ally→allAlliesExceptSelf; status:Captivate→nearestEnemies×4 | — | Zone + HoT self/ally + Captivate; giá trị/heal sample-derived, chưa theo lookup 19.2. |
| **Qiyana** (`DA_Qiyana19`) | 2 | — | damage→current; damage→nearestToCurrent×2 | — | 2 damage (đã sửa nearestToCurrent loại current); thiếu 4 màu nguyên tố và passive. |
| **Renata Glasc** (`DA_RenataGlasc19`) | 2 | — | damageOverTime:Toxin:Toxin→current; damageOverTime:Toxin:Toxin→nearestToCurrent×2; status:Captivate→current | có | Đã sửa DOT tổng thay vì perTick + 2 stack + 2 mục tiêu gần; values 19.2 chưa cập nhật; Classical/Captivate trait chưa mô phỏng. |
| **Renekton** (`DA_Renekton19`) | 2 | — | status:Crocodile Rock→self; maxHealth→self; damage→adjacentEnemies×2 | — | Max Health + AoE 2 hit; thiếu scale theo máu/phụ thuộc. |
| **Samira** (`DA_Samira19`) | 2 | — | damage→current×10 | — | 10 hit lên current; thiếu crit/Captivate và điều kiện. |
| **Seraphine** (`DA_Seraphine19_Indie`) | 2 | — | damageOverTime:stream:Stream→current | có | Stream DOT tổng; thiếu Rising Star/Superstar; damage chưa cập nhật 19.2 (520/780/1150). |
| **Tristana** (`DA_Tristana19`) | 2 | — | damage→nearestEnemies; damage→nearestEnemies; damage→nearestEnemies | có | 3 đợt nổ delayed; thiếu điều kiện split; damage chưa cập nhật 19.2 (155/230/345, 310/460/690). |
| **Amumu** (`DA_Amumu19`) | 3 | — | heal→self; damage→nearestEnemies×4; stun→nearestEnemies×4 | — | Heal + damage + stun 4 mục tiêu; giá trị sample-derived. |
| **Bard** (`DA_Bard19`) | 3 | — | damage:meep→current×7 | có | 7 meep damage; thiếu hiệu ứng đường đi/slow; giá trị chưa cập nhật 19.2. |
| **Braum** (`DA_Braum19`) | 3 | — | shield→self; damage→adjacentEnemies; stun→adjacentEnemies; status:Knockup→adjacentEnemies | — | Shield + damage/stun/knockup; shield/damage chưa cập nhật nếu lookup đổi. |
| **Briar** (`DA_Briar19`) | 3 | briarBehavior | heal→self; status:Frenzy→self; attackSpeed→self; damage→adjacentEnemies | có | Heal + dash + AS + AoE; Phase 3.1 thêm 3 Frenzy slash dùng PhysicalDamageCalc2 lookup 19.2. |
| **Draven** (`DA_Draven19`) | 3 | — | damage→current; zone:vortex | — | Hit + vortex zone; sample-derived, ít thay đổi. |
| **Ekko** (`DA_Ekko19`) | 3 | ekkoBehavior | heal→self; damage→current | — | Passive rewind module + heal + damage; heal chưa cập nhật lookup nếu cần; 19.2 buffs. |
| **Evelynn** (`DA_Evelynn19`) | 3 | evelynnBehavior | status:Malice→self; damage→current; damage→nearestEnemies×2 | có | Teleport (đã kẹp trong bàn) + untargetable + 2 damage; thiếu durability 50%, ignore 40% MR (1.35 mới), passive mất khi hết 15s chưa rõ. |
| **Galio** (`DA_Galio19`) | 3 | — | shield→self; damage→current; stun→current | có | Shield + damage + stun; shield 435/510/660 chưa cập nhật 19.2 (410/460/660). |
| **K'Sante** (`DA_KSante19`) | 3 | — | shield→self; damage→current; stun→current; status:Stun→current | có | Shield + dash + damage/stun; shield chưa cập nhật 19.2 (600/700/850/1000); thiếu taunt và Heartsteel upgrade. |
| **Kai'Sa** (`DA_Kaisa19`) | 3 | kaisaBehavior | attackSpeed→self | có | AS buff + passive 3 đòn missile module [20,35,175]; values passive chưa theo lookup 19.2. |
| **Malzahar** (`DA_Malzahar19`) | 3 | — | damageOverTime:beam:Shred→current; damageOverTime:pulse:Shred→adjacentEnemies; status:Shred→adjacentEnemies | có | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Senna** (`DA_Senna19`) | 3 | sennaBehavior | hook: blast/mark/detonate | — | Phase 3.1: blast + mark 10s, detonate 150% damage khi target đã mark, xóa mark và +8% Damage Amp; thiếu nhánh on-kill marked. |
| **Swain** (`DA_Swain19`) | 3 | swainBehavior | status:Demon Form→self; maxHealth→self; zone:Demon Form | — | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Syndra** (`DA_Syndra19`) | 3 | — | damage→current; damage→nearestEnemies | — | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Tibbers** (`DA_Tibbers19`) | 3 | — | shield→self | — | Chỉ shield self; ability còn lại chưa mô phỏng; base HP override 1000. |
| **Viego** (`DA_Viego19`) | 3 | — | damage:sword→current×10 | — | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Ahri** (`DA_19_Ahri`) | 4 | — | status:Fox-Fire→self; damage:fox-fire→current×6 | có | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Alistar** (`DA_Alistar19`) | 4 | — | heal→self; damage→adjacentEnemies; stun→adjacentEnemies; status:Knockup→adjacentEnemies | — | Heal + damage/stun/knockup bán kính 3; sample-derived. |
| **Alune** (`DA_Alune19`) | 4 | — | damage→current; damage→adjacentEnemies | có | Damage chính + nổ phụ split; damage phụ chưa cập nhật 19.2. |
| **Aurora** (`DA_Aurora19`) | 4 | — | damage→highestHpEnemies×2×3 | — | Damage 2 mục tiêu highest-HP ×3; đã thêm maxDistance 4 (19.2); thiếu damage phụ 95/145/1500 cho phần còn lại và dùng tỉ lệ HP thay vì HP tuyệt đối. |
| **Garen** (`DA_Garen19`) | 4 | — | heal→self; damage→nearestEnemies×4; status:Weaken→nearestEnemies×4 | có | Heal + damage nearest 4 + Weaken; heal hard-code lệch lookup 19.2; thiếu hiệu ứng khác. |
| **Graves** (`DA_Graves19`) | 4 | gravesBehavior | status:Left Hand Free→self | — | Module 2 attack bullet 5 tia + AS; thiếu on-hit effectiveness 40% (19.2) và on-kill thêm attack; giá trị bullet có thể stale. |
| **Jhin** (`DA_Jhin19`) | 4 | jhinBehavior | — | — | Passive đòn 4 + violin + Captivate; sample-derived, có thể lệch patch. |
| **Jinx** (`DA_Jinx19`) | 4 | — | missiles:missile→nearestEnemies×3×16 | có | 16 missile × 3 mục tiêu; damage chưa cập nhật 19.2 (45/68). |
| **Kayle** (`DA_Kayle19`) | 4 | kayleBehavior | status:Ascension→self; attackSpeed→self; damage:sword rain→adjacentEnemies | có | AS + sword rain delay 5.7; thiếu từng sword bonus [45,68] (19.1) và damage chưa cập nhật. |
| **Leona** (`DA_Leona19`) | 4 | — | shield→self; missiles:light→nearestEnemies×3×7; status:Leona MR shred→nearestEnemies×3 | có | Shield + missiles + status shred; status shred không giảm MR; shield chưa cập nhật 19.2 (625/775/1500/2500). |
| **Locke** (`DA_Locke19`) | 4 | — | damage→farthestEnemy×3; status:Locke Mark→nearestEnemies×3 | có | Dash + 3 damage farthest + mark; 19.2 AS 0.9→0.85 chưa cập nhật; 19.3 PBE heal chưa live. |
| **Mel** (`DA_Mel19`) | 4 | — | missiles:Blues→nearestEnemies×3×30 | — | Missiles 30 lần + amp theo stack Blues; sample-derived. |
| **Shyvana** (`DA_Shyvana19`) | 4 | — | shield→self | — | Chỉ shield self `{ap:4,maxHealth:0.1}`; thiếu phần lớn ability thật nếu có. |
| **Thresh** (`DA_Thresh19`) | 4 | threshBehavior | heal→self; status:Captivate→farthestEnemy; status:Dark Passage Drained→nearestEnemies×3; status:Dark Passage→self | có | Phase 3.2: passive Captivate mỗi 6s + self 15% Durability khi drain; còn thiếu drain max HP thực. |
| **Vayne** (`DA_Vayne19`) | 4 | — | status:Darkest Hour→self; damage→current×3; damage:Darkest Hour→current×3 | có | 3 physical + 3% max HP true + Darkest Hour status; durability chưa áp dụng; giá trị chưa cập nhật 19.2. |
| **Wukong** (`DA_Wukong19`) | 4 | — | heal→self; heal→self; damage→nearestEnemies×3×2; status:Wukong Resist Steal→nearestEnemies×3 | có | 2 heal + damage + resist steal status; status resist steal chưa áp dụng; heal hard-code lệch lookup 19.2. |
| **Xayah** (`DA_Xayah19`) | 4 | — | damage:feather→current×30; status:Xayah shred→current | có | 30 feather damage + shred status; shred không giảm MR; damage chưa cập nhật 19.2. |
| **Yasuo** (`DA_Yasuo19`) | 4 | — | dash→current; damage→nearestEnemies×2 | — | Dash + damage 2 mục tiêu; thiếu passive/cộng dồn. |
| **Yone** (`DA_Yone19`) | 4 | yoneBehavior | missiles:Yone strike→nearestEnemies×3×10; damage:final→current | có | 10 strike + final slash + passive module; giá trị 19.1/19.2 chưa cập nhật (42/63, 235/350). |
| **Yorick** (`DA_Yorick19`) | 4 | — | heal→self; healOverTime:solo heal→self; zone:solo; damage:final note→adjacentEnemies; status:Slow→adjacentEnemies | có | Heal + HoT + zone + final note/slow; slow không giảm AS; heal/zone lệch lookup 19.2; status slow chưa dùng. |
| **Yuumi** (`DA_Yuumi19`) | 4 | yuumiBehavior | damage→current; status:Yuumi Discs→current | có | Main damage + 2 pop module; thiếu stack disc MR shred/topple; values chưa cập nhật 19.2. |
| **Zac** (`DA_Zac19`) | 4 | — | heal→self; healOverTime:charge heal→self; status:Charging→self; damage→adjacentEnemies; stun→adjacentEnemies; status:Knockup→adjacentEnemies | có | Heal + HoT + damage/stun/knockup; durability chưa áp dụng; heal 2★/3★ hard-code lệch lookup 19.2 (681/1656). |
| **Akali (K/DA)** (`DA_AkaliKDA19`) | 5 | — | — | — | Movement dash qua đường dài + onContact damage/Painted; thiếu nhiều hiệu ứng K/DA passive; sample partial. |
| **Akali** (`DA_Akali_TrueDamage19`) | 5 | — | status:Shroud→self; damage→current; damage→current×10 | có | Blink behind + shroud status + damage + repeat; durability/FreeStyle chưa mô phỏng; giá trị chưa cập nhật 19.2. |
| **Aphelios** (`DA_Aphelios19`) | 5 | apheliosBehavior | damage:bolt→nearestEnemies×3; attackSpeed→self | có | Active bolt + AS module chakram [7,10,200]; chưa cập nhật 19.2 (AD 65, mana 50, chakram 9/14/200). |
| **Dr. Mundo** (`DA_DrMundo19`) | 5 | drMundoBehavior | status:Big Business→self; healOverTime:Big Business→self; damageOverTime:Big Business:Big Business→allEnemies | có | Đã sửa DoT perTick + durations lookup; Pumped Up passive (3000 max HP → max Health multiplier + %HP/flat magic on-hit) đã thêm ở Phase 3.1. |
| **Gwen** (`DA_Gwen19`) | 5 | gwenBehavior | damage:snip→current | có | Active snip = MagicDamageCalc3 + GenericCalc1 lookup 19.2; passive Glimmer + cone MagicDamageCalc2 đã thêm ở Phase 3.1. |
| **Janna** (`DA_Janna19`) | 5 | jannaBehavior | damage:dragon→nearestEnemies×3 | — | Phase 3.3: Heaven's Gale sau 4/4/1 cast, DoT 45s; thiếu shield/tornado/knockup. |
| **Lee Sin** (`DA_LeeSin19`) | 5 | — | damage:Dragon Slam→current; damage:Tempest Spin→current; damage:aoe→adjacentEnemies | có | Bộ 3 damage delayed; thiếu shield/passive; HP/damage chưa cập nhật 19.2. |
| **Miss Fortune** (`DA_MissFortune19`) | 5 | — | damage:pinball→current×12 | có | 12 pinball damage; thiếu bounce/execute; damage/AS chưa cập nhật 19.2. |
| **Mordekaiser** (`DA_Mordekaiser19`) | 5 | mordekaiserBehavior | status:Hand of Doom→self; damage:claw→nearestEnemies×7 | có | Claw dataset + slam/omnivamp module; durability/pull/+range chưa có; module slam [300,480,3000] chưa cập nhật 19.2 (315/500). |
| **Nidalee** (`DA_Nidalee19`) | 5 | — | damage:pounce→nearestEnemies×4 | có | Dash + pounce ×4; thiếu Mariachi biến hình và Dance of Life/Pounce Party; values 19.2 chưa cập nhật. |
| **Nunu & Willump** (`DA_Nunu19`) | 5 | nunuBehavior | — (module tự sinh damage disco ball) | — | Phase 3.32: quả cầu lăn vòng quanh bàn, damage theo bán kính + cooldown 1s/target, active cộng dồn size/damage/move speed; không basic attack. |
| **Pyke** (`DA_Pyke19`) | 5 | — | damage:X→current; damage:X→nearestEnemies×3 | có | 2 damage X; thiếu execute/reset/gold; damage chưa cập nhật 19.2. |
| **Rell** (`DA_Rell19`) | 5 | rellBehavior | shield→self; status:Mounted→self | — | Shield + Mounted status; module mounted đòi status vô hạn nên 4s Mounted từ cast không kích hoạt; damage local =0 trong samples dù ref có; thiếu Beat Master đầy đủ. |
| **Taliyah** (`DA_Taliyah19`) | 5 | taliyahBehavior | — | — | Đã sửa wave dùng stun thật; thiếu % max HP của wave; rocks/wave hard-code đúng lookup cũ. |
| **Teemo** (`DA_Teemo19`) | 5 | teemoBehavior | damage→adjacentEnemies; damageOverTime:Viral:Viral→adjacentEnemies | — | Partial: chỉ các effect liệt kê; thiếu điều kiện/passive/scale phức tạp. |
| **Twisted Fate** (`DA_TwistedFate19`) | 5 | twistedFateBehavior | — | có | Đã sửa: 5 đòn card + splash 2 mục tiêu + AS tạm thời (không còn cộng dồn vĩnh viễn/self splash); passive loot ngoài combat chưa có; values 19.2 chưa cập nhật. |
| **Vi** (`DA_Vi19`) | 5 | — | shield→self; shield→nearestAllies×2; damage→current×5; damage:splash→adjacentEnemies×5 | có | Shield self/2 ally + 5 hit splash; shield/damage chưa cập nhật 19.2 (3★ shield 2500, damage 8000). |
| **Vladimir** (`DA_Vladimir19`) | 5 | — | damage→nearestEnemies×3; status:Captivate→nearestEnemies×3 | có | Damage + Captivate; chưa cập nhật damage 19.2. |
| **Zeri** (`DA_Zeri19`) | 5 | zeriBehavior | damage:laser→current×6 | có | Cast statuses + laser damage; status actionLock lên target (2.066s) cần kiểm chứng; values chưa cập nhật 19.2. |
| **Baron Nashor** (`DA_BaronNashor19`) | 7 | — | stun→allEnemies; status:Knockup→allEnemies; damage:ensemble→allEnemies×3; damage:ensemble→allEnemies×3 | — | Stun/knockup all + ensemble lặp physical/magic; thiếu One Monster Band (2 slot, unstoppable, steal chỉ số) và durability; sample7 damage ref 42 vs local thấp. |
| **Rakan** (`DA_Rakan19`) | 7 | — | missiles:feather→adjacentEnemies×8; stun→adjacentEnemies | có | Dash + feather missiles + stun; thiếu shield/copy item của Boy Band clones; giá trị chưa cập nhật 19.2. |
| **Smeech** (`DA_Smeech19`) | 7 | — | shield→self; damage→adjacentEnemies; damage→current×4 | có | Shield + damage + repeat4; castInterval 4.5s; damage/shield chưa cập nhật 19.2 rất lớn (calc1 100→225, ...). |
| **Sona** (`DA_Sona19`) | 7 | sonaBehavior | damage:sonic wave→allEnemies; stun→allEnemies; shield→allAlliesExceptSelf | có | Passive tick 3s + active allEnemies/stun/shield; Sona mana passive [30,30,100] lệch patch note 19.1 (30→22) và mana 220 chưa cập nhật 19.2 (240); shield active chưa cập nhật (300/650). |

## 7. Trait coverage hiện tại

- **Implemented (2)**: Arcanist (`Arcanist`), Encore (`Encore`)
- **Partial (19)**: Disco (`Disco`), Boy Band (`Boy Band`), Beat Master (`Beat Master`), Indie (`Indie`), Bodyguard (`Bodyguard`), Collab (`Collab`), Frontman (`Frontman`), Hyperpop (`Hyperpop`), Hitmaker (`Hitmaker`), Illbeats (`Illbeats`), Ionic Spark (`Ionic Spark`), Jazz (`Jazz`), Manager (`Manager`), Slayer (`Slayer`), Beach Pop (`Beach Pop`), Pentakill (`Pentakill`), Prodigy (`Prodigy`), Renegade (`Renegade`), Swiftstriker (`Swiftstriker`)
- **Unsupported (29)**: Freestyle (`Freestyle`), Country (`Country`), Emo (`Emo`), One Monster Band (`One Monster Band`), Record Mogul (`Record Mogul`), Synthwave (`Synthwave`), Melodic Heart (`Melodic Heart`), Windblessed (`Windblessed`), Composer (`Composer`), 8-Bit (`8-Bit`), Mariachi (`Mariachi`), Rising Star (`Rising Star`), Superstar (`Superstar`), Producer (`Producer`), Hype Man (`Hype Man`), Tango (`Tango`), Goth (`Goth`), Choreographer (`Choreographer`), Rock (`Rock`), EDM (`EDM`), Heartsteel (`Heartsteel`), Gu Feng (`Gu Feng`), Juggernaut (`Juggernaut`), K/DA (`K/DA`), Mystical Instrument (`Mystical Instrument`), R&B (`R&B`), Trickshot (`Trickshot`), True Damage (`True Damage`), Classical (`Classical`)

## 8. Item & Augment coverage hiện tại

- Items: **77 implemented / 59 partial / 23 not-simulated** (core 36/5/16 chủ yếu consumable/quest; radiant 33/3/1). Đã wire combat-start mana, low-health shields, burn/wound, precision + extra crit damage, periodic heal/burn, missing-health regen, Archangel AP intervals, Gunblade ally heal, Nashor mana, Steadfast durability, Hand of Justice dynamic stats, auras Chalice/Randuin/Zeke, Guinsoo per-item rate, Adaptive Helm mana amp + role bonus, Quicksilver CC immunity + AS stack, Kraken's Fury stacks, Titan's Resolve stacks. Evenshroud/Ionic Spark aura shred/sunder + cast proc đã thêm ở Phase 4.3. Còn partial: Deathblade/Rabadon scaling, Thief's Gloves, Scroll quest, artifact/emblem effects.
- Augments: **74 implemented / 16 partial / 282 empty**. Đã có framework hook combat (stat modifiers, precision, onUpdate callbacks) + 33 augment combat được wire; phần empty còn lại chủ yếu là econ/quest/champion-specific/out-of-combat.

## 9. Đề xuất thứ tự làm tiếp
1. Hoàn thiện lớp patch: migrate các override legacy/hard-code còn lại (Graves, Kai'Sa, Rell, Senna, Gwen, Sona mana, build-script hard-coded heals) sang ability attributes/overlay; regenerate/ký reference samples 19.2b.
2. Làm trait combat trước: K/DA, Heartsteel, True Damage, Juggernaut, Classical, Tango, Choreographer, Rock/Beach Pop/Boy Band, Disco Fever, Manager; vì chúng ảnh hưởng cả đội.
3. Hệ thống status: map status → stat modifier (Weaken/Shred/Slow/durability/amp/resist steal) và cho item shred/sunder/burn chạy đúng theo mô tả (attacks + abilities, không spam status mỗi tick).
4. Item passives phổ biến: Bloodthirster/Protector/Sterak/Crownguard trigger, Giant Slayer, JG/IE Precision, Morello/Red Buff/Sunfire, Bramble/Dragon's Claw, Edge of Night.
5. Sửa các champion hook hard-code/sai nặng: Gwen, Nunu, Rell, Dr Mundo, Zoe/Lux/Briar/Camille/Karthus/Thresh/Senna/TF/Sona; đưa số từ lookup/ability data thay vì hard-code.
6. Mở rộng sample reference theo live 19.2b và đo lại parity trước khi coi engine là chuẩn; thêm test cho từng nhóm trait/item.


- Champion direct tests: 94/94 (Phase 3.30 bổ sung 9 tướng còn thiếu; engine đã wire `onKill`).


### 10.1 Tóm tắt nhanh
- Đo **48/48 comp meta**, carry = trường `carry` trong `meta.json`; 8 đối thủ trải đều meta × seed 1,2 = **16 trận/comp, tổng 768 trận**. Traits bật, level 10, giữ nguyên star/items từ meta.
- **Top 5 avg dmg**: Senna 3★ 11.8k (heartsteel-true-damage), Karthus 3★ 10.9k, Ezreal 3★ 10.0k, Jax 3★ 9.7k, Vayne 2★ 9.6k (trickshot-juggernaut).
- **Bottom 10 avg dmg**: Elise 3★ 950, Alistar 2★ 1068, Lulu 3★ 1527, Kennen 3★ 1679, Sett 3★ 2078, Zeri 2★ 2372 (jazz-zeri-vlad), Lillia 3★ 2807, Jhin 2★ 2810, Zac 2★ 2856, Ziggs 3★ 3512.
- **Đáng audit ngay** (dmg thấp hoặc 0% win trong sample): Malzahar 3★ 5.8k / 0% win; Ziggs 3★ 3.5k / 0%; Sett 3★ 2.1k / 0%; Kennen 3★ 1.7k / 44%; Lulu 3★ 1.5k; Alistar 2★ (carry field là tank 2 item, không phải damage carry); Elise 3★ 950 (hero augment chưa mô phỏng); Zac/Jhin/Zeri/Lillia thấp hơn kỳ vọng carry 3 item.
- **Lưu ý**: `Win%` chỉ là winrate trong 16 trận mẫu với 8 đối thủ cố định, không phải meta winrate thật. `Dmg` là `v` post-mitigation (gồm overkill/shield) giống chart trong game; `Raw` là tổng `rawDamage` trước crit/amp/resist (thường cao hơn ~1.5–2×). `AB%` = tỷ lệ damage đến từ ability.
- **Cột carry lạ trong meta**: `locke-aurora` → Alistar (2 item tank), `juggernaut-kayle` → Zac (3 item tank), `lulu-ashe-reroll` → Lulu (3 item support), `bite-marks-elise-reroll` → Elise (hero augment); nên xem lại metadata `carry` hoặc audit riêng các case này.

## 10. Carry damage audit — Set 19.2b (2026-12-31)

Phương pháp: mỗi comp trong `packages/shared/data/meta.json` (48 comp), carry = trường `carry`; 8 đối thủ trải đều meta × seed 1,2 = 16 trận/comp (tổng 768 trận), traits=true, level=10, items/stars lấy từ meta. `Dmg` = tổng `v` (post-mitigation, gồm overkill/shield như chart trong game); `Raw` = tổng `rawDamage` trước crit/amp/resist; `DPS` = Dmg / thời gian còn sống; `Share` = % damage team; `Atk/Cast` = số lần attack/cast trung bình mỗi trận.

| # | Comp | Carry | ★ | Items | Win% | Avg dmg | P10 | P50 | P90 | Raw | DPS | Share% | Alive/End | Atk | Cast | AB% |
|---:|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | heartsteel-true-damage-senna-reroll | Senna | 3★ | Spear of Shojin, Infinity Edge, Deathblade | 88% | 11768 | 9695 | 11035 | 13485 | 16860 | 690 | 43.1 | 17.1/17.1 | 11.1 | 8.3 | 74% |
| 2 | juggernaut-karthus-reroll | Karthus | 3★ | Spear of Shojin, Striker's Flail, Jeweled Gauntlet | 69% | 10939 | 7155 | 11095 | 13500 | 17667 | 381 | 43.1 | 28.8/29.3 | 20.3 | 5.9 | 90% |
| 3 | encore-ezreal-reroll | Ezreal | 3★ | Infinity Edge, Blue Buff, Striker's Flail | 44% | 9973 | 7705 | 9415 | 11955 | 14678 | 501 | 41.5 | 20.8/21.8 | 16.4 | 7.6 | 88% |
| 4 | bodyguard-jax-edm-reroll | Jax | 3★ | Titan's Resolve, Bloodthirster, Spear of Shojin | 63% | 9729 | 4580 | 7425 | 15925 | 19833 | 360 | 35.7 | 26.2/29.9 | 34.4 | 17.4 | 89% |
| 5 | trickshot-juggernaut-vayne | Vayne | 2★ | Guinsoo's Rageblade, Last Whisper, Kraken's Fury | 25% | 9612 | 6040 | 9050 | 12650 | 15067 | 471 | 42.3 | 20.4/21.2 | 40.6 | 7.7 | 0% |
| 6 | juggernaut-vayne-graves | Vayne | 2★ | Guinsoo's Rageblade, Kraken's Fury, Last Whisper | 19% | 9334 | 5630 | 9220 | 14550 | 14177 | 431 | 41.7 | 21.5/22.2 | 40.1 | 7.7 | 0% |
| 7 | renegade-qiyana-reroll | Qiyana | 3★ | Hand Of Justice, Edge of Night, Deathblade | 56% | 9126 | 6385 | 7475 | 11910 | 14274 | 510 | 33.6 | 18.6/21.6 | 15.4 | 3.9 | 66% |
| 8 | k-da-reroll | Evelynn | 3★ | Jeweled Gauntlet, Striker's Flail, Rabadon's Deathcap | 13% | 8677 | 6280 | 7890 | 9860 | 12628 | 431 | 42.5 | 20.0/22.6 | 19.6 | 5.2 | 92% |
| 9 | renekton-ashe-jax | Ashe | 2★ | Deathblade, Last Whisper, Infinity Edge | 75% | 8191 | 5820 | 7980 | 10735 | 13635 | 406 | 29.6 | 20.6/21.3 | 39.9 | 7.0 | 0% |
| 10 | k-da-ahri-alune | Ahri | 2★ | Spear of Shojin, Rabadon's Deathcap, Jeweled Gauntlet | 25% | 8133 | 6405 | 7650 | 9335 | 13951 | 437 | 40.4 | 19.0/19.7 | 12.4 | 7.0 | 96% |
| 11 | juggernaut-yuumi | Yuumi | 2★ | Archangel's Staff, Blue Buff, Hextech Gunblade | 50% | 8104 | 5530 | 8050 | 10185 | 16178 | 317 | 31.7 | 26.0/26.0 | 5.4 | 14.0 | 98% |
| 12 | trickshot-k-da-draven-kai-sa-reroll | Draven | 3★ | Infinity Edge, Spear of Shojin, Deathblade | 38% | 7907 | 5900 | 8285 | 9805 | 13509 | 399 | 34.7 | 20.0/21.2 | 14.5 | 3.2 | 52% |
| 13 | sad-senna | Senna | 3★ | Spear of Shojin, Infinity Edge | 88% | 7874 | 5715 | 7665 | 9380 | 11769 | 499 | 30.1 | 15.8/15.8 | 10.6 | 7.6 | 69% |
| 14 | ahri | Ahri | 2★ | Spear of Shojin, Rabadon's Deathcap, Jeweled Gauntlet | 69% | 7859 | 6125 | 7660 | 9175 | 13323 | 401 | 34.1 | 19.9/19.9 | 12.5 | 6.4 | 96% |
| 15 | k-da-ahri-yuumi | Ahri | 2★ | Spear of Shojin, Rabadon's Deathcap, Jeweled Gauntlet | 88% | 7753 | 5615 | 7510 | 9090 | 13015 | 412 | 30.2 | 18.8/18.9 | 11.9 | 6.1 | 96% |
| 16 | pentakill-kayle-yorick-mordekaiser | Kayle | 2★ | Jeweled Gauntlet, Void Staff, Red Buff | 44% | 7368 | 4890 | 6780 | 10440 | 13277 | 399 | 31.4 | 18.4/20.7 | 37.8 | 7.4 | 49% |
| 17 | trickshot-draven-viego-reroll | Draven | 3★ | Blue Buff, Last Whisper, Infinity Edge | 31% | 7325 | 4745 | 7140 | 9165 | 12499 | 347 | 31.6 | 21.4/23.4 | 16.8 | 4.1 | 53% |
| 18 | sett | Aphelios | 2★ | Guinsoo's Rageblade, Infinity Edge, Striker's Flail | 44% | 7212 | 3450 | 6425 | 10415 | 11441 | 330 | 30.1 | 21.3/22.3 | 35.3 | 1.6 | 35% |
| 19 | jazz-kayle | Kayle | 2★ | Jeweled Gauntlet, Striker's Flail, Red Buff | 50% | 6864 | 4025 | 6200 | 10240 | 9611 | 361 | 29.6 | 18.6/20.1 | 38.8 | 7.8 | 53% |
| 20 | axe-crescendo-olaf-reroll | Olaf | 3★ | Guinsoo's Rageblade, Kraken's Fury, Infinity Edge | 50% | 6534 | 2865 | 5330 | 9250 | 9893 | 233 | 27.1 | 27.3/29.7 | 33.8 | 0.0 | 0% |
| 21 | k-da-kai-sa-reroll | Kai'Sa | 3★ | Guinsoo's Rageblade, Infinity Edge, Last Whisper | 75% | 6288 | 4890 | 6020 | 7220 | 11098 | 329 | 22.4 | 19.5/20.0 | 54.8 | 20.8 | 0% |
| 22 | rock-vayne-locke | Vayne | 2★ | Guinsoo's Rageblade, Infinity Edge, Last Whisper | 31% | 6156 | 4540 | 5230 | 9285 | 9114 | 340 | 27.3 | 18.1/19.5 | 29.4 | 5.5 | 0% |
| 23 | bodyguard-renata-glasc-reroll | Renata Glasc | 3★ | Archangel's Staff, Hextech Gunblade, Blue Buff | 56% | 6028 | 3305 | 5085 | 8210 | 9622 | 219 | 25.5 | 27.4/29.0 | 17.7 | 8.1 | 86% |
| 24 | prodigy-malzahar-reroll | Malzahar | 3★ | Rabadon's Deathcap, Jeweled Gauntlet, Striker's Flail | 0% | 5813 | 3545 | 5640 | 6975 | 11950 | 308 | 33.3 | 19.5/19.5 | 10.3 | 3.5 | 94% |
| 25 | pentakill-mordekaiser-nidalee | Mordekaiser | 2★ | Edge of Night, Guinsoo's Rageblade, Bloodthirster | 94% | 5661 | 4190 | 5565 | 7235 | 10134 | 350 | 21.3 | 16.4/17.0 | 12.4 | 1.8 | 29% |
| 26 | collab-sona | Sona | 2★ | Blue Buff, Adaptive Helm, Guinsoo's Rageblade | 100% | 4930 | 4385 | 5110 | 5230 | 7747 | 299 | 18.3 | 16.9/16.9 | 0.0 | 1.0 | 100% |
| 27 | beach-pop-illbeats-encore-graves | Graves | 2★ | Hand Of Justice, Sterak's Gage, Quicksilver | 75% | 4858 | 2560 | 4530 | 6810 | 10919 | 348 | 20.3 | 14.3/17.2 | 25.4 | 11.3 | 0% |
| 28 | swifstriker-graves | Graves | 2★ | Hand Of Justice, Swiftstriker Emblem, Edge of Night | 13% | 4621 | 2730 | 4445 | 6250 | 9853 | 269 | 22.5 | 17.7/22.3 | 25.3 | 11.4 | 0% |
| 29 | slayer-viego-briar-reroll | Viego | 3★ | Edge of Night, Infinity Edge, Hand Of Justice | 88% | 4530 | 1810 | 4460 | 6080 | 7019 | 241 | 15.8 | 18.3/21.1 | 14.6 | 3.4 | 49% |
| 30 | lifeguard-on-duty-renekton-reroll | Renekton | 3★ | Sterak's Gage, Infinity Edge, Hand Of Justice | 50% | 4455 | 635 | 4490 | 6865 | 6902 | 267 | 16.8 | 17.8/22.8 | 10.5 | 2.6 | 57% |
| 31 | jazz-jinx-yuumi-mel | Jinx | 2★ | Last Whisper, Infinity Edge, Guinsoo's Rageblade | 100% | 4328 | 2650 | 4105 | 5160 | 6604 | 263 | 16.0 | 16.3/16.3 | 18.8 | 1.8 | 65% |
| 32 | true-damage-akali-yasuo | Akali (True Damage) | 2★ | Jeweled Gauntlet, Hand Of Justice | 50% | 4313 | 3075 | 3785 | 6080 | 5798 | 366 | 16.9 | 12.5/20.8 | 8.1 | 1.1 | 70% |
| 33 | ionic-spark-jinx-gwen | Gwen | 2★ | Morellonomicon, Jeweled Gauntlet, Hand Of Justice | 38% | 4306 | 2915 | 4035 | 4910 | 9221 | 211 | 20.4 | 21.1/24.6 | 16.2 | 1.8 | 85% |
| 34 | gu-feng-xayah-wukong-lee-sin-janna | Xayah | 2★ | Last Whisper, Infinity Edge, Blue Buff | 88% | 4276 | 2950 | 4535 | 5100 | 6283 | 268 | 15.9 | 16.1/16.4 | 9.4 | 2.6 | 75% |
| 35 | k-da-ahri-akali-kai-sa | Akali (K/DA) | 2★ | Edge of Night, Red Buff, Infinity Edge | 88% | 4085 | 3015 | 3735 | 4855 | 5577 | 237 | 14.6 | 17.9/19.3 | 18.1 | 5.3 | 37% |
| 36 | tibbers-i-can-t-see-the-stage-annie-hero-augment | Annie | 3★ | Jeweled Gauntlet, Spear of Shojin, Striker's Flail | 69% | 3868 | 1460 | 2960 | 5455 | 5982 | 159 | 13.5 | 23.5/28.3 | 15.3 | 4.3 | 55% |
| 37 | jazz-vayne-smeech | Vayne | 2★ | Guinsoo's Rageblade, Infinity Edge, Last Whisper | 100% | 3852 | 2385 | 3560 | 5250 | 5734 | 236 | 14.0 | 16.1/16.1 | 23.4 | 4.2 | 0% |
| 38 | hyperpop-ziggs-reroll | Ziggs | 3★ | Guinsoo's Rageblade, Jeweled Gauntlet, Striker's Flail | 0% | 3512 | 1885 | 2895 | 5305 | 6753 | 284 | 25.2 | 12.2/14.3 | 18.0 | 4.1 | 94% |
| 39 | juggernaut-kayle | Zac | 2★ | Sunfire Cape, Ionic Spark, Protector's Vow | 56% | 2856 | 2230 | 2695 | 3575 | 5246 | 146 | 12.8 | 21.9/27.6 | 9.6 | 2.2 | 70% |
| 40 | classical-jazz-jhin | Jhin | 2★ | Deathblade, Infinity Edge, Last Whisper | 69% | 2810 | 1650 | 2795 | 3310 | 4221 | 166 | 12.1 | 17.4/17.4 | 17.9 | 0.0 | 0% |
| 41 | dancin-n-prancin-lillia-reroll | Lillia | 3★ | Bloodthirster, Titan's Resolve, Archangel's Staff | 50% | 2807 | 2090 | 2690 | 3115 | 5974 | 232 | 11.4 | 14.0/22.7 | 9.3 | 2.6 | 46% |
| 42 | edm-zeri-vi-jazz | Zeri | 2★ | Spear of Shojin, Infinity Edge, Last Whisper | 88% | 2724 | 1635 | 2630 | 3435 | 4252 | 158 | 9.7 | 17.6/17.6 | 17.5 | 1.3 | 41% |
| 43 | jazz-zeri-vlad | Zeri | 2★ | Spear of Shojin, Infinity Edge, Last Whisper | 88% | 2372 | 1440 | 2500 | 3060 | 4123 | 127 | 8.6 | 18.6/18.6 | 18.5 | 1.0 | 33% |
| 44 | punch-line-sett-reroll | Sett | 3★ | Infinity Edge, Hand Of Justice, Striker's Flail | 0% | 2078 | 1270 | 1885 | 2685 | 2666 | 130 | 13.0 | 16.4/20.0 | 10.4 | 1.8 | 30% |
| 45 | he-s-electric-kennen-reroll | Kennen | 3★ | Jeweled Gauntlet, Hand Of Justice, Striker's Flail | 44% | 1679 | 795 | 1460 | 2615 | 2671 | 113 | 7.4 | 15.1/27.5 | 10.9 | 0.0 | 38% |
| 46 | lulu-ashe-reroll | Lulu | 3★ | Spear of Shojin, Archangel's Staff, Blue Buff | 56% | 1527 | 700 | 1430 | 2315 | 2939 | 90 | 7.2 | 19.3/20.8 | 13.8 | 8.2 | 50% |
| 47 | locke-aurora | Alistar | 2★ | Protector's Vow, Spirit Visage | 25% | 1068 | 615 | 995 | 1450 | 2005 | 99 | 5.2 | 11.3/16.5 | 7.9 | 1.5 | 68% |
| 48 | bite-marks-elise-reroll | Elise | 3★ | Jeweled Gauntlet, Hand Of Justice, Striker's Flail | 6% | 950 | 355 | 735 | 1720 | 1504 | 97 | 4.9 | 9.6/22.4 | 6.7 | 1.4 | 41% |
