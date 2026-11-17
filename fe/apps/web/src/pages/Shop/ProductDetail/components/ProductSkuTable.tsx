import { memo, useMemo } from 'react'
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'
import { Card } from '@workspace/ui/components/Card'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/Table'
import { TableNumberInput, TableSelect } from '@workspace/ui/components/TableEdit'
import { CARD_LANGUAGE_OPTIONS, conditionOptions } from '../../shared/options'
import { SEALED_CONDITIONS, SINGLE_CARD_CONDITIONS } from '../../shared/types'
import { defaultSku, type ProductFormData } from '../../Product/types'

type SkuField = 'cardCondition' | 'language' | 'price' | 'stockQty'

const CellError = ({ message }: { message?: string }) =>
    message ? <p className="mt-0.5 text-[11px] font-medium leading-tight text-destructive">{message}</p> : null

interface SkuSelectCellProps {
    index: number
    field: 'cardCondition' | 'language'
    options: ReturnType<typeof conditionOptions>
}

const SkuSelectCell = ({ index, field, options }: SkuSelectCellProps) => {
    const { control } = useFormContext<ProductFormData>()
    return (
        <Controller
            control={control}
            name={`skus.${index}.${field}`}
            render={({ field: input, fieldState }) => (
                <>
                    <TableSelect
                        value={input.value}
                        onChange={input.onChange}
                        options={options}
                        isInvalid={!!fieldState.error}
                        isClearable={false}
                    />
                    <CellError message={fieldState.error?.message} />
                </>
            )}
        />
    )
}

const SkuNumberCell = ({ index, field }: { index: number; field: Extract<SkuField, 'price' | 'stockQty'> }) => {
    const { control } = useFormContext<ProductFormData>()
    return (
        <Controller
            control={control}
            name={`skus.${index}.${field}`}
            render={({ field: input, fieldState }) => (
                <>
                    <TableNumberInput
                        value={input.value}
                        onChange={(value: unknown) => input.onChange(value)}
                        onBlur={input.onBlur}
                        minValue={0}
                        showStepper={false}
                    />
                    <CellError message={fieldState.error?.message} />
                </>
            )}
        />
    )
}

export const ProductSkuTable = memo(() => {
    const { t } = useTranslation()
    const {
        control,
        formState: { errors },
    } = useFormContext<ProductFormData>()
    const { fields, append, remove } = useFieldArray({ control, name: 'skus', keyName: 'rowKey' })
    const productType = useWatch({ control, name: 'productType' })

    const conditions = useMemo(
        () => conditionOptions(productType === 'SEALED' ? SEALED_CONDITIONS : SINGLE_CARD_CONDITIONS),
        [productType],
    )
    const arrayError = errors.skus?.message ?? errors.skus?.root?.message

    return (
        <Card className="gap-4 p-4">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{t('shop.product.sections.skus')}</h3>
                <Button variant="outline" onPress={() => append(defaultSku(productType))}>
                    <Plus />
                    {t('shop.product.actions.addSku')}
                </Button>
            </div>

            {fields.length === 0 ? (
                <div className="rounded-md border">
                    <EmptyState variant="compact" title={t('shop.product.sku.empty')} className="py-6" />
                </div>
            ) : (
                <Table className="min-w-[760px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">{t('common.index')}</TableHead>
                            <TableHead className="w-48">{t('shop.product.sku.cardCondition')}</TableHead>
                            <TableHead className="w-40">{t('shop.product.sku.language')}</TableHead>
                            <TableHead className="w-48">{t('shop.product.sku.price')}</TableHead>
                            <TableHead className="w-40">{t('shop.product.sku.stockQty')}</TableHead>
                            <TableHead className="w-16" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fields.map((row, index) => (
                            <TableRow key={row.rowKey}>
                                <TableCell className="align-top pt-3 tabular-nums">{index + 1}</TableCell>
                                <TableCell className="align-top">
                                    <SkuSelectCell index={index} field="cardCondition" options={conditions} />
                                </TableCell>
                                <TableCell className="align-top">
                                    <SkuSelectCell index={index} field="language" options={CARD_LANGUAGE_OPTIONS} />
                                </TableCell>
                                <TableCell className="align-top">
                                    <SkuNumberCell index={index} field="price" />
                                </TableCell>
                                <TableCell className="align-top">
                                    <SkuNumberCell index={index} field="stockQty" />
                                </TableCell>
                                <TableCell className="align-top">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t('shop.product.actions.removeSku')}
                                        onPress={() => remove(index)}
                                    >
                                        <Trash2 className="text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}

            <CellError message={arrayError} />
        </Card>
    )
})
ProductSkuTable.displayName = 'ProductSkuTable'
