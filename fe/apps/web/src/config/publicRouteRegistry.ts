import { stripBasePath } from '@/utils/menu.utils'

/**
 * Route prefixes rendered WITHOUT the authentication bootstrap (no forced Keycloak login, no
 * menu/permission loading). Empty by default: the core protects every path. Projects opt a
 * prefix in at module load, from `src/config/registerModules.ts`:
 *
 *   registerPublicRoutePrefix('/store')
 */
const PUBLIC_PREFIXES: string[] = []

const trimTrailingSlash = (path: string): string => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path)

export const registerPublicRoutePrefix = (prefix: string): void => {
    const normalized = trimTrailingSlash(prefix)
    if (!PUBLIC_PREFIXES.includes(normalized)) PUBLIC_PREFIXES.push(normalized)
}

export const isPublicPath = (pathname: string): boolean => {
    const path = trimTrailingSlash(stripBasePath(pathname).split('?')[0])
    return PUBLIC_PREFIXES.some(prefix => path === prefix || path.startsWith(`${prefix}/`))
}
