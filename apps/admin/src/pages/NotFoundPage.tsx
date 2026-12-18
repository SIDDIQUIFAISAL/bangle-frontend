import { Link } from 'react-router'
import { usePageTitle } from '@/layouts/page-title'
import { Button } from '@/components/ui/button'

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
