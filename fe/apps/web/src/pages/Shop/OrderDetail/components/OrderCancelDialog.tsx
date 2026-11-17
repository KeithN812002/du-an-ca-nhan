import { memo, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { ActionButton } from '@/components/Common/ActionButton'
import { BsTextArea } from '@workspace/ui/components/Textfield'
import { FormDialogContent } from '@workspace/ui/components/DataTable'
import { createMessages, requiredText } from '../../shared/validation'
import { CANCEL_REASON_MAX } from '../../Order/types'

interface CancelFormData {
    reason: string
}

interface OrderCancelDialogProps {
    isOpen: boolean
    isPending: boolean
    onClose: () => void
    onSubmit: (reason: string) => Promise<void>
}

/** Asks for the mandatory cancellation reason before the order is cancelled. */
export const OrderCancelDialog = memo(({ isOpen, isPending, onClose, onSubmit }: OrderCancelDialogProps) => {
    const { t } = useTranslation()
    const schema = useMemo(
        () => z.object({ reason: requiredText(createMessages(t), t('shop.order.fields.cancelReason'), CANCEL_REASON_MAX) }),
        [t],
    )
    const methods = useForm<CancelFormData>({
        resolver: zodResolver(schema),
        defaultValues: { reason: '' },
        mode: 'onChange',
    })
    const { handleSubmit, reset } = methods

    useEffect(() => {
        if (isOpen) reset({ reason: '' })
    }, [isOpen, reset])

    return (
        <FormDialogContent
            isOpen={isOpen}
            onClose={onClose}
            onSave={handleSubmit(form => onSubmit(form.reason))}
            title={t('shop.order.cancelDialog.title')}
            t={t}
            columns={1}
            isPending={isPending}
            footer={
                <ActionButton
                    type="submit"
                    actionType="reject"
                    label={t('shop.order.actions.cancel')}
                    isDisabled={isPending}
                />
            }
        >
            <FormProvider {...methods}>
                <p className="text-sm text-muted-foreground">{t('shop.order.cancelDialog.description')}</p>
                <BsTextArea
                    label={t('shop.order.fields.cancelReason')}
                    name="reason"
                    rows={4}
                    maxLength={CANCEL_REASON_MAX}
                    isRequired
                    autoFocus
                />
            </FormProvider>
        </FormDialogContent>
    )
})
OrderCancelDialog.displayName = 'OrderCancelDialog'
