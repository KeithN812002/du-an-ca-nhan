import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImageOff, ShoppingCart, Zap } from 'lucide-react'
import { Badge } from '@workspace/ui/components/Badge'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { QuantityStepper } from '../shared/components/QuantityStepper'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { formatVnd } from '../shared/utils/format'
import { ConditionGuide } from './components/ConditionGuide'
import { SkuPicker } from './components/SkuPicker'
import { useCardDetailPage } from './hooks/useCardDetailPage'

const CardDetailPage = memo(() => {
    const { t, query, product, skus, selectedSku, quantity, maxQuantity, selectSku, setQuantity, addToCart, buyNow } =
        useCardDetailPage()

    return (
        <StoreContainer className="space-y-6">
            <Link to="/store/cards" className={buttonVariants({ variant: 'ghost' })}>
                <ArrowLeft />
                {t('store.cardDetail.backToList')}
            </Link>

            <QueryBoundary isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()}>
                {!product ? (
                    <EmptyState
                        kind="no-records"
                        className="min-h-[280px]"
                        title={t('store.cardDetail.notFound')}
                        action={
                            <Link to="/store/cards" className={buttonVariants({ variant: 'outline' })}>
                                {t('store.cardDetail.backToList')}
                            </Link>
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
                            <div className="aspect-[63/88] w-full max-w-sm justify-self-center overflow-hidden rounded-xl border bg-muted md:justify-self-start">
                                {product.imageUrl ? (
                                    <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="size-full object-contain p-3"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                                        <ImageOff className="size-16" />
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 space-y-5">
                                <div className="space-y-2">
                                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                        {product.name}
                                    </h1>
                                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                        {product.cardSetName && <span>{product.cardSetName}</span>}
                                        {product.cardNumber && <span>· {product.cardNumber}</span>}
                                        {product.rarity && (
                                            <Badge variant="outline">{t(`store.rarity.${product.rarity}`)}</Badge>
                                        )}
                                        {product.sealedType && (
                                            <Badge variant="outline">
                                                {t(`store.sealedType.${product.sealedType}`)}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <SkuPicker skus={skus} selectedSkuId={selectedSku?.id ?? null} onSelect={selectSku} />

                                <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-background-secondary p-4">
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            {t('store.cardDetail.quantity')}
                                        </p>
                                        <QuantityStepper value={quantity} max={maxQuantity} onChange={setQuantity} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            {t('store.cart.lineTotal')}
                                        </p>
                                        <p className="text-xl font-extrabold text-primary-foreground">
                                            {selectedSku ? formatVnd(selectedSku.price * quantity) : '—'}
                                        </p>
                                    </div>
                                    <div className="ml-auto flex flex-wrap gap-2">
                                        <Button
                                            variant="outline"
                                            size="lg"
                                            isDisabled={!selectedSku}
                                            onPress={() => void addToCart()}
                                        >
                                            <ShoppingCart />
                                            {t('store.cart.add')}
                                        </Button>
                                        <Button size="lg" isDisabled={!selectedSku} onPress={buyNow}>
                                            <Zap />
                                            {t('store.cardDetail.buyNow')}
                                        </Button>
                                    </div>
                                    {!selectedSku && (
                                        <p className="basis-full text-sm text-destructive">
                                            {t('store.cardDetail.allOutOfStock')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {product.description && (
                            <section className="space-y-2">
                                <h2 className="text-lg font-bold">{t('store.cardDetail.description')}</h2>
                                <p className="whitespace-pre-line text-sm leading-7 text-foreground/80">
                                    {product.description}
                                </p>
                            </section>
                        )}

                        {product.productType === 'SINGLE' && <ConditionGuide />}
                    </>
                )}
            </QueryBoundary>
        </StoreContainer>
    )
})

CardDetailPage.displayName = 'CardDetailPage'
export default CardDetailPage
