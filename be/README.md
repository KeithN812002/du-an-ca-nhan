# Core Backend

Reusable, domain-agnostic Spring Boot backend core (Java 21, Spring Boot 4.1.1, Maven multi-module). It ships the infrastructure every service needs plus a slim system-administration module. Business projects build on top of it by adding their own `bom-{domain}` / `res-{domain}` modules.

See `EXTRACTION_NOTES.md` for the exact scope, the retained API endpoints, and what was dropped when the core was extracted.

## Installation

### 1. Prerequisites

| Tool / service | Version | Used for |
| -------------- | ------- | -------- |
| JDK | 21 | Build and run |
| Maven | 3.6+ | Build |
| PostgreSQL | any supported by driver 42.7.x | Application database |
| Redis | standalone or cluster | Cache, token blacklist, OTP |
| Keycloak | — | Login (authorization code, refresh, password grants) and user administration |
| MinIO | — | File storage (`core-storage`) |

For a local setup you can start the services with Docker. These commands are examples; pin the image versions your team uses:

```bash
docker run -d --name core-postgres -p 5432:5432 -e POSTGRES_DB=core -e POSTGRES_USER=core -e POSTGRES_PASSWORD=<db-password> postgres
docker run -d --name core-redis    -p 6380:6379 redis
docker run -d --name core-keycloak -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=<admin-password> quay.io/keycloak/keycloak start-dev
docker run -d --name core-minio    -p 9000:9000 -p 9001:9001 -e MINIO_ROOT_USER=<access-key> -e MINIO_ROOT_PASSWORD=<secret-key> minio/minio server /data --console-address :9001
```

### 2. Database schema

The repository has no DDL or migration scripts, and no `ddl-auto` setting. Create the schema for the `sa_*` tables (and `sa_email_*` from `core-email`) before the first run, from your project's migration tool or an existing database. Menus and screens only appear after `sa_permission` rows exist and are granted to a role. See `EXTRACTION_NOTES.md` for schema differences from the source project.

### 3. Keycloak

Create a realm and one **confidential** client for the backend:

- Client authentication: on (the backend sends `client_id` + `client_secret`).
- Flows: Standard flow (authorization code), Direct access grants (password), Service accounts (client credentials).
- Valid redirect URIs: the frontend callback URL (`FIS_REDIRECT_URL` in `fe/apps/web/.env`).
- Service account roles (`realm-management`): `manage-users`, `view-users`, and `manage-realm`. The backend creates, updates, deletes and resets passwords of users and reads/updates realm settings (password policy).

### 4. Configuration

Runtime defaults live in `core-server/src/main/resources/application.yml` with `${ENV_VAR:default}` placeholders. For non-`it` profiles, Spring Boot automatically imports an optional `.env` file (`./.env`, `../.env`, or `../../.env`) via `spring.config.import`, so running from the repo root, `be/`, or `be/core-server/` picks up the root `.env` file automatically. Real environment variables always override `.env` entries.

Copy `.env.example` at the repo root to `.env` and fill in the required secrets (never commit `.env`):

```bash
cp .env.example .env
```

Key properties and their environment variables:

