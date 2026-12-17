import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AdminLoginInput, AdminRole } from '@maison-ora/shared'
import { api, isUnauthorized } from '@/lib/api'

export interface Admin {
  id: string
  email: string
  name: string
  role: AdminRole
  lastLoginAt: string | null
}

export const ME_KEY = ['me'] as const

/** The signed-in admin, or null when signed out. */
export const meQuery = queryOptions({
  queryKey: ME_KEY,
  queryFn: async ({ signal }) => {
    try {
      return (await api<{ admin: Admin }>('/admin/auth/me', { signal })).admin
    } catch (error) {
      if (isUnauthorized(error)) return null
      throw error
    }
  },
  staleTime: 5 * 60_000,
  retry: false,
})

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AdminLoginInput) => api<{ admin: Admin }>('/admin/auth/login', { method: 'POST', body: input }),
    onSuccess: ({ admin }) => queryClient.setQueryData(ME_KEY, admin),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api<void>('/admin/auth/logout', { method: 'POST' }),
    // Forget every cached screen so the next person sees nothing from this session.
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(ME_KEY, null)
    },
  })
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  OWNER: 'Owner',
  MANAGER: 'Manager',
  STAFF: 'Staff',
}
