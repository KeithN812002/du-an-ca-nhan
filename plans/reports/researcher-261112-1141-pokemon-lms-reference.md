# Reference: nền tảng bán Pokémon TCG + LMS (VN)

> Nguồn: agent researcher, 2026-11-12. [Unverified] toàn bộ — nhiều mục là suy luận; Pokémon Center, Cardmarket, Troll and Toad, Kyna, Edumall, Gitiho chưa fetch được.

## (a) Shop thẻ

Xác minh được:
- TCGplayer: 5 condition NM / LP / MP / HP / DMG, có thứ tự hiển thị.
- Sealed có nhiều biến thể cùng set (ETB 9 pack, Pokémon Center ETB 11 pack, Booster Bundle 6 pack) — nguồn blog bán lẻ.
- Pre-order thường giới hạn 1–2/khách.
- Hàng giả (kể cả box dán lại) có ở VN → ghi rõ chính hãng.
- Shop VN: BulbaShop, PokeHub TCG, SaiGon Collectibles, nShop. Nhiều shop nhận ZaloPay, MoMo, VietQR.

Entity đề xuất [Inference]: Set (code, name, language, release_date, logo) · Product single (set, card_number, name, rarity, image) · Sealed (set, type, pack_count) · SKU (condition, language, price_vnd, stock_qty) · Graded (company, grade, cert, stock=1).
Mỗi condition = 1 SKU có tồn riêng. Filter: set, rarity, language, condition, loại, giá, còn hàng.

## (b) LMS

- Udemy: Course → Section → Lecture/quiz. Lecture đầu free preview.
- Coursera: điều hướng module bên trái, timeline tiến độ.
- Unica: "7 chương, 25 bài, 04h13p", countdown khuyến mãi, hoàn tiền 7 ngày.

Entity [Inference]: Course · Section · Lesson (video/text, duration, is_free_preview) · Enrollment · LessonProgress · Review · Coupon.

## (c) Đơn hàng / thanh toán

- VietQR: chuẩn QR liên ngân hàng (~50 ngân hàng).
- Tự động: khách quét QR → webhook SePay/Casso-payOS → đơn paid. Webhook cần URL public, chống trùng theo transaction ID.
- MoMo, COD: chưa xác minh.

Flow [Inference]: giỏ chung (thẻ + khóa học) → checkout (địa chỉ chỉ khi có hàng vật lý) → thanh toán → paid tạo enrollment. Giữ hàng khi đặt, nhả khi huỷ.

## (d) UI [Unverified]

- Home: hero, thẻ mới, khóa học nổi bật, danh mục, cam kết chính hãng.
- List thẻ: filter sidebar + grid (ảnh, tên, set·số, rarity, giá, badge hết hàng).
- Chi tiết thẻ: ảnh lớn, bảng SKU theo condition (giá + tồn), thêm giỏ.
- Chi tiết khóa học: curriculum accordion, icon preview, box giá sticky.
- Giỏ, checkout 1 trang, đơn của tôi, khóa học của tôi (thanh tiến độ), player (video + sidebar curriculum + bài trước/sau).

## (e) MVP đề xuất

P1: catalog thẻ (Set → Product → SKU), khóa học (Course → Section → Lesson), cart + checkout + order 2 loại item, COD + chuyển khoản, enrollment tự động khi paid, player + progress, admin tối thiểu.
P2: coupon, review, pre-order, quiz, graded đầy đủ, MoMo, ship GHN/GHTK, webhook thanh toán, email.

## (f) Nguồn

- https://docs.tcgplayer.com/reference/catalog_getconditions
- https://support.udemy.com/hc/articles/229604168-Free-Lecture-Preview
- https://www.udemy.com/course/pokemon-trading-card-investing-collecting-course/
- https://blog.coursera.org/new-progress-tracking-features-on-coursera
- https://tcgtalk.com/guides/tcg-shops-vietnam
- https://www.fun-japan.jp/vn/articles/14755
- https://developer.sepay.vn/vi/sepay-webhooks/tao-qr-va-form-thanh-toan
- https://developer.casso.vn/webhook/thiet-lap-webhook-thu-cong

## Câu hỏi mở

- Provider thanh toán tự động (SePay vs payOS) — chưa chọn.
- Video tự host hay embed (YouTube unlisted/Vimeo)?
