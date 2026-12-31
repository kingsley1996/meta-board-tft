# Audit damage thật từ VOD — Set 19 patch 19.2 (mẫu đầu)

Ngày: 2026-12-31. Mục tiêu: lấy damage thật trong game của carry để đối chiếu bảng mô phỏng (`docs/COMBAT-AUDIT.md` mục 10).

## Nguồn video

- YouTube `vn1o6bIDI_g` — **Send TFT**, “Why Multiple Pros Have Been Spamming This New Comp!”, 23/12/2026, 33:28, patch 19.2: https://www.youtube.com/watch?v=vn1o6bIDI_g
- Comp: **7 Heartsteel** (thấy rõ trait list 7 Heartsteel, 2 Manager, 2 Bodyguard, 2 Slayer). Streamer là `Send` (cột phải, màu cam trong bảng Damage Dealt). Early carry là **Yone 2★** (3 item), late game chuyển sang **Aphelios 2★** (3 item) khi có Aphelios.

## Cách lấy

1. `yt-dlp` tải VOD 480p; tải đoạn 1080p 4–8s quanh các mốc cần verify icon/số.
2. `ffmpeg` cắt vùng bảng Damage Dealt bên phải (≈ x 77.5–100%, y 18–70% khung 16:9), lấy mẫu 1.5 fps.
3. Lọc frame bảng damage bằng heuristic vùng tối + ít màu (dark pixel > 0.68, saturation < 0.30).
4. OCR cột số bằng `tesseract` (TSV, scale 5×) trên 2 dải số trái/phải; dedupe các lần bảng hiện lại cùng round.
5. Verify icon top row ở 1080p: round ~1500s là **Yone 2★** (tóc trắng, 2 sao); round ~1848s là **Aphelios 2★** (2 sao).

## Damage thật đo được (một round)

| Mốc (giây) | Carry | ★ | Damage round | Ghi chú |
|---:|---|---:|---:|---|
| 906.7 | Yone | 2★ | 4,391 | OCR 480p |
| 1009.3 | Yone | 2★ | 6,015 | OCR 480p |
| 1092.0 | Yone | 2★ | 17,200 | OCR 480p |
| 1148.0 | Yone | 2★ | 9,000 | dedupe với 1152.7 |
| 1246.0 | Yone | 2★ | 7,164 | dedupe với 1273.3 |
| 1324.0 | Yone | 2★ | 11,205 | dedupe với 1326.7 |
| 1425.3 | Yone | 2★ | 12,276 | OCR 480p |
| 1498.7 | Yone | 2★ | 14,784 | verify 1080p |
| 1560.0 | Yone | 2★ | 7,844 | OCR 480p |
| 1736.0 | Yone | 2★ | 12,120 | OCR 480p |
| 1848.7 | Aphelios | 2★ | 14,661 | verify 1080p; Yone cùng round 6,219 |
| 1920.7 | Aphelios | 2★ | 15,571 | OCR 480p |
| 1996.7 | Aphelios | 2★ | 16,918 | OCR 480p |

Tóm tắt mẫu:
- **Yone 2★** (10 round): avg **10.2k**, median ~10.6k, range **4.4k–17.2k**.
- **Aphelios 2★** (3 round late): **14.7k, 15.6k, 16.9k**, avg **15.7k**.

## So với simulator (cùng comp 7 Heartsteel, không augment)

Mô phỏng custom comp 7 Heartsteel + items theo guide (Yone IE/EoN/HoJ hoặc Yone bruiser + Aphelios Guinsoo/IE/Flail), 8 đối thủ meta × 2 seed = 16 trận, level 10, traits bật:

| Carry | Sim avg | Sim P10 | Sim P50 | Sim P90 | Real sample |
|---|---:|---:|---:|---:|---:|
| Yone 2★ (IE/EoN/HoJ) | 7,810 | 5,625 | 8,345 | 9,775 | avg 10.2k (4.4–17.2k) |
| Aphelios 2★ (Guinsoo/IE/Flail, Yone bruiser) | 5,805 | 3,350 | 5,235 | 7,220 | avg 15.7k (14.7–16.9k) |

**Đọc kết quả**: simulator đang thấp hơn real sample ~25–30% với Yone và ~2.7× với Aphelios. Cần kiểm tra tiếp: augment trong game thật (sim chưa bật), độ dài combat (Aphelios scale theo Guinsoo/chakram nên combat dài lệch nhiều), item/position chính xác từng round, và các phần ability Aphelios/Heartsteel còn thiếu trong engine. Mẫu hiện nhỏ (1 VOD) và số OCR 480p chưa verify 1080p toàn bộ.
