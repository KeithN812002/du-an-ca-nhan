import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import type { MenuItem } from '@/types/menu.types'
import { OrderFilter } from './components/OrderFilter'
import { OrderTable } from './components/OrderTable'
import { useOrderPage } from './hooks'

interface OrderPageProps {
    menuItem: MenuItem
}

const OrderPage = memo(({ menuItem }: OrderPageProps) => {
    const { title, showFullSkeleton, filterProps, tableProps } = useOrderPage(menuItem)

    return (
        <PageContainer
            title={title}
            isLoading={showFullSkeleton}
            className="flex-1 flex flex-col"
            loadingType="table-list"
        >
            <FormProvider {...filterProps.methods}>
                <OrderFilter onSearch={filterProps.onSearch} onReset={filterProps.onReset} />
            </FormProvider>

            <OrderTable {...tableProps} />
        </PageContainer>
    )
})

OrderPage.displayName = 'OrderPage'
export default OrderPage
