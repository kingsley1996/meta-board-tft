# Bản dịch tiếng Việt — danh sách chuỗi cần dịch

Sinh tự động bởi `scripts/extract-translation-tasks.mjs` — 2026-12-19T17:10:40.058Z

Tổng cộng **1455** chuỗi.
Trong đó **1280** đã có bản tiếng Việt từ dữ liệu hiện có,
còn **175** chuỗi hoặc đoạn nội dung chưa dịch.
Sau khi điền `vi`, chạy lại script để tạo `packages/shared/data/translation-catalog.json`; các trang EN/VI sẽ đọc bản dịch này.

| Nhóm | Tổng | Sẵn có | Cần dịch | Loại |
|---|---|---|---|---|
| `loot` | 978 | 978 | 0 | card-description, card-name, category-heading, cell, column-header, outcome-item, owner-description, owner-name, owner-stage, page-name, page-title, table-group, table-note, table-title |
| `economy` | 229 | 76 | 153 | comp-name, comp-tip, round-plan, strategy-name |
| `tips` | 18 | 18 | 0 | article-list-item, article-paragraph |
| `mechanics` | 28 | 27 | 1 | set-name, topic-title |
| `tft` | 1 | 0 | 1 | set-name |
| `comps` | 201 | 181 | 20 | comp-playstyle, comp-stage, comp-tips |

Cách làm: điền giá trị vào trường `vi` trong `packages/shared/translations/worklist.json`.
Chạy lại `node scripts/extract-translation-tasks.mjs` để cập nhật danh sách; bản dịch đã nhập sẽ được giữ lại.

> Chỉ dịch văn bản tiếng Anh. Giữ nguyên tên tướng, tộc hệ, trang bị,
> nâng cấp, con số và ký hiệu (`2-1`, `4-2`, `Lv.8`, `%`).

## loot (978)

### Đã có sẵn — cần kiểm tra lại (978)

