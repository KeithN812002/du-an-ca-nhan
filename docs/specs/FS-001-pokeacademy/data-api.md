# FS-001 — Data model & API

## 7. Data model

### 7.0 Nguồn & chế độ thiết kế

Tất cả bảng: **chế độ B — tự thiết kế**. Tiền tố `shp_`. DDL: [`../FS-001-pokeacademy.sql`](../FS-001-pokeacademy.sql). Mọi bảng kế thừa `EntityBase` (không xoá mềm — dùng trạng thái `HIDDEN`/`DRAFT`, BR-05). Trạng thái/loại là `varchar` + `CHECK`; entity map `@Enumerated(EnumType.STRING)` (không dùng `NAMED_ENUM`).

### ENT-01 `shp_card_set` — Bộ thẻ

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| code | varchar(20) | N | UK, `[A-Z0-9-]` | Mã set, vd `SV3PT5` |
| name | varchar(200) | N | | Tên set |
| series | varchar(100) | Y | | Dòng, vd `Scarlet & Violet` |
| release_date | date | Y | | Ngày phát hành |
| logo_url | varchar(1000) | Y | | |
| status | varchar(20) | N | `ACTIVE`/`INACTIVE` (`StatusBasic`) | |

### ENT-02 `shp_product` — Sản phẩm thẻ

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| code | varchar(20) | N | UK | `PRD-NNNNNN` (seq `shp_product_seq`) |
| product_type | varchar(20) | N | `SINGLE`/`SEALED` | |
| card_set_id | uuid | Y | FK ENT-01 | Bắt buộc với `SINGLE` |
| name | varchar(255) | N | | |
| card_number | varchar(20) | Y | | vd `025/165` |
| rarity | varchar(30) | Y | enum `CardRarity` | Bắt buộc với `SINGLE` |
| sealed_type | varchar(30) | Y | enum `SealedType` | Bắt buộc với `SEALED` |
| image_url | varchar(1000) | Y | | |
| description | text | Y | | |
| is_featured | boolean | N | default false | Hiện ở trang chủ |
| status | varchar(20) | N | `DRAFT`/`PUBLISHED`/`HIDDEN` (`PublishStatus`) | |

- `CardRarity` = `COMMON`, `UNCOMMON`, `RARE`, `DOUBLE_RARE`, `ULTRA_RARE`, `ILLUSTRATION_RARE`, `SPECIAL_ILLUSTRATION_RARE`, `HYPER_RARE`, `PROMO`.
- `SealedType` = `BOOSTER_PACK`, `BOOSTER_BOX`, `ELITE_TRAINER_BOX`, `BOOSTER_BUNDLE`, `TIN`, `DECK`, `OTHER`.

### ENT-03 `shp_product_sku` — SKU

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| product_id | uuid | N | FK ENT-02 ON DELETE CASCADE | |
| card_condition | varchar(10) | N | `NM`/`LP`/`MP`/`HP`/`DMG`/`SEALED` (`CardCondition`) | |
| language | varchar(5) | N | `EN`/`JP`/`VI`/`KR`/`CN` (`CardLanguage`) | |
| price | numeric(18,2) | N | ≥ 0 | VND |
| stock_qty | integer | N | ≥ 0 | |

UK (`product_id`, `card_condition`, `language`).

### ENT-04 `shp_course` — Khóa học

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| code | varchar(20) | N | UK | `CRS-NNNNNN` (seq `shp_course_seq`) |
| title | varchar(255) | N | | |
| slug | varchar(150) | N | UK, `[a-z0-9-]` | |
| summary | varchar(500) | Y | | Mô tả ngắn |
| description | text | Y | | |
| level | varchar(20) | N | `BEGINNER`/`INTERMEDIATE`/`ADVANCED` (`CourseLevel`) | |
| price | numeric(18,2) | N | ≥ 0 | 0 = miễn phí |
| list_price | numeric(18,2) | Y | ≥ price | Giá gốc (gạch ngang) |
| thumbnail_url | varchar(1000) | Y | | |
| instructor_name | varchar(200) | Y | | |
| is_featured | boolean | N | default false | |
| status | varchar(20) | N | `PublishStatus` | |

