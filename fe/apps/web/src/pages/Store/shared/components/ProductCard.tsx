import { Link } from '@tanstack/react-router'
import { ImageOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@workspace/ui/components/Badge'
import { formatVnd } from '../utils/format'
import type { StoreProduct } from '../types'

interface ProductCardProps {
    product: StoreProduct
}

export function ProductCard({ product }: ProductCardProps) {
    const { t } = useTranslation()
    const subtitle = [product.cardSetName, product.cardNumber].filter(Boolean).join(' · ')

    return (
        <Link
            to="/store/cards/$productId"
            params={{ productId: product.id }}
            className="group flex flex-col overflow-hidden rounded-xl border bg-background-secondary shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="relative aspect-[63/88] overflow-hidden bg-muted">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="size-full object-contain p-2 transition duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                        <ImageOff className="size-10" />
                    </div>
                )}
                {!product.inStock && (
                    <Badge variant="destructive" className="absolute left-2 top-2">
                        {t('store.common.outOfStock')}
                    </Badge>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>
                {subtitle && <p className="line-clamp-1 text-xs text-muted-foreground">{subtitle}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                    {product.rarity ? (
                        <Badge variant="outline">{t(`store.rarity.${product.rarity}`)}</Badge>
                    ) : product.sealedType ? (
                        <Badge variant="outline">{t(`store.sealedType.${product.sealedType}`)}</Badge>
                    ) : (
                        <span />
                    )}
                    <span className="text-sm font-bold text-primary-foreground">
                        {t('store.common.fromPrice', { price: formatVnd(product.minPrice) })}
                    </span>
                </div>
            </div>
        </Link>
    )
}
