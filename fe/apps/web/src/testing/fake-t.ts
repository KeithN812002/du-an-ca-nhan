import type { TFunction } from 'i18next'

/** i18n stand-in for tests: returns the key, so assertions can match on message keys. */
export const fakeT = ((key: string) => key) as unknown as TFunction

/** Paths (joined with '.') of every issue a zod `safeParse` reported; empty when parsing succeeded. */
export const issuePaths = (result: { success: boolean; error?: { issues: { path: (string | number)[] }[] } }) =>
    result.success ? [] : (result.error?.issues ?? []).map(issue => issue.path.join('.'))