### ENT-05 `shp_course_section` — Chương

| Cột | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| id | uuid | N | PK |
| course_id | uuid | N | FK ENT-04 ON DELETE CASCADE |
| title | varchar(255) | N | |
| sort_order | integer | N | |

### ENT-06 `shp_course_lesson` — Bài học

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| section_id | uuid | N | FK ENT-05 ON DELETE CASCADE | |
| course_id | uuid | N | FK ENT-04 ON DELETE CASCADE | Phi chuẩn hoá để đếm bài/khóa nhanh (BR-21) |
| title | varchar(255) | N | | |
| lesson_type | varchar(10) | N | `VIDEO`/`TEXT` (`LessonType`) | |
| video_url | varchar(1000) | Y | | BR-09 |
| content | text | Y | | BR-09 |
| duration_minutes | integer | N | ≥ 0, default 0 | |
| is_preview | boolean | N | default false | |
| sort_order | integer | N | | |

### ENT-07 `shp_order` — Đơn hàng

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| code | varchar(20) | N | UK | `PKA-NNNNNN` (seq `shp_order_seq`) |
| customer_username | varchar(50) | N | | Từ token (BR-16) |
| receiver_name | varchar(200) | N | | |
| phone | varchar(20) | N | `^(0|\+84)[0-9]{9,10}$` | |
| email | varchar(200) | N | email | |
| shipping_address | varchar(500) | Y | | BR-13 |
| note | varchar(1000) | Y | | |
| payment_method | varchar(20) | N | `COD`/`BANK_TRANSFER` (`PaymentMethod`) | |
| payment_status | varchar(20) | N | `UNPAID`/`PAID` (`PaymentStatus`) | |
| paid_at | timestamp | Y | | |
| status | varchar(20) | N | `OrderStatus` | |
| has_physical | boolean | N | | Có item `CARD` |
| subtotal | numeric(18,2) | N | ≥ 0 | |
| shipping_fee | numeric(18,2) | N | ≥ 0 | |
| total | numeric(18,2) | N | = subtotal + shipping_fee | |
| cancel_reason | varchar(500) | Y | | |

### ENT-08 `shp_order_item` — Dòng đơn (snapshot BR-15)

| Cột | Kiểu | Null | Ràng buộc | Mô tả |
|---|---|---|---|---|
| id | uuid | N | PK | |
| order_id | uuid | N | FK ENT-07 ON DELETE CASCADE | |
| item_type | varchar(10) | N | `CARD`/`COURSE` (`OrderItemType`) | |
| sku_id | uuid | Y | FK ENT-03 ON DELETE SET NULL | |
| course_id | uuid | Y | FK ENT-04 ON DELETE SET NULL | |
| item_name | varchar(255) | N | | Snapshot tên |
| item_detail | varchar(255) | Y | | Snapshot, vd `NM · EN` |
| image_url | varchar(1000) | Y | | Snapshot |
| unit_price | numeric(18,2) | N | | Snapshot |
| quantity | integer | N | 1..99 | |
| line_total | numeric(18,2) | N | | |

### ENT-09 `shp_order_history` — Lịch sử đơn (chỉ thêm)

| Cột | Kiểu | Null | Mô tả |
|---|---|---|---|
| id | uuid | N | PK |
| order_id | uuid | N | FK ENT-07 ON DELETE CASCADE |
| action | varchar(30) | N | `OrderAction`: `CREATE`, `CONFIRM`, `CONFIRM_PAYMENT`, `SHIP`, `COMPLETE`, `CANCEL` |
| source | varchar(20) | N | `OrderSource`: `CUSTOMER`, `ADMIN` |
| from_status | varchar(20) | Y | |
| to_status | varchar(20) | N | |
| note | varchar(500) | Y | |

Actor = `created_by`.

### ENT-10 `shp_enrollment` — Ghi danh

