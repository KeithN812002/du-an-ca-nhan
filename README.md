# PokéAcademy

Shop thẻ Pokémon TCG + khóa học online, dựng trên FPT core (phần dưới là README gốc của core).

| Phần | Vị trí |
| ---- | ------ |
| Spec FS-001 (BR, data model, API, màn hình, AC) | [`docs/specs/FS-001-pokeacademy/`](docs/specs/FS-001-pokeacademy/README.md) |
| DDL PostgreSQL các bảng `shp_*` | [`docs/specs/FS-001-pokeacademy.sql`](docs/specs/FS-001-pokeacademy.sql) |
| Menu/quyền (import qua màn hình Quản lý quyền) | [`docs/specs/FS-001-shop-permissions.json`](docs/specs/FS-001-shop-permissions.json) |
| Backend | `be/bom-shop` (logic), `be/res-shop` (controller): admin `/shop/*`, công khai `/shop/public/*`, khách `/shop/my/*` |
| Frontend quản trị | `fe/apps/web/src/pages/Shop/*` (menu `SHOP`) |
| Storefront công khai | `/store` — `fe/apps/web/src/routes/store/*` + `fe/apps/web/src/pages/Store/*` |
| Deploy production (VPS + GitHub Actions) | [`docs/deployment.md`](docs/deployment.md) |
Hạ tầng local: [`docker-compose.yml`](docker-compose.yml) (PostgreSQL, Redis, Keycloak, MinIO). Copy `.env.example` → `.env`, điền giá trị, rồi `podman compose up -d` (hoặc `docker compose up -d`). Compose tự chạy DDL shop và dữ liệu mẫu [`95-sample-data.sql`](docker/postgres/init/95-sample-data.sql) (lần đầu; 5 bộ thẻ, 18 sản phẩm, 3 khóa học — giá/tồn là giá trị mẫu) và [`96-sample-orders.sql`](docker/postgres/init/96-sample-orders.sql) (7 đơn đủ trạng thái, ghi danh, tiến độ của khách mẫu `khachhang01..03`, mật khẩu `KC_SAMPLE_CUSTOMER_PASSWORD` trong `.env`), và import realm Keycloak từ [`docker/keycloak/import/`](docker/keycloak/import/pokeacademy-realm.json) (realm, client confidential, đăng ký khách, service account, admin ứng dụng). Backend tự đọc file `.env` ở thư mục gốc kết hợp giá trị mặc định trong `be/core-server/src/main/resources/application.yml`.

Thiết lập thêm so với core:

