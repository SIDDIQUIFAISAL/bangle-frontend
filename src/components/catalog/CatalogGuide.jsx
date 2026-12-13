import React from 'react'
import OriginButton from '../common/OriginButton'
import { Link } from 'react-router-dom'

/**
 * A short buying guide: photograph on one side, three numbered tips on the other.
 */
const CatalogGuide = ({ guide }) => {
  if (!guide) return null
  const { kicker, title, image, alt, tips = [], link } = guide

  return (
    <section className="bg-secondary py-16 sm:py-24" aria-labelledby="guide-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        <div data-reveal className="group lg:col-span-5 aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5] rounded-2xl overflow-hidden bg-paper">
          <img
            src={image}
            alt={alt}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
          />
        </div>

        <div className="lg:col-span-7">
          <div data-reveal>
            <p className="font-sans text-xs uppercase tracking-[0.18em] text-muted">{kicker}</p>
            <h2 id="guide-heading" className="mt-3 font-serif text-4xl sm:text-5xl leading-none">{title}</h2>
          </div>

          <ol data-reveal-stagger className="mt-8 border-t border-rule">
            {tips.map((tip, i) => (
              <li key={tip.title} className="grid grid-cols-[3rem_1fr] gap-4 py-5 border-b border-rule">
                <span className="font-serif text-3xl leading-none tabular-nums text-madder">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className="block font-sans text-lg font-semibold">{tip.title}</span>
                  <span className="mt-1 block font-sans text-base text-ink/75 leading-relaxed">{tip.text}</span>
                </span>
              </li>
            ))}
          </ol>

          {link && (
            <div data-reveal className="mt-8">
              <OriginButton as={Link} to={link.href} variant="solid">
                {link.label}
              </OriginButton>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default CatalogGuide
