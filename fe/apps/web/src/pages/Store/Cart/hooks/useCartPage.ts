import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { STORE_BASE_PATH } from '../../shared/constants'
import { useStoreSession } from '../../shared/hooks/useStoreSession'
import { getCartCount, getCartSubtotal, useCartStore } from '../../shared/stores/useCartStore'

const CHECKOUT_PATH = `${STORE_BASE_PATH}/checkout`

export function useCartPage() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { isLoggedIn, login } = useStoreSession()
    const lines = useCartStore(state => state.lines)
    const setQuantity = useCartStore(state => state.setQuantity)
    const removeLine = useCartStore(state => state.removeLine)

    // Guests go straight to Keycloak and come back to the checkout form.
    const checkout = () => {
        if (isLoggedIn) void navigate({ to: '/store/checkout' })
        else login(CHECKOUT_PATH)
    }

    return {
        t,
        lines,
        itemCount: getCartCount(lines),
        subtotal: getCartSubtotal(lines),
        setQuantity,
        removeLine,
        checkout,
    }
}
