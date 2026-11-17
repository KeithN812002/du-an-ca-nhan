import { useTranslation } from 'react-i18next'
import { SINGLE_CARD_CONDITIONS } from '../../shared/constants'

export function ConditionGuide() {
    const { t } = useTranslation()

    return (
        <section className="space-y-3">
            <h2 className="text-lg font-bold">{t('store.cardDetail.conditionGuideTitle')}</h2>
            <dl className="divide-y rounded-xl border bg-background-secondary">
                {SINGLE_CARD_CONDITIONS.map(condition => (
                    <div key={condition} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
                        <dt className="text-sm font-semibold">{t(`store.condition.${condition}`)}</dt>
                        <dd className="text-sm text-muted-foreground">{t(`store.conditionHelp.${condition}`)}</dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}
