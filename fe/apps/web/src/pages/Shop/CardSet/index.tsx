import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { CardSetFilter } from './components/CardSetFilter'
import { CardSetTable } from './components/CardSetTable'
import { CardSetFormDialog } from './components/CardSetFormDialog'
import { useCardSetPage } from './hooks'

interface CardSetPageProps {
    menuItem: MenuItem
}

const CardSetPage = memo(({ menuItem }: CardSetPageProps) => {
    const { title, finalLoading, loadingMessage, showFullSkeleton, handleAdd, filterProps, tableProps, dialogProps } =
        useCardSetPage(menuItem)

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
                    <CardSetFilter onSearch={filterProps.onSearch} onReset={filterProps.onReset} />
                </FormProvider>

                <CardSetTable {...tableProps} />

                <CardSetFormDialog {...dialogProps} />
            </PageContainer>
        </LoadingOverlay>
    )
})

CardSetPage.displayName = 'CardSetPage'
export default CardSetPage