| # | Loại | EN | VI (từ nguồn sẵn có) | Nguồn |
|---|---|---|---|---|
| 1 | page-title | Hyperpop Rewards | Phần Thưởng Hyperpop | worklist.json |
| 2 | page-name | Hyperpop Rewards | Phần Thưởng Hyperpop | worklist.json |
| 3 | table-title | Hyperpop Rewards | Phần Thưởng Hyperpop | worklist.json |
| 4 | column-header | Total Hype | Tổng Hype | worklist.json |
| 5 | column-header | Reward | Phần Thưởng | worklist.json |
| 6 | cell | 1 Gold | 1 Vàng | worklist.json |
| 7 | cell | Tiny Champion Duplicator | Máy Nhân Bản Tướng Nhỏ | worklist.json |
| 8 | cell | 2 Gold | 2 Vàng | worklist.json |
| 9 | cell | 3 Gold | 3 Vàng | worklist.json |
| 10 | cell | Tiny Champion Duplicator + 1 Gold | Máy Nhân Bản Tướng Nhỏ + 1 Vàng | worklist.json |
| 11 | cell | 2–3 copies of 1 of 8 champions | 2–3 bản sao của 1 trong 8 tướng | worklist.json |
| 12 | cell | 2 Gold + ×2 Item Remover | 2 Vàng + ×2 Dụng Cụ Gỡ Trang Bị | worklist.json |
| 13 | cell | Lesser Champion Duplicator | Máy Nhân Bản Tướng Cấp Thấp | worklist.json |
| 14 | cell | Random Item Component | Thành Phần Trang Bị Ngẫu Nhiên | worklist.json |
| 15 | cell | 9 Gold | 9 Vàng | worklist.json |
| 16 | cell | 1 of 5 champions | 1 trong 5 tướng | worklist.json |
| 17 | cell | 3 Gold + Component Anvil | 3 Vàng + Đe Linh Kiện | worklist.json |
| 18 | cell | 1 of 5 champions + 1 of 8 champions | 1 trong 5 tướng + 1 trong 8 tướng | worklist.json |
| 19 | cell | ×2 Random Item Component | ×2 Thành Phần Trang Bị Ngẫu Nhiên | worklist.json |
| 20 | cell | 1 of 5 | 1 trong 5 | worklist.json |
| 21 | cell | ×2 1 of 8 champions | ×2 1 trong 8 tướng | worklist.json |
| 22 | cell | Artifact Item Anvil | Đe Trang Bị Tạo Tác | worklist.json |
| 23 | cell | 50 Gold | 50 Vàng | worklist.json |
| 24 | cell | Convert All Items to Radiant + 80 Gold + ×2 Tacticians Crown | Chuyển Toàn Bộ Trang Bị Thành Ánh Sáng + 80 Vàng + ×2 Vương Miện Chiến Thuật | worklist.json |
| 25 | page-title | True Damage Rewards | Phần Thưởng True Damage | worklist.json |
| 26 | page-name | True Damage Rewards | Phần Thưởng True Damage | worklist.json |
| 27 | owner-name | True Damage Rewards | Phần Thưởng True Damage | worklist.json |
| 28 | table-title | 0–29 Bling | 0–29 Hào Nhoáng | worklist.json |
| 29 | outcome-item | Item Remover | Dụng Cụ Gỡ Trang Bị | worklist.json |
| 30 | outcome-item | Reforger | Búa Rèn Lại | worklist.json |
| 31 | table-title | 30–59 Bling | 30–59 Hào Nhoáng | worklist.json |
| 32 | outcome-item | 2 Gold | 2 Vàng | worklist.json |
| 33 | outcome-item | 2 Cost | Tướng 2 Vàng | worklist.json |
| 34 | outcome-item | Qiyana | Qiyana | tft.json |
| 35 | table-title | 60–99 Bling | 60–99 Hào Nhoáng | worklist.json |
| 36 | outcome-item | 3 Cost | Tướng 3 Vàng | worklist.json |
| 37 | outcome-item | 5 Gold | 5 Vàng | worklist.json |
| 38 | outcome-item | Lesser Champion Duplicator | Máy Nhân Bản Tướng Cấp Thấp | worklist.json |
| 39 | table-title | 100–149 Bling | 100–149 Hào Nhoáng | worklist.json |
| 40 | outcome-item | Random Item Component | Thành Phần Trang Bị Ngẫu Nhiên | worklist.json |
| 41 | outcome-item | 9 Gold | 9 Vàng | worklist.json |
| 42 | outcome-item | 3 Gold | 3 Vàng | worklist.json |
| 43 | outcome-item | 3 Cost ×2 (True Damage) | Tướng 3 Vàng ×2 (True Damage) | worklist.json |
| 44 | table-title | 150–224 Bling | 150–224 Hào Nhoáng | worklist.json |
| 45 | outcome-item | 6 Gold | 6 Vàng | worklist.json |
| 46 | outcome-item | 4 Gold | 4 Vàng | worklist.json |
| 47 | outcome-item | Ekko | Ekko | tft.json |
| 48 | table-title | 225–299 Bling | 225–299 Hào Nhoáng | worklist.json |
| 49 | outcome-item | Random Emblem | Ấn ngẫu nhiên | worklist.json |
| 50 | outcome-item | 4 Cost | Tướng 4 Vàng | worklist.json |
| 51 | outcome-item | 12 Gold | 12 Vàng | worklist.json |
| 52 | table-title | 300–399 Bling | 300–399 Hào Nhoáng | worklist.json |
| 53 | outcome-item | 10 Gold | 10 Vàng | worklist.json |
| 54 | outcome-item | 1 Gold | 1 Vàng | worklist.json |
| 55 | outcome-item | Random Completed Item | Trang Bị Hoàn Chỉnh Ngẫu Nhiên | worklist.json |
| 56 | outcome-item | True Damage Emblem | Ấn True Damage | tft.json |
| 57 | table-title | 400–499 Bling | 400–499 Hào Nhoáng | worklist.json |
| 58 | outcome-item | 8 Gold | 8 Vàng | worklist.json |
| 59 | outcome-item | Lucky Item Chest | Rương Trang Bị May Mắn | worklist.json |
| 60 | outcome-item | Random Completed Item (incl. Emblems) | Trang Bị Hoàn Chỉnh Ngẫu Nhiên (kể cả Ấn) | worklist.json |
| 61 | outcome-item | Spatula | Siêu Xẻng | worklist.json |
| 62 | outcome-item | Frying Pan | Chảo Vàng | tft.json |
| 63 | outcome-item | 15 Gold | 15 Vàng | worklist.json |
| 64 | outcome-item | 5 Cost | Tướng 5 Vàng | worklist.json |
| 65 | outcome-item | Artifact Item Anvil | Đe Trang Bị Tạo Tác | worklist.json |
| 66 | table-title | 500–599 Bling | 500–599 Hào Nhoáng | worklist.json |
| 67 | outcome-item | 55 Gold | 55 Vàng | worklist.json |
| 68 | outcome-item | Radiant Lucky Item Chest | Rương trang bị may mắn Ánh Sáng | worklist.json |
| 69 | outcome-item | Tacticians Crown | Vương Miện Chiến Thuật | tft.json |
| 70 | outcome-item | Random Radiant Item | Trang bị Ánh Sáng ngẫu nhiên | worklist.json |
| 71 | outcome-item | Completed Item Anvil | Đe Trang Bị Hoàn Chỉnh | worklist.json |
| 72 | table-title | 600–799 Bling | 600–799 Hào Nhoáng | worklist.json |
| 73 | outcome-item | 25 Gold | 25 Vàng | worklist.json |
| 74 | outcome-item | 2-star 5 Cost | Tướng 5 Vàng 2 Sao | worklist.json |
| 75 | outcome-item | Hand Of Justice | Bàn Tay Công Lý | tft.json |
| 76 | outcome-item | Radiant Sterak's Gage | Móng Vuốt Sterak Ánh Sáng | tft.json |
| 77 | outcome-item | 20 Gold | 20 Vàng | worklist.json |
| 78 | outcome-item | Yasuo | Yasuo | tft.json |
| 79 | outcome-item | Yone | Yone | tft.json |
| 80 | outcome-item | Quicksilver | Áo Choàng Thủy Ngân | tft.json |
| 81 | outcome-item | 30 Gold | 30 Vàng | worklist.json |
| 82 | outcome-item | Akali (True Damage) | Akali (True Damage) | tft.json |
| 83 | outcome-item | Radiant Infinity Edge | Vô Cực Kiếm Ánh Sáng | tft.json |
| 84 | table-title | 800–999 Bling | 800–999 Hào Nhoáng | worklist.json |
| 85 | outcome-item | Nunu & Willump | Nunu & Willump | tft.json |
| 86 | outcome-item | Mittens | Găng Đấu Sĩ | tft.json |
| 87 | outcome-item | Talisman of Ascension | Bùa Thăng Hoa | tft.json |
| 88 | outcome-item | 50 Gold | 50 Vàng | worklist.json |
| 89 | outcome-item | Golden Item Remover | Máy Gỡ Trang Bị Vàng | worklist.json |
| 90 | outcome-item | Vi | Vi | tft.json |
| 91 | outcome-item | Radiant Hand of Justice | Bàn Tay Công Lý Ánh Sáng | tft.json |
| 92 | outcome-item | Radiant Edge of Night | Áo Choàng Bóng Tối Ánh Sáng | tft.json |
| 93 | outcome-item | 45 Gold | 45 Vàng | worklist.json |
| 94 | table-title | 1000+ Bling | 1000+ Hào Nhoáng | worklist.json |
| 95 | outcome-item | 100 Gold | 100 Vàng | worklist.json |
| 96 | outcome-item | Champion Duplicator | Máy Nhân Bản Tướng | worklist.json |
| 97 | outcome-item | Random Tactician's Item | Trang Bị Chiến Thuật Ngẫu Nhiên | worklist.json |
| 98 | outcome-item | 1 of 19 champions | 1 trong 19 tướng | worklist.json |
| 99 | outcome-item | Radiant Blue Buff | Bùa Xanh Ánh Sáng | tft.json |
| 100 | table-title | How Bling Builds Up | Cách Tích Lũy Hào Nhoáng | worklist.json |
| 101 | column-header | When | Khi | worklist.json |
| 102 | column-header | Bling | Hào Nhoáng | worklist.json |
| 103 | cell | A-Side | A-Side | worklist.json |
| 104 | cell | Win a player combat | Thắng một trận đấu với người chơi | worklist.json |
| 105 | cell | An enemy champion dies in player combat | Một tướng địch chết trong trận đấu với người chơi | worklist.json |
| 106 | cell | B-Side | B-Side | worklist.json |
| 107 | cell | Lose a player combat | Thua một trận đấu với người chơi | worklist.json |
| 108 | cell | 26, 30, 34… (+4 per loss) | 26, 30, 34… (+4 mỗi lần thua) | worklist.json |
| 109 | cell | Lose 10 / 10 / 0% and reset the loss count | Mất 10 / 10 / 0% và đặt lại số lần thua | worklist.json |
| 110 | page-title | Ionic Spark Rewards | Phần Thưởng Ionic Spark | worklist.json |
| 111 | page-name | Ionic Spark Rewards | Phần Thưởng Ionic Spark | worklist.json |
| 112 | owner-name | Ionic Spark Rewards | Phần Thưởng Ionic Spark | worklist.json |
| 113 | outcome-item | In every bundle | Trong Mọi Gói | worklist.json |
| 114 | outcome-item | One of these, by bundle | Một Trong Số Này, Theo Gói | worklist.json |
| 115 | outcome-item | Energetic Charm | Bùa Sung Sức | worklist.json |
| 116 | outcome-item | Passion Charm | Bùa Đam Mê | worklist.json |
| 117 | outcome-item | Joyous Charm | Bùa Vui Vẻ | worklist.json |
| 118 | outcome-item | Fearless Charm | Bùa Can Đảm | worklist.json |
| 119 | page-title | Seraphine's Gifts | Quà Tặng Seraphine | worklist.json |
| 120 | page-name | Seraphine's Gifts | Quà Tặng Seraphine | worklist.json |
| 121 | owner-name | Seraphine's Gifts | Quà Tặng Seraphine | worklist.json |
| 122 | table-title | Rising Star | Tân Binh | tft.json |
| 123 | table-title | Superstar | Siêu Sao | tft.json |
| 124 | outcome-item | Component Anvil | Đe Linh Kiện | worklist.json |
| 125 | table-title | Bank Gain and Chance by Stage | Lãi Ngân Hàng Và Tỉ Lệ Theo Giai Đoạn | worklist.json |
| 126 | column-header | Stage | Giai đoạn | messages.ts |
| 127 | column-header | Gain | Lãi | worklist.json |
| 128 | column-header | From Board | Từ Đội Hình | worklist.json |
| 129 | table-title | Prices and Conditions by Cost | Giá Và Điều Kiện Theo Giá Tướng | worklist.json |
| 130 | column-header | Cost | Giá | messages.ts |
| 131 | column-header | Random | Ngẫu Nhiên | worklist.json |
| 132 | column-header | Price | Giá | worklist.json |
| 133 | column-header | Excluded At | Bị Loại Tại | worklist.json |
| 134 | column-header | Bank Needed | Ngân Hàng Cần | worklist.json |
| 135 | cell | 1-cost | Tướng 1 Vàng | worklist.json |
| 136 | cell | 7+ copies | 7+ bản sao | worklist.json |
| 137 | cell | Always | Luôn Luôn | worklist.json |
| 138 | cell | 2-cost | Tướng 2 Vàng | worklist.json |
| 139 | cell | 3-cost | Tướng 3 Vàng | worklist.json |
| 140 | cell | 4-cost | Tướng 4 Vàng | worklist.json |
| 141 | cell | 2+ copies | 2+ bản sao | worklist.json |
| 142 | cell | 5-cost | Tướng 5 Vàng | worklist.json |
| 143 | page-title | Illbeats Mixer | Máy Trộn Illbeats | worklist.json |
| 144 | page-name | Illbeats Mixer | Máy Trộn Illbeats | worklist.json |
| 145 | table-title | Total by Decibels Allocated | Tổng Theo Decibel Đã Phân Bổ | worklist.json |
| 146 | table-note | At (4), values are 1.5×this table. | Ở (4), giá trị là 1.5× bảng này. | worklist.json |
| 147 | column-header | Decibels | Decibel | worklist.json |
| 148 | column-header | Health | Máu | worklist.json |
| 149 | column-header | Attack Damage | Sức Mạnh Công Kích | worklist.json |
| 150 | column-header | Ability Power | Sức Mạnh Phép Thuật | worklist.json |
| 151 | column-header | Gold Chance on Kill | Tỉ Lệ Vàng Khi Hạ Gục | worklist.json |
| 152 | table-title | Gold Dropped on Kill | Vàng Rơi Khi Hạ Gục | worklist.json |
| 153 | column-header | Gold | Vàng | messages.ts |
| 154 | cell | 1G | 1 Vàng | worklist.json |
| 155 | cell | 2G | 2 Vàng | worklist.json |
| 156 | page-title | Collab Groups and Rewards | Nhóm Collab và Phần Thưởng | worklist.json |
| 157 | page-name | Collab Groups and Rewards | Nhóm Collab và Phần Thưởng | worklist.json |
| 158 | owner-name | Collab Groups and Rewards | Nhóm Collab và Phần Thưởng | worklist.json |
| 159 | table-title | Up to Stage 2 | Đến Hết Giai Đoạn 2 | worklist.json |
| 160 | outcome-item | 1 Cost ×2 (Collab) | Tướng 1 Vàng ×2 (Collab) | worklist.json |
| 161 | outcome-item | 2 Cost (Collab) | Tướng 2 Vàng (Collab) | worklist.json |
| 162 | outcome-item | 1 Cost (Collab) | Tướng 1 Vàng (Collab) | worklist.json |
| 163 | outcome-item | 3 Cost (Collab) | Tướng 3 Vàng (Collab) | worklist.json |
| 164 | table-title | Stage 3 | Giai Đoạn 3 | worklist.json |
| 165 | outcome-item | 4 Cost (Collab) | Tướng 4 Vàng (Collab) | worklist.json |
| 166 | table-title | Stage 4 | Giai Đoạn 4 | worklist.json |
| 167 | outcome-item | 2 Cost ×2 (Collab) | Tướng 2 Vàng ×2 (Collab) | worklist.json |
| 168 | outcome-item | 5 Cost (Collab) | Tướng 5 Vàng (Collab) | worklist.json |
| 169 | table-title | Stage 5+ | Giai Đoạn 5+ | worklist.json |
| 170 | table-title | Groups | Nhóm | worklist.json |
| 171 | column-header | 1 Cost | Tướng 1 Vàng | worklist.json |
| 172 | column-header | 2 Cost | Tướng 2 Vàng | worklist.json |
| 173 | column-header | 3 Cost | Tướng 3 Vàng | worklist.json |
| 174 | column-header | 4 Cost | Tướng 4 Vàng | worklist.json |
| 175 | column-header | 5 Cost | Tướng 5 Vàng | worklist.json |
| 176 | cell | Taric | Taric | tft.json |
| 177 | cell | Camille, Ezreal | Camille, Ezreal | worklist.json |
| 178 | cell | Senna, Tibbers | Senna, Tibbers | worklist.json |
| 179 | cell | Dr. Mundo | Dr. Mundo | tft.json |
| 180 | cell | Gnar | Gnar | tft.json |
| 181 | cell | Camille, Nasus | Camille, Nasus | worklist.json |
| 182 | cell | Shyvana, Yuumi | Shyvana, Yuumi | worklist.json |
| 183 | cell | Kennen, Sett | Kennen, Sett | worklist.json |
| 184 | cell | Karthus | Karthus | tft.json |
| 185 | cell | Bard, Evelynn | Bard, Evelynn | worklist.json |
| 186 | cell | Twisted Fate | Twisted Fate | tft.json |
| 187 | cell | Lillia | Lillia | tft.json |
| 188 | cell | Camille, Karthus | Camille, Karthus | worklist.json |
| 189 | cell | Braum | Braum | tft.json |
| 190 | cell | Aurora | Aurora | tft.json |
| 191 | cell | Kayn, Taric | Kayn, Taric | worklist.json |
| 192 | cell | Renata Glasc | Renata Glasc | tft.json |
| 193 | cell | Bard | Bard | tft.json |
| 194 | cell | Shyvana | Shyvana | tft.json |
| 195 | cell | Gnar, Kennen | Gnar, Kennen | worklist.json |
| 196 | cell | Gragas | Gragas | tft.json |
| 197 | cell | Amumu | Amumu | tft.json |
| 198 | cell | Kayn, Varus | Kayn, Varus | worklist.json |
| 199 | cell | Illaoi, Karthus | Illaoi, Karthus | worklist.json |
| 200 | cell | Tibbers | Tibbers | tft.json |
| 201 | cell | Graves | Graves | tft.json |
| 202 | cell | Elise, Kayn | Elise, Kayn | worklist.json |
| 203 | cell | Malzahar | Malzahar | tft.json |
| 204 | cell | Jhin | Jhin | tft.json |
| 205 | cell | Sett, Yunara | Sett, Yunara | worklist.json |
| 206 | cell | Qiyana | Qiyana | tft.json |
| 207 | cell | Xayah | Xayah | tft.json |
| 208 | cell | Ezreal, Renata Glasc | Ezreal, Renata Glasc | worklist.json |
| 209 | cell | Evelynn | Evelynn | tft.json |
| 210 | cell | Locke | Locke | tft.json |
| 211 | cell | Kayn, Yunara | Kayn, Yunara | worklist.json |
| 212 | cell | Nasus | Nasus | tft.json |
| 213 | cell | Evelynn, Senna | Evelynn, Senna | worklist.json |
| 214 | cell | Nunu & Willump | Nunu & Willump | tft.json |
| 215 | cell | Gnar, Yunara | Gnar, Yunara | worklist.json |
| 216 | cell | Gragas, Qiyana | Gragas, Qiyana | worklist.json |
| 217 | cell | Syndra | Syndra | tft.json |
| 218 | cell | Vladimir | Vladimir | tft.json |
| 219 | cell | Varus, Zoe | Varus, Zoe | worklist.json |
| 220 | cell | Bard, Draven | Bard, Draven | worklist.json |
| 221 | cell | Elise, Gnar | Elise, Gnar | worklist.json |
| 222 | cell | Ezreal, Gragas, Qiyana | Ezreal, Gragas, Qiyana | worklist.json |
| 223 | cell | Jinx | Jinx | tft.json |
| 224 | cell | Katarina | Katarina | tft.json |
| 225 | cell | Lux, Renekton | Lux, Renekton | worklist.json |
| 226 | cell | Evelynn, K'Sante | Evelynn, K'Sante | worklist.json |
| 227 | cell | Rell | Rell | tft.json |
| 228 | cell | Illaoi, Renata Glasc | Illaoi, Renata Glasc | worklist.json |
| 229 | cell | Briar | Briar | tft.json |
| 230 | cell | Mel | Mel | tft.json |
| 231 | cell | Katarina, Zoe | Katarina, Zoe | worklist.json |
| 232 | cell | Garen | Garen | tft.json |
| 233 | cell | Lillia, Sett | Lillia, Sett | worklist.json |
| 234 | cell | Draven | Draven | tft.json |
| 235 | cell | Vi | Vi | tft.json |
| 236 | cell | Ezreal, Renekton | Ezreal, Renekton | worklist.json |
| 237 | cell | Zeri | Zeri | tft.json |
| 238 | cell | Katarina, Yunara | Katarina, Yunara | worklist.json |
| 239 | cell | Renekton | Renekton | tft.json |
| 240 | cell | Ahri | Ahri | tft.json |
| 241 | cell | Katarina, Taric | Katarina, Taric | worklist.json |
| 242 | cell | Galio | Galio | tft.json |
| 243 | cell | Sett, Zoe | Sett, Zoe | worklist.json |
| 244 | cell | Yunara, Zoe | Yunara, Zoe | worklist.json |
| 245 | cell | Illaoi | Illaoi | tft.json |
| 246 | cell | K'Sante | K'Sante | tft.json |
| 247 | cell | Varus | Varus | tft.json |
| 248 | cell | Sett | Sett | tft.json |
| 249 | cell | Gragas, Karthus | Gragas, Karthus | worklist.json |
| 250 | cell | Yuumi | Yuumi | tft.json |
| 251 | cell | Lux, Qiyana | Lux, Qiyana | worklist.json |
| 252 | cell | Yorick | Yorick | tft.json |
| 253 | cell | Elise | Elise | tft.json |
| 254 | cell | Gragas, Renata Glasc | Gragas, Renata Glasc | worklist.json |
| 255 | cell | Gnar, Taric | Gnar, Taric | worklist.json |
| 256 | cell | Katarina, Varus | Katarina, Varus | worklist.json |
| 257 | cell | Elise, Zoe | Elise, Zoe | worklist.json |
| 258 | cell | Yone | Yone | tft.json |
| 259 | cell | Taric, Varus | Taric, Varus | worklist.json |
| 260 | cell | Vayne | Vayne | tft.json |
| 261 | cell | Miss Fortune | Miss Fortune | tft.json |
| 262 | cell | Lillia, Yunara | Lillia, Yunara | worklist.json |
| 263 | cell | Ezreal | Ezreal | tft.json |
| 264 | cell | Gragas, Renekton | Gragas, Renekton | worklist.json |
| 265 | cell | Kennen | Kennen | tft.json |
| 266 | cell | Karthus, Renekton | Karthus, Renekton | worklist.json |
| 267 | cell | Sett, Varus | Sett, Varus | worklist.json |
| 268 | cell | Kennen, Zoe | Kennen, Zoe | worklist.json |
| 269 | cell | Lux | Lux | tft.json |
| 270 | cell | Evelynn, Galio | Evelynn, Galio | worklist.json |
| 271 | cell | Katarina, Lillia | Katarina, Lillia | worklist.json |
| 272 | cell | Kayn | Kayn | tft.json |
| 273 | cell | Renata Glasc, Renekton | Renata Glasc, Renekton | worklist.json |
| 274 | cell | Braum, Evelynn | Braum, Evelynn | worklist.json |
| 275 | cell | Zoe | Zoe | tft.json |
| 276 | cell | Camille, Illaoi | Camille, Illaoi | worklist.json |
| 277 | cell | Karthus, Qiyana | Karthus, Qiyana | worklist.json |
| 278 | page-title | Miss Fortune Rewards | Phần Thưởng Miss Fortune | worklist.json |
| 279 | page-name | Miss Fortune Rewards | Phần Thưởng Miss Fortune | worklist.json |
| 280 | table-title | Miss Fortune Rewards | Phần Thưởng Miss Fortune | worklist.json |
| 281 | column-header | High score | Điểm Cao | worklist.json |
| 282 | cell | 4 Gold | 4 Vàng | worklist.json |
| 283 | cell | Lesser Champion Duplicator + 4 Gold | Máy Nhân Bản Tướng Cấp Thấp + 4 Vàng | worklist.json |
| 284 | cell | 5 Cost + 4 Cost | Tướng 5 Vàng + Tướng 4 Vàng | worklist.json |
| 285 | cell | Thief's Gloves | Găng Đạo Tặc | tft.json |
| 286 | cell | Random Completed Item + ×2 Reforger | Trang Bị Hoàn Chỉnh Ngẫu Nhiên + ×2 Búa Rèn Lại | worklist.json |
| 287 | cell | Radiant Spear of Shojin + Radiant Infinity Edge + Radiant Deathblade + Golden Item Remover | Ngọn Giáo Shojin Ánh Sáng + Vô Cực Kiếm Ánh Sáng + Kiếm Tử Thần Ánh Sáng + Máy Gỡ Trang Bị Vàng | worklist.json |
| 288 | cell | ×9 Champion Duplicator | ×9 Máy Nhân Bản Tướng | worklist.json |
| 289 | page-title | Twisted Fate's Hands and Rewards | Bàn Tay Và Phần Thưởng Của Twisted Fate | worklist.json |
| 290 | page-name | Twisted Fate's Hands and Rewards | Bàn Tay Và Phần Thưởng Của Twisted Fate | worklist.json |
| 291 | owner-name | Twisted Fate's Hands and Rewards | Bàn Tay Và Phần Thưởng Của Twisted Fate | worklist.json |
| 292 | table-title | First Time | Lần Đầu | worklist.json |
| 293 | outcome-item | Twisted Fate | Twisted Fate | tft.json |
| 294 | table-title | 2nd Time Onward | Từ Lần 2 Trở Đi | worklist.json |
| 295 | outcome-item | 1 Cost | Tướng 1 Vàng | worklist.json |
| 296 | table-title | Four of a Kind! | Tứ Quý! | worklist.json |
| 297 | table-title | 3 of a Kind! | Bộ Ba! | worklist.json |
| 298 | table-title | Nothin' But a Bunch of Jokers | Toàn Là Joker | worklist.json |
| 299 | table-title | Perfect 5 of a Kind | Ngũ Quý Hoàn Hảo | worklist.json |
| 300 | table-title | Partner in Crime | Đồng Phạm | worklist.json |
| 301 | outcome-item | Graves | Graves | tft.json |
| 302 | outcome-item | Beach Pop Emblem | Ấn Beach Pop | tft.json |
| 303 | outcome-item | Eternal Pact | Khế Ước Vĩnh Hằng | tft.json |
| 304 | table-title | FOUR! | BỐN! | worklist.json |
| 305 | outcome-item | B.F. Sword | Kiếm B.F. | tft.json |
| 306 | outcome-item | 4 Shop Rerolls | 4 Lượt Đổi Cửa Hàng | worklist.json |
| 307 | table-title | Lucky 7s | Bảy May Mắn | worklist.json |
| 308 | outcome-item | 40 Gold | 40 Vàng | worklist.json |
| 309 | table-title | Royal Flush | Sảnh Hoàng Gia | worklist.json |
| 310 | table-title | fire started | Lửa Bùng Phát | worklist.json |
| 311 | outcome-item | Hellfire Hatchet | Rìu Hỏa Ngục | tft.json |
| 312 | table-title | Odds | Tỉ Lệ | worklist.json |
| 313 | column-header | Level | Cấp | messages.ts |
| 314 | column-header | Five of a Kind! | Ngũ Quý! | worklist.json |
| 315 | column-header | Four of a Kind! | Tứ Quý! | worklist.json |
| 316 | column-header | 3 of a Kind! | Bộ Ba! | worklist.json |
| 317 | column-header | 2 or fewer | Từ 2 Trở Xuống | worklist.json |
| 318 | page-title | Smeech's Emblems | Ấn Của Smeech | worklist.json |
| 319 | page-name | Smeech's Emblems | Ấn Của Smeech | worklist.json |
| 320 | table-title | Beats Required per Emblem | Số Nhịp Cần Mỗi Ấn | worklist.json |
| 321 | column-header | Emblem | Ấn | messages.ts |
| 322 | column-header | Beats Required | Số Nhịp Cần | worklist.json |
| 323 | column-header | Total | Tổng | worklist.json |
| 324 | page-title | Slightly Magic Roll | Quay Trúng Thưởng | tft.json |
| 325 | page-name | Slightly Magic Roll | Quay Trúng Thưởng | tft.json |
| 326 | owner-name | Slightly Magic Roll | Quay Trúng Thưởng | tft.json |
| 327 | owner-description | Rewards for each die result | Phần Thưởng Cho Từng Kết Quả Xúc Xắc | worklist.json |
| 328 | outcome-item | 2-star 2 Cost | Tướng 2 Vàng 2 Sao | worklist.json |
| 329 | outcome-item | + 160 Health ( all units) | + 160 Máu (tất cả tướng) | worklist.json |
| 330 | outcome-item | 6 Shop Rerolls | 6 Lượt Đổi Cửa Hàng | worklist.json |
| 331 | page-title | Missed Connections | Kết Nối Gián Đoạn | tft.json |
| 332 | page-name | Missed Connections | Kết Nối Gián Đoạn | tft.json |
| 333 | card-name | Elise | Elise | tft.json |
| 334 | card-name | Zoe | Zoe | tft.json |
| 335 | card-name | Ziggs | Ziggs | tft.json |
| 336 | card-name | Yunara | Yunara | tft.json |
| 337 | card-name | Varus | Varus | tft.json |
| 338 | card-name | Taric | Taric | tft.json |
| 339 | card-name | Sett | Sett | tft.json |
| 340 | card-name | Olaf | Olaf | tft.json |
| 341 | card-name | Neeko | Neeko | tft.json |
| 342 | card-name | Lillia | Lillia | tft.json |
| 343 | card-name | Kobuko | Kobuko | tft.json |
| 344 | card-name | Kennen | Kennen | tft.json |
| 345 | card-name | Kayn | Kayn | tft.json |
| 346 | card-name | Katarina | Katarina | tft.json |
| 347 | card-name | Gnar | Gnar | tft.json |
| 348 | page-title | Cheat Code | Mã Gian Lận | tft.json |
| 349 | page-name | Cheat Code | Mã Gian Lận | tft.json |
| 350 | table-title | Cheat Code | Mã Gian Lận | tft.json |
| 351 | column-header | Code | Mã | worklist.json |
| 352 | column-header | Cheat Code | Mã Gian Lận | tft.json |
| 353 | column-header | Cheat Code II | Mã Gian Lận II | tft.json |
| 354 | column-header | Cheat Code III | Mã Gian Lận III | tft.json |
| 355 | cell | 2 Stage 2 | Giai Đoạn 2 | worklist.json |
| 356 | cell | Buy a champion Buy XP Roll the shop Sell a champion | Mua tướng Mua XP Đổi cửa hàng Bán tướng | worklist.json |
| 357 | cell | Random Item Component + 3 Gold | Thành Phần Trang Bị Ngẫu Nhiên + 3 Vàng | worklist.json |
| 358 | cell | Random Item Component + 8 Gold | Thành Phần Trang Bị Ngẫu Nhiên + 8 Vàng | worklist.json |
| 359 | cell | 3 Stage 3 | Giai Đoạn 3 | worklist.json |
| 360 | cell | 33% Roll the shop Buy a champion Roll the shop Buy a champion Roll the shop Roll the shop Sell a champion 33% Buy XP Buy a champion Roll the shop Sell a champion Buy XP Buy a champion Roll the shop 33% Buy XP Roll the shop Buy a champion Buy a champion Buy a champion Buy a champion Buy a champion | 33% Đổi cửa hàng Mua tướng Đổi cửa hàng Mua tướng Đổi cửa hàng Đổi cửa hàng Bán tướng 33% Mua XP Mua tướng Đổi cửa hàng Bán tướng Mua XP Mua tướng Đổi cửa hàng 33% Mua XP Đổi cửa hàng Mua tướng Mua tướng Mua tướng Mua tướng Mua tướng | worklist.json |
| 361 | cell | 4 Gold + ×2 3 Cost | 4 Vàng + ×2 Tướng 3 Vàng | worklist.json |
| 362 | cell | 5 Gold + ×3 3 Cost | 5 Vàng + ×3 Tướng 3 Vàng | worklist.json |
| 363 | cell | ×3 3 Cost + 9 Gold | ×3 Tướng 3 Vàng + 9 Vàng | worklist.json |
| 364 | cell | 4 Stage 4 | Giai Đoạn 4 | worklist.json |
| 365 | cell | 50% Buy a champion Roll the shop Sell a champion Buy a champion Buy a champion Roll the shop Sell a champion 50% Buy a champion Buy a champion Buy XP Buy XP Sell a champion Sell a champion Roll the shop | 50% Mua tướng Đổi cửa hàng Bán tướng Mua tướng Mua tướng Đổi cửa hàng Bán tướng 50% Mua tướng Mua tướng Mua XP Mua XP Bán tướng Bán tướng Đổi cửa hàng | worklist.json |
| 366 | cell | 5 Gold + ×2 4 Cost | 5 Vàng + ×2 Tướng 4 Vàng | worklist.json |
| 367 | cell | 6 Gold + ×3 4 Cost | 6 Vàng + ×3 Tướng 4 Vàng | worklist.json |
| 368 | cell | ×5 4 Cost + 4 Gold | ×5 Tướng 4 Vàng + 4 Vàng | worklist.json |
| 369 | cell | 5 Stage 5 | Giai Đoạn 5 | worklist.json |
| 370 | cell | 50% Buy XP Buy XP Roll the shop Roll the shop Buy a champion Sell a champion Buy a champion Sell a champion 50% Roll the shop Roll the shop Buy a champion Buy a champion Buy XP Buy XP Sell a champion Sell a champion | 50% Mua XP Mua XP Đổi cửa hàng Đổi cửa hàng Mua tướng Bán tướng Mua tướng Bán tướng 50% Đổi cửa hàng Đổi cửa hàng Mua tướng Mua tướng Mua XP Mua XP Bán tướng Bán tướng | worklist.json |
| 371 | cell | 12 Gold + ×2 5 Cost | 12 Vàng + ×2 Tướng 5 Vàng | worklist.json |
| 372 | cell | 10 Gold + ×3 5 Cost | 10 Vàng + ×3 Tướng 5 Vàng | worklist.json |
| 373 | cell | 12 Gold + ×4 5 Cost | 12 Vàng + ×4 Tướng 5 Vàng | worklist.json |
| 374 | cell | 6–8 Stages 6–8 | Giai Đoạn 6–8 | worklist.json |
| 375 | cell | 50% Roll the shop Sell a champion Sell a champion Sell a champion Buy a champion Buy a champion Buy a champion Buy XP 50% Buy a champion Sell a champion Buy a champion Sell a champion Buy XP Buy XP Buy XP Roll the shop | 50% Đổi cửa hàng Bán tướng Bán tướng Bán tướng Mua tướng Mua tướng Mua tướng Mua XP 50% Mua tướng Bán tướng Mua tướng Bán tướng Mua XP Mua XP Mua XP Đổi cửa hàng | worklist.json |
| 376 | cell | 10 Gold | 10 Vàng | worklist.json |
| 377 | cell | 12 Gold | 12 Vàng | worklist.json |
| 378 | cell | 14 Gold | 14 Vàng | worklist.json |
| 379 | page-title | Stats On Stats | Bội Thu Chỉ Số | tft.json |
| 380 | page-name | Stats On Stats | Bội Thu Chỉ Số | tft.json |
| 381 | table-title | Stats On Stats | Bội Thu Chỉ Số | tft.json |
| 382 | column-header | Consumable | Vật Phẩm Tiêu Hao | worklist.json |
| 383 | column-header | Stats | Số Liệu | messages.ts |
| 384 | column-header | More likely with | Dễ Xuất Hiện Hơn Với | worklist.json |
| 385 | cell | Health Booster | Vật Phẩm Tăng Máu | worklist.json |
| 386 | cell | Health +100 | Máu +100 | worklist.json |
| 387 | cell | Tanks | Đỡ Đòn | worklist.json |
| 388 | cell | Mana Regen Booster | Vật Phẩm Tăng Hồi Năng Lượng | worklist.json |
| 389 | cell | Mana Regen +1 | Hồi Năng Lượng +1 | worklist.json |
| 390 | cell | Casters | Pháp Sư | worklist.json |
| 391 | cell | Armor and Magic Resist Booster | Vật Phẩm Tăng Giáp Và Kháng Phép | worklist.json |
| 392 | cell | Armor +10 Magic Resist +10 | Giáp +10 Kháng Phép +10 | worklist.json |
| 393 | cell | Ability Power Booster | Vật Phẩm Tăng Sức Mạnh Phép Thuật | worklist.json |
| 394 | cell | Ability Power +8% | Sức Mạnh Phép Thuật +8% | worklist.json |
| 395 | cell | non-Tank Magic and Hybrid | Phép và Lai không Đỡ Đòn | worklist.json |
| 396 | cell | Attack Damage Booster | Vật Phẩm Tăng Sức Mạnh Công Kích | worklist.json |
| 397 | cell | Attack Damage +8% | Sức Mạnh Công Kích +8% | worklist.json |
| 398 | cell | non-Tank Attack and Hybrid | Vật Lý và Lai không Đỡ Đòn | worklist.json |
| 399 | cell | Attack Speed Booster | Vật Phẩm Tăng Tốc Độ Đánh | worklist.json |
| 400 | cell | Attack Speed +8% | Tốc Độ Đánh +8% | worklist.json |
| 401 | cell | neither Tanks nor Casters | Không phải Đỡ Đòn lẫn Pháp Sư | worklist.json |
| 402 | page-title | Bundle o' Shrooms | Bó Nấm | tft.json |
| 403 | page-name | Bundle o' Shrooms | Bó Nấm | tft.json |
| 404 | table-title | Bundle o' Shrooms | Bó Nấm | tft.json |
| 405 | column-header | Mushroom | Nấm | worklist.json |
| 406 | column-header | Normal | Thường | worklist.json |
| 407 | column-header | HUGE | KHỔNG LỒ | worklist.json |
| 408 | cell | Reroll | Đổi Cửa Hàng | worklist.json |
| 409 | cell | XP | XP | worklist.json |
| 410 | cell | Tactician Health | Máu Chiến Thuật Gia | worklist.json |
| 411 | column-header | Silver | Bạc | messages.ts |
| 412 | cell | Mushrooms | Nấm | worklist.json |
| 413 | cell | Guaranteed Non-Health | Chắc Chắn Không Phải Máu | worklist.json |
| 414 | cell | Reroll Mushrooms (Avg.) | Nấm Đổi Cửa Hàng (TB) | worklist.json |
| 415 | cell | XP Mushrooms (Avg.) | Nấm XP (TB) | worklist.json |
| 416 | cell | Tactician Health Mushrooms (Avg.) | Nấm Máu Chiến Thuật Gia (TB) | worklist.json |
| 417 | cell | HUGE Chance (Each) | Tỉ Lệ KHỔNG LỒ (Mỗi Cái) | worklist.json |
| 418 | cell | HUGE Cap | Giới Hạn KHỔNG LỒ | worklist.json |
| 419 | cell | 0 HUGE | 0 KHỔNG LỒ | worklist.json |
| 420 | cell | 1 HUGE | 1 KHỔNG LỒ | worklist.json |
| 421 | cell | 2 HUGE | 2 KHỔNG LỒ | worklist.json |
| 422 | page-title | Reunion Show | Chương Trình Đoàn Tụ | tft.json |
| 423 | page-name | Reunion Show | Chương Trình Đoàn Tụ | tft.json |
| 424 | owner-name | Reunion Show | Chương Trình Đoàn Tụ | tft.json |
| 425 | outcome-item | 2-star 1 Cost | Tướng 1 Vàng 2 Sao | worklist.json |
| 426 | outcome-item | 2-star 3 Cost | Tướng 3 Vàng 2 Sao | worklist.json |
| 427 | table-title | Reunion Show II | Chương Trình Đoàn Tụ II | tft.json |
| 428 | outcome-item | 3-star 1 Cost | Tướng 1 Vàng 3 Sao | worklist.json |
| 429 | page-title | Expedition | Cuộc Viễn Chinh | tft.json |
| 430 | page-name | Expedition | Cuộc Viễn Chinh | tft.json |
| 431 | owner-name | Expedition | Cuộc Viễn Chinh | tft.json |
| 432 | owner-description | Reward earned after losing enough bench champions | Phần Thưởng Nhận Được Sau Khi Mất Đủ Tướng Ở Hàng Chờ | worklist.json |
| 433 | outcome-item | Masterwork Upgrade | Nâng Cấp Tuyệt Phẩm | worklist.json |
| 434 | page-title | Warpath | Đường Ra Trận | tft.json |
| 435 | page-name | Warpath | Đường Ra Trận | tft.json |
| 436 | owner-name | Warpath | Đường Ra Trận | tft.json |
| 437 | owner-description | Contents of the chest earned by dealing player damage | Nội Dung Rương Nhận Được Khi Gây Sát Thương Lên Người Chơi | worklist.json |
| 438 | outcome-item | 2-star 4 Cost | Tướng 4 Vàng 2 Sao | worklist.json |
| 439 | page-title | Magic Roll | Xúc Xắc Ma Pháp | tft.json |
| 440 | page-name | Magic Roll | Xúc Xắc Ma Pháp | tft.json |
| 441 | owner-name | Magic Roll | Xúc Xắc Ma Pháp | tft.json |
| 442 | owner-description | Rewards by dice total and special rolls | Phần Thưởng Theo Tổng Xúc Xắc Và Các Lần Đổ Đặc Biệt | worklist.json |
| 443 | outcome-item | + 250 Health ( all units) | + 250 Máu (tất cả tướng) | worklist.json |
| 444 | outcome-item | Tactician's Cape | Áo Choàng Chiến Thuật | tft.json |
| 445 | outcome-item | 4~6 Gold | 4~6 Vàng | worklist.json |
| 446 | outcome-item | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 447 | page-title | Frontline Foundation | Củng Cố Tuyến Trước | tft.json |
| 448 | page-name | Frontline Foundation | Củng Cố Tuyến Trước | tft.json |
| 449 | owner-stage | Frontman | Hát Chính | tft.json |
| 450 | outcome-item | Frontman Emblem | Ấn Hát Chính | tft.json |
| 451 | owner-stage | Bodyguard | Vệ Sĩ | tft.json |
| 452 | outcome-item | Bodyguard Emblem | Ấn Vệ Sĩ | tft.json |
| 453 | owner-stage | Juggernaut | Dũng Sĩ | tft.json |
| 454 | outcome-item | Juggernaut Emblem | Ấn Dũng Sĩ | tft.json |
| 455 | page-title | Backline Blueprint | Sơ Đồ Tuyến Sau | tft.json |
| 456 | page-name | Backline Blueprint | Sơ Đồ Tuyến Sau | tft.json |
| 457 | card-name | Bard | Bard | tft.json |
| 458 | owner-stage | Swiftstriker | Tốc Kích | tft.json |
| 459 | outcome-item | Swiftstriker Emblem | Ấn Tốc Kích | tft.json |
| 460 | card-name | Briar | Briar | tft.json |
| 461 | owner-stage | Slayer | Đồ Tể | tft.json |
| 462 | outcome-item | Slayer Emblem | Ấn Đồ Tể | tft.json |
| 463 | card-name | Evelynn | Evelynn | tft.json |
| 464 | owner-stage | Renegade | Ngoại Đạo | tft.json |
| 465 | outcome-item | Renegade Emblem | Ấn Ngoại Đạo | tft.json |
| 466 | card-name | Malzahar | Malzahar | tft.json |
| 467 | owner-stage | Prodigy | Phi Thường | tft.json |
| 468 | outcome-item | Prodigy Emblem | Ấn Phi Thường | tft.json |
| 469 | card-name | Senna | Senna | tft.json |
| 470 | owner-stage | Hitmaker | Hitmaker | tft.json |
| 471 | outcome-item | Hitmaker Emblem | Ấn Hitmaker | tft.json |
| 472 | card-name | Syndra | Syndra | tft.json |
| 473 | owner-stage | Choreographer | Biên Đạo | tft.json |
| 474 | outcome-item | Choreographer Emblem | Ấn Biên Đạo | tft.json |
| 475 | card-name | Viego | Viego | tft.json |
| 476 | page-title | Booster Pack | Gói Tăng Cường | tft.json |
| 477 | page-name | Booster Pack | Gói Tăng Cường | tft.json |
| 478 | owner-name | Booster Pack | Gói Tăng Cường | tft.json |
| 479 | table-title | Booster Pack+ | Gói Tăng Cường+ | tft.json |
| 480 | table-title | Booster Pack++ | Gói Tăng Cường++ | tft.json |
| 481 | outcome-item | 3-star 2 Cost | Tướng 2 Vàng 3 Sao | worklist.json |
| 482 | page-title | High Rolling | Đặt Cược Rủi Ro | tft.json |
| 483 | page-name | High Rolling | Đặt Cược Rủi Ro | tft.json |
| 484 | owner-name | High Rolling | Đặt Cược Rủi Ro | tft.json |
| 485 | owner-description | Kills needed for loot, and the value distribution and contents | Số Mạng Hạ Gục Cần Cho Loot, Cùng Phân Bố Giá Trị Và Nội Dung | worklist.json |
| 486 | table-title | Contents Without Crits | Nội Dung Không Tính Chí Mạng | worklist.json |
| 487 | table-title | Value Distribution | Phân Bố Giá Trị | worklist.json |
| 488 | column-header | Value | Giá Trị | worklist.json |
| 489 | column-header | Chance | Tỉ Lệ | worklist.json |
| 490 | cell | Chance | Tỉ Lệ | worklist.json |
| 491 | page-title | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 492 | page-name | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 493 | owner-name | The Golden Egg | Rồng Đẻ Trứng Vàng | tft.json |
| 494 | owner-description | Loot bundles and odds when the egg hatches | Các Gói Loot Và Tỉ Lệ Khi Trứng Nở | worklist.json |
| 495 | outcome-item | 88 Gold | 88 Vàng | worklist.json |
| 496 | outcome-item | Thief's Gloves | Găng Đạo Tặc | tft.json |
| 497 | outcome-item | Radiant Thief's Gloves | Găng Đạo Tặc Ánh Sáng | tft.json |
| 498 | outcome-item | Infinity Force | Tam Luyện Kiếm | tft.json |
| 499 | outcome-item | Zhonya's Paradox | Lưỡng Cực Zhonya | tft.json |
| 500 | outcome-item | The Indomitable | Bất Khuất | tft.json |
| 501 | outcome-item | Random Artifact Item | Trang Bị Tạo Tác Ngẫu Nhiên | worklist.json |
| 502 | outcome-item | Infinity Edge | Vô Cực Kiếm | tft.json |
| 503 | outcome-item | Jeweled Gauntlet | Găng Bảo Thạch | tft.json |
| 504 | outcome-item | Striker's Flail | Chùy Đoản Côn | tft.json |
| 505 | page-title | Expected Unexpectedness | Kỳ Vọng Bất Ngờ | tft.json |
| 506 | page-name | Expected Unexpectedness | Kỳ Vọng Bất Ngờ | tft.json |
| 507 | owner-name | Expected Unexpectedness | Kỳ Vọng Bất Ngờ | tft.json |
| 508 | owner-description | Dice roll reward table | Bảng Phần Thưởng Kết Quả Xúc Xắc | worklist.json |
| 509 | table-title | Stage 2 | Giai Đoạn 2 | worklist.json |
| 510 | outcome-item | 18 Gold | 18 Vàng | worklist.json |
| 511 | page-title | Call To Chaos | Triệu Gọi Hỗn Mang | tft.json |
| 512 | page-name | Call To Chaos | Triệu Gọi Hỗn Mang | tft.json |
| 513 | owner-name | Call To Chaos | Triệu Gọi Hỗn Mang | tft.json |
| 514 | owner-description | The rewards one of which is chosen at random | Các Phần Thưởng, Một Trong Số Đó Được Chọn Ngẫu Nhiên | worklist.json |
| 515 | outcome-item | 58 Gold | 58 Vàng | worklist.json |
| 516 | outcome-item | ×64 64 XP | ×64 64 XP | worklist.json |
| 517 | outcome-item | 40 Shop Rerolls | 40 Lượt Đổi Cửa Hàng | worklist.json |
| 518 | page-title | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 519 | page-name | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 520 | owner-name | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 521 | owner-description | Rewards at each active trait milestone | Phần Thưởng Tại Mỗi Mốc Tộc Hệ Kích Hoạt | worklist.json |
| 522 | table-title | 2 traits | 2 tộc hệ | worklist.json |
| 523 | table-title | 3 traits | 3 tộc hệ | worklist.json |
| 524 | table-title | 4 traits | 4 tộc hệ | worklist.json |
| 525 | table-title | 5 traits | 5 tộc hệ | worklist.json |
| 526 | table-title | 6 traits | 6 tộc hệ | worklist.json |
| 527 | outcome-item | 7 Gold | 7 Vàng | worklist.json |
| 528 | table-title | 7 traits | 7 tộc hệ | worklist.json |
| 529 | table-title | 8 traits | 8 tộc hệ | worklist.json |
| 530 | table-title | 9 traits | 9 tộc hệ | worklist.json |
| 531 | table-title | 13 traits | 13 tộc hệ | worklist.json |
| 532 | table-title | 14+ traits | 14+ tộc hệ | worklist.json |
| 533 | page-title | Booster Box | Hộp Tăng Cường | tft.json |
| 534 | page-name | Booster Box | Hộp Tăng Cường | tft.json |
| 535 | owner-name | Booster Box | Hộp Tăng Cường | tft.json |
| 536 | owner-description | Champion pack contents and odds for each stage | Nội Dung Và Tỉ Lệ Gói Tướng Theo Từng Giai Đoạn | worklist.json |
| 537 | page-title | Prismatic Tour Rewards | Phần Thưởng Nhạc Hội Muôn Màu | worklist.json |
| 538 | page-name | Prismatic Tour Rewards | Phần Thưởng Nhạc Hội Muôn Màu | worklist.json |
| 539 | table-group | Heartsteel | Heartsteel | tft.json |
| 540 | card-name | Heartsteel Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu | tft.json |
| 541 | card-description | Gain the Heartsteel Prismatic Quest, 3 Heartsteel champions, a Lucky Item Chest, and 7 gold. Have Heartsteel allies deal damage, block damage, and heal health with 7 Heartsteel active! | Nhận Nhiệm Vụ Kim Cương Heartsteel, 3 tướng Heartsteel, 1 Rương Trang Bị May Mắn và 7 vàng. Để các đồng đội Heartsteel gây sát thương, chặn sát thương và hồi máu khi đang kích hoạt 7 Heartsteel! | worklist.json |
| 542 | outcome-item | Ezreal | Ezreal | tft.json |
| 543 | outcome-item | Kayn | Kayn | tft.json |
| 544 | outcome-item | Sett | Sett | tft.json |
| 545 | card-name | Heartsteel Prismatic Tour+ | Heartsteel Nhạc Hội Muôn Màu+ | tft.json |
| 546 | card-description | Gain the Heartsteel Prismatic Quest, 3 Heartsteel champions, 3 components, and 2 gold. Have Heartsteel allies deal damage, block damage, and heal health with 7 Heartsteel active! | Nhận Nhiệm Vụ Kim Cương Heartsteel, 3 tướng Heartsteel, 3 trang bị thành phần và 2 vàng. Để các đồng minh Heartsteel gây sát thương, chặn sát thương và hồi máu khi đang kích hoạt 7 Heartsteel! | worklist.json |
| 547 | outcome-item | K'Sante | K'Sante | tft.json |
| 548 | outcome-item | Chain Vest | Giáp Lưới | tft.json |
| 549 | outcome-item | Needlessly Large Rod | Gậy Quá Khổ | tft.json |
| 550 | outcome-item | Recurve Bow | Cung Gỗ | tft.json |
| 551 | table-group | Ionic Spark | Ionic Spark | tft.json |
| 552 | card-name | Ionic Spark Prismatic Tour | Ionic Spark Nhạc Hội Muôn Màu | tft.json |
| 553 | card-description | Gain the Ionic Spark Prismatic Quest, 3 Ionic Spark champions, a Lucky Item Chest, and 7 gold. With 7 Ionic Spark active, collect album signatures over 10 rounds, then field 10 Ionic Spark! | Nhận Nhiệm Vụ Kim Cương Ionic Spark, 3 tướng Ionic Spark, 1 Rương Trang Bị May Mắn và 7 vàng. Khi 7 Ionic Spark đang kích hoạt, thu thập chữ ký album trong 10 vòng đấu, rồi triển khai 10 Ionic Spark! | worklist.json |
| 554 | outcome-item | Annie | Annie | tft.json |
| 555 | outcome-item | Elise | Elise | tft.json |
| 556 | outcome-item | Yunara | Yunara | tft.json |
| 557 | card-name | Ionic Spark Prismatic Tour+ | Ionic Spark Nhạc Hội Muôn Màu+ | tft.json |
| 558 | card-description | Gain the Ionic Spark Prismatic Quest, 3 Ionic Spark champions, 2 components, and 10 gold. With 7 Ionic Spark active, collect album signatures over 10 rounds, then field 10 Ionic Spark! | Nhận Nhiệm Vụ Kim Cương Ionic Spark, 3 tướng Ionic Spark, 2 trang bị thành phần và 10 vàng. Khi 7 Ionic Spark đang kích hoạt, thu thập chữ ký album trong 10 vòng đấu, rồi triển khai 10 Ionic Spark! | worklist.json |
| 559 | outcome-item | Briar | Briar | tft.json |
| 560 | outcome-item | Lux | Lux | tft.json |
| 561 | outcome-item | Negatron Cloak | Áo Choàng Bạc | tft.json |
| 562 | table-group | K/DA | K/DA | tft.json |
| 563 | card-name | K/DA Prismatic Tour | K/DA Nhạc Hội Muôn Màu | tft.json |
| 564 | card-description | Gain the K/DA Prismatic Quest, 3 K/DA champions, 2 Tiny Duplicators, a Lesser Champion Duplicator, and 10 gold. Reach 21 star levels of K/DA champions! | Nhận Nhiệm Vụ Kim Cương K/DA, 3 tướng K/DA, 2 Máy Sao Chép Tí Hon, 1 Máy Sao Chép Tướng Cỡ Nhỏ và 10 vàng. Đạt 21 cấp sao tướng K/DA! | worklist.json |
| 565 | outcome-item | Gragas | Gragas | tft.json |
| 566 | outcome-item | Lillia | Lillia | tft.json |
| 567 | outcome-item | Neeko | Neeko | tft.json |
| 568 | card-name | K/DA Prismatic Tour+ | K/DA Nhạc Hội Muôn Màu+ | tft.json |
| 569 | card-description | Gain the K/DA Prismatic Quest, 3 K/DA champions, a Lesser Champion Duplicator, and 8 free rerolls. Reach 21 star levels of K/DA champions! | Nhận Nhiệm Vụ Kim Cương K/DA, 3 tướng K/DA, 1 Máy Sao Chép Tướng Cỡ Nhỏ và 8 lượt làm mới miễn phí. Đạt 21 cấp sao tướng K/DA! | worklist.json |
| 570 | table-group | Pentakill | Pentakill | tft.json |
| 571 | card-name | Pentakill Prismatic Tour | Pentakill Nhạc Hội Muôn Màu | tft.json |
| 572 | card-description | Gain the Pentakill Prismatic Quest, 3 Pentakill champions, a Lucky Item Chest, and 7 gold. With 7 Pentakill active, have the Lightbringer get kills and reach level 10! | Nhận Nhiệm Vụ Kim Cương Pentakill, 3 tướng Pentakill, 1 Rương Trang Bị May Mắn và 7 vàng. Khi kích hoạt mốc 7 Pentakill, hãy để Lightbringer hạ gục kẻ địch và đạt cấp 10! | worklist.json |
| 573 | outcome-item | Gnar | Gnar | tft.json |
| 574 | outcome-item | Karthus | Karthus | tft.json |
| 575 | outcome-item | Olaf | Olaf | tft.json |
| 576 | card-name | Pentakill Prismatic Tour+ | Pentakill Nhạc Hội Muôn Màu+ | tft.json |
| 577 | card-description | Gain the Pentakill Prismatic Quest, 3 Pentakill champions, 2 components, and 6 gold. With 7 Pentakill active, have the Lightbringer get kills and reach level 10! | Nhận Nhiệm Vụ Kim Cương Pentakill, 3 tướng Pentakill, 2 trang bị thành phần và 6 vàng. Khi kích hoạt mốc 7 Pentakill, hãy để Lightbringer hạ gục kẻ địch và đạt cấp 10! | worklist.json |
| 578 | outcome-item | Viego | Viego | tft.json |
| 579 | table-group | True Damage | True Damage | tft.json |
| 580 | card-name | True Damage Prismatic Tour | True Damage Nhạc Hội Muôn Màu | tft.json |
| 581 | card-description | Gain the True Damage Prismatic Quest, 3 True Damage champions, 3 components, and 2 gold. Hit the right sequence of wins and losses with 5 True Damage active! | Nhận Nhiệm Vụ Kim Cương True Damage, 3 tướng True Damage, 3 trang bị thành phần và 2 vàng. Đạt đúng chuỗi thắng và thua với 5 tướng True Damage được kích hoạt! | worklist.json |
| 582 | outcome-item | Kennen | Kennen | tft.json |
| 583 | outcome-item | Sparring Gloves | Găng Đấu Tập | tft.json |
| 584 | page-title | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 585 | page-name | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 586 | owner-name | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 587 | owner-description | Loot by stage, and the average drops per round | Loot Theo Giai Đoạn Và Lượng Rơi Trung Bình Mỗi Vòng | worklist.json |
| 588 | table-title | Normal | Thường | worklist.json |
| 589 | outcome-item | Taric | Taric | tft.json |
| 590 | outcome-item | Zoe | Zoe | tft.json |
| 591 | outcome-item | Tiny Champion Duplicator | Máy Nhân Bản Tướng Nhỏ | worklist.json |
| 592 | outcome-item | Ashe | Ashe | tft.json |
| 593 | outcome-item | Renekton | Renekton | tft.json |
| 594 | table-title | Special | Đặc Biệt | worklist.json |
| 595 | outcome-item | 2 Cost (excluding 2) | Tướng 2 Vàng (trừ 2) | worklist.json |
| 596 | outcome-item | Syndra | Syndra | tft.json |
| 597 | outcome-item | 3 Cost (excluding 1) | Tướng 3 Vàng (trừ 1) | worklist.json |
| 598 | outcome-item | 4 Cost (excluding 1) | Tướng 4 Vàng (trừ 1) | worklist.json |
| 599 | table-title | Unearthed Treasure | Kho Báu Được Khai Quật | tft.json |
| 600 | table-note | No special drops. | Không Có Rơi Đặc Biệt. | worklist.json |
| 601 | column-header | Empowered Champions | Tướng Được Cường Hóa | worklist.json |
| 602 | column-header | Avg. Drops per Round | Trung Bình Rơi Mỗi Vòng | worklist.json |
| 603 | cell | Avg. Drops per Round | Trung Bình Rơi Mỗi Vòng | worklist.json |
| 604 | page-title | What's in Thief's Gloves | Bên Trong Găng Đạo Tặc | worklist.json |
| 605 | page-name | What's in Thief's Gloves | Bên Trong Găng Đạo Tặc | worklist.json |
| 606 | table-title | What's in Thief's Gloves | Bên Trong Găng Đạo Tặc | worklist.json |
| 607 | column-header | Tier 2 | Bậc 2 | worklist.json |
| 608 | column-header | Tier 3 | Bậc 3 | worklist.json |
| 609 | column-header | Tier 4 | Bậc 4 | worklist.json |
| 610 | column-header | Tier 5 | Bậc 5 | worklist.json |
| 611 | cell | Stage 1 | Giai Đoạn 1 | worklist.json |
| 612 | cell | Stage 2 | Giai Đoạn 2 | worklist.json |
| 613 | cell | Stage 3 | Giai Đoạn 3 | worklist.json |
| 614 | cell | Stage 4 | Giai Đoạn 4 | worklist.json |
| 615 | cell | Stage 5 | Giai Đoạn 5 | worklist.json |
| 616 | cell | Stage 6+ | Giai Đoạn 6+ | worklist.json |
| 617 | page-title | Gold Subscription | Đăng Ký Vàng | worklist.json |
| 618 | page-name | Gold Subscription | Đăng Ký Vàng | worklist.json |
| 619 | table-title | Gold Subscription | Đăng Ký Vàng | worklist.json |
| 620 | column-header | Stage 2 | Giai Đoạn 2 | worklist.json |
| 621 | column-header | Stage 3 | Giai Đoạn 3 | worklist.json |
| 622 | column-header | Stage 4 | Giai Đoạn 4 | worklist.json |
| 623 | column-header | Stage 5 | Giai Đoạn 5 | worklist.json |
| 624 | column-header | Stage 6 | Giai Đoạn 6 | worklist.json |
| 625 | column-header | Stage 7 | Giai Đoạn 7 | worklist.json |
| 626 | cell | 3G | 3 Vàng | worklist.json |
| 627 | cell | 4G | 4 Vàng | worklist.json |
| 628 | cell | 5G | 5 Vàng | worklist.json |
| 629 | cell | 6G | 6 Vàng | worklist.json |
| 630 | cell | 7G | 7 Vàng | worklist.json |
| 631 | cell | 8G | 8 Vàng | worklist.json |
| 632 | cell | 10G | 10 Vàng | worklist.json |
| 633 | cell | 12G | 12 Vàng | worklist.json |
| 634 | cell | 14G | 14 Vàng | worklist.json |
| 635 | cell | 9G | 9 Vàng | worklist.json |
| 636 | cell | 15G | 15 Vàng | worklist.json |
| 637 | cell | 18G | 18 Vàng | worklist.json |
| 638 | cell | 21G | 21 Vàng | worklist.json |
| 639 | cell | 16G | 16 Vàng | worklist.json |
| 640 | cell | 24G | 24 Vàng | worklist.json |
| 641 | cell | 32G | 32 Vàng | worklist.json |
| 642 | cell | 40G | 40 Vàng | worklist.json |
| 643 | cell | 48G | 48 Vàng | worklist.json |
| 644 | cell | 56G | 56 Vàng | worklist.json |
| 645 | page-title | Reroll Subscription | Gói Roll Miễn Phí | worklist.json |
| 646 | page-name | Reroll Subscription | Gói Roll Miễn Phí | worklist.json |
| 647 | table-title | Reroll Subscription | Gói Roll Miễn Phí | worklist.json |
| 648 | page-title | Beat Drop | Nhịp Bùng Nổ | worklist.json |
| 649 | page-name | Beat Drop | Nhịp Bùng Nổ | worklist.json |
| 650 | owner-name | Beat Drop | Nhịp Bùng Nổ | worklist.json |
| 651 | owner-description | Loot in the orb you get when your player health drops low. One bundle is rolled per game, and everyone who gets the orb gets the same one | Loot trong orb bạn nhận được khi máu người chơi của bạn xuống thấp. Mỗi trận chỉ quay một gói, và tất cả ai nhận được orb đều nhận cùng một gói. | worklist.json |
| 652 | table-title | High Quality | Chất Lượng Cao | worklist.json |
| 653 | outcome-item | 14 Gold | 14 Vàng | worklist.json |
| 654 | outcome-item | 17 Gold | 17 Vàng | worklist.json |
| 655 | table-title | Standard | Tiêu Chuẩn | worklist.json |
| 656 | page-title | Scuttle Party | Tiệc Cua | worklist.json |
| 657 | page-name | Scuttle Party | Tiệc Cua | worklist.json |
| 658 | table-title | Scuttle Party | Tiệc Cua | worklist.json |
| 659 | column-header | Round | Vòng | worklist.json |
| 660 | column-header | Extra Loot | Loot Thêm | worklist.json |
| 661 | cell | Completed Item Anvil | Đe Trang Bị Hoàn Chỉnh | worklist.json |
| 662 | page-title | Excluded Augments by Encounter | Nâng Cấp Bị Loại Theo Kỳ Ngộ | worklist.json |
| 663 | page-name | Excluded Augments by Encounter | Nâng Cấp Bị Loại Theo Kỳ Ngộ | worklist.json |
| 664 | table-title | Excluded Augments by Encounter | Nâng Cấp Bị Loại Theo Kỳ Ngộ | worklist.json |
| 665 | column-header | Encounter | Cuộc Gặp | worklist.json |
| 666 | column-header | Augments That No Longer Appear | Nâng Cấp Không Còn Xuất Hiện | worklist.json |
| 667 | cell | Cheaper Levels | Lên Cấp Rẻ Hơn | worklist.json |
| 668 | cell | Axe Crescendo, Bite Marks, Dancin' n' Prancin', He's Electric, Punch Line | Rìu Khúc Tột Đỉnh, Vết Cắn, Nhảy Múa Tung Tăng, Anh Chàng Sấm Sét, Cú Chốt | worklist.json |
| 669 | cell | Gwen's Gifts | Quà Của Gwen | worklist.json |
| 670 | cell | Crafted Crafting | Khéo Tay Hay Làm | tft.json |
| 671 | cell | Item Forge | Lò Rèn Trang Bị | worklist.json |
| 672 | cell | Latent Forge, Portable Forge, Salvage Bin, Salvage Bin+, Spreading Roots, Spreading Roots+, Flexible, Forged In Strength, Living Forge, Nesting Anvils, Nesting Anvils+, Sweet Treats, The Trait Tree, The Trait Tree+ | Lò Rèn Tiềm Ẩn, Lò Rèn Thần Thoại, Nhà Máy Tái Chế, Nhà Máy Tái Chế+, Cắm Rễ Phân Tán, Cắm Rễ Phân Tán+, Linh Hoạt, Tôi Luyện Sức Mạnh, Chế Tạo Tại Chỗ, Gói Trang Bị Bất Ngờ, Gói Trang Bị Bất Ngờ+, Món Quà Ngọt Ngào, Cây Tộc/Hệ, Cây Tộc/Hệ+ | worklist.json |
| 673 | cell | Reroll Subscription | Gói Roll Miễn Phí | worklist.json |
| 674 | cell | Patience Is A Virtue, Rolling For Days, Calculated Loss, Prismatic Ticket | Kiên Nhẫn Là Một Đức Tính, Xúc Xắc Vô Tận, Thua Có Tính Toán, Vé Kim Cương | worklist.json |
| 675 | cell | Scuttle Party | Tiệc Cua | worklist.json |
| 676 | cell | Crafted Crafting, Heartsteel Prismatic Tour+, Ionic Spark Prismatic Tour+, K/DA Prismatic Tour+, Pentakill Prismatic Tour+, True Damage Prismatic Tour | Khéo Tay Hay Làm, Heartsteel Nhạc Hội Muôn Màu+, Ionic Spark Nhạc Hội Muôn Màu+, K/DA Nhạc Hội Muôn Màu+, Pentakill Nhạc Hội Muôn Màu+, True Damage Nhạc Hội Muôn Màu | worklist.json |
| 677 | cell | Beat Drop | Nhịp Bùng Nổ | worklist.json |
| 678 | cell | Branching Out, Branching Out+, Cooking Pot, Salvage Bin, Salvage Bin+, Spreading Roots, Spreading Roots+, Cursed Crown, The Trait Tree, The Trait Tree+ | Phân Nhánh, Phân Nhánh+, Nồi Nấu Ăn, Nhà Máy Tái Chế, Nhà Máy Tái Chế+, Cắm Rễ Phân Tán, Cắm Rễ Phân Tán+, Vương Miện Hắc Hóa, Cây Tộc/Hệ, Cây Tộc/Hệ+ | worklist.json |
| 679 | cell | Emblem Ensemble | Bộ Ấn | worklist.json |
| 680 | cell | Branching Out, Branching Out+, Pandora's Items, Cooking Pot, Legion Of Threes, Pandora's Items II, Pandora's Items II+, Pandora's Items II++, Spreading Roots, Spreading Roots+, U.R.F, Arcanist Circlet, Beach Pop Circlet, Choreographer Circlet, Classical Circlet, Cursed Crown, Flexible, Heartsteel Circlet, Hitmaker Circlet, Illbeats Circlet, Ionic Spark Circlet, Jazz Circlet, K/DA Circlet, Pandora's Items III, Pentakill Circlet, Renegade Circlet, Rock Circlet, Slayer Circlet, Swiftstriker Circlet, The Trait Tree, The Trait Tree+, Trait Ladder, True Damage Circlet, Urf's Grab Bag, We Stick Together | Phân Nhánh, Phân Nhánh+, Trang Bị Pandora, Nồi Nấu Ăn, Quân Đoàn 3 Sao, Trang Bị Pandora II, Trang Bị Pandora II+, Trang Bị Pandora II++, Cắm Rễ Phân Tán, Cắm Rễ Phân Tán+, U.R.F, Vòng Tròn Pháp Sư, Vòng Tròn Beach Pop, Vòng Tròn Biên Đạo, Vòng Tròn Cổ Điển, Vương Miện Hắc Hóa, Linh Hoạt, Vòng Tròn Heartsteel, Vòng Tròn Hitmaker, Vòng Tròn Illbeats, Vòng Tròn Ionic Spark, Vòng Tròn Jazz, Vòng Tròn K/DA, Trang Bị Pandora III, Vòng Tròn Pentakill, Vòng Tròn Ngoại Đạo, Vòng Tròn Rock, Vòng Tròn Đồ Tể, Vòng Tròn Tốc Kích, Cây Tộc/Hệ, Cây Tộc/Hệ+, Thứ Hạng Tộc Hệ, Vòng Tròn True Damage, Túi Đồ Urf, Kề Vai Sát Cánh | worklist.json |
| 681 | cell | Lucky Treasure | Kho Báu May Mắn | worklist.json |
| 682 | cell | Latent Forge, Portable Forge, Forged In Strength, Living Forge, Nesting Anvils, Nesting Anvils+, Pandora's Items III, Radiant Relics, Sweet Treats | Lò Rèn Tiềm Ẩn, Lò Rèn Thần Thoại, Tôi Luyện Sức Mạnh, Chế Tạo Tại Chỗ, Gói Trang Bị Bất Ngờ, Gói Trang Bị Bất Ngờ+, Trang Bị Pandora III, Kho Thần Tích, Món Quà Ngọt Ngào | worklist.json |
| 683 | cell | Superstar | Siêu Sao | tft.json |
| 684 | cell | Weight The Worth, Worth the Wait, Worth the Wait II | Xứng Đáng Chờ Đợi, Chờ Đợi Xứng Đáng, Chờ Đợi Xứng Đáng II | worklist.json |
| 685 | page-title | Loot Orbs | Orb Loot | worklist.json |
| 686 | page-name | Loot Orbs | Orb Loot | worklist.json |
| 687 | owner-name | Loot Orbs | Orb Loot | worklist.json |
| 688 | owner-description | Loot orb rewards from PvE rounds | Phần Thưởng Orb Loot Từ Các Vòng PvE | worklist.json |
| 689 | table-title | Gray Until Stage 2 | Xám Đến Hết Giai Đoạn 2 | worklist.json |
| 690 | table-title | Gray Stage 3+ | Xám Từ Giai Đoạn 3+ | worklist.json |
| 691 | table-title | Blue Until Stage 3 | Xanh Đến Hết Giai Đoạn 3 | worklist.json |
| 692 | table-title | Blue Stage 4+ | Xanh Từ Giai Đoạn 4+ | worklist.json |
| 693 | table-title | Gold Stages 2–3 | Vàng Giai Đoạn 2–3 | worklist.json |
| 694 | outcome-item | Spatula or Frying Pan | Siêu Xẻng hoặc Chảo Vàng | worklist.json |
| 695 | table-title | Gold Stage 4+ | Vàng Từ Giai Đoạn 4+ | worklist.json |
| 696 | outcome-item | 13 Gold | 13 Vàng | worklist.json |
| 697 | table-title | Prismatic Stage 3+ | Kim Cương Từ Giai Đoạn 3+ | worklist.json |
| 698 | outcome-item | 24 Gold | 24 Vàng | worklist.json |
| 699 | page-title | Player Damage | Sát Thương Người Chơi | worklist.json |
| 700 | page-name | Player Damage | Sát Thương Người Chơi | worklist.json |
| 701 | table-title | Player Damage | Sát Thương Người Chơi | worklist.json |
| 702 | cell | Damage | Sát Thương | worklist.json |
| 703 | page-title | Shop Odds | Tỉ Lệ Cửa Hàng | worklist.json |
| 704 | page-name | Shop Odds | Tỉ Lệ Cửa Hàng | worklist.json |
| 705 | table-title | Shop Odds | Tỉ Lệ Cửa Hàng | worklist.json |
| 706 | page-title | PvE Round Loot | Loot Vòng PvE | worklist.json |
| 707 | page-name | PvE Round Loot | Loot Vòng PvE | worklist.json |
| 708 | table-title | Stage 1 | Giai Đoạn 1 | worklist.json |
| 709 | column-header | Odds | Tỉ Lệ | worklist.json |
| 710 | column-header | Orbs | Orb | worklist.json |
| 711 | cell | Component ×3 Gray ×3 | Thành Phần ×3 Xám ×3 | worklist.json |
| 712 | cell | Component ×3 Blue ×1 | Thành Phần ×3 Xanh ×1 | worklist.json |
| 713 | cell | Component ×2 Gray ×3 Blue ×1 | Thành Phần ×2 Xám ×3 Xanh ×1 | worklist.json |
| 714 | cell | Component ×2 Blue ×2 | Thành Phần ×2 Xanh ×2 | worklist.json |
| 715 | cell | Component ×5 Gray ×3 | Thành Phần ×5 Xám ×3 | worklist.json |
| 716 | cell | Component ×5 Blue ×1 | Thành Phần ×5 Xanh ×1 | worklist.json |
| 717 | cell | Component ×4 Blue ×1 | Thành Phần ×4 Xanh ×1 | worklist.json |
| 718 | cell | Component ×3 Blue ×2 | Thành Phần ×3 Xanh ×2 | worklist.json |
| 719 | cell | Component ×3 Gray ×5 | Thành Phần ×3 Xám ×5 | worklist.json |
| 720 | column-header | Components | Thành phần | messages.ts |
| 721 | cell | Component ×3 Gray ×1 | Thành Phần ×3 Xám ×1 | worklist.json |
| 722 | cell | Component ×2 Gray ×1 | Thành Phần ×2 Xám ×1 | worklist.json |
| 723 | cell | Component ×2 Blue ×1 | Thành Phần ×2 Xanh ×1 | worklist.json |
| 724 | cell | Component ×2 Gray ×2 | Thành Phần ×2 Xám ×2 | worklist.json |
| 725 | cell | Component ×2 Gray ×1 Gold ×1 | Thành Phần ×2 Xám ×1 Vàng ×1 | worklist.json |
| 726 | cell | Component ×2 Gray ×1 Blue ×1 | Thành Phần ×2 Xám ×1 Xanh ×1 | worklist.json |
| 727 | cell | Component ×2 Blue ×1 Gold ×1 | Thành Phần ×2 Xanh ×1 Vàng ×1 | worklist.json |
| 728 | cell | Component ×4 Gray ×1 | Thành Phần ×4 Xám ×1 | worklist.json |
| 729 | cell | Component ×4 Gray ×2 | Thành Phần ×4 Xám ×2 | worklist.json |
| 730 | cell | Component ×3 Gray ×1 Blue ×1 | Thành Phần ×3 Xám ×1 Xanh ×1 | worklist.json |
| 731 | cell | Component ×5 Gray ×1 | Thành Phần ×5 Xám ×1 | worklist.json |
| 732 | cell | Component ×3 Gray ×1 Gold ×1 | Thành Phần ×3 Xám ×1 Vàng ×1 | worklist.json |
| 733 | cell | Component ×3 Gray ×1 Prismatic ×1 | Thành Phần ×3 Xám ×1 Kim Cương ×1 | worklist.json |
| 734 | cell | Component ×3 Blue ×1 Gold ×1 | Thành Phần ×3 Xanh ×1 Vàng ×1 | worklist.json |
| 735 | cell | Component ×4 Gray ×1 Gold ×1 | Thành Phần ×4 Xám ×1 Vàng ×1 | worklist.json |
| 736 | cell | Component ×3 Gray ×2 | Thành Phần ×3 Xám ×2 | worklist.json |
| 737 | cell | Component ×3 Gray ×2 Blue ×1 | Thành Phần ×3 Xám ×2 Xanh ×1 | worklist.json |
| 738 | cell | Component ×4 Gray ×1 Blue ×1 | Thành Phần ×4 Xám ×1 Xanh ×1 | worklist.json |
| 739 | cell | Component ×2 Gray ×2 Prismatic ×1 | Thành Phần ×2 Xám ×2 Kim Cương ×1 | worklist.json |
| 740 | cell | Component ×3 Blue ×2 Gold ×1 | Thành Phần ×3 Xanh ×2 Vàng ×1 | worklist.json |
| 741 | cell | Component ×2 Gold ×1 Prismatic ×1 | Thành Phần ×2 Vàng ×1 Kim Cương ×1 | worklist.json |
| 742 | table-title | Components in the Whole Game (PvE Only) | Thành Phần Trong Cả Trận (Chỉ PvE) | worklist.json |
| 743 | cell | Odds | Tỉ Lệ | worklist.json |
| 744 | page-title | Mutually Exclusive Augments | Nâng Cấp Loại Trừ Nhau | worklist.json |
| 745 | page-name | Mutually Exclusive Augments | Nâng Cấp Loại Trừ Nhau | worklist.json |
| 746 | table-title | Mutually Exclusive Augments | Nâng Cấp Loại Trừ Nhau | worklist.json |
| 747 | column-header | Selected Augment | Nâng Cấp Đã Chọn | worklist.json |
| 748 | column-header | Excluded Augments | Nâng Cấp Bị Loại | worklist.json |
| 749 | cell | Arcanist Crown | Vương Miện Pháp Sư | tft.json |
| 750 | cell | Arcanist Circlet | Vòng Tròn Pháp Sư | tft.json |
| 751 | cell | Management Track | Tiến Trình Quản Lý | tft.json |
| 752 | cell | Management Track+, Stakeholder Management | Tiến Trình Quản Lý+, Quản Lý Cổ Đông | worklist.json |
| 753 | cell | Band of Thieves II | Băng Trộm II | tft.json |
| 754 | cell | Band of Thieves, Band of Thieves II+, Band of Thieves II++ | Băng Trộm, Băng Trộm II+, Băng Trộm II++ | worklist.json |
| 755 | cell | Band of Thieves I I+ | Băng Trộm II+ | worklist.json |
| 756 | cell | Band of Thieves, Band of Thieves II++ | Băng Trộm, Băng Trộm II++ | worklist.json |
| 757 | cell | Build A Bud | Tự Lập Đội | tft.json |
| 758 | cell | Weight The Worth | Xứng Đáng Chờ Đợi | tft.json |
| 759 | cell | Celestial Blessing III | Phước Lành Vũ Trụ III | tft.json |
| 760 | cell | Celestial Blessing, Celestial Blessing II | Thiên Giới Ban Phước, Phước Lành Vũ Trụ II | worklist.json |
| 761 | cell | Choreographer Crown | Vương Miện Biên Đạo | tft.json |
| 762 | cell | Choreographer Circlet | Vòng Tròn Biên Đạo | tft.json |
| 763 | cell | Cloning | Nhân Bản | tft.json |
| 764 | cell | Pandora's Bench | Hàng Chờ Pandora | tft.json |
| 765 | cell | Deadlier Blades | Kiếm Tử Thần | tft.json |
| 766 | cell | Salvage Bin+, Solo Plate, Spirit Of Redemption | Nhà Máy Tái Chế+, Khiên Đơn Đấu, Linh Hồn Chuộc Tội | worklist.json |
| 767 | cell | Deadlier Caps | Mũ Tử Thần | tft.json |
| 768 | cell | Rock Crown | Vương Miện Rock | tft.json |
| 769 | cell | Rock Circlet | Vòng Tròn Rock | tft.json |
| 770 | cell | Flexible | Linh Hoạt | tft.json |
| 771 | cell | Pandora's Items, Pandora's Items III, Pandora's Items II+, Pandora's Items II++, Salvage Bin+, The Trait Tree+, U.R.F | Trang Bị Pandora, Trang Bị Pandora III, Trang Bị Pandora II+, Trang Bị Pandora II++, Nhà Máy Tái Chế+, Cây Tộc/Hệ+, U.R.F | worklist.json |
| 772 | cell | Forged In Strength | Tôi Luyện Sức Mạnh | tft.json |
| 773 | cell | Nesting Anvils, Nesting Anvils+, Portable Forge, Sweet Treats | Gói Trang Bị Bất Ngờ, Gói Trang Bị Bất Ngờ+, Lò Rèn Thần Thoại, Món Quà Ngọt Ngào | worklist.json |
| 774 | cell | Heartsteel Crown | Vương Miện Heartsteel | tft.json |
| 775 | cell | Heartsteel Circlet | Vòng Tròn Heartsteel | tft.json |
| 776 | cell | Heartsteel Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu | tft.json |
| 777 | cell | Small Squad, Heartsteel Prismatic Tour+, Ionic Spark Prismatic Tour+, K/DA Prismatic Tour+, Pentakill Prismatic Tour+, True Damage Prismatic Tour | Biệt Đội Nhỏ, Heartsteel Nhạc Hội Muôn Màu+, Ionic Spark Nhạc Hội Muôn Màu+, K/DA Nhạc Hội Muôn Màu+, Pentakill Nhạc Hội Muôn Màu+, True Damage Nhạc Hội Muôn Màu | worklist.json |
| 778 | cell | Hedge Fund | Quỹ Phòng Hộ | tft.json |
| 779 | cell | Invested+, Invested++ | Đầu Tư+, Đầu Tư++ | worklist.json |
| 780 | cell | Hitmaker Crown | Vương Miện Hitmaker | tft.json |
| 781 | cell | Hitmaker Circlet | Vòng Tròn Hitmaker | tft.json |
| 782 | cell | Illbeats Crown | Vương Miện Illbeats | tft.json |
| 783 | cell | Illbeats Circlet | Vòng Tròn Illbeats | tft.json |
| 784 | cell | Investe d+ | Đầu Tư+ | worklist.json |
| 785 | cell | Investe d++ | Đầu Tư++ | worklist.json |
| 786 | cell | Ionic Spark Crown | Vương Miện Ionic Spark | tft.json |
| 787 | cell | Ionic Spark Circlet | Vòng Tròn Ionic Spark | tft.json |
| 788 | cell | Ionic Spark Prismatic Tour | Ionic Spark Nhạc Hội Muôn Màu | tft.json |
| 789 | cell | Heartsteel Prismatic Tour+, Ionic Spark Prismatic Tour+, K/DA Prismatic Tour+, Pentakill Prismatic Tour+, True Damage Prismatic Tour | Heartsteel Nhạc Hội Muôn Màu+, Ionic Spark Nhạc Hội Muôn Màu+, K/DA Nhạc Hội Muôn Màu+, Pentakill Nhạc Hội Muôn Màu+, True Damage Nhạc Hội Muôn Màu | worklist.json |
| 790 | cell | Jazz Crown | Vương Miện Jazz | tft.json |
| 791 | cell | Jazz Circlet | Vòng Tròn Jazz | tft.json |
| 792 | cell | Jeweled Lotus II | Khảm Bảo Thạch II | tft.json |
| 793 | cell | Jeweled Lotus | Khảm Bảo Thạch | tft.json |
| 794 | cell | K/ DA Crown | Vương Miện K/DA | worklist.json |
| 795 | cell | K/ DA Circlet | Vòng Tròn K/DA | worklist.json |
| 796 | cell | K/ DA Prismatic Tour | K/DA Nhạc Hội Muôn Màu | worklist.json |
| 797 | cell | Level Up! | Thăng Cấp! | tft.json |
| 798 | cell | Late Game Specialist | Hướng Đến Hồi Kết | tft.json |
| 799 | cell | Lucky Gloves | Đo Ni Đóng Giày | tft.json |
| 800 | cell | Lucky Gloves+, Makeshift Armor, Makeshift Armor II | Đo Ni Đóng Giày+, Giáp Tự Chế, Giáp Tự Chế II | worklist.json |
| 801 | cell | Slayer Crown | Vương Miện Đồ Tể | tft.json |
| 802 | cell | Slayer Circlet | Vòng Tròn Đồ Tể | tft.json |
| 803 | cell | Nesting Anvils | Gói Trang Bị Bất Ngờ | tft.json |
| 804 | cell | Nesting Anvils+, Portable Forge, Sweet Treats | Gói Trang Bị Bất Ngờ+, Lò Rèn Thần Thoại, Món Quà Ngọt Ngào | worklist.json |
| 805 | cell | Beach Pop Crown | Vương Miện Beach Pop | tft.json |
| 806 | cell | Beach Pop Circlet | Vòng Tròn Beach Pop | tft.json |
| 807 | cell | One Buff Two Buff | Một Bùa, Hai Bùa | tft.json |
| 808 | cell | Max Build | Đội Hình Tối Ưu | tft.json |
| 809 | cell | Supercombobulator | Bất Ngờ Siêu Cấp | tft.json |
| 810 | cell | Blind Box++, Silver Destiny++ | Hộp Mù++, Vận Mệnh Bạc++ | worklist.json |
| 811 | cell | Pandora's Items III | Trang Bị Pandora III | tft.json |
| 812 | cell | Pandora's Items, Pandora's Items II+, Pandora's Items II++, Slammin'+ | Trang Bị Pandora, Trang Bị Pandora II+, Trang Bị Pandora II++, Hạ Đo Ván+ | worklist.json |
| 813 | cell | Pentakill Crown | Vương Miện Pentakill | tft.json |
| 814 | cell | Pentakill Circlet | Vòng Tròn Pentakill | tft.json |
| 815 | cell | Pentakill Prismatic Tour | Pentakill Nhạc Hội Muôn Màu | tft.json |
| 816 | cell | Prismatic Destiny | Vận Mệnh Kim Cương | tft.json |
| 817 | cell | Blind Box II+, Blind Box+, Blind Box++, Gold Destiny+, Supercombobulator, Prismatic Destiny+, Silver Destiny+, Silver Destiny++ | Hộp Mù II+, Hộp Mù+, Hộp Mù++, Vận Mệnh Vàng+, Bất Ngờ Siêu Cấp, Vận Mệnh Kim Cương+, Vận Mệnh Bạc+, Vận Mệnh Bạc++ | worklist.json |
| 818 | cell | Prismatic Destin y+ | Vận Mệnh Kim Cương+ | worklist.json |
| 819 | cell | Renegade Crown | Vương Miện Ngoại Đạo | tft.json |
| 820 | cell | Renegade Circlet | Vòng Tròn Ngoại Đạo | tft.json |
| 821 | cell | Shopping Spree | Tín Đồ Mua Sắm | tft.json |
| 822 | cell | Trade Secto r+ | Khu Giao Dịch+ | worklist.json |
| 823 | cell | Sweet Treats | Món Quà Ngọt Ngào | tft.json |
| 824 | cell | Nesting Anvils+, Portable Forge | Gói Trang Bị Bất Ngờ+, Lò Rèn Thần Thoại | worklist.json |
| 825 | cell | Swiftstriker Crown | Vương Miện Tốc Kích | tft.json |
| 826 | cell | Swiftstriker Circlet | Vòng Tròn Tốc Kích | tft.json |
| 827 | cell | Tactician's Kitchen | Linh Thú Vào Bếp | tft.json |
| 828 | cell | Royalties | Tiền Bản Quyền | tft.json |
| 829 | cell | The Trait Tree | Cây Tộc/Hệ | tft.json |
| 830 | cell | U.R.F | U.R.F | tft.json |
| 831 | cell | The Trait Tre e+ | Cây Tộc/Hệ+ | worklist.json |
| 832 | cell | Trait Ladder | Thứ Hạng Tộc Hệ | tft.json |
| 833 | cell | Cursed Crown, Spreading Roots+, The Trait Tree+, Verticality, Verticality II, Verticality III | Vương Miện Hắc Hóa, Cắm Rễ Phân Tán+, Cây Tộc/Hệ+, Chỉ Một Con Đường, Chỉ Một Con Đường II, Chỉ Một Con Đường III | worklist.json |
| 834 | cell | True Damage Crown | Vương Miện True Damage | tft.json |
| 835 | cell | True Damage Circlet | Vòng Tròn True Damage | tft.json |
| 836 | cell | Classical Crown | Vương Miện Cổ Điển | tft.json |
| 837 | cell | Classical Circlet | Vòng Tròn Cổ Điển | tft.json |
| 838 | cell | Worth the Wait II | Chờ Đợi Xứng Đáng II | tft.json |
| 839 | cell | Bonus Gifts | Quà Tặng Thêm | tft.json |
| 840 | cell | Construct a Companion, Forge A Friend, Missed Connections | Người Bạn Vàng, Chế Tạo Bằng Hữu, Kết Nối Gián Đoạn | worklist.json |
| 841 | cell | Bonus Gift s+ | Quà Tặng Thêm+ | worklist.json |
| 842 | cell | Forge A Friend, Missed Connections | Chế Tạo Bằng Hữu, Kết Nối Gián Đoạn | worklist.json |
| 843 | cell | Booster Pac k+ | Gói Tăng Cường+ | worklist.json |
| 844 | cell | Plot Armor | Hào Quang Nhân Vật Chính | tft.json |
| 845 | cell | Celestial Blessing II | Phước Lành Vũ Trụ II | tft.json |
| 846 | cell | Celestial Blessing, Celestial Blessing III | Thiên Giới Ban Phước, Phước Lành Vũ Trụ III | worklist.json |
| 847 | cell | Clear Mind | Thông Thoáng | tft.json |
| 848 | cell | Cluttered Mind | Bừa Bộn | tft.json |
| 849 | cell | Cooking Pot | Nồi Nấu Ăn | tft.json |
| 850 | cell | Spreading Roots+, The Trait Tree+ | Cắm Rễ Phân Tán+, Cây Tộc/Hệ+ | worklist.json |
| 851 | cell | Cry Me A River | Giọt Lệ Bi Ai | tft.json |
| 852 | cell | Makeshift Armor, Makeshift Armor II | Giáp Tự Chế, Giáp Tự Chế II | worklist.json |
| 853 | cell | Double Trouble | Cặp Đôi Hoàn Cảnh | tft.json |
| 854 | cell | Electrocharge II | Tụ Điện II | tft.json |
| 855 | cell | Electrocharge | Tụ Điện | tft.json |
| 856 | cell | Epoch | Kỷ Nguyên | tft.json |
| 857 | cell | Epoc h+ | Kỷ Nguyên+ | worklist.json |
| 858 | cell | Gold Destiny | Vận Mệnh Vàng | tft.json |
| 859 | cell | Gold Destin y+ | Vận Mệnh Vàng+ | worklist.json |
| 860 | cell | Heart of Steel | Trái Tim Sắt Đá | tft.json |
| 861 | cell | Salvage Bin+, Solo Plate | Nhà Máy Tái Chế+, Khiên Đơn Đấu | worklist.json |
| 862 | cell | Heroic Grab Bag | Túi Đồ Siêu Hùng | tft.json |
| 863 | cell | Heroic Grab Bag+, Heroic Grab Bag++ | Túi Đồ Siêu Hùng+, Túi Đồ Siêu Hùng++ | worklist.json |
| 864 | cell | Heroic Grab Ba g+ | Túi Đồ Siêu Hùng+ | worklist.json |
| 865 | cell | Heroic Grab Ba g++ | Túi Đồ Siêu Hùng++ | worklist.json |
| 866 | cell | Hustler | Sống Vội | tft.json |
| 867 | cell | NO SCOUT NO PIVOT | NHẮM MẮT CHƠI BỪA | tft.json |
| 868 | cell | Dummify, Supercombobulator, Recombobulator | Hình Nhân Hóa, Bất Ngờ Siêu Cấp, Xoay Bài Tự Động | worklist.json |
| 869 | cell | Pandora's Items II | Trang Bị Pandora II | tft.json |
| 870 | cell | Pandora's Items, Pandora's Items III, Pandora's Items II+, Pandora's Items II++, Slammin'+ | Trang Bị Pandora, Trang Bị Pandora III, Trang Bị Pandora II+, Trang Bị Pandora II++, Hạ Đo Ván+ | worklist.json |
| 871 | cell | Pandora's Items I I+ | Trang Bị Pandora II+ | worklist.json |
| 872 | cell | Pandora's Items, Pandora's Items II++ | Trang Bị Pandora, Trang Bị Pandora II++ | worklist.json |
| 873 | cell | Piñata | Piñata | tft.json |
| 874 | cell | Dummify | Hình Nhân Hóa | tft.json |
| 875 | cell | Portable Forge | Lò Rèn Thần Thoại | tft.json |
| 876 | cell | Nesting Anvils, Nesting Anvils+, Sweet Treats | Gói Trang Bị Bất Ngờ, Gói Trang Bị Bất Ngờ+, Món Quà Ngọt Ngào | worklist.json |
| 877 | cell | Promised Protection | Thệ Ước Bảo Hộ | tft.json |
| 878 | cell | Seraphim's Staff | Trượng Đại Thiên Sứ | tft.json |
| 879 | cell | Solo Plate, Spirit Of Redemption | Khiên Đơn Đấu, Linh Hồn Chuộc Tội | worklist.json |
| 880 | cell | Slammin' | Hạ Đo Ván | tft.json |
| 881 | cell | Pandora's Items, Pandora's Items III, Pandora's Items II+, Pandora's Items II++ | Trang Bị Pandora, Trang Bị Pandora III, Trang Bị Pandora II+, Trang Bị Pandora II++ | worklist.json |
| 882 | cell | Slammin '+ | Hạ Đo Ván+ | worklist.json |
| 883 | cell | Solo Plate | Khiên Đơn Đấu | tft.json |
| 884 | cell | Spirit Of Redemption, Twin Guardians | Linh Hồn Chuộc Tội, Song Vệ | worklist.json |
| 885 | cell | Spirit Of Redemption | Linh Hồn Chuộc Tội | tft.json |
| 886 | cell | Spreading Roots | Cắm Rễ Phân Tán | tft.json |
| 887 | cell | Spreading Root s+ | Cắm Rễ Phân Tán+ | worklist.json |
| 888 | cell | Trade Sector | Khu Giao Dịch | tft.json |
| 889 | cell | Commerce Core, Trade Sector+ | Trung Tâm Thương Mại, Khu Giao Dịch+ | worklist.json |
| 890 | cell | Commerce Core | Trung Tâm Thương Mại | tft.json |
| 891 | cell | Worth the Wait | Chờ Đợi Xứng Đáng | tft.json |
| 892 | cell | Band of Thieves | Băng Trộm | tft.json |
| 893 | cell | Band of Thieves II+, Band of Thieves II++ | Băng Trộm II+, Băng Trộm II++ | worklist.json |
| 894 | cell | Branching Out | Phân Nhánh | tft.json |
| 895 | cell | Branching Ou t+ | Phân Nhánh+ | worklist.json |
| 896 | cell | Celestial Blessing | Thiên Giới Ban Phước | tft.json |
| 897 | cell | Celestial Blessing II, Celestial Blessing III | Phước Lành Vũ Trụ II, Phước Lành Vũ Trụ III | worklist.json |
| 898 | cell | Salvage Bi n+ | Nhà Máy Tái Chế+ | worklist.json |
| 899 | cell | Expedition | Cuộc Viễn Chinh | tft.json |
| 900 | cell | Good For Something | Được Cái Này Mất Cái Kia | tft.json |
| 901 | cell | Cybernetic Implants, Cybernetic Uplink | Cấy Ghép Siêu Công Nghệ, Trí Tuệ Siêu Công Nghệ | worklist.json |
| 902 | cell | Latent Forge | Lò Rèn Tiềm Ẩn | tft.json |
| 903 | cell | Pandora's Items | Trang Bị Pandora | tft.json |
| 904 | cell | Pandora's Items III, Pandora's Items II+, Pandora's Items II++, Slammin'+ | Trang Bị Pandora III, Trang Bị Pandora II+, Trang Bị Pandora II++, Hạ Đo Ván+ | worklist.json |
| 905 | cell | Silver Destiny | Vận Mệnh Bạc | tft.json |
| 906 | cell | Silver Destin y+ | Vận Mệnh Bạc+ | worklist.json |
| 907 | cell | Twin Guardians | Song Vệ | tft.json |
| 908 | cell | Hold the Line | Giữ Vững Hàng Ngũ | tft.json |
| 909 | page-title | Champion Pool | Bể Tướng | worklist.json |
| 910 | page-name | Champion Pool | Bể Tướng | worklist.json |
| 911 | table-title | Champion Pool | Bể Tướng | worklist.json |
| 912 | cell | Types | Loại | worklist.json |
| 913 | cell | Pool / Type | Bể / Loại | worklist.json |
| 914 | page-title | Encounter Odds | Tỉ Lệ Kỳ Ngộ | worklist.json |
| 915 | page-name | Encounter Odds | Tỉ Lệ Kỳ Ngộ | worklist.json |
| 916 | table-title | Encounter Odds | Tỉ Lệ Kỳ Ngộ | worklist.json |
| 917 | column-header | Description | Mô Tả | worklist.json |
| 918 | cell | Augment Crescendo | Khúc Cao Trào Nâng Cấp | worklist.json |
| 919 | cell | Augments this game will be silver, gold, then prismatic tier. | Các Nâng Cấp trong trận này sẽ ở bậc Bạc, Vàng, rồi Kim Cương. | worklist.json |
| 920 | cell | Each level costs 2 XP less. | Mỗi lần lên cấp tốn ít hơn 2 XP. | worklist.json |
| 921 | cell | Golden Gala | Gala Hoàng Kim | worklist.json |
| 922 | cell | All augments offered this game will be gold tier. | Tất cả Nâng Cấp nhận được trong trận này sẽ ở bậc Vàng. | worklist.json |
| 923 | cell | Scouting Party | Biệt Đội Trinh Sát | worklist.json |
| 924 | cell | Gain +1 Augment rerolls this game. | Nhận +1 lượt đổi Nâng Cấp trong trận này. | worklist.json |
| 925 | cell | Start with a completed item anvil. | Bắt đầu với 1 Đe Trang Bị Hoàn Chỉnh. | worklist.json |
| 926 | cell | Component Anvils | Đe Linh Kiện | worklist.json |
| 927 | cell | Start with 2 component anvils. | Bắt đầu với 2 Đe Linh Kiện. | worklist.json |
| 928 | cell | Gold Subscription | Gói Đăng Ký Vàng | worklist.json |
| 929 | cell | Every stage, gain a random amount of gold. All players gain the same amount. | Mỗi giai đoạn, nhận một lượng vàng ngẫu nhiên. Tất cả người chơi nhận lượng vàng bằng nhau. | worklist.json |
| 930 | cell | Golden Finale | Kết Thúc Hoàng Kim | worklist.json |
| 931 | cell | The last augment offered this game will be gold tier. | Nâng Cấp cuối cùng nhận được trong trận này sẽ ở bậc Vàng. | worklist.json |
| 932 | cell | Golden Prelude | Khúc Dạo Hoàng Kim | worklist.json |
| 933 | cell | The first augment offered this game will be gold tier. | Nâng Cấp đầu tiên nhận được trong trận này sẽ ở bậc Vàng. | worklist.json |
| 934 | cell | After the first 2 carousels, get a component and a consumable that breaks apart items. | Sau 2 vòng đi chợ đầu tiên, nhận 1 trang bị thành phần và 1 vật phẩm tiêu thụ có thể tháo rời trang bị. | worklist.json |
| 935 | cell | On Stage 3-3, all players gain 2 random completed items and 2 Reforgers. | Ở Giai Đoạn 3-3, tất cả người chơi nhận 2 trang bị hoàn chỉnh ngẫu nhiên và 2 Búa Rèn Lại. | worklist.json |
| 936 | cell | At the start of every stage, gain free Shop rerolls. | Vào đầu mỗi giai đoạn, nhận lượt Đổi Cửa Hàng miễn phí. | worklist.json |
| 937 | cell | Non-player combat rounds are replaced with crabs that drop bonus loot. | Các vòng giao tranh với quái được thay bằng những con cua cho thêm loot khi bị hạ. | worklist.json |
| 938 | cell | 2 Cost Start | Khởi Đầu Với Tướng 2 Vàng | worklist.json |
| 939 | cell | Start with a random 2-cost champion this game. | Bắt đầu với 1 tướng 2 vàng ngẫu nhiên trong trận này. | worklist.json |
| 940 | cell | 3 Cost Start | Khởi Đầu Với Tướng 3 Vàng | worklist.json |
| 941 | cell | Start with a random 3-cost champion this game. | Bắt đầu với 1 tướng 3 vàng ngẫu nhiên trong trận này. | worklist.json |
| 942 | cell | Upgraded Start | Nâng Cấp Khởi Điểm | worklist.json |
| 943 | cell | Start with a 2-star champion this game. | Bắt đầu với 1 tướng 2 sao trong trận này. | worklist.json |
| 944 | cell | Get an orb of powerful loot at 40 player health. | Nhận một quả cầu chứa loot mạnh khi còn 40 máu người chơi. | worklist.json |
| 945 | cell | Start with 3 random emblems. | Bắt đầu với 3 Ấn ngẫu nhiên. | worklist.json |
| 946 | cell | Prismatic Finale | Kết Thúc Tối Thượng | worklist.json |
| 947 | cell | The last augment round will be prismatic tier. | Vòng nâng cấp cuối cùng sẽ ở bậc Kim Cương. | worklist.json |
| 948 | cell | Prismatic Opener | Mở Đầu Với Nâng Cấp Kim Cương | worklist.json |
| 949 | cell | The first augment offered this game will be prismatic tier. | Nâng Cấp đầu tiên nhận được trong trận này sẽ ở bậc Kim Cương. | worklist.json |
| 950 | cell | Prismatic Party | Tiệc Kim Cương | worklist.json |
| 951 | cell | All augments offered this game will be prismatic tier. | Tất cả Nâng Cấp nhận được trong trận này sẽ ở bậc Kim Cương. | worklist.json |
| 952 | cell | Star Attraction | Sức Hút Tinh Tú | worklist.json |
| 953 | cell | Gain a 5-cost champion holding a recommended item that cannot be fielded until Stage 4-6. | Nhận 1 tướng 5 vàng mang trang bị đề xuất, nhưng không thể triển khai cho đến Giai Đoạn 4-6. | worklist.json |
| 954 | cell | On Stage 3-5, all players gain a Radiant Lucky Item Chest. | Ở Giai Đoạn 3-5, tất cả người chơi nhận 1 Rương Trang Bị May Mắn Ánh Sáng. | worklist.json |
| 955 | cell | Prismatic Tour | Nhạc Hội Muôn Màu | worklist.json |
| 956 | cell | All augments offered this game will be prismatic tier. Start with 3 different 1-cost Prismatic Tour members. | Tất cả Nâng Cấp nhận được trong trận này sẽ ở bậc Kim Cương. Khởi đầu với 3 thành viên Nhạc Hội Muôn Màu 1 vàng khác nhau. | worklist.json |
| 957 | cell | Gain another copy of your starting champion every 3 combats. | Nhận thêm 1 bản sao của tướng khởi đầu sau mỗi 3 vòng giao tranh. | worklist.json |
| 958 | card-name | Gold income | Thu nhập vàng | messages.ts |
| 959 | category-heading | Traits | Tộc hệ | messages.ts |
| 960 | category-heading | Champions | Tướng | messages.ts |
| 961 | category-heading | Augments | Nâng cấp | messages.ts |
| 962 | category-heading | Items | Trang bị | messages.ts |
| 963 | category-heading | Encounters | Gặp gỡ | worklist.json |
| 964 | category-heading | System | Hệ thống | messages.ts |
| 965 | table-group | How Bling Builds Up | Cách Tích Lũy Hào Nhoáng | worklist.json |
| 966 | table-group | Bank Gain and Chance by Stage | Lãi Ngân Hàng Và Tỉ Lệ Theo Giai Đoạn | worklist.json |
| 967 | table-group | Prices and Conditions by Cost | Giá Và Điều Kiện Theo Giá Tướng | worklist.json |
| 968 | table-group | Total by Decibels Allocated | Tổng Theo Decibel Đã Phân Bổ | worklist.json |
| 969 | table-group | Gold Dropped on Kill | Vàng Rơi Khi Hạ Gục | worklist.json |
| 970 | table-group | Groups | Nhóm | worklist.json |
| 971 | table-group | Odds | Tỉ Lệ | worklist.json |
| 972 | table-group | Beats Required per Emblem | Số Nhịp Cần Mỗi Ấn | worklist.json |
| 973 | table-group | Stage 2 | Giai Đoạn 2 | worklist.json |
| 974 | table-group | Stage 3 | Giai Đoạn 3 | worklist.json |
| 975 | table-group | Stage 4 | Giai Đoạn 4 | worklist.json |
| 976 | table-group | Stage 5+ | Giai Đoạn 5+ | worklist.json |
| 977 | table-group | Stage 1 | Giai Đoạn 1 | worklist.json |
| 978 | table-group | Components in the Whole Game (PvE Only) | Thành Phần Trong Cả Trận (Chỉ PvE) | worklist.json |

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

