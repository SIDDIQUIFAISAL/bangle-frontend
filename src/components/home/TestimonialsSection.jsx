import React from 'react'
import SectionHead from './SectionHead'

// Placeholder reviews, written the way customers actually write: short and specific.
const reviews = [
  {
    text: 'Ordered the navy suit for my brother’s wedding. Needed the trousers taken up a little, everything else fit straight out of the box.',
    name: 'Rohan S.',
    city: 'Pune',
    item: 'Navy Three-Piece Suit',
  },
  {
    text: 'The organza saree is lighter than it looks in the photos. Wore it for six hours and didn’t once want to take it off.',
    name: 'Meera K.',
    city: 'Mumbai',
    item: 'Embroidered Organza Saree',
  },
  {
    text: 'My daughter has played with the wooden train every day since her birthday. Paint hasn’t chipped yet, and she is not gentle with it.',
    name: 'Ishita D.',
    city: 'New Delhi',
    item: 'Wooden Train & Town Set',
  },
]

const TestimonialsSection = () => {
  return (
    <section className="bg-paper py-16 sm:py-24" aria-labelledby="reviews-heading">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SectionHead
          index="07"
          id="reviews-heading"
          title="What our customers say"
          description="Honest words from people who shopped with us for weddings, birthdays and everyday wear."
        />

        <ul data-reveal-stagger className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0">
          {reviews.map((r, i) => (
            <li key={r.name} className={`md:px-8 ${i === 0 ? 'md:pl-0' : 'md:border-l border-rule'}`}>
              <figure>
                <blockquote className="font-serif text-xl sm:text-2xl leading-snug">“{r.text}”</blockquote>
                <figcaption className="mt-6 font-sans text-sm">
                  {r.name}, {r.city}
                  <span className="block text-muted">Bought: {r.item}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default TestimonialsSection
