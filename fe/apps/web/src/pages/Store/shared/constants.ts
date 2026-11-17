export const CARD_RARITIES = [
    'COMMON',
    'UNCOMMON',
    'RARE',
    'DOUBLE_RARE',
    'ULTRA_RARE',
    'ILLUSTRATION_RARE',
    'SPECIAL_ILLUSTRATION_RARE',
    'HYPER_RARE',
    'PROMO',
] as const

export const SEALED_TYPES = [
    'BOOSTER_PACK',
    'BOOSTER_BOX',
    'ELITE_TRAINER_BOX',
    'BOOSTER_BUNDLE',
    'TIN',
    'DECK',
    'OTHER',
] as const

export const PRODUCT_TYPES = ['SINGLE', 'SEALED'] as const
export const CARD_CONDITIONS = ['NM', 'LP', 'MP', 'HP', 'DMG', 'SEALED'] as const
export const CARD_LANGUAGES = ['EN', 'JP', 'VI', 'KR', 'CN'] as const
export const COURSE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const
export const LESSON_TYPES = ['VIDEO', 'TEXT'] as const
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'] as const
export const PAYMENT_STATUSES = ['UNPAID', 'PAID'] as const
export const PAYMENT_METHODS = ['COD', 'BANK_TRANSFER'] as const
export const ORDER_ACTIONS = ['CREATE', 'CONFIRM', 'CONFIRM_PAYMENT', 'SHIP', 'COMPLETE', 'CANCEL'] as const
export const ORDER_ITEM_TYPES = ['CARD', 'COURSE'] as const

/** Conditions a SINGLE card can be listed with (SEALED is for sealed goods only). */
export const SINGLE_CARD_CONDITIONS = CARD_CONDITIONS.filter(c => c !== 'SEALED')

/** Spec BR-11: a SKU line holds 1..99 units. */
export const MAX_LINE_QUANTITY = 99
export const CART_STORAGE_KEY = 'pokeacademy_cart'
export const PRODUCT_PAGE_SIZE = 24
export const COURSE_PAGE_SIZE = 12
export const ORDER_PAGE_SIZE = 10
export const FEATURED_PRODUCT_COUNT = 8
export const FEATURED_COURSE_COUNT = 4

export const STORE_BASE_PATH = '/store'
