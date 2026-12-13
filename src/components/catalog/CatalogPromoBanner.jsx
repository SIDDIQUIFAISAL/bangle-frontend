import React from 'react'

// Closing spread for a department page: two photographs and a short note. No gradients.
const CatalogPromoBanner = ({ promo }) => {
  if (!promo) return null
  return (
    <section className="bg-secondary border-t border-rule" aria-labelledby="promo-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end" data-reveal-stagger>
        <div className="lg:col-span-4">
          <h2 id="promo-heading" className="font-serif text-4xl sm:text-5xl leading-none">
            {promo.title}
          </h2>
          <p className="mt-5 font-sans text-base leading-relaxed text-ink/75 max-w-sm">{promo.description}</p>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 gap-4 sm:gap-6">
          <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-paper">
            <img src={promo.leftImage} alt={promo.leftAlt || ''} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-paper mt-12 sm:mt-20">
            <img src={promo.rightImage} alt={promo.rightAlt || ''} loading="lazy" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default CatalogPromoBanner
