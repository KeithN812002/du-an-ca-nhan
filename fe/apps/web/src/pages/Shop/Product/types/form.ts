import type { TFunction } from 'i18next'
import { z } from 'zod'
import { blankToUndefined } from '../../shared/format'
import {
    MAX_URL_LENGTH,
    SEALED_CONDITIONS,
    SHOP_ENUMS,
    SINGLE_CARD_CONDITIONS,
    type ProductType,
} from '../../shared/types'
import {
    createMessages,
    optionalText,
    requiredEnum,
    requiredNumber,
    requiredText,
    type ShopMessages,
} from '../../shared/validation'
import type { ProductDetailResponse, ProductSaveRequest } from './index'

const createSkuSchema = (t: TFunction, m: ShopMessages) =>
    z.object({
        id: z.string().optional(),
        cardCondition: requiredEnum(m, t('shop.product.sku.cardCondition'), SHOP_ENUMS.cardCondition),
        language: requiredEnum(m, t('shop.product.sku.language'), SHOP_ENUMS.cardLanguage),
        price: requiredNumber(m, t('shop.product.sku.price'), 0),
        stockQty: requiredNumber(m, t('shop.product.sku.stockQty'), 0).int(
            t('forms.validation.integer', { label: t('shop.product.sku.stockQty') }),
        ),
    })

export const createProductSchema = (t: TFunction) => {
    const m = createMessages(t)
    return z
        .object({
            productType: requiredEnum(m, t('shop.product.fields.productType'), SHOP_ENUMS.productType),
            cardSetId: z.string().nullish(),
            name: requiredText(m, t('shop.product.fields.name'), 255),
            cardNumber: optionalText(m, t('shop.product.fields.cardNumber'), 20),
            rarity: z.enum(SHOP_ENUMS.cardRarity).nullish(),
            sealedType: z.enum(SHOP_ENUMS.sealedType).nullish(),
            imageUrl: optionalText(m, t('shop.product.fields.imageUrl'), MAX_URL_LENGTH),
            description: z.string(),
            isFeatured: z.boolean(),
            status: requiredEnum(m, t('common.status'), SHOP_ENUMS.publishStatus),
            skus: z.array(createSkuSchema(t, m)).min(1, t('shop.product.validation.skuRequired')),
        })
        .superRefine((value, ctx) => {
            const require = (path: string, label: string) =>
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message: m.required(label) })

            // Single card needs a set, a number and a rarity; sealed product needs a sealed type.
            if (value.productType === 'SINGLE') {
                if (!value.cardSetId) require('cardSetId', t('shop.product.fields.cardSet'))
                if (!value.cardNumber) require('cardNumber', t('shop.product.fields.cardNumber'))
                if (!value.rarity) require('rarity', t('shop.product.fields.rarity'))
            } else if (!value.sealedType) {
                require('sealedType', t('shop.product.fields.sealedType'))
            }

            // SKUs: condition must match the product type, and (condition, language) must be unique.
            const allowed = value.productType === 'SEALED' ? SEALED_CONDITIONS : SINGLE_CARD_CONDITIONS
            const seen = new Set<string>()
            value.skus.forEach((sku, index) => {
                if (!allowed.includes(sku.cardCondition)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['skus', index, 'cardCondition'],
                        message: t('shop.product.validation.conditionInvalid'),
                    })
                }
                const key = `${sku.cardCondition}|${sku.language}`
                if (seen.has(key)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['skus', index, 'language'],
                        message: t('shop.product.validation.skuDuplicate'),
                    })
                }
                seen.add(key)
            })
        })
}

export type ProductFormData = z.infer<ReturnType<typeof createProductSchema>>
export type SkuFormData = ProductFormData['skus'][number]

export const defaultSku = (productType: ProductType): SkuFormData => ({
    cardCondition: productType === 'SEALED' ? 'SEALED' : 'NM',
    language: 'EN',
    price: 0,
    stockQty: 0,
})

export const DEFAULT_PRODUCT_FORM: ProductFormData = {
    productType: 'SINGLE',
    cardSetId: '',
    name: '',
    cardNumber: '',
    rarity: null,
    sealedType: null,
    imageUrl: '',
    description: '',
    isFeatured: false,
    status: 'DRAFT',
    skus: [defaultSku('SINGLE')],
}

export const toProductForm = (detail: ProductDetailResponse): ProductFormData => ({
    productType: detail.productType,
    cardSetId: detail.cardSetId ?? '',
    name: detail.name,
    cardNumber: detail.cardNumber ?? '',
    rarity: detail.rarity ?? null,
    sealedType: detail.sealedType ?? null,
    imageUrl: detail.imageUrl ?? '',
    description: detail.description ?? '',
    isFeatured: detail.isFeatured,
    status: detail.status,
    skus: detail.skus.map(({ id, cardCondition, language, price, stockQty }) => ({
        id,
        cardCondition,
        language,
        price,
        stockQty,
    })),
})

/** Fields that do not apply to the chosen product type are left out of the request. */
export const toProductRequest = (form: ProductFormData): ProductSaveRequest => {
    const isSingle = form.productType === 'SINGLE'
    return {
        productType: form.productType,
        cardSetId: form.cardSetId || undefined,
        name: form.name,
        cardNumber: isSingle ? blankToUndefined(form.cardNumber) : undefined,
        rarity: isSingle ? (form.rarity ?? undefined) : undefined,
        sealedType: isSingle ? undefined : (form.sealedType ?? undefined),
        imageUrl: blankToUndefined(form.imageUrl),
        description: blankToUndefined(form.description),
        isFeatured: form.isFeatured,
        status: form.status,
        skus: form.skus.map(({ id, cardCondition, language, price, stockQty }) => ({
            id: id || undefined,
            cardCondition,
            language,
            price,
            stockQty,
        })),
    }
}
