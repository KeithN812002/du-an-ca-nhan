import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { CourseFilter } from './components/CourseFilter'
import { CourseTable } from './components/CourseTable'
import { useCoursePage } from './hooks'

interface CoursePageProps {
    menuItem: MenuItem
}

const CoursePage = memo(({ menuItem }: CoursePageProps) => {
    const { title, finalLoading, loadingMessage, showFullSkeleton, handleAdd, filterProps, tableProps } =
        useCoursePage(menuItem)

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
                    <CourseFilter onSearch={filterProps.onSearch} onReset={filterProps.onReset} />
                </FormProvider>

                <CourseTable {...tableProps} />
            </PageContainer>
        </LoadingOverlay>
    )
})

CoursePage.displayName = 'CoursePage'
export default CoursePage
