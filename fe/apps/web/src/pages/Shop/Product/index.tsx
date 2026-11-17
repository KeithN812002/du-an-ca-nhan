import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { ProductFilter } from './components/ProductFilter'
import { ProductTable } from './components/ProductTable'
import { useProductPage } from './hooks'

interface ProductPageProps {
    menuItem: MenuItem
}

const ProductPage = memo(({ menuItem }: ProductPageProps) => {
    const { title, finalLoading, loadingMessage, showFullSkeleton, handleAdd, filterProps, tableProps } =
        useProductPage(menuItem)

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
                className="flex-1 flex flex-col"
                loadingType="table-list"
                headerActions={<ActionButton onPress={handleAdd} actionType="addNew" actionCode="create" />}
            >
                <FormProvider {...filterProps.methods}>
                    <ProductFilter
                        onSearch={filterProps.onSearch}
                        onReset={filterProps.onReset}
                        cardSetOptions={filterProps.cardSetOptions}
                    />
                </FormProvider>

                <ProductTable {...tableProps} />
            </PageContainer>
        </LoadingOverlay>
    )
})

ProductPage.displayName = 'ProductPage'
export default ProductPage
