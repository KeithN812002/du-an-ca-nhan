import { memo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { BsInput } from '@workspace/ui/components/Textfield'
import { isHttpUrl } from '../format'
import { MAX_URL_LENGTH } from '../types'
import { ImagePreview } from './ImagePreview'

interface ImageUrlFieldProps {
    name: string
    label: string
    isDisabled?: boolean
}

/** URL input with a live thumbnail of the typed address. Mount inside a FormProvider. */
export const ImageUrlField = memo(({ name, label, isDisabled }: ImageUrlFieldProps) => {
    const { control } = useFormContext()
    const url = useWatch({ control, name }) as string | null | undefined
    const previewUrl = url && isHttpUrl(url) ? url.trim() : undefined

    return (
        <div className="flex items-end gap-3">
            <BsInput
                name={name}
                label={label}
                maxLength={MAX_URL_LENGTH}
                isDisabled={isDisabled}
                containerClassName="min-w-0 flex-1"
            />
            <ImagePreview url={previewUrl} alt={label} className="size-16" />
        </div>
    )
})
ImageUrlField.displayName = 'ImageUrlField'
