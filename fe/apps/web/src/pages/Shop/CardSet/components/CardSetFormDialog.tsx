import { memo, useEffect, useMemo } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useDialogTitle } from '@/hooks'
import { ActionButton } from '@/components/Common/ActionButton'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsDatePicker } from '@workspace/ui/components/DatePicker'
import { BsSwitch } from '@workspace/ui/components/Switch'
import { AuditInfo } from '@workspace/ui/components/AuditInfo'
import { FormDialogContent } from '@workspace/ui/components/DataTable'
import { ImageUrlField } from '../../shared/components/ImageUrlField'
import {
    CARD_SET_CODE_MAX,
    DEFAULT_CARD_SET_FORM,
    createCardSetSchema,
    toCardSetForm,
    type CardSetFormData,
    type CardSetResponse,
} from '../types'

interface CardSetFormDialogProps {
    isOpen: boolean
    row: CardSetResponse | null
    isPending: boolean
    onClose: () => void
    onSubmit: (form: CardSetFormData) => Promise<void>
}

const ActiveLabel = () => {
    const { t } = useTranslation()
    const isActive = useWatch<CardSetFormData, 'isActive'>({ name: 'isActive' })
    return <>{isActive ? t('common.active') : t('common.inactive')}</>
}

export const CardSetFormDialog = memo(({ isOpen, row, isPending, onClose, onSubmit }: CardSetFormDialogProps) => {
    const { t } = useTranslation()
    const dialogTitle = useDialogTitle()
    const schema = useMemo(() => createCardSetSchema(t), [t])
    const methods = useForm<CardSetFormData>({
        resolver: zodResolver(schema),
        defaultValues: DEFAULT_CARD_SET_FORM,
        mode: 'onChange',
    })
    const { handleSubmit, reset, setValue } = methods
    const isEdit = !!row

    useEffect(() => {
        if (isOpen) reset(row ? toCardSetForm(row) : DEFAULT_CARD_SET_FORM)
    }, [isOpen, row, reset])

    return (
        <FormDialogContent
            isOpen={isOpen}
            onClose={onClose}
            onSave={handleSubmit(onSubmit)}
            title={dialogTitle(isEdit ? 'edit' : 'create')}
            t={t}
            columns={2}
            isPending={isPending}
            auditInfo={
                row && (
                    <AuditInfo
                        createdDate={row.createdDate}
                        createdBy={row.createdBy}
                        updatedDate={row.updatedDate}
                        updatedBy={row.updatedBy}
                    />
                )
            }
            footer={
                <ActionButton
                    type="submit"
                    actionType={isEdit ? 'update' : 'create'}
                    actionCode={isEdit ? 'update' : 'create'}
                    isDisabled={isPending}
                />
            }
        >
            <FormProvider {...methods}>
                <BsInput
                    label={t('shop.cardSet.fields.code')}
                    name="code"
                    isRequired
                    maxLength={CARD_SET_CODE_MAX}
                    isDisabled={isEdit}
                    autoFocus={!isEdit}
                    onChange={event =>
                        setValue('code', event.target.value.toUpperCase(), { shouldDirty: true, shouldValidate: true })
                    }
                />
                <BsInput label={t('shop.cardSet.fields.name')} name="name" isRequired maxLength={200} />
                <BsInput label={t('shop.cardSet.fields.series')} name="series" maxLength={100} />
                <BsDatePicker label={t('shop.cardSet.fields.releaseDate')} name="releaseDate" />
                <div className="col-span-2">
                    <ImageUrlField name="logoUrl" label={t('shop.cardSet.fields.logoUrl')} />
                </div>
                <BsSwitch label={t('common.status')} name="isActive" isRequired>
                    <ActiveLabel />
                </BsSwitch>
            </FormProvider>
        </FormDialogContent>
    )
})
CardSetFormDialog.displayName = 'CardSetFormDialog'
