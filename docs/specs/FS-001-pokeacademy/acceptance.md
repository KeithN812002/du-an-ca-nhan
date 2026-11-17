# FS-001 — Acceptance criteria

| ID | BR | Given | When | Then |
|---|---|---|---|---|
| AC-01 | BR-01 | Đã có set mã `SV3PT5` | Tạo set mã `sv3pt5` | Lỗi `shop.cardSet.code.existed` |
| AC-02 | BR-06 | Set có 1 sản phẩm | Xoá set | Lỗi `shop.cardSet.inUse` |
| AC-03 | BR-03 | Sản phẩm `SINGLE` thiếu `rarity` | Lưu | Lỗi `shop.product.single.required` |
| AC-04 | BR-04 | Hai SKU cùng `NM` + `EN` | Lưu | Lỗi `shop.sku.duplicate` |
| AC-05 | BR-04 | Sản phẩm `SEALED` có SKU `NM` | Lưu | Lỗi `shop.sku.condition.invalid` |
| AC-06 | BR-05 | Sản phẩm `PUBLISHED` | Xoá | Lỗi `shop.delete.onlyDraft`; sản phẩm `DRAFT` xoá được |
| AC-07 | BR-08 | Khóa không có bài | Lưu với status `PUBLISHED` | Lỗi `shop.course.publish.noLesson` |
| AC-08 | BR-09 | Bài `VIDEO` không có `videoUrl` | Lưu khóa | Lỗi `shop.lesson.video.required` |
| AC-09 | BR-07 | Slug `nhap-mon` đã tồn tại | Tạo khóa slug `nhap-mon` | Lỗi `shop.course.slug.existed` |
| AC-10 | BR-11 | SKU còn 2 | Khách đặt 3 | Lỗi `shop.order.stock.insufficient`, tồn vẫn 2, không có đơn |
| AC-11 | BR-11, BR-15 | SKU còn 5, giá 100.000 | Đặt 2 rồi admin đổi giá 120.000 | Tồn còn 3; dòng đơn giữ đơn giá 100.000 |
| AC-12 | BR-13, BR-14 | Giỏ chỉ có khóa học | Checkout COD | Lỗi `shop.order.cod.notAllowed`; giỏ có thẻ thiếu địa chỉ → `shop.order.address.required` |
| AC-13 | BR-17, 5.1 | Đơn `PENDING`/`UNPAID` 2 thẻ | Khách huỷ | Đơn `CANCELLED`, tồn cộng lại 2, lịch sử `CANCEL`/`CUSTOMER` |
| AC-14 | 5.1 | Đơn chuyển khoản chỉ có khóa học | Admin `confirm-payment` | `PAID`, status `COMPLETED`, ghi danh `ACTIVE` được tạo |
| AC-15 | 5.1 | Đơn COD có thẻ + khóa | Admin confirm → ship → complete | `CONFIRMED` → `SHIPPING` → `COMPLETED`+`PAID`; ghi danh tạo ở bước complete |
| AC-16 | BR-12 | Khách đã ghi danh khóa A | Đặt đơn có khóa A | Lỗi `shop.order.course.alreadyEnrolled` |
| AC-17 | BR-19 | Khách chưa mua khóa | Gọi M-06 | Lỗi `shop.enrollment.required`; P-06 chỉ có nội dung bài `isPreview` |
| AC-18 | BR-21 | Khóa 4 bài, đã hoàn thành 1 | Đánh dấu thêm 1 bài | `progressPercent` = 50; bỏ đánh dấu → 25 |
| AC-19 | BR-18 | Đơn thuộc user A | User B gọi M-03 / M-04 | `APP_DATA404` |
| AC-20 | 3 | Không có token | Mở `/store`, gọi P-01..06 | Trả dữ liệu, chỉ hàng `PUBLISHED`; gọi M-01 → 401 |
| AC-21 | BR-20 | Khóa giá 0 `PUBLISHED` | Khách bấm "Học miễn phí" 2 lần | Một ghi danh `ACTIVE`, lần 2 vẫn OK |
| AC-22 | 5.1 | Đơn đã `PAID` có khóa, `CONFIRMED` | Admin huỷ có lý do | `CANCELLED`, tồn hoàn, ghi danh `REVOKED` |
