-- Fixture for ShopPublicAccessIntegrationTest: one PUBLISHED and one DRAFT item of each kind.
-- Runs after the sa_* and shp_* DDL (Postgres init order by file name).
INSERT INTO shp_card_set (id, code, name, series, status, created_date, created_by, updated_date, updated_by) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'IT-PUB', 'Set công khai', 'IT', 'ACTIVE', now(), 'it', now(), 'it'),
  ('00000000-0000-0000-0000-0000000000a2', 'IT-DRAFT', 'Set chỉ có hàng nháp', 'IT', 'ACTIVE', now(), 'it', now(), 'it');

INSERT INTO shp_product (id, code, product_type, card_set_id, name, card_number, rarity, is_featured, status,
                         created_date, created_by, updated_date, updated_by) VALUES
  ('00000000-0000-0000-0000-0000000000b1', 'PRD-900001', 'SINGLE', '00000000-0000-0000-0000-0000000000a1',
   'Pikachu công khai', '025', 'RARE', false, 'PUBLISHED', now(), 'it', now(), 'it'),
  ('00000000-0000-0000-0000-0000000000b2', 'PRD-900002', 'SINGLE', '00000000-0000-0000-0000-0000000000a2',
   'Mewtwo nháp', '150', 'RARE', false, 'DRAFT', now(), 'it', now(), 'it');

INSERT INTO shp_product_sku (id, product_id, card_condition, language, price, stock_qty,
                             created_date, created_by, updated_date, updated_by) VALUES
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'NM', 'EN', 100000, 5,
   now(), 'it', now(), 'it'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b2', 'NM', 'EN', 200000, 5,
   now(), 'it', now(), 'it');

INSERT INTO shp_course (id, code, title, slug, level, price, is_featured, status,
                        created_date, created_by, updated_date, updated_by) VALUES
  ('00000000-0000-0000-0000-0000000000d1', 'CRS-900001', 'Khóa công khai', 'it-khoa-cong-khai', 'BEGINNER', 100000,
   false, 'PUBLISHED', now(), 'it', now(), 'it'),
  ('00000000-0000-0000-0000-0000000000d2', 'CRS-900002', 'Khóa nháp', 'it-khoa-nhap', 'BEGINNER', 100000,
   false, 'DRAFT', now(), 'it', now(), 'it');

INSERT INTO shp_course_section (id, course_id, title, sort_order, created_date, created_by, updated_date, updated_by)
VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', 'Chương 1', 0,
        now(), 'it', now(), 'it');

INSERT INTO shp_course_lesson (id, section_id, course_id, title, lesson_type, video_url, duration_minutes, is_preview,
                               sort_order, created_date, created_by, updated_date, updated_by) VALUES
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000e1',
   '00000000-0000-0000-0000-0000000000d1', 'Bài xem thử', 'VIDEO', 'https://video.example/preview', 5, true, 0,
   now(), 'it', now(), 'it'),
  ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-0000000000e1',
   '00000000-0000-0000-0000-0000000000d1', 'Bài trả phí', 'VIDEO', 'https://video.example/paid', 10, false, 1,
   now(), 'it', now(), 'it');
