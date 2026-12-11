# Bản dịch tiếng Việt — danh sách chuỗi cần dịch

Sinh tự động bởi `scripts/extract-translation-tasks.mjs` — 2026-12-09T12:40:22.460Z

Tổng cộng **1300** chuỗi.
Trong đó **696** đã có bản tiếng Việt từ dữ liệu hiện có,
còn **604** chuỗi hoặc đoạn nội dung chưa dịch.
Sau khi điền `vi`, chạy lại script để tạo `packages/shared/data/translation-catalog.json`; các trang EN/VI sẽ đọc bản dịch này.

| Nhóm | Tổng | Sẵn có | Cần dịch | Loại |
|---|---|---|---|---|
| `loot` | 834 | 385 | 449 | augment-odds-title, card-name, category-heading, cell, column-header, outcome-item, owner-description, owner-name, page-name, page-title, table-note, table-title |
| `economy` | 229 | 76 | 153 | comp-name, comp-tip, round-plan, strategy-name |
| `tips` | 18 | 18 | 0 | article-list-item, article-paragraph |
| `mechanics` | 28 | 27 | 1 | set-name, topic-title |
| `tft` | 1 | 0 | 1 | set-name |
| `comps` | 190 | 190 | 0 | comp-playstyle, comp-stage, comp-tips |

Cách làm: điền giá trị vào trường `vi` trong `packages/shared/translations/worklist.json`.
Chạy lại `node scripts/extract-translation-tasks.mjs` để cập nhật danh sách; bản dịch đã nhập sẽ được giữ lại.

> Chỉ dịch văn bản tiếng Anh. Giữ nguyên tên tướng, tộc hệ, trang bị,
> nâng cấp, con số và ký hiệu (`2-1`, `4-2`, `Lv.8`, `%`).

## loot (834)

### Cần dịch (449)

| # | Loại | EN | VI | Xuất hiện |
|---|---|---|---|---|
| 1 | cell | 60 XP | |  |
| 2 | augment-odds-title | Gold &gt; Gold: 31.19% of games | |  |
| 3 | augment-odds-title | Gold &gt; Silver: 18.35% of games | |  |
| 4 | augment-odds-title | Gold &gt; Prismatic: 15.6% of games | |  |
| 5 | augment-odds-title | Silver &gt; Gold: 15.6% of games | |  |
| 6 | augment-odds-title | Silver &gt; Silver: 9.17% of games | |  |
| 7 | augment-odds-title | Silver &gt; Prismatic: 0.92% of games | |  |
| 8 | augment-odds-title | Prismatic &gt; Silver: 4.59% of games | |  |
| 9 | augment-odds-title | Prismatic &gt; Gold: 2.75% of games | |  |
| 10 | augment-odds-title | Prismatic &gt; Prismatic: 1.83% of games | |  |
| 11 | augment-odds-title | Gold &gt; Gold &gt; Gold: 20.18% of games | |  |
| 12 | augment-odds-title | Gold &gt; Gold &gt; Prismatic: 11.01% of games | |  |
| 13 | augment-odds-title | Gold &gt; Silver &gt; Gold: 16.51% of games | |  |
| 14 | augment-odds-title | Gold &gt; Silver &gt; Prismatic: 1.83% of games | |  |
| 15 | augment-odds-title | Gold &gt; Prismatic &gt; Gold: 9.17% of games | |  |
| 16 | augment-odds-title | Gold &gt; Prismatic &gt; Silver: 5.5% of games | |  |
| 17 | augment-odds-title | Gold &gt; Prismatic &gt; Prismatic: 0.92% of games | |  |
| 18 | augment-odds-title | Silver &gt; Gold &gt; Gold: 11.01% of games | |  |
| 19 | augment-odds-title | Silver &gt; Gold &gt; Prismatic: 4.59% of games | |  |
| 20 | augment-odds-title | Silver &gt; Silver &gt; Gold: 4.59% of games | |  |
| 21 | augment-odds-title | Silver &gt; Silver &gt; Prismatic: 4.59% of games | |  |
| 22 | augment-odds-title | Silver &gt; Prismatic &gt; Prismatic: 0.92% of games | |  |
| 23 | augment-odds-title | Prismatic &gt; Silver &gt; Gold: 3.67% of games | |  |
| 24 | augment-odds-title | Prismatic &gt; Silver &gt; Prismatic: 0.92% of games | |  |
| 25 | augment-odds-title | Prismatic &gt; Gold &gt; Gold: 1.83% of games | |  |
| 26 | augment-odds-title | Prismatic &gt; Gold &gt; Prismatic: 0.92% of games | |  |
| 27 | augment-odds-title | Prismatic &gt; Prismatic &gt; Prismatic: 0.92% of games | |  |
| 28 | augment-odds-title | Prismatic &gt; Prismatic &gt; Gold: 0.92% of games | |  |
| 29 | cell | 1 9 Stage 2 Normal | |  |
| 30 | cell | 1 9 Twos And Threes | |  |
| 31 | cell | 1 9 All Threes | | ×2 |
| 32 | cell | 1 9 All Twos | |  |
| 33 | cell | 1 9 Opening | | ×3 |
| 34 | cell | 1 9 One Of All | | ×3 |
| 35 | cell | 1 9 Spats And Random | | ×3 |
| 36 | cell | 1 9 Stage 3 Normal | |  |
| 37 | cell | 1 9 Threes And Fours | |  |
| 38 | cell | 1 9 Stage 4 Normal | |  |
| 39 | cell | 1 9 More Fives | | ×4 |
| 40 | cell | 1 9 Fours And Fives | | ×4 |
| 41 | cell | 1 9 All Fours | | ×4 |
| 42 | cell | 1 9 Stage 5 Normal | | ×3 |
| 43 | cell | 1 9 All Random Full | |  |
| 44 | cell | 1 9 Completed Unbuilt | | ×3 |
| 45 | cell | 1 9 Completed And 2 Emblems | | ×3 |
| 46 | cell | 1 9 Completed And 3 Emblems | | ×3 |
| 47 | cell | 1 9 Sword Full | |  |
| 48 | cell | 1 9 Vest Full | |  |
| 49 | cell | 1 9 Belt Full | |  |
| 50 | cell | 1 9 Bow Full | |  |
| 51 | cell | 1 9 Cloak Full | |  |
| 52 | cell | 1 9 Tear Full | |  |
| 53 | cell | 1 9 Gloves Full | |  |
| 54 | cell | 1 9 Rod Full | |  |
| 55 | cell | 1 9 All Tactician Items | |  |
| 56 | cell | 1 9 Half Full Half Comp | | ×2 |
| 57 | cell | x3 x5 Upgraded | |  |
| 58 | cell | x5 Upgraded | | ×2 |
| 59 | cell | x4 Upgraded | | ×2 |
| 60 | cell | x2 x3 Upgraded | |  |
| 61 | cell | x5 x3 Upgraded | |  |
| 62 | cell | x3 x3 Upgraded | |  |
| 63 | cell | x2 Upgraded | | ×4 |
| 64 | cell | x3 Upgraded | | ×4 |
| 65 | cell | x2 x2 Upgraded | |  |
| 66 | table-title | Dragon | |  |
| 67 | table-title | Elder Dragon | |  |
| 68 | column-header | Excluded Augments | |  |
| 69 | cell | Augment Crescendo | |  |
| 70 | cell | Malzahar changes augments this game to be silver, gold, then prismatic tier. | |  |
| 71 | cell | Janna modifies each level to cost 2 XP less. | |  |
| 72 | cell | Excluded: | | ×9 |
| 73 | cell | Mel changes all augments to gold tier this game. | |  |
| 74 | cell | Ekko grants you a completed item anvil. | |  |
| 75 | cell | Jinx gives you two component anvils. | |  |
| 76 | cell | Illaoi grants you gold at the start of every stage. | |  |
| 77 | cell | Rell turns the last augment to gold this game. | |  |
| 78 | cell | Ahri changes the first augment to be gold this game. | |  |
| 79 | cell | Gwen's Gifts | |  |
| 80 | cell | After the first 2 carousels, Gwen gifts players a component and a special pair of scissors. | |  |
| 81 | cell | On Stage 3-3, all players gain 2 random completed items and 2 Reforgers. | |  |
| 82 | cell | Teemo grants you free Shop rerolls every stage. | |  |
| 83 | cell | Scuttle Party | |  |
| 84 | cell | The stage is overrun with crabs that drop bonus loot! | |  |
| 85 | cell | Kobuko upgrades your starting champion to 2-star. | |  |
| 86 | cell | Beat Drop | |  |
| 87 | cell | Braum drops you powerful loot at 40 player health. | |  |
| 88 | cell | Smeech begins your journey with 3 random emblems. | |  |
| 89 | cell | Prismatic Finale | |  |
| 90 | cell | Nunu & Willump make the final augment round prismatic! | |  |
| 91 | cell | Akali changes the first augment to prismatic this game. | |  |
| 92 | cell | Rakan changes all augments to prismatic tier this game. | |  |
| 93 | cell | Star Attraction | |  |
| 94 | cell | Gain a 5-cost champion holding a recommended item that cannot be fielded until Stage 4-6. | |  |
| 95 | cell | Lucky Treasure | |  |
| 96 | cell | On Stage 3-5, all players gain a Radiant Lucky Item Chest. | |  |
| 97 | cell | Prismatic Tour | |  |
| 98 | cell | All augments offered this game will be prismatic tier. Gain 3 different 1-cost Prismatic Tour members. | |  |
| 99 | cell | Gain another copy of your starting champion every 2 combats. | |  |
| 100 | page-title | How Miss Fortune's 8-Bit Trait Works | |  |
| 101 | table-title | 8-Bit High Score Cashouts | | ×2 |
| 102 | column-header | Score | | ×2 |
| 103 | column-header | Rewards | | ×7 |
| 104 | cell | x4 Gold Coin | |  |
| 105 | cell | Lesser Champion Duplicator x4 Gold Coin | |  |
| 106 | cell | Random 5-cost Random 4-cost | |  |
| 107 | cell | Unique Completed Item x2 Reforger | |  |
| 108 | cell | Artifact Item Anvil | | ×3 |
| 109 | cell | Radiant Spear of Shojin Radiant Infinity Edge Radiant Deathblade Golden Item Remover | |  |
| 110 | cell | x9 Champion Duplicator | |  |
| 111 | page-title | How Collab Works | |  |
| 112 | owner-description | Collab champions become inspired after taking or dealing damage 8 times, gaining Attack Damage and Ability Power. Every 7 inspirations during player combat, gain copies of Collab champions. (0/7) (3) 12% (5) 22% Each game a different set of champions gain the Collab trait! | |  |
| 113 | table-title | Collab Champion Groups | |  |
| 114 | table-title | Collab Cashout Odds by Stage | | ×4 |
| 115 | cell | 1-cost Collab Champion | |  |
| 116 | cell | x2 1-cost Collab Champion | | ×2 |
| 117 | cell | 2-cost Collab Champion | | ×2 |
| 118 | cell | 3-cost Collab Champion | | ×3 |
| 119 | cell | Average Value | | ×4 |
| 120 | cell | 2-cost Collab Champion 1-cost Collab Champion | | ×2 |
| 121 | cell | 4-cost Collab Champion | | ×3 |
| 122 | cell | x2 2-cost Collab Champion | | ×2 |
| 123 | cell | 3-cost Collab Champion 1-cost Collab Champion | | ×2 |
| 124 | cell | 5-cost Collab Champion | | ×2 |
| 125 | column-header | Stage 5+ | | ×2 |
| 126 | cell | 3-cost Collab Champion 2-cost Collab Champion | |  |
| 127 | cell | 4-cost Collab Champion 1-cost Collab Champion | |  |
| 128 | page-title | How Gu Feng Works | |  |
| 129 | owner-description | Gu Feng champions gain stats, scaling with your player level. (2) 2% and 2 per level. (3) and 2% per level. (4) Choose between two Scrolls that can be equipped by Gu Feng champions. One of the Scrolls opens a dangerous path to Level 11. Stats: % , , 0% | |  |
| 130 | table-title | Heavenscale 19 Items | |  |
| 131 | outcome-item | Scroll of Heavenly Prayer | |  |
| 132 | outcome-item | Scroll of The Beast | |  |
| 133 | table-title | Gu Feng Stats per Level | |  |
| 134 | page-title | Hyperpop Tables | |  |
| 135 | owner-description | Hyperpop champions gain Health and Attack Speed. After player combat, they generate 3/6/12/40 Hype based on their star level + 1 Hype per takedown. Each time you hit a new Hype Level, gain special rewards! At higher trait tiers, gain more Hype! (2) 100 , 10% (3) 150 , 15% , 1.5x Hype (4) 200 , 20% , 2.5x Hype (5) 350 , 33% , 3x Hype | |  |
| 136 | table-title | How Hype Works | |  |
| 137 | column-header | 2 &times;1 | |  |
| 138 | column-header | 3 &times;1.5 | |  |
| 139 | column-header | 4 &times;2.5 | |  |
| 140 | column-header | 5 &times;3 | |  |
| 141 | table-title | Hyperpop Tables | | ×3 |
| 142 | column-header | Hype | | ×3 |
| 143 | cell | x1 Gold Coin | |  |
| 144 | cell | Tiny Champion Duplicator | |  |
| 145 | cell | x2 Gold Coin | |  |
| 146 | cell | x3 Gold Coin | |  |
| 147 | cell | Tiny Champion Duplicator x1 Gold Coin | |  |
| 148 | cell | Elise 12.5% Sett 12.5% Zoe 12.5% Yunara 12.5% x2 Renekton 12.5% x2 Illaoi 12.5% x2 Lucian 12.5% x2 Karthus 12.5% | |  |
| 149 | cell | x2 Gold Coin x2 Item Remover | |  |
| 150 | cell | Lesser Champion Duplicator | | ×2 |
| 151 | cell | Unique Component | |  |
| 152 | cell | x9 Gold Coin | | ×2 |
| 153 | cell | Ahri 20% Garen 20% Xayah 20% Locke 20% Shyvana 20% | |  |
| 154 | cell | x3 Gold Coin Component Anvil | |  |
| 155 | cell | Ahri 20% Garen 20% Xayah 20% Locke 20% Shyvana 20% + Random 5-cost | |  |
| 156 | cell | Same Component | |  |
| 157 | cell | Arcanist Emblem 20% Choreographer Emblem 20% Frontman Emblem 20% Hitmaker Emblem 20% Swiftstriker Emblem 20% | |  |
| 158 | cell | x2 Random 5-cost | |  |
| 159 | cell | x50 Gold Coin | |  |
| 160 | cell | Hyperpop Radiant Finale x80 Gold Coin x2 Tacticians Crown | |  |
| 161 | page-title | How Illbeats Works: Mixer, Decibels and Gold per Kill | |  |
| 162 | owner-description | Open the Illbeats Mixer to allocate Decibels. Illbeats champions receive different stats based on your mix. Your team gains 50% of the mix. (2) 10 Decibels (3) 15 Decibels (4) 18 Decibels. The mix is 65% stronger. Health: Attack Damage: Ability Power: Gold Chance on Kill: (Total Gold: 0 ) | |  |
| 163 | table-title | Illbeat Decibel Stat Conversions | |  |
| 164 | column-header | dB | |  |
| 165 | column-header | Health | |  |
| 166 | column-header | Attack Damage | |  |
| 167 | column-header | Ability Power | |  |
| 168 | column-header | Gold Chance on Kill | |  |
| 169 | table-title | Illbeats Gold on Kill | |  |
| 170 | page-title | How Ionic Spark Works | |  |
| 171 | owner-description | Fans cheer on Ionic Spark members with gifts every 4 seconds. Ionic Spark members gain Health. (3) 100 ; Letters that restore 2% Health and grant 7% (5) 225 ; Personalized gifts that grant 22% or 22% (7) 400 ; Every 2 player combats, gain gold and a consumable! (10) Fans rush the stage! Next Delivery: 0 player combats | |  |
| 172 | table-title | Ionic Spark 19 Reward Table 2 | |  |
| 173 | outcome-item | Random AS small snack | | ×4 |
| 174 | table-title | Ionic Spark 19 Small AD 5G | |  |
| 175 | outcome-item | Fearless Charm | |  |
| 176 | table-title | Ionic Spark 19 Small AP 5G | |  |
| 177 | outcome-item | Passion Charm | |  |
| 178 | table-title | Ionic Spark 19 Small HP 5G | |  |
| 179 | outcome-item | Joyous Charm | |  |
| 180 | page-title | How True Damage Works | |  |
| 181 | owner-description | While on the A-Side, earn Bling for winning player combat. On the B-Side, earn Bling for losing. Every 4 rounds, choose to convert Bling into rewards or Keep Rising. A-Side: Win 3) True Damage members deal 18% bonus true damage. Gain 2 Bling on kill + 15 if you win combat. 5) 30% true damage. 4 Bling on kill + 20 if you win combat. 5) 67% true damage. 10 Bling on kill + 30 if you win combat. Prismatic: KNOW MY NAME blasts from the record player! True Damage members deal 99% bonus true damage and earn double the bling. B-Side: Lose 3) After losing, gain 20 Bling + 4 per consecutive loss on the B-Side. If you win, lose 20% of your Bling. 5) Each round after combat, heal 2 player Health and gain 2 XP. 5) Each round after combat, heal 2 player Health and gain 2 XP. Prismatic: GIANTS blasts from the record player! True Damage members deal 99% bonus true damage and drop gold on kill. | |  |
| 182 | table-title | True Damage Bling Cashouts | | ×12 |
| 183 | outcome-item | 3-cost True Damage Champion | |  |
| 184 | outcome-item | Unique Emblem | |  |
| 185 | outcome-item | Unique Completed Item | | ×2 |
| 186 | outcome-item | Unique Radiant Item | |  |
| 187 | outcome-item | Akali | | ×2 |
| 188 | outcome-item | Unique Tacticians | | ×2 |
| 189 | outcome-item | Random 5-cost 3-star | |  |
| 190 | table-title | How to Earn Bling | |  |
| 191 | column-header | 5 Prismatic | |  |
| 192 | cell | Win | |  |
| 193 | cell | Kill | |  |
| 194 | page-title | How Seraphine and the Indie Trait Works | |  |
| 195 | table-title | Bank Contributions | |  |
| 196 | cell | Bank Gold | |  |
| 197 | table-title | Tailored or Random Chance | |  |
| 198 | cell | Copies | |  |
| 199 | table-title | Unit Provided | |  |
| 200 | cell | Random | |  |
| 201 | cell | Tailored | |  |
| 202 | table-title | Restrictions | |  |
| 203 | cell | Bank needed | |  |
| 204 | table-title | How Seraphine and the Indie Trait Works | | ×2 |
| 205 | column-header | Number of 3-stars | | ×2 |
| 206 | cell | Component Anvil x5 Gold Coin | |  |
| 207 | table-title | Example Game | |  |
| 208 | column-header | Gift 1 | |  |
| 209 | column-header | Gift 2 | |  |
| 210 | column-header | Gift 3 | |  |
| 211 | column-header | Gift 4 | |  |
| 212 | column-header | Gift 5 | |  |
| 213 | cell | Stage 2 +1 per round | |  |
| 214 | cell | Elise Random 2-5 Before 0 Added +1 Cost &minus;1 After 0 | |  |
| 215 | cell | Gnar Random 2-6 Before 0 Added +1 Cost &minus;1 After 0 | |  |
| 216 | cell | Katarina Random 2-7 Before 0 Added +1 Cost &minus;1 After 0 | |  |
| 217 | cell | Stage 3 +1.5 per round | |  |
| 218 | cell | Kayn Random 3-2 Before 0 Added +1.5 Cost &minus;1 After 0.5 | |  |
| 219 | cell | Kennen Tailored 3-3 Before 0.5 Added +1.5 Cost &minus;1.5 After 0.5 | |  |
| 220 | cell | Lillia Tailored 3-5 Before 0.5 Added +1.5 Cost &minus;1.5 After 0.5 | |  |
| 221 | cell | Neeko Tailored 3-6 Before 0.5 Added +1.5 Cost &minus;1.5 After 0.5 | |  |
| 222 | cell | Olaf Random 3-7 Before 0.5 Added +1.5 Cost &minus;1 After 1 | |  |
| 223 | cell | Stage 4 +1.5 per round | |  |
| 224 | cell | Sett Tailored 4-2 Before 1 Added +1.5 Cost &minus;1.5 After 1 | |  |
| 225 | cell | Taric Tailored 4-3 Before 1 Added +1.5 Cost &minus;1.5 After 1 | |  |
| 226 | cell | Varus Tailored 4-5 Before 1 Added +1.5 Cost &minus;1.5 After 1 | |  |
| 227 | cell | Yunara Random 4-6 Before 1 Added +1.5 Cost &minus;1 After 1.5 | |  |
| 228 | cell | Annie Tailored 4-7 Before 1.5 Added +1.5 Cost &minus;3 After 0 | |  |
| 229 | cell | Stage 5 +2 per round | |  |
| 230 | cell | Ziggs Tailored 5-2 Before 0 Added +2 Cost &minus;1.5 After 0.5 | |  |
| 231 | cell | Zoe Tailored 5-3 Before 0.5 Added +2 Cost &minus;1.5 After 1 | |  |
| 232 | cell | Elise Random 5-5 Before 1 Added +2 Cost &minus;1 After 2 | |  |
| 233 | cell | Amumu Tailored 5-6 Before 2 Added +2 Cost &minus;4 After 0 | |  |
| 234 | cell | Gnar Tailored 5-7 Before 0 Added +2 Cost &minus;1.5 After 0.5 | |  |
| 235 | cell | Stage 6 +2.5 per round | |  |
| 236 | cell | Camille Tailored 6-2 Before 0.5 Added +2.5 Cost &minus;3 After 0 | |  |
| 237 | cell | Katarina Random 6-3 Before 0 Added +2.5 Cost &minus;1 After 1.5 | |  |
| 238 | cell | Bard Tailored 6-5 Before 1.5 Added +2.5 Cost &minus;4 After 0 | |  |
| 239 | cell | Kayn Tailored 6-6 Before 0 Added +2.5 Cost &minus;1.5 After 1 | |  |
| 240 | page-title | Twisted Fate Tables | |  |
| 241 | table-title | Twisted Fate 19 Hand Loot Fire Started | |  |
| 242 | table-title | Twisted Fate 19 Hand Loot Four | |  |
| 243 | table-title | Twisted Fate 19 Hand Loot Heart | |  |
| 244 | table-title | Twisted Fate 19 Hand Loot Lucky 7s | |  |
| 245 | table-title | Twisted Fate 19 Hand Loot Royal Flush | |  |
| 246 | table-title | Twisted Fate 19 3Of AKind Loot | |  |
| 247 | table-title | Twisted Fate 19 4Of AKind Loot | |  |
| 248 | outcome-item | Unique 4-cost | | ×3 |
| 249 | table-title | Twisted Fate 19 5Of AKind Loot | |  |
| 250 | table-title | Twisted Fate 19 5Of AKind Repeat Loot | |  |
| 251 | table-title | Twisted Fate Hand Rankings | |  |
| 252 | column-header | Hand | |  |
| 253 | column-header | Needs | |  |
| 254 | column-header | Reward | |  |
| 255 | cell | 1 or 2 of a Kind Any shop that isn't one of the below hands. | |  |
| 256 | cell | Twisted Fate Gold 1 1 100 100 | |  |
| 257 | cell | 3 of a Kind! 3 champs of the same cost. | |  |
| 258 | cell | Random 3-cost 75% Random 4-cost 20% Random 5-cost 5% | |  |
| 259 | cell | Four of a Kind! 4 champs of the same cost. | |  |
| 260 | cell | x2 Unique 4-cost 33.33% x8 Gold Coin 33.33% Unique Component 33.33% | |  |
| 261 | cell | Five of a Kind! Five champs of the same cost! | |  |
| 262 | cell | First time each game 33.33% Completed Item Anvil x12 Gold Coin 33.33% Component Anvil x2 Twisted Fate x5 Gold Coin 33.33% Lucky Item Chest x10 Gold Coin Every time after 33.33% Random 4-cost Random 3-cost Random 2-cost Random 1-cost 33.33% x12 Gold Coin 33.33% Random 5-cost x6 Gold Coin | |  |
| 263 | cell | fire started The full K/DA lineup: Evelynn, Ahri, K/DA Akali, and Kai'Sa. | |  |
| 264 | cell | Hellfire Hatchet Reforger | |  |
| 265 | cell | Royal Flush Five unique royals: Ashe, Viego, Qiyana, Wukong, Elise, Baron Nashor, Swain, or Mel. | |  |
| 266 | cell | Any 5 different | |  |
| 267 | cell | Lucky 7s 3 7-costs in a row: Baron Nashor, Sona, Smeech, or Rakan. Duplicates count. | |  |
| 268 | cell | 3 in a row | |  |
| 269 | cell | x40 Gold Coin | |  |
| 270 | cell | FOUR! Exactly four Jhins. | |  |
| 271 | cell | x4 B.F. Sword x4 Shop Reroll x4 Gold Coin | |  |
| 272 | cell | Partner in Crime Four or more Graves. | |  |
| 273 | cell | Graves Beach Pop Emblem Reforger Eternal Pact | |  |
| 274 | cell | Perfect 5 of a Kind 5 copies of the same champ. | |  |
| 275 | cell | That champion Random Completed Item | |  |
| 276 | cell | Nothin' But a Bunch of Jokers Five Twisted Fates. | |  |
| 277 | page-title | Baron's Lair Table | |  |
| 278 | owner-description | Gain a random Tank item. After 8 seconds of combat, your team gains 4% bonus Attack Damage and Ability Power every second for the rest of combat. TFT Paris Open, 2025 | |  |
| 279 | page-title | Big Grab Bag Table | |  |
| 280 | owner-description | Gain 3 random components, 2 gold, and 1 Reforger. | |  |
| 281 | table-title | Big Grab Bag Loot | |  |
| 282 | page-title | Booster Box Tables | |  |
| 283 | owner-description | Now and at the start of the next 2 stages, gain a pack of champions. (At least one holographic guaranteed!) | |  |
| 284 | table-title | Booster Box Stage 2 Loot Distribution | |  |
| 285 | table-title | Booster Box Stage 3 Loot Distribution | |  |
| 286 | table-title | Booster Box Stage 4 Loot Distribution | |  |
| 287 | owner-description | Gain 12 gold of random champions. (At least one 3-cost guaranteed!) (Each champion has a small chance of being holographic!) | |  |
| 288 | owner-description | Gain 18 gold of random champions. (At least one 4-cost guaranteed!) (Each champion has a small chance of being holographic!) | |  |
| 289 | owner-description | Gain 26 gold of random champions. (At least one 5-cost guaranteed!) (Each champion has a small chance of being holographic!) | |  |
| 290 | page-title | Call To Chaos Table | |  |
| 291 | page-title | How Cheat Code Works | |  |
| 292 | owner-description | Now and at the start of each stage, get a new cheat code. The first time you perform that exact sequence of actions, gain a reward. Cheat Code: | | ×3 |
| 293 | table-title | Cheat Code Silver Loot Stage 2 | |  |
| 294 | table-title | Cheat Code Silver Loot Stage 3 | |  |
| 295 | table-title | Cheat Code Silver Loot Stage 4 | |  |
| 296 | table-title | Cheat Code Silver Loot Stage 5 | |  |
| 297 | table-title | Cheat Code Silver Loot Stage 6 | |  |
| 298 | page-title | How Cheat Code II Works | |  |
| 299 | table-title | Cheat Code Gold Loot Stage 2 | |  |
| 300 | table-title | Cheat Code Gold Loot Stage 3 | |  |
| 301 | table-title | Cheat Code Gold Loot Stage 4 | |  |
| 302 | table-title | Cheat Code Gold Loot Stage 5 | |  |
| 303 | table-title | Cheat Code Gold Loot Stage 6 | |  |
| 304 | page-title | How Cheat Code III Works | |  |
| 305 | table-title | Cheat Code Prismatic Loot Stage 2 | |  |
| 306 | table-title | Cheat Code Prismatic Loot Stage 3 | |  |
| 307 | table-title | Cheat Code Prismatic Loot Stage 4 | |  |
| 308 | table-title | Cheat Code Prismatic Loot Stage 5 | |  |
| 309 | table-title | Cheat Code Prismatic Loot Stage 6 | |  |
| 310 | page-title | How Cloning Works | |  |
| 311 | owner-description | After each player combat, gain a copy of a random champion on your board. If you have fewer than 3 unique champions, you may instead gain gold. | |  |
| 312 | table-title | Stage 2 | |  |
| 313 | table-title | Stage 3 | |  |
| 314 | table-title | Stage 4 | |  |
| 315 | table-title | How Expected Unexpectedness Works | |  |
| 316 | cell | 25% Total 4-8 | |  |
| 317 | cell | x15 Gold Coin | |  |
| 318 | cell | x18 Gold Coin | |  |
| 319 | cell | 36.11% Total 9-11 | |  |
| 320 | cell | x2 Random 4-cost | |  |
| 321 | cell | x2 Lesser Champion Duplicator x5 Gold Coin | |  |
| 322 | cell | x2 Random 5-cost x3 Gold Coin | |  |
| 323 | cell | 31.94% Total 12-15 | |  |
| 324 | cell | x2 Component Anvil x3 Reforger | |  |
| 325 | cell | Completed Item Anvil x3 Gold Coin | |  |
| 326 | cell | Lucky Item Chest x5 Gold Coin | |  |
| 327 | cell | 4.17% Total 16-17 | |  |
| 328 | cell | x3 Random Components | |  |
| 329 | cell | x2 Random Components Random Completed Item | |  |
| 330 | cell | x2 Random Emblems | |  |
| 331 | cell | x3 Random 5-cost Champion Duplicator | |  |
| 332 | owner-description | At the start of every round, lose the champion in the rightmost bench slot. After losing 33 gold of champions in this way, gain a powerful reward. Gain a 3-cost champion now. Current: 0/33 | |  |
| 333 | page-title | Heartsteel Prismatic Tour Table | |  |
| 334 | owner-description | Gain the Heartsteel Prismatic Quest, 3 Heartsteel champions, a Lucky Item Chest, and 7 gold. Have Heartsteel allies deal damage, block damage, and heal health with 7 Heartsteel active! | |  |
| 335 | outcome-item | Heartsteel Prismatic Quest | | ×2 |
| 336 | page-title | Heartsteel Prismatic Tour+ Table | |  |
| 337 | owner-description | Gain the Heartsteel Prismatic Quest, 3 Heartsteel champions, 3 components, and 2 gold. Have Heartsteel allies deal damage, block damage, and heal health with 7 Heartsteel active! | |  |
| 338 | table-title | Heartsteel Prismatic Tour Plus | |  |
| 339 | page-title | How High Rolling Works | |  |
| 340 | owner-description | Renegade kills have a chance to drop loot, scaling with Critical Strike Chance. The value of the loot given can also critically strike, granting even more loot. Gain a Qiyana. Total Value Earned: 0 gold | |  |
| 341 | table-title | Renegade 19 High Rolling Champion 1Pool | |  |
| 342 | outcome-item | Unique 1-cost | |  |
| 343 | table-title | Renegade 19 High Rolling Champion 2Pool | |  |
| 344 | table-title | Renegade 19 High Rolling Champion 3Pool | |  |
| 345 | outcome-item | Unique 3-cost | |  |
| 346 | table-title | Renegade 19 High Rolling Champion 4Pool | |  |
| 347 | table-title | Renegade 19 High Rolling Champion 5Pool | |  |
| 348 | table-title | Renegade 19 High Rolling Component Pool | |  |
| 349 | table-title | How High Rolling Drops Loot | |  |
| 350 | column-header | Normal Kill | |  |
| 351 | column-header | Crit Kill | |  |
| 352 | cell | Chance | |  |
| 353 | cell | 1 - Renegade Crit Chance | |  |
| 354 | cell | Renegade Crit Chance | |  |
| 355 | cell | Counts as | |  |
| 356 | cell | 1 Kill | |  |
| 357 | cell | 1.4 Kills or more (scales with Crit Damage Multiplier) | |  |
| 358 | table-title | What Each High Rolling Drop Gives by Stage | |  |
| 359 | column-header | Drop Value | |  |
| 360 | column-header | Gives | |  |
| 361 | cell | 1 Gold | |  |
| 362 | cell | x1 1 Gold | |  |
| 363 | cell | 2 Gold | |  |
| 364 | cell | x2 2 Gold | |  |
| 365 | cell | 3 Gold | |  |
| 366 | cell | 3-cost 50% x3 3 Gold 50% | |  |
| 367 | cell | 4 Gold | |  |
| 368 | cell | 4-cost 50% x4 4 Gold 50% | |  |
| 369 | cell | 5 Gold | |  |
| 370 | cell | 5-cost 50% x5 5 Gold 50% | |  |
| 371 | cell | 6 Gold | |  |
| 372 | cell | 5-cost 50% x6 6 Gold 50% | |  |
| 373 | cell | Only from Crit Loot | | ×2 |
| 374 | cell | 7 Gold | |  |
| 375 | cell | Component 1 78% 1, 2 5-cost 11% x7 7 Gold 11% | |  |
| 376 | page-title | Ionic Spark Prismatic Tour Table | |  |
| 377 | owner-description | Gain the Ionic Spark Prismatic Quest, 3 Ionic Spark champions, a Lucky Item Chest, and 7 gold. With 7 Ionic Spark active, collect album signatures over 10 rounds, then field 10 Ionic Spark! | |  |
| 378 | outcome-item | Ionic Spark Prismatic Quest | | ×2 |
| 379 | page-title | Ionic Spark Prismatic Tour+ Table | |  |
| 380 | owner-description | Gain the Ionic Spark Prismatic Quest, 3 Ionic Spark champions, 2 components, and 10 gold. With 7 Ionic Spark active, collect album signatures over 10 rounds, then field 10 Ionic Spark! | |  |
| 381 | table-title | Ionic Spark Prismatic Tour Plus | |  |
| 382 | page-title | K/DA Prismatic Tour Table | |  |
| 383 | owner-description | Gain the K/DA Prismatic Quest, 3 K/DA champions, 2 Tiny Duplicators, a Lesser Champion Duplicator, and 10 gold. Reach 21 star levels of K/DA champions! | |  |
| 384 | table-title | KDAPrismatic Tour | |  |
| 385 | outcome-item | Tiny Champion Duplicator | | ×2 |
| 386 | outcome-item | KDA Prismatic Quest | | ×2 |
| 387 | page-title | K/DA Prismatic Tour+ Table | |  |
| 388 | owner-description | Gain the K/DA Prismatic Quest, 3 K/DA champions, 1 Tiny Duplicators, 1 Lesser Champion Duplicators, and 6 free rerolls. Reach 21 star levels of K/DA champions! | |  |
| 389 | table-title | KDAPrismatic Tour Plus | |  |
| 390 | outcome-item | Reward: Your champions grow larger and gain Health | |  |
| 391 | page-title | Pentakill Prismatic Tour Table | |  |
| 392 | owner-description | Gain the Pentakill Prismatic Quest, 3 Pentakill champions, a Lucky Item Chest, and 7 gold. With 7 Pentakill active, have the Lightbringer get kills and reach level 10! | |  |
| 393 | outcome-item | Pentakill Prismatic Quest | | ×2 |
| 394 | page-title | Pentakill Prismatic Tour+ Table | |  |
| 395 | owner-description | Gain the Pentakill Prismatic Quest, 3 Pentakill champions, 2 components, and 10 gold. With 7 Pentakill active, have the Lightbringer get kills and reach level 10! | |  |
| 396 | table-title | Pentakill Prismatic Tour Plus | |  |
| 397 | page-title | Reunion Show Table | |  |
| 398 | owner-description | Gain 10 gold of champions that all share a trait. | |  |
| 399 | table-title | Reunion Show Trait Outcomes | |  |
| 400 | page-title | Reunion Show II Table | |  |
| 401 | owner-description | Gain 16 gold of champions that all share a trait. | |  |
| 402 | table-title | Reunion Show II Trait Outcomes | |  |
| 403 | outcome-item | Reward: Hugeify | |  |
| 404 | owner-description | Gain a golden egg that hatches in 11 rounds for a huge amount of loot. Winning player combat speeds up the hatch timer by an extra round. | |  |
| 405 | owner-description | Gain a random emblem. After fielding 2 non-unique traits in a player combat, gain a reward. Then increase the number of traits needed and the size of the reward. Traits needed: /0 traits | |  |
| 406 | table-title | 2 Traits | |  |
| 407 | table-title | 3 Traits | |  |
| 408 | table-title | 4 Traits | |  |
| 409 | table-title | 5 Traits | |  |
| 410 | table-title | 6 Traits | |  |
| 411 | table-title | 7 Traits | |  |
| 412 | table-title | 8 Traits | |  |
| 413 | table-title | 9 Traits | |  |
| 414 | table-title | 13 Traits | |  |
| 415 | table-title | 14 Traits | |  |
| 416 | page-title | True Damage Prismatic Tour Table | |  |
| 417 | owner-description | Gain the True Damage Prismatic Quest, 3 True Damage champions, 3 components, and 2 gold. Hit the right sequence of wins and losses with 5 True Damage active! | |  |
| 418 | outcome-item | True Damage Prismatic Quest | |  |
| 419 | page-title | How Unearthed Treasure Works | |  |
| 420 | owner-description | After player combat, each unique Beach Pop champion empowered by a Beach Pop instrument has a chance to uncover some loot! Gain a Taric, a Zoe, and a Renekton. | |  |
| 421 | table-title | Stage 2 Silver Orb | |  |
| 422 | table-title | Stage 3 Silver Orb | |  |
| 423 | table-title | Stage 3 Blue Orb | |  |
| 424 | table-title | Stage 4 Silver Orb | |  |
| 425 | table-title | Stage 4 Blue Orb | |  |
| 426 | table-title | Stage 5 Silver Orb | |  |
| 427 | table-title | Stage 5 Blue Orb | |  |
| 428 | table-title | Stage 6+ Silver Orb | |  |
| 429 | table-title | Stage 6+ Blue Orb | |  |
| 430 | table-title | How does Unearthed Treasure work? | |  |
| 431 | cell | Silver Orb | |  |
| 432 | cell | Blue Orb | |  |
| 433 | cell | Blue Orb limit | |  |
| 434 | owner-description | Gain a 2-star 2-cost champion. After dealing 80 player damage, gain a chest of high cost champions and items. Current: | |  |
| 435 | page-title | Radiant Thief's Gloves Table | |  |
| 436 | page-title | Beat Drop Table | |  |
| 437 | page-name | Beat Drop | |  |
| 438 | owner-name | Beat Drop | |  |
| 439 | table-title | Standard | |  |
| 440 | outcome-item | 25 Gold | |  |
| 441 | outcome-item | 5 Gold | | ×3 |
| 442 | outcome-item | 10 Gold | | ×3 |
| 443 | outcome-item | 4 Gold | | ×2 |
| 444 | table-title | High Quality | |  |
| 445 | outcome-item | 40 Gold | |  |
| 446 | outcome-item | 1 Gold | |  |
| 447 | outcome-item | 17 Gold | |  |
| 448 | outcome-item | 20 Gold | |  |
| 449 | outcome-item | 3 Gold | |  |