## comps (201)

### Cần dịch (20)

| # | Loại | EN | VI | Xuất hiện |
|---|---|---|---|---|
| 1 | comp-tips | Play when you have good items for Jax or good econ augment. Also good with Star Attraction Vi guarantee on 4-6 for 2 EDM spike. Swiftstriker is not important. You only need one of Kennen or Lillia 3star for Superstar Seraphine. | |  |
| 2 | comp-playstyle | Reroll · Renata Glasc carry | |  |
| 3 | comp-playstyle | Fast 8 · Yone carry | |  |
| 4 | comp-tips | Play any Heartsteel to unlock Smeech. Can go Guinsoo or Red-Buff on Kayle. | |  |
| 5 | comp-stage | Open with any win streak AP opener. You will need lots of gold and tempo because this is a pseudo fast 9 comp. Slam Kayle items. | |  |
| 6 | comp-tips | Before rolling on 9 for 5 costs, unlock Smeech with 9 traits (Ezreal + Lucian + Hitmaker can get this easily). Rell is good for +1 trait in R&B but your tank is flexible. Can also go for Thresh + Mel variation. | |  |
| 7 | comp-stage | Unlock Vlad on 8 and immediately transfer AP items. If healthy, you can sac Stage 4 and push level 9 by 5-1 / 5-2. Aim for around 70+ gold for the rolldown. | |  |
| 8 | comp-tips | Renekton items > Tank items > Ashe items. Jax 3 is luxury so only chase if you have lots of resources / high rolling. Build true tank items (avoid Sunfire / Evenshroud if possible) because the longer your tank stalls, the more AD Renekton ramps. | |  |
| 9 | comp-playstyle | Reroll · Renekton carry | |  |
| 10 | comp-stage | You can unlock Ashe on Stage 1 PvE. Slam items for Renekton and your tank and try to win streak if possible. | |  |
| 11 | comp-stage | Level to 6 and roll for 2* Renekton with 3 Beach Pop + Frontman + Swiftstriker. Econ back up to 50g and slow roll for 3*. | |  |
| 12 | comp-stage | Finish your 3* then push levels for more Jazz value. Make sure to unlock Zac on 7 with Beach Pop + Juggernauts. Cap with Vi / 5 costs. | |  |
| 13 | comp-playstyle | Fast 8 · Aurora carry | |  |
| 14 | comp-tips | Renekton is the default tank, but you can also play for Ksante 3 / Galio 3 / Zac 2 as an alternative. Ashe 3 is the main carry but ideally you have both Ashe + Jax fully itemized end game. Zeri caps the board. | |  |
| 15 | comp-stage | You can unlock Ashe in Stage 1 PvE. Prioritize Ashe items > Tank items > Jax items. | |  |
| 16 | comp-stage | Finish your 3* then push levels for more frontline. Leftover carry items on Jax. Zeri and Vi cap your board. | |  |
| 17 | comp-playstyle | Fast 8 · Infernal Idol carry | |  |
| 18 | comp-tips | Play as a winstreak comp unless you're really weak early, once you roll for your board you should be on the A side. Also don't go for big cashouts, anything 100+ is good enough to take for extra econ. | |  |
| 19 | comp-tips | Keep the Decibel levels balanced between AD / HP because there are diminishing returns maxing either stat. Outside of Braum, the frontline is flexible. Twisted Fate gives free anti-heal but if you can't reach him, build your own anti-heal item. | |  |
| 20 | comp-stage | Play for win streak. Slam every item for Draven / Kai'Sa. Generally, gold chance drop % is bait but if you're guaranteed to win, you can greed. | |  |

