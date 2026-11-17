---
id: FS-001
title: PokéAcademy — Shop thẻ Pokémon + khóa học online
version: 1.0
status: Draft
module: shop
author: TuanND103
date: 2026-11-12
source: Yêu cầu người dùng 2026-11-12 ("dựa vào core tạo project dạng khóa học, bán thẻ pokemon") + plans/reports/researcher-261112-1141-pokemon-lms-reference.md
---

# FS-001 — PokéAcademy

Tách file: `README.md` (tổng quan, luồng, trạng thái, BR) · [`data-api.md`](data-api.md) (data model + API + mã lỗi) · [`screens.md`](screens.md) (màn hình + seed menu) · [`acceptance.md`](acceptance.md) (AC) · DDL [`../FS-001-pokeacademy.sql`](../FS-001-pokeacademy.sql).

## Lịch sử thay đổi

| Version | Ngày | Người | Nội dung |
|---|---|---|---|
| 1.0 | 2026-11-12 | TuanND103 | Khởi tạo |

## 1. Tóm tắt

- **Mục tiêu:** Một nền tảng bán **thẻ Pokémon TCG** (thẻ lẻ + hàng sealed) và **khóa học online** (chơi, sưu tầm, phân biệt thẻ thật/giả, đầu tư). Khách xem hàng không cần đăng nhập, mua chung giỏ thẻ + khóa học, học trực tuyến sau khi thanh toán.
- **Đối tượng:** Khách vãng lai, Khách hàng (đã đăng nhập Keycloak), Quản trị shop (người dùng nội bộ có quyền menu).
- **Trong phạm vi (MVP):**
  - Quản trị: bộ thẻ (set), sản phẩm + SKU (condition/ngôn ngữ/giá/tồn), khóa học + chương + bài, đơn hàng (xác nhận, thanh toán, giao, hoàn tất, huỷ), danh sách ghi danh.
  - Storefront công khai `/store`: trang chủ, danh sách/chi tiết thẻ, danh sách/chi tiết khóa học, giỏ hàng, checkout.
  - Khu khách hàng: đơn của tôi, huỷ đơn chờ, thông tin chuyển khoản (VietQR), khóa học của tôi, trình học bài + đánh dấu hoàn thành, ghi danh khóa miễn phí.
- **Ngoài phạm vi (P2):** coupon, đánh giá, quiz, pre-order, thẻ graded chi tiết (cert), webhook thanh toán tự động (SePay/payOS), MoMo, tích hợp vận chuyển (GHN/GHTK), upload ảnh/video lên MinIO, email thông báo, hoàn tiền tự động.
- **Phụ thuộc:** xác thực Keycloak + phân quyền menu của core (`bom-sa`), Redis, PostgreSQL.

## 2. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Set (bộ thẻ) | Bản mở rộng Pokémon TCG, ví dụ "Scarlet & Violet — 151" |
| Thẻ lẻ (`SINGLE`) | Một lá thẻ cụ thể, có số thẻ trong set (vd `025/165`) và độ hiếm |
| Sealed (`SEALED`) | Hàng nguyên seal: booster pack, booster box, ETB, bundle, tin, deck |
| SKU | Biến thể bán được của sản phẩm: condition + ngôn ngữ, có giá và tồn kho riêng |
| Condition | Tình trạng thẻ: `NM` Near Mint, `LP` Lightly Played, `MP` Moderately Played, `HP` Heavily Played, `DMG` Damaged; hàng sealed dùng `SEALED` |
| Khóa học / Chương / Bài | Course → Section → Lesson |
| Bài xem thử (preview) | Bài học xem được không cần mua |
| Ghi danh (enrollment) | Quyền học một khóa của một khách hàng |
| Hàng vật lý | Item loại `CARD` — cần giao hàng. Khóa học không cần giao |

## 3. Actor & phân quyền

| Vai trò | Storefront public | Mua / đơn của tôi / học | Quản trị danh mục | Quản trị đơn | Phạm vi dữ liệu |
|---|---|---|---|---|---|
| Khách vãng lai | Xem | — (bị yêu cầu đăng nhập khi checkout) | — | — | Chỉ hàng `PUBLISHED` |
| Khách hàng (user Keycloak bất kỳ) | Xem | Có | — | — | Đơn / ghi danh của chính mình (username trong token) |
| Quản trị shop (user nội bộ + role có quyền menu SHOP) | Xem | Có | Theo FUNCTION được cấp | Theo FUNCTION được cấp | Toàn bộ |

- Endpoint public `/shop/public/**` nằm trong `security.white-list` (Consul) — không cần token.
- Endpoint khách `/shop/my/**`: cần token, gắn `@SkipPermissionCheck` (không cần menu/role). Khách hàng **không cần** bản ghi `sa_user`.
- Endpoint quản trị `/shop/{resource}/**`: kiểm tra quyền mặc định theo `sa_permission` type `API`.

