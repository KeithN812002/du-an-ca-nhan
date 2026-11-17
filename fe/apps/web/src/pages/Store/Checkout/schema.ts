import type { TFunction } from 'i18next'
import { z } from '@workspace/lib/validation'
import { PAYMENT_METHODS } from '../shared/constants'
import type { PaymentMethod } from '../shared/types'

/** Vietnamese mobile/landline: leading 0 or +84, then 9-10 digits (same rule as the API). */
const VN_PHONE = /^(0|\+84)[0-9]{9,10}$/

export interface CheckoutFormValues {
    receiverName: string
    phone: string
    email: string
    shippingAddress: string
    note: string
    paymentMethod: PaymentMethod
}

/** The address is only mandatory when the cart has physical cards (BR-13). */
export const buildCheckoutSchema = (t: TFunction, requireAddress: boolean) => {
    const address = z.string().trim().max(500, t('store.checkout.errors.addressMax'))

    return z.object({
        receiverName: z
            .string()
            .trim()
            .min(1, t('store.checkout.errors.receiverRequired'))
            .max(200, t('store.checkout.errors.receiverMax')),
        phone: z
            .string()
            .trim()
            .min(1, t('store.checkout.errors.phoneRequired'))
            .regex(VN_PHONE, t('store.checkout.errors.phoneInvalid')),
        email: z
            .string()
            .trim()
            .min(1, t('store.checkout.errors.emailRequired'))
            .max(200, t('store.checkout.errors.emailMax'))
            .email(t('store.checkout.errors.emailInvalid')),
        shippingAddress: requireAddress ? address.min(1, t('store.checkout.errors.addressRequired')) : address,
        note: z.string().trim().max(1000, t('store.checkout.errors.noteMax')),
        paymentMethod: z.enum(PAYMENT_METHODS),
    })
}
