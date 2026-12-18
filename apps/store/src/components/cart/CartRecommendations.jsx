import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import OriginButton from '../common/OriginButton'
import { useCart } from '../../context/cart'
import { toWishlistItem, useWishlist } from '../../context/wishlist'
import { formatPrice } from '../../utils/format'
import { useApiData } from '../../hooks/useApiData'
import { fetchProducts, inStockVariants, productHref } from '../../services/catalog'

const SHOWN = 4

/** Up to four products that aren't in the bag yet, from the departments the shopper is buying from first. */
const pickRecommendations = (products, items) => {
  const inBag = new Set(items.map((i) => i.productId))
  const departments = new Set(products.filter((p) => inBag.has(p.id)).map((p) => p.department))
  return products
    .filter((p) => !inBag.has(p.id) && inStockVariants(p).length > 0)
    .sort((a, b) => departments.has(b.department) - departments.has(a.department))
    .slice(0, SHOWN)
}

const CartRecommendations = () => {
  const { items, addItem } = useCart()
  const { isSaved, toggleWishlistItem } = useWishlist()
  const { data: products } = useApiData((signal) => fetchProducts(undefined, { signal }), 'all')
  const recommendations = useMemo(() => (products ? pickRecommendations(products, items) : []), [products, items])

  // Nothing to suggest (or the store can't be reached): leave the section out rather than show an empty shelf
  if (recommendations.length === 0) return null

  return (
    <section className="bg-primary py-12 sm:py-16 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mb-8 pb-4 border-b border-stone-200">
          <div>
            <span className="text-[11px] font-sans uppercase tracking-[0.25em] text-[#B58A5A] font-semibold block mb-1">
              YOU MAY ALSO LIKE
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-tertiary font-light">
              Complete Your Look
            </h2>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {recommendations.map((product) => {
            const isWishlisted = isSaved(product.slug)
            const options = inStockVariants(product)
            // One option goes straight into the bag; a choice of colour or size opens the product page
            const action =
              options.length === 1
                ? { onClick: () => addItem(product, options[0]), children: 'Add to cart' }
                : { as: Link, to: productHref(product), children: 'Choose options' }
            return (
              <div key={product.id} className="group flex flex-col justify-between space-y-3 font-sans">
                
                {/* Image Container */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3EFE9] rounded-xl">
                  <button
                    type="button"
                    onClick={() => toggleWishlistItem(toWishlistItem(product))}
                    aria-pressed={isWishlisted}
                    aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                    className="absolute top-1.5 right-1.5 z-10 w-10 h-10 rounded-full bg-paper/85 hover:bg-paper hover:scale-110 flex items-center justify-center text-ink transition-all cursor-pointer"
                  >
                    <Heart
                      size={18}
                      strokeWidth={1.5}
                      className={`transition-[fill,color,scale] duration-300 ${isWishlisted ? 'fill-madder text-madder scale-110' : ''}`}
                    />
                  </button>

                  <Link to={productHref(product)} tabIndex={-1} aria-hidden="true">
                    <img
                      src={product.image}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
                    />
                  </Link>
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <h3 className="font-serif text-sm sm:text-base text-tertiary font-normal group-hover:text-[#B58A5A] transition-colors leading-snug">
                    <Link to={productHref(product)}>{product.name}</Link>
                  </h3>

                  <div className="flex items-center justify-between gap-3 font-sans text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-tertiary">
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-stone-400 line-through text-xs font-light">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    {/* Large screens: Add to cart sits opposite the price */}
                    <div className="hidden lg:block flex-shrink-0">
                      <OriginButton variant="outline" size="sm" className="h-9 px-4 text-xs" {...action} />
                    </div>
                  </div>

                  {/* Color dots */}
                  {product.colors && (
                    <div className="flex items-center gap-1.5 pt-1">
                      {product.colors.map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-3 h-3 rounded-full border border-stone-300"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Smaller screens: full-width Add to cart below the details */}
                <div className="lg:hidden">
                  <OriginButton variant="outline" size="sm" className="w-full" {...action} />
                </div>

              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default CartRecommendations