## 4. Luồng nghiệp vụ

### 4.1 Luồng chính — mua hàng

1. Khách duyệt `/store`, lọc thẻ/khóa học, xem chi tiết.
2. Thêm SKU (số lượng) hoặc khóa học (số lượng = 1) vào giỏ. Giỏ lưu ở trình duyệt.
3. Checkout: nếu chưa đăng nhập → chuyển Keycloak, quay lại `/store/checkout`.
4. Nhập người nhận, SĐT, email; địa chỉ chỉ bắt buộc khi giỏ có thẻ. Chọn COD hoặc chuyển khoản.
5. BE kiểm tra (BR-10..BR-16), trừ tồn kho, tạo đơn `PENDING` / `UNPAID`, ghi lịch sử `CREATE`.
6. Chuyển khoản: trang chi tiết đơn hiện số tài khoản + QR VietQR với nội dung = mã đơn.
7. Quản trị đối soát → `confirm-payment` → `PAID`; khóa học trong đơn được ghi danh tự động. Đơn chỉ có khóa học → `COMPLETED` ngay.
8. Đơn có thẻ: `CONFIRMED` → `ship` → `SHIPPING` → `complete` → `COMPLETED` (COD: `complete` đồng thời đánh dấu `PAID` và ghi danh).
9. Khách vào "Khóa học của tôi" → học bài, đánh dấu hoàn thành → % tiến độ.

### 4.2 Luồng thay thế / ngoại lệ

- **A1 – Hết hàng khi đặt:** tồn SKU < số lượng → lỗi `shop.order.stock.insufficient`, không tạo đơn.
- **A2 – Giá đổi:** đơn dùng giá hiện tại ở BE, không tin giá FE gửi. FE hiển thị tổng BE trả về.
- **A3 – Đã sở hữu khóa:** khóa đã ghi danh `ACTIVE` → lỗi `shop.order.course.alreadyEnrolled`.
- **A4 – Khách huỷ:** đơn `PENDING` + `UNPAID` → `CANCELLED`, hoàn tồn kho.
- **A5 – Quản trị huỷ:** đơn `PENDING`/`CONFIRMED` → `CANCELLED`, hoàn tồn kho; nếu đã `PAID` → ghi danh của đơn chuyển `REVOKED` (hoàn tiền xử lý ngoài hệ thống).
- **A6 – Khóa miễn phí:** giá = 0 → nút "Học miễn phí" gọi `enroll-free`, không tạo đơn.

```mermaid
flowchart LR
  A[Duyệt /store] --> B[Giỏ hàng]
  B --> C{Đã đăng nhập?}
  C -- Chưa --> K[Keycloak] --> D
  C -- Rồi --> D[Checkout]
  D --> E[Đơn PENDING / UNPAID]
  E -->|confirm-payment| F[PAID + ghi danh]
  E -->|confirm COD| G[CONFIRMED]
  F -->|chỉ khóa học| H[COMPLETED]
  F -->|có thẻ| G
  G -->|ship| S[SHIPPING] -->|complete| H
  E -->|cancel| X[CANCELLED]
  G -->|cancel| X
```

## 5. Trạng thái & chuyển trạng thái

### 5.1 Đơn hàng — `status`: `PENDING` · `CONFIRMED` · `SHIPPING` · `COMPLETED` · `CANCELLED`; `payment_status`: `UNPAID` · `PAID`

| Từ trạng thái | Hành động (API) | Sang | Guard | Actor | Lịch sử | Mã lỗi khi sai |
|---|---|---|---|---|---|---|
| — | `POST /shop/my/order/create` | `PENDING`/`UNPAID` | BR-10..16 | Khách hàng | `CREATE` | theo BR |
| `PENDING`/`UNPAID` | `POST /shop/my/order/cancel` | `CANCELLED` | đúng chủ đơn | Khách hàng | `CANCEL` (source `CUSTOMER`) | `shop.order.cancel.invalidStatus` |
| `PENDING`, `CONFIRMED` (UNPAID) | `POST /shop/order/confirm-payment` | `PAID`; status → `COMPLETED` nếu không có hàng vật lý, ngược lại `CONFIRMED` | `payment_status = UNPAID` | Quản trị | `CONFIRM_PAYMENT` | `shop.order.payment.invalidStatus` |
| `PENDING` (COD) | `POST /shop/order/confirm` | `CONFIRMED` | `payment_method = COD` | Quản trị | `CONFIRM` | `shop.order.confirm.invalidStatus` |
| `CONFIRMED` | `POST /shop/order/ship` | `SHIPPING` | `has_physical = true` | Quản trị | `SHIP` | `shop.order.ship.invalidStatus` |
| `SHIPPING` | `POST /shop/order/complete` | `COMPLETED` (+ `PAID` nếu COD chưa trả) | — | Quản trị | `COMPLETE` | `shop.order.complete.invalidStatus` |
| `PENDING`, `CONFIRMED` | `POST /shop/order/cancel` | `CANCELLED` | lý do bắt buộc | Quản trị | `CANCEL` (source `ADMIN`) | `shop.order.cancel.invalidStatus` |

