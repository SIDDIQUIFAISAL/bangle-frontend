import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { toWishlistItem, useWishlist } from '../../context/wishlist'
import { discountPercent, formatPrice as price } from '../../utils/format'
import { productHref } from '../../services/catalog'

/** Product tile on department pages. The photo and name open the product page. */
const CatalogProductCard = ({ product, colorNames = {} }) => {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0])
  const { isSaved, toggleWishlistItem, openWishlist } = useWishlist()
  const isWishlisted = isSaved(product.slug)
  const discount = discountPercent(product.price, product.originalPrice)
  const href = productHref(product)

  const handleWishlistClick = () => {
    if (toggleWishlistItem(toWishlistItem(product))) openWishlist()
  }

  return (
    <article className="group relative flex flex-col h-full font-sans">
      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-secondary">
        <Link to={href} tabIndex={-1} aria-hidden="true">
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
          />
        </Link>
        {!product.inStock && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink/80 text-paper text-xs px-2.5 py-1">Sold out</span>
        )}
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-paper text-ink text-xs px-2.5 py-1">{product.badge}</span>
        )}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-1.5 right-1.5 w-10 h-10 rounded-full bg-paper/85 hover:bg-paper hover:scale-110 flex items-center justify-center text-ink cursor-pointer"
        >
          <Heart size={18} strokeWidth={1.5} className={`transition-[fill,color,scale] duration-300 ${isWishlisted ? 'fill-madder text-madder scale-110' : ''}`} />
        </button>
      </div>

      <div className="pt-2.5 flex flex-col flex-grow gap-1.5 text-sm">
        <div className="min-w-0">
          <p className="text-xs text-muted">{product.category}</p>
          <h3 className="mt-0.5 leading-snug text-ink line-clamp-2">
            <Link to={href} className="hover:underline underline-offset-2">{product.name}</Link>
          </h3>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="font-semibold">{price(product.price)}</span>
            {discount && (
              <>
                <span className="text-xs text-muted line-through">{price(product.originalPrice)}</span>
                <span className="text-xs text-madder">{discount}% off</span>
              </>
            )}
          </p>
        </div>

        {product.colors?.length > 1 && (
          <div className="flex items-center -ml-2" role="group" aria-label="Colours">
            {product.colors.map((hex) => {
              const active = selectedColor === hex
              const name = colorNames[hex] || 'Colour option'
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setSelectedColor(hex)}
                  aria-label={name}
                  aria-pressed={active}
                  title={name}
                  className="w-7 h-8 flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border ${active ? 'border-ink outline outline-1 outline-offset-2 outline-ink' : 'border-ink/20'}`}
                    style={{ background: hex }}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}

export default CatalogProductCard
