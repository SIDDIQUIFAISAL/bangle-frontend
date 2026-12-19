import { Link } from 'react-router-dom'
import { productHref } from '../../services/catalog'
import { DEPARTMENT_LABEL } from '../../utils/homeProducts'
import { discountPercent, formatPrice } from '../../utils/format'

/**
 * Product card used across the home page; the whole card opens the product page.
 * `tone="dark"` is for dark backgrounds; `showDepartment` names the department.
 */
const HomeProductCard = ({ product, tone = 'light', showDepartment = false, className = '' }) => {
  const dark = tone === 'dark'
  const discount = discountPercent(product.price, product.originalPrice)
  const muted = dark ? 'text-paper/55' : 'text-muted'

  return (
    <Link
      to={productHref(product)}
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
            {showDepartment && DEPARTMENT_LABEL[product.department] ? `${DEPARTMENT_LABEL[product.department]}, ` : ''}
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

/** Grey stand-in shown while products load. */
export const HomeProductCardSkeleton = ({ tone = 'light', className = '' }) => (
  <div className={`motion-safe:animate-pulse ${className}`} aria-hidden="true">
    <div className={`aspect-[3/4] rounded-xl ${tone === 'dark' ? 'bg-paper/10' : 'bg-secondary'}`} />
    <div className={`mt-3 h-4 w-3/4 rounded ${tone === 'dark' ? 'bg-paper/10' : 'bg-secondary'}`} />
    <div className={`mt-2 h-3 w-1/2 rounded ${tone === 'dark' ? 'bg-paper/10' : 'bg-secondary'}`} />
  </div>
)

export default HomeProductCard
