import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangleIcon, BoxesIcon, InboxIcon, PackageIcon, RefreshCwIcon, ShoppingBagIcon } from 'lucide-react'
import { formatPaise } from '@maison-ora/shared'
import { api } from '@/lib/api'
import { meQuery } from '@/features/auth/auth'
import { usePageTitle } from '@/layouts/page-title'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

interface Overview {
  products: {
    total: number
    byStatus: { DRAFT: number; ACTIVE: number; ARCHIVED: number }
    stockUnits: number
    lowStockVariants: number
    outOfStockVariants: number
    lowStockThreshold: number
  }
  orders: { today: number; revenueToday: number; pending: number }
  messages: { unread: number }
  lowStockItems: {
    variantId: string
    name: string
    department: string
    image: string | null
    sku: string
    color: string
    size: string
    stock: number
  }[]
}

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

const number = (value: number) => value.toLocaleString('en-IN')
const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase()

export function DashboardPage() {
  usePageTitle('Dashboard')
  const { data: admin } = useQuery(meQuery)
  const overview = useQuery({
    queryKey: ['stats', 'overview'],
    queryFn: ({ signal }) => api<Overview>('/admin/stats/overview', { signal }),
    refetchInterval: 60_000,
  })

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {greeting()}, {admin?.name.split(' ')[0]}
          </h2>
          <p className="text-sm text-muted-foreground">Here's how the store looks right now.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void overview.refetch()} disabled={overview.isFetching}>
          <RefreshCwIcon className={overview.isFetching ? 'animate-spin' : undefined} />
          Refresh
        </Button>
      </div>

      {overview.error ? (
        <Alert variant="destructive">
          <AlertTriangleIcon />
          <AlertTitle>Couldn't load the dashboard</AlertTitle>
          <AlertDescription>{overview.error.message}</AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={ShoppingBagIcon}
              label="Orders today"
              value={overview.data && number(overview.data.orders.today)}
              hint={overview.data && `${formatPaise(overview.data.orders.revenueToday)} in sales`}
            />
            <StatCard
              icon={PackageIcon}
              label="Orders to handle"
              value={overview.data && number(overview.data.orders.pending)}
              hint="Placed, confirmed or packed"
            />
            <StatCard
              icon={BoxesIcon}
              label="Products in store"
              value={overview.data && number(overview.data.products.byStatus.ACTIVE)}
              hint={
                overview.data &&
                `${number(overview.data.products.byStatus.DRAFT)} draft · ${number(overview.data.products.byStatus.ARCHIVED)} archived · ${number(overview.data.products.stockUnits)} units`
              }
            />
            <StatCard
              icon={InboxIcon}
              label="Unread messages"
              value={overview.data && number(overview.data.messages.unread)}
              hint="From the contact form"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Low stock</CardTitle>
              <CardDescription>
                {overview.data
                  ? `${overview.data.products.lowStockVariants} item${overview.data.products.lowStockVariants === 1 ? '' : 's'} with ${overview.data.products.lowStockThreshold} or fewer left, ${overview.data.products.outOfStockVariants} sold out. Only products live in the store are counted.`
                  : 'Checking stock…'}
              </CardDescription>
              {overview.data && overview.data.products.outOfStockVariants > 0 && (
                <CardAction>
                  <Badge variant="destructive">{overview.data.products.outOfStockVariants} sold out</Badge>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="px-0">
              <LowStockTable items={overview.data?.lowStockItems} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof BoxesIcon
  label: string
  value: string | undefined
  hint: string | undefined
}) {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1">
        {value === undefined ? <Skeleton className="h-8 w-16" /> : <p className="text-3xl font-semibold tabular-nums">{value}</p>}
        {hint === undefined ? <Skeleton className="h-4 w-32" /> : <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

function LowStockTable({ items }: { items: Overview['lowStockItems'] | undefined }) {
  if (items && items.length === 0) {
    return <p className="px-6 py-8 text-center text-sm text-muted-foreground">Every live product has plenty of stock.</p>
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-6">Product</TableHead>
          <TableHead className="hidden sm:table-cell">SKU</TableHead>
          <TableHead className="hidden md:table-cell">Variant</TableHead>
          <TableHead className="pr-6 text-right">In stock</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items
          ? items.map((item) => (
              <TableRow key={item.variantId}>
                <TableCell className="pl-6">
                  <div className="flex items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt="" className="size-10 shrink-0 rounded-md object-cover" loading="lazy" />
                    ) : (
                      <span className="size-10 shrink-0 rounded-md bg-muted" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{titleCase(item.department)}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden font-mono text-xs sm:table-cell">{item.sku}</TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {item.color} · {item.size}
                </TableCell>
                <TableCell className="pr-6 text-right">
                  {item.stock === 0 ? (
                    <Badge variant="destructive">Sold out</Badge>
                  ) : (
                    <Badge variant="secondary" className="tabular-nums">
                      {item.stock} left
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))
          : Array.from({ length: 4 }, (_, i) => (
              <TableRow key={i}>
                <TableCell className="pl-6" colSpan={4}>
                  <Skeleton className="h-10 w-full" />
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  )
}

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
      <h2 className="text-xl font-semibold">This page doesn't exist</h2>
      <p className="text-sm text-muted-foreground">The link may be old, or the section hasn't been built yet.</p>
      <Button asChild>
        <Link to="/">Back to the dashboard</Link>
      </Button>
    </div>
  )
}
