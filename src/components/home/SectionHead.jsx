import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Editorial section heading: a running number, a plain title and an optional
 * link on the right, sitting on a hairline rule.
 */
const SectionHead = ({ index, title, description, id, link, tone = 'light', children }) => {
  const dark = tone === 'dark'
  return (
    <div data-reveal className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-5 border-b ${dark ? 'border-paper/20' : 'border-rule'}`}>
      <div className="flex items-baseline gap-5">
        {index && (
          <span className={`font-sans text-xs tabular-nums ${dark ? 'text-paper/50' : 'text-muted'}`}>{index}</span>
        )}
        <div>
          <h2 id={id} className="font-serif text-3xl sm:text-4xl leading-tight">
            {title}
          </h2>
          {description && (
            <p className={`mt-2 max-w-xl font-sans text-base leading-relaxed ${dark ? 'text-paper/70' : 'text-ink/65'}`}>{description}</p>
          )}
        </div>
      </div>
      {(children || link) && (
      <div className={`flex items-center gap-x-8 ${children ? 'w-full md:w-auto' : ''}`}>
      {children}
      {link && (
        <Link
          to={link.href}
          className={`shrink-0 ml-auto inline-flex items-center h-10 font-sans text-sm underline underline-offset-4 decoration-1 ${
            dark ? 'decoration-paper/40 hover:decoration-paper' : 'decoration-ink/30 hover:decoration-ink'
          }`}
        >
          {link.label}
        </Link>
      )}
      </div>
      )}
    </div>
  )
}

export default SectionHead
