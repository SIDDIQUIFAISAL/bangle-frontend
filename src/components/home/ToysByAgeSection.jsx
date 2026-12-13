import React from 'react'
import { Link } from 'react-router-dom'
import SectionHead from './SectionHead'
import { toyAgeGroups } from '../../data/departmentsData'

// Toys by age: four columns divided by hairlines, the age set large like a chapter number.
const ToysByAgeSection = () => {
  return (
    <section className="bg-paper py-16 sm:py-24" aria-labelledby="toys-age-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead
          index="05"
          id="toys-age-heading"
          title="Find the right toy for their age"
          description="Tap an age and we’ll show toys that are safe, fun and just right for that stage."
          link={{ href: '/toys', label: 'All toys' }}
        />

        <ul data-reveal-stagger className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {toyAgeGroups.map((g) => (
            <li key={g.id}>
              <Link to={g.href} className="group flex flex-col h-full p-4 sm:p-6 rounded-2xl border border-rule bg-paper transition-[translate,box-shadow,background-color] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgba(23,20,18,0.25)] hover:bg-secondary">
                <p className="font-serif text-5xl sm:text-7xl leading-none tabular-nums">
                  {g.label}
                  <span className="ml-2 font-sans text-sm align-middle text-muted">{g.unit}</span>
                </p>
                <div className="mt-6 aspect-square rounded-xl overflow-hidden bg-secondary">
                  <img src={g.image} alt={g.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05]" />
                </div>
                <h3 className="mt-4 font-sans text-sm sm:text-base group-hover:underline underline-offset-4 decoration-1">{g.title}</h3>
                <p className="mt-0.5 font-sans text-sm text-muted">{g.note}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ToysByAgeSection