1. Chạy `docs/specs/FS-001-pokeacademy.sql` sau schema `sa_*` ([`docker/postgres/init/10-sa.sql`](docker/postgres/init/10-sa.sql), sinh từ entity — cách sinh lại: [`docs/specs/core-schema-generation.md`](docs/specs/core-schema-generation.md)). Compose tự chạy cả hai khi volume rỗng.
2. Cấu hình BE: `application.yml` đã cấu hình sẵn `/shop/public/**` trong `security.white-list` và đọc các biến từ `.env` (`APP_EMAIL_CRYPTO_KEY`, `SHOP_SHIPPING_FEE`, `SHOP_PAYMENT_BANK_CODE`, `SHOP_PAYMENT_ACCOUNT_NO`, `SHOP_PAYMENT_ACCOUNT_NAME`, `ANTHROPIC_API_KEY` cho chatbot — để trống thì chatbot tắt) — chi tiết ở [`be/README.md`](be/README.md#4-configuration).
3. Keycloak: bật *User registration* trong realm để khách tự đăng ký.
4. Nạp menu/quyền SA ([`core-sa-permissions.json`](docs/specs/core-sa-permissions.json)) + SHOP vào DB trống: `.\docker\postgres\import-permissions.ps1` (chỉ thêm code chưa có). Về sau sửa quyền qua màn Quản lý quyền → Import (nhớ tắt "xoá" nếu file không chứa đủ mọi module).
5. Seed admin: [`docker/postgres/seed-admin.sql`](docker/postgres/seed-admin.sql) tạo role `ADMIN`, dòng `sa_user` khớp user Keycloak và gán mọi `sa_permission` hiện có cho `ADMIN` (lệnh chạy ở đầu file). Chạy lại sau mỗi lần thêm quyền, rồi đăng nhập lại (quyền được cache khi đăng nhập).
6. FE dev: BE chưa có CORS nên dùng proxy Vite — `fe/apps/web/.env` đặt `FIS_API_BASE_URL=/be` và `FIS_DEV_PROXY_TARGET=http://localhost:8200`.

# Core

Reusable, domain-agnostic full-stack starter: a Spring Boot backend core and a React frontend starter. Both ship authentication (Keycloak SSO), menu/permission-driven access and the System Administration module (internal users, external users, roles, permissions/menus, email outbox, email templates). Business projects build on top by adding their own domain modules.

## Repository layout

```text
.
├── be/   # Backend: Java 21, Spring Boot 4.1.1, Maven multi-module
└── fe/   # Frontend: React 19, TypeScript, Vite 7, pnpm + Turborepo monorepo
```

| Part | Stack | Docs |
| ---- | ----- | ---- |
| `be/` | Java 21, Spring Boot 4.1.1, PostgreSQL, Redis, MinIO, Keycloak | [`be/README.md`](be/README.md) |
| `fe/` | React 19, TypeScript, Vite 7, pnpm 10.4.1, Turborepo, Keycloak SSO | [`fe/README.md`](fe/README.md) |

## Prerequisites

- **Backend**: JDK 21, Maven 3.6+, and these services reachable from the app: PostgreSQL, Redis, Keycloak, MinIO
- **Frontend**: Node.js >= 20, pnpm 10.4.1 (`corepack enable` installs the pinned version)

## Installation

```bash
git clone https://github.com/KeithN812002/core.git
cd core
```

1. **Start the services** (PostgreSQL, Redis, Keycloak, MinIO). Example Docker commands: [`be/README.md` → Prerequisites](be/README.md#1-prerequisites).
2. **Create the database schema.** The repository has no DDL scripts; see [`be/README.md` → Database schema](be/README.md#2-database-schema).
3. **Set up Keycloak**: one realm and one confidential client used by both backend and frontend. See [`be/README.md` → Keycloak](be/README.md#3-keycloak).
4. **Configure the backend**: copy `.env.example` to `.env` at the repo root and fill in values (DB, Keycloak, MinIO, AES key, shop settings). `be/core-server/src/main/resources/application.yml` provides local defaults and automatically imports `.env`. See [`be/README.md` → Configuration](be/README.md#4-configuration).
5. **Install frontend dependencies and create `.env`:**

    ```bash
    cd fe
    corepack enable
    pnpm install
    cp apps/web/.env.example apps/web/.env   # fill in values; never commit .env
    ```

    Keys and example values: [`fe/README.md` → Environment variables](fe/README.md#environment-variables).

## Running

Start the backend first, then the frontend, in two terminals.

```bash
# Terminal 1 - backend (default port 8200 via application.yml / SERVER_PORT)
cd be
mvn clean install -DskipTests
mvn spring-boot:run -pl core-server
```

```bash
# Terminal 2 - frontend (FIS_SERVER_PORT, default 8088)
cd fe
pnpm dev
```

Check:

- Backend Swagger UI: `http://localhost:8200/swagger-ui/index.html`
- Frontend: `http://localhost:8088` → redirects to Keycloak login, then back to `FIS_REDIRECT_URL`

Production builds: `mvn clean install` then `java -jar be/core-server/target/core-server-0.0.1-SNAPSHOT.jar`; `pnpm build` in `fe/` (output `fe/apps/web/dist`). Docker and Kubernetes for the frontend: [`fe/apps/web/README.md`](fe/apps/web/README.md).

## Extending with a new domain

- **Backend**: add `bom-{domain}` (logic) and `res-{domain}` (controllers) modules. See [`be/README.md`](be/README.md#extending-the-core-with-a-new-domain).
- **Frontend**: add screens under `apps/web/src/pages/`, register i18n, then create the backend menu entry and permission. See [`fe/README.md`](fe/README.md#add-a-new-module--screen).

## Conventions

- Backend: [`be/CONVENTIONS.md`](be/CONVENTIONS.md), scope notes in [`be/EXTRACTION_NOTES.md`](be/EXTRACTION_NOTES.md)
- Frontend: [`fe/CONVENTIONS.md`](fe/CONVENTIONS.md), scope notes in [`fe/EXTRACTION_NOTES.md`](fe/EXTRACTION_NOTES.md)

## Configuration and secrets

Never commit real configuration values. Backend defaults live in `be/core-server/src/main/resources/application.yml`, while environment-specific values and secrets live in the root `.env` (not committed; `.env.example` lists the keys) or OS environment variables. Frontend values go in `apps/web/.env`, which is not committed; `apps/web/.env.example` lists the keys only.
