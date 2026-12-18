import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { InboxIcon, MailIcon, MailOpenIcon, ReplyIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { can } from '@maison-ora/shared'
import { meQuery } from '@/features/auth/auth'
import { messageListQuery, useDeleteMessage, useMarkMessage, type ContactMessage } from '@/features/people/people'
import { usePageTitle } from '@/layouts/page-title'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyList, LoadError, PageHeader, SearchBox } from '@/components/list-parts'
import { ListPager } from '@/components/list-pager'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function MessagesPage() {
  usePageTitle('Messages')
  const { data: me } = useQuery(meQuery)
  const canDelete = !!me && can(me.role, 'messages:delete')
  const { params, search, setSearch, q, setParam, page } = useListParams()
  const filter = params.get('filter') ?? 'all'
  const list = useQuery(messageListQuery({ page, pageSize: '20', filter, ...(q ? { q } : {}) }))
  const mark = useMarkMessage()
  const remove = useDeleteMessage()
  const [deleting, setDeleting] = useState<ContactMessage | null>(null)

  const toggleRead = (m: ContactMessage) =>
    mark.mutate({ id: m.id, isRead: !m.isRead }, { onError: (e) => toast.error(e.message) })

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="Messages" description="What shoppers sent through the contact form." />
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={filter} onValueChange={(v) => setParam('filter', v)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {!!list.data?.unread && <Badge className="ml-1 h-5 min-w-5 px-1.5 tabular-nums">{list.data.unread}</Badge>}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchBox value={search} onChange={setSearch} placeholder="Name, email or words in the message" label="Search messages" />
      </div>

      {list.error ? (
        <LoadError what="messages" error={list.error} />
      ) : !list.data ? (
        <Skeleton className="h-96 w-full" />
      ) : list.data.items.length === 0 ? (
        <EmptyList
          icon={<InboxIcon />}
          title={q || filter === 'unread' ? 'Nothing here' : 'No messages yet'}
          description={q ? 'Try other words.' : filter === 'unread' ? "You've read every message." : 'Messages from the contact form will appear here.'}
        />
      ) : (
        <>
          <div className="space-y-3">
            {list.data.items.map((m) => (
              <Card key={m.id} className={cn('gap-0 py-4', !m.isRead && 'border-primary/40 bg-primary/[0.03]')}>
                <CardContent className="space-y-2 px-4 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium">
                        {!m.isRead && <span className="size-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                        <span className="truncate">{m.subject}</span>
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {m.fullName} · {m.email}
                        {m.phone && ` · ${m.phone}`}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <p className="text-sm whitespace-pre-line break-words">{m.message}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" asChild>
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>
                        <ReplyIcon /> Reply by email
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => toggleRead(m)} disabled={mark.isPending}>
                      {m.isRead ? <MailIcon /> : <MailOpenIcon />}
                      {m.isRead ? 'Mark unread' : 'Mark read'}
                    </Button>
                    {canDelete && (
                      <Button size="sm" variant="ghost" onClick={() => setDeleting(m)}>
                        <Trash2Icon /> Delete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <ListPager {...list.data} onPageChange={(p) => setParam('page', String(p))} noun="message" />
        </>
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this message?"
        description={`The message from ${deleting?.fullName ?? ''} will be gone for good.`}
        confirmLabel="Delete message"
        destructive
        pending={remove.isPending}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success('Message deleted.')
              setDeleting(null)
            },
            onError: (e) => {
              toast.error(e.message)
              setDeleting(null)
            },
          })
        }
      />
    </div>
  )
}
