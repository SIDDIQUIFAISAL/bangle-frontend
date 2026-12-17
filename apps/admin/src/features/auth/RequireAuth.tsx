import { Navigate, Outlet, useLocation } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { meQuery } from './auth'
import { FullPageError, FullPageLoader } from '@/components/full-page-state'

/** Shows the admin screens only to a signed-in admin; everyone else goes to /login. */
export function RequireAuth() {
  const location = useLocation()
  const { data: admin, isPending, error, refetch } = useQuery(meQuery)

  if (isPending) return <FullPageLoader />
  if (error) return <FullPageError message={error.message} onRetry={() => void refetch()} />
  if (!admin) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
