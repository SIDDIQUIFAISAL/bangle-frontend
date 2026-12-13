import React, { useState } from 'react'
import { Heart } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext'

const price = (v) => `₹${v.toLocaleString('en-IN')}`

const CatalogProductCard = ({ product, colorNames = {} }) => {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0])
  const { openWishlist } = useWishlist()
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : null

  const handleWishlistClick = () => {
    setIsWishlisted((v) => !v)
    openWishlist()
  }

  return (
    <article className="group relative flex flex-col h-full font-sans">
      <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
        />
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-paper text-ink text-xs px-2.5 py-1">{product.badge}</span>
        )}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={isWishlisted}
          aria-label={`Save ${product.name}`}
          className="absolute top-1.5 right-1.5 w-10 h-10 rounded-full bg-paper/85 hover:bg-paper hover:scale-110 flex items-center justify-center text-ink cursor-pointer"
        >
          <Heart size={18} strokeWidth={1.5} className={`transition-[fill,color,scale] duration-300 ${isWishlisted ? 'fill-madder text-madder scale-110' : ''}`} />
        </button>
      </div>

      <div className="pt-2.5 flex flex-col flex-grow gap-1.5 text-sm">
        <div className="min-w-0">
          <p className="text-xs text-muted">{product.category}</p>
          <h3 className="mt-0.5 leading-snug text-ink line-clamp-2">{product.name}</h3>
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
