import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DownloadIcon, MailXIcon, NewspaperIcon } from 'lucide-react'
import { toast } from 'sonner'
import { can } from '@maison-ora/shared'
import { meQuery } from '@/features/auth/auth'
import { csvUrl, subscriberListQuery, useUnsubscribe, type Subscriber } from '@/features/people/people'
import { usePageTitle } from '@/layouts/page-title'
import { useListParams } from '@/hooks/use-list-params'
import { formatDate } from '@/lib/format'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyList, LoadError, PageHeader, SearchBox } from '@/components/list-parts'
import { ListPager } from '@/components/list-pager'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function SubscribersPage() {
  usePageTitle('Newsletter')
  const { data: me } = useQuery(meQuery)
  const canWrite = !!me && can(me.role, 'customers:write')
  const { params, search, setSearch, q, setParam, page } = useListParams()
  const filter = params.get('filter') ?? 'subscribed'
  const list = useQuery(subscriberListQuery({ page, pageSize: '20', filter, ...(q ? { q } : {}) }))
  const unsubscribe = useUnsubscribe()
  const [removing, setRemoving] = useState<Subscriber | null>(null)

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title="Newsletter"
        description={
          list.data
            ? `${list.data.subscribed.toLocaleString('en-IN')} ${list.data.subscribed === 1 ? 'person gets' : 'people get'} the newsletter.`
            : 'People who signed up in the store.'
        }
        actions={
          <Button variant="outline" asChild>
            <a href={csvUrl('/admin/subscribers/export.csv')} download>
              <DownloadIcon /> Export CSV
            </a>
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={filter} onValueChange={(v) => setParam('filter', v === 'subscribed' ? '' : v)}>
          <TabsList>
            <TabsTrigger value="subscribed">Subscribed</TabsTrigger>
            <TabsTrigger value="unsubscribed">Unsubscribed</TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchBox value={search} onChange={setSearch} placeholder="Email" label="Search subscribers" />
      </div>

      {list.error ? (
        <LoadError what="subscribers" error={list.error} />
      ) : !list.data ? (
        <Skeleton className="h-80 w-full" />
      ) : list.data.items.length === 0 ? (
        <EmptyList
          icon={<NewspaperIcon />}
          title={q ? 'No emails match' : filter === 'subscribed' ? 'No subscribers yet' : 'Nobody has unsubscribed'}
          description={q ? 'Try another email.' : 'Sign-ups from the store newsletter form appear here.'}
        />
      ) : (
        <>
          <Card className="gap-0 overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Email</TableHead>
                  <TableHead className="hidden sm:table-cell">{filter === 'subscribed' ? 'Signed up' : 'Left on'}</TableHead>
                  <TableHead className="w-12 pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.items.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="max-w-0 truncate pl-4 font-medium">{s.email}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(s.unsubscribedAt ?? s.createdAt)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      {canWrite && !s.unsubscribedAt && (
                        <Button variant="ghost" size="icon-sm" onClick={() => setRemoving(s)} aria-label={`Unsubscribe ${s.email}`}>
                          <MailXIcon />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <ListPager {...list.data} onPageChange={(p) => setParam('page', String(p))} noun="subscriber" />
        </>
      )}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Unsubscribe this person?"
        description={`${removing?.email ?? ''} will stop getting the newsletter. They can sign up again from the store.`}
        confirmLabel="Unsubscribe"
        destructive
        pending={unsubscribe.isPending}
        onConfirm={() =>
          removing &&
          unsubscribe.mutate(removing.id, {
            onSuccess: () => {
              toast.success(`${removing.email} was unsubscribed.`)
              setRemoving(null)
            },
            onError: (e) => {
              toast.error(e.message)
              setRemoving(null)
            },
          })
        }
      />
    </div>
  )
}
