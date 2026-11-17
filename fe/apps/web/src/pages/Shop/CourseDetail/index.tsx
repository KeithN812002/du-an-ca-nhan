import { memo } from 'react'
import { FormProvider } from 'react-hook-form'
import { Badge } from '@workspace/ui/components/Badge'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { PageActionBar } from '@workspace/ui/components/PageActionBar'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { PageScrollArea } from '@workspace/ui/components/PageScrollArea'
import { Tab, TabList, TabPanel, Tabs } from '@workspace/ui/components/Tabs'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { ShopBadge } from '../shared/components/ShopBadge'
import { CourseCurriculumEditor } from './components/CourseCurriculumEditor'
import { CourseInfoTab } from './components/CourseInfoTab'
import { isCourseTab, useCourseDetailPage } from './hooks/useCourseDetailPage'

interface CourseDetailPageProps {
    menuItem: MenuItem
}

const CourseDetailPage = memo(({ menuItem }: CourseDetailPageProps) => {
    const {
        t,
        title,
        isNew,
        parentMenuCode,
        detail,
        methods,
        tab,
        setTab,
        isError,
        showFullSkeleton,
        finalLoading,
        loadingMessage,
        handleSave,
        goBack,
    } = useCourseDetailPage(menuItem)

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
                                className="flex min-h-0 flex-1 flex-col overflow-hidden"
                            >
                                <Tabs
                                    className="flex min-h-0 flex-1 flex-col"
                                    selectedKey={tab}
                                    onSelectionChange={key => isCourseTab(key) && setTab(key)}
                                >
                                    <TabList aria-label={title}>
                                        <Tab id="info">{t('shop.course.tabs.info')}</Tab>
                                        <Tab id="curriculum">{t('shop.course.tabs.curriculum')}</Tab>
                                    </TabList>
                                    <PageScrollArea>
                                        <TabPanel id="info">
                                            <CourseInfoTab />
                                        </TabPanel>
                                        <TabPanel id="curriculum">
                                            <CourseCurriculumEditor />
                                        </TabPanel>
                                    </PageScrollArea>
                                </Tabs>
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

CourseDetailPage.displayName = 'CourseDetailPage'
export default CourseDetailPage
