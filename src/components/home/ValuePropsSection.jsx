import React from 'react'
import { Link } from 'react-router-dom'
import { Truck, Banknote, RotateCcw, MessageCircle, ArrowUpRight } from 'lucide-react'

// The store's promises: icon, short title and one line each, in a ruled row.
const promises = [
  { icon: Truck, title: 'Free delivery', text: 'On orders over ₹999, across India' },
  { icon: Banknote, title: 'Cash on delivery', text: 'Or pay by UPI, card or net banking' },
  { icon: RotateCcw, title: '7-day returns', text: 'Free pickup from your door' },
  { icon: MessageCircle, title: 'Need help?', text: 'Sizing, orders or gifts', href: '/contact' },
]

const ValuePropsSection = () => {
  return (
    <section className="bg-secondary border-b border-rule" aria-label="Shopping with us">
      <ul data-reveal-stagger className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4 font-sans">
        {promises.map(({ icon: Icon, title, text, href }, i) => {
          const body = (
            <>
              <span className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center bg-paper border border-rule text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-[15px] font-semibold text-ink">
                  {title}
                  {href && <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" className="text-muted group-hover:text-ink" />}
                </span>
                <span className="block mt-0.5 text-sm text-muted leading-snug">{text}</span>
              </span>
            </>
          )
          const cls = 'group flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 h-full px-4 sm:px-8 py-6 lg:py-7'
          return (
            <li
              key={title}
              className={`border-rule ${i % 2 === 1 ? 'border-l' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
            >
              {href ? (
                <Link to={href} className={`${cls} hover:bg-paper transition-colors`}>{body}</Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ValuePropsSection
