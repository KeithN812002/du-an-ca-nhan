# FS-001 — Màn hình & menu

## 9. Màn hình

### 9.1 Quản trị (`apps/web/src/pages/Shop/*`, i18n namespace `shop`)

Mẫu bố cục: `pages/SystemAdministration/Role`. Mọi màn hình dùng `PageContainer`, `DataTable` (`isError`, `hasActiveFilter`), `ActionButton`.

| ID | Màn hình | path_folder | URL menu | loadingType | Ghi chú |
|---|---|---|---|---|---|
| SCR-01 | Bộ thẻ | `Shop/CardSet` | `/shop/card-set` | `table-list` | Danh sách + Dialog thêm/sửa |
| SCR-02 | Sản phẩm thẻ | `Shop/Product` | `/shop/product` | `table-list` | Danh sách, nút Thêm → SCR-03 |
| SCR-03 | Chi tiết sản phẩm | `Shop/ProductDetail` | `/shop/product/{id}` (`new` = tạo) | `panel` | Form + bảng SKU sửa trực tiếp |
| SCR-04 | Khóa học | `Shop/Course` | `/shop/course` | `table-list` | Danh sách, nút Thêm → SCR-05 |
| SCR-05 | Chi tiết khóa học | `Shop/CourseDetail` | `/shop/course/{id}` (`new` = tạo) | `panel` | Tabs: Thông tin · Nội dung (chương/bài) |
| SCR-06 | Đơn hàng | `Shop/Order` | `/shop/order` | `table-list` | Danh sách, bấm mã đơn → SCR-07 |
| SCR-07 | Chi tiết đơn | `Shop/OrderDetail` | `/shop/order/{id}` | `panel` | Thông tin, dòng đơn, lịch sử, nút hành động theo trạng thái |
| SCR-08 | Ghi danh | `Shop/Enrollment` | `/shop/enrollment` | `table-list` | Chỉ xem |

**SCR-01 Bộ thẻ** — Lọc: keyword (Textfield), status (Select multi). Bảng: code, name, series, releaseDate (dd/MM/yyyy), productCount, status (badge), updatedDate. Hành động: `addNew` (create) · sửa/xoá theo dòng (`update`/`delete`, xác nhận destructive). Dialog: code* (in hoa, khoá khi sửa), name*, series, releaseDate (DatePicker), logoUrl, status* (Switch).

**SCR-02 Sản phẩm** — Lọc: keyword, productType, cardSetId (Select từ API-01), rarity (multi), status (multi). Bảng: ảnh thu nhỏ, code, name, cardSetName, cardNumber, rarity, minPrice (VND), totalStock, status, updatedDate. Hành động: `addNew` → `/shop/product/new`; dòng → `/shop/product/{id}`; xoá (`delete`, chỉ hiện khi DRAFT).

**SCR-03 Chi tiết sản phẩm** — Trường: productType* (RadioGroup, khoá khi sửa), cardSetId (bắt buộc nếu SINGLE), name*, cardNumber, rarity (SINGLE), sealedType (SEALED), imageUrl (+ ảnh xem trước), description (TextArea), isFeatured (Switch), status* (Select). Bảng SKU: cardCondition (Select — SINGLE: NM/LP/MP/HP/DMG; SEALED: SEALED), language, price (Numberfield), stockQty (Numberfield), xoá dòng; nút "Thêm SKU". `PageActionBar`: `save` (create/update), `back`. zod khớp BR-03, BR-04.

**SCR-04 Khóa học** — Lọc: keyword, level (multi), status (multi). Bảng: thumbnail, code, title, level, price, lessonCount, enrollmentCount, status, updatedDate. Hành động như SCR-02.

**SCR-05 Chi tiết khóa học** — Tab Thông tin: title*, slug* (tự gợi ý từ title, bỏ dấu tiếng Việt), summary, description (TextArea), level*, price*, listPrice, thumbnailUrl, instructorName, isFeatured, status*. Tab Nội dung: danh sách chương (thêm / đổi tên / lên-xuống / xoá); mỗi chương danh sách bài (title*, lessonType*, videoUrl hoặc content, durationMinutes, isPreview, lên-xuống, xoá). `PageActionBar`: `save`, `back`. zod khớp BR-07..09.

