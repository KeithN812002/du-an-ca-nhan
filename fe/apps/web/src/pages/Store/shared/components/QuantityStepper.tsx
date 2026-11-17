import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'

interface QuantityStepperProps {
    value: number
    min?: number
    max: number
    onChange: (next: number) => void
}

export function QuantityStepper({ value, min = 1, max, onChange }: QuantityStepperProps) {
    const { t } = useTranslation()

    return (
        <div className="inline-flex items-center gap-1">
            <Button
                variant="outline"
                size="icon"
                aria-label={t('store.common.decrease')}
                isDisabled={value <= min}
                onPress={() => onChange(value - 1)}
            >
                <Minus />
            </Button>
            <span className="min-w-9 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                {value}
            </span>
            <Button
                variant="outline"
                size="icon"
                aria-label={t('store.common.increase')}
                isDisabled={value >= max}
                onPress={() => onChange(value + 1)}
            >
                <Plus />
            </Button>
        </div>
    )
}
