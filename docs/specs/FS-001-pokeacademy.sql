-- =====================================================================
-- FS-001 PokéAcademy (shop thẻ Pokémon + khóa học) — DDL PostgreSQL
-- Version : 1.0 (khớp FS-001 v1.0)
-- Chế độ  : B — tự thiết kế
-- Ghi chú : Core chưa có Flyway/Liquibase. Script chạy lại được nhiều lần,
--           không có DROP. Cột audit khớp EntityBase.
--           Menu/permission: import file docs/specs/FS-001-shop-permissions.json
--           qua màn hình Quản lý quyền (không seed sa_permission bằng SQL).
-- =====================================================================

CREATE SEQUENCE IF NOT EXISTS shp_product_seq START 1;
CREATE SEQUENCE IF NOT EXISTS shp_course_seq START 1;
CREATE SEQUENCE IF NOT EXISTS shp_order_seq START 1;

-- ENT-01 shp_card_set — Bộ thẻ
CREATE TABLE IF NOT EXISTS shp_card_set (
    id            uuid          NOT NULL,
    code          varchar(20)   NOT NULL,
    name          varchar(200)  NOT NULL,
    series        varchar(100),
    release_date  date,
    logo_url      varchar(1000),
    status        varchar(20)   NOT NULL DEFAULT 'ACTIVE',
    created_date  timestamp     NOT NULL,
    created_by    varchar(50)   NOT NULL,
    updated_date  timestamp     NOT NULL,
    updated_by    varchar(50)   NOT NULL,
    CONSTRAINT pk_shp_card_set PRIMARY KEY (id),
    CONSTRAINT ck_shp_card_set_code CHECK (code ~ '^[A-Z0-9-]{1,20}$'),
    CONSTRAINT ck_shp_card_set_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_shp_card_set_code ON shp_card_set (upper(code));
COMMENT ON TABLE shp_card_set IS 'Bộ thẻ Pokémon TCG (FS-001 ENT-01)';

-- ENT-02 shp_product — Sản phẩm thẻ
CREATE TABLE IF NOT EXISTS shp_product (
    id            uuid          NOT NULL,
    code          varchar(20)   NOT NULL,
    product_type  varchar(20)   NOT NULL,
    card_set_id   uuid,
    name          varchar(255)  NOT NULL,
    card_number   varchar(20),
    rarity        varchar(30),
    sealed_type   varchar(30),
    image_url     varchar(1000),
    description   text,
    is_featured   boolean       NOT NULL DEFAULT false,
    status        varchar(20)   NOT NULL DEFAULT 'DRAFT',
    created_date  timestamp     NOT NULL,
    created_by    varchar(50)   NOT NULL,
    updated_date  timestamp     NOT NULL,
    updated_by    varchar(50)   NOT NULL,
    CONSTRAINT pk_shp_product PRIMARY KEY (id),
    CONSTRAINT uk_shp_product_code UNIQUE (code),
    CONSTRAINT fk_shp_product_card_set_id FOREIGN KEY (card_set_id) REFERENCES shp_card_set (id),
    CONSTRAINT ck_shp_product_type CHECK (product_type IN ('SINGLE', 'SEALED')),
    CONSTRAINT ck_shp_product_rarity CHECK (rarity IS NULL OR rarity IN ('COMMON', 'UNCOMMON', 'RARE', 'DOUBLE_RARE',
        'ULTRA_RARE', 'ILLUSTRATION_RARE', 'SPECIAL_ILLUSTRATION_RARE', 'HYPER_RARE', 'PROMO')),
    CONSTRAINT ck_shp_product_sealed_type CHECK (sealed_type IS NULL OR sealed_type IN ('BOOSTER_PACK', 'BOOSTER_BOX',
        'ELITE_TRAINER_BOX', 'BOOSTER_BUNDLE', 'TIN', 'DECK', 'OTHER')),
    CONSTRAINT ck_shp_product_single CHECK (product_type <> 'SINGLE'
        OR (card_set_id IS NOT NULL AND card_number IS NOT NULL AND rarity IS NOT NULL)),
    CONSTRAINT ck_shp_product_sealed CHECK (product_type <> 'SEALED' OR sealed_type IS NOT NULL),
    CONSTRAINT ck_shp_product_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'HIDDEN'))
);
CREATE INDEX IF NOT EXISTS idx_shp_product_card_set_id ON shp_product (card_set_id);
CREATE INDEX IF NOT EXISTS idx_shp_product_status_type ON shp_product (status, product_type);
COMMENT ON TABLE shp_product IS 'Sản phẩm thẻ: thẻ lẻ hoặc sealed (FS-001 ENT-02)';
COMMENT ON COLUMN shp_product.code IS 'PRD-NNNNNN từ shp_product_seq (BR-02)';

