import { SHOP_ENUMS, type ShopEnumName } from './types'

export interface ShopSelectOption {
    value: string
    /** i18n key — BsSelect translates option labels itself. */
    label: string
}

/** i18n key of one enum value: shop.enums.{enum}.{VALUE}. */
export const enumLabelKey = (name: ShopEnumName, value: string): string => `shop.enums.${name}.${value}`

const toOptions = (name: ShopEnumName, values: readonly string[] = SHOP_ENUMS[name]): ShopSelectOption[] =>
    values.map(value => ({ value, label: enumLabelKey(name, value) }))

export const PUBLISH_STATUS_OPTIONS = toOptions('publishStatus')
export const PRODUCT_TYPE_OPTIONS = toOptions('productType')
export const CARD_RARITY_OPTIONS = toOptions('cardRarity')
export const SEALED_TYPE_OPTIONS = toOptions('sealedType')
export const CARD_LANGUAGE_OPTIONS = toOptions('cardLanguage')
export const COURSE_LEVEL_OPTIONS = toOptions('courseLevel')
export const LESSON_TYPE_OPTIONS = toOptions('lessonType')
export const ORDER_STATUS_OPTIONS = toOptions('orderStatus')
export const PAYMENT_STATUS_OPTIONS = toOptions('paymentStatus')
export const PAYMENT_METHOD_OPTIONS = toOptions('paymentMethod')
export const ENROLLMENT_STATUS_OPTIONS = toOptions('enrollmentStatus')

export const conditionOptions = (values: readonly string[]): ShopSelectOption[] =>
    toOptions('cardCondition', values)
