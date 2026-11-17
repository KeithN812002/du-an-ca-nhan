import { memo, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@workspace/ui/lib/utils'

interface ImagePreviewProps {
    url?: string | null
    alt: string
    className?: string
}

/** Small image thumbnail with a placeholder for a missing or broken URL. */
export const ImagePreview = memo(({ url, alt, className }: ImagePreviewProps) => {
    const [failedUrl, setFailedUrl] = useState<string | null>(null)
    const frame = cn('size-10 shrink-0 overflow-hidden rounded border bg-muted object-cover', className)

    if (!url || failedUrl === url) {
        return (
            <div className={cn(frame, 'flex items-center justify-center text-muted-foreground')} aria-label={alt}>
                <ImageOff className="size-4" />
            </div>
        )
    }

    return <img src={url} alt={alt} loading="lazy" className={frame} onError={() => setFailedUrl(url)} />
})
ImagePreview.displayName = 'ImagePreview'
