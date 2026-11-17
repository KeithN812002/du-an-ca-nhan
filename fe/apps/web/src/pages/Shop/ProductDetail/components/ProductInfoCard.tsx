import { memo, useMemo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ParseKeys } from 'i18next'
import { Card } from '@workspace/ui/components/Card'
import { BsInput, BsTextArea } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { BsRadioGroup } from '@workspace/ui/components/RadioGroup'
import { BsSwitch } from '@workspace/ui/components/Switch'
import { ImageUrlField } from '../../shared/components/ImageUrlField'
import { CARD_RARITY_OPTIONS, PUBLISH_STATUS_OPTIONS, SEALED_TYPE_OPTIONS, enumLabelKey } from '../../shared/options'
import { SHOP_ENUMS, type ShopOption } from '../../shared/types'
import type { ProductFormData } from '../../Product/types'

interface ProductInfoCardProps {
    cardSetOptions: ShopOption[]
    /** Product type cannot change once the product exists. */
    isEdit: boolean
}

export const ProductInfoCard = memo(({ cardSetOptions, isEdit }: ProductInfoCardProps) => {
    const { t } = useTranslation()
    const { control } = useFormContext<ProductFormData>()
    const productType = useWatch({ control, name: 'productType' })
    const isSingle = productType === 'SINGLE'

    const typeOptions = useMemo(
        () =>
            SHOP_ENUMS.productType.map(value => ({
                id: value,
                name: t(enumLabelKey('productType', value) as ParseKeys),
            })),
        [t],
    )

    return (
        <Card className="gap-4 p-4">
            <h3 className="text-sm font-semibold">{t('shop.product.sections.info')}</h3>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div className="md:col-span-2 xl:col-span-3">
                    <BsRadioGroup
                        label={t('shop.product.fields.productType')}
                        name="productType"
                        options={typeOptions}
                        orientation="horizontal"
                        isDisabled={isEdit}
                        isRequired
                    />
                </div>
                <BsSelect
                    label={t('shop.product.fields.cardSet')}
                    name="cardSetId"
                    options={cardSetOptions}
                    valueKey="id"
                    labelKey="name"
                    skipTranslation
                    isSearchable
                    isRequired={isSingle}
                />
                <BsInput
                    label={t('shop.product.fields.name')}
                    name="name"
                    maxLength={255}
                    isRequired
                    containerClassName="xl:col-span-2"
                />
                {isSingle ? (
                    <>
                        <BsInput label={t('shop.product.fields.cardNumber')} name="cardNumber" maxLength={20} isRequired />
                        <BsSelect
                            label={t('shop.product.fields.rarity')}
                            name="rarity"
                            options={CARD_RARITY_OPTIONS}
                            valueKey="value"
                            labelKey="label"
                            isRequired
                        />
                    </>
                ) : (
                    <BsSelect
                        label={t('shop.product.fields.sealedType')}
                        name="sealedType"
                        options={SEALED_TYPE_OPTIONS}
                        valueKey="value"
                        labelKey="label"
                        isRequired
                    />
                )}
                <BsSelect
                    label={t('common.status')}
                    name="status"
                    options={PUBLISH_STATUS_OPTIONS}
                    valueKey="value"
                    labelKey="label"
                    isRequired
                />
                <BsSwitch label={t('shop.product.fields.isFeatured')} name="isFeatured" />
                <div className="md:col-span-2 xl:col-span-3">
                    <ImageUrlField name="imageUrl" label={t('shop.product.fields.imageUrl')} />
                </div>
                <BsTextArea
                    label={t('shop.product.fields.description')}
                    name="description"
                    rows={4}
                    containerClassName="md:col-span-2 xl:col-span-3"
                />
            </div>
        </Card>
    )
})
ProductInfoCard.displayName = 'ProductInfoCard'