| Cột | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| id | uuid | N | PK |
| course_id | uuid | N | FK ENT-04 |
| username | varchar(50) | N | |
| order_id | uuid | Y | FK ENT-07 (null = miễn phí) |
| status | varchar(20) | N | `ACTIVE`/`REVOKED` (`EnrollmentStatus`) |
| enrolled_at | timestamp | N | |

UK (`course_id`, `username`). Ghi danh lại sau `REVOKED` → cập nhật dòng cũ thành `ACTIVE`.

### ENT-11 `shp_lesson_progress` — Tiến độ

| Cột | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| id | uuid | N | PK |
| enrollment_id | uuid | N | FK ENT-10 ON DELETE CASCADE |
| lesson_id | uuid | N | FK ENT-06 ON DELETE CASCADE |
| completed_at | timestamp | N | |

UK (`enrollment_id`, `lesson_id`).

### 7.x ERD

```mermaid
erDiagram
  SHP_CARD_SET ||--o{ SHP_PRODUCT : "có"
  SHP_PRODUCT ||--|{ SHP_PRODUCT_SKU : "có"
  SHP_COURSE ||--o{ SHP_COURSE_SECTION : "có"
  SHP_COURSE_SECTION ||--o{ SHP_COURSE_LESSON : "có"
  SHP_ORDER ||--|{ SHP_ORDER_ITEM : "gồm"
  SHP_ORDER ||--o{ SHP_ORDER_HISTORY : "ghi"
  SHP_PRODUCT_SKU |o--o{ SHP_ORDER_ITEM : "snapshot"
  SHP_COURSE |o--o{ SHP_ORDER_ITEM : "snapshot"
  SHP_COURSE ||--o{ SHP_ENROLLMENT : "ghi danh"
  SHP_ORDER |o--o{ SHP_ENROLLMENT : "tạo"
  SHP_ENROLLMENT ||--o{ SHP_LESSON_PROGRESS : "tiến độ"
  SHP_COURSE_LESSON ||--o{ SHP_LESSON_PROGRESS : ""
```

### 7.y Quyết định thiết kế

| Quyết định | Lý do | Phương án đã cân nhắc |
|---|---|---|
| Product + SKU tách bảng | Mỗi condition/ngôn ngữ có giá, tồn riêng (TCGplayer) | Một bảng/1 condition → lặp thông tin thẻ |
| Snapshot dòng đơn, FK `SET NULL` | Giữ lịch sử khi đổi giá/xoá sản phẩm nháp | FK cứng → không xoá được |
| `customer_username` thay vì FK `sa_user` | Khách hàng không có `sa_user` | Bắt buộc tạo external user → nặng cho MVP |
| `course_id` phi chuẩn hoá trên lesson | Đếm bài/khóa cho tiến độ không cần join | Join qua section |
| Không xoá mềm | Trạng thái `HIDDEN` đã đủ | `EntitySoftDeleteBase` |

## 8. API

Response bọc `Response<T>`; danh sách phân trang `PageResult<T>`. Filter kế thừa `PagingBase` (`pageNumber`, `pageSize`, `fieldName`, `sortType`). Ghi = `POST`.

### 8.1 Quản trị (kiểm tra quyền)

