import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Heart, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import TopBar from '../components/layout/TopBar'
import NavBar from '../components/layout/NavBar'
import Footer from '../components/layout/Footer'
import OriginButton from '../components/common/OriginButton'
import { useCart } from '../context/cart'
import { toWishlistItem, useWishlist } from '../context/wishlist'
import { useApiData } from '../hooks/useApiData'
import { fetchProduct } from '../services/catalog'
import { discountPercent, formatPrice } from '../utils/format'
import { maxQuantityFor } from '../utils/cart'

const DEPARTMENT_LINKS = {
  WOMEN: { label: 'Women', href: '/women' },
  MEN: { label: 'Men', href: '/men' },
  TOYS: { label: 'Toys', href: '/toys' },
  JEWELRY: { label: 'Jewelry', href: '/jewelry' },
  COLLECTIONS: { label: 'Collections', href: '/collections' },
}

const LOW_STOCK = 3

/** First colour that still has something in stock, so the page opens on a choice that can be bought. */
const firstAvailableColor = (product) =>
  (product.variants.find((v) => v.stock > 0) ?? product.variants[0])?.color ?? null

const ProductPage = () => {
  const { slug } = useParams()
  const { data: product, error, loading, retry } = useApiData((signal) => fetchProduct(slug, { signal }), slug)

  // Name the tab after the product, and put the site's own title back on leaving
  useEffect(() => {
    if (!product) return undefined
    const siteTitle = document.title
    document.title = `${product.name} · Maison Ora`
    return () => {
      document.title = siteTitle
    }
  }, [product])

  let content
  if (loading) content = <ProductSkeleton />
  else if (error?.status === 404) content = <Unavailable />
  else if (error) content = <LoadFailed message={error.message} onRetry={retry} />
  else content = <ProductDetails key={product.id} product={product} />

  return (
    <div className="min-h-screen flex flex-col bg-primary font-sans antialiased text-tertiary">
      <TopBar />
      <NavBar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">{content}</main>
      <Footer />
    </div>
  )
}

