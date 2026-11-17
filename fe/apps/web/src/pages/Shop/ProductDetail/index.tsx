import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { Badge } from '@workspace/ui/components/Badge'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { PageActionBar } from '@workspace/ui/components/PageActionBar'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { PAGE_SCROLL_AREA, PAGE_SCROLL_AREA_BLEED } from '@workspace/ui/components/PageScrollArea'
import { cn } from '@workspace/ui/lib/utils'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { ShopBadge } from '../shared/components/ShopBadge'
import { ProductInfoCard } from './components/ProductInfoCard'
import { ProductSkuTable } from './components/ProductSkuTable'
import { useProductDetailPage } from './hooks/useProductDetailPage'

interface ProductDetailPageProps {
    menuItem: MenuItem
}

const ProductDetailPage = memo(({ menuItem }: ProductDetailPageProps) => {
    const {
        title,
        isNew,
        parentMenuCode,
        detail,
        methods,
        cardSetOptions,
        isError,
        showFullSkeleton,
        finalLoading,
        loadingMessage,
        handleSave,
        goBack,
    } = useProductDetailPage(menuItem)

    return (
        <LoadingOverlay
            isLoading={finalLoading}
            isFullScreen={finalLoading}
            text={loadingMessage}
            className="flex flex-col h-full"
        >
            <PageContainer
                title={title}
                isLoading={showFullSkeleton}
                loadingType="panel"
                className="flex-1 flex flex-col"
                meta={
                    detail && (
                        <>
                            <Badge variant="outline">{detail.code}</Badge>
                            <ShopBadge enumName="publishStatus" value={detail.status} />
                        </>
                    )
                }
            >
                {isError ? (
                    <EmptyState kind="error" action={<ActionButton actionType="back" onPress={goBack} />} />
                ) : (
                    <>
                        <FormProvider {...methods}>
                            <form
                                noValidate
                                onSubmit={event => {
                                    event.preventDefault()
                                    handleSave()
                                }}
                                className={cn(PAGE_SCROLL_AREA, PAGE_SCROLL_AREA_BLEED, 'space-y-4')}
                            >
                                <ProductInfoCard cardSetOptions={cardSetOptions} isEdit={!isNew} />
                                <ProductSkuTable />
                            </form>
                        </FormProvider>

                        <PageActionBar>
                            <ActionButton
                                actionType="save"
                                actionCode={isNew ? 'create' : 'update'}
                                menuCode={parentMenuCode}
                                onPress={handleSave}
                            />
                            <ActionButton actionType="back" onPress={goBack} />
                        </PageActionBar>
                    </>
                )}
            </PageContainer>
        </LoadingOverlay>
    )
})

ProductDetailPage.displayName = 'ProductDetailPage'
export default ProductDetailPage
