import { LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { useStoreSession } from '../hooks/useStoreSession'

/** Shown instead of a customer page while there is no session. */
export function LoginRequired() {
    const { t } = useTranslation()
    const { login } = useStoreSession()

    return (
        <EmptyState
            kind="blocked"
            className="min-h-[320px]"
            title={t('store.auth.loginRequiredTitle')}
            description={t('store.auth.loginRequiredDescription')}
            action={
                <Button size="lg" onPress={() => login()}>
                    <LogIn />
                    {t('store.auth.login')}
                </Button>
            }
        />
    )
}
