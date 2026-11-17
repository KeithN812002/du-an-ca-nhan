import { Link } from '@tanstack/react-router'
import { Mail, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StoreContainer } from './StoreContainer'

export function StoreFooter() {
    const { t } = useTranslation()

    return (
        <footer className="mt-12 border-t bg-background-secondary">
            <StoreContainer className="grid gap-8 py-10 md:grid-cols-3">
                <div className="space-y-2">
                    <p className="text-lg font-extrabold">{t('store.brand')}</p>
                    <p className="text-sm text-muted-foreground">{t('store.footer.tagline')}</p>
                </div>

                <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                        <ShieldCheck className="size-4 text-emerald-600" />
                        {t('store.footer.authenticTitle')}
                    </p>
                    <p className="text-sm text-muted-foreground">{t('store.footer.authenticDescription')}</p>
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-semibold">{t('store.footer.contactTitle')}</p>
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="size-4" />
                        {t('store.footer.contactEmail')}
                    </p>
                    <div className="flex gap-4 pt-1 text-sm">
                        <Link to="/store/cards" className="text-muted-foreground hover:text-foreground">
                            {t('store.nav.cards')}
                        </Link>
                        <Link to="/store/courses" className="text-muted-foreground hover:text-foreground">
                            {t('store.nav.courses')}
                        </Link>
                    </div>
                </div>
            </StoreContainer>
            <div className="border-t py-4 text-center text-xs text-muted-foreground">
                {t('store.footer.copyright', { year: new Date().getFullYear() })}
            </div>
        </footer>
    )
}
