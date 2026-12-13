import React from 'react'
import { Link } from 'react-router-dom'
import SectionHead from './SectionHead'
import { departments } from '../../data/departmentsData'

// An index of the four departments: picture, name, and a few plain-text shortcuts.
const ShopByDepartmentSection = () => {
  return (
    <section aria-labelledby="departments-heading" className="bg-paper py-16 sm:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead
          index="01"
          id="departments-heading"
          title="What are you shopping for today?"
          description="Clothes for her and for him, jewelry for every occasion, and toys for the little ones."
        />

        <ul data-reveal-stagger className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {departments.map((d) => (
            <li key={d.id} className="font-sans">
              <Link to={d.href} className="group block">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-secondary">
                  <img
                    src={d.image}
                    alt={d.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <h3 className="mt-4 font-serif text-2xl sm:text-3xl leading-none group-hover:underline underline-offset-[6px] decoration-1">
                  {d.name}
                </h3>
              </Link>
              <p className="mt-2 text-sm text-muted">{d.tagline}</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={`Popular in ${d.name}`}>
                {d.links.map((l) => (
                  <li key={l.name}>
                    <Link to={l.href} className="inline-block py-1 underline underline-offset-4 decoration-ink/25 hover:decoration-ink">
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ShopByDepartmentSection
