-- Dữ liệu mẫu đơn hàng + ghi danh + tiến độ học cho 3 khách khachhang01..03 (user Keycloak trong realm import).
-- Cần chạy sau 95-sample-data.sql. Trạng thái/lịch sử đi đúng máy trạng thái của OrderServiceImpl:
--   COD: CREATE -> CONFIRM -> SHIP -> COMPLETE (PAID khi COMPLETE); chuyển khoản: CREATE -> CONFIRM_PAYMENT (PAID,
--   ghi danh khóa học; có thẻ -> CONFIRMED, chỉ khóa học -> COMPLETED) -> SHIP -> COMPLETE; huỷ từ PENDING/CONFIRMED.
-- Tồn kho SKU trong 95-sample-data.sql coi là tồn SAU các đơn này (không trừ thêm). Phí ship = shop.shipping-fee mẫu 30000.
-- Chạy lại được (id = md5 khoá tự nhiên). Tên, SĐT, email, địa chỉ là dữ liệu giả.

BEGIN;

-- Đơn hàng (mã PKA- theo thứ tự thời gian tạo)
INSERT INTO shp_order (id, code, customer_username, receiver_name, phone, email, shipping_address, note,
                       payment_method, payment_status, paid_at, status, has_physical, subtotal, shipping_fee, total,
                       cancel_reason, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:ord:' || o.k)::uuid,
       'PKA-' || lpad(nextval('shp_order_seq')::text, 6, '0'),
       o.username, o.receiver, o.phone, o.email, o.address, o.note, o.method, o.pay_status,
       CASE WHEN o.paid_ago IS NULL THEN NULL ELSE now() - o.paid_ago::interval END,
       o.status, o.physical, o.subtotal, o.fee, o.subtotal + o.fee, o.cancel_reason,
       now() - o.created_ago::interval, o.username, now() - o.updated_ago::interval, o.updated_by
FROM (
    SELECT * FROM (VALUES
        ('o1', 'khachhang01', 'Nguyễn Văn An', '0900000001', 'khachhang01@example.com',
         '12 Đường Số 1, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh', 'Giao giờ hành chính',
         'COD', 'PAID', '22 days', 'COMPLETED', true, 6560000, 30000, NULL, '25 days', '22 days', 'shopadmin'),
        ('o2', 'khachhang01', 'Nguyễn Văn An', '0900000001', 'khachhang01@example.com',
         NULL, NULL,
         'BANK_TRANSFER', 'PAID', '20 days', 'COMPLETED', false, 499000, 0, NULL, '20 days 2 hours', '20 days', 'shopadmin'),
        ('o6', 'khachhang03', 'Lê Minh Châu', '0900000003', 'khachhang03@example.com',
         '7 Phố Mẫu, Phường Hàng Bài, Quận Hoàn Kiếm, Hà Nội', NULL,
         'COD', 'UNPAID', NULL, 'CANCELLED', true, 150000, 30000, 'Đặt nhầm sản phẩm', '10 days 1 hour', '10 days', 'khachhang03'),
        ('o3', 'khachhang02', 'Trần Thị Bình', '0900000002', 'khachhang02@example.com',
         '45 Đường Mẫu, Phường Thạc Gián, Quận Thanh Khê, Đà Nẵng', 'Gọi trước khi giao',
         'BANK_TRANSFER', 'PAID', '4 days', 'SHIPPING', true, 3359000, 30000, NULL, '5 days', '3 days', 'shopadmin'),
        ('o7', 'khachhang03', 'Lê Minh Châu', '0900000003', 'khachhang03@example.com',
         NULL, NULL,
         'BANK_TRANSFER', 'UNPAID', NULL, 'PENDING', false, 499000, 0, NULL, '3 days', '3 days', 'khachhang03'),
        ('o4', 'khachhang02', 'Trần Thị Bình', '0900000002', 'khachhang02@example.com',
         '45 Đường Mẫu, Phường Thạc Gián, Quận Thanh Khê, Đà Nẵng', NULL,
         'COD', 'UNPAID', NULL, 'CONFIRMED', true, 1900000, 30000, NULL, '2 days', '1 day', 'shopadmin'),
        ('o5', 'khachhang03', 'Lê Minh Châu', '0900000003', 'khachhang03@example.com',
         '7 Phố Mẫu, Phường Hàng Bài, Quận Hoàn Kiếm, Hà Nội', 'Đóng gói kỹ giúp mình',
         'BANK_TRANSFER', 'UNPAID', NULL, 'PENDING', true, 1800000, 30000, NULL, '6 hours', '6 hours', 'khachhang03')
    ) AS t (k, username, receiver, phone, email, address, note, method, pay_status, paid_ago, status, physical,
            subtotal, fee, cancel_reason, created_ago, updated_ago, updated_by)
    WHERE NOT EXISTS (SELECT 1 FROM shp_order x WHERE x.id = md5('pa-seed:ord:' || t.k)::uuid)
    ORDER BY now() - t.created_ago::interval
) AS o;

-- Dòng đơn (snapshot tên/chi tiết/ảnh/đơn giá như MyOrderServiceImpl)
INSERT INTO shp_order_item (id, order_id, item_type, sku_id, course_id, item_name, item_detail, image_url,
                            unit_price, quantity, line_total, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:item:' || i.ok || ':' || i.line_no)::uuid, ord.id, i.item_type, sku.id, crs.id,
       coalesce(prd.name, crs.title),
       CASE WHEN i.item_type = 'CARD' THEN sku.card_condition || ' · ' || sku.language END,
       coalesce(prd.image_url, crs.thumbnail_url),
       coalesce(sku.price, crs.price), i.qty, coalesce(sku.price, crs.price) * i.qty,
       ord.created_date, ord.customer_username, ord.created_date, ord.customer_username
FROM (VALUES
    ('o1', 1, 'CARD', 'sv3pt5-199', 'NM', 'EN', NULL, 1),
    ('o1', 2, 'CARD', 'sv3pt5-25', 'NM', 'EN', NULL, 2),
    ('o2', 1, 'COURSE', NULL, NULL, NULL, 'xay-dung-deck-thi-dau', 1),
    ('o3', 1, 'CARD', 'sv2-269', 'NM', 'EN', NULL, 1),
    ('o3', 2, 'CARD', 'sealed-sv2-booster-pack', 'SEALED', 'EN', NULL, 3),
    ('o3', 3, 'COURSE', NULL, NULL, NULL, 'dinh-gia-bao-quan-the', 1),
    ('o4', 1, 'CARD', 'sealed-sv3pt5-etb', 'SEALED', 'EN', NULL, 1),
    ('o5', 1, 'CARD', 'sv3pt5-205', 'NM', 'EN', NULL, 1),
    ('o6', 1, 'CARD', 'sv3-125', 'NM', 'EN', NULL, 1),
    ('o7', 1, 'COURSE', NULL, NULL, NULL, 'xay-dung-deck-thi-dau', 1)
) AS i (ok, line_no, item_type, prd_key, cond, lang, course_slug, qty)
JOIN shp_order ord ON ord.id = md5('pa-seed:ord:' || i.ok)::uuid
LEFT JOIN shp_product_sku sku ON sku.id = md5('pa-seed:sku:' || i.prd_key || ':' || i.cond || ':' || i.lang)::uuid
LEFT JOIN shp_product prd ON prd.id = sku.product_id
LEFT JOIN shp_course crs ON crs.slug = i.course_slug
ON CONFLICT (id) DO NOTHING;

-- Lịch sử trạng thái
INSERT INTO shp_order_history (id, order_id, action, source, from_status, to_status, note,
                               created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:his:' || h.ok || ':' || h.step)::uuid, ord.id, h.action, h.source, h.from_status, h.to_status,
       h.note, now() - h.ago::interval, h.actor, now() - h.ago::interval, h.actor
FROM (VALUES
    ('o1', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '25 days', 'khachhang01'),
    ('o1', 2, 'CONFIRM', 'ADMIN', 'PENDING', 'CONFIRMED', NULL, '24 days 20 hours', 'shopadmin'),
    ('o1', 3, 'SHIP', 'ADMIN', 'CONFIRMED', 'SHIPPING', NULL, '24 days', 'shopadmin'),
    ('o1', 4, 'COMPLETE', 'ADMIN', 'SHIPPING', 'COMPLETED', NULL, '22 days', 'shopadmin'),
    ('o2', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '20 days 2 hours', 'khachhang01'),
    ('o2', 2, 'CONFIRM_PAYMENT', 'ADMIN', 'PENDING', 'COMPLETED', NULL, '20 days', 'shopadmin'),
    ('o3', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '5 days', 'khachhang02'),
    ('o3', 2, 'CONFIRM_PAYMENT', 'ADMIN', 'PENDING', 'CONFIRMED', NULL, '4 days', 'shopadmin'),
    ('o3', 3, 'SHIP', 'ADMIN', 'CONFIRMED', 'SHIPPING', NULL, '3 days', 'shopadmin'),
    ('o4', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '2 days', 'khachhang02'),
    ('o4', 2, 'CONFIRM', 'ADMIN', 'PENDING', 'CONFIRMED', NULL, '1 day', 'shopadmin'),
    ('o5', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '6 hours', 'khachhang03'),
    ('o6', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '10 days 1 hour', 'khachhang03'),
    ('o6', 2, 'CANCEL', 'CUSTOMER', 'PENDING', 'CANCELLED', 'Đặt nhầm sản phẩm', '10 days', 'khachhang03'),
    ('o7', 1, 'CREATE', 'CUSTOMER', NULL, 'PENDING', NULL, '3 days', 'khachhang03')
) AS h (ok, step, action, source, from_status, to_status, note, ago, actor)
JOIN shp_order ord ON ord.id = md5('pa-seed:ord:' || h.ok)::uuid
ON CONFLICT (id) DO NOTHING;

-- Ghi danh: khóa miễn phí (không có đơn) + khóa trả phí từ đơn đã thanh toán (o2, o3)
INSERT INTO shp_enrollment (id, course_id, username, order_id, status, enrolled_at,
                            created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:enr:' || e.username || ':' || e.slug)::uuid, crs.id, e.username,
       CASE WHEN e.ok IS NULL THEN NULL ELSE md5('pa-seed:ord:' || e.ok)::uuid END, 'ACTIVE',
       now() - e.ago::interval, now() - e.ago::interval, e.actor, now() - e.ago::interval, e.actor
FROM (VALUES
    ('khachhang01', 'nhap-mon-pokemon-tcg', NULL, '28 days', 'khachhang01'),
    ('khachhang02', 'nhap-mon-pokemon-tcg', NULL, '9 days', 'khachhang02'),
    ('khachhang03', 'nhap-mon-pokemon-tcg', NULL, '11 days', 'khachhang03'),
    ('khachhang01', 'xay-dung-deck-thi-dau', 'o2', '20 days', 'shopadmin'),
    ('khachhang02', 'dinh-gia-bao-quan-the', 'o3', '4 days', 'shopadmin')
) AS e (username, slug, ok, ago, actor)
JOIN shp_course crs ON crs.slug = e.slug
ON CONFLICT DO NOTHING;

-- Tiến độ: khachhang01 xong khóa nhập môn + 1 bài khóa deck; khachhang02 xong 2 bài nhập môn
INSERT INTO shp_lesson_progress (id, enrollment_id, lesson_id, completed_at, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:prog:' || p.username || ':' || p.slug || ':' || p.sec || ':' || p.no)::uuid,
       enr.id, md5('pa-seed:les:' || p.slug || ':' || p.sec || ':' || p.no)::uuid,
       now() - p.ago::interval, now() - p.ago::interval, p.username, now() - p.ago::interval, p.username
FROM (VALUES
    ('khachhang01', 'nhap-mon-pokemon-tcg', 1, 1, '27 days'),
    ('khachhang01', 'nhap-mon-pokemon-tcg', 1, 2, '27 days'),
    ('khachhang01', 'nhap-mon-pokemon-tcg', 2, 1, '26 days'),
    ('khachhang01', 'nhap-mon-pokemon-tcg', 2, 2, '26 days'),
    ('khachhang01', 'xay-dung-deck-thi-dau', 1, 1, '18 days'),
    ('khachhang02', 'nhap-mon-pokemon-tcg', 1, 1, '8 days'),
    ('khachhang02', 'nhap-mon-pokemon-tcg', 1, 2, '7 days')
) AS p (username, slug, sec, no, ago)
JOIN shp_course crs ON crs.slug = p.slug
JOIN shp_enrollment enr ON enr.course_id = crs.id AND enr.username = p.username
ON CONFLICT DO NOTHING;

COMMIT;

-- Kiểm tra: subtotal = tổng dòng đơn
SELECT o.code, o.customer_username, o.payment_method, o.status, o.payment_status, o.subtotal,
       (SELECT sum(i.line_total) FROM shp_order_item i WHERE i.order_id = o.id) AS items_sum, o.total
FROM shp_order o ORDER BY o.code;
