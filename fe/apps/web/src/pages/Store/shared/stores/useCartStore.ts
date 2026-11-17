import { create } from 'zustand'
import { z } from '@workspace/lib/validation'
import { getStoredJson, removeStoredItem, setStoredJson } from '@/lib/storage'
import { CART_STORAGE_KEY, MAX_LINE_QUANTITY } from '../constants'

const imageUrlSchema = z.string().nullable().optional()

const cardLineSchema = z.object({
    itemType: z.literal('CARD'),
    skuId: z.string().min(1),
    productId: z.string().min(1),
    name: z.string(),
    detail: z.string(),
    imageUrl: imageUrlSchema,
    unitPrice: z.number().nonnegative(),
    quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
})

const courseLineSchema = z.object({
    itemType: z.literal('COURSE'),
    courseId: z.string().min(1),
    slug: z.string().min(1),
    name: z.string(),
    imageUrl: imageUrlSchema,
    unitPrice: z.number().nonnegative(),
    quantity: z.literal(1),
})

const cartSchema = z.array(z.discriminatedUnion('itemType', [cardLineSchema, courseLineSchema]))

export type CardCartLine = z.infer<typeof cardLineSchema>
export type CourseCartLine = z.infer<typeof courseLineSchema>
export type CartLine = CardCartLine | CourseCartLine

export const cartLineKey = (line: CartLine): string =>
    line.itemType === 'CARD' ? `CARD:${line.skuId}` : `COURSE:${line.courseId}`

export const getCartCount = (lines: CartLine[]): number => lines.reduce((sum, line) => sum + line.quantity, 0)
export const getCartSubtotal = (lines: CartLine[]): number =>
    lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
export const cartHasCards = (lines: CartLine[]): boolean => lines.some(line => line.itemType === 'CARD')

const readStoredCart = (): CartLine[] => {
    const parsed = cartSchema.safeParse(getStoredJson<unknown>(CART_STORAGE_KEY))
    return parsed.success ? parsed.data : []
}

export type AddToCartResult = 'added' | 'already-in-cart'

interface CartState {
    lines: CartLine[]
    /** Cards merge into the existing SKU line (capped at 99); a course can only be added once. */
    addLine: (line: CartLine) => AddToCartResult
    setQuantity: (key: string, quantity: number) => void
    removeLine: (key: string) => void
    clear: () => void
}

export const useCartStore = create<CartState>((set, get) => {
    const commit = (lines: CartLine[]) => {
        if (lines.length === 0) removeStoredItem(CART_STORAGE_KEY)
        else setStoredJson(CART_STORAGE_KEY, lines)
        set({ lines })
    }

    return {
        lines: readStoredCart(),

        addLine: line => {
            const key = cartLineKey(line)
            const current = get().lines
            const existing = current.find(l => cartLineKey(l) === key)

            if (!existing) {
                commit([...current, line])
                return 'added'
            }
            if (existing.itemType === 'COURSE') return 'already-in-cart'

            commit(
                current.map(l =>
                    l.itemType === 'CARD' && cartLineKey(l) === key
                        ? { ...l, quantity: Math.min(MAX_LINE_QUANTITY, l.quantity + line.quantity) }
                        : l,
                ),
            )
            return 'added'
        },

        setQuantity: (key, quantity) => {
            const next = Math.max(1, Math.min(MAX_LINE_QUANTITY, Math.trunc(quantity)))
            commit(
                get().lines.map(l => (l.itemType === 'CARD' && cartLineKey(l) === key ? { ...l, quantity: next } : l)),
            )
        },

        removeLine: key => commit(get().lines.filter(l => cartLineKey(l) !== key)),

        clear: () => commit([]),
    }
})

// Keep several open tabs on the same cart.
if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
        if (event.key === CART_STORAGE_KEY) useCartStore.setState({ lines: readStoredCart() })
    })
}
