import { ORDER_STATUS_LABELS, type OrderStatus, type ProductStatus } from '@maison-ora/shared'
import { Badge } from '@/components/ui/badge'
import { PRODUCT_STATUS_LABELS } from '@/lib/format'

const VARIANT: Record<ProductStatus, 'default' | 'secondary' | 'outline'> = {
  ACTIVE: 'default',
  DRAFT: 'secondary',
  ARCHIVED: 'outline',
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return <Badge variant={VARIANT[status]}>{PRODUCT_STATUS_LABELS[status]}</Badge>
}

export function StockBadge({ stock, low = 5 }: { stock: number; low?: number }) {
  if (stock === 0) return <Badge variant="destructive">Sold out</Badge>
  if (stock <= low) return <Badge variant="secondary" className="tabular-nums">{stock} left</Badge>
  return <span className="tabular-nums">{stock}</span>
}

const ORDER_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  PLACED: 'default',
  CONFIRMED: 'secondary',
  PACKED: 'secondary',
  SHIPPED: 'secondary',
  DELIVERED: 'outline',
  CANCELLED: 'destructive',
  RETURNED: 'destructive',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={ORDER_VARIANT[status]}>{ORDER_STATUS_LABELS[status]}</Badge>
}
