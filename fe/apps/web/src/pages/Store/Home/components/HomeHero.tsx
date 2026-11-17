import { Link } from '@tanstack/react-router'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { buttonVariants } from '@workspace/ui/components/Button'

export function HomeHero() {
    const { t } = useTranslation()

    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-300 via-amber-200 to-red-300 px-6 py-12 text-slate-900 shadow-sm sm:px-12 sm:py-16">
            <div className="absolute -right-16 -top-16 size-64 rounded-full bg-white/30 blur-2xl" aria-hidden />
            <div className="absolute -bottom-20 right-24 size-56 rounded-full bg-red-400/30 blur-2xl" aria-hidden />
            <div className="relative max-w-2xl space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold">
                    <Sparkles className="size-3.5" />
                    {t('store.home.heroBadge')}
                </span>
                <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                    {t('store.home.heroTitle')}
                </h1>
                <p className="text-base text-slate-800 sm:text-lg">{t('store.home.heroSubtitle')}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                    <Link to="/store/cards" className={buttonVariants({ size: 'xl' })}>
                        {t('store.home.shopCards')}
                        <ArrowRight />
                    </Link>
                    <Link to="/store/courses" className={buttonVariants({ size: 'xl', variant: 'outline' })}>
                        {t('store.home.browseCourses')}
                    </Link>
                </div>
            </div>
        </section>
    )
}
