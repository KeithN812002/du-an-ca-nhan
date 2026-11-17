import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ImageOff, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { cn } from '@workspace/ui/lib/utils'
import { MAX_LINE_QUANTITY } from '../../shared/constants'
import { QuantityStepper } from '../../shared/components/QuantityStepper'
import { cartLineKey, type CartLine } from '../../shared/stores/useCartStore'
import { formatVnd } from '../../shared/utils/format'

interface CartLineRowProps {
    line: CartLine
    onQuantityChange: (key: string, quantity: number) => void
    onRemove: (key: string) => void
}

export const CartLineRow = memo(({ line, onQuantityChange, onRemove }: CartLineRowProps) => {
    const { t } = useTranslation()
    const key = cartLineKey(line)
    const isCard = line.itemType === 'CARD'

    return (
        <li className="flex gap-4 py-4">
            <div
                className={cn(
                    'shrink-0 overflow-hidden rounded-lg border bg-muted',
                    isCard ? 'aspect-[63/88] w-16 sm:w-20' : 'aspect-video w-24 sm:w-32',
                )}
            >
                {line.imageUrl ? (
                    <img
                        src={line.imageUrl}
                        alt={line.name}
                        className={cn('size-full', isCard ? 'object-contain p-1' : 'object-cover')}
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                        <ImageOff className="size-6" />
                    </div>
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        {line.itemType === 'CARD' ? (
                            <Link
                                to="/store/cards/$productId"
                                params={{ productId: line.productId }}
                                className="line-clamp-2 font-semibold hover:underline"
                            >
                                {line.name}
                            </Link>
                        ) : (
                            <Link
                                to="/store/courses/$slug"
                                params={{ slug: line.slug }}
                                className="line-clamp-2 font-semibold hover:underline"
                            >
                                {line.name}
                            </Link>
                        )}
                        <p className="text-xs text-muted-foreground">
                            {line.itemType === 'CARD' ? line.detail : t('store.cart.courseLine')}
                        </p>
                        <p className="mt-1 text-sm">{formatVnd(line.unitPrice)}</p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('store.cart.remove')}
                        onPress={() => onRemove(key)}
                    >
                        <Trash2 className="text-destructive-foreground" />
                    </Button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    {line.itemType === 'CARD' ? (
                        <QuantityStepper
                            value={line.quantity}
                            max={MAX_LINE_QUANTITY}
                            onChange={next => onQuantityChange(key, next)}
                        />
                    ) : (
                        <span className="text-sm text-muted-foreground">{t('store.cart.fixedQuantity')}</span>
                    )}
                    <span className="font-bold text-primary-foreground">
                        {formatVnd(line.unitPrice * line.quantity)}
                    </span>
                </div>
            </div>
        </li>
    )
})

CartLineRow.displayName = 'CartLineRow'
