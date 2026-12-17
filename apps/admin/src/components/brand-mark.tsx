import { cn } from '@/lib/utils'

/** The Maison Ora wordmark, set like the store's header. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('font-semibold uppercase tracking-[0.22em]', className)}>
      Maison Ora
    </span>
  )
}
