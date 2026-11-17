import dayjs from 'dayjs'

const vndFormatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
})

export const formatVnd = (value: number): string => vndFormatter.format(value)

export const formatDateTime = (iso: string | null | undefined): string =>
    iso && dayjs(iso).isValid() ? dayjs(iso).format('DD/MM/YYYY HH:mm') : ''

export const formatDate = (iso: string | null | undefined): string =>
    iso && dayjs(iso).isValid() ? dayjs(iso).format('DD/MM/YYYY') : ''
