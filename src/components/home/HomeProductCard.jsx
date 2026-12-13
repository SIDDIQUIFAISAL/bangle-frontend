import React from 'react'
import { Link } from 'react-router-dom'
import { filterHref } from '../../hooks/useUrlFilter'

const formatPrice = (value) => `₹${value.toLocaleString('en-IN')}`

/**
 * Product card used across the home page. The whole card links to the product's
 * department with its category pre-selected (there are no product pages yet).
 * `tone="dark"` is for dark backgrounds; `showDepartment` names the department.
 */
const HomeProductCard = ({ product, tone = 'light', showDepartment = false, className = '' }) => {
  const dark = tone === 'dark'
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : null
  const href = product.href ? filterHref(product.href, 'category', product.category) : '#'
  const muted = dark ? 'text-paper/55' : 'text-muted'

  return (
    <Link
      to={href}
      className={`group relative block font-sans focus-visible:outline-1 focus-visible:outline-offset-4 ${
        dark ? 'focus-visible:outline-paper' : 'focus-visible:outline-ink'
      } ${className}`}
    >
      <div className={`relative aspect-[3/4] rounded-xl overflow-hidden ${dark ? 'bg-paper/10' : 'bg-secondary'}`}>
        <img
          src={product.image}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="pt-3 flex items-start justify-between gap-3 text-sm">
        <div className="min-w-0">
          <h3 className={`leading-snug ${dark ? 'text-paper' : 'text-ink'} group-hover:underline underline-offset-4 decoration-1`}>
            {product.name}
          </h3>
          <p className={`mt-0.5 ${muted}`}>
            {showDepartment && product.department ? `${product.department}, ` : ''}
            {product.category}
          </p>
        </div>
        <p className="text-right whitespace-nowrap tabular-nums">
          <span className={dark ? 'text-paper' : 'text-ink'}>{formatPrice(product.price)}</span>
          {discount && (
            <span className={`block text-xs ${dark ? 'text-[#E3A08F]' : 'text-madder'}`}>
              <span className="sr-only">Reduced from {formatPrice(product.originalPrice)}, </span>
              {discount}% off
            </span>
          )}
        </p>
      </div>
    </Link>
  )
}

export default HomeProductCard
