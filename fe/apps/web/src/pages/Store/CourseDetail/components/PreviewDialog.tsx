import { DialogBody, DialogContent, DialogHeader, DialogTitle } from '@workspace/ui/components/Dialog'
import { LessonContent } from '../../shared/components/LessonContent'
import type { StoreLesson } from '../../shared/types'

interface PreviewDialogProps {
    lesson: StoreLesson | null
    onClose: () => void
}

/** Plays a free preview lesson without leaving the course page. */
export function PreviewDialog({ lesson, onClose }: PreviewDialogProps) {
    return (
        <DialogContent
            isOpen={lesson !== null}
            onOpenChange={open => {
                if (!open) onClose()
            }}
            className="max-w-3xl"
        >
            {lesson && (
                <>
                    <DialogHeader>
                        <DialogTitle className="pr-8">{lesson.title}</DialogTitle>
                    </DialogHeader>
                    <DialogBody>
                        <LessonContent lesson={lesson} />
                    </DialogBody>
                </>
            )}
        </DialogContent>
    )
}
