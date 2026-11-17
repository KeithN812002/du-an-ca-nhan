import { Landmark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CopyButton } from '../../shared/components/CopyButton'
import type { BankTransfer } from '../../shared/types'
import { formatVnd } from '../../shared/utils/format'

interface BankTransferCardProps {
    bankTransfer: BankTransfer
}

/** VietQR code plus the manual transfer details. The transfer content is the order code. */
export function BankTransferCard({ bankTransfer }: BankTransferCardProps) {
    const { t } = useTranslation()
    const rows: Array<{ label: string; value: string; copyValue?: string }> = [
        { label: t('store.orderDetail.bank'), value: bankTransfer.bankCode },
        { label: t('store.orderDetail.accountNo'), value: bankTransfer.accountNo, copyValue: bankTransfer.accountNo },
        { label: t('store.orderDetail.accountName'), value: bankTransfer.accountName },
        {
            label: t('store.orderDetail.amount'),
            value: formatVnd(bankTransfer.amount),
            copyValue: String(bankTransfer.amount),
        },
        {
            label: t('store.orderDetail.transferContent'),
            value: bankTransfer.transferContent,
            copyValue: bankTransfer.transferContent,
        },
    ]

    return (
        <section className="space-y-4 rounded-xl border-2 border-amber-300 bg-amber-50/60 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-semibold">
                <Landmark className="size-5 text-amber-600" />
                {t('store.orderDetail.transferTitle')}
            </h2>
            <p className="text-sm text-muted-foreground">{t('store.orderDetail.transferHint')}</p>

            <div className="grid gap-5 sm:grid-cols-[14rem_1fr]">
                <img
                    src={bankTransfer.qrUrl}
                    alt={t('store.orderDetail.qrAlt')}
                    className="mx-auto w-56 rounded-lg border bg-white p-2"
                />
                <dl className="divide-y">
                    {rows.map(row => (
                        <div key={row.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                            <div className="min-w-0">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    {row.label}
                                </dt>
                                <dd className="break-all text-sm font-medium">{row.value}</dd>
                            </div>
                            {row.copyValue && <CopyButton value={row.copyValue} label={row.label} />}
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