| Property | Env variable | Default | Notes |
| -------- | ------------ | ------- | ----- |
| `server.port` | `SERVER_PORT` | `8200` | HTTP port |
| `spring.datasource.url` | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB` | `localhost`, `5432`, `core` | `jdbc:postgresql://${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}` |
| `spring.datasource.username` | `POSTGRES_USER` | `core` | Database user |
| `spring.datasource.password` | `POSTGRES_PASSWORD` | *(empty)* | Database password |
| `spring.security.oauth2.resourceserver.jwt.issuer-uri` | `JWT_ISSUER_URI` | `http://localhost:8080/realms/${KC_REALM}` | Public Keycloak realm issuer URL (inactive under profile `it`) |
| `redis.active-cluster` | `REDIS_ACTIVE_CLUSTER` | `false` | `true` = cluster mode using `redis.config.nodes` |
| `redis.host` / `redis.port` | `REDIS_HOST`, `REDIS_PORT` | `localhost`, `6380` | Also populates `redis.config.nodes` (`default-expire: "60"`, `SECONDS`) |
| `redis.client-secret` | `REDIS_PASSWORD` | *(empty)* | Redis password; may be empty |
| `keycloak.auth-server-url` | `KEYCLOAK_AUTH_SERVER_URL` | `http://localhost:8080` | Keycloak base URL |
| `keycloak.realm` | `KC_REALM` | `pokeacademy` | Keycloak realm |
| `keycloak.resource.app` | `KC_CLIENT_ID` | `pokeacademy-app` | Confidential client ID |
| `keycloak.credentials.secret` | `KC_CLIENT_SECRET` | *(empty)* | Confidential client secret |
| `minio.host-url` | `MINIO_HOST_URL` | `http://localhost:9000` | MinIO endpoint |
| `minio.access-name` / `minio.access-secret` | `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD` | *(empty)* | MinIO credentials |
| `app.app-name` | `APP_NAME` | `PokeAcademy` | Display name |
| `app.login-url` | `FE_URL` | `http://localhost:8088` | Frontend base URL |
| `app.email.crypto.key` | `APP_EMAIL_CRYPTO_KEY` | *(empty)* | AES key: 16, 24 or 32 ASCII characters |
| `security.skip-all-permissions` | `SECURITY_SKIP_ALL_PERMISSIONS` | `false` | Bypass permission checks (dev only) |
| `shop.shipping-fee` | `SHOP_SHIPPING_FEE` | `30000` | Flat VND fee for orders with physical cards |
| `shop.payment.{bank-code,account-no,account-name}` | `SHOP_PAYMENT_BANK_CODE`, `SHOP_PAYMENT_ACCOUNT_NO`, `SHOP_PAYMENT_ACCOUNT_NAME` | *(empty)* | Bank account shown on VietQR / bank-transfer orders |
| `shop.chat.api-key` | `ANTHROPIC_API_KEY` | *(empty)* | Storefront chatbot (`POST /shop/public/chat`, Claude API); blank = disabled |
| `shop.chat.model` / `shop.chat.max-tool-rounds` | `SHOP_CHAT_MODEL`, `SHOP_CHAT_MAX_TOOL_ROUNDS` | `claude-haiku-5-5`, `5` | Model and tool round-trip cap |

`application.yml` also configures `security.white-list` (`/sa/auth/exchange-auth-code`, `/sa/auth/refresh-token`, `/swagger-ui/**`, `/v3/api-docs/**`, `/actuator/health`, `/shop/public/**`), OTP timings (`app.otp.*`), and logging (`app.logging.*`). Any property can be overridden via environment variables, command-line arguments, or Spring profiles.

## Running

```bash
mvn clean install -DskipTests          # build all modules
mvn spring-boot:run -pl core-server    # run from source (reads root .env automatically)
```

Or run the packaged jar:

```bash
java -jar core-server/target/core-server-0.0.1-SNAPSHOT.jar
```

Logs are written to `./app_log` and `./app_log_debug`; override the base folder with the `LOG_DIR` environment variable.

### Verify after startup

- Swagger UI: `http://localhost:8200/swagger-ui/index.html`
- OpenAPI: `http://localhost:8200/v3/api-docs`
- Health: `http://localhost:8200/actuator/health`

(Port `8200` is the default `server.port` in `application.yml`, overridable via `SERVER_PORT`.)

## Modules

### Core modules
- **core-server**: Spring Boot application, centralized exception handling, logging, async, OpenAPI
- **core-common**: constants, DTOs, enums, utilities, `Response` wrapper, i18n resources
- **core-persistence**: base entities, JPA specification builders, paging helpers
- **core-security**: resource-server security, permission filter, `SecurityUtils`, AES helper
- **core-keycloak**: Keycloak token / user administration client
- **core-cache**: Redis cache abstraction
- **core-storage**: MinIO storage service
- **core-email**: email outbox and email templates (event types and module codes are string codes)

### Business modules
- **bom-sa**: entities, repositories, services, DTOs for authentication, user, role, menu/permission
- **res-sa**: REST controllers for the above plus email outbox/template administration
- **bom-shop** / **res-shop**: PokeAcademy shop (card catalog, courses, orders, enrollments). Admin APIs `/shop/{card-set|product|course|order|enrollment}` are permission-checked; storefront `/shop/public/**` is anonymous (in `security.white-list`); customer APIs `/shop/my/**` need a token but no menu permission. Uses the `shop.*` properties (configured via `.env` / `application.yml`) and `/shop/public/**` white-list entry shown above, the DDL in `docs/specs/FS-001-pokeacademy.sql`, and the menu import file `docs/specs/FS-001-shop-permissions.json` (Permission screen -> Import, after the app is running).

