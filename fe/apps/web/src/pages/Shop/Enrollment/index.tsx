import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import type { MenuItem } from '@/types/menu.types'
import { EnrollmentFilter } from './components/EnrollmentFilter'
import { EnrollmentTable } from './components/EnrollmentTable'
import { useEnrollmentPage } from './hooks'

interface EnrollmentPageProps {
    menuItem: MenuItem
}

const EnrollmentPage = memo(({ menuItem }: EnrollmentPageProps) => {
    const { title, showFullSkeleton, filterProps, tableProps } = useEnrollmentPage(menuItem)

    return (
        <PageContainer
            title={title}
            isLoading={showFullSkeleton}
            className="flex-1 flex flex-col"
            loadingType="table-list"
        >
            <FormProvider {...filterProps.methods}>
                <EnrollmentFilter
                    onSearch={filterProps.onSearch}
                    onReset={filterProps.onReset}
                    courseOptions={filterProps.courseOptions}
                />
            </FormProvider>

            <EnrollmentTable {...tableProps} />
        </PageContainer>
    )
})

EnrollmentPage.displayName = 'EnrollmentPage'
export default EnrollmentPage
