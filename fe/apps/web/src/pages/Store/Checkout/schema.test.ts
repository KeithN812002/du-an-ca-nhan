import { describe, expect, it } from 'vitest'
import { fakeT, issuePaths } from '@/testing/fake-t'
import { buildCheckoutSchema, type CheckoutFormValues } from './schema'

const form = (overrides: Partial<CheckoutFormValues> = {}): CheckoutFormValues => ({
    receiverName: 'Ash',
    phone: '0912345678',
    email: 'ash@example.com',
    shippingAddress: '',
    note: '',
    paymentMethod: 'BANK_TRANSFER',
    ...overrides,
})

describe('buildCheckoutSchema', () => {
    it('requires a shipping address only when the cart has cards (BR-13)', () => {
        expect(issuePaths(buildCheckoutSchema(fakeT, true).safeParse(form()))).toEqual(['shippingAddress'])
        expect(buildCheckoutSchema(fakeT, false).safeParse(form()).success).toBe(true)
    })

    it('treats a whitespace-only address as missing', () => {
        expect(issuePaths(buildCheckoutSchema(fakeT, true).safeParse(form({ shippingAddress: '   ' })))).toEqual([
            'shippingAddress',
        ])
    })

    it.each(['0912345678', '+84912345678', '02812345678'])('accepts phone %s', phone => {
        expect(buildCheckoutSchema(fakeT, false).safeParse(form({ phone })).success).toBe(true)
    })

    it.each(['912345678', '+8491234', '09123abc78', '0912345678901'])('rejects phone %s', phone => {
        expect(issuePaths(buildCheckoutSchema(fakeT, false).safeParse(form({ phone })))).toEqual(['phone'])
    })

    it('rejects an invalid email and an unknown payment method', () => {
        const result = buildCheckoutSchema(fakeT, false).safeParse({
            ...form({ email: 'not-an-email' }),
            paymentMethod: 'CASH',
        })
        expect(issuePaths(result).sort()).toEqual(['email', 'paymentMethod'])
    })
})
