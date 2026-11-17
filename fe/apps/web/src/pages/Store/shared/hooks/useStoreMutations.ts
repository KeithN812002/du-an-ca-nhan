import { useMutation, useQueryClient } from '@tanstack/react-query'
import { storeKeys } from '../storeKeys'
import { cancelMyOrder, createOrder, enrollFreeCourse, setLessonCompleted } from '../services/storeService'

// Server errors are toasted centrally by the MutationCache in Providers; these hooks only
// refresh the customer data that the write affects.

export const useCreateOrder = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: createOrder,
        // A new order can also enrol the customer, so drop every customer query.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: storeKeys.my() }),
    })
}

export const useCancelOrder = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: cancelMyOrder,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: storeKeys.my() }),
    })
}

export const useEnrollFree = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: enrollFreeCourse,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: storeKeys.my() }),
    })
}

interface LessonCompletionVariables {
    courseId: string
    lessonId: string
    completed: boolean
}

export const useSetLessonCompleted = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ lessonId, completed }: LessonCompletionVariables) => setLessonCompleted(lessonId, completed),
        onSuccess: (_data, { courseId }) => queryClient.invalidateQueries({ queryKey: storeKeys.learn(courseId) }),
    })
}
