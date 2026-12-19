import { Link } from 'react-router-dom'
import SectionHead from './SectionHead'
import HomeProductCard, { HomeProductCardSkeleton } from './HomeProductCard'
import { womenFeature as f } from '../../data/departmentsData'

// Women: a magazine spread. Large photograph on one side, the story and two pieces on the other.
const WomenFeatureSection = ({ products, loading }) => {
  return (
    <section className="bg-secondary py-16 sm:py-24" aria-labelledby="women-feature-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead index="03" id="women-feature-heading" title={f.title} link={{ href: f.cta.href, label: 'All womenswear' }} />

        <div data-reveal-stagger className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="group lg:col-span-7 aspect-[4/5] rounded-2xl overflow-hidden bg-paper">
            <img src={f.image} alt={f.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <p className="font-serif text-3xl sm:text-4xl leading-tight">{f.headline}</p>
            <p className="mt-5 font-sans text-base leading-relaxed text-ink/75 max-w-md">{f.description}</p>

            <ul className="mt-8 border-t border-rule font-sans text-sm" aria-label="Shop women by category">
              {f.links.map((l) => (
                <li key={l.name} className="border-b border-rule">
                  <Link to={l.href} className="flex items-center justify-between py-3.5 hover:text-madder">
                    {l.name}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-10 grid grid-cols-2 gap-4 sm:gap-6">
              {loading
                ? [0, 1].map((i) => <HomeProductCardSkeleton key={i} />)
                : (products ?? []).map((p) => <HomeProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WomenFeatureSection
