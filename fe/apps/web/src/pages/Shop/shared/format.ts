import dayjs from 'dayjs'

const vndFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })

export const formatVnd = (value?: number | null): string =>
    value === undefined || value === null ? '' : vndFormatter.format(value)

export const formatDate = (value?: string | null): string => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export const formatDateTime = (value?: string | null): string => (value ? dayjs(value).format('HH:mm:ss DD/MM/YYYY') : '')

/** URL-safe slug: strips Vietnamese diacritics, đ -> d, lowercase, [a-z0-9-] only. */
export const slugify = (value: string, maxLength = 150): string =>
    value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, maxLength)
        .replace(/-+$/g, '')

/** Empty form text -> undefined, so the API sees "no value" instead of "". */
export const blankToUndefined = (value?: string | null): string | undefined => {
    const trimmed = value?.trim()
    return trimmed ? trimmed : undefined
}

export const isHttpUrl = (value: string): boolean => /^https?:\/\/\S+$/i.test(value.trim())
