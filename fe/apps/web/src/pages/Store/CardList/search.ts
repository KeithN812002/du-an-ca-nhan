import { CARD_CONDITIONS, CARD_LANGUAGES, CARD_RARITIES, PRODUCT_PAGE_SIZE, PRODUCT_TYPES } from '../shared/constants'
import type {
    CardCondition,
    CardLanguage,
    CardRarity,
    ProductSearchParams,
    ProductSortField,
    ProductType,
    SortDirection,
} from '../shared/types'
import { pickEnum, pickEnumArray, pickNumber, pickPage, pickString, pickTrue } from '../shared/utils/search-params'

export const CARD_SORTS = ['newest', 'nameAsc', 'priceAsc', 'priceDesc'] as const
export type CardSort = (typeof CARD_SORTS)[number]

/** The filter state, mirrored 1:1 in the URL query string. Every field is optional. */
export interface CardSearch {
    keyword?: string
    type?: ProductType
    set?: string
    rarity?: CardRarity[]
    condition?: CardCondition[]
    lang?: CardLanguage[]
    min?: number
    max?: number
    stock?: true
    sort?: CardSort
    page?: number
}

export const parseCardSearch = (raw: Record<string, unknown>): CardSearch => ({
    keyword: pickString(raw.keyword),
    type: pickEnum(raw.type, PRODUCT_TYPES),
    set: pickString(raw.set),
    rarity: pickEnumArray(raw.rarity, CARD_RARITIES),
    condition: pickEnumArray(raw.condition, CARD_CONDITIONS),
    lang: pickEnumArray(raw.lang, CARD_LANGUAGES),
    min: pickNumber(raw.min),
    max: pickNumber(raw.max),
    stock: pickTrue(raw.stock),
    sort: pickEnum(raw.sort, CARD_SORTS),
    page: pickPage(raw.page),
})

const SORT_ORDER: Record<CardSort, { fieldName: ProductSortField; sortType: SortDirection }> = {
    newest: { fieldName: 'createdDate', sortType: 'desc' },
    nameAsc: { fieldName: 'name', sortType: 'asc' },
    priceAsc: { fieldName: 'minPrice', sortType: 'asc' },
    priceDesc: { fieldName: 'minPrice', sortType: 'desc' },
}

export const toProductParams = (search: CardSearch): ProductSearchParams => ({
    keyword: search.keyword,
    productType: search.type,
    cardSetId: search.set,
    rarity: search.rarity,
    cardCondition: search.condition,
    language: search.lang,
    priceFrom: search.min,
    priceTo: search.max,
    inStock: search.stock,
    ...SORT_ORDER[search.sort ?? 'newest'],
    pageNumber: search.page ?? 1,
    pageSize: PRODUCT_PAGE_SIZE,
})

/** Filters that narrow the result set (everything except sort and page). */
export const hasActiveCardFilter = (search: CardSearch): boolean =>
    !!(
        search.keyword ||
        search.type ||
        search.set ||
        search.rarity ||
        search.condition ||
        search.lang ||
        search.min !== undefined ||
        search.max !== undefined ||
        search.stock
    )
