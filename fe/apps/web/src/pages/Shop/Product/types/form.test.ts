import { describe, expect, it } from 'vitest'
import { fakeT, issuePaths } from '@/testing/fake-t'
import { createProductSchema, DEFAULT_PRODUCT_FORM, toProductRequest, type ProductFormData } from './form'

const schema = createProductSchema(fakeT)

const single = (overrides: Partial<ProductFormData> = {}): ProductFormData => ({
    ...DEFAULT_PRODUCT_FORM,
    cardSetId: 'set-1',
    name: 'Pikachu',
    cardNumber: '025',
    rarity: 'RARE',
    ...overrides,
})

const sku = (cardCondition: ProductFormData['skus'][number]['cardCondition'], language = 'EN' as const) => ({
    cardCondition,
    language,
    price: 100_000,
    stockQty: 1,
})

describe('createProductSchema', () => {
    it('accepts a complete single card', () => {
        expect(schema.safeParse(single()).success).toBe(true)
    })

    it('requires set, number and rarity for a single card (BR-03)', () => {
        const result = schema.safeParse(single({ cardSetId: '', cardNumber: '', rarity: null }))
        expect(issuePaths(result).sort()).toEqual(['cardNumber', 'cardSetId', 'rarity'])
    })

    it('requires a sealed type for a sealed product (BR-03)', () => {
        const result = schema.safeParse(single({ productType: 'SEALED', sealedType: null, skus: [sku('SEALED')] }))
        expect(issuePaths(result)).toEqual(['sealedType'])
    })

    it('rejects a duplicate (condition, language) SKU (BR-04)', () => {
        expect(issuePaths(schema.safeParse(single({ skus: [sku('NM'), sku('NM')] })))).toEqual(['skus.1.language'])
    })

    it('rejects a condition that does not match the product type (BR-04)', () => {
        expect(issuePaths(schema.safeParse(single({ skus: [sku('SEALED')] })))).toEqual(['skus.0.cardCondition'])
        const sealed = single({ productType: 'SEALED', sealedType: 'BOOSTER_BOX', skus: [sku('NM')] })
        expect(issuePaths(schema.safeParse(sealed))).toEqual(['skus.0.cardCondition'])
    })

    it('requires at least one SKU and non-negative price/stock', () => {
        expect(issuePaths(schema.safeParse(single({ skus: [] })))).toEqual(['skus'])
        const negative = single({ skus: [{ ...sku('NM'), price: -1, stockQty: -1 }] })
        expect(issuePaths(schema.safeParse(negative)).sort()).toEqual(['skus.0.price', 'skus.0.stockQty'])
    })
})

describe('toProductRequest', () => {
    it('drops single-card fields for a sealed product and blanks become undefined', () => {
        const request = toProductRequest(
            single({ productType: 'SEALED', sealedType: 'TIN', imageUrl: '', skus: [sku('SEALED')] }),
        )
        expect(request).toMatchObject({ productType: 'SEALED', sealedType: 'TIN' })
        expect(request.cardNumber).toBeUndefined()
        expect(request.rarity).toBeUndefined()
        expect(request.imageUrl).toBeUndefined()
    })
})