**SCR-06 Đơn hàng** — Lọc: keyword, status (multi), paymentStatus (multi), paymentMethod, khoảng ngày tạo. Bảng: code (link), createdDate, customerUsername, receiverName, phone, itemCount, total, paymentMethod, paymentStatus (badge), status (badge). Sắp xếp mặc định createdDate giảm dần.

**SCR-07 Chi tiết đơn** — `PageContainer.meta`: badge status + paymentStatus + paymentMethod. Khối thông tin (dl/dt/dd): người nhận, SĐT, email, địa chỉ, ghi chú, tạm tính, phí ship, tổng, thời điểm thanh toán, lý do huỷ. Bảng dòng đơn: ảnh, tên, chi tiết, loại, đơn giá, SL, thành tiền. Lịch sử: timeline action/từ → sang/người/thời gian/ghi chú. `PageActionBar` (chỉ hiện nút hợp lệ theo 5.1): `confirm` (confirm), `approve` label "Xác nhận đã thanh toán" (confirmPayment), `send` label "Giao hàng" (ship), `complete` (complete), `reject` label "Huỷ đơn" (cancel, Dialog nhập lý do), `back`.

**SCR-08 Ghi danh** — Lọc: keyword, courseId (Select), status. Bảng: username, courseTitle, orderCode, enrolledAt, progressPercent (thanh %), status.

### 9.2 Storefront công khai (`/store/*`, i18n namespace `store`)

File route TanStack ở `apps/web/src/routes/store/` (route mỏng), thân màn hình ở `apps/web/src/pages/Store/*`. Bố cục riêng `StoreLayout`: header (logo PokéAcademy, menu Thẻ · Khóa học, ô tìm kiếm, giỏ hàng có badge số lượng, nút Đăng nhập / menu tài khoản: Đơn của tôi, Khóa học của tôi, Đăng xuất), footer (cam kết chính hãng, liên hệ). Responsive, mobile 1 cột.

| ID | Route | Nội dung | API |
|---|---|---|---|
| ST-01 | `/store` | Hero; "Thẻ nổi bật" (featured, 8); "Khóa học nổi bật" (4); danh mục: Thẻ lẻ / Sealed / Khóa học; dải cam kết | P-02, P-05 |
| ST-02 | `/store/cards` | Sidebar lọc (loại, set, độ hiếm, tình trạng, ngôn ngữ, khoảng giá, còn hàng) + sort + lưới thẻ (ảnh tỉ lệ 63:88, tên, set · số thẻ, badge độ hiếm, "từ {minPrice}", badge Hết hàng) + phân trang. Bộ lọc đồng bộ query string | P-01, P-02 |
| ST-03 | `/store/cards/$productId` | Ảnh lớn, tên, set, số thẻ, độ hiếm; bảng SKU (tình trạng, ngôn ngữ, giá, tồn) chọn 1 dòng + số lượng + "Thêm vào giỏ"; mô tả; giải thích condition | P-03 |
| ST-04 | `/store/courses` | Lọc level, miễn phí; lưới khóa học (thumbnail, tiêu đề, giảng viên, số bài · tổng phút, giá + giá gốc gạch) | P-05 |
| ST-05 | `/store/courses/$slug` | Banner tiêu đề + summary; mô tả; curriculum accordion (chương → bài, icon loại, thời lượng, nhãn "Xem thử" mở dialog phát bài preview); box giá sticky: "Thêm vào giỏ" / "Học miễn phí" / "Vào học" (nếu đã ghi danh, M-09) | P-06, M-08, M-09 |
| ST-06 | `/store/cart` | Dòng giỏ (ảnh, tên, chi tiết, đơn giá, số lượng ±, xoá), tạm tính, nút Thanh toán. Khóa học số lượng cố định 1 | — |
| ST-07 | `/store/checkout` | Yêu cầu đăng nhập. Form người nhận (zod: SĐT VN, email), địa chỉ (chỉ khi có thẻ), ghi chú, RadioGroup COD/Chuyển khoản (ẩn COD khi chỉ có khóa học), tóm tắt đơn + phí ship (FE hiển thị tạm, BE quyết định). Đặt hàng thành công → xoá giỏ → ST-09 | M-01 |
| ST-08 | `/store/account/orders` | Danh sách đơn của tôi (mã, ngày, tổng, trạng thái), lọc trạng thái | M-02 |
| ST-09 | `/store/account/orders/$orderId` | Chi tiết đơn; nếu chuyển khoản chưa trả: QR (`qrUrl`), ngân hàng, số TK, chủ TK, số tiền, nội dung CK (nút copy); nút Huỷ đơn khi `PENDING`+`UNPAID` | M-03, M-04 |
| ST-10 | `/store/account/courses` | Lưới khóa học đã ghi danh, thanh tiến độ, "Tiếp tục học" | M-05 |
| ST-11 | `/store/learn/$courseId` | Trình học: sidebar curriculum (tick hoàn thành, bài đang xem), vùng chính: video iframe (YouTube/Vimeo nhúng từ URL) hoặc nội dung text; nút "Đánh dấu hoàn thành", Bài trước / Bài sau; % tiến độ. Bài hiện tại lưu ở query `?lesson=` | M-06, M-07 |