-- ENT-03 shp_product_sku — SKU
CREATE TABLE IF NOT EXISTS shp_product_sku (
    id              uuid           NOT NULL,
    product_id      uuid           NOT NULL,
    card_condition  varchar(10)    NOT NULL,
    language        varchar(5)     NOT NULL,
    price           numeric(18,2)  NOT NULL,
    stock_qty       integer        NOT NULL DEFAULT 0,
    created_date    timestamp      NOT NULL,
    created_by      varchar(50)    NOT NULL,
    updated_date    timestamp      NOT NULL,
    updated_by      varchar(50)    NOT NULL,
    CONSTRAINT pk_shp_product_sku PRIMARY KEY (id),
    CONSTRAINT fk_shp_product_sku_product_id FOREIGN KEY (product_id) REFERENCES shp_product (id) ON DELETE CASCADE,
    CONSTRAINT uk_shp_product_sku_variant UNIQUE (product_id, card_condition, language),
    CONSTRAINT ck_shp_product_sku_condition CHECK (card_condition IN ('NM', 'LP', 'MP', 'HP', 'DMG', 'SEALED')),
    CONSTRAINT ck_shp_product_sku_language CHECK (language IN ('EN', 'JP', 'VI', 'KR', 'CN')),
    CONSTRAINT ck_shp_product_sku_price CHECK (price >= 0),
    CONSTRAINT ck_shp_product_sku_stock CHECK (stock_qty >= 0)
);
CREATE INDEX IF NOT EXISTS idx_shp_product_sku_product_id ON shp_product_sku (product_id);
COMMENT ON TABLE shp_product_sku IS 'Biến thể bán được: tình trạng + ngôn ngữ, giá và tồn riêng (FS-001 ENT-03)';

-- ENT-04 shp_course — Khóa học
CREATE TABLE IF NOT EXISTS shp_course (
    id               uuid           NOT NULL,
    code             varchar(20)    NOT NULL,
    title            varchar(255)   NOT NULL,
    slug             varchar(150)   NOT NULL,
    summary          varchar(500),
    description      text,
    level            varchar(20)    NOT NULL,
    price            numeric(18,2)  NOT NULL DEFAULT 0,
    list_price       numeric(18,2),
    thumbnail_url    varchar(1000),
    instructor_name  varchar(200),
    is_featured      boolean        NOT NULL DEFAULT false,
    status           varchar(20)    NOT NULL DEFAULT 'DRAFT',
    created_date     timestamp      NOT NULL,
    created_by       varchar(50)    NOT NULL,
    updated_date     timestamp      NOT NULL,
    updated_by       varchar(50)    NOT NULL,
    CONSTRAINT pk_shp_course PRIMARY KEY (id),
    CONSTRAINT uk_shp_course_code UNIQUE (code),
    CONSTRAINT uk_shp_course_slug UNIQUE (slug),
    CONSTRAINT ck_shp_course_slug CHECK (slug ~ '^[a-z0-9-]{1,150}$'),
    CONSTRAINT ck_shp_course_level CHECK (level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    CONSTRAINT ck_shp_course_price CHECK (price >= 0),
    CONSTRAINT ck_shp_course_list_price CHECK (list_price IS NULL OR list_price >= price),
    CONSTRAINT ck_shp_course_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'HIDDEN'))
);
CREATE INDEX IF NOT EXISTS idx_shp_course_status ON shp_course (status);
COMMENT ON TABLE shp_course IS 'Khóa học online (FS-001 ENT-04)';

