import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { AdminRole, OrderStatus } from '@maison-ora/shared'
import { api, apiUrl } from '@/lib/api'
import type { Page } from '@/features/products/products'

// ───────────── Customers ─────────────

export interface CustomerSummary {
  id: string
  name: string
  email: string
  phone: string | null
  createdAt: string
  hasAccount: boolean
  orderCount: number
  totalSpent: number
  lastOrderAt: string | null
}

export interface CustomerDetail extends Omit<CustomerSummary, 'lastOrderAt'> {
  orders: { id: string; number: string; status: OrderStatus; total: number; createdAt: string; city: string; state: string }[]
}

export const customerListQuery = (params: Record<string, string>) =>
  queryOptions({
    queryKey: ['customers', params],
    queryFn: ({ signal }) => api<Page<CustomerSummary>>(`/admin/customers?${new URLSearchParams(params)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const customerQuery = (id: string) =>
  queryOptions({
    queryKey: ['customers', 'detail', id],
    queryFn: ({ signal }) => api<CustomerDetail>(`/admin/customers/${id}`, { signal }),
  })

// ───────────── Messages ─────────────

export interface ContactMessage {
  id: string
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  isRead: boolean
  createdAt: string
}

export const messageListQuery = (params: Record<string, string>) =>
  queryOptions({
    queryKey: ['messages', params],
    queryFn: ({ signal }) => api<Page<ContactMessage> & { unread: number }>(`/admin/messages?${new URLSearchParams(params)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export function useMarkMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isRead }: { id: string; isRead: boolean }) =>
      api<ContactMessage>(`/admin/messages/${id}`, { method: 'PATCH', body: { isRead } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['messages'] })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeleteMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<void>(`/admin/messages/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['messages'] })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

// ───────────── Newsletter ─────────────

export interface Subscriber {
  id: string
  email: string
  createdAt: string
  unsubscribedAt: string | null
}

export const subscriberListQuery = (params: Record<string, string>) =>
  queryOptions({
    queryKey: ['subscribers', params],
    queryFn: ({ signal }) => api<Page<Subscriber> & { subscribed: number }>(`/admin/subscribers?${new URLSearchParams(params)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export function useUnsubscribe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<Subscriber>(`/admin/subscribers/${id}/unsubscribe`, { method: 'POST' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['subscribers'] }),
  })
}

// ───────────── Staff ─────────────

export interface StaffAccount {
  id: string
  email: string
  name: string
  role: AdminRole
  isActive: boolean
  isLocked: boolean
  lastLoginAt: string | null
  createdAt: string
}

export const staffQuery = queryOptions({
  queryKey: ['staff'],
  queryFn: ({ signal }) => api<StaffAccount[]>('/admin/admins', { signal }),
})

export function useStaffMutation<TBody>(request: (body: TBody) => Promise<StaffAccount>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: request, onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['staff'] }) })
}

// ───────────── Sales chart ─────────────

export const salesQuery = (days: number) =>
  queryOptions({
    queryKey: ['stats', 'sales', days],
    queryFn: ({ signal }) => api<{ days: { date: string; orders: number; revenue: number }[] }>(`/admin/stats/sales?days=${days}`, { signal }),
    refetchInterval: 60_000,
  })

/** Address of a CSV download; the login cookie goes with it. */
export const csvUrl = apiUrl
