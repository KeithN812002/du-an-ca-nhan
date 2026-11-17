import { useMemo, useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@workspace/ui/components/Sonner'
import { MAX_LINE_QUANTITY } from '../../shared/constants'
import { useStoreProduct } from '../../shared/hooks/useStoreQueries'
import { useCartStore } from '../../shared/stores/useCartStore'
import type { StoreSku } from '../../shared/types'

/** The API caps `stockQty` at 10, so a value below the cap is exact and the cap means "10 or more". */
const STOCK_CAP = 10

export const getMaxQuantity = (sku: StoreSku | null): number => {
    if (!sku || !sku.inStock) return 1
    return sku.stockQty < STOCK_CAP ? Math.max(1, sku.stockQty) : MAX_LINE_QUANTITY
}

export function useCardDetailPage() {
    const { t } = useTranslation()
    const { productId } = useParams({ from: '/store/cards/$productId' })
    const navigate = useNavigate()
    const query = useStoreProduct(productId)
    const addLine = useCartStore(state => state.addLine)

    const [pickedSkuId, setPickedSkuId] = useState<string | null>(null)
    const [quantity, setQuantity] = useState(1)

    const product = query.data
    const skus = useMemo(() => product?.skus ?? [], [product])
    // Until the visitor picks one, default to the first SKU that can actually be bought.
    const selectedSku = skus.find(sku => sku.id === pickedSkuId) ?? skus.find(sku => sku.inStock) ?? null
    const maxQuantity = getMaxQuantity(selectedSku)

    const selectSku = (skuId: string) => {
        setPickedSkuId(skuId)
        setQuantity(1)
    }

    const addToCart = (): boolean => {
        if (!product || !selectedSku || !selectedSku.inStock) return false

        addLine({
            itemType: 'CARD',
            skuId: selectedSku.id,
            productId: product.id,
            name: product.name,
            detail: `${selectedSku.cardCondition} · ${selectedSku.language}`,
            imageUrl: product.imageUrl,
            unitPrice: selectedSku.price,
            quantity: Math.min(quantity, maxQuantity),
        })
        toast.success({ title: t('store.cart.addedToast') })
        return true
    }

    const buyNow = () => {
        if (addToCart()) void navigate({ to: '/store/cart' })
    }

    return {
        t,
        query,
        product,
        skus,
        selectedSku,
        quantity,
        maxQuantity,
        selectSku,
        setQuantity,
        addToCart,
        buyNow,
    }
}