Trạng thái rỗng / lỗi dùng `EmptyState` (`no-records`, `no-match`, `error`, `blocked` cho chưa ghi danh). Chưa đăng nhập ở ST-07..11 → màn "Vui lòng đăng nhập" + nút Đăng nhập (giữ đường dẫn quay về).

## 10. Menu & Permission seed (`sa_permission`)

`app_code = CORE`, `module_code = SHOP`. Bản đầy đủ (FUNCTION + API) là file import [`../FS-001-shop-permissions.json`](../FS-001-shop-permissions.json) — nạp qua màn hình Quản lý quyền (Import) sau khi BE `res-shop` đã chạy (import kiểm tra endpoint tồn tại), rồi gán cho vai trò quản trị shop.

| code | name | foreign_name | parent_code | type | url | path_folder | sort |
|---|---|---|---|---|---|---|---|
| SHOP | PokéAcademy | PokéAcademy | — | ROOT | /shop | — | 10 |
| SHOP_CAT | Danh mục thẻ | Card catalog | SHOP | GROUP | — | — | 1 |
| SHOP_SET | Bộ thẻ | Card sets | SHOP_CAT | MENU | /shop/card-set | Shop/CardSet | 1 |
| SHOP_PRD | Sản phẩm thẻ | Card products | SHOP_CAT | MENU | /shop/product | Shop/Product | 2 |
| SHOP_PRD_DT | Chi tiết sản phẩm | Product detail | SHOP_PRD | PAGE | /shop/product/{id} | Shop/ProductDetail | 1 |
| SHOP_LMS | Đào tạo | Learning | SHOP | GROUP | — | — | 2 |
| SHOP_CRS | Khóa học | Courses | SHOP_LMS | MENU | /shop/course | Shop/Course | 1 |
| SHOP_CRS_DT | Chi tiết khóa học | Course detail | SHOP_CRS | PAGE | /shop/course/{id} | Shop/CourseDetail | 1 |
| SHOP_ENR | Ghi danh | Enrollments | SHOP_LMS | MENU | /shop/enrollment | Shop/Enrollment | 2 |
| SHOP_SALE | Bán hàng | Sales | SHOP | GROUP | — | — | 3 |
| SHOP_ORD | Đơn hàng | Orders | SHOP_SALE | MENU | /shop/order | Shop/Order | 1 |
| SHOP_ORD_DT | Chi tiết đơn | Order detail | SHOP_ORD | PAGE | /shop/order/{id} | Shop/OrderDetail | 1 |

FUNCTION (cha = MENU tương ứng, `url` = `{url MENU}/{button_action}` theo quy ước FE `/parentUrl/{action}`): `create`, `update`, `delete` cho SHOP_SET / SHOP_PRD / SHOP_CRS; `confirm`, `confirmPayment`, `ship`, `complete`, `cancel` cho SHOP_ORD.
API: mỗi endpoint quản trị 8.1 một bản ghi (`uri` + `method`), cha = FUNCTION tương ứng hoặc MENU (với `view`).
