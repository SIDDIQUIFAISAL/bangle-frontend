import { useRef, useState } from 'react'
import SectionHead from './SectionHead'
import HomeProductCard, { HomeProductCardSkeleton } from './HomeProductCard'

// One product grid with department tabs, instead of four rows that look the same.
const TrendingSection = ({ tabs, loading }) => {
  const [activeId, setActiveId] = useState('all')
  const tabRefs = useRef([])
  const trendingTabs = tabs ?? []
  const active = trendingTabs.find((t) => t.id === activeId) ?? trendingTabs[0]

  // Nothing to show (no products in stock, or they couldn't load): leave the section out
  if (!loading && !active) return null

  // Arrow keys move between tabs (standard tab-list behaviour)
  const onKeyDown = (e, index) => {
    const last = trendingTabs.length - 1
    let next = null
    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1
    if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = last
    if (next === null) return
    e.preventDefault()
    setActiveId(trendingTabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="bg-paper pb-16 sm:pb-24" aria-labelledby="trending-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead
          index="02"
          id="trending-heading"
          title="Just arrived"
          description="Our newest pieces. Pick a department to see only what you need."
          link={active?.href ? { href: active.href, label: `All ${active.label.toLowerCase()}` } : null}
        >
          <div
            role="tablist"
            aria-label="Filter new products by department"
            className="min-w-0 flex-1 md:flex-none flex items-center gap-6 overflow-x-auto no-scrollbar font-sans text-sm"
          >
            {trendingTabs.map((tab, index) => {
              const selected = tab.id === active.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => (tabRefs.current[index] = el)}
                  role="tab"
                  type="button"
                  id={`trending-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls="trending-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(tab.id)}
                  onKeyDown={(e) => onKeyDown(e, index)}
                  className={`shrink-0 h-10 inline-flex items-center border-b transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    selected ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </SectionHead>

        <div
          id="trending-panel"
          role="tabpanel"
          aria-labelledby={active ? `trending-tab-${active.id}` : undefined}
          aria-busy={loading || undefined}
          data-reveal-stagger
          className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10"
        >
          {active
            ? active.products.map((product) => (
                <HomeProductCard key={product.id} product={product} showDepartment={active.id === 'all'} />
              ))
            : Array.from({ length: 4 }, (_, i) => <HomeProductCardSkeleton key={i} />)}
        </div>
      </div>
    </section>
  )
}

export default TrendingSection
