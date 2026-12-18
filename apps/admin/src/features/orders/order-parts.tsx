import { formatPaise } from '@/lib/format'
import type { Order } from './orders'

/** Delivery address block, used on the order page and the invoice. */
export function OrderAddress({ order }: { order: Order }) {
  return (
    <address className="not-italic">
      {order.fullName}
      <br />
      {order.addressLine1}
      <br />
      {order.addressLine2 && (
        <>
          {order.addressLine2}
          <br />
        </>
      )}
      {order.city}, {order.state} {order.pin}
    </address>
  )
}

/** Money breakdown, used on the order page and the invoice. */
export function OrderTotals({ order }: { order: Order }) {
  const rows: [string, string][] = [['Subtotal', formatPaise(order.subtotal)]]
  if (order.discount > 0) rows.push(['Discount', `− ${formatPaise(order.discount)}`])
  if (order.giftWrapFee > 0) rows.push(['Gift wrap', formatPaise(order.giftWrapFee)])
  rows.push(['Delivery', order.deliveryFee > 0 ? formatPaise(order.deliveryFee) : 'Free'])

  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 pt-1 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPaise(order.total)}</dd>
      </div>
      <div className="flex justify-between gap-4 text-xs text-muted-foreground">
        <dt>Includes GST</dt>
        <dd className="tabular-nums">{formatPaise(order.taxIncluded)}</dd>
      </div>
    </dl>
  )
}
