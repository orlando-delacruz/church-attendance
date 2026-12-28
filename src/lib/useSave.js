import { useMutation, useQueryClient } from '@tanstack/react-query'
import { showSuccess } from './dialogs'

// Attendance, home and history all depend on people and groups, so refresh everything.
export function useSave(mutationFn, message, close) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn,
        onSuccess: ({ queued }) => {
            queryClient.invalidateQueries()
            close?.()
            showSuccess(queued ? 'Saved on this phone' : message)
        },
    })
}
