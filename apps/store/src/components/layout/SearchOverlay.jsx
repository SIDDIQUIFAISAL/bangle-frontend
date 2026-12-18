import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { formatPrice as price } from '../../utils/format'
import { useApiData } from '../../hooks/useApiData'
import { fetchProducts, productHref } from '../../services/catalog'

const DEPARTMENT_LABELS = { WOMEN: 'Women', MEN: 'Men', TOYS: 'Toys', JEWELRY: 'Jewelry', COLLECTIONS: 'Collections' }

const POPULAR = [
  { label: 'Silk sarees', q: 'saree' },
  { label: 'Lehengas', q: 'lehenga' },
  { label: 'Suits', q: 'suit' },
  { label: 'Jhumkas', q: 'jhumka' },
  { label: 'Wooden toys', q: 'wooden' },
  { label: 'Kundan', q: 'kundan' },
]

const DEPARTMENTS = [
  { label: 'Women', href: '/women' },
  { label: 'Men', href: '/men' },
  { label: 'Toys', href: '/toys' },
  { label: 'Jewelry', href: '/jewelry' },
]

const ENTER_MS = 420
const EXIT_MS = 260 // leaving is quicker than arriving

/**
 * Full-screen search overlay. The backdrop fades in, the panel glides down from the top,
 * and results update as you type. Esc, the close button or a click on the backdrop closes it.
 */
const SearchOverlay = ({ open, onClose }) => {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  // Mount → next frame show (enter animation). Hide → wait for exit animation → unmount.
  if (open && !mounted) setMounted(true)
  if (!open && shown) setShown(false)
  useEffect(() => {
    if (open) {
      const r = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(r)
    }
    const t = setTimeout(() => {
      setMounted(false)
      setQuery('')
    }, EXIT_MS)
    return () => clearTimeout(t)
  }, [open])

  // Focus, Esc to close, and lock page scroll while open.
  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement
    const t = setTimeout(() => inputRef.current?.focus(), 60)
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prevFocus?.focus?.()
    }
  }, [open, onClose])

  // The catalogue is fetched the first time search is opened, then kept for this visit
  const catalogue = useApiData((signal) => fetchProducts(undefined, { signal }), mounted ? 'all' : null)
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2 || !catalogue.data) return []
    return catalogue.data
      .map((p) => ({ ...p, dept: DEPARTMENT_LABELS[p.department] ?? '' }))
      .filter((p) => `${p.name} ${p.category} ${p.dept}`.toLowerCase().includes(q))
      .slice(0, 6)
  }, [query, catalogue.data])

  if (!mounted) return null
  const dur = shown ? ENTER_MS : EXIT_MS
  const ease = shown ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.4, 0, 1, 1)'
  const q = query.trim()

  // Portal to <body>: the sticky header's backdrop blur would otherwise trap this fixed layer inside it.
  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Search the store">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
        style={{ opacity: shown ? 1 : 0, transition: `opacity ${dur}ms ${ease}` }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative bg-paper rounded-b-3xl shadow-[0_30px_60px_-30px_rgba(23,20,18,0.45)] max-h-[85vh] overflow-y-auto"
        style={{
          transform: shown ? 'translateY(0)' : 'translateY(-24px)',
          opacity: shown ? 1 : 0,
          transition: `transform ${dur}ms ${ease}, opacity ${dur}ms ${ease}`,
        }}
      >
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-5 sm:pt-8 pb-8 sm:pb-10 font-sans">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-3 h-14 sm:h-16 pl-5 pr-2 rounded-full border border-ink/15 bg-secondary/60 focus-within:border-ink focus-within:bg-paper transition-colors"
          >
            <Search size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-ink/60" />
            <label htmlFor="overlay-search" className="sr-only">Search the store</label>
            <input
              ref={inputRef}
              id="overlay-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sarees, suits, jhumkas, wooden toys…"
              autoComplete="off"
              className="flex-1 min-w-0 bg-transparent outline-none text-base sm:text-xl placeholder:text-ink/40"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              <X size={20} strokeWidth={1.75} />
            </button>
          </form>

          <div className="mt-6 sm:mt-8" aria-live="polite">
            {q.length >= 2 ? (
              catalogue.error ? (
                <p className="text-base text-ink/70" role="alert">{catalogue.error.message}</p>
              ) : catalogue.loading ? (
                <p className="text-base text-ink/70">Searching…</p>
              ) : results.length > 0 ? (
                <>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">Products</p>
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.map((p, i) => (
                      <li key={p.id} className="animate-in fade-in slide-in-from-top" style={{ animationDelay: `${i * 35}ms` }}>
                        <Link
                          to={productHref(p)}
                          onClick={onClose}
                          className="group flex items-center gap-4 p-2 pr-4 rounded-2xl hover:bg-secondary transition-colors"
                        >
                          <span className="w-14 h-16 shrink-0 rounded-xl overflow-hidden bg-secondary">
                            <img src={p.image} alt="" className="w-full h-full object-cover" loading="lazy" />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-xs text-muted">{p.dept} · {p.category}</span>
                            <span className="block text-sm font-medium text-ink truncate">{p.name}</span>
                            <span className="block text-sm text-ink/75 tabular-nums">{price(p.price)}</span>
                          </span>
                          <ArrowUpRight size={16} aria-hidden="true" className="text-ink/40 group-hover:text-ink transition-colors" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-base text-ink/70">
                  No results for “{q}”. Try a simpler word like <button type="button" className="underline underline-offset-4 cursor-pointer" onClick={() => setQuery('saree')}>saree</button> or <button type="button" className="underline underline-offset-4 cursor-pointer" onClick={() => setQuery('toy')}>toy</button>.
                </p>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">Popular searches</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {POPULAR.map((s) => (
                      <li key={s.q}>
                        <button
                          type="button"
                          onClick={() => setQuery(s.q)}
                          className="h-10 px-4 rounded-full border border-ink/15 text-sm text-ink/80 hover:border-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                        >
                          {s.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">Shop by department</p>
                  <ul className="mt-3 space-y-1">
                    {DEPARTMENTS.map((d) => (
                      <li key={d.href}>
                        <Link to={d.href} onClick={onClose} className="group flex items-center justify-between py-1.5 text-lg text-ink">
                          {d.label}
                          <ArrowUpRight size={16} aria-hidden="true" className="text-ink/30 group-hover:text-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,translate]" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default SearchOverlay
