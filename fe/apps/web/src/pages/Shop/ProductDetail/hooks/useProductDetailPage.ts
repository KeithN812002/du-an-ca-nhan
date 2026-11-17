import { useCallback, useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle, usePageSkeleton } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { useShopDetail } from '../../shared/hooks/useShopDetail'
import { useCardSetOptions } from '../../shared/hooks/useShopOptions'
import { SEALED_CONDITIONS, SINGLE_CARD_CONDITIONS } from '../../shared/types'
import { useCreateProduct, useProductDetail, useUpdateProduct } from '../../Product/hooks'
import {
    DEFAULT_PRODUCT_FORM,
    createProductSchema,
    defaultSku,
    toProductForm,
    toProductRequest,
    type ProductFormData,
} from '../../Product/types'

export const useProductDetailPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { id, isNew, parentMenuCode, goBack } = useShopDetail(menuItem)

    const detailQuery = useProductDetail(isNew ? null : id)
    const cardSetOptions = useCardSetOptions()
    const createMutation = useCreateProduct()
    const updateMutation = useUpdateProduct()

    const schema = useMemo(() => createProductSchema(t), [t])
    const methods = useForm<ProductFormData>({
        resolver: zodResolver(schema),
        defaultValues: DEFAULT_PRODUCT_FORM,
        mode: 'onTouched',
    })
    const { reset, watch, getValues, setValue, handleSubmit } = methods

    const detail = detailQuery.data
    useEffect(() => {
        if (isNew) reset(DEFAULT_PRODUCT_FORM)
        else if (detail) reset(toProductForm(detail))
    }, [isNew, detail, reset])

    // Switching the product type (create mode only) moves SKU conditions that no longer apply to the default one.
    useEffect(() => {
        const subscription = watch((_, { name }) => {
            if (name !== 'productType') return
            const productType = getValues('productType')
            const allowed = productType === 'SEALED' ? SEALED_CONDITIONS : SINGLE_CARD_CONDITIONS
            const fallback = defaultSku(productType).cardCondition
            setValue(
                'skus',
                getValues('skus').map(sku =>
                    allowed.includes(sku.cardCondition) ? sku : { ...sku, cardCondition: fallback },
                ),
            )
        })
        return () => subscription.unsubscribe()
    }, [watch, getValues, setValue])

    const { showFullSkeleton } = usePageSkeleton(detailQuery.isLoading, !!detail)

    const save = handleSubmit(async form => {
        const payload = toProductRequest(form)
        try {
            if (isNew) await createMutation.mutateAsync(payload)
            else await updateMutation.mutateAsync({ ...payload, id })
            goBack()
        } catch {
            // The global mutation handler already toasted the error; stay on the form for a retry.
        }
    })
    const handleSave = useCallback(() => save(), [save])

    const isSaving = createMutation.isPending || updateMutation.isPending

    return {
        t,
        title,
        isNew,
        parentMenuCode,
        detail,
        methods,
        cardSetOptions: cardSetOptions.data ?? [],
        isError: detailQuery.isError,
        showFullSkeleton: !isNew && showFullSkeleton,
        finalLoading: isSaving,
        loadingMessage: t('common.saving'),
        handleSave,
        goBack,
    }
}
