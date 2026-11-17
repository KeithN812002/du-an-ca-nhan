/**
 * Project extension point. Import this file once from `main.tsx`.
 *
 * The core ships with nothing registered. Add project-specific module dashboards
 * (`registerModuleDashboard`), sidebar menu badges (`registerMenuBadgeProvider`) and
 * public (no-login) route prefixes (`registerPublicRoutePrefix`) here.
 */
import { registerPublicRoutePrefix } from '@/config/publicRouteRegistry'

// PokéAcademy storefront: guests browse without logging in.
registerPublicRoutePrefix('/store')
