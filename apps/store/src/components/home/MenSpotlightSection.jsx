import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHead from './SectionHead'
import HomeProductCard, { HomeProductCardSkeleton } from './HomeProductCard'
import { menSpotlight as m } from '../../data/departmentsData'

// Men: dark band, short story on the left and a sideways-scrolling row of pieces.
const MenSpotlightSection = ({ products, loading }) => {
  const stripRef = useRef(null)

  const scrollStrip = (direction) => {
    const strip = stripRef.current
    if (!strip) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section className="bg-ink text-paper py-16 sm:py-24 overflow-hidden" aria-labelledby="men-spotlight-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead index="04" id="men-spotlight-heading" title={m.title} tone="dark" link={{ href: m.cta.href, label: 'All menswear' }} />

        <div data-reveal-stagger className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 flex flex-col">
            <p className="font-serif text-3xl sm:text-4xl leading-tight">{m.headline}</p>
            <p className="mt-5 font-sans text-base leading-relaxed text-paper/70 max-w-sm">{m.description}</p>

            <ul className="mt-8 border-t border-paper/20 font-sans text-sm" aria-label="Shop men by category">
              {m.links.map((l) => (
                <li key={l.name} className="border-b border-paper/20">
                  <Link to={l.href} className="flex items-center justify-between py-3.5 hover:text-[#E3A08F]">
                    {l.name}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden lg:flex items-center gap-2 mt-auto pt-10">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll men's products left"
                className="w-11 h-11 rounded-full border border-paper/30 flex items-center justify-center hover:bg-paper hover:text-ink transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll men's products right"
                className="w-11 h-11 rounded-full border border-paper/30 flex items-center justify-center hover:bg-paper hover:text-ink transition-colors cursor-pointer"
              >
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 -mr-4 sm:-mr-8">
            <ul
              ref={stripRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pr-4 sm:pr-8"
              aria-label="Men's pieces"
            >
              {loading
                ? [0, 1, 2].map((i) => (
                    <li key={i} className="snap-start shrink-0 w-[62%] sm:w-[40%] lg:w-[31%]">
                      <HomeProductCardSkeleton tone="dark" />
                    </li>
                  ))
                : (products ?? []).map((p) => (
                    <li key={p.id} className="snap-start shrink-0 w-[62%] sm:w-[40%] lg:w-[31%]">
                      <HomeProductCard product={p} tone="dark" />
                    </li>
                  ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MenSpotlightSection