### Đã có sẵn — cần kiểm tra lại (385)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | page-title | Shop Odds, Pool Size, & XP Table | Tỉ Lệ Cửa Hàng, Số Lượng Tướng Trong Bể & Bảng XP | worklist.json |
| 2 | page-name | Shop Odds, Pool Size, & XP Table | Tỉ Lệ Cửa Hàng, Số Lượng Tướng Trong Bể & Bảng XP | worklist.json |
| 3 | table-title | Shop Odds by Level | Tỷ lệ cửa hàng theo cấp | worklist.json |
| 4 | table-note | Each shop slot has a chance of rolling a specific cost of unit depending on your level. This table shows the probability distribution at each level. | Mỗi ô cửa hàng có xác suất xuất hiện tướng thuộc một mức giá nhất định tùy theo cấp của bạn. Bảng này cho biết phân bố xác suất ở từng cấp. | worklist.json |
| 5 | column-header | Level | Cấp | messages.ts |
| 6 | table-title | Champion Pool Size | Số lượng tướng trong bể chung | worklist.json |
| 7 | table-note | There are a fixed number of each unit cost in the shared champion pool. This table demonstrates why it is bad to be contested, especially when rolling for 3-stars. | Mỗi mức giá có số lượng tướng cố định trong bể chung. Bảng này cho thấy vì sao bị tranh bài là bất lợi, đặc biệt khi roll tìm tướng 3 sao. | worklist.json |
| 8 | column-header | Rarity | Độ hiếm | messages.ts |
| 9 | column-header | Bag Size | Kích thước bể tướng | worklist.json |
| 10 | column-header | Unique Champions | Số tướng khác nhau | worklist.json |
| 11 | column-header | Total in Pool | Tổng số trong bể tướng | worklist.json |
| 12 | table-title | Leveling | Lên cấp | worklist.json |
| 13 | column-header | XP Required | XP cần thiết | worklist.json |
| 14 | cell | Level 1 to 2 | Từ cấp 1 lên 2 | worklist.json |
| 15 | cell | 2 XP | 2 XP | worklist.json |
| 16 | cell | Level 2 to 3 | Từ cấp 2 lên 3 | worklist.json |
| 17 | cell | Level 3 to 4 | Từ cấp 3 lên 4 | worklist.json |
| 18 | cell | 6 XP | 6 XP | worklist.json |
| 19 | cell | Level 4 to 5 | Từ cấp 4 lên 5 | worklist.json |
| 20 | cell | 10 XP | 10 XP | worklist.json |
| 21 | cell | Level 5 to 6 | Từ cấp 5 lên 6 | worklist.json |
| 22 | cell | 20 XP | 20 XP | worklist.json |
| 23 | cell | Level 6 to 7 | Từ cấp 6 lên 7 | worklist.json |
| 24 | cell | 36 XP | 36 XP | worklist.json |
| 25 | cell | Level 7 to 8 | Từ cấp 7 lên 8 | worklist.json |
| 26 | cell | Level 8 to 9 | Từ cấp 8 lên 9 | worklist.json |
| 27 | cell | 68 XP | 68 XP | worklist.json |
| 28 | cell | Level 9 to 10 | Từ cấp 9 lên 10 | worklist.json |
| 29 | page-title | Augment Odds | Tỉ Lệ Xuất Hiện Nâng Cấp | worklist.json |
| 30 | page-name | Augment Odds | Tỉ Lệ Xuất Hiện Nâng Cấp | worklist.json |
| 31 | augment-odds-title | Gold: 65.14% of games | Gold: 65.14% số ván | worklist.json |
| 32 | augment-odds-title | Silver: 25.69% of games | Silver: 25.69% số ván | worklist.json |
| 33 | augment-odds-title | Prismatic: 9.17% of games | Prismatic: 9.17% số ván | worklist.json |
| 34 | page-title | Carousel Odds | Tỉ Lệ Vòng Đi Chợ | worklist.json |
| 35 | page-name | Carousel Odds | Tỉ Lệ Vòng Đi Chợ | worklist.json |
| 36 | table-title | Carousel Size | Kích thước vòng đi chợ | worklist.json |
| 37 | column-header | Champions | Tướng | messages.ts |
| 38 | column-header | Odds | Tỉ Lệ | worklist.json |
| 39 | table-title | Champion Arrangements | Cách sắp xếp tướng | worklist.json |
| 40 | column-header | Type | Loại | worklist.json |
| 41 | column-header | Contents | Vật phẩm bên trong | worklist.json |
| 42 | table-title | Item Arrangements | Cách sắp xếp trang bị | worklist.json |
| 43 | page-title | Stage Loot & Orbs | Chiến Lợi Phẩm & Cầu Thưởng Theo Giai Đoạn | worklist.json |
| 44 | page-name | Stage Loot & Orbs | Chiến Lợi Phẩm & Cầu Thưởng Theo Giai Đoạn | worklist.json |
| 45 | table-title | Upgraded Loot Roll | Tỉ Lệ Rơi Chiến Lợi Phẩm Nâng Cấp | worklist.json |
| 46 | table-note | Secretly rolled once at the start of the game to determine how many stages have "Upgraded" loot. The stage loot tables below already factor these odds in. | Đầu trận, trò chơi bí mật tung một lần để xác định có bao nhiêu giai đoạn nhận chiến lợi phẩm “Nâng Cấp”. Các bảng chiến lợi phẩm theo giai đoạn bên dưới đã tính sẵn xác suất này. | worklist.json |
| 47 | column-header | Roll | Lượt roll | worklist.json |
| 48 | cell | No High | Không có kết quả cao | worklist.json |
| 49 | cell | One High | Một kết quả cao | worklist.json |
| 50 | cell | Two High | Hai kết quả cao | worklist.json |
| 51 | cell | Three High | Ba kết quả cao | worklist.json |
| 52 | cell | All High | Tất cả đều cao | worklist.json |
| 53 | table-title | Loot | Chiến Lợi Phẩm | worklist.json |
| 54 | column-header | Loot | Chiến Lợi Phẩm | worklist.json |
| 55 | table-title | Silver Orb (Stages 1-2) | Cầu Bạc (Giai đoạn 1–2) | worklist.json |
| 56 | table-title | Blue Orb (Stages 1-3) | Cầu Xanh (Giai đoạn 1–3) | worklist.json |
| 57 | table-title | Gold Orb (Stages 2-3) | Cầu Vàng (Giai đoạn 2–3) | worklist.json |
| 58 | table-title | Silver Orb (Stage 3+) | Cầu Bạc (Giai đoạn 3 trở đi) | worklist.json |
| 59 | table-title | Prismatic Orb (Stage 3+) | Cầu Kim Cương (Giai đoạn 3 trở đi) | worklist.json |
| 60 | cell | Upgraded | Nâng cấp | messages.ts |
| 61 | table-title | Blue Orb (Stage 4+) | Cầu Xanh (Giai đoạn 4 trở đi) | worklist.json |
| 62 | table-title | Gold Orb (Stage 4+) | Cầu Vàng (Giai đoạn 4 trở đi) | worklist.json |
| 63 | column-header | Drop | Rơi ra | worklist.json |
| 64 | column-header | Monster Health | Máu quái | worklist.json |
| 65 | page-title | Player Damage Calculator | Công Cụ Tính Sát Thương Người Chơi | worklist.json |
| 66 | page-name | Player Damage Calculator | Công Cụ Tính Sát Thương Người Chơi | worklist.json |
| 67 | table-title | Player Damage Formula | Công Thức Sát Thương Lên Người Chơi | worklist.json |
| 68 | table-note | Player Damage is equal to the base stage damage + the number of surviving units on the enemy's board. For example, if you lose a player combat on Stage 2 and the opponent has 3 surviving units, you will take 2 + 3 = 5 damage. | Sát thương người chơi phải nhận bằng sát thương cơ bản của giai đoạn + số đơn vị còn sống trên bàn đối thủ. Ví dụ, nếu thua giao tranh người chơi ở Giai đoạn 2 và đối thủ còn 3 đơn vị sống sót, bạn sẽ nhận 2 + 3 = 5 sát thương. | worklist.json |
| 69 | column-header | Stage | Giai đoạn | messages.ts |
| 70 | column-header | Base Damage | Sát thương cơ bản | worklist.json |
| 71 | cell | Stage 2 | Giai Đoạn 2 | worklist.json |
| 72 | cell | Stage 3 | Giai Đoạn 3 | worklist.json |
| 73 | cell | Stage 4 | Giai Đoạn 4 | worklist.json |
| 74 | cell | Stage 5 | Giai Đoạn 5 | worklist.json |
| 75 | cell | Stage 6 | Giai Đoạn 6 | worklist.json |
| 76 | cell | Stage 7 | Giai Đoạn 7 | worklist.json |
| 77 | cell | Stage 8+ | Giai đoạn 8 trở đi | worklist.json |
| 78 | table-title | Damage Calculator | Máy Tính Sát Thương | worklist.json |
| 79 | column-header | Units You Can Survive | Số tướng có thể sống sót | worklist.json |
| 80 | page-title | Encounter Odds | Tỉ Lệ Xuất Hiện Cuộc Gặp | worklist.json |
| 81 | page-name | Encounter Odds | Tỉ Lệ Xuất Hiện Cuộc Gặp | worklist.json |
| 82 | table-title | Encounter Odds | Tỉ Lệ Xuất Hiện Cuộc Gặp | worklist.json |
| 83 | column-header | Encounter | Cuộc Gặp | worklist.json |
| 84 | column-header | Description | Mô Tả | worklist.json |
| 85 | cell | Cheaper Levels | Lên Cấp Rẻ Hơn | worklist.json |
| 86 | cell | Golden Gala | Dạ Tiệc Hoàng Kim | worklist.json |
| 87 | cell | Scouting Party | Đội Do Thám | worklist.json |
| 88 | cell | Gain +1 Augment rerolls this game. | Nhận thêm 1 lượt đổi Nâng Cấp trong ván này. | worklist.json |
| 89 | cell | Completed Item Anvil | Đe Trang Bị Hoàn Chỉnh | worklist.json |
| 90 | cell | Component Anvils | Đe Linh Kiện | worklist.json |
| 91 | cell | Gold Subscription | Đăng Ký Vàng | worklist.json |
| 92 | cell | Golden Finale | Màn Kết Hoàng Kim | worklist.json |
| 93 | cell | Golden Prelude | Mở Màn Hoàng Kim | worklist.json |
| 94 | cell | Item Forge | Lò Rèn Trang Bị | worklist.json |
| 95 | cell | Reroll Subscription | Gói Roll Miễn Phí | worklist.json |
| 96 | cell | 2 Cost Start | Khởi Đầu Với Tướng 2 Vàng | worklist.json |
| 97 | cell | Start with a random 2-cost champion this game. | Bắt đầu trận này với một tướng 2 vàng ngẫu nhiên. | worklist.json |
| 98 | cell | 3 Cost Start | Khởi Đầu Với Tướng 3 Vàng | worklist.json |
| 99 | cell | Start with a random 3-cost champion this game. | Bắt đầu trận này với một tướng 3 vàng ngẫu nhiên. | worklist.json |
| 100 | cell | Upgraded Start | Khởi Đầu Nâng Cấp | worklist.json |
| 101 | cell | Emblem Ensemble | Bộ Ấn | worklist.json |
| 102 | cell | Prismatic Opener | Khởi Đầu Bậc Kim Cương | worklist.json |
| 103 | cell | Prismatic Party | Hội Kim Cương | worklist.json |
| 104 | cell | Superstar | Siêu Sao | tft.json |
| 105 | page-name | 8-Bit | 8-Bit | tft.json |
| 106 | owner-name | 8-Bit | 8-Bit | tft.json |
| 107 | cell | Thief's Gloves | Găng Đạo Tặc | tft.json |
| 108 | page-name | Collab | Collab | tft.json |
| 109 | owner-name | Collab | Collab | tft.json |
| 110 | outcome-item | Taric | Taric | tft.json |
| 111 | outcome-item | Gnar | Gnar | tft.json |
| 112 | outcome-item | Kennen | Kennen | tft.json |
| 113 | outcome-item | Lillia | Lillia | tft.json |
| 114 | outcome-item | Kayn | Kayn | tft.json |
| 115 | outcome-item | Elise | Elise | tft.json |
| 116 | outcome-item | Sett | Sett | tft.json |
| 117 | outcome-item | Varus | Varus | tft.json |
| 118 | outcome-item | Katarina | Katarina | tft.json |
| 119 | outcome-item | Yunara | Yunara | tft.json |
| 120 | outcome-item | Zoe | Zoe | tft.json |
| 121 | column-header | Stage 2 | Giai Đoạn 2 | worklist.json |
| 122 | column-header | Stage 3 | Giai Đoạn 3 | worklist.json |
| 123 | column-header | Stage 4 | Giai Đoạn 4 | worklist.json |
| 124 | page-name | Gu Feng | Cổ Phong | tft.json |
| 125 | owner-name | Gu Feng | Cổ Phong | tft.json |
| 126 | page-name | Hyperpop | Hyperpop | tft.json |
| 127 | owner-name | Hyperpop | Hyperpop | tft.json |
| 128 | page-name | Illbeats | Illbeats | tft.json |
| 129 | owner-name | Illbeats | Illbeats | tft.json |
| 130 | cell | Gold | Vàng | messages.ts |
| 131 | page-name | Ionic Spark | Ionic Spark | tft.json |
| 132 | owner-name | Ionic Spark | Ionic Spark | tft.json |
| 133 | outcome-item | Gold Coin | Đồng Vàng | worklist.json |
| 134 | page-name | True Damage | True Damage | tft.json |
| 135 | owner-name | True Damage | True Damage | tft.json |
| 136 | outcome-item | Item Remover | Dụng Cụ Gỡ Trang Bị | worklist.json |
| 137 | outcome-item | Reforger | Búa Rèn Lại | worklist.json |
| 138 | outcome-item | Random 2-cost | Tướng 2 vàng ngẫu nhiên | worklist.json |
| 139 | outcome-item | Qiyana | Qiyana | tft.json |
| 140 | outcome-item | Random 3-cost | Tướng 3 vàng ngẫu nhiên | worklist.json |
| 141 | outcome-item | Lesser Champion Duplicator | Máy Nhân Bản Tướng Cấp Thấp | worklist.json |
| 142 | outcome-item | Unique Component | Linh kiện độc nhất | worklist.json |
| 143 | outcome-item | Ekko | Ekko | tft.json |
| 144 | outcome-item | Random Component | Mảnh trang bị ngẫu nhiên | worklist.json |
| 145 | outcome-item | Random 4-cost | Tướng 4 vàng ngẫu nhiên | worklist.json |
| 146 | outcome-item | Random Components | Linh Kiện Ngẫu Nhiên | worklist.json |
| 147 | outcome-item | Unique Components | Các mảnh trang bị khác nhau | worklist.json |
| 148 | outcome-item | True Damage Emblem | Ấn True Damage | tft.json |
| 149 | outcome-item | Lucky Item Chest | Rương Trang Bị May Mắn | worklist.json |
| 150 | outcome-item | Random Completed Item | Trang Bị Hoàn Chỉnh Ngẫu Nhiên | worklist.json |
| 151 | outcome-item | Spatula | Siêu Xẻng | worklist.json |
| 152 | outcome-item | Frying Pan | Chảo Vàng | tft.json |
| 153 | outcome-item | Unique 5-cost | Tướng 5 vàng độc nhất | worklist.json |
| 154 | outcome-item | Artifact Item Anvil | Đe Trang Bị Tạo Tác | worklist.json |
| 155 | outcome-item | Radiant Lucky Item Chest | Rương trang bị may mắn Ánh Sáng | worklist.json |
| 156 | outcome-item | Tacticians Crown | Vương Miện Chiến Thuật | tft.json |
| 157 | outcome-item | Random 5-cost | Tướng 5 vàng ngẫu nhiên | worklist.json |
| 158 | outcome-item | Completed Item Anvil | Đe Trang Bị Hoàn Chỉnh | worklist.json |
| 159 | outcome-item | Random 5-cost 2-star | Tướng 5 vàng ngẫu nhiên, 2 sao | worklist.json |
| 160 | outcome-item | Unique Completed Items | Các trang bị hoàn chỉnh độc nhất | worklist.json |
| 161 | outcome-item | Hand Of Justice | Bàn Tay Công Lý | tft.json |
| 162 | outcome-item | Radiant Sterak's Gage | Móng Vuốt Sterak Ánh Sáng | tft.json |
| 163 | outcome-item | Yasuo | Yasuo | tft.json |
| 164 | outcome-item | Yone | Yone | tft.json |
| 165 | outcome-item | Quicksilver | Áo Choàng Thủy Ngân | tft.json |
| 166 | outcome-item | Radiant Infinity Edge | Vô Cực Kiếm Ánh Sáng | tft.json |
| 167 | outcome-item | Nunu & Willump | Nunu & Willump | tft.json |
| 168 | outcome-item | Mittens | Găng Đấu Sĩ | tft.json |
| 169 | outcome-item | Talisman of Ascension | Bùa Thăng Hoa | tft.json |
| 170 | outcome-item | Unique Radiant Items | Các trang bị Ánh Sáng độc nhất | worklist.json |
| 171 | outcome-item | Golden Item Remover | Máy Gỡ Trang Bị Vàng | worklist.json |
| 172 | outcome-item | Vi | Vi | tft.json |
| 173 | outcome-item | Radiant Hand of Justice | Bàn Tay Công Lý Ánh Sáng | tft.json |
| 174 | outcome-item | Radiant Edge of Night | Áo Choàng Bóng Tối Ánh Sáng | tft.json |
| 175 | outcome-item | Champion Duplicator | Máy Nhân Bản Tướng | worklist.json |
| 176 | outcome-item | Radiant Blue Buff | Bùa Xanh Ánh Sáng | tft.json |
| 177 | page-name | Seraphine | Seraphine | tft.json |
| 178 | owner-name | Seraphine | Seraphine | tft.json |
| 179 | column-header | Cost | Giá | messages.ts |
| 180 | cell | Rising Star | Tân Binh | tft.json |
| 181 | page-name | Twisted Fate | Twisted Fate | tft.json |
| 182 | owner-name | Twisted Fate | Twisted Fate | tft.json |
| 183 | outcome-item | Hellfire Hatchet | Rìu Hỏa Ngục | tft.json |
| 184 | outcome-item | B.F. Sword | Kiếm B.F. | tft.json |
| 185 | outcome-item | Shop Reroll | Lượt đổi cửa hàng | worklist.json |
| 186 | outcome-item | Graves | Graves | tft.json |
| 187 | outcome-item | Beach Pop Emblem | Ấn Beach Pop | tft.json |
| 188 | outcome-item | Eternal Pact | Khế Ước Vĩnh Hằng | tft.json |
| 189 | outcome-item | Component Anvil | Đe Linh Kiện | worklist.json |
| 190 | outcome-item | Twisted Fate | Twisted Fate | tft.json |
| 191 | outcome-item | Random 1-cost | Tướng 1 vàng ngẫu nhiên | worklist.json |
| 192 | cell | Twisted Fate | Twisted Fate | tft.json |
| 193 | cell | Tacticians Crown | Vương Miện Chiến Thuật | tft.json |
| 194 | page-name | Baron's Lair | Hang Ổ Baron | tft.json |
| 195 | owner-name | Baron's Lair | Hang Ổ Baron | tft.json |
| 196 | table-title | Barons Lair Tank Items | Trang bị chống chịu trong Hang Ổ Baron | worklist.json |
| 197 | outcome-item | Warmog's Armor | Giáp Máu Warmog | tft.json |
| 198 | outcome-item | Gargoyle Stoneplate | Thú Tượng Thạch Giáp | tft.json |
| 199 | outcome-item | Spirit Visage | Giáp Tâm Linh | tft.json |
| 200 | outcome-item | Dragon's Claw | Vuốt Rồng | tft.json |
| 201 | outcome-item | Bramble Vest | Áo Choàng Gai | tft.json |
| 202 | outcome-item | Sunfire Cape | Áo Choàng Lửa | tft.json |
| 203 | outcome-item | Protector's Vow | Lời Thề Hộ Vệ | tft.json |
| 204 | outcome-item | Evenshroud | Giáp Vai Nguyệt Thần | tft.json |
| 205 | outcome-item | Steadfast Heart | Trái Tim Kiên Định | tft.json |
| 206 | outcome-item | Ionic Spark | Nỏ Sét | worklist.json |
| 207 | page-name | Big Grab Bag | Túi Đồ Cỡ Đại | tft.json |
| 208 | owner-name | Big Grab Bag | Túi Đồ Cỡ Đại | tft.json |
| 209 | page-name | Booster Box | Hộp Tăng Cường | tft.json |
| 210 | owner-name | Booster Box | Hộp Tăng Cường | tft.json |
| 211 | outcome-item | Random 1-cost 2-star | Tướng 1 vàng 2 sao ngẫu nhiên | worklist.json |
| 212 | outcome-item | Random 2-cost 2-star | Tướng 2 vàng 2 sao ngẫu nhiên | worklist.json |
| 213 | outcome-item | Random 3-cost 2-star | Tướng 3 vàng 2 sao ngẫu nhiên | worklist.json |
| 214 | outcome-item | Random 1-cost 3-star | Tướng 1 vàng ngẫu nhiên, 3 sao | worklist.json |
| 215 | outcome-item | Random 2-cost 3-star | Tướng 2 vàng ngẫu nhiên, 3 sao | worklist.json |
| 216 | outcome-item | Random 4-cost 2-star | Tướng 4 vàng 2 sao ngẫu nhiên | worklist.json |
| 217 | page-title | Booster Pack Table | Bảng Gói Tăng Cường | worklist.json |
| 218 | page-name | Booster Pack | Gói Tăng Cường | tft.json |
| 219 | owner-name | Booster Pack | Gói Tăng Cường | tft.json |
| 220 | table-title | Booster Pack Loot Distribution | Phân phối chiến lợi phẩm Booster Pack | worklist.json |
| 221 | page-title | Booster Pack+ Table | Bảng Gói Tăng Cường+ | worklist.json |
| 222 | page-name | Booster Pack+ | Gói Tăng Cường+ | tft.json |
| 223 | owner-name | Booster Pack+ | Gói Tăng Cường+ | tft.json |
| 224 | table-title | Booster Pack Plus Loot Distribution | Phân phối chiến lợi phẩm Booster Pack Plus | worklist.json |
| 225 | page-title | Booster Pack++ Table | Bảng Gói Tăng Cường++ | worklist.json |
| 226 | page-name | Booster Pack++ | Gói Tăng Cường++ | tft.json |
| 227 | owner-name | Booster Pack++ | Gói Tăng Cường++ | tft.json |
| 228 | table-title | Booster Pack Plus Plus Loot Distribution | Phân phối chiến lợi phẩm Booster Pack Plus Plus | worklist.json |
| 229 | page-name | Call To Chaos | Triệu Gọi Hỗn Mang | tft.json |
| 230 | owner-name | Call To Chaos | Triệu Gọi Hỗn Mang | tft.json |
| 231 | owner-description | Gain a powerful and random reward. | Nhận một phần thưởng ngẫu nhiên mạnh mẽ. | worklist.json |
| 232 | table-title | Outcomes | Kết quả | worklist.json |
| 233 | outcome-item | Gold | Vàng | messages.ts |
| 234 | outcome-item | XP | XP | worklist.json |
| 235 | outcome-item | Shop Rerolls | Lượt đổi cửa hàng | worklist.json |
| 236 | outcome-item | Thief's Gloves | Găng Đạo Tặc | tft.json |
| 237 | outcome-item | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 238 | page-name | Cheat Code | Mã Gian Lận | tft.json |
| 239 | owner-name | Cheat Code | Mã Gian Lận | tft.json |
| 240 | page-name | Cheat Code II | Mã Gian Lận II | tft.json |
| 241 | owner-name | Cheat Code II | Mã Gian Lận II | tft.json |
| 242 | page-name | Cheat Code III | Mã Gian Lận III | tft.json |
| 243 | owner-name | Cheat Code III | Mã Gian Lận III | tft.json |
| 244 | page-name | Cloning | Nhân Bản | tft.json |
| 245 | owner-name | Cloning | Nhân Bản | tft.json |
| 246 | page-title | Expected Unexpectedness Tables | Bảng Kỳ Vọng Bất Ngờ | worklist.json |
| 247 | page-name | Expected Unexpectedness | Kỳ Vọng Bất Ngờ | tft.json |
| 248 | owner-name | Expected Unexpectedness | Kỳ Vọng Bất Ngờ | tft.json |
| 249 | owner-description | Now and at the start of the next 2 stages, roll 3 dice. Gain various rewards based on their total. | Tung 3 xúc xắc ngay bây giờ và vào đầu 2 giai đoạn tiếp theo. Nhận các phần thưởng khác nhau tùy theo tổng điểm xúc xắc. | worklist.json |
| 250 | outcome-item | Random Emblems | Ấn Ngẫu Nhiên | worklist.json |
| 251 | page-title | Expedition Table | Bảng Thám Hiểm | worklist.json |
| 252 | page-name | Expedition | Cuộc Viễn Chinh | tft.json |
| 253 | owner-name | Expedition | Cuộc Viễn Chinh | tft.json |
| 254 | table-title | Expedition | Cuộc Viễn Chinh | tft.json |
| 255 | outcome-item | Masterwork Upgrade | Nâng Cấp Tuyệt Phẩm | worklist.json |
| 256 | page-name | Heartsteel Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu | tft.json |
| 257 | owner-name | Heartsteel Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu | tft.json |
| 258 | table-title | Heartsteel Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu | tft.json |
| 259 | outcome-item | Ezreal | Ezreal | tft.json |
| 260 | page-name | Heartsteel Prismatic Tour+ | Heartsteel Nhạc Hội Muôn Màu+ | tft.json |
| 261 | owner-name | Heartsteel Prismatic Tour+ | Heartsteel Nhạc Hội Muôn Màu+ | tft.json |
| 262 | outcome-item | K'Sante | K'Sante | tft.json |
| 263 | outcome-item | Needlessly Large Rod | Gậy Quá Khổ | tft.json |
| 264 | outcome-item | Recurve Bow | Cung Gỗ | tft.json |
| 265 | outcome-item | Chain Vest | Giáp Lưới | tft.json |
| 266 | page-name | High Rolling | Đặt Cược Rủi Ro | tft.json |
| 267 | owner-name | High Rolling | Đặt Cược Rủi Ro | tft.json |
| 268 | outcome-item | Unique 2-cost | Tướng 2 vàng độc nhất | worklist.json |
| 269 | page-name | Ionic Spark Prismatic Tour | Nhạc Hội Muôn Màu Ionic Spark | tft.json |
| 270 | owner-name | Ionic Spark Prismatic Tour | Nhạc Hội Muôn Màu Ionic Spark | tft.json |
| 271 | table-title | Ionic Spark Prismatic Tour | Nhạc Hội Muôn Màu Ionic Spark | tft.json |
| 272 | outcome-item | Annie | Annie | tft.json |
| 273 | page-name | Ionic Spark Prismatic Tour+ | Ionic Spark Nhạc Hội Muôn Màu+ | tft.json |
| 274 | owner-name | Ionic Spark Prismatic Tour+ | Ionic Spark Nhạc Hội Muôn Màu+ | tft.json |
| 275 | outcome-item | Lux | Lux | tft.json |
| 276 | outcome-item | Briar | Briar | tft.json |
| 277 | outcome-item | Negatron Cloak | Áo Choàng Bạc | tft.json |
| 278 | page-name | K/DA Prismatic Tour | Nhạc Hội Muôn Màu K/DA | tft.json |
| 279 | owner-name | K/DA Prismatic Tour | Nhạc Hội Muôn Màu K/DA | tft.json |
| 280 | outcome-item | Neeko | Neeko | tft.json |
| 281 | outcome-item | Gragas | Gragas | tft.json |
| 282 | page-name | K/DA Prismatic Tour+ | K/DA Nhạc Hội Muôn Màu+ | tft.json |
| 283 | owner-name | K/DA Prismatic Tour+ | K/DA Nhạc Hội Muôn Màu+ | tft.json |
| 284 | page-title | Magic Roll Tables | Bảng Roll Phép Thuật | worklist.json |
| 285 | page-name | Magic Roll | Xúc Xắc Ma Pháp | tft.json |
| 286 | owner-name | Magic Roll | Xúc Xắc Ma Pháp | tft.json |
| 287 | owner-description | Roll 3 dice. Gain rewards based on their total. | Tung 3 xúc xắc và nhận phần thưởng dựa trên tổng điểm. | worklist.json |
| 288 | outcome-item | Same Component | Mảnh trang bị cùng loại | worklist.json |
| 289 | outcome-item | Tactician's Cape | Áo Choàng Chiến Thuật | tft.json |
| 290 | table-title | Magic Roll Secret Reward | Phần thưởng bí mật của Magic Roll | worklist.json |
| 291 | page-name | Pentakill Prismatic Tour | Nhạc Hội Muôn Màu Pentakill | tft.json |
| 292 | owner-name | Pentakill Prismatic Tour | Nhạc Hội Muôn Màu Pentakill | tft.json |
| 293 | table-title | Pentakill Prismatic Tour | Nhạc Hội Muôn Màu Pentakill | tft.json |
| 294 | outcome-item | Olaf | Olaf | tft.json |
| 295 | outcome-item | Karthus | Karthus | tft.json |
| 296 | page-name | Pentakill Prismatic Tour+ | Pentakill Nhạc Hội Muôn Màu+ | tft.json |
| 297 | owner-name | Pentakill Prismatic Tour+ | Pentakill Nhạc Hội Muôn Màu+ | tft.json |
| 298 | outcome-item | Viego | Viego | tft.json |
| 299 | page-name | Reunion Show | Chương Trình Đoàn Tụ | tft.json |
| 300 | owner-name | Reunion Show | Chương Trình Đoàn Tụ | tft.json |
| 301 | page-name | Reunion Show II | Chương Trình Đoàn Tụ II | tft.json |
| 302 | owner-name | Reunion Show II | Chương Trình Đoàn Tụ II | tft.json |
| 303 | page-title | Slightly Magic Roll Table | Bảng Roll Hơi Kỳ Diệu | worklist.json |
| 304 | page-name | Slightly Magic Roll | Quay Trúng Thưởng | tft.json |
| 305 | owner-name | Slightly Magic Roll | Quay Trúng Thưởng | tft.json |
| 306 | owner-description | Roll a die. Gain rewards based on the number rolled. | Tung một xúc xắc và nhận phần thưởng tùy theo số điểm xuất hiện. | worklist.json |
| 307 | outcome-item | Random Emblem | Ấn ngẫu nhiên | worklist.json |
| 308 | page-title | The Golden Egg Table | Bảng Trứng Vàng | worklist.json |
| 309 | page-name | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 310 | owner-name | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 311 | table-title | Egg Reward | Phần thưởng Trứng | worklist.json |
| 312 | outcome-item | Radiant Thief's Gloves | Găng Đạo Tặc Ánh Sáng | tft.json |
| 313 | outcome-item | Random Radiant Item | Trang bị Ánh Sáng ngẫu nhiên | worklist.json |
| 314 | outcome-item | Infinity Force | Tam Luyện Kiếm | tft.json |
| 315 | outcome-item | Zhonya's Paradox | Lưỡng Cực Zhonya | tft.json |
| 316 | outcome-item | The Indomitable | Bất Khuất | tft.json |
| 317 | outcome-item | Random Artifact | Trang Bị Tạo Tác ngẫu nhiên | worklist.json |
| 318 | outcome-item | Infinity Edge | Vô Cực Kiếm | tft.json |
| 319 | outcome-item | Jeweled Gauntlet | Găng Bảo Thạch | tft.json |
| 320 | outcome-item | Striker's Flail | Chùy Đoản Côn | tft.json |
| 321 | page-title | Trait Ladder Tables | Bảng Bậc Tộc/Hệ | worklist.json |
| 322 | page-name | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 323 | owner-name | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 324 | page-name | True Damage Prismatic Tour | True Damage Nhạc Hội Muôn Màu | tft.json |
| 325 | owner-name | True Damage Prismatic Tour | True Damage Nhạc Hội Muôn Màu | tft.json |
| 326 | table-title | True Damage Prismatic Tour | True Damage Nhạc Hội Muôn Màu | tft.json |
| 327 | outcome-item | Sparring Gloves | Găng Đấu Tập | tft.json |
| 328 | page-name | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 329 | owner-name | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 330 | outcome-item | Ashe | Ashe | tft.json |
| 331 | outcome-item | Renekton | Renekton | tft.json |
| 332 | outcome-item | Syndra | Syndra | tft.json |
| 333 | page-title | Warpath Tables | Bảng Warpath | worklist.json |
| 334 | page-name | Warpath | Đường Ra Trận | tft.json |
| 335 | owner-name | Warpath | Đường Ra Trận | tft.json |
| 336 | table-title | Warpath Final Loot | Chiến lợi phẩm cuối cùng của Warpath | worklist.json |
| 337 | table-title | Warpath Initial Loot | Chiến lợi phẩm ban đầu của Warpath | worklist.json |
| 338 | page-name | Radiant Thief's Gloves | Găng Đạo Tặc Ánh Sáng | tft.json |
| 339 | owner-name | Radiant Thief's Gloves | Găng Đạo Tặc Ánh Sáng | tft.json |
| 340 | table-title | Radiant Thiefs Gloves Data | Dữ liệu Găng Đạo Tặc Ánh Sáng | worklist.json |
| 341 | outcome-item | Radiant Deathblade | Kiếm Tử Thần Ánh Sáng | tft.json |
| 342 | outcome-item | Radiant Giant Slayer | Diệt Khổng Lồ Ánh Sáng | tft.json |
| 343 | outcome-item | Radiant Gargoyle Stoneplate | Thú Tượng Thạch Giáp Ánh Sáng | tft.json |
| 344 | outcome-item | Radiant Nashor's Tooth | Nanh Nashor Ánh Sáng | tft.json |
| 345 | outcome-item | Radiant Bloodthirster | Huyết Kiếm Ánh Sáng | tft.json |
| 346 | outcome-item | Radiant Archangel's Staff | Quyền Trượng Thiên Thần Ánh Sáng | tft.json |
| 347 | outcome-item | Radiant Hextech Gunblade | Kiếm Súng Hextech Ánh Sáng | tft.json |
| 348 | outcome-item | Radiant Protector's Vow | Lời Thề Hộ Vệ Ánh Sáng | tft.json |
| 349 | outcome-item | Radiant Spear of Shojin | Ngọn Giáo Shojin Ánh Sáng | tft.json |
| 350 | outcome-item | Radiant Striker's Flail | Chùy Đoản Côn Ánh Sáng | tft.json |
| 351 | outcome-item | Radiant Sunfire Cape | Áo Choàng Lửa Ánh Sáng | tft.json |
| 352 | outcome-item | Radiant Morellonomicon | Quỷ Thư Morello Ánh Sáng | tft.json |
| 353 | outcome-item | Radiant Red Buff | Bùa Đỏ Ánh Sáng | tft.json |
| 354 | outcome-item | Radiant Titan's Resolve | Quyền Năng Khổng Lồ Ánh Sáng | tft.json |
| 355 | outcome-item | Radiant Kraken's Fury | Thịnh Nộ Thủy Quái Ánh Sáng | tft.json |
| 356 | outcome-item | Radiant Spirit Visage | Giáp Tâm Linh Ánh Sáng | tft.json |
| 357 | outcome-item | Radiant Guinsoo's Rageblade | Cuồng Đao Guinsoo Ánh Sáng | tft.json |
| 358 | outcome-item | Radiant Bramble Vest | Áo Choàng Gai Ánh Sáng | tft.json |
| 359 | outcome-item | Radiant Void Staff | Trượng Hư Vô Ánh Sáng | tft.json |
| 360 | outcome-item | Radiant Rabadon's Deathcap | Mũ Phù Thủy Rabadon Ánh Sáng | tft.json |
| 361 | outcome-item | Radiant Last Whisper | Cung Xanh Ánh Sáng | tft.json |
| 362 | outcome-item | Radiant Evenshroud | Giáp Vai Nguyệt Thần Ánh Sáng | tft.json |
| 363 | outcome-item | Prismatic Crownguard | Vương Miện Hoàng Gia Kim Cương | tft.json |
| 364 | outcome-item | Radiant Steadfast Heart | Trái Tim Kiên Định Ánh Sáng | tft.json |
| 365 | outcome-item | Radiant Dragon's Claw | Vuốt Rồng Ánh Sáng | tft.json |
| 366 | outcome-item | Radiant Ionic Spark | Nỏ Sét Ánh Sáng | tft.json |
| 367 | outcome-item | Radiant Quicksilver | Áo Choàng Thủy Ngân Ánh Sáng | tft.json |
| 368 | outcome-item | Radiant Adaptive Helm | Mũ Thích Nghi Ánh Sáng | tft.json |
| 369 | outcome-item | Radiant Jeweled Gauntlet | Găng Bảo Thạch Ánh Sáng | tft.json |
| 370 | outcome-item | Radiant Warmog's Armor | Giáp Máu Warmog Ánh Sáng | tft.json |
| 371 | page-title | Gold Subscription Table | Bảng Đăng Ký Vàng | worklist.json |
| 372 | page-name | Gold Subscription | Đăng Ký Vàng | worklist.json |
| 373 | table-title | Gold by Stage | Vàng Theo Giai Đoạn | worklist.json |
| 374 | column-header | Stage 1 | Giai Đoạn 1 | worklist.json |
| 375 | column-header | Stage 5 | Giai Đoạn 5 | worklist.json |
| 376 | column-header | Stage 6 | Giai Đoạn 6 | worklist.json |
| 377 | column-header | Stage 7 | Giai Đoạn 7 | worklist.json |
| 378 | column-header | Stage 8 | Giai Đoạn 8 | worklist.json |
| 379 | card-name | Gold income | Thu nhập vàng | messages.ts |
| 380 | category-heading | System | Hệ thống | messages.ts |
| 381 | category-heading | Traits | Tộc hệ | messages.ts |
| 382 | category-heading | Champions | Tướng | messages.ts |
| 383 | category-heading | Augments | Nâng cấp | messages.ts |
| 384 | category-heading | Items | Trang bị | messages.ts |
| 385 | category-heading | Encounters | Gặp gỡ | worklist.json |

