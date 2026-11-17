import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { CourseCard } from '../shared/components/CourseCard'
import { ProductCard } from '../shared/components/ProductCard'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { SectionHeader } from '../shared/components/SectionHeader'
import { StoreContainer } from '../shared/components/StoreContainer'
import { CategoryTiles } from './components/CategoryTiles'
import { HomeHero } from './components/HomeHero'
import { TrustStrip } from './components/TrustStrip'
import { useHomePage } from './hooks/useHomePage'

const VIEW_ALL_CLASS = 'inline-flex items-center gap-1 text-sm font-medium text-primary-foreground hover:underline'

const HomePage = memo(() => {
    const { t, products, courses } = useHomePage()
    const productItems = products.data?.items ?? []
    const courseItems = courses.data?.items ?? []

    return (
        <StoreContainer className="space-y-12">
            <HomeHero />
            <CategoryTiles />

            <section>
                <SectionHeader
                    title={t('store.home.featuredCards')}
                    action={
                        <Link to="/store/cards" className={VIEW_ALL_CLASS}>
                            {t('store.common.viewAll')}
                            <ArrowRight className="size-4" />
                        </Link>
                    }
                />
                <QueryBoundary
                    isLoading={products.isLoading}
                    isError={products.isError}
                    onRetry={() => void products.refetch()}
                >
                    {productItems.length === 0 ? (
                        <EmptyState kind="no-records" className="min-h-[160px]" />
                    ) : (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {productItems.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </QueryBoundary>
            </section>

            <section>
                <SectionHeader
                    title={t('store.home.featuredCourses')}
                    action={
                        <Link to="/store/courses" className={VIEW_ALL_CLASS}>
                            {t('store.common.viewAll')}
                            <ArrowRight className="size-4" />
                        </Link>
                    }
                />
                <QueryBoundary
                    isLoading={courses.isLoading}
                    isError={courses.isError}
                    onRetry={() => void courses.refetch()}
                >
                    {courseItems.length === 0 ? (
                        <EmptyState kind="no-records" className="min-h-[160px]" />
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {courseItems.map(course => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                    )}
                </QueryBoundary>
            </section>

            <TrustStrip />
        </StoreContainer>
    )
})

HomePage.displayName = 'HomePage'
export default HomePage
