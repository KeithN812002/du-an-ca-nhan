# Plan — PokéAcademy MVP (shop thẻ Pokémon + LMS) trên FPT core

Status: Done (compile/build verified 2026-11-12; runtime chưa chạy) · Spec: `docs/specs/FS-001-pokeacademy/` · DDL: `docs/specs/FS-001-pokeacademy.sql`

## Outcome

Dự án `du-an-ca-nhan` dựng từ core, có: quản trị thẻ/khóa học/đơn (menu `SHOP`), storefront công khai `/store`, khu khách hàng (đơn, khóa học của tôi, học bài).

## Phases

| # | Phase | Owner | Files | Trạng thái |
|---|---|---|---|---|
| 0 | Copy core, spec FS-001, DDL, đăng ký i18n `shop`/`store` | main | `docs/specs/*`, `fe/.../i18n/locales/index.ts` | Done |
| 1 | BE `bom-shop` + `res-shop`, mã lỗi, `ShopProperties`, file import quyền | agent BE | `be/bom-shop/**`, `be/res-shop/**`, `be/pom.xml`, `be/core-server/pom.xml`, `be/core-common/src/main/resources/messages*.properties`, `docs/specs/FS-001-shop-permissions.json` | Done |
| 2 | FE admin `pages/Shop/*` SCR-01..08 | agent FE-admin | `fe/apps/web/src/pages/Shop/**`, `fe/apps/web/src/i18n/locales/shop/*` | Done |
| 3 | FE storefront `/store` ST-01..11 + nhánh provider công khai | agent FE-store | `fe/apps/web/src/routes/store/**`, `fe/apps/web/src/pages/Store/**`, `fe/apps/web/src/i18n/locales/store/*`, `fe/apps/web/src/shared/components/Providers.tsx`, `fe/apps/web/src/config/publicRouteRegistry.ts`, `fe/apps/web/src/config/registerModules.ts`, `fe/apps/web/src/lib/storage.ts` (thêm helper JSON chung) | Done |
| 4 | Tích hợp: build BE, `tsc` + `pnpm build` FE, review, README dự án | main | `README.md` | Done |

Phase 1–3 song song: hợp đồng API cố định trong `data-api.md`.

## Acceptance

- `mvn -q -DskipTests compile` pass; `python scripts/check-i18n.py` 0 lỗi.
- `npx tsc --noEmit` + `pnpm build` pass trong `fe/apps/web`.
- Code khớp API/BR trong spec; AC trong `acceptance.md` có đường đi trong code.

## Lệch quy ước core (đã ghi nhận)

- Storefront thêm file route dưới `routes/store/` (core quy định màn hình menu không thêm route). Lý do: trang công khai không có menu BE. Route chỉ là wrapper mỏng import từ `pages/Store`.
- `Providers.tsx` rẽ nhánh theo registry tiền tố public (`config/publicRouteRegistry.ts`) để bỏ `AuthProvider`/`MenuDataProvider` ở `/store` — không sửa `AuthProvider.tsx`.

## Rủi ro

- Chưa chạy được end-to-end (cần PostgreSQL, Redis, Keycloak, Consul). Chỉ kiểm tra compile/build.
- Callback SSO của khách hàng đi qua `AuthProvider` → `/me` lỗi (khách không có `sa_user`) nhưng chỉ log, rồi chuyển về `/store`.