Đơn không sửa nội dung sau khi tạo. Không xoá đơn.

### 5.2 Sản phẩm / Khóa học — `DRAFT` · `PUBLISHED` · `HIDDEN`

Đổi trạng thái qua `update` (trường `status`). Xoá chỉ khi `DRAFT` (BR-05). Storefront chỉ thấy `PUBLISHED`.

### 5.3 Ghi danh — `ACTIVE` · `REVOKED`

`ACTIVE` khi đơn `PAID` hoặc `enroll-free`. `REVOKED` khi quản trị huỷ đơn đã `PAID`.

## 6. Business rules

| ID | Quy tắc | Áp dụng tại | Mã lỗi |
|---|---|---|---|
| BR-01 | Mã set duy nhất (không phân biệt hoa thường), ≤ 20 ký tự `[A-Z0-9-]`; không đổi được khi sửa | API set create/update | `shop.cardSet.code.existed`, `shop.cardSet.code.immutable` |
| BR-02 | Mã sản phẩm tự sinh `PRD-NNNNNN`, mã khóa học `CRS-NNNNNN`, mã đơn `PKA-NNNNNN` (sequence) | create | — |
| BR-03 | Thẻ `SINGLE` bắt buộc `setId`, `cardNumber`, `rarity`; `SEALED` bắt buộc `sealedType`; `productType` không đổi được khi sửa | product create/update | `shop.product.single.required`, `shop.product.sealed.required`, `shop.product.type.immutable` |
| BR-04 | Sản phẩm có ≥ 1 SKU; cặp (condition, language) không trùng trong sản phẩm; `SINGLE` không dùng `SEALED`, `SEALED` chỉ dùng `SEALED`; giá ≥ 0; tồn ≥ 0 | product create/update | `shop.sku.notEmpty`, `shop.sku.duplicate`, `shop.sku.condition.invalid` |
| BR-05 | Xoá sản phẩm/khóa học chỉ khi `DRAFT`; trạng thái khác báo lỗi — muốn ẩn thì đổi trạng thái sang `HIDDEN` qua update | delete | `shop.delete.onlyDraft` |
| BR-06 | Không xoá set đang có sản phẩm | set delete | `shop.cardSet.inUse` |
| BR-07 | Slug khóa học duy nhất, `[a-z0-9-]` ≤ 150 | course create/update | `shop.course.slug.existed` |
| BR-08 | Khóa `PUBLISHED` phải có ≥ 1 bài | course update/create | `shop.course.publish.noLesson` |
| BR-09 | Bài `VIDEO` bắt buộc `videoUrl` (http/https); bài `TEXT` bắt buộc `content` | course create/update | `shop.lesson.video.required`, `shop.lesson.content.required` |
| BR-10 | Đơn có 1..50 dòng; SKU/khóa phải `PUBLISHED` | order create | `shop.order.items.size`, `shop.order.item.unavailable` |
| BR-11 | Số lượng SKU 1..99; tồn đủ; trừ tồn có khoá dòng (pessimistic lock) chống bán vượt | order create | `shop.order.stock.insufficient` |
| BR-12 | Khóa học: số lượng = 1, không trùng trong đơn, chưa ghi danh `ACTIVE` | order create | `shop.order.course.alreadyEnrolled` |
| BR-13 | Đơn có thẻ bắt buộc `shippingAddress`; phí ship = `shop.shipping-fee` (Consul) khi có thẻ, 0 nếu không | order create | `shop.order.address.required` |
| BR-14 | Đơn chỉ có khóa học không được chọn COD | order create | `shop.order.cod.notAllowed` |
| BR-15 | Giá, tên, chi tiết SKU trong dòng đơn là **snapshot** lúc đặt | order create | — |
| BR-16 | `customer_username` lấy từ token, không nhận từ body | order create | — |
| BR-17 | Huỷ đơn hoàn lại tồn kho các SKU | cancel | — |
| BR-18 | Khách chỉ xem/huỷ đơn của chính mình; đơn người khác trả `APP_DATA404` | /shop/my/order/* | `APP_DATA404` |
| BR-19 | Nội dung bài (video/text) chỉ trả cho bài preview (public) hoặc khi có ghi danh `ACTIVE` | public course detail, learn | `shop.enrollment.required` |
| BR-20 | `enroll-free` chỉ với khóa `PUBLISHED` giá 0; đã ghi danh thì trả OK (idempotent) | enroll-free | `shop.course.notFree` |
| BR-21 | Tiến độ = số bài hoàn thành / tổng bài của khóa, làm tròn số nguyên % | my course list, learn | — |

## 11. Thông báo / Email

Không áp dụng ở MVP – email xác nhận đơn để P2 (dùng `core-email`, event code dự kiến `SHOP_ORDER_CREATED`, `SHOP_ORDER_PAID`).

## 13. Yêu cầu phi chức năng

| Hạng mục | Yêu cầu |
|---|---|
| Hiệu năng | Search public phân trang, mặc định 24 bản ghi; index theo bộ lọc chính (xem DDL) |
| Bảo mật | Public API không trả nội dung bài chưa mua (BR-19), không trả tồn kho chính xác > 10 (hiển thị "còn hàng" khi > 10) [Giả định]; không lộ username người khác |
| Toàn vẹn | Trừ/hoàn tồn trong cùng transaction với tạo/huỷ đơn; khoá dòng SKU |
| Audit | Bảng `EntityBase`; lịch sử đơn `shp_order_history` chỉ thêm |
| Cấu hình | `shop.shipping-fee`, `shop.payment.bank-code`, `shop.payment.account-no`, `shop.payment.account-name` trong Consul |

## 14. Giả định

- [Giả định] Thanh toán chuyển khoản đối soát tay bởi quản trị; QR tạo bằng link ảnh `https://img.vietqr.io/image/{bankCode}-{accountNo}-compact2.png?amount=&addInfo=&accountName=`.
- [Giả định] Một tiền tệ VND; giá lưu `numeric(18,2)`.
- [Giả định] Khách hàng đăng ký tài khoản qua Keycloak (bật "User registration" trong realm); không cần `sa_user`.
- [Giả định] Ảnh, video là URL (video embed YouTube/Vimeo). Upload MinIO để P2.
- [Giả định] Giỏ hàng lưu localStorage trình duyệt, không đồng bộ giữa thiết bị.
- [Giả định] Đăng xuất ở storefront chỉ xoá token cục bộ (phiên SSO Keycloak còn).

## 15. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Phương án đề xuất | Trạng thái |
|---|---|---|---|---|
| Q-01 | Dùng provider nào cho thanh toán tự động (SePay / payOS)? | Luồng thanh toán | MVP đối soát tay, P2 thêm webhook | Mở |
| Q-02 | Video tự host hay embed? | Data model bài học | Embed URL | Mở |
| Q-03 | Có bán thẻ graded (PSA/BGS) ở MVP? | Data model SKU | Để P2 | Mở |
| Q-04 | Phí ship cố định hay theo vùng? | BR-13 | Cố định từ Consul | Mở |

## 16. Truy vết

| Yêu cầu gốc | BR | AC | API | SCR |
|---|---|---|---|---|
| Bán thẻ Pokémon | BR-01..06, 10, 11, 13, 15, 17 | AC-01..06, 10..13 | API-01..12, P-01..04, M-01 | SCR-01..03, ST-01..03, ST-06..07 |
| Dạng khóa học (LMS) | BR-07..09, 12, 19..21 | AC-07..09, 14..18 | API-13..17, P-05..06, M-05..08 | SCR-04..05, SCR-08, ST-04..05, ST-10..11 |
| Trang công khai | BR-19, NFR bảo mật | AC-19..20 | P-01..06 | ST-01..05 |
| Quản lý đơn | BR-14, 16..18 | AC-10..13 | API-18..24, M-01..04 | SCR-06..07, ST-08..09 |

## 17. Gợi ý phân rã cho dev

**BE (`bom-shop` / `res-shop`):**
- [ ] Chạy DDL `docs/specs/FS-001-pokeacademy.sql` + seed `sa_permission`
- [ ] Entity + repository ENT-01..11, `ShopProperties` (`shop.*`)
- [ ] Service + controller: admin API-01..24, public P-01..06, khách M-01..08
- [ ] Mã lỗi vào `messages.properties` / `messages_en.properties`, chạy `scripts/check-i18n.py`
- [ ] Thêm `/shop/public/**` vào `security.white-list` (Consul)

**FE (`apps/web`):**
- [ ] Admin: `pages/Shop/*` SCR-01..08, i18n namespace `shop`
- [ ] Storefront: `routes/store/*` + `pages/Store/*` ST-01..11, i18n namespace `store`, nhánh provider công khai cho `/store`