| ID | Method | Path | Mô tả | button_action |
|---|---|---|---|---|
| API-01 | GET | /shop/card-set/options | Dropdown set (`OptionResponse` code=id, name) — `@SkipPermissionCheck` | — |
| API-02 | GET | /shop/card-set/search | `CardSetFilterRequest`: keyword (like code/name), series (like), status (in) | view |
| API-03 | GET | /shop/card-set/{id} | `CardSetResponse` | view |
| API-04 | POST | /shop/card-set/create | `CardSetCreateRequest` | create |
| API-05 | POST | /shop/card-set/update | `CardSetUpdateRequest` (+id) | update |
| API-06 | POST | /shop/card-set/delete | `UUIDRequest` (BR-06) | delete |
| API-07 | GET | /shop/product/search | `ProductFilterRequest`: keyword (code/name/card_number), productType, cardSetId, rarity (in), status (in) | view |
| API-08 | GET | /shop/product/{id} | `ProductDetailResponse` (+ skus) | view |
| API-09 | POST | /shop/product/create | `ProductCreateRequest` (+ skus) | create |
| API-10 | POST | /shop/product/update | `ProductUpdateRequest` (+ skus, thay thế toàn bộ theo id) | update |
| API-11 | POST | /shop/product/delete | `UUIDRequest` (BR-05) | delete |
| API-12 | — | — | (dự phòng) | — |
| API-13 | GET | /shop/course/search | `CourseFilterRequest`: keyword (code/title), level (in), status (in) | view |
| API-14 | GET | /shop/course/{id} | `CourseDetailResponse` (+ sections[lessons]) | view |
| API-15 | POST | /shop/course/create | `CourseCreateRequest` (+ sections[lessons]) | create |
| API-16 | POST | /shop/course/update | `CourseUpdateRequest` (thay thế curriculum theo id) | update |
| API-17 | POST | /shop/course/delete | `UUIDRequest` (BR-05) | delete |
| API-18 | GET | /shop/order/search | `OrderFilterRequest`: keyword (code/receiver/phone/username), status (in), paymentStatus (in), paymentMethod, createdDateFrom/To | view |
| API-19 | GET | /shop/order/{id} | `OrderDetailResponse` (+ items, histories) | view |
| API-20 | POST | /shop/order/confirm | `UUIDRequest` | confirm |
| API-21 | POST | /shop/order/confirm-payment | `UUIDRequest` | confirmPayment |
| API-22 | POST | /shop/order/ship | `UUIDRequest` | ship |
| API-23 | POST | /shop/order/complete | `UUIDRequest` | complete |
| API-24 | POST | /shop/order/cancel | `OrderCancelRequest` { id, reason (≤500, bắt buộc) } | cancel |
| API-25 | GET | /shop/enrollment/search | `EnrollmentFilterRequest`: keyword (username / course title), courseId, status (in) | view |

**DTO chính (quản trị):**

- `CardSetCreateRequest`: code*, name*, series, releaseDate, logoUrl, status*.
- `CardSetResponse` (`AuditableResponse`): id, code, name, series, releaseDate, logoUrl, status, productCount.
- `ProductCreateRequest`: productType*, cardSetId, name*, cardNumber, rarity, sealedType, imageUrl, description, isFeatured, status*, skus* = [`SkuRequest` { id?, cardCondition*, language*, price* ≥0, stockQty* ≥0 }].
- `ProductResponse`: id, code, productType, cardSetId, cardSetName, name, cardNumber, rarity, sealedType, imageUrl, isFeatured, status, minPrice, totalStock, + audit.
- `ProductDetailResponse` = `ProductResponse` + description + skus[`SkuResponse` { id, cardCondition, language, price, stockQty }].
- `CourseCreateRequest`: title*, slug*, summary, description, level*, price* ≥0, listPrice, thumbnailUrl, instructorName, isFeatured, status*, sections = [`SectionRequest` { id?, title*, lessons = [`LessonRequest` { id?, title*, lessonType*, videoUrl, content, durationMinutes, isPreview }] }]. Thứ tự mảng = `sort_order`.
- `CourseResponse`: id, code, title, slug, level, price, listPrice, thumbnailUrl, instructorName, isFeatured, status, lessonCount, totalMinutes, enrollmentCount, + audit.
- `CourseDetailResponse` = `CourseResponse` + summary, description, sections[{ id, title, lessons[{ id, title, lessonType, videoUrl, content, durationMinutes, isPreview }] }].
- `OrderResponse`: id, code, customerUsername, receiverName, phone, paymentMethod, paymentStatus, status, total, itemCount, createdDate.
- `OrderDetailResponse` = `OrderResponse` + email, shippingAddress, note, paidAt, hasPhysical, subtotal, shippingFee, cancelReason, items[{ id, itemType, skuId, courseId, itemName, itemDetail, imageUrl, unitPrice, quantity, lineTotal }], histories[{ action, source, fromStatus, toStatus, note, createdBy, createdDate }].
- `EnrollmentResponse`: id, courseId, courseTitle, username, orderCode, status, enrolledAt, progressPercent.

