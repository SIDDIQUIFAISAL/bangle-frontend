import { Link, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon } from 'lucide-react'
import { customerQuery } from '@/features/people/people'
import { usePageTitle } from '@/layouts/page-title'
import { ApiError } from '@/lib/api'
import { formatDate, formatDateTime, formatPaise } from '@/lib/format'
import { LoadError } from '@/components/list-parts'
import { OrderStatusBadge } from '@/components/status-badge'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export function CustomerDetailPage() {
  const { id = '' } = useParams()
  const customer = useQuery(customerQuery(id))
  usePageTitle(customer.data?.name ?? 'Customer')

  if (customer.error instanceof ApiError && customer.error.status === 404) return <NotFoundPage />
  if (customer.error) return <LoadError what="this customer" error={customer.error} />
  if (!customer.data) return <Skeleton className="mx-auto h-96 max-w-5xl" />
  const c = customer.data

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-start gap-2">
        <Button variant="ghost" size="icon" asChild className="-ml-2">
          <Link to="/customers" aria-label="Back to customers">
            <ArrowLeftIcon />
          </Link>
        </Button>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-semibold tracking-tight">{c.name}</h2>
          <p className="text-sm text-muted-foreground">Customer since {formatDate(c.createdAt)}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
        <Card className="min-w-0 gap-0 pb-0">
          <CardHeader className="pb-4">
            <CardTitle>Orders</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="hidden pr-6 xl:table-cell">Placed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {c.orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="pl-6">
                      <Link to={`/orders/${o.id}`} className="font-medium hover:underline">
                        {o.number}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={o.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatPaise(o.total)}</TableCell>
                    <TableCell className="hidden pr-6 text-muted-foreground xl:table-cell">{formatDateTime(o.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <a href={`mailto:${c.email}`} className="block break-all hover:underline">
                {c.email}
              </a>
              {c.phone && (
                <a href={`tel:+91${c.phone}`} className="block text-muted-foreground hover:underline">
                  +91 {c.phone}
                </a>
              )}
              <p className="pt-1 text-muted-foreground">{c.hasAccount ? 'Has a store account' : 'Checked out as a guest'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Spent</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-2xl font-semibold tabular-nums">{formatPaise(c.totalSpent)}</p>
              <p className="text-sm text-muted-foreground">
                Across {c.orderCount} order{c.orderCount === 1 ? '' : 's'}, not counting cancelled or returned ones.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