const ProductDetails = ({ product }) => {
  const { addItem, items } = useCart()
  const { isSaved, toggleWishlistItem, openWishlist } = useWishlist()
  const [imageIndex, setImageIndex] = useState(0)
  const [color, setColor] = useState(() => firstAvailableColor(product))
  const [size, setSize] = useState(() => (product.sizes.length === 1 ? product.sizes[0] : null))
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState(null) // { type: 'added' | 'limit', text }

  const department = DEPARTMENT_LINKS[product.department]
  const saved = isSaved(product.slug)
  const variant = product.variants.find((v) => v.color === color && v.size === size) ?? null
  const price = variant?.price ?? product.price
  const discount = discountPercent(price, product.originalPrice)
  const inBag = variant ? items.find((i) => i.variantId === variant.id)?.quantity ?? 0 : 0
  const canAdd = variant ? Math.max(0, maxQuantityFor(variant.stock) - inBag) : 0
  const images = product.images.length ? product.images : [{ url: product.image, alt: product.name }]

  // Stock for each size in the chosen colour
  const sizeStock = useMemo(
    () => Object.fromEntries(product.sizes.map((s) => [s, product.variants.find((v) => v.color === color && v.size === s)?.stock ?? null])),
    [product, color]
  )
  const colorHasStock = (name) => product.variants.some((v) => v.color === name && v.stock > 0)

  const chooseColor = (name) => {
    setColor(name)
    setStatus(null)
    setQuantity(1)
    // Keep the size only if this colour comes in it
    if (size && !product.variants.some((v) => v.color === name && v.size === size)) setSize(product.sizes.length === 1 ? size : null)
  }

  const chooseSize = (s) => {
    setSize(s)
    setStatus(null)
    setQuantity(1)
  }

  const handleAdd = () => {
    if (!variant) return
    const added = addItem(product, variant, Math.min(quantity, canAdd))
    setQuantity(1)
    setStatus(
      added
        ? { type: 'added', text: `${added} added to your bag.` }
        : { type: 'limit', text: 'Your bag already has as many of these as we can sell you.' }
    )
  }

  let buttonLabel = 'Add to bag'
  if (!size) buttonLabel = 'Choose a size'
  else if (!variant || variant.stock === 0) buttonLabel = 'Sold out'
  else if (canAdd === 0) buttonLabel = 'Limit reached'

  return (
    <>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 font-sans">
        <Link to="/" className="hover:text-tertiary">Home</Link>
        {department && (
          <>
            <span aria-hidden="true">›</span>
            <Link to={department.href} className="hover:text-tertiary">{department.label}</Link>
          </>
        )}
        <span aria-hidden="true">›</span>
        <span className="text-tertiary font-medium truncate max-w-[60vw]">{product.name}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Photos */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full rounded-2xl overflow-hidden bg-secondary">
            <img
              src={images[imageIndex]?.url}
              alt={images[imageIndex]?.alt || product.name}
              className="w-full h-full object-cover object-center"
            />
            {product.badge && (
              <span className="absolute top-3 left-3 rounded-full bg-paper text-ink text-xs px-3 py-1">{product.badge}</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto no-scrollbar" role="group" aria-label="Photos">
              {images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show photo ${i + 1} of ${images.length}`}
                  aria-pressed={i === imageIndex}
                  className={`w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 cursor-pointer ${
                    i === imageIndex ? 'border-ink' : 'border-transparent hover:border-stone-300'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details and choices */}
        <div className="lg:col-span-5 font-sans">
          {product.category && <p className="text-xs uppercase tracking-[0.2em] text-[#B58A5A] font-semibold">{product.category}</p>}
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-tertiary font-light leading-tight">{product.name}</h1>

          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
            <span className="text-2xl font-semibold text-ink">{formatPrice(price)}</span>
            {discount && (
              <>
                <span className="text-sm text-stone-400 line-through">{formatPrice(product.originalPrice)}</span>
                <span className="text-sm text-madder font-medium">{discount}% off</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-stone-500">Inclusive of all taxes</p>

          {/* Colour */}
          {product.colorOptions.length > 0 && (
            <fieldset className="mt-8">
              <legend className="text-xs font-medium text-stone-700">
                Colour: <span className="font-normal text-stone-600">{color}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.colorOptions.map((c) => {
                  const active = c.name === color
                  const available = colorHasStock(c.name)
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => chooseColor(c.name)}
                      aria-pressed={active}
                      aria-label={`${c.name}${available ? '' : ' (sold out)'}`}
                      title={c.name}
                      className={`relative h-10 rounded-full border transition-colors cursor-pointer ${
                        c.hex ? 'w-10 p-1' : 'px-4 text-xs'
                      } ${active ? 'border-ink' : 'border-stone-300 hover:border-stone-500'} ${available ? '' : 'opacity-40'}`}
                    >
                      {c.hex ? <span className="block w-full h-full rounded-full border border-ink/10" style={{ background: c.hex }} /> : c.name}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}

          {/* Size */}
          <fieldset className="mt-7">
            <legend className="text-xs font-medium text-stone-700">
              Size{size && <span className="font-normal text-stone-600">: {size}</span>}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.sizes.map((s) => {
                const stock = sizeStock[s]
                const unavailable = stock === null || stock === 0
                const active = s === size
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => chooseSize(s)}
                    disabled={stock === null}
                    aria-pressed={active}
                    aria-label={`${s}${stock === null ? ' (not made in this colour)' : stock === 0 ? ' (sold out)' : ''}`}
                    className={`min-w-12 h-11 px-4 rounded-full border text-sm transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      active ? 'border-ink bg-ink text-paper' : 'border-stone-300 bg-white hover:border-stone-500 text-ink'
                    } ${unavailable && !active ? 'text-stone-400 line-through decoration-stone-400' : ''}`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </fieldset>

          {variant && variant.stock > 0 && variant.stock <= LOW_STOCK && (
            <p className="mt-4 text-xs font-medium text-madder">Only {variant.stock} left in this option.</p>
          )}
          {variant && variant.stock === 0 && <p className="mt-4 text-xs font-medium text-stone-600">This option is sold out. Try another colour or size.</p>}

          {/* Quantity + add */}
          <div className="mt-8 flex items-stretch gap-3">
            <div className="flex items-center border border-stone-300 rounded-full bg-white p-0.5" role="group" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-10 h-10 rounded-full flex items-center justify-center text-stone-600 hover:text-paper hover:bg-ink transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                disabled={quantity >= Math.max(1, canAdd)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-stone-600 hover:text-paper hover:bg-ink transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>
            <OriginButton variant="solid" className="flex-1" onClick={handleAdd} disabled={!variant || canAdd === 0}>
              <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
              {buttonLabel}
            </OriginButton>
            <button
              type="button"
              onClick={() => toggleWishlistItem(toWishlistItem(product)) && openWishlist()}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className="w-12 flex-shrink-0 rounded-full border border-stone-300 bg-white flex items-center justify-center hover:border-ink hover:scale-105 transition-all cursor-pointer"
            >
              <Heart size={18} strokeWidth={1.5} className={saved ? 'fill-madder text-madder' : 'text-ink'} />
            </button>
          </div>

          <div aria-live="polite">
            {status && (
              <p
                className={`mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-4 py-3 text-xs ${
                  status.type === 'added' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {status.type === 'added' && <Check size={14} aria-hidden="true" />}
                {status.text}
                <Link to="/cart" className="font-semibold underline underline-offset-2">View bag</Link>
              </p>
            )}
          </div>

          {product.description && (
            <div className="mt-10 pt-8 border-t border-stone-200">
              <h2 className="font-serif text-xl text-tertiary">Details</h2>
              <p className="mt-3 text-sm text-stone-700 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>
          )}

          <ul className="mt-10 pt-8 border-t border-stone-200 space-y-3 text-xs text-stone-600">
            <li className="flex items-center gap-3"><Truck size={16} strokeWidth={1.5} aria-hidden="true" /> Free standard delivery in 3–7 working days</li>
            <li className="flex items-center gap-3"><RefreshCw size={16} strokeWidth={1.5} aria-hidden="true" /> Easy 7-day returns</li>
            <li className="flex items-center gap-3"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" /> Cash on delivery available</li>
          </ul>
        </div>
      </div>
    </>
  )
}

const ProductSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 animate-pulse" aria-label="Loading product">
    <div className="lg:col-span-7 aspect-[4/5] rounded-2xl bg-secondary" />
    <div className="lg:col-span-5 space-y-4">
      <div className="h-3 w-24 rounded-full bg-secondary" />
      <div className="h-8 w-3/4 rounded-full bg-secondary" />
      <div className="h-6 w-32 rounded-full bg-secondary" />
      <div className="h-11 w-full rounded-full bg-secondary mt-10" />
    </div>
  </div>
)

const Unavailable = () => (
  <div className="max-w-xl mx-auto py-16 text-center">
    <h1 className="font-serif text-3xl sm:text-4xl text-tertiary font-light">This piece is no longer available</h1>
    <p className="mt-3 text-sm text-stone-600">It may have sold out or been taken off sale. Have a look at what's new instead.</p>
    <OriginButton as={Link} to="/collections" variant="solid" className="mt-8">Browse collections</OriginButton>
  </div>
)

const LoadFailed = ({ message, onRetry }) => (
  <div className="max-w-xl mx-auto py-16 text-center" role="alert">
    <h1 className="font-serif text-3xl text-tertiary font-light">We couldn't load this product</h1>
    <p className="mt-3 text-sm text-stone-600">{message}</p>
    <OriginButton variant="outline" onClick={onRetry} className="mt-8">Try again</OriginButton>
  </div>
)

export default ProductPage