### 8.2 Công khai — `/shop/public/**` (white-list, không token)

| ID | Method | Path | Mô tả |
|---|---|---|---|
| P-01 | GET | /shop/public/card-set/list | Set `ACTIVE` có sản phẩm `PUBLISHED` → [{ id, code, name, series, logoUrl }] |
| P-02 | GET | /shop/public/product/search | `PublicProductFilterRequest`: keyword, productType, cardSetId, rarity (in), cardCondition (in), language (in), priceFrom, priceTo, inStock, featured; sort `createdDate`/`name`/`minPrice`. Mặc định pageSize 24 → `PageResult<StoreProductResponse>` { id, code, productType, name, cardNumber, rarity, sealedType, imageUrl, cardSetName, minPrice, inStock } |
| P-03 | GET | /shop/public/product/{id} | Chỉ `PUBLISHED` (khác → `APP_DATA404`). `StoreProductDetailResponse` = P-02 + description, cardSetCode, skus[{ id, cardCondition, language, price, stockQty (cắt ở 10, NFR), inStock }] |
| P-04 | — | — | (dự phòng) |
| P-05 | GET | /shop/public/course/search | `PublicCourseFilterRequest`: keyword, level (in), free (bool), featured → `PageResult<StoreCourseResponse>` { id, code, title, slug, summary, level, price, listPrice, thumbnailUrl, instructorName, lessonCount, totalMinutes } |
| P-06 | GET | /shop/public/course/{idOrSlug} | `StoreCourseDetailResponse` = P-05 + description, sections[{ title, lessons[{ id, title, lessonType, durationMinutes, isPreview, videoUrl/content **chỉ khi isPreview** }] }] (BR-19) |

### 8.3 Khách hàng — `/shop/my/**` (cần token, `@SkipPermissionCheck`)

| ID | Method | Path | Mô tả |
|---|---|---|---|
| M-01 | POST | /shop/my/order/create | `CheckoutRequest` { receiverName*, phone*, email*, shippingAddress, note, paymentMethod*, items*[{ itemType*, skuId, courseId, quantity* }] } → `StoreOrderDetailResponse` |
| M-02 | GET | /shop/my/order/search | `MyOrderFilterRequest` (status in) → `PageResult<OrderResponse>` (chỉ đơn của mình) |
| M-03 | GET | /shop/my/order/{id} | `StoreOrderDetailResponse` = `OrderDetailResponse` (không có histories.createdBy) + `bankTransfer` { bankCode, accountNo, accountName, amount, transferContent = mã đơn, qrUrl } khi `BANK_TRANSFER` + `UNPAID` + chưa huỷ |
| M-04 | POST | /shop/my/order/cancel | `UUIDRequest` (BR-18, guard 5.1) |
| M-05 | GET | /shop/my/course/list | Ghi danh `ACTIVE` → [{ courseId, title, slug, thumbnailUrl, instructorName, lessonCount, completedCount, progressPercent, enrolledAt }] |
| M-06 | GET | /shop/my/course/{courseId}/learn | Bắt buộc ghi danh `ACTIVE` → { course (như P-06 nhưng đầy đủ nội dung mọi bài), completedLessonIds[], progressPercent } |
| M-07 | POST | /shop/my/lesson/complete | `LessonCompleteRequest` { lessonId*, completed* (bool) } — true thêm progress (idempotent), false xoá |
| M-08 | POST | /shop/my/course/enroll-free | `UUIDRequest` (courseId) (BR-20) |
| M-09 | GET | /shop/my/course/{courseId}/status | { enrolled: bool } — để storefront hiện "Vào học" thay vì "Thêm giỏ" |

### Mã lỗi