### Đã có sẵn — cần kiểm tra lại (181)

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
| 16 | comp-playstyle | Reroll · Jax carry | Reroll · Jax chủ lực | worklist.json |
| 17 | comp-stage | Roll 4 times before carousel to unlock Seraphine. Prioritize BIS on Jax items. You can also play around early Annie to unlock Tibbers. | Roll 4 lần trước vòng đi chợ để mở khóa Seraphine và đưa cô ấy vào sân. Ưu tiên trang bị chuẩn BIS cho Jax. Bạn cũng có thể xoay quanh Annie xuất hiện sớm để mở khóa Tibbers. | worklist.json |
| 18 | comp-stage | Level to 6 and roll for your 2* upgrades to stabilize and win streak Stage 3. Econ up and slow roll above 50g for 3*. | Lên cấp 6 và roll tìm các tướng 2 sao để ổn định đội hình, hướng đến chuỗi thắng ở Giai đoạn 3. Sau đó tích vàng và slow roll trên 50 vàng để tìm các tướng 3 sao. | worklist.json |
| 19 | comp-stage | If Lillia or Kennen 3 is too hard to get, abandon Seraphine's 4th 3* and get to 6 Bodyguard ASAP. Look for Vi for 2 EDM. Cap with Zeri. | Nếu quá khó để lên Lillia hoặc Kennen 3 sao, hãy bỏ mục tiêu 3 sao thứ tư là Seraphine và nhanh chóng lên mốc 6 Bodyguard. Tìm Vi để kích hoạt 2 EDM. Hoàn thiện đội hình bằng Zeri. | worklist.json |
| 20 | comp-tips | Play when you have high likelihood of hitting Renata BIS and can win streak. Jax takes whatever leftover items. Can also ditch Jax 3 and push for 5 cost duo carry instead. | Nên chơi khi có khả năng cao tìm được Renata cùng bộ BIS và có thể giữ chuỗi thắng. Jax sử dụng các trang bị còn dư. Bạn cũng có thể bỏ mục tiêu Jax 3 sao để lên cấp và hướng đến cặp đôi chủ lực 5 vàng. | worklist.json |
| 21 | comp-stage | Try not to slam anything short of BIS items for Renata or tank. If needed, you can lose early to get items on carousel. Prioritize Jax items last. | Cố gắng không ghép trang bị nếu chưa phải BIS cho Renata hoặc tướng chống chịu. Nếu cần, bạn có thể chủ động thua đầu game để lấy mảnh đồ ở vòng đi chợ. Ưu tiên trang bị cho Jax sau cùng. | worklist.json |
| 22 | comp-stage | Finish your 3* then level for 6 Bodyguard. If you have Jax 3 fully itemized, look for Vi for 2 EDM. Can also cap the board with Zeri. | Hoàn thành các tướng 3 sao rồi lên cấp để đạt 6 Bodyguard. Nếu Jax 3 sao đã có đủ trang bị, hãy tìm Vi để kích hoạt 2 EDM. Bạn cũng có thể dùng Zeri để nâng trần sức mạnh đội hình. | worklist.json |
| 23 | comp-tips | Viego only goes in on 9 after you unlock Smeech. On level 8, play a different Jazz or another Choreographer. Rakan and Sona are the mega max cap of the board. | Chỉ đưa Viego vào sân ở cấp 9, sau khi đã mở khóa Smeech. Ở cấp 8, hãy dùng một tướng Jazz khác hoặc một Choreographer khác. Rakan và Sona là những lựa chọn giúp đẩy trần sức mạnh đội hình lên cao nhất. | worklist.json |
| 24 | comp-playstyle | Fast 8 · Ahri carry | Fast 8 · Ahri chủ lực | worklist.json |
| 25 | comp-stage | Open with any upgraded AP opener and slam items for Ahri / Mel. If good Ahri or Mel collab, it may be worth fielding for Sona later. | Khởi đầu bằng bất kỳ đội hình AP nào có tướng đã nâng cấp và ghép sớm trang bị cho Ahri/Mel. Nếu có Ahri hoặc Mel Collab phù hợp, bạn có thể cân nhắc đưa vào sân để hướng đến Sona ở giai đoạn sau. | worklist.json |
| 26 | comp-stage | Add more Arcanists and frontline as you level up. This comp doesn't need any 1 or 2 costs end game so you can slam flexibly and sell them later. | Bổ sung thêm Arcanist và tướng chống chịu trong quá trình lên cấp. Đội hình này không cần tướng 1 hoặc 2 vàng ở cuối trận, vì vậy bạn có thể ghép đồ linh hoạt từ sớm rồi bán các tướng giữ đồ sau. | worklist.json |
| 27 | comp-stage | Level to 8 and roll for Ahri 2, Leona 2, and Mel. Once stable, push 9 for Smeech. Save a Viego on bench for post-Smeech. | Lên cấp 8 và roll tìm Ahri 2 sao, Leona 2 sao cùng Mel. Khi đội hình đã ổn định, lên cấp 9 để mở khóa Smeech. Giữ sẵn một Viego trên hàng chờ để đưa vào sau khi mở khóa Smeech. | worklist.json |
| 28 | comp-tips | Early Renata + Nasus is the best way to unlock early Thresh. If you itemize Vlad, make sure he has a mana item so he can cast the Chandelier. Positioning in this way will naturally unlock Vlad but you can move up units if needed. Play 6 Classical only with emblem. | Renata và Nasus xuất hiện sớm là cách tốt nhất để mở khóa Thresh từ sớm. Nếu ghép trang bị cho Vlad, hãy đảm bảo có một món hồi năng lượng để hắn tung kỹ năng Chandelier. Cách xếp đội hình trong ví dụ sẽ tự nhiên mở khóa Vlad, nhưng bạn có thể đẩy các tướng lên hàng trên nếu cần. Chỉ chơi 6 Classical khi có Ấn. | worklist.json |
| 29 | comp-playstyle | Fast 8 · Jhin carry | Fast 8 · Jhin chủ lực | worklist.json |
| 30 | comp-stage | Play Classical ASAP, preferably around Renata and Nasus. Samira can hold Jhin items, but she isn't great until 2* so prioritize playing stronger board. | Kích hoạt Classical càng sớm càng tốt, tốt nhất là xoay quanh Renata và Nasus. Samira có thể giữ trang bị cho Jhin, nhưng cô ấy không mạnh cho đến khi lên 2 sao, vì vậy hãy ưu tiên triển khai đội hình mạnh nhất hiện có. | worklist.json |
| 31 | comp-stage | Level and add in frontline for more stall. Econ up heavily. If all goes well, unlock Thresh by mid Stage 3. Itemize him immediately. | Tiếp tục lên cấp và bổ sung tướng chống chịu để kéo dài giao tranh. Tập trung tích vàng. Nếu mọi thứ thuận lợi, bạn sẽ mở khóa Thresh vào khoảng giữa Giai đoạn 3. Hãy ghép trang bị cho Thresh ngay khi mở khóa. | worklist.json |
| 32 | comp-stage | Level to 8 at 4-1/4-2 with Thresh unlocked. Position to unlock Vladimir. Look for Jhin 2, Thresh 2, and Mel then go 9 for Smeech / 5 costs. | Lên cấp 8 ở vòng 4-1/4-2 khi đã mở khóa Thresh. Xếp đội hình để mở khóa Vladimir. Tìm Jhin 2 sao, Thresh 2 sao và Mel, sau đó lên cấp 9 để bổ sung Smeech hoặc các tướng 5 vàng. | worklist.json |
| 33 | comp-tips | Play on heavy resource encounters like Scuttle Party or Prismatic Party. K/DA Sona to unlock Smeech then convert to Heartsteel Sona. Manager spots are flexible. Use Heartsteel and R&B for easy Smeech unlocks on 10. | Chơi khi gặp các vòng đặc biệt tạo nhiều tài nguyên như Scuttle Party hoặc Prismatic Party. Dùng K/DA Sona để mở khóa Smeech, sau đó chuyển sang Heartsteel Sona. Các vị trí Manager có thể linh hoạt. Dùng Heartsteel và R&B để dễ mở khóa Smeech ở cấp 10. | worklist.json |
| 34 | comp-playstyle | Fast 9 · Sona carry | Fast 9 · Sona chủ lực | worklist.json |
| 35 | comp-stage | Open early Collab and play for a win streak. You will need lots of HP to try and get to 10. You can field even more than 4 Collab but make sure you win. | Kích hoạt Collab từ sớm và hướng đến chuỗi thắng. Bạn sẽ cần rất nhiều máu để cố gắng lên cấp 10. Có thể đưa vào sân hơn 4 Collab, nhưng hãy đảm bảo đội hình đủ mạnh để thắng. | worklist.json |
| 36 | comp-stage | Continue win streaking and printing Collab. You can also go up to 5 Collab for even more resource generation as long as you have a strong board. | Tiếp tục giữ chuỗi thắng và tận dụng Collab để tạo thêm tài nguyên. Bạn cũng có thể nâng lên 5 Collab để tăng lượng tài nguyên nhận được, miễn là đội hình vẫn đủ mạnh. | worklist.json |
| 37 | comp-stage | Begin to sac rounds and prepare for a fast 9. You likely will need to roll some on 9 first to stabilze before going to 10. | Bắt đầu chấp nhận thua một vài vòng và chuẩn bị Fast 9. Có thể bạn sẽ cần roll một chút sau khi lên cấp 9 để ổn định đội hình trước khi hướng đến cấp 10. | worklist.json |
| 38 | comp-tips | Seraphine is optional carry but she can accelerate your econ heavily. Can also chase Evelynn 3* or Kai'Sa 3* as an alternative duo carry. | Seraphine là chủ lực phụ không bắt buộc, nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Bạn cũng có thể nhắm đến Evelynn 3 sao hoặc Kai'Sa 3 sao làm cặp chủ lực thay thế. | worklist.json |
| 39 | comp-playstyle | Reroll · Lillia carry | Reroll · Lillia chủ lực | worklist.json |
| 40 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Slam items on Lillia for win streak. Don't spend any gold into EXP. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Ghép sớm trang bị cho Lillia để giữ chuỗi thắng. Không dùng vàng để mua EXP. | worklist.json |
| 41 | comp-stage | Slow roll above 50g on level 5 for your K/DA units and Seraphine. Once you finish 1 cost 3*, level to 6 and roll for the 2 costs. | Slow roll trên 50 vàng ở cấp 5 để tìm các tướng K/DA và Seraphine. Sau khi hoàn thành tướng 1 vàng 3 sao, lên cấp 6 và roll tìm các tướng 2 vàng. | worklist.json |
| 42 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Rush for 15 K/DA and frontline units. Akali 2 with items cap your board. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Hướng đến 15 K/DA cùng các tướng tuyến trước. Akali 2 sao có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 43 | comp-tips | Tank Leona or Galio 2 until you scale Mundo 2 with max HP. Nunu holds utility / mana items. Use Gragas + any Heartsteel / R&B unit to unlock Smeech at 9. | Dùng Leona hoặc Galio 2 sao làm tank cho đến khi có thể nâng Mundo 2 sao với lượng Máu tối đa. Nunu giữ các trang bị hỗ trợ/hồi năng lượng. Dùng Gragas cùng bất kỳ tướng Heartsteel hoặc R&B nào để mở khóa Smeech ở cấp 9. | worklist.json |
| 44 | comp-playstyle | Fast 9 · Zeri carry | Fast 9 · Zeri chủ lực | worklist.json |
| 45 | comp-stage | Ideally play for win streak around 2* upgraded units. Slam anything usable with a heavy priority on Sword components. | Lý tưởng nhất là đánh chuỗi thắng với các tướng 2 sao đã nâng cấp. Ghép sớm mọi trang bị có thể sử dụng, đặc biệt ưu tiên các mảnh Kiếm B.F. | worklist.json |
| 46 | comp-stage | Maintain your win streak. The goal will be to get to Stage 4 healthy and trade HP while skipping 8. Look for econ augments to early level or item augments. | Duy trì chuỗi thắng. Mục tiêu là bước vào Giai đoạn 4 với lượng máu cao, chấp nhận mất máu trong giai đoạn này và bỏ qua cấp 8. Tìm lõi kinh tế để lên cấp sớm hoặc lõi trang bị. | worklist.json |
| 47 | comp-stage | If healthy, you can sac Stage 4 and push level 9 by 5-1 / 5-2. Aim for around 70+ gold for the rolldown. Look for 9 traits to unlock Smeech. | Nếu còn nhiều máu, bạn có thể chấp nhận thua ở Giai đoạn 4 và lên cấp 9 vào vòng 5-1/5-2. Cố gắng giữ khoảng 70 vàng trở lên để xả vàng. Tìm cách kích hoạt 9 tộc/hệ để mở khóa Smeech. | worklist.json |
| 48 | comp-tips | Nasus is the default tank, but you can also play for Galio / Ksante 3 main tank. Ezreal 3 is the main carry but ideally you have both Ezreal / Lucian fully itemized end game. Always end the game on 4 Encore. | Nasus là lựa chọn tank mặc định, nhưng bạn cũng có thể dùng Galio/K'Sante 3 sao làm chống chịu chính. Ezreal 3 sao là chủ lực chính, nhưng lý tưởng nhất là cả Ezreal và Lucian đều có đủ trang bị ở cuối trận. Luôn kết thúc trận với 4 Encore. | worklist.json |
| 49 | comp-playstyle | Reroll · Ezreal carry | Reroll · Ezreal chủ lực | worklist.json |
| 50 | comp-stage | Open with a win streak Ezreal start and itemize him ASAP. If you play 3 Heartsteel, bias Ezreal. Tank Sett 2 early. | Khởi đầu bằng Ezreal có khả năng giữ chuỗi thắng và ghép trang bị cho cậu ấy càng sớm càng tốt. Nếu chơi 3 Heartsteel, hãy ưu tiên Ezreal. Dùng Sett 2 sao làm tank đầu game. | worklist.json |
| 51 | comp-stage | Finish your 3* then push levels for more 4 Encore. Leftover utility / AD on Lucian. Any 4 Encore will do, but Jhin / Yuumi are best. | Hoàn thành các tướng 3 sao rồi lên cấp để bổ sung thêm 4 Encore. Trang bị hỗ trợ/STVL còn dư cho Lucian. Tướng 4 Encore nào cũng dùng được, nhưng Jhin/Yuumi là lựa chọn tốt nhất. | worklist.json |
| 52 | comp-tips | Only play with early Xayah (before Stage 3 carousel) with reasonable AD items + can make interest gold to unlock Janna too. Only take Beast Scroll for Level 11 if very confident 1 or fewer people can out cap you on 9. Position Janna to tornado enemy carry on other side. | Chỉ chơi khi có Xayah từ sớm (trước vòng đi chợ Giai đoạn 3), kèm trang bị STVL tương đối phù hợp và có thể tích đủ vàng lợi tức để mở khóa Janna. Chỉ chọn Beast Scroll để lên cấp 11 nếu bạn rất tự tin rằng có không quá một người chơi khác có thể đẩy trần sức mạnh đội hình cao hơn bạn ở cấp 9. Xếp Janna để cô ấy hất lốc vào chủ lực địch ở phía đối diện. | worklist.json |
| 53 | comp-playstyle | Fast 9 · Xayah carry | Fast 9 · Xayah chủ lực | worklist.json |
| 54 | comp-stage | Do not angle for this composition unless you hit an early Xayah and are ahead / win streaking. If lose streaking, avoid this line. | Đừng định hướng đội hình này trừ khi bạn có Xayah từ sớm và đang có lợi thế/giữ chuỗi thắng. Nếu đang chuỗi thua, hãy tránh đi theo bài này. | worklist.json |
| 55 | comp-stage | Field Xayah ASAP to start stacking damage for Wukong / interest for Janna. If very rich, you can unlock Alune early on 7. | Đưa Xayah vào sân càng sớm càng tốt để bắt đầu tích sát thương cho Wukong và tích vàng lợi tức để mở khóa Janna. Nếu rất dư dả, bạn có thể mở khóa Alune sớm ở cấp 7. | worklist.json |
| 56 | comp-stage | Level to 8 and roll until you have Xayah 2 + Wukong 2 then push 9. If the lobby is very high cap, take Scroll of Prayer to be safe. | Lên cấp 8 và roll cho đến khi có Xayah 2 sao cùng Wukong 2 sao, sau đó lên cấp 9. Nếu lobby có trần sức mạnh rất cao, hãy chọn Scroll of Prayer để an toàn hơn. | worklist.json |
| 57 | comp-tips | Best with True Damage start so you can begin getting extra resources. Position Kennen on same side as enemy carry. If you can't get a big True Damage cash out, look for 60 cashouts for duplicators. | Mạnh nhất khi khởi đầu bằng True Damage để bắt đầu nhận thêm tài nguyên. Xếp Kennen cùng phía với chủ lực địch. Nếu không thể đạt mốc cash out True Damage lớn, hãy nhắm các mốc cash out 60 để lấy Máy Nhân Bản. | worklist.json |
| 58 | comp-playstyle | Reroll · Kennen carry | Reroll · Kennen chủ lực | worklist.json |
| 59 | comp-stage | Slam items on Kennen for win streak on A-Side True Damage. Don't spend any gold into EXP. If you need to lose streak, play B-side True Damage instead. | Ghép sớm trang bị cho Kennen để giữ chuỗi thắng ở nhánh A-Side True Damage. Không dùng vàng để mua EXP. Nếu cần đánh chuỗi thua, hãy chơi nhánh B-Side True Damage. | worklist.json |
| 60 | comp-stage | Slow roll above 50g on level 5 for Kennen 3 then push levels. You may want to do a smaller cash out for gold / dupes. | Slow roll trên 50 vàng ở cấp 5 để tìm Kennen 3 sao rồi tiếp tục lên cấp. Bạn có thể cân nhắc cash out nhỏ hơn để lấy vàng/Máy Nhân Bản. | worklist.json |
| 61 | comp-stage | Rush 6 Bodyguards as your default level 8 board. Akali ideally caps your board. If you get to 9, look for Vi / EDM. | Hướng đến 6 Bodyguard làm khung mặc định ở cấp 8. Akali là lựa chọn lý tưởng để hoàn thiện đội hình. Nếu lên được cấp 9, hãy tìm Vi/EDM. | worklist.json |
| 62 | comp-tips | Only Recommended with Hearthsteel Emblem. Bias Alune + Yone. Swap Yone Bias to Aphelios 2 lategame if you have items for him. | Chỉ khuyến nghị chơi khi có Ấn Heartsteel. Ưu tiên Alune và Yone. Về cuối trận, nếu có trang bị phù hợp cho Aphelios, hãy chuyển ưu tiên từ Yone sang Aphelios 2 sao. | worklist.json |
| 63 | comp-stage | Play around a win streak Hearsteel opener with Kayn / Ezreal holding items. Slam all items -- this comp can pretty much use everything. | Xoay quanh khung Heartsteel đầu game có khả năng giữ chuỗi thắng, dùng Kayn/Ezreal làm tướng giữ trang bị. Ghép sớm mọi trang bị có thể dùng được — đội hình này tận dụng được gần như tất cả. | worklist.json |
| 64 | comp-stage | Flex in other frontline traits such as Frontman and Bodyguards while pushing levels. If ahead, you can unlock Alune early on 7. | Trong quá trình lên cấp, linh hoạt bổ sung các tộc/hệ tuyến trước khác như Frontman và Bodyguard. Nếu đang có lợi thế, bạn có thể mở khóa Alune sớm ở cấp 7. | worklist.json |
| 65 | comp-stage | Level to 8 and roll for Yone 2 / Alune 2 to unlock Aphelios. | Lên cấp 8 và roll tìm Yone 2 sao cùng Alune 2 sao để mở khóa Aphelios. | worklist.json |
| 66 | comp-tips | Can also tank Ekko + Braum instead of Ksante + Kennen. If you can't get Akali, look for Yasuo + Yone instead. | Bạn cũng có thể dùng Ekko và Braum làm tank thay cho K'Sante và Kennen. Nếu không tìm được Akali, hãy tìm Yasuo và Yone thay thế. | worklist.json |
| 67 | comp-playstyle | Reroll · Senna carry | Reroll · Senna chủ lực | worklist.json |
| 68 | comp-stage | Get 3 True Damage online ASAP. It's better to A-side win streak but you can also play for B-side lose streak if you have no slams / upgrades. | Kích hoạt 3 True Damage càng sớm càng tốt. Tốt nhất nên đánh chuỗi thắng ở nhánh A-Side, nhưng bạn cũng có thể chọn chuỗi thua ở nhánh B-Side nếu chưa có trang bị ghép sớm hoặc tướng nâng cấp. | worklist.json |
| 69 | comp-stage | If A-Side, maintain win streak and play standard. If you are lose streaking heavily, level to 7 at 3-5 and roll for upgrades. Then cash out and flip to A-side. | Nếu chơi A-Side, hãy duy trì chuỗi thắng và vận hành như bình thường. Nếu đang thua liên tục, lên cấp 7 ở vòng 3-5 và roll tìm nâng cấp. Sau đó cash out rồi chuyển sang A-Side. | worklist.json |
| 70 | comp-stage | Aim to have Senna 2 with upgraded tank 2* latest by 4-1. Cash out ASAP, everyone wants to be strong now. You can chase more 3* or level for 5 costs. | Cố gắng có Senna 2 sao cùng một tướng chống chịu 2 sao đã nâng cấp chậm nhất vào vòng 4-1. Cash out càng sớm càng tốt vì đây là lúc mọi người chơi đều cần tăng sức mạnh. Sau đó có thể tiếp tục tìm thêm tướng 3 sao hoặc lên cấp để bổ sung tướng 5 vàng. | worklist.json |
| 71 | comp-tips | Seraphine is optional carry but she can accelerate your econ heavily. Tristana 3 / Swain 3 is nice to have but luxury. End game, transfer utility items (Void Staff / Morello / Red Buff) to Teemo and carry Seraphine 3 with pure AP items. | Seraphine là chủ lực phụ không bắt buộc, nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Tristana 3 sao/Swain 3 sao là những nâng cấp tốt nhưng không thiết yếu. Cuối trận, chuyển các trang bị hỗ trợ (Void Staff/Morello/Red Buff) sang Teemo và dồn trang bị SMPT thuần cho Seraphine 3 sao làm chủ lực. | worklist.json |
| 72 | comp-playstyle | Reroll · Ziggs carry | Reroll · Ziggs chủ lực | worklist.json |
| 73 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Always field max Hyperpop to generate hype. Slam Ziggs / Kobuko items. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Luôn triển khai số lượng Hyperpop tối đa để tạo Hype. Ghép trang bị cho Ziggs/Kobuko. | worklist.json |
| 74 | comp-stage | Slow roll above 50g on level 5 for Ziggs, Kobuko, Seraphine, and Lulu. Finish 3 items Ziggs and Kobuko. | Slow roll trên 50 vàng ở cấp 5 để tìm Ziggs, Kobuko, Seraphine và Lulu. Hoàn thiện 3 món trang bị cho cả Ziggs và Kobuko. | worklist.json |
| 75 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Level up for Choreographer or Arcanist. Teemo 2 with items caps your board. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Lên cấp để thêm Choreographer hoặc Arcanist. Teemo 2 sao có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 76 | comp-tips | Leona is flex. Gwen's Shroud gets max value if you clump, but greed it less if facing big AOE spells. Annie provides free anti-heal, but its not very reliable late game. | Leona là vị trí linh hoạt. Gwen's Shroud đạt hiệu quả tối đa khi xếp đội hình cụm lại, nhưng đừng quá tham giữ vị trí này nếu gặp đối thủ có kỹ năng diện rộng mạnh. Annie có sẵn hiệu ứng giảm hồi máu, nhưng về cuối trận hiệu quả không ổn định. | worklist.json |
| 77 | comp-playstyle | Fast 8 · Gwen carry | Fast 8 · Gwen chủ lực | worklist.json |
| 78 | comp-stage | Open with upgraded Ionic Spark and slam items on Yunara for Jinx.  If you have Rageblade, prioritize 2 Frontman on 4 -> 2 Swiftstriker on 5. | Khởi đầu với các tướng Ionic Spark đã nâng cấp và ghép trang bị cho Yunara để giữ đồ cho Jinx. Nếu có Cuồng Đao Guinsoo, ưu tiên kích hoạt 2 Frontman ở cấp 4 rồi 2 Swiftstriker ở cấp 5. | worklist.json |
| 79 | comp-stage | If you are far ahead, you can level to 7 early to unlock Jinx. You can also go for 7 Ionic Spark on level 7 to get consumables. | Nếu đang có lợi thế lớn, bạn có thể lên cấp 7 sớm để mở khóa Jinx. Ngoài ra, có thể hướng đến 7 Ionic Spark ở cấp 7 để nhận thêm vật phẩm tiêu hao. | worklist.json |
| 80 | comp-stage | Level to 8 and look for Jinx 2 and Shyvana 2. Aurora holds items until you unlock Gwen. Cap the board with Miss Fortune on 9. | Lên cấp 8 và tìm Jinx 2 sao cùng Shyvana 2 sao. Aurora giữ trang bị cho đến khi bạn mở khóa Gwen. Hoàn thiện đội hình bằng Miss Fortune ở cấp 9. | worklist.json |
| 81 | comp-tips | Jazz emblem not necessary, but it is quite strong. ILLBEATS should be even split of AP / HP. Main carries are Mel / Yuumi (AP) + Jinx (AD) > Leftover items on Smeech (AD). | Ấn Jazz không bắt buộc nhưng khá mạnh. Với ILLBEATS, hãy chia đều giữa SMPT và Máu. Các chủ lực chính là Mel/Yuumi (SMPT) và Jinx (STVL); trang bị STVL còn dư có thể đưa cho Smeech. | worklist.json |
| 82 | comp-playstyle | Fast 8 · Jinx carry | Fast 8 · Jinx chủ lực | worklist.json |
| 83 | comp-stage | Look for any upgraded AP opener and play for win streak. Example shown: Zoe can hold items. Outside of Blue Buff don't overgreed for BIS. | Tìm bất kỳ đội hình AP đầu game nào có tướng đã nâng cấp và hướng đến chuỗi thắng. Ví dụ trong hình: Zoe có thể giữ trang bị. Ngoài Bùa Xanh, đừng quá cố chấp chờ đủ bộ BIS. | worklist.json |
| 84 | comp-stage | Flex in more Arcanists and frontline. Focus heavily on econ and items. Finish your Mel and tank items. | Linh hoạt bổ sung thêm Arcanist và tướng chống chịu tuyến trước. Tập trung cao độ vào việc tích vàng và ghép trang bị. Hoàn thiện trang bị cho Mel và dàn tank. | worklist.json |
| 85 | comp-stage | Level and roll for Jinx 2 and upgraded frontline. Play around whoever you upgrade first between Yuumi / Mel. Once stable, go 9 for 5 costs. | Lên cấp và roll tìm Jinx 2 sao cùng dàn chống chịu đã nâng cấp. Xây dựng đội hình xoay quanh Yuumi hoặc Mel, tùy tướng nào được nâng cấp trước. Khi đội hình đã ổn định, lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 86 | comp-playstyle | Fast 8 · Kayle carry | Fast 8 · Kayle chủ lực | worklist.json |
| 87 | comp-stage | Keep prioritizing win streak and fielding strongest board. Unlock Kayle early if you are ahead. Hold Jazz units on the bench as you push levels. | Tiếp tục ưu tiên giữ chuỗi thắng và triển khai đội hình mạnh nhất có thể. Nếu đang có lợi thế, hãy mở khóa Kayle sớm. Trong lúc lên cấp, giữ các tướng Jazz trên hàng chờ để chuẩn bị cho giai đoạn sau. | worklist.json |
| 88 | comp-stage | Fast 8 and look for Kayle 2 with upgraded frontline. Once stable enough, start saving and pushing 9 to get to Smeech. | Fast 8 và roll tìm Kayle 2 sao cùng dàn chống chịu tuyến trước đã nâng cấp. Khi đội hình đủ ổn định, bắt đầu tích vàng và lên cấp 9 để hướng đến Smeech. | worklist.json |
| 89 | comp-tips | Hold onto an Ezreal and Lucian to unlock Smeech. Yone only goes in after you unlock Smeech. Rell 2 is the end game tank but you may want to tank Swain 2 / Galio 2 until you get upgrades. If you are poor, consider an econ augment late to unlock Pyke. | Giữ lại Ezreal và Lucian để mở khóa Smeech. Chỉ đưa Yone vào sân sau khi đã mở khóa Smeech. Rell 2 sao là tank cuối trận, nhưng trong lúc chờ nâng cấp, bạn có thể dùng Swain 2 sao/Galio 2 sao làm chống chịu. Nếu đang thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 90 | comp-playstyle | Fast 8 · Vayne carry | Fast 8 · Vayne chủ lực | worklist.json |
| 91 | comp-stage | Open with a strong AD opener, preferably around Gnar Juggernauts. Slam generic AD items and Tank items for a win streak. | Khởi đầu bằng đội hình STVL mạnh, tốt nhất là xoay quanh Gnar và các Juggernaut. Ghép sớm các trang bị STVL đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 92 | comp-stage | Ideally start holding more Juggernauts to pair with the either Pentakill opener. If ahead, unlock level to 7 early to unlock Vayne. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Pentakill đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Vayne. | worklist.json |
| 93 | comp-stage | Unlock Pyke + Vlad + roll for Vayne 2 on level 8. You can push levels once you upgrade Vayne + frontline. Leftover AP on Vlad, AD on Pyke | Mở khóa Pyke và Vlad, đồng thời roll tìm Vayne 2 sao ở cấp 8. Bạn có thể tiếp tục lên cấp sau khi nâng cấp được Vayne và dàn chống chịu. Đồ SMPT còn dư cho Vlad, đồ STVL còn dư cho Pyke. | worklist.json |
| 94 | comp-tips | Position open in the center for Zoe to snipe the enemy carry unit. Mel / Vlad can flex in if you have emblems or extra team spot. Can also flex in other emblems like Beach Pop or Arcanist. | Để trống vị trí ở giữa hàng sau để Zoe có thể nhắm vào chủ lực địch. Có thể linh hoạt thêm Mel/Vlad nếu có Ấn hoặc còn vị trí trong đội hình. Các Ấn khác như Beach Pop hoặc Arcanist cũng có thể sử dụng. | worklist.json |
| 95 | comp-playstyle | Reroll · Karthus carry | Reroll · Karthus chủ lực | worklist.json |
| 96 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. You can temporarily carry other Arcanists like Zoe until you get Karthus 2. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Tạm thời có thể dùng các Arcanist khác như Zoe làm chủ lực cho đến khi tìm được Karthus 2 sao. | worklist.json |
| 97 | comp-stage | Finish your 4th 3* and start leveling for more frontline. Level up for 6 Juggernauts, Beach Pop, or more Arcanists as needed. | Hoàn thành tướng 3 sao thứ tư rồi bắt đầu lên cấp để bổ sung thêm chống chịu. Tùy tình hình, lên cấp để đạt 6 Juggernaut, thêm Beach Pop hoặc bổ sung Arcanist. | worklist.json |
| 98 | comp-tips | Composition is flexible as long as you get to the upgraded Juggernaut frontline. If you have AP items but no Rageblade, can consider pivoting to Arcanists (Mel + Vlad). Juggernaut emblem is best on a carry. | Đội hình khá linh hoạt, miễn là bạn nâng cấp được dàn Juggernaut tuyến trước. Nếu có trang bị SMPT nhưng không có Cuồng Đao Guinsoo, có thể cân nhắc chuyển sang Arcanist (Mel + Vlad). Ấn Juggernaut tốt nhất nên đưa cho một tướng chủ lực. | worklist.json |
| 99 | comp-playstyle | Fast 8 · Zac carry | Fast 8 · Zac chủ lực | worklist.json |
| 100 | comp-stage | Open with a strong AP opener, preferably around Juggernauts. Slam generic AP items and Tank items for a win streak. | Khởi đầu bằng đội hình AP mạnh, tốt nhất là xoay quanh các Juggernaut. Ghép sớm trang bị SMPT đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 101 | comp-stage | Ideally start holding more Juggernauts to pair with the either Pentakill or Beach Pop opener. If ahead, unlock level to 7 early to unlock Kayle and Zac. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Pentakill hoặc Beach Pop đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Kayle và Zac. | worklist.json |
| 102 | comp-stage | Level and roll for 6 Juggernauts + Kayle and a duo-carry. You can push 9 when you hit upgraded item holders. Leftover AD items on Vi. | Lên cấp và roll để kích hoạt 6 Juggernaut, đồng thời tìm Kayle và một chủ lực phụ. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Vi. | worklist.json |
| 103 | comp-tips | Items are very flexible so slam anything that make sense. The composition isn't high cap so make sure to play for a strong Stage 3 + 4 to guarantee good placements. If you are poor, consider an econ augment late to unlock Pyke. | Trang bị của đội hình này rất linh hoạt, vì vậy hãy ghép sớm những món hợp lý. Đội hình không có trần sức mạnh quá cao, nên hãy đảm bảo có Giai đoạn 3 và 4 đủ mạnh để đạt thứ hạng tốt. Nếu thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 104 | comp-stage | Level and roll for Vayne 2 and 4 Trickshot. You can push 9 when you hit upgraded item holders. Leftover AD items on Pyke / Draven. | Lên cấp và roll tìm Vayne 2 sao cùng 4 Trickshot. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Pyke/Draven. | worklist.json |
| 105 | comp-tips | Your choice of AP carry is flexible as long as you get to the upgraded Juggernaut frontline. In this example, Yuumi + Taliyah is core, but you can also play Mel + Vlad, TF + Vayne, etc. It may be worth holding an early 5 cost on Stage 3 to unlock Taliyah during PvE rounds. | Bạn có thể chọn chủ lực AP linh hoạt, miễn là nâng cấp được dàn Juggernaut tuyến trước. Trong ví dụ này, Yuumi + Taliyah là bộ đôi cốt lõi, nhưng cũng có thể chơi Mel + Vlad, TF + Vayne, v.v. Có thể giữ một tướng 5 vàng từ sớm ở Giai đoạn 3 để mở khóa Taliyah trong các vòng PvE. | worklist.json |
| 106 | comp-stage | Open with a strong AP opener, preferably around Juggernauts and Beach Pop. Slam generic AP items and Tank items for a win streak. | Khởi đầu bằng đội hình AP mạnh, tốt nhất là xoay quanh Juggernaut và Beach Pop. Ghép sớm trang bị SMPT đa dụng và trang bị chống chịu để giữ chuỗi thắng. | worklist.json |
| 107 | comp-stage | Ideally start holding more Juggernauts to pair with the Beach Pop opener. If ahead, unlock level to 7 early to unlock Zac. | Lý tưởng nhất là bắt đầu giữ thêm các Juggernaut để kết hợp với khung Beach Pop đầu game. Nếu đang có lợi thế, hãy lên cấp 7 sớm để mở khóa Zac. | worklist.json |
| 108 | comp-stage | Level and roll for 6 Juggernauts + Yuumi. You can push 9 when you hit upgraded item holders. Leftover AD items on Vi. | Lên cấp và roll để kích hoạt 6 Juggernaut cùng Yuumi. Bạn có thể lên cấp 9 khi đã có các tướng giữ trang bị được nâng cấp. Đồ STVL còn dư cho Vi. | worklist.json |
| 109 | comp-tips | Your duo carry is very flexible since it scales off star level and not unit count. For example, if Kai'Sa 3 -> look for TF / Trickshot. If Evelynn 3 -> add Aurora or Pyke. Rakan and Sona are the mega max cap of the board. | Chủ lực phụ có thể linh hoạt vì sức mạnh tăng theo cấp sao chứ không phụ thuộc số lượng tướng. Ví dụ, nếu Kai'Sa lên 3 sao, hãy bổ sung TF/Trickshot. Nếu Evelynn lên 3 sao, thêm Aurora hoặc Pyke. Rakan và Sona là những lựa chọn giúp đẩy trần sức mạnh đội hình lên cao nhất. | worklist.json |
| 110 | comp-playstyle | Fast 8 · Akali (K/DA) carry | Fast 8 · Akali (K/DA) chủ lực | worklist.json |
| 111 | comp-stage | You can unlock Evelynn on Stage 1 PvE. Open with upgraded K/DA and slam items on Neeko for Ahri. If good K/DA collab, it may be worth fielding for Sona later. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Khởi đầu bằng K/DA đã nâng cấp và ghép trang bị lên Neeko để giữ đồ cho Ahri. Nếu có K/DA Collab phù hợp, có thể cân nhắc đưa vào sân để hướng đến Sona về sau. | worklist.json |
| 112 | comp-stage | Add more K/DA and frontline as you level up. Only chase for a 3* 3 cost if you high roll many copies / have items for them. | Bổ sung thêm K/DA và tướng chống chịu trong quá trình lên cấp. Chỉ theo đuổi tướng 3 vàng 3 sao khi bạn ra được nhiều bản sao hoặc có sẵn trang bị phù hợp. | worklist.json |
| 113 | comp-stage | Level to 8 and roll for Ahri 2, Leona 2, and unlock Akali. If you're not chasing a 3* 3 cost, push 9 for 5 costs. | Lên cấp 8 và roll tìm Ahri 2 sao, Leona 2 sao, đồng thời mở khóa Akali. Nếu không nhắm đến tướng 3 vàng 3 sao, hãy lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 114 | comp-tips | Yone is often fake on this board, so it's okay to drop Viego for strong 5 costs. Make sure to hold Neekos early and unlock Alune before your rolldown. | Yone thường không đáng để giữ trong đội hình này, vì vậy bạn có thể bỏ Viego để thay bằng các tướng 5 vàng mạnh. Hãy nhớ giữ Neeko từ sớm và mở khóa Alune trước khi xả vàng roll. | worklist.json |
| 115 | comp-stage | Add more Prodigies and frontline as you level up. This comp doesn't need any 1 or 2 costs end game so you can slam flexibly and sell them later. | Bổ sung thêm Prodigy và tướng chống chịu trong quá trình lên cấp. Đội hình này không cần tướng 1 hoặc 2 vàng ở cuối trận, vì vậy bạn có thể ghép đồ linh hoạt từ sớm rồi bán các tướng giữ đồ sau. | worklist.json |
| 116 | comp-stage | Level to 8 and roll for Ahri 2, A 2 star frontliner, and Alune 2. Once stable, push 9 for Mundo. Late game drop viego for Nidalee/Rakan. | Lên cấp 8 và roll tìm Ahri 2 sao, một tướng chống chịu tuyến trước 2 sao và Alune 2 sao. Khi đội hình đã ổn định, lên cấp 9 để bổ sung Mundo. Về cuối trận, bỏ Viego để thay bằng Nidalee/Rakan. | worklist.json |
| 117 | comp-tips | Play this board if you hit yuumi copies instead of Mel. Make sure to hold 1star Illaoi and Lucian. You can drop Smeech on 9 if you don't have good items for him after he farms his first emblem for Mundo or Nidalee/Rakan. | Chơi đội hình này nếu bạn tìm được nhiều bản sao Yuumi thay vì Mel. Nhớ giữ Illaoi 1 sao và Lucian trên hàng chờ. Ở cấp 9, bạn có thể bỏ Smeech nếu không có trang bị phù hợp sau khi hắn đã tích lũy được Ấn đầu tiên, rồi thay bằng Mundo hoặc Nidalee/Rakan. | worklist.json |
| 118 | comp-stage | Level to 8 and roll for Ahri 2, A 2 star frontliner and Yuumi 2. Once stable, push 9 for Smeech. | Lên cấp 8 và roll tìm Ahri 2 sao, một tướng chống chịu tuyến trước 2 sao cùng Yuumi 2 sao. Khi đội hình đã ổn định, lên cấp 9 để bổ sung Smeech. | worklist.json |
| 119 | comp-tips | Comp is very item and econ intensive so ideally play when you have early Kai'Sa orb to unlock Eve + slammable items to win streak. Akali with items caps your board. | Đội hình này đòi hỏi rất nhiều trang bị và vàng, vì vậy lý tưởng nhất là chơi khi có Bóng Kai'Sa từ sớm để mở khóa Evelynn, đồng thời có các trang bị có thể ghép sớm để giữ chuỗi thắng. Akali có trang bị sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 120 | comp-playstyle | Reroll · Kai'Sa carry | Reroll · Kai'Sa chủ lực | worklist.json |
| 121 | comp-stage | You can unlock Evelynn during Stage 1 PvE. Ideally play around a K/DA Kai'Sa win streak and slam your items. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Lý tưởng nhất là xoay quanh Kai'Sa K/DA để giữ chuỗi thắng và ghép sớm trang bị. | worklist.json |
| 122 | comp-stage | Add more K/DA and frontline as you go. You can tank whichever of Gragas or Ekko you upgrade first. Take an item augment if you haven't already. | Bổ sung thêm K/DA và tướng chống chịu trong quá trình vận hành. Có thể dùng Gragas hoặc Ekko làm tank chính, tùy tướng nào được nâng cấp trước. Hãy chọn lõi trang bị nếu trước đó bạn chưa có. | worklist.json |
| 123 | comp-stage | Aim to have Kai'Sa 2 and Evelynn 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 15 K/DA + Akali. | Cố gắng có Kai'Sa 2 sao, Evelynn 2 sao và một tướng chống chịu 2 sao đã nâng cấp chậm nhất ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 15 K/DA và bổ sung Akali. | worklist.json |
| 124 | comp-tips | End game transfer Neeko items onto Evelynn 3. Seraphine is optional carry but she can accelerate your econ heavily. Akali can take leftover items / utility. | Về cuối trận, chuyển trang bị của Neeko sang Evelynn 3 sao. Seraphine là chủ lực phụ không bắt buộc nhưng có thể giúp tăng tốc độ tích vàng đáng kể. Akali có thể sử dụng trang bị còn dư hoặc trang bị hỗ trợ. | worklist.json |
| 125 | comp-playstyle | Reroll · Neeko carry | Reroll · Neeko chủ lực | worklist.json |
| 126 | comp-stage | Roll 4 times before Stage 2 carousel to unlock Seraphine and field her. Slam items on Neeko and Lillia for win streak. Don't spend any gold into EXP. | Roll 4 lần trước vòng đi chợ ở Giai đoạn 2 để mở khóa Seraphine và đưa cô ấy vào sân. Ghép sớm trang bị cho Neeko và Lillia để giữ chuỗi thắng. Không dùng vàng để mua EXP. | worklist.json |
| 127 | comp-tips | Positioning shown is to jump on top left enemy carry and combo with Aurora's line ability + Pyke execute. Invert this position for the top right. Prioritize Aurora -> Tank -> Utility on Mel -> Locke takes leftover items. 3x Protector Vow is BIS on Alistar, but it's hard to get. | Cách xếp đội hình trong hình nhằm giúp Locke nhảy vào chủ lực địch ở góc trên bên trái và phối hợp với kỹ năng đường thẳng của Aurora cùng đòn kết liễu của Pyke. Đảo ngược vị trí này nếu chủ lực địch ở góc trên bên phải. Ưu tiên trang bị cho Aurora, sau đó đến tank, trang bị hỗ trợ cho Mel, còn Locke dùng đồ dư. 3 Ấn Hộ Vệ là BIS cho Alistar, nhưng rất khó ghép đủ. | worklist.json |
| 128 | comp-stage | Slam all relevant AP items and play for win streak. Since no one or two cost units are relevant for end game, you can start from any upgraded opener. | Ghép sớm mọi trang bị SMPT phù hợp và đánh để giữ chuỗi thắng. Vì không có tướng 1 hoặc 2 vàng nào cần dùng ở cuối trận, bạn có thể khởi đầu bằng bất kỳ đội hình nào có tướng đã nâng cấp. | worklist.json |
| 129 | comp-stage | Save up gold to unlock Pyke. You can also unlock Alistar on PvE rounds if you can't get an easy vest unlock during player combat. | Tích vàng để mở khóa Pyke. Nếu không thể dễ dàng mở khóa Alistar bằng áo choàng trong giao tranh với người chơi, bạn cũng có thể mở khóa hắn ở các vòng PvE. | worklist.json |
| 130 | comp-stage | Unlock Pyke as the main priority before your Level 8 roll down. You should be stable on upgraded tank + Locke 2 + Aurora 2. Then go 9 for 5 costs. | Ưu tiên mở khóa Pyke trước đợt xả vàng ở cấp 8. Đội hình nên ổn định với tank đã nâng cấp, Locke 2 sao và Aurora 2 sao. Sau đó lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 131 | comp-tips | Play when you have Ziggs 2 opener with AP items because you want to prioritize Lulu items > tank > Ashe items. Lulu buffs = more Ashe DPS. | Nên chơi khi khởi đầu có Ziggs 2 sao cùng trang bị SMPT, vì thứ tự ưu tiên trang bị là Lulu > tank > Ashe. Bùa lợi từ Lulu giúp Ashe gây nhiều sát thương hơn. | worklist.json |
| 132 | comp-playstyle | Reroll · Ashe carry | Reroll · Ashe chủ lực | worklist.json |
| 133 | comp-stage | You can unlock Kobuko / Ashe in Stage 1 PvE. Prioritize Lulu items > tank Ashe items. | Bạn có thể mở khóa Kobuko/Ashe trong vòng PvE ở Giai đoạn 1. Ưu tiên trang bị cho Lulu, sau đó đến tank rồi mới đến Ashe. | worklist.json |
| 134 | comp-stage | Finish your 3* then push levels for more frontline / Beachpop. Leftover carry items on Taliyah. | Hoàn thành các tướng 3 sao rồi lên cấp để bổ sung thêm chống chịu/Beach Pop. Trang bị chủ lực còn dư cho Taliyah. | worklist.json |
| 135 | comp-tips | Pentakill emblem very good to get star levels for Mordekaiser unlock. The Rock unit slots are flexible -> can replace them late game with Choreographers or upgraded 5 costs. | Ấn Pentakill rất hữu ích để đạt cấp sao cần thiết nhằm mở khóa Mordekaiser. Các vị trí Rock có thể linh hoạt, về cuối trận có thể thay bằng Choreographer hoặc các tướng 5 vàng đã nâng cấp. | worklist.json |
| 136 | comp-stage | Open with upgraded Pentakill and slam items on for Kayle. Gnar or Karthus can hold Kayle items. Double Rageblade is not even bad because Mordekaiser wants one later. | Khởi đầu bằng Pentakill đã nâng cấp và ghép trang bị cho Kayle. Gnar hoặc Karthus có thể giữ trang bị hộ Kayle. Dùng hai Cuồng Đao Guinsoo cũng không tệ, vì về sau Mordekaiser cũng cần một món. | worklist.json |
| 137 | comp-stage | Level for more Pentakill and frontline. If you are ahead, you can level to 7 early to unlock Kayle. | Lên cấp để bổ sung thêm Pentakill và tướng chống chịu. Nếu đang có lợi thế, bạn có thể lên cấp 7 sớm để mở khóa Kayle. | worklist.json |
| 138 | comp-stage | Level to 8 and roll for 7 Pentakill to unlock Mordekaiser. Once stable, go 9 for 5 costs / Choreographers. | Lên cấp 8 và roll tìm 7 Pentakill để mở khóa Mordekaiser. Khi đội hình đã ổn định, lên cấp 9 để bổ sung tướng 5 vàng/Choreographer. | worklist.json |
| 139 | comp-tips | Malzahar provides free Shred so Void Staff / Ionic Spark is lower priority. Prodigy emblem is +1 tier in strength. True max cap of the board is Baron Nashor but many games you will end on Managers. You can tank Ekko 3 if Amumu is contested. | Malzahar có sẵn hiệu ứng giảm kháng phép, vì vậy Void Staff/Ionic Spark không còn là ưu tiên cao. Ấn Prodigy giúp tăng một bậc sức mạnh đội hình. Trần sức mạnh tối đa thực sự là Baron Nashor, nhưng nhiều trận bạn sẽ kết thúc với các Manager. Có thể dùng Ekko 3 sao làm tank nếu Amumu bị tranh. | worklist.json |
| 140 | comp-playstyle | Reroll · Malzahar carry | Reroll · Malzahar chủ lực | worklist.json |
| 141 | comp-stage | Ideally play around a Malzahar opener that can win streak. This composition is very Rod hungry so take Rod augments / carousels. | Lý tưởng nhất là xoay quanh Malzahar đầu game có khả năng giữ chuỗi thắng. Đội hình này cần rất nhiều Gậy Quá Khổ, vì vậy hãy ưu tiên lõi hoặc vòng đi chợ có Gậy. | worklist.json |
| 142 | comp-stage | Add more Prodigy and frontline as you go. Finish Malzahar items by end of stage. If you are very rich, you can level to 7 early on 3-5 and roll for upgrades. | Bổ sung thêm Prodigy và tướng chống chịu trong quá trình vận hành. Hoàn thiện trang bị cho Malzahar trước khi kết thúc giai đoạn. Nếu rất dư dả, bạn có thể lên cấp 7 sớm ở vòng 3-5 và roll tìm nâng cấp. | worklist.json |
| 143 | comp-stage | Aim to have Malazahar 2 and upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for Managers or Baron Nashor. | Cố gắng có Malzahar 2 sao và một tướng chống chịu 2 sao đã nâng cấp chậm nhất ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để bổ sung Manager hoặc Baron Nashor. | worklist.json |
| 144 | comp-tips | Always bias Sett. On 5 Heartsteel, bias Ksante > Aphelios. If you need more frontline, keep 2nd Bias on Ksante. Heartsteel emblem is strong for the whole team. | Luôn ưu tiên Sett. Khi đạt 5 Heartsteel, ưu tiên K'Sante hơn Aphelios. Nếu cần thêm chống chịu, đặt ưu tiên thứ hai vào K'Sante. Ấn Heartsteel rất mạnh khi dùng cho toàn đội. | worklist.json |
| 145 | comp-playstyle | Reroll · Sett carry | Reroll · Sett chủ lực | worklist.json |
| 146 | comp-stage | Slam items on Sett for win streak. Don't spend any gold into EXP. Add more Heartsteel and Frontman as you level | Ghép sớm trang bị cho Sett để giữ chuỗi thắng. Không dùng vàng để mua EXP. Khi lên cấp, bổ sung thêm Heartsteel và Frontman. | worklist.json |
| 147 | comp-stage | Slow roll above 50g on level 5 for Sett 3 then push levels. Finish 3 items for Sett then work on tank items. Ezreal can duo carry Aphelios items. | Slow roll trên 50 vàng ở cấp 5 để tìm Sett 3 sao rồi tiếp tục lên cấp. Hoàn thiện 3 món trang bị cho Sett trước, sau đó chuyển sang ghép đồ chống chịu. Ezreal có thể làm chủ lực phụ và dùng trang bị của Aphelios. | worklist.json |
| 148 | comp-stage | Rush 7 Heartsteel + Manager as your default level 8 board. Extra items go on Aphelios. Give leftover AP on Alune. | Hướng đến 7 Heartsteel + Manager làm khung mặc định ở cấp 8. Trang bị còn dư cho Aphelios. Đồ SMPT còn dư cho Alune. | worklist.json |
| 149 | comp-tips | Ideally play win streak True Damage and flip to B-side lose streak when the lobby spikes. But you can also start lose streak if needed. Can also primary tank Illaoi 3. | Lý tưởng nhất là đánh chuỗi thắng với True Damage rồi chuyển sang chuỗi thua ở nhánh B-Side khi lobby tăng sức mạnh. Tuy nhiên, bạn cũng có thể bắt đầu bằng chuỗi thua nếu cần. Illaoi 3 sao cũng có thể làm tank chính. | worklist.json |
| 150 | comp-playstyle | Reroll · Qiyana carry | Reroll · Qiyana chủ lực | worklist.json |
| 151 | comp-stage | You can unlock Evelynn in Stage 1 PvE. If you have early slams and upgrades, play A-side win streak. Otherwise, lose streak on B-side. | Bạn có thể mở khóa Evelynn trong vòng PvE ở Giai đoạn 1. Nếu có trang bị ghép sớm và tướng nâng cấp, hãy đánh chuỗi thắng ở nhánh A-Side. Nếu không, chuyển sang chuỗi thua ở nhánh B-Side. | worklist.json |
| 152 | comp-stage | Cash out a big True Damage reward (400+) and finish your 3*. Push levels for more frontline / Renegades. Akali caps your board. | Cash out phần thưởng True Damage lớn (400+) và hoàn thành các tướng 3 sao. Tiếp tục lên cấp để bổ sung chống chịu/Renegade. Akali sẽ giúp đội hình đạt ngưỡng sức mạnh tối đa. | worklist.json |
| 153 | comp-tips | Early game you can use the Rock summon as a psuedo tank, but late game consider him a melee carry. Strongly consider taking an econ augment to unlock Pyke. Cut Varus > Camille if you have Rock Emblem(s). End game drop down to 3/5 Rock for 5 cost value. | Đầu game có thể dùng Rock triệu hồi làm tướng chống chịu tạm thời, nhưng về cuối trận hãy cân nhắc dùng hắn như một chủ lực cận chiến. Rất nên chọn lõi kinh tế để mở khóa Pyke. Nếu có Ấn Rock, hãy bỏ Varus trước Camille. Cuối trận giảm xuống 3/5 Rock để dành chỗ cho các tướng 5 vàng mạnh. | worklist.json |
| 154 | comp-stage | Open with upgraded Rock and slam items on Varus for Jinx. You can prioritize Vayne items a little more because Infernal is a psuedo tank early. | Khởi đầu bằng Rock đã nâng cấp và ghép trang bị lên Varus để giữ đồ cho Jinx. Có thể ưu tiên trang bị cho Vayne hơn một chút vì Infernal đóng vai trò như một tướng chống chịu tạm thời ở đầu game. | worklist.json |
| 155 | comp-stage | Level for more Rock and frontline. Don't be in a rush to unlock Vayne because you need heavy econ for Pyke. | Lên cấp để bổ sung thêm Rock và tướng chống chịu. Đừng vội mở khóa Vayne vì bạn cần tích lũy rất nhiều vàng để mở khóa Pyke. | worklist.json |
| 156 | comp-stage | Unlock Vayne and Pyke. Roll hard on level 8 to upgrade Vayne and get 7 Rock online. Then go 9 for 5 costs. | Mở khóa Vayne và Pyke. Roll mạnh ở cấp 8 để nâng cấp Vayne và kích hoạt 7 Rock. Sau đó lên cấp 9 để bổ sung các tướng 5 vàng. | worklist.json |
| 157 | comp-tips | Comp is good with lots of artifacts. Make sure Amumu has no adjacent allies for Emo. Consider Dropping 6 slayer on level 7 if you highroll an econ generating 5 cost like MF/TF. | Đội hình này mạnh khi có nhiều trang bị Tạo Tác. Đảm bảo Amumu không có đồng minh đứng cạnh để tận dụng Emo. Cân nhắc bỏ mốc 6 Slayer ở cấp 7 nếu bạn ra sớm tướng 5 vàng tạo vàng như MF/TF. | worklist.json |
| 158 | comp-playstyle | Reroll · Viego carry | Reroll · Viego chủ lực | worklist.json |
| 159 | comp-stage | Ideally play around a Viego opener that can win streak to scale his swords. This composition is very Sword hungry so take Sword augments / carousels. | Lý tưởng nhất là xoay quanh Viego đầu game có khả năng giữ chuỗi thắng để tích lũy sức mạnh cho kiếm của hắn. Đội hình này cần rất nhiều Kiếm B.F., vì vậy hãy ưu tiên lõi hoặc vòng đi chợ có Kiếm. | worklist.json |
| 160 | comp-stage | Add more Slayer and frontline as you go. Try to focus on itemizing 1 of Viego / Briar first + tank before working on the other carry. | Bổ sung thêm Slayer và tướng chống chịu trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Viego/Briar trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 161 | comp-stage | Aim to have Viego 2, Briar 2, and Amumu 2* by 4-1. Then econ up and slow roll for 3*. | Cố gắng có Viego 2 sao, Briar 2 sao và Amumu 2 sao ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. | worklist.json |
| 162 | comp-tips | Best with Swiftstriker emblem on Graves. Leftover AD on Pyke. Leftover AP on Aurora. Econ augment is helpful to reach Pyke unlock condition. | Mạnh nhất khi có Ấn Swiftstriker cho Graves. Đồ STVL còn dư cho Pyke, đồ SMPT còn dư cho Aurora. Lõi kinh tế sẽ giúp đạt điều kiện mở khóa Pyke dễ hơn. | worklist.json |
| 163 | comp-stage | Play around any upgraded melee Fighter / Assassin opener that can win streak. Early Beach Pop is not important since no one holds Graves items. | Xoay quanh bất kỳ đội hình khởi đầu nào có tướng Đấu Sĩ/Sát Thủ cận chiến đã nâng cấp và có thể giữ chuỗi thắng. Beach Pop đầu game không quan trọng vì không có tướng nào giữ trang bị của Graves. | worklist.json |
| 164 | comp-stage | Level for more Juggernauts and Renegades. If ahead, you can push 7 early to unlock Zac. However, be mindful of your econ for Pyke. | Lên cấp để bổ sung thêm Juggernaut và Renegade. Nếu đang có lợi thế, bạn có thể lên cấp 7 sớm để mở khóa Zac. Tuy nhiên, hãy chú ý giữ đủ vàng để mở khóa Pyke. | worklist.json |
| 165 | comp-stage | Level to 8 and roll down for Graves 2 and a 4-cost Juggernaut tank upgrade. If you don't have Pyke unlocked, play any Renegade instead. | Lên cấp 8 và xả vàng tìm Graves 2 sao cùng một tướng tank Juggernaut 4 vàng đã nâng cấp. Nếu chưa mở khóa Pyke, hãy dùng bất kỳ Renegade nào thay thế. | worklist.json |
| 166 | comp-tips | Annie loses her anti-heal properties when played as the carry. The longer Annie can ride Tibbers, the better. Gwen's Shroud gets max value if you clump, but greed it less if facing big AOE spells. | Annie mất hiệu ứng giảm hồi máu khi được chơi làm chủ lực. Annie có thể cưỡi Tibbers càng lâu thì càng tốt. Gwen's Shroud đạt hiệu quả tối đa khi xếp đội hình cụm lại, nhưng đừng quá tham giữ vị trí này nếu gặp đối thủ có kỹ năng diện rộng mạnh. | worklist.json |
| 167 | comp-playstyle | Reroll · Annie carry | Reroll · Annie chủ lực | worklist.json |
| 168 | comp-stage | Slam items on Annie for win streak. Don't spend any gold into EXP. Add more Ionic Spark and Annie traits as you level. | Ghép sớm trang bị cho Annie để giữ chuỗi thắng. Không dùng vàng để mua EXP. Khi lên cấp, bổ sung thêm Ionic Spark và các tộc/hệ của Annie. | worklist.json |
| 169 | comp-stage | Level to 6 and roll for 2* Annie with 5 Ionic Spark. Econ back up to 50g and slow roll for 3*. | Lên cấp 6 và roll tìm Annie 2 sao cùng 5 Ionic Spark. Sau đó tích vàng trở lại mốc 50 và slow roll để tìm Annie 3 sao. | worklist.json |
| 170 | comp-stage | Finish your 3* then push levels for 7 Ionic Spark to start scaling stats. If you can't get Tibbers 3, prioritize Shyvana tank instead. | Hoàn thành Annie 3 sao rồi tiếp tục lên cấp để đạt 7 Ionic Spark và bắt đầu gia tăng chỉ số. Nếu không thể lên Tibbers 3 sao, hãy ưu tiên Shyvana làm tank. | worklist.json |
| 171 | comp-tips | Keep the Decibel levels balanced between AD / HP because there are diminishing returns maxing either stat. If you can't get 4 Trickshot, flex in Choreographers. Twisted Fate gives free anti-heal but if you can't reach him build your own anti-heal item. | Giữ cân bằng chỉ số Decibel giữa STVL và Máu vì hiệu quả tăng thêm sẽ giảm dần nếu dồn tối đa vào một chỉ số. Nếu không thể đạt 4 Trickshot, hãy linh hoạt bổ sung Choreographer. Twisted Fate có sẵn hiệu ứng giảm hồi máu, nhưng nếu không thể đưa hắn vào đội hình thì hãy tự ghép trang bị giảm hồi máu. | worklist.json |
| 172 | comp-stage | Add more Trickshot and frontline as you go. Try to focus on itemizing 1 of Draven / Viego first + tank before working on the other carry. | Bổ sung thêm Trickshot và tướng chống chịu trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Draven/Viego trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 173 | comp-stage | Aim to have Viego 2 and Draven 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 4 Trickshot and Choreographer. | Cố gắng có Viego 2 sao, Draven 2 sao và một tướng chống chịu 2 sao đã nâng cấp ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 4 Trickshot và Choreographer. | worklist.json |
| 174 | comp-tips | Pyke slot is flexible. Always aim to play 4 Trickshot late game. The composition isn't high cap so make sure to play for a strong Stage 3 + 4 to guarantee good placements. If you are poor, consider an econ augment late to unlock Pyke. | Vị trí Pyke có thể linh hoạt. Luôn hướng đến 4 Trickshot ở cuối trận. Đội hình này không có trần sức mạnh quá cao, vì vậy hãy đảm bảo Giai đoạn 3 và 4 đủ mạnh để đạt thứ hạng tốt. Nếu thiếu vàng, cân nhắc chọn lõi kinh tế ở giai đoạn cuối để mở khóa Pyke. | worklist.json |
| 175 | comp-playstyle | Reroll · Draven carry | Reroll · Draven chủ lực | worklist.json |
| 176 | comp-stage | Add more Trickshot and Juggernaut frontline as you go. Try to focus on itemizing 1 of Draven / Viego first + tank before working on the other carry. | Bổ sung thêm Trickshot và dàn Juggernaut tuyến trước trong quá trình vận hành. Hãy tập trung ghép trang bị cho một trong hai chủ lực Draven/Viego trước, đồng thời hoàn thiện tank rồi mới chuyển sang chủ lực còn lại. | worklist.json |
| 177 | comp-stage | Aim to have Kai'Sa 2 and Draven 2 with upgraded frontline tank 2* by 4-1. Then econ up and slow roll for 3*. Once you finish, push levels for 4 Trickshot. | Cố gắng có Kai'Sa 2 sao, Draven 2 sao và một tướng chống chịu 2 sao đã nâng cấp ở vòng 4-1. Sau đó tích vàng và slow roll để tìm các tướng 3 sao. Khi hoàn thành, tiếp tục lên cấp để đạt 4 Trickshot. | worklist.json |
| 178 | comp-tips | Ideally aim for 500+ Cashout, but try to avoid being at true 1 life when doing so. True Damage emblem helps you get to 5 TD early without leveling for Yasuo. | Lý tưởng nhất là nhắm đến mốc Cashout 500+, nhưng tránh để máu tụt xuống đúng 1 khi thực hiện. Ấn True Damage giúp bạn đạt mốc 5 True Damage sớm mà không cần lên cấp để đưa Yasuo vào sân. | worklist.json |
| 179 | comp-playstyle | Fast 8 · Akali (True Damage) carry | Fast 8 · Akali (True Damage) chủ lực | worklist.json |
| 180 | comp-stage | Ideally play win streak True Damage and flip to B-side lose streak when the lobby spikes. But you can also start lose streak if needed. | Lý tưởng nhất là đánh chuỗi thắng với True Damage rồi chuyển sang chuỗi thua ở nhánh B-Side khi lobby tăng sức mạnh. Tuy nhiên, bạn cũng có thể bắt đầu bằng chuỗi thua nếu cần. | worklist.json |
| 181 | comp-stage | If you're win streaking, you can level to 7 early to get Yasuo for 5 True Damage. When you start falling off, swich to B-side lose streak. | Nếu đang giữ chuỗi thắng, bạn có thể lên cấp 7 sớm để đưa Yasuo vào sân và kích hoạt 5 True Damage. Khi đội hình bắt đầu hụt sức mạnh, hãy chuyển sang nhánh B-Side để đánh chuỗi thua. | worklist.json |
