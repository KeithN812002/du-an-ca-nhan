import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { confirmDelete } from '../../shared/confirmDelete'
import type { CardSetFormData, CardSetResponse } from '../types'
import { toCardSetRequest } from '../types'
import { useCreateCardSet, useDeleteCardSet, useUpdateCardSet } from './index'

interface DialogState {
    isOpen: boolean
    row: CardSetResponse | null
}

const CLOSED: DialogState = { isOpen: false, row: null }

export const useCardSetMutations = () => {
    const { t } = useTranslation()
    const [dialog, setDialog] = useState<DialogState>(CLOSED)
    const createMutation = useCreateCardSet()
    const updateMutation = useUpdateCardSet()
    const deleteMutation = useDeleteCardSet()

    const handleAdd = useCallback(() => setDialog({ isOpen: true, row: null }), [])
    const handleEdit = useCallback((row: CardSetResponse) => setDialog({ isOpen: true, row }), [])
    const handleClose = useCallback(() => setDialog(CLOSED), [])

    const handleDelete = useCallback(
        (row: CardSetResponse) =>
            confirmDelete(t, t('shop.cardSet.messages.confirmDelete', { name: row.name }), () =>
                deleteMutation.mutateAsync(row.id),
            ),
        [t, deleteMutation],
    )

    const editingId = dialog.row?.id
    const handleSubmit = useCallback(
        async (form: CardSetFormData) => {
            const payload = toCardSetRequest(form)
            try {
                if (editingId) await updateMutation.mutateAsync({ ...payload, id: editingId })
                else await createMutation.mutateAsync(payload)
                setDialog(CLOSED)
            } catch {
                // The global mutation handler already toasted the error; keep the dialog open for a retry.
            }
        },
        [editingId, updateMutation, createMutation],
    )

    const isSaving = createMutation.isPending || updateMutation.isPending
    const isPending = isSaving || deleteMutation.isPending
    const loadingMessage = isSaving ? t('common.saving') : deleteMutation.isPending ? t('common.deleting') : t('common.loading')

    return { dialog, handleAdd, handleEdit, handleClose, handleDelete, handleSubmit, isSaving, isPending, loadingMessage }
}
