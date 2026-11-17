# Dựng DDL schema core (`sa_*`)

Repo core không có migration cho các bảng `sa_*` (System Administration, email outbox/template). File [`docker/postgres/init/10-sa.sql`](../../docker/postgres/init/10-sa.sql) được **sinh từ entity JPA** bằng Hibernate, không viết tay.

| File | Nội dung | Nguồn |
|---|---|---|
| `docker/postgres/init/10-sa.sql` | 4 enum (`StatusBasic`, `MethodEnum`, `PermissionEnum`, `StatusEmailOutbox`) + cast, 11 bảng `sa_*`, FK `sa_role_permission` | Hibernate sinh từ `bom-sa`, `core-email` |
| `docs/specs/FS-001-pokeacademy.sql` (mount thành `90-shop.sql`) | Bảng `shp_*`, sequence, index, CHECK | Viết tay theo spec FS-001 |
| `docker/postgres/seed-admin.sql` | Role `ADMIN`, `sa_user` admin, gán mọi `sa_permission` cho `ADMIN` | Viết tay, chạy lại được |

## Khi nào sinh lại

Khi entity trong `be/bom-sa/**/entity` hoặc `be/core-email/**/entity` đổi (thêm cột, đổi độ dài, thêm enum value).

## Cách sinh lại

Cần hạ tầng đang chạy (`podman compose up -d`), vì BE đọc cấu hình từ Consul và kết nối DB lúc khởi động. Thao tác **chỉ ghi file**, không đổi DB (`ddl-auto` mặc định `none`).

```powershell
cd be
mvn -q -DskipTests package
$out = "$env:TEMP\generated-schema.sql"
java -jar core-server\target\core-server-0.0.1-SNAPSHOT.jar --spring.profiles.active=local `
  --spring.jpa.properties.jakarta.persistence.schema-generation.scripts.action=create `
  "--spring.jpa.properties.jakarta.persistence.schema-generation.scripts.create-target=$out" `
  "--spring.jpa.properties.hibernate.hbm2ddl.delimiter=;" `
  --spring.jpa.properties.hibernate.format_sql=true `
  --server.port=18200
# File được ghi ngay khi EntityManagerFactory khởi tạo; thấy file thì Ctrl+C.
```

File sinh ra chứa cả `shp_*`. Chép vào `10-sa.sql`:

1. Toàn bộ khối `create type` / `create cast` và mọi `create table sa_*`.
2. Các `alter table ... sa_*` (khoá ngoại) ở cuối file.
3. Bỏ mọi thứ `shp_*` (đã có DDL viết tay với sequence/index).
4. Giữ chỉnh tay duy nhất: `sa_user.is_deleted boolean not null default false` (Hibernate sinh nullable).

## Áp vào DB

- **DB mới** (volume rỗng): `podman compose down -v; podman compose up -d` — Postgres tự chạy `10-sa.sql` rồi `90-shop.sql`.
- **DB đang chạy** (thêm bảng/cột): viết `ALTER` tương ứng và chạy bằng `psql`; `10-sa.sql` chỉ có `CREATE`, chạy lại sẽ lỗi vì đối tượng đã tồn tại.

```powershell
Get-Content docker\postgres\init\10-sa.sql -Raw | podman exec -i core-postgres psql -U core -d core -v ON_ERROR_STOP=1
```

## Giới hạn

- Hibernate chỉ sinh cái entity khai báo: không có index phụ, không có default (trừ chỉnh tay ở trên), không có comment.
- Tên FK do Hibernate đặt (`FK...` ngẫu nhiên nhưng ổn định theo entity).
- Có `create cast ... as implicit` (Hibernate thêm cho NAMED_ENUM); cần quyền superuser — user `POSTGRES_USER` của container là superuser.
