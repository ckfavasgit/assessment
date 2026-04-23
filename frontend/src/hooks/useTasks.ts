import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'

export type TasksResponse = {
  data: Array<{
    id: number
    title: string
    description: string | null
    status: string
    priority: string | null
    due_at: string | null
    project: { id: number; key: string; name: string } | null
    assignee: { id: number; name: string; email: string } | null
    reporter: { id: number; name: string; email: string } | null
  }>
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export function useTasks(
  filters: { status?: string; page: number; per_page: number },
  token: string | null,
) {
  return useQuery({
    queryKey: ['tasks', filters, token],
    enabled: Boolean(token),
    queryFn: async () => {
      const res = await apiClient(token ?? undefined).get('/tasks', { params: filters })
      return res.data as TasksResponse
    },
  })
}

