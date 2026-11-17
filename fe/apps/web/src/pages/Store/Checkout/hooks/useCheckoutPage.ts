import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from '@workspace/ui/components/Sonner'
import { useCreateOrder } from '../../shared/hooks/useStoreMutations'
import { useStoreSession } from '../../shared/hooks/useStoreSession'
import { cartHasCards, getCartSubtotal, useCartStore, type CartLine } from '../../shared/stores/useCartStore'
import type { CheckoutItemRequest, CheckoutRequest } from '../../shared/types'
import { buildCheckoutSchema, type CheckoutFormValues } from '../schema'

const toCheckoutItem = (line: CartLine): CheckoutItemRequest =>
    line.itemType === 'CARD'
        ? { itemType: 'CARD', skuId: line.skuId, quantity: line.quantity }
        : { itemType: 'COURSE', courseId: line.courseId, quantity: 1 }

export function useCheckoutPage() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { isLoggedIn } = useStoreSession()
    const lines = useCartStore(state => state.lines)
    const clearCart = useCartStore(state => state.clear)
    const createOrder = useCreateOrder()
    const [isOrderPlaced, setIsOrderPlaced] = useState(false)

    const hasCards = cartHasCards(lines)
    const schema = useMemo(() => buildCheckoutSchema(t, hasCards), [t, hasCards])

    const form = useForm<CheckoutFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            receiverName: '',
            phone: '',
            email: '',
            shippingAddress: '',
            note: '',
            // COD needs a parcel to hand over, so a course-only cart can only pay by transfer (BR-14).
            paymentMethod: hasCards ? 'COD' : 'BANK_TRANSFER',
        },
    })

    // Prices are only a preview: the backend recalculates everything, so only ids + quantities are sent.
    const submit = form.handleSubmit(values => {
        const payload: CheckoutRequest = {
            receiverName: values.receiverName,
            phone: values.phone,
            email: values.email,
            shippingAddress: hasCards ? values.shippingAddress : undefined,
            note: values.note || undefined,
            paymentMethod: hasCards ? values.paymentMethod : 'BANK_TRANSFER',
            items: lines.map(toCheckoutItem),
        }

        createOrder.mutate(payload, {
            onSuccess: order => {
                setIsOrderPlaced(true)
                clearCart()
                toast.success({
                    title: t('store.checkout.successToast'),
                    description: t('store.checkout.successToastDescription', { code: order.code }),
                })
                void navigate({ to: '/store/account/orders/$orderId', params: { orderId: order.id } })
            },
        })
    })

    return {
        t,
        isLoggedIn,
        lines,
        hasCards,
        subtotal: getCartSubtotal(lines),
        form,
        submit,
        isSubmitting: createOrder.isPending,
        isOrderPlaced,
    }
}
