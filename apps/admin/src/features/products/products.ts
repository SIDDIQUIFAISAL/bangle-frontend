import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Department, ProductInput, ProductStatus } from '@maison-ora/shared'
import { api } from '@/lib/api'

export interface Variant {
  id: string
  sku: string
  color: string
  colorHex: string | null
  size: string
  stock: number
  price: number | null
  isActive: boolean
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  department: Department
  category: { id: string; name: string } | null
  status: ProductStatus
  price: number
  compareAtPrice: number | null
  badge: string | null
  occasion: string | null
  images: { id: string; url: string; alt: string; position: number }[]
  variants: Variant[]
  totalStock: number
  hasOrders: boolean
  createdAt: string
  updatedAt: string
}

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  pageCount: number
}

export interface Category {
  id: string
  name: string
  slug: string
  department: Department
  description: string | null
  image: string | null
  sortOrder: number
  isActive: boolean
  productCount: number
}

export const productsKey = ['products'] as const

export const productListQuery = (params: Record<string, string>) =>
  queryOptions({
    queryKey: [...productsKey, 'list', params],
    queryFn: ({ signal }) => api<Page<Product>>(`/admin/products?${new URLSearchParams(params)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: [...productsKey, 'detail', id],
    queryFn: ({ signal }) => api<Product>(`/admin/products/${id}`, { signal }),
  })

export const categoriesQuery = queryOptions({
  queryKey: ['categories'],
  queryFn: ({ signal }) => api<{ items: Category[] }>('/admin/categories', { signal }).then((r) => r.items),
  staleTime: 60_000,
})

/** After any product change, refresh product lists, the dashboard and category counts. */
const useRefreshCatalog = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: productsKey }),
      queryClient.invalidateQueries({ queryKey: ['stats'] }),
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
    ])
}

export function useSaveProduct(id?: string) {
  const refresh = useRefreshCatalog()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ProductInput) =>
      id ? api<Product>(`/admin/products/${id}`, { method: 'PUT', body }) : api<Product>('/admin/products', { method: 'POST', body }),
    onSuccess: async (product) => {
      queryClient.setQueryData(productQuery(product.id).queryKey, product)
      await refresh()
    },
  })
}

export function useProductStatus() {
  const refresh = useRefreshCatalog()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) =>
      api<Product>(`/admin/products/${id}/status`, { method: 'PATCH', body: { status } }),
    onSuccess: refresh,
  })
}

export function useDeleteProduct() {
  const refresh = useRefreshCatalog()
  return useMutation({
    mutationFn: (id: string) => api<void>(`/admin/products/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

export async function uploadImage(file: File) {
  const body = new FormData()
  body.append('image', file)
  const base = `${import.meta.env.VITE_API_URL ?? ''}/api`
  const res = await fetch(`${base}/admin/uploads`, { method: 'POST', body, credentials: 'include' })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error?.message ?? 'The photo could not be uploaded.')
  return data as { url: string }
}