-- ENT-05 shp_course_section — Chương
CREATE TABLE IF NOT EXISTS shp_course_section (
    id            uuid          NOT NULL,
    course_id     uuid          NOT NULL,
    title         varchar(255)  NOT NULL,
    sort_order    integer       NOT NULL,
    created_date  timestamp     NOT NULL,
    created_by    varchar(50)   NOT NULL,
    updated_date  timestamp     NOT NULL,
    updated_by    varchar(50)   NOT NULL,
    CONSTRAINT pk_shp_course_section PRIMARY KEY (id),
    CONSTRAINT fk_shp_course_section_course_id FOREIGN KEY (course_id) REFERENCES shp_course (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_shp_course_section_course_id ON shp_course_section (course_id);

-- ENT-06 shp_course_lesson — Bài học
CREATE TABLE IF NOT EXISTS shp_course_lesson (
    id                uuid           NOT NULL,
    section_id        uuid           NOT NULL,
    course_id         uuid           NOT NULL,
    title             varchar(255)   NOT NULL,
    lesson_type       varchar(10)    NOT NULL,
    video_url         varchar(1000),
    content           text,
    duration_minutes  integer        NOT NULL DEFAULT 0,
    is_preview        boolean        NOT NULL DEFAULT false,
    sort_order        integer        NOT NULL,
    created_date      timestamp      NOT NULL,
    created_by        varchar(50)    NOT NULL,
    updated_date      timestamp      NOT NULL,
    updated_by        varchar(50)    NOT NULL,
    CONSTRAINT pk_shp_course_lesson PRIMARY KEY (id),
    CONSTRAINT fk_shp_course_lesson_section_id FOREIGN KEY (section_id) REFERENCES shp_course_section (id) ON DELETE CASCADE,
    CONSTRAINT fk_shp_course_lesson_course_id FOREIGN KEY (course_id) REFERENCES shp_course (id) ON DELETE CASCADE,
    CONSTRAINT ck_shp_course_lesson_type CHECK (lesson_type IN ('VIDEO', 'TEXT')),
    CONSTRAINT ck_shp_course_lesson_duration CHECK (duration_minutes >= 0)
);
CREATE INDEX IF NOT EXISTS idx_shp_course_lesson_section_id ON shp_course_lesson (section_id);
CREATE INDEX IF NOT EXISTS idx_shp_course_lesson_course_id ON shp_course_lesson (course_id);
COMMENT ON COLUMN shp_course_lesson.course_id IS 'Phi chuẩn hoá từ section để đếm bài/khóa (BR-21)';

-- ENT-07 shp_order — Đơn hàng
CREATE TABLE IF NOT EXISTS shp_order (
    id                 uuid           NOT NULL,
    code               varchar(20)    NOT NULL,
    customer_username  varchar(50)    NOT NULL,
    receiver_name      varchar(200)   NOT NULL,
    phone              varchar(20)    NOT NULL,
    email              varchar(200)   NOT NULL,
    shipping_address   varchar(500),
    note               varchar(1000),
    payment_method     varchar(20)    NOT NULL,
    payment_status     varchar(20)    NOT NULL DEFAULT 'UNPAID',
    paid_at            timestamp,
    status             varchar(20)    NOT NULL DEFAULT 'PENDING',
    has_physical       boolean        NOT NULL,
    subtotal           numeric(18,2)  NOT NULL,
    shipping_fee       numeric(18,2)  NOT NULL DEFAULT 0,
    total              numeric(18,2)  NOT NULL,
    cancel_reason      varchar(500),
    created_date       timestamp      NOT NULL,
    created_by         varchar(50)    NOT NULL,
    updated_date       timestamp      NOT NULL,
    updated_by         varchar(50)    NOT NULL,
    CONSTRAINT pk_shp_order PRIMARY KEY (id),
    CONSTRAINT uk_shp_order_code UNIQUE (code),
    CONSTRAINT ck_shp_order_payment_method CHECK (payment_method IN ('COD', 'BANK_TRANSFER')),
    CONSTRAINT ck_shp_order_payment_status CHECK (payment_status IN ('UNPAID', 'PAID')),
    CONSTRAINT ck_shp_order_status CHECK (status IN ('PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT ck_shp_order_address CHECK (has_physical = false OR shipping_address IS NOT NULL),
    CONSTRAINT ck_shp_order_total CHECK (total = subtotal + shipping_fee AND subtotal >= 0 AND shipping_fee >= 0)
);
CREATE INDEX IF NOT EXISTS idx_shp_order_customer ON shp_order (customer_username, created_date DESC);
CREATE INDEX IF NOT EXISTS idx_shp_order_status ON shp_order (status, payment_status);
COMMENT ON TABLE shp_order IS 'Đơn hàng thẻ + khóa học (FS-001 ENT-07)';
COMMENT ON COLUMN shp_order.customer_username IS 'Username Keycloak lấy từ token (BR-16)';

-- ENT-08 shp_order_item — Dòng đơn (snapshot)
CREATE TABLE IF NOT EXISTS shp_order_item (
    id            uuid           NOT NULL,
    order_id      uuid           NOT NULL,
    item_type     varchar(10)    NOT NULL,
    sku_id        uuid,
    course_id     uuid,
    item_name     varchar(255)   NOT NULL,
    item_detail   varchar(255),
    image_url     varchar(1000),
    unit_price    numeric(18,2)  NOT NULL,
    quantity      integer        NOT NULL,
    line_total    numeric(18,2)  NOT NULL,
    created_date  timestamp      NOT NULL,
    created_by    varchar(50)    NOT NULL,
    updated_date  timestamp      NOT NULL,
    updated_by    varchar(50)    NOT NULL,
    CONSTRAINT pk_shp_order_item PRIMARY KEY (id),
    CONSTRAINT fk_shp_order_item_order_id FOREIGN KEY (order_id) REFERENCES shp_order (id) ON DELETE CASCADE,
    CONSTRAINT fk_shp_order_item_sku_id FOREIGN KEY (sku_id) REFERENCES shp_product_sku (id) ON DELETE SET NULL,
    CONSTRAINT fk_shp_order_item_course_id FOREIGN KEY (course_id) REFERENCES shp_course (id) ON DELETE SET NULL,
    CONSTRAINT ck_shp_order_item_type CHECK (item_type IN ('CARD', 'COURSE')),
    CONSTRAINT ck_shp_order_item_quantity CHECK (quantity BETWEEN 1 AND 99)
);
CREATE INDEX IF NOT EXISTS idx_shp_order_item_order_id ON shp_order_item (order_id);
CREATE INDEX IF NOT EXISTS idx_shp_order_item_sku_id ON shp_order_item (sku_id);
CREATE INDEX IF NOT EXISTS idx_shp_order_item_course_id ON shp_order_item (course_id);
COMMENT ON TABLE shp_order_item IS 'Dòng đơn; tên, chi tiết, đơn giá là snapshot lúc đặt (BR-15)';

-- ENT-09 shp_order_history — Lịch sử đơn (chỉ thêm)
CREATE TABLE IF NOT EXISTS shp_order_history (
    id            uuid          NOT NULL,
    order_id      uuid          NOT NULL,
    action        varchar(30)   NOT NULL,
    source        varchar(20)   NOT NULL,
    from_status   varchar(20),
    to_status     varchar(20)   NOT NULL,
    note          varchar(500),
    created_date  timestamp     NOT NULL,
    created_by    varchar(50)   NOT NULL,
    updated_date  timestamp     NOT NULL,
    updated_by    varchar(50)   NOT NULL,
    CONSTRAINT pk_shp_order_history PRIMARY KEY (id),
    CONSTRAINT fk_shp_order_history_order_id FOREIGN KEY (order_id) REFERENCES shp_order (id) ON DELETE CASCADE,
    CONSTRAINT ck_shp_order_history_action CHECK (action IN ('CREATE', 'CONFIRM', 'CONFIRM_PAYMENT', 'SHIP', 'COMPLETE', 'CANCEL')),
    CONSTRAINT ck_shp_order_history_source CHECK (source IN ('CUSTOMER', 'ADMIN'))
);
CREATE INDEX IF NOT EXISTS idx_shp_order_history_order_id ON shp_order_history (order_id, created_date);

-- ENT-10 shp_enrollment — Ghi danh
CREATE TABLE IF NOT EXISTS shp_enrollment (
    id            uuid          NOT NULL,
    course_id     uuid          NOT NULL,
    username      varchar(50)   NOT NULL,
    order_id      uuid,
    status        varchar(20)   NOT NULL DEFAULT 'ACTIVE',
    enrolled_at   timestamp     NOT NULL,
    created_date  timestamp     NOT NULL,
    created_by    varchar(50)   NOT NULL,
    updated_date  timestamp     NOT NULL,
    updated_by    varchar(50)   NOT NULL,
    CONSTRAINT pk_shp_enrollment PRIMARY KEY (id),
    CONSTRAINT fk_shp_enrollment_course_id FOREIGN KEY (course_id) REFERENCES shp_course (id),
    CONSTRAINT fk_shp_enrollment_order_id FOREIGN KEY (order_id) REFERENCES shp_order (id),
    CONSTRAINT uk_shp_enrollment_course_user UNIQUE (course_id, username),
    CONSTRAINT ck_shp_enrollment_status CHECK (status IN ('ACTIVE', 'REVOKED'))
);
CREATE INDEX IF NOT EXISTS idx_shp_enrollment_username ON shp_enrollment (username, status);
CREATE INDEX IF NOT EXISTS idx_shp_enrollment_order_id ON shp_enrollment (order_id);
COMMENT ON TABLE shp_enrollment IS 'Quyền học khóa của khách hàng (FS-001 ENT-10)';

-- ENT-11 shp_lesson_progress — Tiến độ
CREATE TABLE IF NOT EXISTS shp_lesson_progress (
    id             uuid         NOT NULL,
    enrollment_id  uuid         NOT NULL,
    lesson_id      uuid         NOT NULL,
    completed_at   timestamp    NOT NULL,
    created_date   timestamp    NOT NULL,
    created_by     varchar(50)  NOT NULL,
    updated_date   timestamp    NOT NULL,
    updated_by     varchar(50)  NOT NULL,
    CONSTRAINT pk_shp_lesson_progress PRIMARY KEY (id),
    CONSTRAINT fk_shp_lesson_progress_enrollment_id FOREIGN KEY (enrollment_id) REFERENCES shp_enrollment (id) ON DELETE CASCADE,
    CONSTRAINT fk_shp_lesson_progress_lesson_id FOREIGN KEY (lesson_id) REFERENCES shp_course_lesson (id) ON DELETE CASCADE,
    CONSTRAINT uk_shp_lesson_progress UNIQUE (enrollment_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_shp_lesson_progress_lesson_id ON shp_lesson_progress (lesson_id);
