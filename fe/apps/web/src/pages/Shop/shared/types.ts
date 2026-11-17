/** Every enum the back-office shares with the API. Order of values = order shown in dropdowns. */
export const SHOP_ENUMS = {
    publishStatus: ['DRAFT', 'PUBLISHED', 'HIDDEN'],
    productType: ['SINGLE', 'SEALED'],
    cardRarity: [
        'COMMON',
        'UNCOMMON',
        'RARE',
        'DOUBLE_RARE',
        'ULTRA_RARE',
        'ILLUSTRATION_RARE',
        'SPECIAL_ILLUSTRATION_RARE',
        'HYPER_RARE',
        'PROMO',
    ],
    sealedType: ['BOOSTER_PACK', 'BOOSTER_BOX', 'ELITE_TRAINER_BOX', 'BOOSTER_BUNDLE', 'TIN', 'DECK', 'OTHER'],
    cardCondition: ['NM', 'LP', 'MP', 'HP', 'DMG', 'SEALED'],
    cardLanguage: ['EN', 'JP', 'VI', 'KR', 'CN'],
    courseLevel: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'],
    lessonType: ['VIDEO', 'TEXT'],
    orderStatus: ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'],
    paymentStatus: ['UNPAID', 'PAID'],
    paymentMethod: ['COD', 'BANK_TRANSFER'],
    enrollmentStatus: ['ACTIVE', 'REVOKED'],
    orderItemType: ['CARD', 'COURSE'],
    orderAction: ['CREATE', 'CONFIRM', 'CONFIRM_PAYMENT', 'SHIP', 'COMPLETE', 'CANCEL'],
    orderSource: ['CUSTOMER', 'ADMIN'],
} as const

export type ShopEnumName = keyof typeof SHOP_ENUMS
export type ShopEnumValue<N extends ShopEnumName> = (typeof SHOP_ENUMS)[N][number]

export type PublishStatus = ShopEnumValue<'publishStatus'>
export type ProductType = ShopEnumValue<'productType'>
export type CardRarity = ShopEnumValue<'cardRarity'>
export type SealedType = ShopEnumValue<'sealedType'>
export type CardCondition = ShopEnumValue<'cardCondition'>
export type CardLanguage = ShopEnumValue<'cardLanguage'>
export type CourseLevel = ShopEnumValue<'courseLevel'>
export type LessonType = ShopEnumValue<'lessonType'>
export type OrderStatus = ShopEnumValue<'orderStatus'>
export type PaymentStatus = ShopEnumValue<'paymentStatus'>
export type PaymentMethod = ShopEnumValue<'paymentMethod'>
export type EnrollmentStatus = ShopEnumValue<'enrollmentStatus'>
export type OrderItemType = ShopEnumValue<'orderItemType'>
export type OrderAction = ShopEnumValue<'orderAction'>
export type OrderSource = ShopEnumValue<'orderSource'>

/** SKU conditions allowed per product type (BR-04). */
export const SINGLE_CARD_CONDITIONS: readonly CardCondition[] = ['NM', 'LP', 'MP', 'HP', 'DMG']
export const SEALED_CONDITIONS: readonly CardCondition[] = ['SEALED']

/** Route id the detail pages use for create mode. */
export const NEW_RECORD_ID = 'new'

export const MAX_URL_LENGTH = 1000

/** Dropdown option as the API returns it (`OptionResponse`: code = id). */
export interface ShopOption {
    id: string
    name: string
}

/** `path_folder` of the detail PAGE menu entries, used to resolve their URL from the parent MENU. */
export const SHOP_PAGE_FOLDER = {
    productDetail: 'Shop/ProductDetail',
    courseDetail: 'Shop/CourseDetail',
    orderDetail: 'Shop/OrderDetail',
} as const
