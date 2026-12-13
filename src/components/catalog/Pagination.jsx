import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Page numbers with ellipses: 1 … 4 5 6 … 12
const pageList = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['…', p] : [p]))
}

/**
 * Product pagination: "Showing 1–8 of 14", previous / next, and page numbers.
 */
const Pagination = ({ page, totalPages, totalItems, pageSize, onChange }) => {
  if (totalPages <= 1) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)
  const arrow =
    'w-11 h-11 rounded-full border border-ink/20 flex items-center justify-center text-ink hover:border-ink hover:bg-ink hover:text-paper disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors'

  return (
    <nav aria-label="Product pages" className="mt-12 pt-8 border-t border-rule flex flex-col sm:flex-row items-center justify-between gap-5 font-sans">
      <p className="text-sm text-muted tabular-nums" aria-live="polite">
        Showing <span className="text-ink font-medium">{from}–{to}</span> of {totalItems} products
      </p>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page" className={arrow}>
          <ChevronLeft size={18} strokeWidth={1.75} />
        </button>

        <ol className="flex items-center gap-1">
          {pageList(page, totalPages).map((p, i) =>
            p === '…' ? (
              <li key={`gap-${i}`} className="w-8 text-center text-muted" aria-hidden="true">…</li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => onChange(p)}
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={`Page ${p}`}
                  className={`w-11 h-11 rounded-full text-sm tabular-nums cursor-pointer transition-colors ${
                    p === page ? 'bg-ink text-paper' : 'text-ink/70 hover:bg-secondary hover:text-ink'
                  }`}
                >
                  {p}
                </button>
              </li>
            )
          )}
        </ol>

        <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Next page" className={arrow}>
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </div>
    </nav>
  )
}

export default Pagination
