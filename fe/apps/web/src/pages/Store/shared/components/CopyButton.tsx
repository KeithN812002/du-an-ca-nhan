import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { toast } from '@workspace/ui/components/Sonner'
import { copyTextToClipboard } from '@workspace/ui/lib/clipboard'

interface CopyButtonProps {
    value: string
    label: string
}

export function CopyButton({ value, label }: CopyButtonProps) {
    const { t } = useTranslation()
    const [isCopied, setIsCopied] = useState(false)

    const handleCopy = async () => {
        if (await copyTextToClipboard(value)) {
            setIsCopied(true)
            window.setTimeout(() => setIsCopied(false), 1500)
            toast.success({ title: t('common.copiedField', { field: label }) })
        } else {
            toast.error({ title: t('common.copyFailed') })
        }
    }

    return (
        <Button
            variant="outline"
            size="sm"
            aria-label={`${t('common.copy')} ${label}`}
            onPress={() => void handleCopy()}
        >
            {isCopied ? <Check className="text-emerald-600" /> : <Copy />}
            {t('common.copy')}
        </Button>
    )
}
