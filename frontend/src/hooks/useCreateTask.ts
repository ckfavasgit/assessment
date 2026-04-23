import { useMutation } from '@tanstack/react-query'
import { apiClient } from '../api/client'

export function useCreateTask(token: string | null) {
  return useMutation({
    mutationFn: async (payload: { project_id: number; title: string; status?: string }) => {
      const res = await apiClient(token ?? undefined).post('/tasks', payload)
      return res.data
    },
  })
}

