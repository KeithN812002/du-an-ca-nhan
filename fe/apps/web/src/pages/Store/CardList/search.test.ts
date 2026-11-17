import { describe, expect, it } from 'vitest'
import { PRODUCT_PAGE_SIZE } from '../shared/constants'
import { hasActiveCardFilter, parseCardSearch, toProductParams } from './search'

describe('parseCardSearch', () => {
    it('keeps valid values and drops anything unexpected', () => {
        expect(
            parseCardSearch({
                keyword: '  pikachu ',
                type: 'SINGLE',
                rarity: ['RARE', 'NOT_A_RARITY'],
                condition: 'NM',
                lang: ['XX'],
                min: '1000',
                max: '-5',
                stock: 'true',
                sort: 'random',
                page: '1',
            }),
        ).toEqual({
            keyword: 'pikachu',
            type: 'SINGLE',
            set: undefined,
            rarity: ['RARE'],
            condition: ['NM'],
            lang: undefined,
            min: 1000,
            max: undefined,
            stock: true,
            sort: undefined,
            page: undefined,
        })
    })
})

describe('toProductParams', () => {
    it('maps the URL state to the P-02 request with defaults', () => {
        expect(toProductParams({ type: 'SEALED', sort: 'priceDesc', page: 3 })).toMatchObject({
            productType: 'SEALED',
            fieldName: 'minPrice',
            sortType: 'desc',
            pageNumber: 3,
            pageSize: PRODUCT_PAGE_SIZE,
        })
        expect(toProductParams({})).toMatchObject({ fieldName: 'createdDate', sortType: 'desc', pageNumber: 1 })
    })
})

describe('hasActiveCardFilter', () => {
    it('ignores sort and page but counts a price of 0', () => {
        expect(hasActiveCardFilter({ sort: 'nameAsc', page: 2 })).toBe(false)
        expect(hasActiveCardFilter({ min: 0 })).toBe(true)
    })
})
