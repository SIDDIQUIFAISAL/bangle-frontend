import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { OrderStatus } from '@maison-ora/shared'
import { api } from '@/lib/api'
import type { Page } from '@/features/products/products'

export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUND_DUE' | 'REFUNDED'

export interface OrderSummary {
  id: string
  number: string
  status: OrderStatus
  paymentMethod: string
  paymentStatus: PaymentStatus
  fullName: string
  email: string
  city: string
  itemCount: number
  total: number
  createdAt: string
}

export interface OrderItem {
  id: string
  name: string
  sku: string
  color: string
  size: string
  image: string
  unitPrice: number
  compareAtPrice: number | null
  quantity: number
  lineTotal: number
  productId: string | null
}

export interface Order extends Omit<OrderSummary, 'itemCount'> {
  phone: string
  addressLine1: string
  addressLine2: string
  state: string
  pin: string
  notes: string
  subtotal: number
  discount: number
  giftWrapFee: number
  deliveryFee: number
  taxIncluded: number
  items: OrderItem[]
  statusEvents: { id: string; fromStatus: OrderStatus | null; toStatus: OrderStatus; note: string; by: string | null; createdAt: string }[]
  customer: { id: string; name: string; email: string; orderCount: number } | null
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = { COD: 'Cash on delivery', UPI: 'UPI', CARD: 'Card' }
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Not paid yet',
  PAID: 'Paid',
  REFUND_DUE: 'Refund due',
  REFUNDED: 'Refunded',
}

export const orderListQuery = (params: Record<string, string>) =>
  queryOptions({
    queryKey: ['orders', params],
    queryFn: ({ signal }) =>
      api<Page<OrderSummary> & { statusCounts: Record<OrderStatus, number> }>(`/admin/orders?${new URLSearchParams(params)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: ['orders', 'detail', id],
    queryFn: ({ signal }) => api<Order>(`/admin/orders/${id}`, { signal }),
  })

export function useOrderStatus(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { status: OrderStatus; note: string }) => api<Order>(`/admin/orders/${id}/status`, { method: 'POST', body }),
    onSuccess: (order) => {
      queryClient.setQueryData(orderQuery(id).queryKey, order)
      void queryClient.invalidateQueries({ queryKey: ['orders'], refetchType: 'active' })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    // Someone else may have changed it: show the latest state.
    onError: () => void queryClient.invalidateQueries({ queryKey: orderQuery(id).queryKey }),
  })
}
