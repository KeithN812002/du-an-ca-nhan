// Defensive parsers for URL search params (`validateSearch`): anything unexpected becomes
// `undefined` instead of reaching the API or the UI.

export const pickString = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined

export const pickEnum = <T extends string>(value: unknown, allowed: readonly T[]): T | undefined =>
    typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : undefined

export const pickEnumArray = <T extends string>(value: unknown, allowed: readonly T[]): T[] | undefined => {
    const list = Array.isArray(value) ? value : value === undefined ? [] : [value]
    const picked = list.filter((v): v is T => typeof v === 'string' && (allowed as readonly string[]).includes(v))
    return picked.length > 0 ? picked : undefined
}

export const pickNumber = (value: unknown): number | undefined => {
    const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

/** Page 1 is the default, so only pages above 1 are kept in the URL. */
export const pickPage = (value: unknown): number | undefined => {
    const parsed = pickNumber(value)
    return parsed !== undefined && Number.isInteger(parsed) && parsed > 1 ? parsed : undefined
}

export const pickTrue = (value: unknown): true | undefined => (value === true || value === 'true' ? true : undefined)
