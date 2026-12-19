import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { LockIcon } from 'lucide-react'
import { can, type Permission } from '@maison-ora/shared'
import { meQuery } from './auth'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { usePageTitle } from '@/layouts/page-title'

/**
 * Shows the page only to roles that may use it. The API checks the same
 * permission on every request; this just avoids a page full of errors.
 */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { data: me } = useQuery(meQuery)
  if (me && can(me.role, permission)) return children
  return <NoAccess />
}

function NoAccess() {
  usePageTitle('No access')
  return (
    <Empty className="mx-auto mt-10 max-w-md border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <LockIcon />
        </EmptyMedia>
        <EmptyTitle>You don't have access to this page</EmptyTitle>
        <EmptyDescription>Ask the store owner if you need it.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="outline">
          <Link to="/">Go to the dashboard</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
