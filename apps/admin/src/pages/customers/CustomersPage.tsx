import { Link, useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { DownloadIcon, UsersIcon } from 'lucide-react'
import { customerListQuery, csvUrl } from '@/features/people/people'
import { usePageTitle } from '@/layouts/page-title'
import { useListParams } from '@/hooks/use-list-params'
import { formatDate, formatPaise } from '@/lib/format'
import { EmptyList, LoadError, PageHeader, SearchBox } from '@/components/list-parts'
import { ListPager } from '@/components/list-pager'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export function CustomersPage() {
  usePageTitle('Customers')
  const navigate = useNavigate()
  const { search, setSearch, q, setParam, page } = useListParams()
  const list = useQuery(customerListQuery({ page, pageSize: '20', ...(q ? { q } : {}) }))

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Customers"
        description="Everyone who has ordered from the store."
        actions={
          <Button variant="outline" asChild>
            <a href={csvUrl('/admin/customers/export.csv')} download>
              <DownloadIcon /> Export CSV
            </a>
          </Button>
        }
      />
      <SearchBox value={search} onChange={setSearch} placeholder="Name, email or phone" label="Search customers" />

      {list.error ? (
        <LoadError what="customers" error={list.error} />
      ) : !list.data ? (
        <Skeleton className="h-96 w-full" />
      ) : list.data.items.length === 0 ? (
        <EmptyList
          icon={<UsersIcon />}
          title={q ? 'No customers match' : 'No customers yet'}
          description={q ? 'Try another name, email or phone.' : 'Customers appear here after their first order.'}
        />
      ) : (
        <>
          <Card className="gap-0 overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Customer</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Spent</TableHead>
                  <TableHead className="hidden pr-4 md:table-cell">Last order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.items.map((c) => (
                  <TableRow key={c.id} className="cursor-pointer" onClick={() => navigate(`/customers/${c.id}`)}>
                    <TableCell className="max-w-0 pl-4">
                      <Link to={`/customers/${c.id}`} className="block truncate font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                        {c.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.orderCount}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatPaise(c.totalSpent)}</TableCell>
                    <TableCell className="hidden pr-4 text-muted-foreground md:table-cell">{c.lastOrderAt ? formatDate(c.lastOrderAt) : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <ListPager {...list.data} onPageChange={(p) => setParam('page', String(p))} noun="customer" />
        </>
      )}
    </div>
  )
}
