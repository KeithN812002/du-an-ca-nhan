import { memo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Banknote, Landmark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BsRadioGroup } from '@workspace/ui/components/RadioGroup'
import { BsInput, BsTextArea } from '@workspace/ui/components/Textfield'
import type { CheckoutFormValues } from '../schema'

interface CheckoutFormProps {
    hasCards: boolean
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="space-y-4 rounded-xl border bg-background-secondary p-4 sm:p-5">
        <h2 className="font-semibold">{title}</h2>
        {children}
    </section>
)

/** Receiver, address (cards only), note and payment method. Must sit inside a `FormProvider`. */
export const CheckoutForm = memo(({ hasCards }: CheckoutFormProps) => {
    const { t } = useTranslation()
    const { control } = useFormContext<CheckoutFormValues>()
    const paymentMethod = useWatch({ control, name: 'paymentMethod' })

    const paymentOptions = [
        ...(hasCards ? [{ id: 'COD', name: t('store.paymentMethod.COD') }] : []),
        { id: 'BANK_TRANSFER', name: t('store.paymentMethod.BANK_TRANSFER') },
    ]

    return (
        <div className="space-y-4">
            <Section title={t('store.checkout.receiverSection')}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <BsInput
                        name="receiverName"
                        control={control}
                        label={t('store.checkout.receiverName')}
                        isRequired
                        isClearable={false}
                        autoComplete="name"
                        containerClassName="sm:col-span-2"
                    />
                    <BsInput
                        name="phone"
                        control={control}
                        label={t('store.checkout.phone')}
                        isRequired
                        isPhone
                        isClearable={false}
                        autoComplete="tel"
                    />
                    <BsInput
                        name="email"
                        control={control}
                        label={t('store.checkout.email')}
                        isRequired
                        isEmail
                        isClearable={false}
                        autoComplete="email"
                    />
                </div>
            </Section>

            {hasCards ? (
                <Section title={t('store.checkout.shippingSection')}>
                    <BsTextArea
                        name="shippingAddress"
                        control={control}
                        label={t('store.checkout.shippingAddress')}
                        isRequired
                        maxLength={500}
                    />
                </Section>
            ) : (
                <p className="rounded-xl border border-dashed bg-background-secondary p-4 text-sm text-muted-foreground">
                    {t('store.checkout.noShippingNeeded')}
                </p>
            )}

            <Section title={t('store.checkout.noteSection')}>
                <BsTextArea name="note" control={control} label={t('store.checkout.note')} maxLength={1000} />
            </Section>

            <Section title={t('store.checkout.paymentSection')}>
                <BsRadioGroup
                    name="paymentMethod"
                    control={control}
                    aria-label={t('store.checkout.paymentSection')}
                    options={paymentOptions}
                />
                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    {paymentMethod === 'COD' ? (
                        <Banknote className="mt-0.5 size-4 shrink-0" />
                    ) : (
                        <Landmark className="mt-0.5 size-4 shrink-0" />
                    )}
                    {paymentMethod === 'COD' ? t('store.checkout.codHint') : t('store.checkout.transferHint')}
                </p>
                {!hasCards && <p className="text-xs text-muted-foreground">{t('store.checkout.codUnavailable')}</p>}
            </Section>
        </div>
    )
})

CheckoutForm.displayName = 'CheckoutForm'
