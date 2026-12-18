import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ReceiptTextIcon, SearchIcon, TriangleAlertIcon } from 'lucide-react'
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from '@maison-ora/shared'
import { orderListQuery, PAYMENT_METHOD_LABELS } from '@/features/orders/orders'
import { usePageTitle } from '@/layouts/page-title'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDateTime, formatPaise } from '@/lib/format'
import { ListPager } from '@/components/list-pager'
import { OrderStatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const ALL = 'all'

export function OrdersPage() {
  usePageTitle('Orders')
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const q = useDebouncedValue(search.trim())
  const status = params.get('status') ?? ALL

  const filters = {
    page: params.get('page') ?? '1',
    pageSize: '20',
    ...(q ? { q } : {}),
    ...(status !== ALL ? { status } : {}),
  }
  const list = useQuery(orderListQuery(filters))

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === ALL || value === '') next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: key !== 'page' })
  }
  // Keep the search text in the URL once typing settles.
  useEffect(() => {
    setParams(
      (prev) => {
        if (q === (prev.get('q') ?? '')) return prev
        const next = new URLSearchParams(prev)
        if (q) next.set('q', q)
        else next.delete('q')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }, [q, setParams])

  const counts = list.data?.statusCounts
  const allCount = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : undefined
  const filtered = !!q || status !== ALL

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Orders</h2>
        <p className="text-sm text-muted-foreground">Every order from the store, newest first.</p>
      </div>

      <div className="space-y-3">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <Tabs value={status} onValueChange={(value) => setParam('status', value)}>
            <TabsList>
              <TabsTrigger value={ALL}>All{allCount !== undefined && <Count n={allCount} />}</TabsTrigger>
              {ORDER_STATUSES.map((s) => (
                <TabsTrigger key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                  {counts && <Count n={counts[s]} />}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="relative max-w-md">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order number, name, email or phone"
            aria-label="Search orders"
            className="pl-8"
          />
        </div>
      </div>

      {list.error ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>Couldn't load orders</AlertTitle>
          <AlertDescription>{list.error.message}</AlertDescription>
        </Alert>
      ) : !list.data ? (
        <Skeleton className="h-96 w-full" />
      ) : list.data.items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><ReceiptTextIcon /></EmptyMedia>
            <EmptyTitle>{filtered ? 'No orders match' : 'No orders yet'}</EmptyTitle>
            <EmptyDescription>{filtered ? 'Try another search or status.' : 'Orders placed in the store will appear here.'}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Card className="gap-0 overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden xl:table-cell">Payment</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="hidden pr-4 lg:table-cell">Placed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.items.map((order) => (
                  <TableRow key={order.id} className="cursor-pointer" onClick={() => navigate(`/orders/${order.id}`)}>
                    <TableCell className="pl-4">
                      <Link to={`/orders/${order.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                        {order.number}
                      </Link>
                      <p className="text-xs text-muted-foreground">{order.itemCount} item{order.itemCount === 1 ? '' : 's'}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{order.fullName}</p>
                      <p className="text-xs text-muted-foreground">{order.city}</p>
                    </TableCell>
                    <TableCell><OrderStatusBadge status={order.status} /></TableCell>
                    <TableCell className="hidden text-muted-foreground xl:table-cell">
                      {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatPaise(order.total)}</TableCell>
                    <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">{formatDateTime(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <ListPager
            page={list.data.page}
            pageCount={list.data.pageCount}
            total={list.data.total}
            pageSize={list.data.pageSize}
            onPageChange={(page) => setParam('page', String(page))}
            noun="order"
          />
        </>
      )}
    </div>
  )
}

function Count({ n }: { n: number }) {
  return <span className="ml-1 rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">{n}</span>
}
