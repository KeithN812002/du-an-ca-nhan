import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CART_STORAGE_KEY, MAX_LINE_QUANTITY } from '../constants'
import type { CardCartLine, CourseCartLine } from './useCartStore'

const card = (overrides: Partial<CardCartLine> = {}): CardCartLine => ({
    itemType: 'CARD',
    skuId: 'sku-1',
    productId: 'p-1',
    name: 'Pikachu',
    detail: 'NM · EN',
    imageUrl: null,
    unitPrice: 100_000,
    quantity: 1,
    ...overrides,
})

const course = (overrides: Partial<CourseCartLine> = {}): CourseCartLine => ({
    itemType: 'COURSE',
    courseId: 'c-1',
    slug: 'nhap-mon',
    name: 'Nhập môn',
    imageUrl: null,
    unitPrice: 200_000,
    quantity: 1,
    ...overrides,
})

/** The store reads localStorage when the module loads, so each test imports a fresh copy. */
const loadStore = async () => (await import('./useCartStore')).useCartStore

describe('useCartStore', () => {
    beforeEach(() => {
        localStorage.clear()
        vi.resetModules()
    })

    it('merges the same SKU into one line and caps the quantity', async () => {
        const store = await loadStore()

        store.getState().addLine(card({ quantity: 60 }))
        store.getState().addLine(card({ quantity: 60 }))

        expect(store.getState().lines).toHaveLength(1)
        expect(store.getState().lines[0].quantity).toBe(MAX_LINE_QUANTITY)
    })

    it('adds a course only once', async () => {
        const store = await loadStore()

        expect(store.getState().addLine(course())).toBe('added')
        expect(store.getState().addLine(course())).toBe('already-in-cart')
        expect(store.getState().lines).toHaveLength(1)
    })

    it('clamps quantity edits to 1..99 and ignores course lines', async () => {
        const store = await loadStore()
        store.getState().addLine(card())
        store.getState().addLine(course())

        store.getState().setQuantity('CARD:sku-1', 0)
        expect(store.getState().lines[0].quantity).toBe(1)
        store.getState().setQuantity('CARD:sku-1', 500.7)
        expect(store.getState().lines[0].quantity).toBe(MAX_LINE_QUANTITY)
        store.getState().setQuantity('COURSE:c-1', 3)
        expect(store.getState().lines[1].quantity).toBe(1)
    })

    it('persists lines and removes the key when the cart is emptied', async () => {
        const store = await loadStore()
        store.getState().addLine(card({ quantity: 2 }))

        expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]')).toHaveLength(1)
        expect((await loadStoreAfterReset()).getState().lines[0].quantity).toBe(2)

        store.getState().removeLine('CARD:sku-1')
        expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
    })

    it('starts empty when the stored cart is corrupted or has an invalid line', async () => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([card({ quantity: 0 })]))
        expect((await loadStore()).getState().lines).toEqual([])

        vi.resetModules()
        localStorage.setItem(CART_STORAGE_KEY, '{not json')
        expect((await loadStore()).getState().lines).toEqual([])
    })
})

describe('cart helpers', () => {
    it('count, subtotal and card detection', async () => {
        const { getCartCount, getCartSubtotal, cartHasCards } = await import('./useCartStore')
        const lines = [card({ quantity: 2 }), course()]

        expect(getCartCount(lines)).toBe(3)
        expect(getCartSubtotal(lines)).toBe(400_000)
        expect(cartHasCards(lines)).toBe(true)
        expect(cartHasCards([course()])).toBe(false)
    })
})

async function loadStoreAfterReset() {
    vi.resetModules()
    return loadStore()
}