Dependency direction: `res-*` → `bom-*` → `core-*`. `core-server` assembles everything.

## Technology Stack

- Java 21, Spring Boot 4.1.1, Spring Data JPA / Hibernate, Maven
- PostgreSQL, Redis, MinIO
- OpenID Connect / OAuth2 / JWT, Spring Security, Keycloak
- OpenAPI 3.0 (SpringDoc), Logback + Logstash encoder, Spring Actuator

## Build & Run

```bash
mvn clean install                       # build all modules
mvn clean install -DskipTests           # build without tests
mvn clean install -pl core-server -am   # build one module and what it needs
```

### Tests

- `bom-shop`: unit tests (JUnit 5 + Mockito), no infrastructure needed — `mvn test -pl bom-shop -am`.
- `core-server`: `ShopPublicAccessIntegrationTest` (AC-20) starts the app on a random port against a throwaway PostgreSQL from Testcontainers, initialised with `docker/postgres/init/10-sa.sql`, `docs/specs/FS-001-pokeacademy.sql` and `src/test/resources/shop-public-access-fixture.sql`. Redis, Keycloak and MinIO are not needed (profile `it`, `src/test/resources/application-it.yml`). It is skipped when no Docker-compatible engine is reachable.
- With Podman on Windows, point Testcontainers at the Podman pipe before running:

    ```bash
    export DOCKER_HOST=npipe:////./pipe/podman-machine-default
    export TESTCONTAINERS_RYUK_DISABLED=true
    mvn test
    ```

## Extending the core with a new domain

1. Create `bom-{domain}` (entity, repository, service, dto) and `res-{domain}` (controllers).
2. Register both in the root `pom.xml` (`<modules>` and `<dependencyManagement>`), and add them to `core-server/pom.xml` dependencies.
3. Keep packages under `com.fpt.bom.{domain}` / `com.fpt.res.{domain}` — the application scans `com.fpt.core`, `com.fpt.bom`, `com.fpt.res`.
4. Follow `CONVENTIONS.md`. Add error/validation keys to both message bundles.
5. For emails, define your own event-type string codes and seed matching rows in `sa_email_template` (and optionally labels in `sa_email_template_variable`).

## Backend Conventions (summary)

- **Controller**: request/response orchestration only, no business logic.
- **Service**: all business logic, `@Transactional`.
- **Repository**: data access only.
- **Entity**: extends `EntityBase` (audit fields); columns in `snake_case`.
- **Response**: always `Response<T>`; search DTOs extend `PagingBase`; validation via Bean Validation.
- **Errors**: `BaseException(code, args...)`; messages in `core-common/src/main/resources/messages.properties` (Vietnamese, default) and `messages_en.properties`.

Full details: `CONVENTIONS.md`.

## Core Utility Guide

- `SecurityUtils.getCurrentUsername()` — username of the current session. `createdBy`/`updatedBy` are filled by `SpringSecurityAuditorAware`.
- `StorageService` (core-storage) — `putObject`, `getObject`, `removeObject`.
- `CacheService` (core-cache) — `setString(key, value, expire)`, `getString(key)`, `delete(key)`.

## Configuration Security

Operational configuration and secrets (DB password, Keycloak client secret, MinIO keys, AES key, API keys) are injected via `.env` (gitignored) or environment variables and bound to `*Properties` classes through `application.yml`. The repository holds no real values; never commit them. Restrict read access to `.env` and deployment secrets in each environment.

## Repository Structure

```text
be/
├── core-cache/         # Redis abstraction
├── core-common/        # Shared DTOs, enums, utils, i18n
├── core-email/         # Email outbox + templates
├── core-keycloak/      # Keycloak client
├── core-persistence/   # Base entities, JPA specs, paging
├── core-security/      # Security config, SecurityUtils
├── core-server/        # Main app, global exception handlers
├── core-storage/       # MinIO storage service
├── bom-sa/             # System administration: logic
├── res-sa/             # System administration: controllers
├── bom-shop/           # PokeAcademy shop: logic
├── res-shop/           # PokeAcademy shop: controllers
├── scripts/            # check-i18n.py
└── pom.xml             # Parent POM (core-parent)
```

## Version
`0.0.1-SNAPSHOT`