| Mã | Tiếng Việt | English |
|---|---|---|
| `shop.cardSet.code.existed` | Mã bộ thẻ đã tồn tại | Card set code already exists |
| `shop.cardSet.code.pattern` | Mã bộ thẻ chỉ gồm chữ in hoa, số và dấu gạch ngang | Card set code may only contain uppercase letters, digits and hyphens |
| `shop.cardSet.code.immutable` | Không được đổi mã bộ thẻ sau khi tạo | Card set code cannot be changed after creation |
| `shop.cardSet.inUse` | Bộ thẻ đang có sản phẩm, không thể xoá | The card set still has products and cannot be deleted |
| `shop.product.single.required` | Thẻ lẻ phải có bộ thẻ, số thẻ và độ hiếm | A single card requires a card set, card number and rarity |
| `shop.product.sealed.required` | Hàng sealed phải có loại sealed | A sealed product requires a sealed type |
| `shop.product.type.immutable` | Không được đổi loại sản phẩm sau khi tạo | Product type cannot be changed after creation |
| `shop.sku.notEmpty` | Sản phẩm phải có ít nhất một SKU | A product needs at least one SKU |
| `shop.sku.duplicate` | Trùng SKU (tình trạng + ngôn ngữ) | Duplicate SKU (condition + language) |
| `shop.sku.condition.invalid` | Tình trạng SKU không hợp lệ với loại sản phẩm | SKU condition does not match the product type |
| `shop.delete.onlyDraft` | Chỉ xoá được bản ghi ở trạng thái Nháp | Only drafts can be deleted |
| `shop.course.slug.existed` | Slug khóa học đã tồn tại | Course slug already exists |
| `shop.course.slug.pattern` | Slug chỉ gồm chữ thường, số và dấu gạch ngang | Slug may only contain lowercase letters, digits and hyphens |
| `shop.course.publish.noLesson` | Khóa học phải có ít nhất một bài trước khi xuất bản | A course needs at least one lesson before publishing |
| `shop.course.listPrice.invalid` | Giá gốc phải lớn hơn hoặc bằng giá bán | List price must be greater than or equal to the price |
| `shop.course.notFree` | Khóa học không miễn phí | The course is not free |
| `shop.lesson.video.required` | Bài video phải có đường dẫn video | A video lesson requires a video URL |
| `shop.lesson.content.required` | Bài văn bản phải có nội dung | A text lesson requires content |
| `shop.enrollment.required` | Bạn chưa đăng ký khóa học này | You are not enrolled in this course |
| `shop.order.items.size` | Đơn hàng phải có từ 1 đến 50 dòng | An order must have 1 to 50 lines |
| `shop.order.item.unavailable` | Sản phẩm "{0}" không còn bán | Item "{0}" is no longer available |
| `shop.order.stock.insufficient` | "{0}" chỉ còn {1} sản phẩm | Only {1} left of "{0}" |
| `shop.order.course.alreadyEnrolled` | Bạn đã sở hữu khóa học "{0}" | You already own the course "{0}" |
| `shop.order.address.required` | Vui lòng nhập địa chỉ giao hàng | Please enter a shipping address |
| `shop.order.cod.notAllowed` | Đơn chỉ có khóa học không hỗ trợ thanh toán khi nhận hàng | Course-only orders cannot be paid on delivery |
| `shop.order.cancel.invalidStatus` | Không thể huỷ đơn ở trạng thái hiện tại | The order cannot be cancelled in its current status |
| `shop.order.confirm.invalidStatus` | Chỉ xác nhận được đơn COD đang chờ | Only pending COD orders can be confirmed |
| `shop.order.payment.invalidStatus` | Đơn đã thanh toán hoặc đã huỷ | The order is already paid or cancelled |
| `shop.order.ship.invalidStatus` | Chỉ giao được đơn đã xác nhận có hàng vật lý | Only confirmed orders with physical items can be shipped |
| `shop.order.complete.invalidStatus` | Chỉ hoàn tất được đơn đang giao | Only orders being shipped can be completed |
| `shop.order.cancelReason.notBlank` | Vui lòng nhập lý do huỷ | Please enter a cancellation reason |

Các key validate field (`shop.*.notBlank`, `.size`, `.notNull`, `.min`...) dev tự thêm theo DTO, đủ vi/en.
