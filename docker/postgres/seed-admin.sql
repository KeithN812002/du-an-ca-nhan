-- Seed tài khoản quản trị: role ADMIN + sa_user + gán MỌI sa_permission đang có cho ADMIN.
-- Chạy lại được (idempotent). Chạy lại sau mỗi lần import permission JSON để ADMIN nhận quyền mới.
-- Yêu cầu: bảng sa_* đã tồn tại; admin_username trùng KC_APP_ADMIN_USERNAME (user Keycloak).
--
-- Dùng podman cp + psql -f (pipe từ PowerShell 5.1 làm hỏng tiếng Việt):
-- podman cp docker\postgres\seed-admin.sql core-postgres:/tmp/seed-admin.sql
-- podman exec core-postgres psql -U core -d core -v ON_ERROR_STOP=1 -f /tmp/seed-admin.sql `
--   -v admin_username=shopadmin -v admin_email=admin@example.com -v "admin_name=Shop Admin"

-- Cột status có thể là PostgreSQL enum (Hibernate NAMED_ENUM) hoặc varchar tuỳ DDL:
-- lấy kiểu thật để ép 'ACTIVE' (INSERT ... SELECT coi literal là text, không tự ép sang enum).
SELECT format_type(atttypid, atttypmod) AS role_status_type
FROM pg_attribute WHERE attrelid = 'sa_role'::regclass AND attname = 'status' \gset
SELECT format_type(atttypid, atttypmod) AS user_status_type
FROM pg_attribute WHERE attrelid = 'sa_user'::regclass AND attname = 'status' \gset
SELECT format_type(atttypid, atttypmod) AS rp_status_type
FROM pg_attribute WHERE attrelid = 'sa_role_permission'::regclass AND attname = 'status' \gset

BEGIN;

-- Role ADMIN (app CORE)
INSERT INTO sa_role (id, code, name, app_code, status, created_date, created_by, updated_date, updated_by)
SELECT gen_random_uuid(), 'ADMIN', 'Quản trị hệ thống', 'CORE', CAST('ACTIVE' AS :role_status_type), now(), 'system', now(), 'system'
WHERE NOT EXISTS (SELECT 1 FROM sa_role WHERE code = 'ADMIN' OR name = 'Quản trị hệ thống');
-- User nội bộ; quyền lấy từ cột roles (mã role)
INSERT INTO sa_user (id, user_name, personal_name, email, is_internal, app_code, roles, status,
                     is_deleted, created_date, created_by, updated_date, updated_by)
SELECT gen_random_uuid(), :'admin_username', :'admin_name', :'admin_email', true, 'CORE', ARRAY['ADMIN'], CAST('ACTIVE' AS :user_status_type),
       false, now(), 'system', now(), 'system'
WHERE NOT EXISTS (SELECT 1 FROM sa_user WHERE user_name = :'admin_username');

-- User đã có: bảo đảm active, chưa xoá và có role ADMIN
UPDATE sa_user
SET roles        = array_append(coalesce(roles, ARRAY[]::text[]), 'ADMIN'),
    updated_date = now(),
    updated_by   = 'system'
WHERE user_name = :'admin_username'
  AND NOT ('ADMIN' = ANY (coalesce(roles, ARRAY[]::text[])));

UPDATE sa_user
SET status = 'ACTIVE', is_deleted = false, deleted_date = NULL, deleted_by = NULL
WHERE user_name = :'admin_username';

-- Gán toàn bộ permission hiện có cho ADMIN
INSERT INTO sa_role_permission (id, role_id, permission_id, app_code, status,
                                created_date, created_by, updated_date, updated_by)
SELECT gen_random_uuid(), r.id, p.id, r.app_code, CAST('ACTIVE' AS :rp_status_type), now(), 'system', now(), 'system'
FROM sa_role r
CROSS JOIN sa_permission p
WHERE r.code = 'ADMIN'
  AND NOT EXISTS (SELECT 1 FROM sa_role_permission rp WHERE rp.role_id = r.id AND rp.permission_id = p.id);

COMMIT;

SELECT u.user_name, u.roles, u.status,
       (SELECT count(*) FROM sa_role_permission rp JOIN sa_role r ON r.id = rp.role_id WHERE r.code = 'ADMIN') AS admin_permissions
FROM sa_user u
WHERE u.user_name = :'admin_username';
