-- Dữ liệu mẫu PokéAcademy: 5 bộ thẻ Scarlet & Violet, 14 thẻ lẻ + 4 sản phẩm sealed (kèm SKU), 3 khóa học.
-- Tên/số thẻ/độ hiếm/ngày phát hành/ảnh lấy từ pokemontcg.io API; GIÁ VÀ TỒN KHO LÀ GIÁ TRỊ MẪU, không phải giá thị trường.
-- Chạy lại được: id cố định = md5(khoá tự nhiên), chỉ thêm bản ghi chưa có; mã PRD-/CRS- lấy từ sequence như service.
-- Postgres container tự chạy file này khi volume rỗng (sau 90-shop.sql). DB đang chạy:
--   podman cp docker\postgres\init\95-sample-data.sql core-postgres:/tmp/s.sql
--   podman exec core-postgres psql -U core -d core -v ON_ERROR_STOP=1 -f /tmp/s.sql

BEGIN;

-- Bộ thẻ
INSERT INTO shp_card_set (id, code, name, series, release_date, logo_url, status, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:set:' || v.code)::uuid, v.code, v.name, 'Scarlet & Violet', v.release_date::date, v.logo_url, 'ACTIVE',
       now(), 'system', now(), 'system'
FROM (VALUES
    ('SV1',    'Scarlet & Violet', '2023-03-31', 'https://images.pokemontcg.io/sv1/logo.png'),
    ('SV2',    'Paldea Evolved',   '2023-06-09', 'https://images.pokemontcg.io/sv2/logo.png'),
    ('SV3',    'Obsidian Flames',  '2023-08-11', 'https://images.pokemontcg.io/sv3/logo.png'),
    ('SV3PT5', '151',              '2023-09-22', 'https://images.pokemontcg.io/sv3pt5/logo.png'),
    ('SV4',    'Paradox Rift',     '2023-11-03', 'https://images.pokemontcg.io/sv4/logo.png')
) AS v (code, name, release_date, logo_url)
WHERE NOT EXISTS (SELECT 1 FROM shp_card_set s WHERE upper(s.code) = v.code);

-- Sản phẩm: thẻ lẻ (SINGLE) + sealed
INSERT INTO shp_product (id, code, product_type, card_set_id, name, card_number, rarity, sealed_type, image_url,
                         description, is_featured, status, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:prd:' || v.k)::uuid,
       'PRD-' || lpad(nextval('shp_product_seq')::text, 6, '0'),
       v.product_type, (SELECT s.id FROM shp_card_set s WHERE upper(s.code) = v.set_code),
       v.name, v.card_number, v.rarity, v.sealed_type, v.image_url, v.description, v.featured, 'PUBLISHED',
       now(), 'system', now(), 'system'
FROM (VALUES
    ('sv3pt5-199', 'SINGLE', 'SV3PT5', 'Charizard ex', '199/165', 'SPECIAL_ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/199_hires.png', 'Charizard ex bản Special Illustration Rare của bộ 151.', true),
    ('sv3pt5-205', 'SINGLE', 'SV3PT5', 'Mew ex', '205/165', 'HYPER_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/205_hires.png', 'Mew ex bản Hyper Rare (thẻ vàng) của bộ 151.', true),
    ('sv3pt5-151', 'SINGLE', 'SV3PT5', 'Mew ex', '151/165', 'DOUBLE_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/151_hires.png', 'Mew ex bản Double Rare của bộ 151.', false),
    ('sv3pt5-166', 'SINGLE', 'SV3PT5', 'Bulbasaur', '166/165', 'ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/166_hires.png', 'Bulbasaur bản Illustration Rare của bộ 151.', false),
    ('sv3pt5-168', 'SINGLE', 'SV3PT5', 'Charmander', '168/165', 'ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/168_hires.png', 'Charmander bản Illustration Rare của bộ 151.', false),
    ('sv3pt5-170', 'SINGLE', 'SV3PT5', 'Squirtle', '170/165', 'ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv3pt5/170_hires.png', 'Squirtle bản Illustration Rare của bộ 151.', false),
    ('sv3pt5-25', 'SINGLE', 'SV3PT5', 'Pikachu', '025/165', 'COMMON', NULL,
     'https://images.pokemontcg.io/sv3pt5/25_hires.png', 'Pikachu bản thường của bộ 151.', false),
    ('sv3-223', 'SINGLE', 'SV3', 'Charizard ex', '223/197', 'SPECIAL_ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv3/223_hires.png', 'Charizard ex bản Special Illustration Rare của bộ Obsidian Flames.', true),
    ('sv3-125', 'SINGLE', 'SV3', 'Charizard ex', '125/197', 'DOUBLE_RARE', NULL,
     'https://images.pokemontcg.io/sv3/125_hires.png', 'Charizard ex bản Double Rare của bộ Obsidian Flames.', false),
    ('sv2-269', 'SINGLE', 'SV2', 'Iono', '269/193', 'SPECIAL_ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv2/269_hires.png', 'Thẻ Supporter Iono bản Special Illustration Rare của bộ Paldea Evolved.', true),
    ('sv2-203', 'SINGLE', 'SV2', 'Magikarp', '203/193', 'ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv2/203_hires.png', 'Magikarp bản Illustration Rare của bộ Paldea Evolved.', false),
    ('sv1-245', 'SINGLE', 'SV1', 'Gardevoir ex', '245/198', 'SPECIAL_ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv1/245_hires.png', 'Gardevoir ex bản Special Illustration Rare của bộ Scarlet & Violet.', false),
    ('sv1-86', 'SINGLE', 'SV1', 'Gardevoir ex', '086/198', 'DOUBLE_RARE', NULL,
     'https://images.pokemontcg.io/sv1/86_hires.png', 'Gardevoir ex bản Double Rare của bộ Scarlet & Violet.', false),
    ('sv4-251', 'SINGLE', 'SV4', 'Roaring Moon ex', '251/182', 'SPECIAL_ILLUSTRATION_RARE', NULL,
     'https://images.pokemontcg.io/sv4/251_hires.png', 'Roaring Moon ex bản Special Illustration Rare của bộ Paradox Rift.', false),
    ('sealed-sv3-booster-box', 'SEALED', 'SV3', 'Obsidian Flames Booster Box', NULL, NULL, 'BOOSTER_BOX',
     NULL, 'Hộp booster nguyên seal của bộ Obsidian Flames.', true),
    ('sealed-sv3pt5-etb', 'SEALED', 'SV3PT5', '151 Elite Trainer Box', NULL, NULL, 'ELITE_TRAINER_BOX',
     NULL, 'Elite Trainer Box nguyên seal của bộ 151.', true),
    ('sealed-sv2-booster-pack', 'SEALED', 'SV2', 'Paldea Evolved Booster Pack', NULL, NULL, 'BOOSTER_PACK',
     NULL, 'Gói booster lẻ nguyên seal của bộ Paldea Evolved.', false),
    ('sealed-sv4-booster-bundle', 'SEALED', 'SV4', 'Paradox Rift Booster Bundle', NULL, NULL, 'BOOSTER_BUNDLE',
     NULL, 'Booster Bundle nguyên seal của bộ Paradox Rift.', false)
) AS v (k, product_type, set_code, name, card_number, rarity, sealed_type, image_url, description, featured)
WHERE NOT EXISTS (SELECT 1 FROM shp_product p WHERE p.id = md5('pa-seed:prd:' || v.k)::uuid);

-- SKU (giá VND, tồn kho: giá trị mẫu)
INSERT INTO shp_product_sku (id, product_id, card_condition, language, price, stock_qty,
                             created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:sku:' || v.k || ':' || v.cond || ':' || v.lang)::uuid, p.id, v.cond, v.lang, v.price, v.stock,
       now(), 'system', now(), 'system'
FROM (VALUES
    ('sv3pt5-199', 'NM', 'EN', 6500000, 2), ('sv3pt5-199', 'LP', 'EN', 5200000, 1),
    ('sv3pt5-205', 'NM', 'EN', 1800000, 3),
    ('sv3pt5-151', 'NM', 'EN', 120000, 10), ('sv3pt5-151', 'LP', 'EN', 90000, 5),
    ('sv3pt5-166', 'NM', 'EN', 450000, 4),
    ('sv3pt5-168', 'NM', 'EN', 550000, 4), ('sv3pt5-168', 'LP', 'EN', 420000, 2),
    ('sv3pt5-170', 'NM', 'EN', 450000, 4),
    ('sv3pt5-25', 'NM', 'EN', 30000, 30), ('sv3pt5-25', 'MP', 'EN', 15000, 10),
    ('sv3-223', 'NM', 'EN', 2500000, 2), ('sv3-223', 'LP', 'EN', 2000000, 1),
    ('sv3-125', 'NM', 'EN', 150000, 8),
    ('sv2-269', 'NM', 'EN', 2200000, 2),
    ('sv2-203', 'NM', 'EN', 1500000, 2), ('sv2-203', 'HP', 'EN', 700000, 1),
    ('sv1-245', 'NM', 'EN', 900000, 3),
    ('sv1-86', 'NM', 'EN', 80000, 12),
    ('sv4-251', 'NM', 'EN', 1100000, 2),
    ('sealed-sv3-booster-box', 'SEALED', 'EN', 3900000, 5),
    ('sealed-sv3pt5-etb', 'SEALED', 'EN', 1900000, 6),
    ('sealed-sv2-booster-pack', 'SEALED', 'EN', 120000, 40),
    ('sealed-sv4-booster-bundle', 'SEALED', 'EN', 750000, 8)
) AS v (k, cond, lang, price, stock)
JOIN shp_product p ON p.id = md5('pa-seed:prd:' || v.k)::uuid
ON CONFLICT DO NOTHING;

-- Khóa học
INSERT INTO shp_course (id, code, title, slug, summary, description, level, price, list_price, thumbnail_url,
                        instructor_name, is_featured, status, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:crs:' || v.slug)::uuid,
       'CRS-' || lpad(nextval('shp_course_seq')::text, 6, '0'),
       v.title, v.slug, v.summary, v.description, v.level, v.price, v.list_price, v.thumbnail_url,
       'PokéAcademy Team', v.featured, 'PUBLISHED', now(), 'system', now(), 'system'
FROM (VALUES
    ('nhap-mon-pokemon-tcg', 'Nhập môn Pokémon TCG cho người mới',
     'Hiểu luật chơi cơ bản, các loại thẻ và chơi trận đầu tiên.',
     'Khóa học miễn phí dành cho người mới bắt đầu: cấu trúc bộ bài, các loại thẻ, diễn biến một lượt và điều kiện thắng.',
     'BEGINNER', 0, NULL::numeric, 'https://images.pokemontcg.io/sv3pt5/25_hires.png', true),
    ('xay-dung-deck-thi-dau', 'Xây dựng deck thi đấu',
     'Cách chọn chiến thuật chính, cân đối Pokémon, Trainer và Energy.',
     'Khóa học dành cho người đã nắm luật: phân tích vai trò của từng nhóm thẻ, xây deck quanh một Pokémon chủ lực và luyện tập thử deck.',
     'INTERMEDIATE', 499000, 699000, 'https://images.pokemontcg.io/sv2/269_hires.png', true),
    ('dinh-gia-bao-quan-the', 'Định giá, phân loại tình trạng và bảo quản thẻ',
     'Đánh giá tình trạng NM/LP/MP/HP/DMG, các yếu tố ảnh hưởng giá và cách bảo quản.',
     'Khóa học dành cho người sưu tầm: cách kiểm tra tình trạng thẻ, đọc độ hiếm, các yếu tố ảnh hưởng đến giá và cách bảo quản lâu dài.',
     'ADVANCED', 799000, 999000, 'https://images.pokemontcg.io/sv3pt5/199_hires.png', false)
) AS v (slug, title, summary, description, level, price, list_price, thumbnail_url, featured)
WHERE NOT EXISTS (SELECT 1 FROM shp_course c WHERE c.slug = v.slug);

-- Chương
INSERT INTO shp_course_section (id, course_id, title, sort_order, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:sec:' || v.slug || ':' || v.no)::uuid, c.id, v.title, v.no, now(), 'system', now(), 'system'
FROM (VALUES
    ('nhap-mon-pokemon-tcg', 1, 'Làm quen với Pokémon TCG'),
    ('nhap-mon-pokemon-tcg', 2, 'Diễn biến một trận đấu'),
    ('xay-dung-deck-thi-dau', 1, 'Nền tảng xây deck'),
    ('xay-dung-deck-thi-dau', 2, 'Hoàn thiện và luyện tập'),
    ('dinh-gia-bao-quan-the', 1, 'Tình trạng và độ hiếm'),
    ('dinh-gia-bao-quan-the', 2, 'Định giá và bảo quản')
) AS v (slug, no, title)
JOIN shp_course c ON c.slug = v.slug
ON CONFLICT (id) DO NOTHING;

-- Bài học (TEXT; bài đầu mỗi khóa cho xem thử)
INSERT INTO shp_course_lesson (id, section_id, course_id, title, lesson_type, video_url, content, duration_minutes,
                               is_preview, sort_order, created_date, created_by, updated_date, updated_by)
SELECT md5('pa-seed:les:' || v.slug || ':' || v.sec || ':' || v.no)::uuid,
       md5('pa-seed:sec:' || v.slug || ':' || v.sec)::uuid, c.id, v.title, 'TEXT', NULL, v.content, v.minutes,
       v.preview, v.no, now(), 'system', now(), 'system'
FROM (VALUES
    ('nhap-mon-pokemon-tcg', 1, 1, 'Pokémon TCG là gì?', 10, true,
'Pokémon Trading Card Game (TCG) là trò chơi thẻ bài cho hai người. Mỗi người dùng một bộ bài (deck) gồm đúng 60 lá.

Mục tiêu: hạ gục Pokémon của đối thủ để lấy thẻ thưởng (Prize card). Mỗi người đặt 6 thẻ thưởng úp ở đầu trận.

Ba cách thắng:
- Lấy hết 6 thẻ thưởng.
- Đối thủ không còn Pokémon nào trên sân.
- Đối thủ không rút được bài ở đầu lượt.'),
    ('nhap-mon-pokemon-tcg', 1, 2, 'Ba loại thẻ: Pokémon, Trainer, Energy', 12, false,
'Pokémon: thẻ chiến đấu. Pokémon Cơ bản (Basic) được đặt trực tiếp xuống sân; Pokémon tiến hoá đặt lên Pokémon trước đó.

Trainer: thẻ hỗ trợ, gồm Item (dùng nhiều lần mỗi lượt), Supporter (mỗi lượt 1 lá), Stadium (thẻ sân đấu) và Pokémon Tool (gắn vào Pokémon).

Energy: thẻ năng lượng gắn vào Pokémon để dùng chiêu thức. Mỗi lượt được gắn 1 Energy từ tay.

Luật bộ bài: tối đa 4 lá cùng tên, trừ Basic Energy.'),
    ('nhap-mon-pokemon-tcg', 2, 1, 'Chuẩn bị trận đấu', 8, false,
'1. Xáo bài, rút 7 lá.
2. Đặt 1 Pokémon Cơ bản làm Pokémon Chiến đấu (Active), tối đa 5 Pokémon Cơ bản ở hàng Dự bị (Bench).
3. Đặt 6 thẻ thưởng úp sang một bên.
4. Nếu tay không có Pokémon Cơ bản (Mulligan): cho đối thủ xem, xáo lại và rút lại; đối thủ được rút thêm 1 lá cho mỗi lần Mulligan.'),
    ('nhap-mon-pokemon-tcg', 2, 2, 'Một lượt chơi diễn ra thế nào', 12, false,
'Đầu lượt: rút 1 lá.

Trong lượt có thể làm theo thứ tự tuỳ ý:
- Đặt Pokémon Cơ bản xuống Bench, tiến hoá Pokémon.
- Gắn 1 Energy.
- Dùng Item; dùng 1 Supporter; đặt 1 Stadium.
- Rút lui Pokémon Chiến đấu (trả chi phí rút lui).

Kết thúc lượt bằng một đòn tấn công (không bắt buộc). Người đi trước không được tấn công ở lượt đầu tiên.

Khi Pokémon bị hạ gục, người hạ gục lấy thẻ thưởng: Pokémon ex lấy 2 thẻ.'),
    ('xay-dung-deck-thi-dau', 1, 1, 'Chọn chiến thuật chính', 15, true,
'Một deck thi đấu thường xoay quanh 1–2 Pokémon chủ lực gây sát thương chính.

Câu hỏi khi chọn:
- Pokémon chủ lực cần mấy lượt để sẵn sàng tấn công?
- Cần bao nhiêu Energy, loại nào?
- Có điểm yếu (Weakness) với hệ phổ biến nào không?

Hãy kiểm tra thẻ đó còn hợp lệ trong thể thức Standard hiện tại (theo ký hiệu Regulation Mark in trên thẻ).'),
    ('xay-dung-deck-thi-dau', 1, 2, 'Cân đối Pokémon, Trainer và Energy', 15, false,
'Gợi ý khởi điểm (tham khảo, điều chỉnh theo deck):
- Pokémon: khoảng 12–20 lá.
- Trainer: khoảng 30–35 lá.
- Energy: khoảng 8–12 lá.

Ưu tiên chạy đủ số lượng cho thẻ tìm kiếm và rút bài để deck vận hành ổn định. Đường tiến hoá chính nên chạy nhiều bản (ví dụ 4 Cơ bản, 3–4 Stage 1).'),
    ('xay-dung-deck-thi-dau', 2, 1, 'Thử deck và ghi chép', 12, false,
'Chơi thử ít nhất 10 trận với các deck phổ biến.

Ghi lại sau mỗi trận:
- Lượt nào Pokémon chủ lực bắt đầu tấn công.
- Lá nào thường bị kẹt trên tay.
- Lý do thua.

Sau mỗi đợt thử, chỉ thay đổi 2–3 lá để biết rõ thay đổi nào có tác dụng.'),
    ('dinh-gia-bao-quan-the', 1, 1, 'Phân loại tình trạng thẻ', 15, true,
'Thang tình trạng phổ biến khi mua bán thẻ:
- NM (Near Mint): gần như mới, có thể có lỗi rất nhỏ.
- LP (Lightly Played): trầy nhẹ ở viền hoặc góc.
- MP (Moderately Played): mòn rõ, trầy nhiều hơn.
- HP (Heavily Played): mòn nặng, có thể có nếp gấp nhẹ.
- DMG (Damaged): rách, gấp, ố nước hoặc hư hỏng nặng.

Cách kiểm tra: soi dưới đèn sáng ở cả hai mặt, xem 4 góc, 4 cạnh và bề mặt hình.'),
    ('dinh-gia-bao-quan-the', 1, 2, 'Đọc độ hiếm và số thẻ', 10, false,
'Số thẻ dạng 199/165: số vượt tổng in (165) là thẻ "secret", thường có độ hiếm cao hơn.

Một số độ hiếm trong thời kỳ Scarlet & Violet: Common, Uncommon, Rare, Double Rare, Ultra Rare, Illustration Rare, Special Illustration Rare, Hyper Rare.

Cùng một Pokémon có thể có nhiều bản với độ hiếm khác nhau, ví dụ Charizard ex 125/197 (Double Rare) và 223/197 (Special Illustration Rare) của bộ Obsidian Flames.'),
    ('dinh-gia-bao-quan-the', 2, 1, 'Các yếu tố ảnh hưởng giá', 12, false,
'Giá thẻ phụ thuộc vào:
- Độ hiếm và độ khó mở được.
- Mức độ yêu thích của Pokémon và hình minh hoạ.
- Tình trạng thẻ.
- Nhu cầu chơi thi đấu.
- Ngôn ngữ in.

Tham khảo nhiều nguồn giao dịch thực tế trong thời gian gần nhất và so sánh đúng phiên bản, đúng tình trạng.'),
    ('dinh-gia-bao-quan-the', 2, 2, 'Bảo quản thẻ lâu dài', 10, false,
'- Cho thẻ vào sleeve (túi bọc) ngay sau khi mở.
- Thẻ giá trị: thêm top loader hoặc hộp cứng.
- Dùng binder loại không có vòng kim loại ép vào thẻ.
- Tránh ánh nắng trực tiếp, độ ẩm cao và nhiệt độ cao.
- Không để thẻ trực tiếp trong túi quần hoặc ví.')
) AS v (slug, sec, no, title, minutes, preview, content)
JOIN shp_course c ON c.slug = v.slug
ON CONFLICT (id) DO NOTHING;

COMMIT;

SELECT 'card_set' AS entity, count(*) FROM shp_card_set
UNION ALL SELECT 'product', count(*) FROM shp_product
UNION ALL SELECT 'sku', count(*) FROM shp_product_sku
UNION ALL SELECT 'course', count(*) FROM shp_course
UNION ALL SELECT 'section', count(*) FROM shp_course_section
UNION ALL SELECT 'lesson', count(*) FROM shp_course_lesson;