## economy (229)

### Cần dịch (153)

| # | Loại | EN | VI | Xuất hiện |
|---|---|---|---|---|
| 1 | comp-name | Sona Max Cap | |  |
| 2 | comp-tip | This is not a line you can angle in most games. It requires you to win streak early, it requires econ augments / econ encounters, and it requires a good Collab setup. Sometimes you'll high roll and be in a spot for this line, but understand this is a high roll comp to angle. | |  |
| 3 | comp-tip | In an ideal world, you'd also unlock Rakan by winstreaking to Stage 4 then leveling to 8 and lose streaking in Stage 4 while building econ, then going fast 9 in Stage 5 and spiking hard enough to winstreak Stage 5 to unlock him but again this is rare so expect to play Ahri otherwise. | |  |
| 4 | comp-tip | There are 4 main Collabs that can angle with this line. They all include either K'Sante or Galio. Check the variations on this line (dropdown and number boxes above the board) to see examples of some level 6 boards that play around Collab. | |  |
| 5 | comp-tip | The Collab example boards are not set in stone. They are just to demonstrate some of the possible Collabs you can play this from. Note the importance of the 3-cost tanks in these early game boards for angling this line: K'Sante, Swain, and Galio. | |  |
| 6 | comp-tip | If forced to play around an AD unit like Ezreal, try to build items like Shojin, Blue Buff, and Giant Slayer which are flexible for both AD and AP units. Striker's + JG can be fine too, but hard to win streak with JG on an AD unit unless your board is much stronger | |  |
| 7 | comp-tip | Sona wants 2 mana items + an AP item if possible. Adaptive is especially good due to her passive. Can play K/DA or Heartsteel Sona. K/DA is better if you are itemizing her since it reduces her mana cost. Otherwise can play Heartsteel for the bonus. | |  |
| 8 | comp-tip | Items are shown on all the different units just to show how you can build them especially since you will be playing around Mel or Ahri on Level 9. You won't be able to itemize everyone since you will be prioritizing econ augments with this line. | |  |
| 9 | comp-name | Karthus Reroll | |  |
| 10 | comp-tip | Make sure to unlock Seraphine before Stage 2 carousel. Augments and encounters that make her easier to unlock are good. | |  |
| 11 | comp-tip | Giant Slayer is one of Karthus's best items. Without it, he can struggle to kill tanks especially in the late game. Ideal Karthus build is Mana Item + JG + Giant Slayer, but you can build him with Mana Item + JG + Flex slot if you can't build GS. | |  |
| 12 | comp-tip | Combat augments are strong in this line as there are no good units to itemize after Annie, Karthus, and Seraphine. Combat augments are preferable over itemizing Gragas, Yorick, or Zac. It's fine to take item augments still if you are missing key items, but aim for combat augments when possible. | |  |
| 13 | comp-name | Jax Seraphine Reroll | |  |
| 14 | comp-tip | Make sure to unlock Seraphine before the Stage 2 carousel (requires rolling). Having an augment or encounter that helps offset the cost of this by providing free rolls or having enough gold helps greatly | |  |
| 15 | comp-tip | This is almost an identical comp to the Renata comp. The only difference is playing Seraphine instead of Renata. There is also a variation in the Reneta comp that plays Seraphine, but it's hard to fit and also get 6 Bodyguard as soon as possible. | |  |
| 16 | comp-tip | If you get Manager Emblem or have a Bodyguard Emblem and decide to play Dr. Mundo, make sure to position to use the spotlight hex. | |  |
| 17 | comp-name | Renegade Reroll | |  |
| 18 | comp-tip | The split positioning helps with focus targeting and can also split enemy team. | |  |
| 19 | comp-tip | In an ideal world, this line is able to get Gragas 3, Qiyana 3, and Evelynn 3. But sometimes Evelynn 3 is not possible. In these cases you can push to level 8 and try to upgrade Graves. | |  |
| 20 | comp-tip | If you are far ahead, try to unlock Pyke AFTER you hit Gragas 3 and Qiyana 3. This is rare, but if you have high enough HP, you can go level 7 and stockpile gold instead of slow rolling until you unlock Pyke and play him over Aurora (or Graves if you don't have Graves 2). | |  |
| 21 | comp-tip | If you are low HP, you cannot afford to unlock Pyke and instead must hit your 3-stars at normal cadence. Do not let yourself die while stockpiling gold for Pyke. | |  |
| 22 | comp-name | Juggernaut Ashe | |  |
| 23 | comp-tip | Do not build Rageblade on Ashe. She gets plenty of attack speed from Swiftstriker, Beach Pop, and Lulu. | |  |
| 24 | comp-tip | Remember this line requires unlocking Lulu which requires Ziggs into Kobuko unlock into enough casts to unlock Lulu. Make sure to unlock her before 3-2. | |  |
| 25 | comp-tip | The line is much better with Beach Pop Emblem or Juggernaut Emblem since it allows for 5 Beach Pop 4 Juggernaut on Level 8. If you can't unlock Taliyah, Yorick for 4 Juggernaut is fine over 5 Beach Pop (or can play any Beach Pop unit like Graves). | |  |
| 26 | comp-tip | Consider playing Graves over Taliyah with Juggernaut Emblem so the emblem has actual value. Beach Pop Emblem is good on Lulu. | |  |
| 27 | comp-tip | Lulu itemization is simple: 2 Mana items + One source of AP (Archangel or Rabadon's). Rageblade counts as a mana item for Lulu only if you pair it with Shojin | |  |
| 28 | comp-tip | Annie wants Gargoyle + Crownguard ideally. Last tank item is flexible | |  |
| 29 | comp-name | Juggernaut Trickshots | |  |
| 30 | comp-tip | There are two ways to play this line: 3 Trickshot with Graves or 4 Trickshot. Graves board fits much better, but 4 Trickshot is a huge spike so it comes down to your items and augments likely. | |  |
| 31 | comp-tip | If you have items for Graves or Renegade Emblem, consider the Graves version with higher priority. If you have strong combat augments and fewer items, consider playing around 4 Trickshot. | |  |
| 32 | comp-tip | Swap Twisted Fate and Vayne in the 4 Trickshot version (or if you need to position Graves closer) if you have another carry with 3 items that can take Twisted Fate's "Tango" from Vayne. | |  |
| 33 | comp-tip | Several combat augments prefer the 4 Trickshot positioning like Hold the Line, Boxing Lessons, and Glass Cannon. Aim to play around the 4 Trickshot version instead of Graves with these augments (or position properly with the Graves version, but that loses value on Beach Pop). | |  |
| 34 | comp-tip | Can play Rell over Gnar in the Graves version on the final board as 3 Trickshot is not much stronger than 2 and Pentakill isn't that important. | |  |
| 35 | comp-name | Senna Reroll | |  |
| 36 | comp-tip | Generally avoid playing this line unless you have Silvermere Dawn. If you have Silvermere Dawn, you MUST build Blue Buff to pair with it or Senna will struggle to cast. | |  |
| 37 | comp-tip | There are two ways to play Senna: Illbeats or Heartsteel. While Heartsteel is the most played line, it can't easily play True Damage on Level 7 while the Illbeats version can so it comes down to the balance of units and how good True Damage bonus damage / cashouts are. | |  |
| 38 | comp-tip | By default, the guide recommends the Illbeats version even though it is less popular because it looks decent in stats and fits better on 7. | |  |
| 39 | comp-tip | 60 cashout has a chance of a lesser duplicator. 100 cashout has a chance of providing Senna / Ekko. To see full cashouts, hover the True Damage trait (or tap it) and click "View Tables". | |  |
| 40 | comp-name | Alistar Aurora | |  |
| 41 | comp-tip | Make sure to remember to unlock Alistar. You can do it easily on the 3-7 PvE round, but always make sure you unlock him before your level 8 rolldown. | |  |
| 42 | comp-tip | Make sure that Alistar has enough bonus HP for his Country trait effect to be active. This is not too difficult due to both Frontman and Jazz providing bonus HP. | |  |
| 43 | comp-tip | Smeech is the best level 9, but requires you to hold the appropriate units and unlock him on neutrals. Bench Alistar for any Heartsteel Unit + unit that has a trait that matches the Heartsteel Unit's trait. This will get you the required traits. Otherwise just play one of the flex 5-costs. | |  |
| 44 | comp-tip | Stats imply that it's good to prio TG on Locke and focus on itemizing Alistar + Aurora + Mel. This might just be because the best Locke builds haven't been discovered yet, but it also could be because TG Locke 2 is strong enough and doesn't require more investment. | |  |
| 45 | comp-tip | Can put Void Staff and Morello on Aurora if you don't have full damage items yet, but long-term goal is to have proper damage items on Aurora so she can help Locke and Pyke execute the backline. | |  |
| 46 | comp-tip | The positioning shown in the variations is designed for hard focusing a specific corner. The reason the frontline is staggered is to make sure Aurora's largest line of enemies hits same corner Locke is targeting. | |  |
| 47 | comp-tip | The reason the corner focus positioning is not recommended by default is there are a few flaws with it: 1) It puts Aurora on opposite side of Alistar; and 2) It heavily commits one side. The default positioning is simpler for swapping sides and less punishing for being wrong | |  |
| 48 | comp-tip | Also, even without the staggered frontline, it's still possible for Aurora to target the same corner as Locke if the opponent has any units in the corner by their carry. | |  |
| 49 | comp-name | Zeri Fast 9 | |  |
| 50 | comp-tip | Managers are the most popular way to play Zeri Fast 9, but there is also a Rell Vlad board. The main issue with the Rell Vlad board is it requires you to go way out of your way to unlock Smeech whereas the Manager board has an easier time (see the "Smeech Unlock" board). | |  |
| 51 | comp-tip | Consider the Rell Vlad board if you can solve unlocking Smeech on 9. There's also a chance it's worth playing the Rell Vlad board even without Smeech, but not enough data yet to tell. | |  |
| 52 | comp-tip | For unlocking Smeech with the Managers board, look to play around Sett over Nunu or Lucian + Ezreal over Bard + Nunu. | |  |
| 53 | comp-tip | Opener is flexible - just looking to play any Zeri item holder with strongest board and try to win rounds. | |  |
| 54 | comp-tip | It's very rarely correct to take the Scroll of the Beast. You should almost always take Heavenly Scroll. But obviously feel free to take Beast for the fun factor (at your own risk) | |  |
| 55 | comp-tip | Generally aim to play this line only if you can find Xayah early (by 3-2 ideally) and are winning early rounds so you can get closer to Lee Sin requirement. You shouldn't greed 50g for Janna in Stage 3 if leveling will get you wins. Lee Sin is harder to unlock than Janna. | |  |
| 56 | comp-tip | Opener is highly flexible - whatever is your strongest board ideally. | |  |
| 57 | comp-tip | Even though the comp is listed as Fast 9 (since it is ideal if you can go 9), you are going to have to stay Level 8 in some games and roll for Wukong + Xayah to stabilize before going 9. | |  |
| 58 | comp-name | Malzahar Reroll | |  |
| 59 | comp-tip | Amumu is strong in this line, but makes the level 7 board slightly more awkward since the line wants to play Leona which doesn't fit until Level 8 if you play Amumu. | |  |
| 60 | comp-tip | Therefore, the best times to play Amumu are where you have Prodigy Emblem (drop Lux and play Amumu on Level 7) or where you have many more copies of Amumu than Ekko (accept that you can't play Leona on Level 7 in these circumstances). | |  |
| 61 | comp-tip | 5 Prodigy gives more than enough mana regen. You do not need any mana items on Malzahar. Build him with either 2 damage items + Gunblade or 3 damage items. | |  |
| 62 | comp-tip | Malzahar has built-in Shred so you do not need Void Staff or Ionic in this line | |  |
| 63 | comp-tip | Always play Baron if you can unlock him, dropping Leona on Level 8 to make space for him (he takes up 2 unit slots) | |  |
| 64 | comp-name | Trickshot Draven | |  |
| 65 | comp-tip | Can play K'Sante over Lillia once you 3-star Kai'Sa and 2-star Leona + Gragas. Otherwise keep Lillia. | |  |
| 66 | comp-tip | Can slam Red Buff on Kai'Sa if you are unable to find Twisted Fate, but prioritize other good bow items first. | |  |
| 67 | comp-tip | The reason Draven is not in the corner is so you can buff him with Twisted Fate instead of Kai'Sa. Corner Draven if you don't have Twisted Fate yet. | |  |
| 68 | comp-tip | For Illbeats Mix, HP is more valuable than AD since this comp crumbles the moment Braum dies. Can invest a slight amount into AD due to diminishing returns on full HP investment though. | |  |
| 69 | comp-name | Choreographer Ahri | |  |
| 70 | comp-tip | There are two main versions of Choreographer Ahri: Heartsteel or Jazz. The Heartsteel version with Alune is currently performing better than the Jazz version with Mel. The Heartsteel version also gets to play Malzahar which provides shred and can use AD items on level 8 if you have them (on Yone). | |  |
| 71 | comp-tip | For the Jazz version: To unlock Smeech on Level 9, play the level 8 Board and then add any of the missing traits. You can then switch to Smeech + Viego instead of the missing trait unit + Lucian. | |  |
| 72 | comp-tip | Emblem augments are good for this line because it is difficult to get any traits active since Rock units have zero units that share traits outside of Rock | |  |
| 73 | comp-tip | For augments, you want augments that help you with econ (want Pyke unlock, Level 9, and upgrades for Infernal Idol scaling), Emblems, OR Combat power for the Infernal Idol. | |  |
| 74 | comp-tip | Rock unit upgrades are very important because they scale the Infernal Idol. That's why you should generally only aim to play this line if you have Rock units in the early game and are playing around a Rock opener. | |  |
| 75 | comp-tip | There are a few approaches for the 2 non-Rock units on Level 9. All of them involve 1 Trickshot and 1 Frontman or Juggernaut. Your Trickshot options are Twisted Fate, Samira, and Gnar. TF is highest unit quality, Samira provides 2 traits, and Gnar can provide Pentakill when paired with Yorick | |  |
| 76 | comp-tip | For the other slot, your options are Yorick, Shyvana, and Nunu. Shyvana is the best tank and also buffs Swain which is a better unit to buff than Olaf (Juggernaut). Nunu buffs your team, including the Idol, so you can consider him if you can't 2-star Shyvana and instead play Swain tank | |  |
| 77 | comp-tip | Best board on level 8 is 7 Rock + Twisted Fate (provides anti heal and gold to help get to Level 9). Best board without Twisted Fate is 7 Rock + Shyvana. Before Pyke unlock, you can play 5 Rock + Shyvana + Yorick + Gnar. | |  |
| 78 | comp-tip | Shojin and Nashor's are better than Blue Buff on Taliyah thanks to the Attack Speed from Beach Pop | |  |
| 79 | comp-tip | This line struggles to play 7 Beach Pop without Beach Pop Emblem as the unit quality and traits are lower. There are a few ways to play 5 Beach Pop: Illbeats (Illaoi + Yuumi), Jazz (Galio + Lucian), Ionic (Annie + Shyvana + Aurora). Can also play 7 Beach Pop with 2 high quality flex units. | |  |
| 80 | comp-tip | Jazz version is nice on Level 8 because you can play Ashe + Bard instead of Taliyah + Lucian before you can unlock Taliyah. | |  |
| 81 | comp-tip | Rell is an excellent +1 in all versions of the comp if you can find her | |  |
| 82 | comp-name | Emo Slayers | |  |
| 83 | comp-tip | Best to play this line from Viego opener with ideally an item augment, item encounter, or item slam so you can farm takedowns on him to scale his ability early | |  |
| 84 | comp-tip | While Evenshroud on Garen with 3 real tank items on Amumu is ideal, it is almost impossible to itemize your champions if you do this. Instead, you can build Last Whisper and itemize Viego or Briar with it and aim to move to Yone late game. | |  |
| 85 | comp-tip | While you can do the same transition from Amumu to Garen (put Evenshroud on Amumu, move to Garen once you have 3 real tank items), the issue with this is the line requires Amumu to be as tanky as possible so it is likely better to accept a suboptimal utility item on a carry rather than Amumu. | |  |
| 86 | comp-tip | Sunder is more important than Antiheal in most games if you can only build 1 | |  |
| 87 | comp-tip | Due to how many units you want items on by Stage 5 and the fact you want items on Viego early to farm takedowns, item augments and encounters are quite good for this line | |  |
| 88 | comp-name | Ionic Jazz | |  |
| 89 | comp-tip | This comp is heavily reliant on the strength of the Jazz trait. It doesn't heavily invest into either its tanks or carries, but rather focuses on getting as many traits active as possible with Jazz active and a good frontline / backline split. | |  |
| 90 | comp-tip | Jinx and Mel are the primary units this line tends to play around as its carries over Yuumi. Yuumi is mainly an option if you have excess AP items | |  |
| 91 | comp-name | Draven Viego | |  |
| 92 | comp-tip | Viego's ability scales over the course of the game so ideally play this line when you get Viego from orb with items for him. Item encounters can also be good if it allows you to get more items on Viego stage 2 and 3. | |  |
| 93 | comp-tip | If you are lucky and are able to get an early Twisted Fate, you should ideally roll each turn until ideally you get 4 of a kind or better. Can settle for worse hands if you are low on gold. | |  |
| 94 | comp-tip | For the Illbeats mix, HP is better than AD because even though both carries are AD, Braum is the most important unit in your comp because the moment he dies, your team falls apart. There are diminishing returns though, so you can add some points in AD. | |  |
| 95 | comp-name | Illbeats Draven | |  |
| 96 | comp-tip | 4 Illbeats is a major spike for this line and thus the line is MUCH better with Illbeats Emblem as it allows you to play 4 Illbeats while Level 7 and also allows you to play 4 Trickshot on Level 8. 4 Illbeats is a larger spike than 4 Trickshot. | |  |
| 97 | comp-tip | One awkward aspect about this line is that K/DA is not active until Kai'Sa is 3 starred which means you should prioritize items on Braum and Draven first ideally | |  |
| 98 | comp-tip | For the Illbeats mix, HP is the best stat because Braum is the most important unit on your team. Generally want to max or close to max HP and then can consider AD or splitting between AD and gold chance. Remember there are diminishing returns on higher dBs | |  |
| 99 | comp-tip | If you are lucky and find Twisted Fate, you can play him over Kai'Sa while you don't have items for her so he can farm gold and resources for you. | |  |
| 100 | comp-tip | You can drop out of the Rock trait by replacing Vayne and Olaf with Twisted Fate and Yorick. This increases unit quality at the cost of 1 trait | |  |
| 101 | comp-tip | Pentakill Emblem is a massive improvement to this line because it allows for fitting Swain + Locke on Level 8 or allows for otherwise much stronger boards by dropping out of Gnar. | |  |
| 102 | comp-name | Jazz Kayle | |  |
| 103 | comp-tip | In Stage 4, you can allow Yorick to solo frontline if he's 2-starred with items. If he's not, move up your other frontline units. In Stage 5+, regardless of whether he is 2 starred or has 3 items, move up your frontline to at least the 2nd row to split aggro as otherwise he'll die too soon. | |  |
| 104 | comp-tip | To unlock Smeech on Level 9, play any Heartsteel unit for 1 round and you'll have 9 traits. You can then replace that Heartsteel unit with Smeech after he is unlocked | |  |
| 105 | comp-tip | On Level 9, you have 3 options after unlocking Smeech: 1) Continue playing the board as-is. 2) Drop Bard for Yone; or 3) Drop Bard for Rell. Rell is probably the best option if you can 2-star her and play her as your tank over Yorick | |  |
| 106 | comp-name | Classical Jhin | |  |
| 107 | comp-tip | In order to unlock Thresh, you need to play Classical units to captivate enemies. Renata is the best at farming Captivate seconds for Thresh, but Katarina is quite good too. | |  |
| 108 | comp-tip | Make sure to solo position your tank in the frontline on level 8 with no other units in the front 2 rows to ensure you unlock Vladimir. | |  |
| 109 | comp-tip | The opener "Classical K/DA" is a theorycrafted opener that might be impractical. It requires a Kai'Sa orb which you can then use to unlock Samira which then makes unlocking Evelynn easy. Otherwise just play your best board with 2 Classical as soon as possible | |  |
| 110 | comp-tip | Rageblade is not ideal on Jhin, but it is playable which means you can consider making it early game if it provides you enough tempo | |  |
| 111 | comp-tip | To unlock Smeech on Level 9, play any Hitmaker for 1 turn. You can then replace the Hitmaker unit with Smeech after you unlocked him. | |  |
| 112 | comp-name | Encore Ezreal | |  |
| 113 | comp-tip | You can achieve 3 Collab with one of the groupings if you swap Galio for Illaoi. May not be worth to lose Jazz, but with Illbeats Emblem it becomes much more of a consideration. | |  |
| 114 | comp-tip | The optimal way to play this line is not solved. Theorycrafted idea is to play 7 Ionic Spark as long as you can, getting 5 gold + charm cashouts and getting as many fan cheers as possible to help unlock Gwen. Then eventually move down to 5 Ionic Spark for better unit quality and traits. | |  |
| 115 | comp-tip | Avoid solo frontlining Tibbers. You want him to survive so Annie can safely cast. In an ideal world, you could get a secondary tank with Shyvana. It might even be worth moving Tibbers back if you have Shyvana 2 and letting her take most aggro first. | |  |
| 116 | comp-tip | It might be correct to not go for 3-star Tibbers and instead push levels to play around 2-star Shyvana tank (moving Tibbers back to keep him safer). Might depend on how many copies you have. | |  |
| 117 | comp-name | Lifeguard on Duty Renekton | |  |
| 118 | comp-tip | There are a few ways to play this line: 6 Frontman, 4 Frontman, 7 Beach Pop, and the Jax reroll version. The best version is not solved yet. | |  |
| 119 | comp-tip | Frontman versions theorized to be best because they can play around solo frontline Illaoi which delays the time it takes for Renekton to join the battle, allowing him to gain even more AD. Stats imply other versions are good too though | |  |
| 120 | comp-tip | Because this comp solo frontlines Illaoi and wants to delay how long it takes for the first unit to drop below 60% HP, Crownguard is very good on her and you should building utility tank items on her if possible. | |  |
| 121 | comp-name | Punch Line Sett | |  |
| 122 | comp-tip | Duo carry in this line is awkward before Aphelios. Can try itemizing Yone with Aphelios items, but he likely won't do much at 1-star and if you 2-star him, then you'll have Aphelios. Try to avoid having a surplus of items before Aphelios unlock | |  |
| 123 | comp-tip | While normally Leona is more important than Frontman in vertical Heartsteel, prioritize Frontman with the Sett hero augment. | |  |
| 124 | comp-tip | For your tank, play around Leona, Shyvana, or K'Sante. 2-star Leona or Shyvana are both better than K'Sante, but 2-star K'Sante is better than 1-star 4-cost tank. | |  |
| 125 | comp-name | K/DA Reroll | |  |
| 126 | comp-tip | Make sure not to forget to unlock Seraphine before the Stage 2 Carousel (she requires rolling before the carousel to unlock) | |  |
| 127 | comp-tip | Seraphine is quite good in this line since she can provide you units that are tailored to your board which helps with hitting 3-stars | |  |
| 128 | comp-tip | Can play 1-star Akali over one of the 3-costs until you are able to hit 15 K/DA with all the 3-stars and 2-star Evelynn + Kai'Sa + Leona. If you ever 2-star Akali, can play her over Kai'Sa. | |  |
| 129 | comp-tip | The line can be played slightly differently with Prismatic Ticket. Can roll some on level 5, but most gold should be rolled on 6 for Gragas + Seraphine + Evelynn 3 when you have ticket. You should still be able to hit Lillia + Neeko. | |  |
| 130 | comp-name | Dancin' n' Prancin' Lillia | |  |
| 131 | comp-tip | Lillia item build stats currently suggest that building her similar to Singed with Morello in prior sets seems to perform best. The sample on these builds is small, but try it out | |  |
| 132 | comp-tip | If you are able to two-star Akali somehow, you can drop Kai'Sa for a unit like Dr. Mundo | |  |
| 133 | comp-name | Renata Bodyguards | |  |
| 134 | comp-tip | This comp requires highly specific items so augments and encounters that help with item selection are good | |  |
| 135 | comp-tip | There is one Collab grouping that is effectively free if you play Vi over Garen (see the 3 Collab variation). | |  |
| 136 | comp-name | He's Electric Kennen | |  |
| 137 | comp-tip | Since Kennen's hero ability scales with kills, you generally should only aim to take this augment from spots where you have Kennen 2 with an item slam. | |  |
| 138 | comp-tip | There are a few ways you can play this augment. Right now the two best lines appear to avoid True Damage altogether. Can either unlock Seraphine or ignore her and play around Renata. Seraphine probably worth unlocking if rich or have reroll augment. | |  |
| 139 | comp-tip | With Seraphine, you will spend more time on level 5 and 6 so you can hit four 3-stars and Superstar her. She also helps with hitting your 3-stars. | |  |
| 140 | comp-tip | For itemization, prioritize Kennen items, tank items, and utility. Utility can go on Kennen until you have 3 proper Kennen items at which point you can move the utility to Seraphine or Renata. | |  |
| 141 | comp-tip | Item Encounters are excellent for this line because they help itemize Kennen early to farm kills to empower his ability AND they make it possible for you to take either an econ augment or combat augment. Combat augments are almost always strong for comps with vertical frontlines | |  |
| 142 | comp-name | Bite Marks Elise | |  |
| 143 | comp-tip | Edge of Night is not great on Elise because her hero ability causes her to become untargetable so she just wants damage and Omnivamp. | |  |
| 144 | comp-tip | If playing one of the Collab versions, make sure to play Sona if you are able to unlock her | |  |
| 145 | comp-name | Axe Crescendo Olaf | |  |
| 146 | comp-tip | Can play around 3-star Taric tank until you 2-star one of your 4-cost Juggernauts, at which point you should move over items (Zac is probably a better tank than Yorick if same star level). | |  |
| 147 | comp-tip | If you get an augment like Hold the Line or Boxing Lessons, you'll have to sacrifice some Beach Pop value in exchange for getting value out of your augment. | |  |
| 148 | comp-tip | Jinx might be good with both Red Buff + Last Whisper with no Rageblade. Sample is small, but since utility looks good on Jinx instead of tanks, this might be the best option | |  |
| 149 | comp-tip | There is one specific Collab grouping that has both Elise and Jinx which makes 3 Collab possible. It requires playing either Gragas (pairs with Annie) or Qiyana (pairs with Aurora). Can play Ionic Spark Sona if you unlock her (requires a minimum 5 combats to get enough Inspirations with 3 Collab in) | |  |
| 150 | comp-name | Hyperpop Reroll | |  |
| 151 | comp-tip | 4 Hyperpop is a big increase in Hype multiplier so you should generally aim to play this line when you have Kobuko unlock almost immediately and have a strong enough opener to get Tristana and Lulu early too. | |  |
| 152 | comp-tip | Unlock Seraphine by rolling 4 times before Stage 2 Carousel (check the Unlock tooltip on Seraphine in case this number changes and this tip doesn't get updated). | |  |
| 153 | comp-tip | With Seraphine, you should generally avoid holding 1-costs other than Kobuko or Ziggs because she can tailor to your bench once Kobuko and Ziggs aren't eligible (e.g: you have 7+ copies or got one in last 2 rounds). You generally only want Seraphine to give you tailored units you need | |  |

### Đã có sẵn — cần kiểm tra lại (76)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | strategy-name | 1-Cost Reroll | Roll tướng 1 vàng | worklist.json |
| 2 | round-plan | Do not spend gold on leveling this stage. If you have 2-stars and a good item, you can consider playing to win some rounds. Otherwise lose streak is common for stage 2. | Đừng dùng vàng để lên cấp ở giai đoạn này. Nếu đã có tướng 2 sao và trang bị tốt, bạn có thể cân nhắc đánh để thắng vài vòng. Nếu không, chuỗi thua là điều thường gặp ở Giai đoạn 2. | worklist.json |
| 3 | round-plan | Roll to 33 gold, buying any unit that will be part of the level 4 or 5 board. You can also buy units that will be part of the level 6+ board, but you can sell those if your bench fills and you need to buy other units. Rolling to 33 gold is advisable because it allows you to save back up to 50g by 3-5. | Roll xuống còn 33 vàng, mua các tướng sẽ được dùng trong đội hình cấp 4 hoặc 5. Bạn cũng có thể mua tướng dự kiến dùng ở cấp 6 trở lên, nhưng có thể bán chúng nếu hàng chờ đầy và bạn cần chỗ mua tướng khác. Mốc 33 vàng hợp lý vì bạn vẫn có thể tích lại 50 vàng trước vòng 3-5. | worklist.json |
| 4 | round-plan | Do not level if you haven't hit your 3-star 1-costs yet. If you have your 3-stars, you generally should still stay level 5 if you can win or if leveling to 6 would put you below 20g. Try to get above 40g this round. | Đừng lên cấp nếu bạn chưa nâng được các tướng 1 vàng lên 3 sao. Nếu đã có tướng 3 sao, thường vẫn nên giữ cấp 5 nếu còn có thể thắng hoặc nếu lên cấp 6 khiến bạn còn dưới 20 vàng. Cố gắng tích trên 40 vàng trong vòng này. | worklist.json |
| 5 | round-plan | Ideally above 50g, level 5 at this point or level 6 with 3-stars. | Lý tưởng nhất là có trên 50 vàng. Ở thời điểm này, hãy giữ cấp 5 hoặc lên cấp 6 nếu đã có tướng 3 sao. | worklist.json |
| 6 | round-plan | If you haven't hit your 3-stars yet, roll to ~52g each turn. You don't want to roll to perfect 50g as any units you buy in shop will put you below 50g. If you have 8+ copies of an itemized 1-cost, you can roll to 40g or 30g every round instead. Level to 6 once you hit your 3-stars. | Nếu chưa có tướng 3 sao, mỗi vòng hãy roll xuống khoảng 52 vàng. Đừng roll đúng xuống 50 vàng, vì chỉ cần mua một tướng trong cửa hàng là bạn sẽ tụt dưới mốc này. Nếu đã có từ 8 bản sao trở lên của một tướng 1 vàng đang cầm trang bị, bạn có thể roll xuống 40 hoặc 30 vàng mỗi vòng. Lên cấp 6 sau khi hoàn tất tướng 3 sao. | worklist.json |
| 7 | round-plan | If you haven't hit your 3-stars yet, you must roll until you hit them. You should level to 6 after hitting. In some rare games, you will miss or spend so much gold you can never catch up. These games will usually result in bottom 4 placements. | Nếu chưa có tướng 3 sao, hãy tiếp tục roll cho đến khi đạt được. Sau đó lên cấp 6. Đôi khi bạn sẽ roll mãi không ra hoặc tiêu quá nhiều vàng đến mức không thể bắt kịp nhịp trận đấu; những ván như vậy thường kết thúc ở nhóm 4 vị trí cuối. | worklist.json |
| 8 | round-plan | Level to 7 if you can stay above ~20g. Otherwise stay level 6. | Lên cấp 7 nếu vẫn giữ được khoảng 20 vàng trở lên; nếu không, ở lại cấp 6. | worklist.json |
| 9 | round-plan | Level to 7. | Lên cấp 7. | worklist.json |
| 10 | round-plan | Level to 8 if you are in bottom half of lobby HP and are losing rounds. If you are higher HP and feel stable, you can wait until next turn. | Lên cấp 8 nếu lượng máu của bạn thuộc nửa dưới sảnh đấu và đang thua liên tục. Nếu còn nhiều máu và đội hình đã ổn định, bạn có thể chờ đến vòng sau. | worklist.json |
| 11 | round-plan | Level to 8 if you haven't already. Roll for any remaining units necessary for the comp. If stable, you can try to go 9. Most games you will end on level 8. | Nếu chưa lên cấp 8 thì hãy lên ngay. Roll tìm những tướng quan trọng còn thiếu cho đội hình. Khi đội hình đã ổn định, bạn có thể cân nhắc lên cấp 9; phần lớn ván đấu sẽ kết thúc ở cấp 8. | worklist.json |
| 12 | round-plan | Level to 9 whenever possible. This is rare, but can happen in the games you have a chance of winning. | Lên cấp 9 bất cứ khi nào có thể. Cơ hội này không thường xuyên, nhưng có thể xuất hiện trong những ván bạn đủ khả năng tranh top 1. | worklist.json |
| 13 | strategy-name | 2-Cost Reroll | Roll tướng 2 vàng | worklist.json |
| 14 | round-plan | Level to 4 if you have upgrades and a good item to place on one of those upgrades. | Lên cấp 4 nếu bạn đã nâng cấp được tướng và có trang bị tốt để ghép cho một trong số đó. | worklist.json |
| 15 | round-plan | Level to 5, unless on 3 loss streak. | Lên cấp 5, trừ khi bạn đang có chuỗi thua 3 vòng. | worklist.json |
| 16 | round-plan | Level to 6. Roll until stable. "Stable" changes depending on rank, items, augments, composition, and patch, but generally it involves 2-starring your desired 2-cost carry and a tank with items. Major divergence between elos: The lower your elo, the less upgrades you need to be "stable" and thus lower elo players should generally roll less than high elo players on 3-2. | Lên cấp 6 rồi roll đến khi đội hình đủ ổn định. Khái niệm “ổn định” còn tùy bậc xếp hạng, trang bị, Nâng Cấp, đội hình và bản cập nhật; thông thường, bạn cần chủ lực 2 vàng dự định chơi lên 2 sao cùng một tướng chống chịu đã có trang bị. Điểm khác biệt lớn giữa các mức rank: rank càng thấp thì càng cần ít nâng cấp để ổn định, vì vậy người chơi rank thấp thường nên roll ít hơn người chơi rank cao ở vòng 3-2. | worklist.json |
| 17 | round-plan | After your 3-2 rolldown, you should attempt to rebuild your economy to 50g. | Sau đợt roll mạnh ở vòng 3-2, hãy cố gắng tích lại 50 vàng. | worklist.json |
| 18 | round-plan | Once you reach 50g (it might be later than 3-5), start slow rolling down to ~52g each turn. Try to avoid rolling to exactly 50g as any unit you want to buy in shop will put you below 50g. | Khi đạt 50 vàng (có thể muộn hơn vòng 3-5), hãy bắt đầu slow roll, mỗi vòng chỉ tiêu xuống khoảng 52 vàng. Tránh roll đúng mốc 50 vàng vì mua bất kỳ tướng nào trong cửa hàng cũng khiến bạn tụt xuống dưới mốc lợi tức. | worklist.json |
| 19 | round-plan | If you are high HP relative to the lobby, continue slow rolling to 52g each turn. If you are lower HP, you should roll to hit your first 2-cost 3 star on 4-1 or 4-2. If you have to roll below 30g, your placement is usually capped at 3rd or 4th. | Nếu lượng máu của bạn cao so với cả sảnh, tiếp tục slow roll và giữ khoảng 52 vàng mỗi vòng. Nếu máu thấp hơn, hãy roll để tìm tướng 2 vàng 3 sao đầu tiên ở vòng 4-1 hoặc 4-2. Nếu phải roll xuống dưới 30 vàng, thứ hạng thường chỉ có thể dừng ở top 3 hoặc top 4. | worklist.json |
| 20 | round-plan | If you are still high HP (70+), you can continue to slow roll. Otherwise, in the majority of cases, you should roll deep for your 3-stars here. If your HP is low, you can even go to 0 gold looking for your 3-stars. If you have your 3-stars and can afford to level to 7 with 10g+, do so. | Nếu vẫn còn nhiều máu (trên 70), bạn có thể tiếp tục slow roll. Nếu không, trong đa số trường hợp hãy roll sâu để tìm tướng 3 sao ở vòng này. Khi máu thấp, thậm chí có thể roll hết về 0 vàng. Nếu đã có các tướng 3 sao và vẫn có thể lên cấp 7 với ít nhất 10 vàng, hãy lên cấp. | worklist.json |
| 21 | round-plan | Level to 7 if you haven't already. | Nếu chưa lên cấp 7, hãy lên ngay. | worklist.json |
| 22 | round-plan | Level to 8 as soon as possible. This may not happen until 5-5 or in some games, stage 6. | Lên cấp 8 sớm nhất có thể. Có ván bạn phải chờ đến vòng 5-5, thậm chí sang Giai đoạn 6 mới làm được. | worklist.json |
| 23 | strategy-name | 3-Cost Reroll | Roll tướng 3 vàng | worklist.json |
| 24 | round-plan | Level to 4 if strong. | Lên cấp 4 nếu đội hình đang mạnh. | worklist.json |
| 25 | round-plan | Level to 6, unless it places you below 30g. | Lên cấp 6, trừ khi việc đó khiến bạn còn dưới 30 vàng. | worklist.json |
| 26 | round-plan | Stay level 6, unless you can stay above 50g on 7 or you are below 40 HP and can stay above 30g on 7. | Giữ cấp 6, trừ khi bạn có thể lên cấp 7 mà vẫn giữ trên 50 vàng, hoặc khi máu dưới 40 và vẫn giữ được trên 30 vàng sau khi lên cấp 7. | worklist.json |
| 27 | round-plan | Level to 7, roll until board mostly upgraded. Never go below 10g even if missing tank or carry. | Lên cấp 7 rồi roll cho đến khi phần lớn đội hình được nâng cấp. Đừng roll xuống dưới 10 vàng, kể cả khi còn thiếu chủ lực hoặc chống chịu. | worklist.json |
| 28 | round-plan | Build up to 50g, slow roll to 50g until 5-1. | Tích lên 50 vàng, sau đó slow roll quanh mốc này cho đến vòng 5-1. | worklist.json |
| 29 | round-plan | If below ~25 HP, sometimes you must roll until you hit here. Not ideal. | Nếu còn dưới khoảng 25 máu, đôi khi bạn buộc phải roll đến khi ra tướng ở vòng này. Đây không phải tình huống lý tưởng. | worklist.json |
| 30 | round-plan | Roll until you hit 3-star carry and tank. Can go to 0g. Only greed gold if you are above ~60 HP. | Roll cho đến khi chủ lực và tướng chống chịu lên 3 sao; có thể tiêu hết về 0 vàng. Chỉ nên tham giữ vàng nếu bạn còn trên khoảng 60 máu. | worklist.json |
| 31 | round-plan | If you hit, you can level to 8. Otherwise stay 7. Holds true for every round for the rest of the game. | Nếu đã ra đủ tướng mục tiêu, bạn có thể lên cấp 8; nếu chưa, hãy giữ cấp 7. Nguyên tắc này áp dụng cho mọi vòng còn lại của trận đấu. | worklist.json |
| 32 | strategy-name | Fast 8 | Lên cấp 8 nhanh | worklist.json |
| 33 | round-plan | Level to 6 if on 4+ win streak (scout to see if necessary in high elo) or can stay above 40g. | Lên cấp 6 nếu đang có chuỗi thắng từ 4 vòng trở lên (ở rank cao, hãy do thám để xem có thực sự cần thiết không) hoặc nếu vẫn giữ được trên 40 vàng. | worklist.json |
| 34 | round-plan | Level to 6, unless you would go below 30g. If you have to stay level 5 due to low gold (rare), then level to 6 on 3-5. | Lên cấp 6, trừ khi bạn sẽ còn dưới 30 vàng. Nếu hiếm khi phải ở cấp 5 vì thiếu vàng, hãy lên cấp 6 ở vòng 3-5. | worklist.json |
| 35 | round-plan | Level to 7 if you can stay above 30g, otherwise stay level 6. | Lên cấp 7 nếu vẫn giữ được trên 30 vàng; nếu không, ở lại cấp 6. | worklist.json |
| 36 | round-plan | Level to 8. Roll for desired comp until stable. "Stable" changes depending on rank, items, augments, composition, and patch. Melee carries and tanks get the biggest spike for 2-stars. Usually stable involves 2-star tank or carry and some other supporting 2-stars. Try not to roll below 10g. | Lên cấp 8. Roll tìm các tướng cần thiết cho đội hình đến khi ổn định. Mức độ ổn định phụ thuộc vào rank, trang bị, Nâng Cấp, đội hình và bản cập nhật. Chủ lực cận chiến và tướng chống chịu thường tăng sức mạnh rõ rệt nhất khi lên 2 sao. Thông thường, đội hình ổn định khi chủ lực hoặc chống chịu đạt 2 sao cùng một vài tướng hỗ trợ 2 sao khác. Cố gắng không roll xuống dưới 10 vàng. | worklist.json |
| 37 | round-plan | If you are weak (e.g., have no 2-star 4-costs), consider rolling again to 10g here. If you are stable, save gold to go 9. | Nếu đội hình còn yếu (chẳng hạn chưa có tướng 4 vàng nào 2 sao), cân nhắc roll thêm, xuống còn 10 vàng. Nếu đã ổn định, hãy giữ vàng để lên cấp 9. | worklist.json |
| 38 | round-plan | If you are low HP and haven't 2-starred your carry and tank, roll to 0g. If you have medium to high HP with an upgraded + itemized 4-cost unit and some other upgrades, save gold to go 9. | Nếu máu thấp và chủ lực lẫn chống chịu chưa lên 2 sao, hãy roll hết về 0 vàng. Nếu còn lượng máu trung bình đến cao, có tướng 4 vàng đã lên sao và được trang bị tốt cùng một vài nâng cấp khác, hãy tích vàng để lên cấp 9. | worklist.json |
| 39 | round-plan | If high HP, consider waiting until 5-5 to go level 9. If medium HP, consider going level 9 if you can roll 20g or wait until 5-5. If low HP and can afford to go 9, do so even if you have almost no gold to roll on 9. If you can't afford to go 9 this game, roll every turn for upgrades. | Nếu máu cao, cân nhắc chờ đến vòng 5-5 mới lên cấp 9. Nếu máu ở mức trung bình, hãy lên cấp 9 nếu vẫn có thể giữ 20 vàng để roll, hoặc chờ đến 5-5. Nếu máu thấp và đủ vàng lên cấp 9, hãy lên ngay cả khi gần như không còn vàng để roll. Nếu không thể lên cấp 9 trong ván này, hãy roll mỗi vòng để nâng cấp đội hình. | worklist.json |
| 40 | round-plan | Level to 9 if possible. From this point onward, look to level to 9. Acknowledge games where level 9 is not possible and roll every turn on 8 to preserve placements. | Lên cấp 9 nếu có thể. Từ thời điểm này, hãy hướng đến cấp 9. Nếu ván đấu không cho phép lên cấp 9, hãy chấp nhận điều đó và roll mỗi vòng ở cấp 8 để giữ thứ hạng. | worklist.json |
| 41 | round-plan | For max cap games, you can either roll on 9 or level to 10. If you are itemizing a 5-cost carry and it is 1-starred, roll on 9. If you have all your main itemized units upgraded, level to 10. | Khi muốn đẩy sức mạnh đội hình lên tối đa, bạn có thể roll ở cấp 9 hoặc lên cấp 10. Nếu chủ lực 5 vàng đang cầm trang bị mới chỉ 1 sao, hãy tiếp tục roll ở cấp 9. Nếu các tướng chủ lực đã được trang bị đều đã nâng sao, hãy lên cấp 10. | worklist.json |
| 42 | strategy-name | Fast 9 | Lên cấp 9 nhanh | worklist.json |
| 43 | round-plan | Without econ augment, fast 9 is almost impossible without win-streak. | Nếu không có Nâng Cấp kinh tế, chiến thuật lên cấp 9 nhanh gần như không thể thực hiện nếu bạn không có chuỗi thắng. | worklist.json |
| 44 | round-plan | Level to 5, unless on 3-loss streak. | Lên cấp 5, trừ khi bạn đang có chuỗi thua 3 trận. | worklist.json |
| 45 | round-plan | Level to 7, or 8 if you can stay above 30g. | Lên cấp 7, hoặc cấp 8 nếu vẫn giữ được trên 30 vàng. | worklist.json |
| 46 | round-plan | Level to 8. Main difference from Fast 8 is how much you roll on 8. Ideally you are high HP and don't need to roll at all. Otherwise, roll for acceptable board and accumulate gold afterward. | Lên cấp 8. Khác biệt chính so với chiến thuật lên cấp 8 nhanh là lượng vàng bạn dùng để roll ở cấp 8. Lý tưởng nhất là bạn còn nhiều máu và không cần roll. Nếu không, hãy roll để có đội hình đủ mạnh rồi tích vàng trở lại. | worklist.json |
| 47 | round-plan | Level to 9 if you are rich enough to roll 40g+. Generally only possible with economy augment or encounter. | Lên cấp 9 nếu bạn có đủ vàng để vẫn roll được từ 40 vàng trở lên. Điều này thường chỉ khả thi khi có Nâng Cấp kinh tế hoặc một Gặp Gỡ phù hợp. | worklist.json |
| 48 | round-plan | Level to 9 if you can roll 40g+ or if low HP. | Lên cấp 9 nếu sau đó vẫn có thể roll với ít nhất 40 vàng, hoặc nếu máu của bạn đang thấp. | worklist.json |
| 49 | round-plan | Level to 9 and roll for important 5-costs. For the remainder of game, roll until you hit your 2 star itemized units. Can consider level 10 after hitting. | Lên cấp 9 và roll tìm các tướng 5 vàng quan trọng. Trong phần còn lại của trận đấu, tiếp tục roll cho đến khi các tướng được trang bị chủ lực lên 2 sao. Sau khi đạt được, có thể cân nhắc lên cấp 10. | worklist.json |
| 50 | strategy-name | 1 & 2-Cost Reroll | Roll tướng 1 và 2 vàng | worklist.json |
| 51 | round-plan | This is an uncommon econ strategy. Sometimes there are zero comps in the meta that use it. | Đây là chiến thuật kinh tế ít phổ biến. Đôi khi meta không có đội hình nào sử dụng chiến thuật này. | worklist.json |
| 52 | round-plan | Unlike 1-cost reroll, stay above 50g for entirety of stage 3. Slow roll to ~52g for the remainder of the stage, buying all necessary 1-costs and 2-costs. | Khác với chiến thuật roll tướng 1 vàng, hãy giữ trên 50 vàng trong toàn bộ Giai đoạn 3. Slow roll quanh mốc 52 vàng trong phần còn lại của giai đoạn, đồng thời mua tất cả tướng 1 vàng và 2 vàng cần thiết. | worklist.json |
| 53 | round-plan | If you haven't hit your 3-stars yet, you must roll until you hit them. Level to 6 after hitting. You should be close to having a 2-cost 3-star unit as well. In some cases, you can level to 6 before hitting all 1-costs if you have many copies of your 1-costs, but not many of your 2-cost. | Nếu chưa có các tướng 3 sao, hãy tiếp tục roll cho đến khi đạt được rồi lên cấp 6. Lúc này bạn cũng nên tiến gần đến việc có một tướng 2 vàng 3 sao. Trong một số trường hợp, bạn có thể lên cấp 6 trước khi hoàn tất toàn bộ tướng 1 vàng nếu đã có nhiều bản sao tướng 1 vàng nhưng còn ít bản sao tướng 2 vàng. | worklist.json |
| 54 | round-plan | Level to 6 if you haven't. | Nếu chưa lên cấp 6, hãy lên ngay. | worklist.json |
| 55 | round-plan | Level to 7 if you can stay above 20g, otherwise stay level 6. | Lên cấp 7 nếu vẫn giữ được trên 20 vàng; nếu không, ở cấp 6. | worklist.json |
| 56 | round-plan | Level to 7 if you haven't. | Nếu chưa lên thì hãy lên cấp 7. | worklist.json |
| 57 | round-plan | Level to 8. Most likely end the game on 8, so roll for remaining important units. If far ahead, can save and try to go 9 in stage 6. | Lên cấp 8. Nhiều khả năng bạn sẽ kết thúc trận ở cấp này, vì vậy hãy roll tìm các tướng quan trọng còn thiếu. Nếu đang dẫn trước nhiều, bạn có thể tích vàng và thử lên cấp 9 ở Giai đoạn 6. | worklist.json |
| 58 | strategy-name | 1 & 3-Cost Reroll | Roll tướng 1 và 3 vàng | worklist.json |
| 59 | round-plan | This is an uncommon econ strategy. Most of the time, there are zero comps in the meta that use it. | Đây là chiến thuật kinh tế ít phổ biến. Phần lớn thời gian, meta không có đội hình nào sử dụng nó. | worklist.json |
| 60 | round-plan | Level to 7 if you can stay above ~30g. Otherwise stay level 6. | Lên cấp 7 nếu vẫn giữ được khoảng 30 vàng trở lên; nếu không, ở lại cấp 6. | worklist.json |
| 61 | round-plan | Level to 7. Slow roll for the next full stage for 3-cost 3 star. | Lên cấp 7. Trong toàn bộ giai đoạn tiếp theo, hãy slow roll để tìm tướng 3 vàng 3 sao. | worklist.json |
| 62 | round-plan | Level to 8 if you've hit your 3-cost 3 star. Stay level 7 and roll for it otherwise. | Lên cấp 8 nếu đã có tướng 3 vàng 3 sao. Nếu chưa, hãy giữ cấp 7 và tiếp tục roll để tìm tướng đó. | worklist.json |
| 63 | round-plan | Level to 8 if you've hit your 3-cost 3 star. At this point, you're likely dead if you haven't hit it yet. | Lên cấp 8 nếu đã có tướng 3 vàng 3 sao. Nếu đến thời điểm này vẫn chưa tìm được, khả năng cao bạn sẽ bị loại sớm. | worklist.json |
| 64 | strategy-name | 2 & 3-Cost Reroll | Roll tướng 2 và 3 vàng | worklist.json |
| 65 | round-plan | Level to 6. Roll until stable. "Stable" changes depending on rank, items, augments, composition, and patch, but generally speaking it involves 2-starring your desired 2-cost carry and a tank with items. Major divergence between elos: The lower your elo, the less upgrades you need to be "stable" and thus lower elo players should generally roll less than high elo players on 3-2. | Lên cấp 6 rồi roll đến khi đội hình đủ ổn định. Mức độ ổn định phụ thuộc vào rank, trang bị, Nâng Cấp, đội hình và bản cập nhật; thông thường, bạn cần chủ lực 2 vàng dự định chơi lên 2 sao cùng một tướng chống chịu có trang bị. Ở rank thấp, bạn cần ít nâng cấp hơn để ổn định, vì vậy thường nên roll ít hơn người chơi rank cao ở vòng 3-2. | worklist.json |
| 66 | round-plan | Unlike 2-cost reroll, you generally cannot afford to dip below 50g this stage. If you have to due to HP, you're likely going to end up in a bottom 4 placement. Slow roll to ~53g this stage, picking up your 2-costs and 3-costs. | Khác với chiến thuật roll tướng 2 vàng, thông thường bạn không nên xuống dưới 50 vàng trong giai đoạn này. Nếu buộc phải làm vậy vì lượng máu thấp, nhiều khả năng bạn sẽ kết thúc ở nhóm 4 vị trí cuối. Hãy slow roll quanh mốc 53 vàng trong giai đoạn này, đồng thời mua các tướng 2 vàng và 3 vàng cần thiết. | worklist.json |
| 67 | round-plan | In some metas, this econ strategy levels to 7 here and slow rolls at 50g until stage 5. If you have high HP, you can defer going level 7 until 4-5. | Ở một số meta, chiến thuật này sẽ lên cấp 7 tại đây rồi slow roll quanh mốc 50 vàng cho đến Giai đoạn 5. Nếu còn nhiều máu, bạn có thể hoãn lên cấp 7 đến vòng 4-5. | worklist.json |
| 68 | round-plan | Level to 7 if you didn't on 4-2 and continue to slow roll above 50g. | Nếu chưa lên cấp 7 ở vòng 4-2, hãy lên cấp 7 và tiếp tục slow roll, giữ trên 50 vàng. | worklist.json |
| 69 | round-plan | Roll to 0g, trying to hit your key 2 and 3-cost 3 stars. You'll want your carry and tank upgraded at a minimum. | Roll hết về 0 vàng để tìm các tướng 2 vàng và 3 vàng chủ chốt lên 3 sao. Ít nhất, bạn cần nâng cấp chủ lực và tướng chống chịu. | worklist.json |
| 70 | round-plan | From this point onward, attempt to level to 8 and add any key remaining units to your board. | Từ thời điểm này, hãy cố gắng lên cấp 8 và bổ sung những tướng chủ chốt còn thiếu vào đội hình. | worklist.json |
| 71 | comp-name | Gu Feng | Cổ Phong | tft.json |
| 72 | comp-name | Rock | Rock | tft.json |
| 73 | comp-name | Beach Pop | Beach Pop | tft.json |
| 74 | comp-name | Pentakill | Pentakill | tft.json |
| 75 | comp-name | Tibbers! I Can't See the Stage | Tibbers! Tôi Không Thể Nhìn Thấy Sân Khấu | tft.json |
| 76 | comp-name | Ionic Spark | Ionic Spark | tft.json |

## tips (18)

### Đã có sẵn — cần kiểm tra lại (18)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | article-paragraph | Lower levels give the highest odds for low-cost units. Leveling early dilutes that pool, so each copy takes more rolls to find. | Ở cấp độ thấp, tỉ lệ xuất hiện tướng giá thấp cao hơn. Lên cấp quá sớm làm loãng bể tướng, khiến bạn cần roll nhiều hơn để tìm từng bản sao. | worklist.json |
| 2 | article-paragraph | The moment your carries hit 3 stars, flip the switch: spend down and push levels to stabilize. | Ngay khi chủ lực lên 3 sao, hãy đổi chiến thuật: dùng vàng và đẩy cấp để ổn định đội hình. | worklist.json |
| 3 | article-list-item | No XP buys before the 3-star. | Chưa mua XP trước khi hoàn thành tướng 3 sao. | worklist.json |
| 4 | article-list-item | Slow roll above 50 gold. | Roll chậm, giữ trên 50 vàng. | worklist.json |
| 5 | article-list-item | Push levels only after the target is secured. | Chỉ đẩy cấp sau khi đã đạt mục tiêu. | worklist.json |
| 6 | article-list-item | 1-cost: levels 4-5. | Tướng 1 vàng: cấp 4–5. | worklist.json |
| 7 | article-list-item | 2-cost: levels 6-7. | Tướng 2 vàng: cấp 6–7. | worklist.json |
| 8 | article-list-item | 3-cost: levels 7-8. | Tướng 3 vàng: cấp 7–8. | worklist.json |
| 9 | article-list-item | 4-cost: level 8+. | Tướng 4 vàng: cấp 8 trở lên. | worklist.json |
| 10 | article-paragraph | Move center when the carry has AoE needing coverage, or opponents park divers for your corner. | Đưa chủ lực ra giữa khi kỹ năng gây sát thương diện rộng cần bao phủ nhiều mục tiêu, hoặc khi đối thủ đặt các tướng lao vào ở góc bàn của bạn. | worklist.json |
| 11 | article-paragraph | Squishy units in front of a carry are not protection: they evaporate and focus walks through. | Tướng mỏng manh đứng trước chủ lực không thể bảo vệ chủ lực: chúng sẽ bị hạ rất nhanh, rồi đối thủ tiếp tục tập trung sát thương vào mục tiêu phía sau. | worklist.json |
| 12 | article-paragraph | Scouting tells whether to spend: a countered board needs gold now, a free matchup can greed. | Do thám giúp quyết định có nên tiêu vàng hay không: nếu đội hình bị khắc chế, bạn cần dùng vàng ngay; nếu gặp kèo thuận lợi, có thể tiếp tục tích lũy. | worklist.json |
| 13 | article-list-item | Only marked players matter. | Chỉ cần để ý những người chơi được đánh dấu. | worklist.json |
| 14 | article-list-item | Scout right before the round locks. | Trinh sát ngay trước khi vòng đấu khóa đối thủ. | worklist.json |
| 15 | article-list-item | You cannot face recent opponents. | Bạn không thể gặp lại những đối thủ vừa chạm trán. | worklist.json |
| 16 | article-paragraph | Know each carry fallback item so there is always something safe to build. | Nắm rõ trang bị thay thế cho từng chủ lực để luôn có lựa chọn ghép đồ an toàn. | worklist.json |
| 17 | article-paragraph | Wound does not stack. The second source is always the wrong item. | Hiệu ứng Vết Thương Sâu không cộng dồn. Ghép thêm nguồn Vết Thương Sâu thứ hai thường là lựa chọn trang bị sai. | worklist.json |
| 18 | article-paragraph | Contesting is fine when ahead on gold, HP or augments, or when the line supports two or three players. Otherwise pivot free. | Tranh bài vẫn ổn nếu bạn đang dẫn trước về vàng, máu hoặc Nâng Cấp, hoặc đội hình đó đủ sức cho 2–3 người chơi cùng sử dụng. Nếu không, hãy xoay bài sang hướng ít bị tranh. | worklist.json |

## mechanics (28)

### Cần dịch (1)

| # | Loại | EN | VI | Xuất hiện |
|---|---|---|---|---|
| 1 | topic-title | Meta statistics metrics | |  |

### Đã có sẵn — cần kiểm tra lại (27)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | topic-title | General TFT rules | Quy Tắc TFT Cơ Bản | worklist.json |
| 2 | topic-title | Economy | Kinh tế | messages.ts |
| 3 | topic-title | Leveling and rolling | Lên Cấp và Roll Tướng | worklist.json |
| 4 | topic-title | Items and emblems | Trang Bị và Ấn | worklist.json |
| 5 | topic-title | Augments | Nâng cấp | messages.ts |
| 6 | topic-title | Carousel | Vòng Đi Chợ | worklist.json |
| 7 | topic-title | Combat | Giao tranh | messages.ts |
| 8 | set-name | Enchanted Wilds | Hoang Dã Huyền Bí | worklist.json |
| 9 | topic-title | Set 18 overview | Tổng Quan Mùa 18 | worklist.json |
| 10 | topic-title | Wisps | Linh Hồn Lấp Lánh | worklist.json |
| 11 | topic-title | Blossom | Hoa Linh | worklist.json |
| 12 | topic-title | Riftbeast | Quái Rừng | worklist.json |
| 13 | topic-title | Coven | Tiên Hắc Ám | worklist.json |
| 14 | topic-title | Elderwood | Thần Rừng | worklist.json |
| 15 | topic-title | Sprykin | Tinh Nghịch | worklist.json |
| 16 | topic-title | Fae | Tiên Linh | worklist.json |
| 17 | topic-title | Primal | Nguyên Sinh | worklist.json |
| 18 | topic-title | Avatar | Thế Thần | worklist.json |
| 19 | topic-title | Solar | Mặt Trời | worklist.json |
| 20 | topic-title | Eclipse | Thiên Thực | worklist.json |
| 21 | topic-title | Greenfather | Thụ Thần | worklist.json |
| 22 | topic-title | Blackthorn | Gai Đen | worklist.json |
| 23 | topic-title | Inferno | Hỏa Ngục | worklist.json |
| 24 | topic-title | Lunar | Mặt Trăng | worklist.json |
| 25 | topic-title | Bounty Seeker and Apex Predator | Kẻ Săn Tiền Thưởng và Thú Săn Đỉnh Cao | worklist.json |
| 26 | topic-title | Set 18 economy | Kinh Tế Mùa 18 | worklist.json |
| 27 | topic-title | Set 18 leveling | Lên Cấp Trong Mùa 18 | worklist.json |

## tft (1)

### Cần dịch (1)

| # | Loại | EN | VI | Xuất hiện |
|---|---|---|---|---|
| 1 | set-name | Set19 | |  |

## comps (190)

### Đã có sẵn — cần kiểm tra lại (190)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | comp-tips | Annie provides free anti-heal but you can still build it if needed. Annie 3 and Karthus 3 are luxury chase units only if you're ahead / high rolling + can itemize them. | Annie có sẵn hiệu ứng giảm hồi máu, nhưng bạn vẫn có thể ghép trang bị này nếu cần. Annie 3 sao và Karthus 3 sao chỉ là những mục tiêu nâng cấp thêm khi bạn đang có lợi thế, ra bài tốt và có thể ghép đồ cho họ. | worklist.json |
| 2 | comp-playstyle | Reroll · Olaf carry | Reroll · Olaf chủ lực | worklist.json |
| 3 | comp-stage | Play around Pentakill opener and slam your Olaf items. Avoid spending any gold to level up. Econ up and hold only relevant cheap units. | Xoay quanh khung Pentakill đầu game và ghép sớm trang bị cho Olaf. Không dùng vàng để mua EXP. Tập trung tích vàng và chỉ giữ những tướng giá rẻ thực sự cần thiết. | worklist.json |
| 4 | comp-stage | Slow roll above 50g for Olaf and Taric 3. If you're rich and hitting lots of copies of Annie and Karthus, you can consider chasing those units + itemizing them. | Slow roll trên 50 vàng ở cấp 5 để tìm Olaf 3 sao và Taric 3 sao. Nếu dư dả và ra nhiều Annie/Karthus, bạn có thể cân nhắc nâng cấp thêm hai tướng này và ghép trang bị cho họ. | worklist.json |
| 5 | comp-stage | Finish your 3* then push levels for 6 Juggernauts. Cap with Graves 2 + Renegade with items. | Sau khi hoàn thành các tướng 3 sao, tiếp tục lên cấp để bổ sung 6 Juggernaut. Hoàn thiện đội hình bằng Graves 2 sao và một tướng Renegade có trang bị. | worklist.json |
| 6 | comp-tips | Best with Beach Pop emblem so you can fit in more traits on level 8. Can also flex in Jazz package if you don't have items for Yuumi. If you highroll a 5 cost early, it may be worth holding to unlock Taliyah (can do on PvE round). | Đội hình mạnh nhất khi có Ấn Beach Pop để dễ dàng bổ sung thêm tộc/hệ ở cấp 8. Nếu không có trang bị cho Yuumi, bạn cũng có thể linh hoạt chuyển sang bộ khung Jazz. Nếu ra tướng 5 vàng sớm, có thể giữ lại để mở khóa Taliyah (có thể thực hiện trong vòng PvE). | worklist.json |
| 7 | comp-playstyle | Fast 8 · Graves carry | Fast 8 · Graves chủ lực | worklist.json |
| 8 | comp-stage | Play around a Beach Pop opener that can win streak. Slam all relevant items: AP on Zoe, Tank on Taric, and leftover AD on a flex unit. | Khởi đầu bằng khung Beach Pop có khả năng giữ chuỗi thắng. Ghép sớm các trang bị phù hợp: đồ SMPT cho Zoe, đồ chống chịu cho Taric và đồ STVL còn dư cho một tướng linh hoạt. | worklist.json |
| 9 | comp-stage | Level for more Beach Pop and relevant frontline. If ahead, you can push 7 early to unlock Zac. Unlock Taliyah if you high roll a 5 cost. | Lên cấp để bổ sung thêm Beach Pop và các tướng chống chịu phù hợp. Nếu đang có lợi thế, bạn có thể lên cấp 7 sớm để mở khóa Zac. Nếu ra tướng 5 vàng sớm, hãy tận dụng để mở khóa Taliyah. | worklist.json |
| 10 | comp-stage | Level to 8 and roll down for 7 Beach Pop and Yuumi. Upgrade all your 4 cost item holders before pushing levels. Save up for Pyke on your way to 9. | Lên cấp 8 và xả vàng để tìm 7 Beach Pop cùng Yuumi. Nâng cấp các tướng 4 vàng đang giữ trang bị trước khi tiếp tục lên cấp. Trên đường lên cấp 9, hãy tích vàng để mở khóa Pyke. | worklist.json |
| 11 | comp-tips | Yunara 3 is often bait in this line even though you want 7 Ionic Spark. Gwen's Shroud gets max value if you clump, but greed it less if facing big AOE spells. Annie provides free anti-heal, but its not very reliable late game. | Yunara 3 sao thường là mục tiêu không đáng theo đuổi trong bài này, dù bạn cần 7 Ionic Spark. Gwen's Shroud đạt hiệu quả tối đa khi xếp đội hình cụm lại, nhưng đừng quá tham giữ vị trí này nếu gặp đối thủ có kỹ năng diện rộng mạnh. Annie có sẵn hiệu ứng giảm hồi máu, nhưng về cuối trận hiệu quả không ổn định. | worklist.json |
| 12 | comp-playstyle | Reroll · Elise carry | Reroll · Elise chủ lực | worklist.json |
| 13 | comp-stage | Slam items on Elise for win streak. Don't spend any gold into EXP. Add more Ionic Spark and Frontman as you level | Ghép sớm trang bị cho Elise để giữ chuỗi thắng. Không dùng vàng để mua EXP. Khi lên cấp, bổ sung thêm Ionic Spark và Frontman. | worklist.json |
| 14 | comp-stage | Slow roll above 50g on level 5 for Elise 3 then push levels. Finish 3 items for Elise then work on tank items. | Slow roll trên 50 vàng ở cấp 5 để tìm Elise 3 sao, sau đó tiếp tục lên cấp. Hoàn thiện 3 món trang bị cho Elise trước rồi mới chuyển sang ghép đồ chống chịu. | worklist.json |
| 15 | comp-stage | Rush 7 Ionic Spark + Swain as your default level 8 board. Transfer items to Gwen when you unlock her. Give leftover AD on Jinx, AP on Aurora. | Hướng đến 7 Ionic Spark + Swain làm khung mặc định ở cấp 8. Khi mở khóa Gwen, chuyển trang bị sang cho cô ấy. Đồ STVL còn dư cho Jinx, đồ SMPT còn dư cho Aurora. | worklist.json |
| 16 | comp-tips | Play when you have good items for Jax or good econ augment. Also good with Star Attraction Vi guarantee on 4-6 for 2 EDM spike. Swiftstriker is not important so only play when you have open flex slot / Zeri. | Nên chơi khi có trang bị đẹp cho Jax hoặc lõi kinh tế tốt. Đội hình cũng rất hợp nếu có bảo chứng Vi từ Star Attraction ở vòng 4-6 để kích hoạt mốc sức mạnh 2 EDM. Swiftstriker không quan trọng, chỉ thêm khi còn ô linh hoạt hoặc có Zeri. | worklist.json |
| 17 | comp-playstyle | Reroll · Jax carry | Reroll · Jax chủ lực | worklist.json |
| 18 | comp-stage | Roll 4 times before carousel to unlock Seraphine. Prioritize BIS on Jax items. You can also play around early Annie to unlock Tibbers. | Roll 4 lần trước vòng đi chợ để mở khóa Seraphine và đưa cô ấy vào sân. Ưu tiên trang bị chuẩn BIS cho Jax. Bạn cũng có thể xoay quanh Annie xuất hiện sớm để mở khóa Tibbers. | worklist.json |
| 19 | comp-stage | Level to 6 and roll for your 2* upgrades to stabilize and win streak Stage 3. Econ up and slow roll above 50g for 3*. | Lên cấp 6 và roll tìm các tướng 2 sao để ổn định đội hình, hướng đến chuỗi thắng ở Giai đoạn 3. Sau đó tích vàng và slow roll trên 50 vàng để tìm các tướng 3 sao. | worklist.json |
| 20 | comp-stage | If Lillia or Kennen 3 is too hard to get, abandon Seraphine's 4th 3* and get to 6 Bodyguard ASAP. Look for Vi for 2 EDM. Cap with Zeri. | Nếu quá khó để lên Lillia hoặc Kennen 3 sao, hãy bỏ mục tiêu 3 sao thứ tư là Seraphine và nhanh chóng lên mốc 6 Bodyguard. Tìm Vi để kích hoạt 2 EDM. Hoàn thiện đội hình bằng Zeri. | worklist.json |
| 21 | comp-tips | Play when you have high likelihood of hitting Renata BIS and can win streak. Jax takes whatever leftover items. Can also ditch Jax 3 and push for 5 cost duo carry instead. | Nên chơi khi có khả năng cao tìm được Renata cùng bộ BIS và có thể giữ chuỗi thắng. Jax sử dụng các trang bị còn dư. Bạn cũng có thể bỏ mục tiêu Jax 3 sao để lên cấp và hướng đến cặp đôi chủ lực 5 vàng. | worklist.json |
| 22 | comp-playstyle | Reroll · Kennen carry | Reroll · Kennen chủ lực | worklist.json |
| 23 | comp-stage | Try not to slam anything short of BIS items for Renata or tank. If needed, you can lose early to get items on carousel. Prioritize Jax items last. | Cố gắng không ghép trang bị nếu chưa phải BIS cho Renata hoặc tướng chống chịu. Nếu cần, bạn có thể chủ động thua đầu game để lấy mảnh đồ ở vòng đi chợ. Ưu tiên trang bị cho Jax sau cùng. | worklist.json |
| 24 | comp-stage | Finish your 3* then level for 6 Bodyguard. If you have Jax 3 fully itemized, look for Vi for 2 EDM. Can also cap the board with Zeri. | Hoàn thành các tướng 3 sao rồi lên cấp để đạt 6 Bodyguard. Nếu Jax 3 sao đã có đủ trang bị, hãy tìm Vi để kích hoạt 2 EDM. Bạn cũng có thể dùng Zeri để nâng trần sức mạnh đội hình. | worklist.json |
| 25 | comp-tips | Viego only goes in on 9 after you unlock Smeech. On level 8, play a different Jazz or another Choreographer. Rakan and Sona are the mega max cap of the board. | Chỉ đưa Viego vào sân ở cấp 9, sau khi đã mở khóa Smeech. Ở cấp 8, hãy dùng một tướng Jazz khác hoặc một Choreographer khác. Rakan và Sona là những lựa chọn giúp đẩy trần sức mạnh đội hình lên cao nhất. | worklist.json |
| 26 | comp-playstyle | Fast 8 · Ahri carry | Fast 8 · Ahri chủ lực | worklist.json |
| 27 | comp-stage | Open with any upgraded AP opener and slam items for Ahri / Mel. If good Ahri or Mel collab, it may be worth fielding for Sona later. | Khởi đầu bằng bất kỳ đội hình AP nào có tướng đã nâng cấp và ghép sớm trang bị cho Ahri/Mel. Nếu có Ahri hoặc Mel Collab phù hợp, bạn có thể cân nhắc đưa vào sân để hướng đến Sona ở giai đoạn sau. | worklist.json |
| 28 | comp-stage | Add more Arcanists and frontline as you level up. This comp doesn't need any 1 or 2 costs end game so you can slam flexibly and sell them later. | Bổ sung thêm Arcanist và tướng chống chịu trong quá trình lên cấp. Đội hình này không cần tướng 1 hoặc 2 vàng ở cuối trận, vì vậy bạn có thể ghép đồ linh hoạt từ sớm rồi bán các tướng giữ đồ sau. | worklist.json |
| 29 | comp-stage | Level to 8 and roll for Ahri 2, Leona 2, and Mel. Once stable, push 9 for Smeech. Save a Viego on bench for post-Smeech. | Lên cấp 8 và roll tìm Ahri 2 sao, Leona 2 sao cùng Mel. Khi đội hình đã ổn định, lên cấp 9 để mở khóa Smeech. Giữ sẵn một Viego trên hàng chờ để đưa vào sau khi mở khóa Smeech. | worklist.json |
| 30 | comp-tips | Early Renata + Nasus is the best way to unlock early Thresh. If you itemize Vlad, make sure he has a mana item so he can cast the Chandelier. Positioning in this way will naturally unlock Vlad but you can move up units if needed. Play 6 Classical only with emblem. | Renata và Nasus xuất hiện sớm là cách tốt nhất để mở khóa Thresh từ sớm. Nếu ghép trang bị cho Vlad, hãy đảm bảo có một món hồi năng lượng để hắn tung kỹ năng Chandelier. Cách xếp đội hình trong ví dụ sẽ tự nhiên mở khóa Vlad, nhưng bạn có thể đẩy các tướng lên hàng trên nếu cần. Chỉ chơi 6 Classical khi có Ấn. | worklist.json |
| 31 | comp-playstyle | Fast 8 · Jhin carry | Fast 8 · Jhin chủ lực | worklist.json |
| 32 | comp-stage | Play Classical ASAP, preferably around Renata and Nasus. Samira can hold Jhin items, but she isn't great until 2* so prioritize playing stronger board. | Kích hoạt Classical càng sớm càng tốt, tốt nhất là xoay quanh Renata và Nasus. Samira có thể giữ trang bị cho Jhin, nhưng cô ấy không mạnh cho đến khi lên 2 sao, vì vậy hãy ưu tiên triển khai đội hình mạnh nhất hiện có. | worklist.json |
| 33 | comp-stage | Level and add in frontline for more stall. Econ up heavily. If all goes well, unlock Thresh by mid Stage 3. Itemize him immediately. | Tiếp tục lên cấp và bổ sung tướng chống chịu để kéo dài giao tranh. Tập trung tích vàng. Nếu mọi thứ thuận lợi, bạn sẽ mở khóa Thresh vào khoảng giữa Giai đoạn 3. Hãy ghép trang bị cho Thresh ngay khi mở khóa. | worklist.json |
| 34 | comp-stage | Level to 8 at 4-1/4-2 with Thresh unlocked. Position to unlock Vladimir. Look for Jhin 2, Thresh 2, and Mel then go 9 for Smeech / 5 costs. | Lên cấp 8 ở vòng 4-1/4-2 khi đã mở khóa Thresh. Xếp đội hình để mở khóa Vladimir. Tìm Jhin 2 sao, Thresh 2 sao và Mel, sau đó lên cấp 9 để bổ sung Smeech hoặc các tướng 5 vàng. | worklist.json |
| 35 | comp-tips | Play on heavy resource encounters like Scuttle Party or Prismatic Party. K/DA Sona to unlock Smeech then convert to Heartsteel Sona. Manager spots are flexible. Use Heartsteel and R&B for easy Smeech unlocks on 10. | Chơi khi gặp các vòng đặc biệt tạo nhiều tài nguyên như Scuttle Party hoặc Prismatic Party. Dùng K/DA Sona để mở khóa Smeech, sau đó chuyển sang Heartsteel Sona. Các vị trí Manager có thể linh hoạt. Dùng Heartsteel và R&B để dễ mở khóa Smeech ở cấp 10. | worklist.json |
| 36 | comp-playstyle | Fast 9 · Sona carry | Fast 9 · Sona chủ lực | worklist.json |
| 37 | comp-stage | Open early Collab and play for a win streak. You will need lots of HP to try and get to 10. You can field even more than 4 Collab but make sure you win. | Kích hoạt Collab từ sớm và hướng đến chuỗi thắng. Bạn sẽ cần rất nhiều máu để cố gắng lên cấp 10. Có thể đưa vào sân hơn 4 Collab, nhưng hãy đảm bảo đội hình đủ mạnh để thắng. | worklist.json |
| 38 | comp-stage | Continue win streaking and printing Collab. You can also go up to 5 Collab for even more resource generation as long as you have a strong board. | Tiếp tục giữ chuỗi thắng và tận dụng Collab để tạo thêm tài nguyên. Bạn cũng có thể nâng lên 5 Collab để tăng lượng tài nguyên nhận được, miễn là đội hình vẫn đủ mạnh. | worklist.json |
| 39 | comp-stage | Begin to sac rounds and prepare for a fast 9. You likely will need to roll some on 9 first to stabilze before going to 10. | Bắt đầu chấp nhận thua một vài vòng và chuẩn bị Fast 9. Có thể bạn sẽ cần roll một chút sau khi lên cấp 9 để ổn định đội hình trước khi hướng đến cấp 10. | worklist.json |
| 40 | comp-tips | Seraphine is optional carry but she can accelerate your econ heavily. Can also chase Evelynn 3* or Kai'Sa 3* as an alternative duo carry. | Seraphine là chủ lực phụ không bắt buộc, nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Bạn cũng có thể nhắm đến Evelynn 3 sao hoặc Kai'Sa 3 sao làm cặp chủ lực thay thế. | worklist.json |
| 41 | comp-playstyle | Reroll · Lillia carry | Reroll · Lillia chủ lực | worklist.json |
| 42 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Slam items on Lillia for win streak. Don't spend any gold into EXP. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Ghép sớm trang bị cho Lillia để giữ chuỗi thắng. Không dùng vàng để mua EXP. | worklist.json |
| 43 | comp-stage | Slow roll above 50g on level 5 for your K/DA units and Seraphine. Once you finish 1 cost 3*, level to 6 and roll for the 2 costs. | Slow roll trên 50 vàng ở cấp 5 để tìm các tướng K/DA và Seraphine. Sau khi hoàn thành tướng 1 vàng 3 sao, lên cấp 6 và roll tìm các tướng 2 vàng. | worklist.json |
| 44 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Rush for 15 K/DA and frontline units. Akali 2 with items cap your board. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Hướng đến 15 K/DA cùng các tướng tuyến trước. Akali 2 sao có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 45 | comp-tips | Tank Leona or Galio 2 until you scale Mundo 2 with max HP. Nunu holds utility / mana items. Use Gragas + any Heartsteel / R&B unit to unlock Smeech at 9. | Dùng Leona hoặc Galio 2 sao làm tank cho đến khi có thể nâng Mundo 2 sao với lượng Máu tối đa. Nunu giữ các trang bị hỗ trợ/hồi năng lượng. Dùng Gragas cùng bất kỳ tướng Heartsteel hoặc R&B nào để mở khóa Smeech ở cấp 9. | worklist.json |
| 46 | comp-playstyle | Fast 9 · Zeri carry | Fast 9 · Zeri chủ lực | worklist.json |
| 47 | comp-stage | Ideally play for win streak around 2* upgraded units. Slam anything usable with a heavy priority on Sword components. | Lý tưởng nhất là đánh chuỗi thắng với các tướng 2 sao đã nâng cấp. Ghép sớm mọi trang bị có thể sử dụng, đặc biệt ưu tiên các mảnh Kiếm B.F. | worklist.json |
| 48 | comp-stage | Maintain your win streak. The goal will be to get to Stage 4 healthy and trade HP while skipping 8. Look for econ augments to early level or item augments. | Duy trì chuỗi thắng. Mục tiêu là bước vào Giai đoạn 4 với lượng máu cao, chấp nhận mất máu trong giai đoạn này và bỏ qua cấp 8. Tìm lõi kinh tế để lên cấp sớm hoặc lõi trang bị. | worklist.json |
| 49 | comp-stage | If healthy, you can sac Stage 4 and push level 9 by 5-1 / 5-2. Aim for around 70+ gold for the rolldown. Look for 9 traits to unlock Smeech. | Nếu còn nhiều máu, bạn có thể chấp nhận thua ở Giai đoạn 4 và lên cấp 9 vào vòng 5-1/5-2. Cố gắng giữ khoảng 70 vàng trở lên để xả vàng. Tìm cách kích hoạt 9 tộc/hệ để mở khóa Smeech. | worklist.json |
| 50 | comp-tips | Nasus is the default tank, but you can also play for Galio / Ksante 3 main tank. Ezreal 3 is the main carry but ideally you have both Ezreal / Lucian fully itemized end game. Always end the game on 4 Encore. | Nasus là lựa chọn tank mặc định, nhưng bạn cũng có thể dùng Galio/K'Sante 3 sao làm chống chịu chính. Ezreal 3 sao là chủ lực chính, nhưng lý tưởng nhất là cả Ezreal và Lucian đều có đủ trang bị ở cuối trận. Luôn kết thúc trận với 4 Encore. | worklist.json |
| 51 | comp-playstyle | Reroll · Ezreal carry | Reroll · Ezreal chủ lực | worklist.json |
| 52 | comp-stage | Open with a win streak Ezreal start and itemize him ASAP. If you play 3 Heartsteel, bias Ezreal. Tank Sett 2 early. | Khởi đầu bằng Ezreal có khả năng giữ chuỗi thắng và ghép trang bị cho cậu ấy càng sớm càng tốt. Nếu chơi 3 Heartsteel, hãy ưu tiên Ezreal. Dùng Sett 2 sao làm tank đầu game. | worklist.json |
| 53 | comp-stage | Finish your 3* then push levels for more 4 Encore. Leftover utility / AD on Lucian. Any 4 Encore will do, but Jhin / Yuumi are best. | Hoàn thành các tướng 3 sao rồi lên cấp để bổ sung thêm 4 Encore. Trang bị hỗ trợ/STVL còn dư cho Lucian. Tướng 4 Encore nào cũng dùng được, nhưng Jhin/Yuumi là lựa chọn tốt nhất. | worklist.json |
| 54 | comp-tips | Only play with early Xayah (before Stage 3 carousel) with reasonable AD items + can make interest gold to unlock Janna too. Only take Beast Scroll for Level 11 if very confident 1 or fewer people can out cap you on 9. Position Janna to tornado enemy carry on other side. | Chỉ chơi khi có Xayah từ sớm (trước vòng đi chợ Giai đoạn 3), kèm trang bị STVL tương đối phù hợp và có thể tích đủ vàng lợi tức để mở khóa Janna. Chỉ chọn Beast Scroll để lên cấp 11 nếu bạn rất tự tin rằng có không quá một người chơi khác có thể đẩy trần sức mạnh đội hình cao hơn bạn ở cấp 9. Xếp Janna để cô ấy hất lốc vào chủ lực địch ở phía đối diện. | worklist.json |
| 55 | comp-playstyle | Fast 9 · Xayah carry | Fast 9 · Xayah chủ lực | worklist.json |
| 56 | comp-stage | Do not angle for this composition unless you hit an early Xayah and are ahead / win streaking. If lose streaking, avoid this line. | Đừng định hướng đội hình này trừ khi bạn có Xayah từ sớm và đang có lợi thế/giữ chuỗi thắng. Nếu đang chuỗi thua, hãy tránh đi theo bài này. | worklist.json |
| 57 | comp-stage | Field Xayah ASAP to start stacking damage for Wukong / interest for Janna. If very rich, you can unlock Alune early on 7. | Đưa Xayah vào sân càng sớm càng tốt để bắt đầu tích sát thương cho Wukong và tích vàng lợi tức để mở khóa Janna. Nếu rất dư dả, bạn có thể mở khóa Alune sớm ở cấp 7. | worklist.json |
| 58 | comp-stage | Level to 8 and roll until you have Xayah 2 + Wukong 2 then push 9. If the lobby is very high cap, take Scroll of Prayer to be safe. | Lên cấp 8 và roll cho đến khi có Xayah 2 sao cùng Wukong 2 sao, sau đó lên cấp 9. Nếu lobby có trần sức mạnh rất cao, hãy chọn Scroll of Prayer để an toàn hơn. | worklist.json |
| 59 | comp-tips | Best with True Damage start so you can begin getting extra resources. Position Kennen on same side as enemy carry. If you can't get a big True Damage cash out, look for 60 cashouts for duplicators. | Mạnh nhất khi khởi đầu bằng True Damage để bắt đầu nhận thêm tài nguyên. Xếp Kennen cùng phía với chủ lực địch. Nếu không thể đạt mốc cash out True Damage lớn, hãy nhắm các mốc cash out 60 để lấy Máy Nhân Bản. | worklist.json |
| 60 | comp-stage | Slam items on Kennen for win streak on A-Side True Damage. Don't spend any gold into EXP. If you need to lose streak, play B-side True Damage instead. | Ghép sớm trang bị cho Kennen để giữ chuỗi thắng ở nhánh A-Side True Damage. Không dùng vàng để mua EXP. Nếu cần đánh chuỗi thua, hãy chơi nhánh B-Side True Damage. | worklist.json |
| 61 | comp-stage | Slow roll above 50g on level 5 for Kennen 3 then push levels. You may want to do a smaller cash out for gold / dupes. | Slow roll trên 50 vàng ở cấp 5 để tìm Kennen 3 sao rồi tiếp tục lên cấp. Bạn có thể cân nhắc cash out nhỏ hơn để lấy vàng/Máy Nhân Bản. | worklist.json |
| 62 | comp-stage | Rush 6 Bodyguards as your default level 8 board. Akali ideally caps your board. If you get to 9, look for Vi / EDM. | Hướng đến 6 Bodyguard làm khung mặc định ở cấp 8. Akali là lựa chọn lý tưởng để hoàn thiện đội hình. Nếu lên được cấp 9, hãy tìm Vi/EDM. | worklist.json |
| 63 | comp-tips | Only Recommended with Hearthsteel Emblem. Bias Alune + Yone. Swap Yone Bias to Aphelios 2 lategame if you have items for him. | Chỉ khuyến nghị chơi khi có Ấn Heartsteel. Ưu tiên Alune và Yone. Về cuối trận, nếu có trang bị phù hợp cho Aphelios, hãy chuyển ưu tiên từ Yone sang Aphelios 2 sao. | worklist.json |
| 64 | comp-playstyle | Fast 8 · Sett carry | Fast 8 · Sett chủ lực | worklist.json |
| 65 | comp-stage | Play around a win streak Hearsteel opener with Kayn / Ezreal holding items. Slam all items -- this comp can pretty much use everything. | Xoay quanh khung Heartsteel đầu game có khả năng giữ chuỗi thắng, dùng Kayn/Ezreal làm tướng giữ trang bị. Ghép sớm mọi trang bị có thể dùng được — đội hình này tận dụng được gần như tất cả. | worklist.json |
| 66 | comp-stage | Flex in other frontline traits such as Frontman and Bodyguards while pushing levels. If ahead, you can unlock Alune early on 7. | Trong quá trình lên cấp, linh hoạt bổ sung các tộc/hệ tuyến trước khác như Frontman và Bodyguard. Nếu đang có lợi thế, bạn có thể mở khóa Alune sớm ở cấp 7. | worklist.json |
| 67 | comp-stage | Level to 8 and roll for Yone 2 / Alune 2 to unlock Aphelios. | Lên cấp 8 và roll tìm Yone 2 sao cùng Alune 2 sao để mở khóa Aphelios. | worklist.json |
| 68 | comp-tips | Can also tank Ekko + Braum instead of Ksante + Kennen. If you can't get Akali, look for Yasuo + Yone instead. | Bạn cũng có thể dùng Ekko và Braum làm tank thay cho K'Sante và Kennen. Nếu không tìm được Akali, hãy tìm Yasuo và Yone thay thế. | worklist.json |
| 69 | comp-playstyle | Reroll · Senna carry | Reroll · Senna chủ lực | worklist.json |
| 70 | comp-stage | Get 3 True Damage online ASAP. It's better to A-side win streak but you can also play for B-side lose streak if you have no slams / upgrades. | Kích hoạt 3 True Damage càng sớm càng tốt. Tốt nhất nên đánh chuỗi thắng ở nhánh A-Side, nhưng bạn cũng có thể chọn chuỗi thua ở nhánh B-Side nếu chưa có trang bị ghép sớm hoặc tướng nâng cấp. | worklist.json |
| 71 | comp-stage | If A-Side, maintain win streak and play standard. If you are lose streaking heavily, level to 7 at 3-5 and roll for upgrades. Then cash out and flip to A-side. | Nếu chơi A-Side, hãy duy trì chuỗi thắng và vận hành như bình thường. Nếu đang thua liên tục, lên cấp 7 ở vòng 3-5 và roll tìm nâng cấp. Sau đó cash out rồi chuyển sang A-Side. | worklist.json |
| 72 | comp-stage | Aim to have Senna 2 with upgraded tank 2* latest by 4-1. Cash out ASAP, everyone wants to be strong now. You can chase more 3* or level for 5 costs. | Cố gắng có Senna 2 sao cùng một tướng chống chịu 2 sao đã nâng cấp chậm nhất vào vòng 4-1. Cash out càng sớm càng tốt vì đây là lúc mọi người chơi đều cần tăng sức mạnh. Sau đó có thể tiếp tục tìm thêm tướng 3 sao hoặc lên cấp để bổ sung tướng 5 vàng. | worklist.json |
| 73 | comp-tips | Seraphine is optional carry but she can accelerate your econ heavily. Tristana 3 / Swain 3 is nice to have but luxury. End game, transfer utility items (Void Staff / Morello / Red Buff) to Teemo and carry Seraphine 3 with pure AP items. | Seraphine là chủ lực phụ không bắt buộc, nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Tristana 3 sao/Swain 3 sao là những nâng cấp tốt nhưng không thiết yếu. Cuối trận, chuyển các trang bị hỗ trợ (Void Staff/Morello/Red Buff) sang Teemo và dồn trang bị SMPT thuần cho Seraphine 3 sao làm chủ lực. | worklist.json |
| 74 | comp-playstyle | Reroll · Ziggs carry | Reroll · Ziggs chủ lực | worklist.json |
| 75 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Always field max Hyperpop to generate hype. Slam Ziggs / Kobuko items. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Luôn triển khai số lượng Hyperpop tối đa để tạo Hype. Ghép trang bị cho Ziggs/Kobuko. | worklist.json |
| 76 | comp-stage | Slow roll above 50g on level 5 for Ziggs, Kobuko, Seraphine, and Lulu. Finish 3 items Ziggs and Kobuko. | Slow roll trên 50 vàng ở cấp 5 để tìm Ziggs, Kobuko, Seraphine và Lulu. Hoàn thiện 3 món trang bị cho cả Ziggs và Kobuko. | worklist.json |
| 77 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Level up for Choreographer or Arcanist. Teemo 2 with items caps your board. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Lên cấp để thêm Choreographer hoặc Arcanist. Teemo 2 sao có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 78 | comp-tips | Leona is flex. Gwen's Shroud gets max value if you clump, but greed it less if facing big AOE spells. Annie provides free anti-heal, but its not very reliable late game. | Leona là vị trí linh hoạt. Gwen's Shroud đạt hiệu quả tối đa khi xếp đội hình cụm lại, nhưng đừng quá tham giữ vị trí này nếu gặp đối thủ có kỹ năng diện rộng mạnh. Annie có sẵn hiệu ứng giảm hồi máu, nhưng về cuối trận hiệu quả không ổn định. | worklist.json |
| 79 | comp-playstyle | Fast 8 · Gwen carry | Fast 8 · Gwen chủ lực | worklist.json |
| 80 | comp-stage | Open with upgraded Ionic Spark and slam items on Yunara for Jinx.  If you have Rageblade, prioritize 2 Frontman on 4 -> 2 Swiftstriker on 5. | Khởi đầu với các tướng Ionic Spark đã nâng cấp và ghép trang bị cho Yunara để giữ đồ cho Jinx. Nếu có Cuồng Đao Guinsoo, ưu tiên kích hoạt 2 Frontman ở cấp 4 rồi 2 Swiftstriker ở cấp 5. | worklist.json |
| 81 | comp-stage | If you are far ahead, you can level to 7 early to unlock Jinx. You can also go for 7 Ionic Spark on level 7 to get consumables. | Nếu đang có lợi thế lớn, bạn có thể lên cấp 7 sớm để mở khóa Jinx. Ngoài ra, có thể hướng đến 7 Ionic Spark ở cấp 7 để nhận thêm vật phẩm tiêu hao. | worklist.json |
| 82 | comp-stage | Level to 8 and look for Jinx 2 and Shyvana 2. Aurora holds items until you unlock Gwen. Cap the board with Miss Fortune on 9. | Lên cấp 8 và tìm Jinx 2 sao cùng Shyvana 2 sao. Aurora giữ trang bị cho đến khi bạn mở khóa Gwen. Hoàn thiện đội hình bằng Miss Fortune ở cấp 9. | worklist.json |
| 83 | comp-tips | Jazz emblem not necessary, but it is quite strong. ILLBEATS should be even split of AP / HP. Main carries are Mel / Yuumi (AP) + Jinx (AD) > Leftover items on Smeech (AD). | Ấn Jazz không bắt buộc nhưng khá mạnh. Với ILLBEATS, hãy chia đều giữa SMPT và Máu. Các chủ lực chính là Mel/Yuumi (SMPT) và Jinx (STVL); trang bị STVL còn dư có thể đưa cho Smeech. | worklist.json |
| 84 | comp-playstyle | Fast 8 · Jinx carry | Fast 8 · Jinx chủ lực | worklist.json |
| 85 | comp-stage | Look for any upgraded AP opener and play for win streak. Example shown: Zoe can hold items. Outside of Blue Buff don't overgreed for BIS. | Tìm bất kỳ đội hình AP đầu game nào có tướng đã nâng cấp và hướng đến chuỗi thắng. Ví dụ trong hình: Zoe có thể giữ trang bị. Ngoài Bùa Xanh, đừng quá cố chấp chờ đủ bộ BIS. | worklist.json |
| 86 | comp-stage | Flex in more Arcanists and frontline. Focus heavily on econ and items. Finish your Mel and tank items. | Linh hoạt bổ sung thêm Arcanist và tướng chống chịu tuyến trước. Tập trung cao độ vào việc tích vàng và ghép trang bị. Hoàn thiện trang bị cho Mel và dàn tank. | worklist.json |
| 87 | comp-stage | Level and roll for Jinx 2 and upgraded frontline. Play around whoever you upgrade first between Yuumi / Mel. Once stable, go 9 for 5 costs. | Lên cấp và roll tìm Jinx 2 sao cùng dàn chống chịu đã nâng cấp. Xây dựng đội hình xoay quanh Yuumi hoặc Mel, tùy tướng nào được nâng cấp trước. Khi đội hình đã ổn định, lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 88 | comp-tips | Play any Heartsteel to unlock Smeech. Items on Locke are important | Dùng bất kỳ tướng Heartsteel nào để mở khóa Smeech. Trang bị dành cho Locke rất quan trọng. | worklist.json |
| 89 | comp-playstyle | Fast 8 · Kayle carry | Fast 8 · Kayle chủ lực | worklist.json |
| 90 | comp-stage | Open with any win streak AP opener. You will need lots of gold and tempo because this is a psuedo fast 9 comp. Slam Kayle items. | Khởi đầu bằng bất kỳ đội hình AP nào có khả năng giữ chuỗi thắng. Bạn sẽ cần rất nhiều vàng và tempo vì đây là đội hình theo hướng Fast 9 nhưng không hoàn toàn theo lối Fast 9 truyền thống. Ghép sớm trang bị cho Kayle. | worklist.json |
| 91 | comp-stage | Keep prioritizing win streak and fielding strongest board. Unlock Kayle early if you are ahead. Hold Jazz units on the bench as you push levels. | Tiếp tục ưu tiên giữ chuỗi thắng và triển khai đội hình mạnh nhất có thể. Nếu đang có lợi thế, hãy mở khóa Kayle sớm. Trong lúc lên cấp, giữ các tướng Jazz trên hàng chờ để chuẩn bị cho giai đoạn sau. | worklist.json |
| 92 | comp-stage | Fast 8 and look for Kayle 2 with upgraded frontline. Once stable enough, start saving and pushing 9 to get to Smeech. | Fast 8 và roll tìm Kayle 2 sao cùng dàn chống chịu tuyến trước đã nâng cấp. Khi đội hình đủ ổn định, bắt đầu tích vàng và lên cấp 9 để hướng đến Smeech. | worklist.json |
| 93 | comp-tips | Hold onto an Ezreal and Lucian to unlock Smeech. Yone only goes in after you unlock Smeech. Rell 2 is the end game tank but you may want to tank Swain 2 / Galio 2 until you get upgrades. If you are poor, consider an econ augment late to unlock Pyke. | Giữ lại Ezreal và Lucian để mở khóa Smeech. Chỉ đưa Yone vào sân sau khi đã mở khóa Smeech. Rell 2 sao là tank cuối trận, nhưng trong lúc chờ nâng cấp, bạn có thể dùng Swain 2 sao/Galio 2 sao làm chống chịu. Nếu đang thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 94 | comp-playstyle | Fast 8 · Vayne carry | Fast 8 · Vayne chủ lực | worklist.json |
| 95 | comp-stage | Open with a strong AD opener, preferably around Gnar Juggernauts. Slam generic AD items and Tank items for a win streak. | Khởi đầu bằng đội hình STVL mạnh, tốt nhất là xoay quanh Gnar và các Juggernaut. Ghép sớm các trang bị STVL đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 96 | comp-stage | Ideally start holding more Juggernauts to pair with the either Pentakill opener. If ahead, unlock level to 7 early to unlock Vayne. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Pentakill đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Vayne. | worklist.json |
| 97 | comp-stage | Unlock Pyke + Vlad + roll for Vayne 2 on level 8. You can push levels once you upgrade Vayne + frontline. Leftover AP on Vlad, AD on Pyke | Mở khóa Pyke và Vlad, đồng thời roll tìm Vayne 2 sao ở cấp 8. Bạn có thể tiếp tục lên cấp sau khi nâng cấp được Vayne và dàn chống chịu. Đồ SMPT còn dư cho Vlad, đồ STVL còn dư cho Pyke. | worklist.json |
| 98 | comp-tips | Position open in the center for Zoe to snipe the enemy carry unit. Mel / Vlad can flex in if you have emblems or extra team spot. Can also flex in other emblems like Beach Pop or Arcanist. | Để trống vị trí ở giữa hàng sau để Zoe có thể nhắm vào chủ lực địch. Có thể linh hoạt thêm Mel/Vlad nếu có Ấn hoặc còn vị trí trong đội hình. Các Ấn khác như Beach Pop hoặc Arcanist cũng có thể sử dụng. | worklist.json |
| 99 | comp-playstyle | Reroll · Karthus carry | Reroll · Karthus chủ lực | worklist.json |
| 100 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. You can temporarily carry other Arcanists like Zoe until you get Karthus 2. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Tạm thời có thể dùng các Arcanist khác như Zoe làm chủ lực cho đến khi tìm được Karthus 2 sao. | worklist.json |
| 101 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Level up for 6 Juggernauts, Beach Pop, or more Arcanists as needed. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Tùy tình hình, lên cấp để đạt 6 Juggernaut, thêm Beach Pop hoặc bổ sung Arcanist. | worklist.json |
| 102 | comp-tips | Composition is flexible as long as you get to the upgraded Juggernaut frontline. If you have AP items but no Rageblade, can consider pivoting to Arcanists (Mel + Vlad). Juggernaut emblem is best on a carry. | Đội hình khá linh hoạt, miễn là bạn nâng cấp được dàn Juggernaut tuyến trước. Nếu có trang bị SMPT nhưng không có Cuồng Đao Guinsoo, có thể cân nhắc chuyển sang Arcanist (Mel + Vlad). Ấn Juggernaut tốt nhất nên đưa cho một tướng chủ lực. | worklist.json |
| 103 | comp-playstyle | Fast 8 · Karthus carry | Fast 8 · Karthus chủ lực | worklist.json |
| 104 | comp-stage | Open with a strong AP opener, preferably around Juggernauts. Slam generic AP items and Tank items for a win streak. | Khởi đầu bằng đội hình AP mạnh, tốt nhất là xoay quanh các Juggernaut. Ghép sớm trang bị SMPT đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 105 | comp-stage | Ideally start holding more Juggernauts to pair with the either Pentakill or Beach Pop opener. If ahead, unlock level to 7 early to unlock Kayle and Zac. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Pentakill hoặc Beach Pop đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Kayle và Zac. | worklist.json |
| 106 | comp-stage | Level and roll for 6 Juggernauts + Kayle and a duo-carry. You can push 9 when you hit upgraded item holders. Leftover AD items on Vi. | Lên cấp và roll để kích hoạt 6 Juggernaut, đồng thời tìm Kayle và một chủ lực phụ. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Vi. | worklist.json |
| 107 | comp-tips | Items are very flexible so slam anything that make sense. The composition isn't high cap so make sure to play for a strong Stage 3 + 4 to guarantee good placements. If you are poor, consider an econ augment late to unlock Pyke. | Trang bị của đội hình này rất linh hoạt, vì vậy hãy ghép sớm những món hợp lý. Đội hình không có trần sức mạnh quá cao, nên hãy đảm bảo có Giai đoạn 3 và 4 đủ mạnh để đạt thứ hạng tốt. Nếu thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 108 | comp-stage | Level and roll for Vayne 2 and 4 Trickshot. You can push 9 when you hit upgraded item holders. Leftover AD items on Pyke / Draven. | Lên cấp và roll tìm Vayne 2 sao cùng 4 Trickshot. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Pyke/Draven. | worklist.json |
| 109 | comp-tips | Your choice of AP carry is flexible as long as you get to the upgraded Juggernaut frontline. In this example, Yuumi + Taliyah is core, but you can also play Mel + Vlad, TF + Vayne, etc. It may be worth holding an early 5 cost on Stage 3 to unlock Taliyah during PvE rounds. | Bạn có thể chọn chủ lực AP linh hoạt, miễn là nâng cấp được dàn Juggernaut tuyến trước. Trong ví dụ này, Yuumi + Taliyah là bộ đôi cốt lõi, nhưng cũng có thể chơi Mel + Vlad, TF + Vayne, v.v. Có thể giữ một tướng 5 vàng từ sớm ở Giai đoạn 3 để mở khóa Taliyah trong các vòng PvE. | worklist.json |
| 110 | comp-playstyle | Fast 8 · Zac carry | Fast 8 · Zac chủ lực | worklist.json |
| 111 | comp-stage | Open with a strong AP opener, preferably around Juggernauts and Beach Pop. Slam generic AP items and Tank items for a win streak. | Khởi đầu bằng đội hình AP mạnh, tốt nhất là xoay quanh Juggernaut và Beach Pop. Ghép sớm trang bị SMPT đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 112 | comp-stage | Ideally start holding more Juggernauts to pair with the Beach Pop opener. If ahead, unlock level to 7 early to unlock Zac. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Beach Pop đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Zac. | worklist.json |
| 113 | comp-stage | Level and roll for 6 Juggernauts + Yuumi. You can push 9 when you hit upgraded item holders. Leftover AD items on Vi. | Lên cấp và roll để kích hoạt 6 Juggernaut cùng Yuumi. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Vi. | worklist.json |
| 114 | comp-tips | Your duo carry is very flexible since it scales off star level and not unit count. For example, if Kai'Sa 3 -> look for TF / Trickshot. If Evelynn 3 -> add Aurora or Pyke. Rakan and Sona are the mega max cap of the board. | Chủ lực phụ có thể linh hoạt vì sức mạnh tăng theo cấp sao chứ không phụ thuộc số lượng tướng. Ví dụ, nếu Kai'Sa lên 3 sao, hãy bổ sung TF/Trickshot. Nếu Evelynn lên 3 sao, thêm Aurora hoặc Pyke. Rakan và Sona là những lựa chọn giúp đẩy trần sức mạnh đội hình lên cao nhất. | worklist.json |
| 115 | comp-playstyle | Fast 8 · Akali (K/DA) carry | Fast 8 · Akali (K/DA) chủ lực | worklist.json |
| 116 | comp-stage | You can unlock Evelynn on Stage 1 PvE. Open with upgraded K/DA and slam items on Neeko for Ahri. If good K/DA collab, it may be worth fielding for Sona later. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Khởi đầu bằng K/DA đã nâng cấp và ghép trang bị lên Neeko để giữ đồ cho Ahri. Nếu có K/DA Collab phù hợp, có thể cân nhắc đưa vào sân để hướng đến Sona về sau. | worklist.json |
| 117 | comp-stage | Add more K/DA and frontline as you level up. Only chase for a 3* 3 cost if you high roll many copies / have items for them. | Bổ sung thêm K/DA và tướng chống chịu trong quá trình lên cấp. Chỉ theo đuổi tướng 3 vàng 3 sao khi bạn ra được nhiều bản sao hoặc có sẵn trang bị phù hợp. | worklist.json |
| 118 | comp-stage | Level to 8 and roll for Ahri 2, Leona 2, and unlock Akali. If you're not chasing a 3* 3 cost, push 9 for 5 costs. | Lên cấp 8 và roll tìm Ahri 2 sao, Leona 2 sao, đồng thời mở khóa Akali. Nếu không nhắm đến tướng 3 vàng 3 sao, hãy lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 119 | comp-tips | Yone is often fake on this board, so it's okay to drop Viego for strong 5 costs. Make sure to hold Neekos early and unlock Alune before your rolldown. | Yone thường không đáng để giữ trong đội hình này, vì vậy bạn có thể bỏ Viego để thay bằng các tướng 5 vàng mạnh. Hãy nhớ giữ Neeko từ sớm và mở khóa Alune trước khi xả vàng roll. | worklist.json |
| 120 | comp-stage | Add more Prodigies and frontline as you level up. This comp doesn't need any 1 or 2 costs end game so you can slam flexibly and sell them later. | Bổ sung thêm Prodigy và tướng chống chịu trong quá trình lên cấp. Đội hình này không cần tướng 1 hoặc 2 vàng ở cuối trận, vì vậy bạn có thể ghép đồ linh hoạt từ sớm rồi bán các tướng giữ đồ sau. | worklist.json |
| 121 | comp-stage | Level to 8 and roll for Ahri 2, A 2 star frontliner, and Alune 2. Once stable, push 9 for Mundo. Late game drop viego for Nidalee/Rakan. | Lên cấp 8 và roll tìm Ahri 2 sao, một tướng chống chịu tuyến trước 2 sao và Alune 2 sao. Khi đội hình đã ổn định, lên cấp 9 để bổ sung Mundo. Về cuối trận, bỏ Viego để thay bằng Nidalee/Rakan. | worklist.json |
| 122 | comp-tips | Play this board if you hit yuumi copies instead of Mel. Make sure to hold 1star Illaoi and Lucian. You can drop Smeech on 9 if you don't have good items for him after he farms his first emblem for Mundo or Nidalee/Rakan. | Chơi đội hình này nếu bạn tìm được nhiều bản sao Yuumi thay vì Mel. Nhớ giữ Illaoi 1 sao và Lucian trên hàng chờ. Ở cấp 9, bạn có thể bỏ Smeech nếu không có trang bị phù hợp sau khi hắn đã tích lũy được Ấn đầu tiên, rồi thay bằng Mundo hoặc Nidalee/Rakan. | worklist.json |
| 123 | comp-stage | Level to 8 and roll for Ahri 2, A 2 star frontliner and Yuumi 2. Once stable, push 9 for Smeech. | Lên cấp 8 và roll tìm Ahri 2 sao, một tướng chống chịu tuyến trước 2 sao cùng Yuumi 2 sao. Khi đội hình đã ổn định, lên cấp 9 để bổ sung Smeech. | worklist.json |
| 124 | comp-tips | Comp is very item and econ intensive so ideally play when you have early Kai'Sa orb to unlock Eve + slammable items to win streak. Akali with items caps your board. | Đội hình này đòi hỏi rất nhiều trang bị và vàng, vì vậy lý tưởng nhất là chơi khi có Bóng Kai'Sa từ sớm để mở khóa Evelynn, đồng thời có các trang bị có thể ghép sớm để giữ chuỗi thắng. Akali có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 125 | comp-playstyle | Reroll · Kai'Sa carry | Reroll · Kai'Sa chủ lực | worklist.json |
| 126 | comp-stage | You can unlock Evelynn during Stage 1 PvE. Ideally play around a K/DA Kai'Sa win streak and slam your items. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Lý tưởng nhất là xoay quanh Kai'Sa K/DA để giữ chuỗi thắng và ghép sớm trang bị. | worklist.json |
| 127 | comp-stage | Add more K/DA and frontline as you go. You can tank whichever of Gragas or Ekko you upgrade first. Take an item augment if you haven't already. | Bổ sung thêm K/DA và tướng chống chịu trong quá trình vận hành. Có thể dùng Gragas hoặc Ekko làm tank chính, tùy tướng nào được nâng cấp trước. Hãy chọn lõi trang bị nếu trước đó bạn chưa có. | worklist.json |
| 128 | comp-stage | Aim to have Kai'Sa 2 and Evelynn 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 15 K/DA + Akali. | Cố gắng có Kai'Sa 2 sao, Evelynn 2 sao và một tướng chống chịu 2 sao đã nâng cấp chậm nhất ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 15 K/DA và bổ sung Akali. | worklist.json |
| 129 | comp-tips | End game transfer Neeko items onto Evelynn 3. Seraphine is optional carry but she can accelerate your econ heavily. Akali can take leftover items / utility. | Về cuối trận, chuyển trang bị của Neeko sang Evelynn 3 sao. Seraphine là chủ lực phụ không bắt buộc nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Akali có thể sử dụng trang bị còn dư hoặc trang bị hỗ trợ. | worklist.json |
| 130 | comp-playstyle | Reroll · Neeko carry | Reroll · Neeko chủ lực | worklist.json |
| 131 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Slam items on Neeko and Lillia for win streak. Don't spend any gold into EXP. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Ghép sớm trang bị cho Neeko và Lillia để giữ chuỗi thắng. Không dùng vàng để mua EXP. | worklist.json |
| 132 | comp-tips | Positioning shown is to jump on top left enemy carry and combo with Aurora's line ability + Pyke execute. Invert this position for the top right. Prioritize Aurora -> Tank -> Utility on Mel -> Locke takes leftover items. 3x Protector Vow is BIS on Alistar, but it's hard to get. | Cách xếp đội hình trong hình nhằm giúp Locke nhảy vào chủ lực địch ở góc trên bên trái và phối hợp với kỹ năng đường thẳng của Aurora cùng đòn kết liễu của Pyke. Đảo ngược vị trí này nếu chủ lực địch ở góc trên bên phải. Ưu tiên trang bị cho Aurora, sau đó đến tank, trang bị hỗ trợ cho Mel, còn Locke dùng đồ dư. 3 Ấn Hộ Vệ là BIS cho Alistar, nhưng rất khó ghép đủ. | worklist.json |
| 133 | comp-playstyle | Fast 8 · Alistar carry | Fast 8 · Alistar chủ lực | worklist.json |
| 134 | comp-stage | Slam all relevant AP items and play for win streak. Since no one or two cost units are relevant for end game, you can start from any upgraded opener. | Ghép sớm mọi trang bị SMPT phù hợp và đánh để giữ chuỗi thắng. Vì không có tướng 1 hoặc 2 vàng nào cần dùng ở cuối trận, bạn có thể khởi đầu bằng bất kỳ đội hình nào có tướng đã nâng cấp. | worklist.json |
| 135 | comp-stage | Save up gold to unlock Pyke. You can also unlock Alistar on PvE rounds if you can't get an easy vest unlock during player combat. | Tích vàng để mở khóa Pyke. Nếu không thể dễ dàng mở khóa Alistar bằng áo choàng trong giao tranh với người chơi, bạn cũng có thể mở khóa hắn ở các vòng PvE. | worklist.json |
| 136 | comp-stage | Unlock Pyke as the main priority before your Level 8 roll down. You should be stable on upgraded tank + Locke 2 + Aurora 2. Then go 9 for 5 costs. | Ưu tiên mở khóa Pyke trước đợt xả vàng ở cấp 8. Đội hình nên ổn định với tank đã nâng cấp, Locke 2 sao và Aurora 2 sao. Sau đó lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 137 | comp-tips | Play when you have Ziggs 2 opener with AP items because you want to prioritize Lulu items > tank > Ashe items. Lulu buffs = more Ashe DPS. | Nên chơi khi khởi đầu có Ziggs 2 sao cùng trang bị SMPT, vì thứ tự ưu tiên trang bị là Lulu > tank > Ashe. Bùa lợi từ Lulu giúp Ashe gây nhiều sát thương hơn. | worklist.json |
| 138 | comp-playstyle | Reroll · Ashe carry | Reroll · Ashe chủ lực | worklist.json |
| 139 | comp-stage | You can unlock Kobuko / Ashe in Stage 1 PvE. Prioritize Lulu items > tank Ashe items. | Bạn có thể mở khóa Kobuko/Ashe trong vòng PvE ở Giai đoạn 1. Ưu tiên trang bị cho Lulu, sau đó đến tank rồi mới đến Ashe. | worklist.json |
| 140 | comp-stage | Finish your 3* then push levels for more frontline / Beachpop. Leftover carry items on Taliyah. | Hoàn thành các tướng 3 sao rồi lên cấp để bổ sung thêm chống chịu/Beach Pop. Trang bị chủ lực còn dư cho Taliyah. | worklist.json |
| 141 | comp-tips | Pentakill emblem very good to get star levels for Mordekaiser unlock. The Rock unit slots are flexible -> can replace them late game with Choreographers or upgraded 5 costs. | Ấn Pentakill rất hữu ích để đạt cấp sao cần thiết nhằm mở khóa Mordekaiser. Các vị trí Rock có thể linh hoạt, về cuối trận có thể thay bằng Choreographer hoặc các tướng 5 vàng đã nâng cấp. | worklist.json |
| 142 | comp-stage | Open with upgraded Pentakill and slam items on for Kayle. Gnar or Karthus can hold Kayle items. Double Rageblade is not even bad because Mordekaiser wants one later. | Khởi đầu bằng Pentakill đã nâng cấp và ghép trang bị cho Kayle. Gnar hoặc Karthus có thể giữ trang bị hộ Kayle. Dùng hai Cuồng Đao Guinsoo cũng không tệ, vì về sau Mordekaiser cũng cần một món. | worklist.json |
| 143 | comp-stage | Level for more Pentakill and frontline. If you are ahead, you can level to 7 early to unlock Kayle. | Lên cấp để bổ sung thêm Pentakill và tướng chống chịu. Nếu đang có lợi thế, bạn có thể lên cấp 7 sớm để mở khóa Kayle. | worklist.json |
| 144 | comp-stage | Level to 8 and roll for 7 Pentakill to unlock Mordekaiser. Once stable, go 9 for 5 costs / Choreographers. | Lên cấp 8 và roll tìm 7 Pentakill để mở khóa Mordekaiser. Khi đội hình đã ổn định, lên cấp 9 để bổ sung tướng 5 vàng/Choreographer. | worklist.json |
| 145 | comp-tips | Malzahar provides free Shred so Void Staff / Ionic Spark is lower priority. Prodigy emblem is +1 tier in strength. True max cap of the board is Baron Nashor but many games you will end on Managers. You can tank Ekko 3 if Amumu is contested. | Malzahar có sẵn hiệu ứng giảm kháng phép, vì vậy Void Staff/Ionic Spark không còn là ưu tiên cao. Ấn Prodigy giúp tăng một bậc sức mạnh đội hình. Trần sức mạnh tối đa thực sự là Baron Nashor, nhưng nhiều trận bạn sẽ kết thúc với các Manager. Có thể dùng Ekko 3 sao làm tank nếu Amumu bị tranh. | worklist.json |
| 146 | comp-playstyle | Reroll · Malzahar carry | Reroll · Malzahar chủ lực | worklist.json |
| 147 | comp-stage | Ideally play around a Malzahar opener that can win streak. This composition is very Rod hungry so take Rod augments / carousels. | Lý tưởng nhất là xoay quanh Malzahar đầu game có khả năng giữ chuỗi thắng. Đội hình này cần rất nhiều Gậy Quá Khổ, vì vậy hãy ưu tiên lõi hoặc vòng đi chợ có Gậy. | worklist.json |
| 148 | comp-stage | Add more Prodigy and frontline as you go. Finish Malzahar items by end of stage. If you are very rich, you can level to 7 early on 3-5 and roll for upgrades. | Bổ sung thêm Prodigy và tướng chống chịu trong quá trình vận hành. Hoàn thiện trang bị cho Malzahar trước khi kết thúc giai đoạn. Nếu rất dư dả, bạn có thể lên cấp 7 sớm ở vòng 3-5 và roll tìm nâng cấp. | worklist.json |
| 149 | comp-stage | Aim to have Malazahar 2 and upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for Managers or Baron Nashor. | Cố gắng có Malzahar 2 sao và một tướng chống chịu 2 sao đã nâng cấp chậm nhất ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để bổ sung Manager hoặc Baron Nashor. | worklist.json |
| 150 | comp-tips | Always bias Sett. On 5 Heartsteel, bias Ksante > Aphelios. If you need more frontline, keep 2nd Bias on Ksante. Heartsteel emblem is strong for the whole team. | Luôn ưu tiên Sett. Khi đạt 5 Heartsteel, ưu tiên K'Sante hơn Aphelios. Nếu cần thêm chống chịu, đặt ưu tiên thứ hai vào K'Sante. Ấn Heartsteel rất mạnh khi dùng cho toàn đội. | worklist.json |
| 151 | comp-playstyle | Reroll · Sett carry | Reroll · Sett chủ lực | worklist.json |
| 152 | comp-stage | Slam items on Sett for win streak. Don't spend any gold into EXP. Add more Heartsteel and Frontman as you level | Ghép sớm trang bị cho Sett để giữ chuỗi thắng. Không dùng vàng để mua EXP. Khi lên cấp, bổ sung thêm Heartsteel và Frontman. | worklist.json |
| 153 | comp-stage | Slow roll above 50g on level 5 for Sett 3 then push levels. Finish 3 items for Sett then work on tank items. Ezreal can duo carry Aphelios items. | Slow roll trên 50 vàng ở cấp 5 để tìm Sett 3 sao rồi tiếp tục lên cấp. Hoàn thiện 3 món trang bị cho Sett trước, sau đó chuyển sang ghép đồ chống chịu. Ezreal có thể làm chủ lực phụ và dùng trang bị của Aphelios. | worklist.json |
| 154 | comp-stage | Rush 7 Heartsteel + Manager as your default level 8 board. Extra items go on Aphelios. Give leftover AP on Alune. | Hướng đến 7 Heartsteel + Manager làm khung mặc định ở cấp 8. Trang bị còn dư cho Aphelios. Đồ SMPT còn dư cho Alune. | worklist.json |
| 155 | comp-tips | Ideally play win streak True Damage and flip to B-side lose streak when the lobby spikes. But you can also start lose streak if needed. Can also primary tank Illaoi 3. | Lý tưởng nhất là đánh chuỗi thắng với True Damage rồi chuyển sang chuỗi thua ở nhánh B-Side khi lobby tăng sức mạnh. Tuy nhiên, bạn cũng có thể bắt đầu bằng chuỗi thua nếu cần. Illaoi 3 sao cũng có thể làm tank chính. | worklist.json |
| 156 | comp-playstyle | Reroll · Qiyana carry | Reroll · Qiyana chủ lực | worklist.json |
| 157 | comp-stage | You can unlock Evelynn in Stage 1 PvE. If you have early slams and upgrades, play A-side win streak. Otherwise, lose streak on B-side. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Nếu có trang bị ghép sớm và tướng nâng cấp, hãy đánh chuỗi thắng ở nhánh A-Side. Nếu không, chuyển sang chuỗi thua ở nhánh B-Side. | worklist.json |
| 158 | comp-stage | Cash out a big True Damage reward (400+) and finish your 3*. Push levels for more frontline / Renegades. Akali caps your board. | Cash out phần thưởng True Damage lớn (400+) và hoàn thành các tướng 3 sao. Tiếp tục lên cấp để bổ sung chống chịu/Renegade. Akali sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 159 | comp-tips | Early game you can use the Rock summon as a psuedo tank, but late game consider him a melee carry. Strongly consider taking an econ augment to unlock Pyke. Cut Varus > Camille if you have Rock Emblem(s). End game drop down to 3/5 Rock for 5 cost value. | Đầu game có thể dùng Rock triệu hồi làm tướng chống chịu tạm thời, nhưng về cuối trận hãy cân nhắc dùng hắn như một chủ lực cận chiến. Rất nên chọn lõi kinh tế để mở khóa Pyke. Nếu có Ấn Rock, hãy bỏ Varus trước Camille. Cuối trận giảm xuống 3/5 Rock để dành chỗ cho các tướng 5 vàng mạnh. | worklist.json |
| 160 | comp-stage | Open with upgraded Rock and slam items on Varus for Jinx. You can prioritize Vayne items a little more because Infernal is a psuedo tank early. | Khởi đầu bằng Rock đã nâng cấp và ghép trang bị lên Varus để giữ đồ cho Jinx. Có thể ưu tiên trang bị cho Vayne hơn một chút vì Infernal đóng vai trò như một tướng chống chịu tạm thời ở đầu game. | worklist.json |
| 161 | comp-stage | Level for more Rock and frontline. Don't be in a rush to unlock Vayne because you need heavy econ for Pyke. | Lên cấp để bổ sung thêm Rock và tướng chống chịu. Đừng vội mở khóa Vayne vì bạn cần tích lũy rất nhiều vàng để mở khóa Pyke. | worklist.json |
| 162 | comp-stage | Unlock Vayne and Pyke. Roll hard on level 8 to upgrade Vayne and get 7 Rock online. Then go 9 for 5 costs. | Mở khóa Vayne và Pyke. Roll mạnh ở cấp 8 để nâng cấp Vayne và kích hoạt 7 Rock. Sau đó lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 163 | comp-tips | Comp is good with lots of artifacts. Make sure Amumu has no adjacent allies for Emo. Consider Dropping 6 slayer on level 7 if you highroll an econ generating 5 cost like MF/TF. | Đội hình này mạnh khi có nhiều trang bị Tạo Tác. Đảm bảo Amumu không có đồng minh đứng cạnh để tận dụng Emo. Cân nhắc bỏ mốc 6 Slayer ở cấp 7 nếu bạn ra sớm tướng 5 vàng tạo vàng như MF/TF. | worklist.json |
| 164 | comp-playstyle | Reroll · Amumu carry | Reroll · Amumu chủ lực | worklist.json |
| 165 | comp-stage | Ideally play around a Viego opener that can win streak to scale his swords. This composition is very Sword hungry so take Sword augments / carousels. | Lý tưởng nhất là xoay quanh Viego đầu game có khả năng giữ chuỗi thắng để tích lũy sức mạnh cho kiếm của hắn. Đội hình này cần rất nhiều Kiếm B.F., vì vậy hãy ưu tiên lõi hoặc vòng đi chợ có Kiếm. | worklist.json |
| 166 | comp-stage | Add more Slayer and frontline as you go. Try to focus on itemizing 1 of Viego / Briar first + tank before working on the other carry. | Bổ sung thêm Slayer và tướng chống chịu trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Viego/Briar trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 167 | comp-stage | Aim to have Viego 2, Briar 2, and Amumu 2* by 4-1. Then econ up and slow roll for 3*. | Cố gắng có Viego 2 sao, Briar 2 sao và Amumu 2 sao ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. | worklist.json |
| 168 | comp-tips | Best with Swiftstriker emblem on Graves. Leftover AD on Pyke. Leftover AP on Aurora. Econ augment is helpful to reach Pyke unlock condition. | Mạnh nhất khi có Ấn Swiftstriker cho Graves. Đồ STVL còn dư cho Pyke, đồ SMPT còn dư cho Aurora. Lõi kinh tế sẽ giúp đạt điều kiện mở khóa Pyke dễ hơn. | worklist.json |
| 169 | comp-stage | Play around any upgraded melee Fighter / Assassin opener that can win streak. Early Beach Pop is not important since no one holds Graves items. | Xoay quanh bất kỳ đội hình khởi đầu nào có tướng Đấu Sĩ/Sát Thủ cận chiến đã nâng cấp và có thể giữ chuỗi thắng. Beach Pop đầu game không quan trọng vì không có tướng nào giữ trang bị của Graves. | worklist.json |
| 170 | comp-stage | Level for more Juggernauts and Renegades. If ahead, you can push 7 early to unlock Zac. However, be mindful of your econ for Pyke. | Lên cấp để bổ sung thêm Juggernaut và Renegade. Nếu đang có lợi thế, bạn có thể lên cấp 7 sớm để mở khóa Zac. Tuy nhiên, hãy chú ý giữ đủ vàng để mở khóa Pyke. | worklist.json |
| 171 | comp-stage | Level to 8 and roll down for Graves 2 and a 4-cost Juggernaut tank upgrade. If you don't have Pyke unlocked, play any Renegade instead. | Lên cấp 8 và xả vàng tìm Graves 2 sao cùng một tướng tank Juggernaut 4 vàng đã nâng cấp. Nếu chưa mở khóa Pyke, hãy dùng bất kỳ Renegade nào thay thế. | worklist.json |
| 172 | comp-tips | Annie loses her anti-heal properties when played as the carry. The longer Annie can ride Tibbers, the better. Gwen's Shroud gets max value if you clump, but greed it less if facing big AOE spells. | Annie mất hiệu ứng giảm hồi máu khi được chơi làm chủ lực. Annie có thể cưỡi Tibbers càng lâu thì càng tốt. Gwen's Shroud đạt hiệu quả tối đa khi xếp đội hình cụm lại, nhưng đừng quá tham giữ vị trí này nếu gặp đối thủ có kỹ năng diện rộng mạnh. | worklist.json |
| 173 | comp-playstyle | Reroll · Annie carry | Reroll · Annie chủ lực | worklist.json |
| 174 | comp-stage | Slam items on Annie for win streak. Don't spend any gold into EXP. Add more Ionic Spark and Annie traits as you level. | Ghép sớm trang bị cho Annie để giữ chuỗi thắng. Không dùng vàng để mua EXP. Khi lên cấp, bổ sung thêm Ionic Spark và các tộc/hệ của Annie. | worklist.json |
| 175 | comp-stage | Level to 6 and roll for 2* Annie with 5 Ionic Spark. Econ back up to 50g and slow roll for 3*. | Lên cấp 6 và roll tìm Annie 2 sao cùng 5 Ionic Spark. Sau đó tích vàng trở lại mốc 50 và slow roll để tìm Annie 3 sao. | worklist.json |
| 176 | comp-stage | Finish your 3* then push levels for 7 Ionic Spark to start scaling stats. If you can't get Tibbers 3, prioritize Shyvana tank instead. | Hoàn thành Annie 3 sao rồi tiếp tục lên cấp để đạt 7 Ionic Spark và bắt đầu gia tăng chỉ số. Nếu không thể lên Tibbers 3 sao, hãy ưu tiên Shyvana làm tank. | worklist.json |
| 177 | comp-tips | Keep the Decibel levels balanced between AD / HP because there are diminishing returns maxing either stat. If you can't get 4 Trickshot, flex in Choreographers. Twisted Fate gives free anti-heal but if you can't reach him build your own anti-heal item. | Giữ cân bằng chỉ số Decibel giữa STVL và Máu vì hiệu quả tăng thêm sẽ giảm dần nếu dồn tối đa vào một chỉ số. Nếu không thể đạt 4 Trickshot, hãy linh hoạt bổ sung Choreographer. Twisted Fate có sẵn hiệu ứng giảm hồi máu, nhưng nếu không thể đưa hắn vào đội hình thì hãy tự ghép trang bị giảm hồi máu. | worklist.json |
| 178 | comp-playstyle | Reroll · Viego carry | Reroll · Viego chủ lực | worklist.json |
| 179 | comp-stage | Add more Trickshot and frontline as you go. Try to focus on itemizing 1 of Draven / Viego first + tank before working on the other carry. | Bổ sung thêm Trickshot và tướng chống chịu trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Draven/Viego trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 180 | comp-stage | Aim to have Viego 2 and Draven 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 4 Trickshot and Choreographer. | Cố gắng có Viego 2 sao, Draven 2 sao và một tướng chống chịu 2 sao đã nâng cấp ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 4 Trickshot và Choreographer. | worklist.json |
| 181 | comp-tips | Pyke slot is flexible. Always aim to play 4 Trickshot late game. The composition isn't high cap so make sure to play for a strong Stage 3 + 4 to guarantee good placements. If you are poor, consider an econ augment late to unlock Pyke. | Vị trí Pyke có thể linh hoạt. Luôn hướng đến 4 Trickshot ở cuối trận. Đội hình này không có trần sức mạnh quá cao, vì vậy hãy đảm bảo Giai đoạn 3 và 4 đủ mạnh để đạt thứ hạng tốt. Nếu thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 182 | comp-tips | Keep the Decibel levels balanced between AD / HP because there are diminishing returns maxing either stat. K/DA unit slos are flexible -> Can flex in more Juggernauts or flexible tanks like Amumu + Alistar. Twisted Fate gives free anti-heal but if you can't reach him, build your own anti-heal item. | Giữ cân bằng chỉ số Decibel giữa STVL và Máu vì hiệu quả tăng thêm sẽ giảm dần nếu dồn tối đa vào một chỉ số. Các vị trí K/DA có thể linh hoạt — có thể thay bằng Juggernaut hoặc các tank linh hoạt như Amumu + Alistar. Twisted Fate có sẵn hiệu ứng giảm hồi máu, nhưng nếu không thể đưa hắn vào đội hình thì hãy tự ghép trang bị giảm hồi máu. | worklist.json |
| 183 | comp-playstyle | Reroll · Draven carry | Reroll · Draven chủ lực | worklist.json |
| 184 | comp-stage | Gnar 2 is a good opener with Rageblade + Trickshot. Slam every item for Draven / Kai'Sa and aim for a win streak. | Gnar 2 sao là khởi đầu tốt với Cuồng Đao Guinsoo và Trickshot. Ghép sớm mọi trang bị cho Draven/Kai'Sa và hướng đến chuỗi thắng. | worklist.json |
| 185 | comp-stage | Add more Trickshot and Juggernaut frontline as you go. Try to focus on itemizing 1 of Draven / Viego first + tank before working on the other carry. | Bổ sung thêm Trickshot và dàn Juggernaut tuyến trước trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Draven/Viego trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 186 | comp-stage | Aim to have Kai'Sa 2 and Draven 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 4 Trickshot. | Cố gắng có Kai'Sa 2 sao, Draven 2 sao và một tướng chống chịu 2 sao đã nâng cấp ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 4 Trickshot. | worklist.json |
| 187 | comp-tips | Ideally aim for 500+ Cashout, but try to avoid being at true 1 life when doing so. True Damage emblem helps you get to 5 TD early without leveling for Yasuo. | Lý tưởng nhất là nhắm đến mốc Cashout 500+, nhưng tránh để máu tụt xuống đúng 1 khi thực hiện. Ấn True Damage giúp bạn đạt mốc 5 True Damage sớm mà không cần lên cấp để đưa Yasuo vào sân. | worklist.json |
| 188 | comp-playstyle | Fast 8 · Akali (True Damage) carry | Fast 8 · Akali (True Damage) chủ lực | worklist.json |
| 189 | comp-stage | Ideally play win streak True Damage and flip to B-side lose streak when the lobby spikes. But you can also start lose streak if needed. | Lý tưởng nhất là đánh chuỗi thắng với True Damage rồi chuyển sang chuỗi thua ở nhánh B-Side khi lobby tăng sức mạnh. Tuy nhiên, bạn cũng có thể bắt đầu bằng chuỗi thua nếu cần. | worklist.json |
| 190 | comp-stage | If you're win streaking, you can level to 7 early to get Yasuo for 5 True Damage. When you start falling off, swich to B-side lose streak. | Nếu đang giữ chuỗi thắng, bạn có thể lên cấp 7 sớm để đưa Yasuo vào sân và kích hoạt 5 True Damage. Khi đội hình bắt đầu hụt sức mạnh, hãy chuyển sang nhánh B-Side để đánh chuỗi thua. | worklist.json |
