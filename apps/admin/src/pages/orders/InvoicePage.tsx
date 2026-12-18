import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { PrinterIcon } from 'lucide-react'
import { orderQuery, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '@/features/orders/orders'
import { OrderAddress, OrderTotals } from '@/features/orders/order-parts'
import { usePageTitle } from '@/layouts/page-title'
import { formatDate, formatPaise } from '@/lib/format'
import { FullPageError, FullPageLoader } from '@/components/full-page-state'
import { Button } from '@/components/ui/button'

/** A plain, printable invoice. Opens in its own tab without the admin menu. */
export function InvoicePage() {
  const { id = '' } = useParams()
  const order = useQuery(orderQuery(id))
  usePageTitle(order.data ? `Invoice ${order.data.number}` : 'Invoice')

  if (order.error) return <FullPageError message={order.error.message} onRetry={() => void order.refetch()} />
  if (!order.data) return <FullPageLoader />
  const o = order.data

  return (
    <div className="min-h-svh bg-muted/40 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end px-4 print:hidden">
        <Button onClick={() => window.print()}>
          <PrinterIcon /> Print or save as PDF
        </Button>
      </div>
      <article className="mx-auto max-w-3xl space-y-8 bg-white p-6 shadow-sm sm:p-12 print:max-w-none print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold tracking-[0.25em]">MAISON ORA</p>
            <p className="text-sm text-muted-foreground">Tax invoice</p>
          </div>
          <dl className="text-sm sm:text-right">
            <dt className="text-muted-foreground">Order</dt>
            <dd className="font-medium">{o.number}</dd>
            <dt className="mt-1 text-muted-foreground">Date</dt>
            <dd>{formatDate(o.createdAt)}</dd>
          </dl>
        </header>

        <section className="grid gap-6 text-sm sm:grid-cols-2">
          <div>
            <h3 className="mb-1 font-medium">Deliver to</h3>
            <OrderAddress order={o} />
            <p className="mt-1 break-all text-muted-foreground">
              +91 {o.phone} · {o.email}
            </p>
          </div>
          <div className="sm:text-right">
            <h3 className="mb-1 font-medium">Payment</h3>
            <p>{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</p>
            <p className="text-muted-foreground">{PAYMENT_STATUS_LABELS[o.paymentStatus]}</p>
          </div>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 text-right font-medium">Qty</th>
              <th className="hidden py-2 text-right font-medium sm:table-cell">Price</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {o.items.map((item) => (
              <tr key={item.id} className="border-b align-top">
                <td className="py-2 pr-2">
                  {item.name}
                  <span className="block text-xs text-muted-foreground">
                    {item.color} · {item.size} · {item.sku}
                  </span>
                </td>
                <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                <td className="hidden py-2 text-right tabular-nums sm:table-cell">{formatPaise(item.unitPrice)}</td>
                <td className="py-2 text-right tabular-nums">{formatPaise(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs">
          <OrderTotals order={o} />
        </div>
        <p className="text-xs text-muted-foreground">Prices include GST. Thank you for shopping with Maison Ora.</p>
      </article>
    </div>
  )
}
