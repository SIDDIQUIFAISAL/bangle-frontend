import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon, CircleIcon, PrinterIcon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ORDER_STATUS_LABELS, ORDER_TRANSITIONS, RESTOCKING_STATUSES, can, type OrderStatus } from '@maison-ora/shared'
import { meQuery } from '@/features/auth/auth'
import { orderQuery, useOrderStatus, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, type Order } from '@/features/orders/orders'
import { OrderAddress, OrderTotals } from '@/features/orders/order-parts'
import { usePageTitle } from '@/layouts/page-title'
import { ApiError } from '@/lib/api'
import { formatDateTime, formatPaise } from '@/lib/format'
import { OrderStatusBadge } from '@/components/status-badge'
import { NotFoundPage } from '@/pages/DashboardPage'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

/** Wording for the button that moves an order to each status. */
const ACTION_LABELS: Record<OrderStatus, string> = {
  PLACED: 'Mark placed',
  CONFIRMED: 'Confirm order',
  PACKED: 'Mark packed',
  SHIPPED: 'Mark shipped',
  DELIVERED: 'Mark delivered',
  CANCELLED: 'Cancel order',
  RETURNED: 'Mark returned',
}

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const order = useQuery(orderQuery(id))
  usePageTitle(order.data ? order.data.number : 'Order')

  if (order.error instanceof ApiError && order.error.status === 404) return <NotFoundPage />
  if (order.error) {
    return (
      <Alert variant="destructive" className="mx-auto max-w-5xl">
        <TriangleAlertIcon />
        <AlertTitle>Couldn't load this order</AlertTitle>
        <AlertDescription>{order.error.message}</AlertDescription>
      </Alert>
    )
  }
  if (!order.data) return <Skeleton className="mx-auto h-[32rem] max-w-5xl" />
  return <OrderView order={order.data} />
}

function OrderView({ order }: { order: Order }) {
  const { data: me } = useQuery(meQuery)
  const canWrite = !!me && can(me.role, 'orders:write')
  const [target, setTarget] = useState<OrderStatus | null>(null)
  const next = ORDER_TRANSITIONS[order.status]
  const forward = next.filter((s) => !RESTOCKING_STATUSES.includes(s))
  const undo = next.filter((s) => RESTOCKING_STATUSES.includes(s))

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size="icon" asChild className="-ml-2">
            <Link to="/orders" aria-label="Back to orders">
              <ArrowLeftIcon />
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-semibold tracking-tight">{order.number}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to={`/orders/${order.id}/invoice`} target="_blank">
              <PrinterIcon /> Invoice
            </Link>
          </Button>
          {canWrite &&
            undo.map((s) => (
              <Button key={s} variant="outline" onClick={() => setTarget(s)}>
                {ACTION_LABELS[s]}
              </Button>
            ))}
          {canWrite &&
            forward.map((s) => (
              <Button key={s} onClick={() => setTarget(s)}>
                {ACTION_LABELS[s]}
              </Button>
            ))}
        </div>
      </div>

      {order.paymentStatus === 'REFUND_DUE' && (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>Refund due</AlertTitle>
          <AlertDescription>
            This order was paid and then {order.status === 'RETURNED' ? 'returned' : 'cancelled'}. Refund {formatPaise(order.total)} to the
            customer.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  {item.image ? (
                    <img src={item.image} alt="" className="size-16 shrink-0 rounded-md border object-cover" />
                  ) : (
                    <div className="size-16 shrink-0 rounded-md border bg-muted" />
                  )}
                  <div className="min-w-0 flex-1">
                    {item.productId ? (
                      <Link to={`/products/${item.productId}`} className="font-medium hover:underline">
                        {item.name}
                      </Link>
                    ) : (
                      <p className="font-medium">{item.name}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {item.color} · {item.size} · {item.sku}
                    </p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {item.quantity} × {formatPaise(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-medium tabular-nums">{formatPaise(item.lineTotal)}</p>
                </div>
              ))}
              <Separator />
              <OrderTotals order={order} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>History</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {[...order.statusEvents].reverse().map((event) => (
                  <li key={event.id} className="flex gap-3">
                    <CircleIcon className="mt-1 size-3 shrink-0 fill-current text-muted-foreground" aria-hidden="true" />
                    <div className="text-sm">
                      <p className="font-medium">{ORDER_STATUS_LABELS[event.toStatus]}</p>
                      <p className="text-muted-foreground">
                        {formatDateTime(event.createdAt)}
                        {event.by ? ` · ${event.by}` : ''}
                      </p>
                      {event.note && <p className="mt-1 whitespace-pre-line">{event.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.fullName}</p>
              <a href={`mailto:${order.email}`} className="block break-all text-muted-foreground hover:underline">
                {order.email}
              </a>
              <a href={`tel:+91${order.phone}`} className="block text-muted-foreground hover:underline">
                +91 {order.phone}
              </a>
              {order.customer && order.customer.orderCount > 1 && (
                <Badge variant="secondary" className="mt-2">
                  {order.customer.orderCount} orders in total
                </Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <OrderAddress order={order} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>{PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
              <p className="text-muted-foreground">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</p>
            </CardContent>
          </Card>
          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Note from the customer</CardTitle>
              </CardHeader>
              <CardContent className="text-sm whitespace-pre-line">{order.notes}</CardContent>
            </Card>
          )}
        </div>
      </div>

      {target && <StatusDialog order={order} target={target} onClose={() => setTarget(null)} />}
    </div>
  )
}

function StatusDialog({ order, target, onClose }: { order: Order; target: OrderStatus; onClose: () => void }) {
  const [note, setNote] = useState('')
  const change = useOrderStatus(order.id)
  const restocks = RESTOCKING_STATUSES.includes(target)
  const units = order.items.reduce((sum, i) => sum + i.quantity, 0)

  const submit = () =>
    change.mutate(
      { status: target, note },
      {
        onSuccess: () => {
          toast.success(`${order.number} is now ${ORDER_STATUS_LABELS[target].toLowerCase()}.`)
          onClose()
        },
        onError: (error) => {
          toast.error(error.message)
          onClose()
        },
      },
    )

  return (
    <Dialog open onOpenChange={(open) => !open && !change.isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ACTION_LABELS[target]}?</DialogTitle>
          <DialogDescription>
            {order.number} will move from {ORDER_STATUS_LABELS[order.status].toLowerCase()} to {ORDER_STATUS_LABELS[target].toLowerCase()}.
            {restocks && ` ${units} item${units === 1 ? '' : 's'} will go back into stock. This can't be undone.`}
            {target === 'DELIVERED' && order.paymentMethod === 'COD' && ' The cash payment will be marked as received.'}
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="status-note">Note (optional)</FieldLabel>
          <Textarea
            id="status-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            placeholder={target === 'SHIPPED' ? 'Courier and tracking number' : restocks ? 'Reason' : ''}
          />
          <FieldDescription>Saved in the order history. Only the admin team sees it.</FieldDescription>
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={change.isPending}>
            Go back
          </Button>
          <Button variant={restocks ? 'destructive' : 'default'} onClick={submit} disabled={change.isPending}>
            {change.isPending && <Spinner />}
            {ACTION_LABELS[target]}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
