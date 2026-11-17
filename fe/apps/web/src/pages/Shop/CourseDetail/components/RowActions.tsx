import { memo } from 'react'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'

interface RowActionsProps {
    index: number
    count: number
    moveUpLabel: string
    moveDownLabel: string
    removeLabel: string
    onMove: (from: number, to: number) => void
    onRemove: (index: number) => void
}

/** Move up / move down / remove icon buttons for one row of an ordered list. */
export const RowActions = memo(
    ({ index, count, moveUpLabel, moveDownLabel, removeLabel, onMove, onRemove }: RowActionsProps) => (
        <div className="flex shrink-0 items-center gap-1">
            <Button
                variant="ghost"
                size="icon"
                aria-label={moveUpLabel}
                isDisabled={index === 0}
                onPress={() => onMove(index, index - 1)}
            >
                <ArrowUp />
            </Button>
            <Button
                variant="ghost"
                size="icon"
                aria-label={moveDownLabel}
                isDisabled={index >= count - 1}
                onPress={() => onMove(index, index + 1)}
            >
                <ArrowDown />
            </Button>
            <Button variant="ghost" size="icon" aria-label={removeLabel} onPress={() => onRemove(index)}>
                <Trash2 className="text-destructive" />
            </Button>
        </div>
    ),
)
RowActions.displayName = 'RowActions'
