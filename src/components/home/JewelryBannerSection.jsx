import React from 'react'
import OriginButton from '../common/OriginButton'
import { Link } from 'react-router-dom'
import { jewelryBanner as j } from '../../data/departmentsData'

// Jewelry: text on a solid madder panel beside the photograph. No gradient over the picture.
const JewelryBannerSection = () => {
  return (
    <section className="bg-paper px-4 sm:px-8 py-4" aria-labelledby="jewelry-banner-heading">
      <div data-reveal className="group max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 bg-madder text-paper rounded-3xl overflow-hidden">
        <div className="lg:col-span-5 order-2 lg:order-1 px-4 sm:px-8 lg:px-12 py-14 lg:py-20 flex flex-col justify-center">
          <p className="font-sans text-xs tabular-nums text-paper/60">06</p>
          <h2 id="jewelry-banner-heading" className="mt-4 font-serif text-4xl sm:text-5xl leading-tight">
            {j.title}
          </h2>
          <p className="mt-6 font-serif text-2xl leading-snug">{j.headline}</p>
          <p className="mt-4 font-sans text-base leading-relaxed text-paper/75 max-w-sm">{j.description}</p>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-sans text-sm" aria-label="Shop jewelry by category">
            {j.links.map((l) => (
              <li key={l.name}>
                <Link to={l.href} className="inline-block py-1 underline underline-offset-4 decoration-paper/40 hover:decoration-paper">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>

          <OriginButton as={Link} to={j.cta.href} variant="light" className="mt-10 self-start">
            Shop all jewelry
          </OriginButton>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 relative aspect-[4/3] lg:aspect-auto lg:min-h-[640px] overflow-hidden">
          <img src={j.image} alt={j.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
        </div>
      </div>
    </section>
  )
}

export default JewelryBannerSection
