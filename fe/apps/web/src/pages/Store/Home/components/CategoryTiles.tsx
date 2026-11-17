import { Link } from '@tanstack/react-router'
import { BookOpen, Layers, Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const TILE_CLASS =
    'group flex items-center gap-4 rounded-xl border bg-background-secondary p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md'
const ICON_CLASS = 'flex size-12 shrink-0 items-center justify-center rounded-full'

export function CategoryTiles() {
    const { t } = useTranslation()

    return (
        <section className="grid gap-4 sm:grid-cols-3" aria-label={t('store.home.categories')}>
            <Link to="/store/cards" search={{ type: 'SINGLE' }} className={TILE_CLASS}>
                <span className={`${ICON_CLASS} bg-amber-100 text-amber-600`}>
                    <Layers className="size-6" />
                </span>
                <span>
                    <span className="block font-semibold">{t('store.home.categorySingles')}</span>
                    <span className="block text-sm text-muted-foreground">{t('store.home.categorySinglesHint')}</span>
                </span>
            </Link>
            <Link to="/store/cards" search={{ type: 'SEALED' }} className={TILE_CLASS}>
                <span className={`${ICON_CLASS} bg-red-100 text-red-600`}>
                    <Package className="size-6" />
                </span>
                <span>
                    <span className="block font-semibold">{t('store.home.categorySealed')}</span>
                    <span className="block text-sm text-muted-foreground">{t('store.home.categorySealedHint')}</span>
                </span>
            </Link>
            <Link to="/store/courses" className={TILE_CLASS}>
                <span className={`${ICON_CLASS} bg-sky-100 text-sky-600`}>
                    <BookOpen className="size-6" />
                </span>
                <span>
                    <span className="block font-semibold">{t('store.home.categoryCourses')}</span>
                    <span className="block text-sm text-muted-foreground">{t('store.home.categoryCoursesHint')}</span>
                </span>
            </Link>
        </section>
    )
}
