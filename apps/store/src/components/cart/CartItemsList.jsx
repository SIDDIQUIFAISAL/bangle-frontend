import { Link } from 'react-router-dom'
import { ArrowLeft, Gift, Heart, Minus, Plus, Trash2 } from 'lucide-react'
import OriginButton from '../common/OriginButton'
import Checkbox from '../common/Checkbox'
import { useCart } from '../../context/cart'
import { useWishlist } from '../../context/wishlist'
import { formatPrice } from '../../utils/format'
import { GIFT_WRAP_FEE } from '../../utils/cart'
import { productHref } from '../../services/catalog'

const CartItemsList = () => {
  const { items: cartItems, updateQuantity, removeItem, giftWrap, setGiftWrap } = useCart()
  const { addToWishlist } = useWishlist()

  // Saves the line to the wishlist, remembering the chosen colour and size, and takes it out of the bag.
  const moveToWishlist = (item) => {
    addToWishlist({
      id: item.slug,
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      category: item.category,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
      variants: [{ id: item.variantId, color: item.color, size: item.size, price: item.price, stock: item.maxQuantity }],
    })
    removeItem(item.id)
  }

  return (
    <div className="space-y-6">
      
      {/* List Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-200 font-sans">
        <h2 className="font-serif text-2xl font-normal text-tertiary">
          Shopping Cart <span className="text-stone-400 text-lg font-light ml-1">({cartItems.length})</span>
        </h2>
        
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-tertiary transition-colors font-light"
        >
          <ArrowLeft size={13} />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Cart Items Cards */}
      {cartItems.length > 0 ? (
        <div className="space-y-4">
          {cartItems.map((item) => {
            return (
              <div
                key={item.id}
                className="group bg-[#F7F5F0] p-4 sm:p-5 rounded-2xl border border-stone-200/80 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between gap-4 transition-all duration-300 shadow-2xs hover:shadow-md hover:border-stone-300/80"
              >
                {/* Left Part: Image + Info */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <Link to={productHref(item)} className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-stone-200 flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
                    />
                  </Link>

                  <div className="space-y-1 font-sans text-xs">
                    <h3 className="font-serif text-base font-normal text-tertiary">
                      <Link to={productHref(item)} className="hover:underline underline-offset-2">{item.name}</Link>
                    </h3>
                    <p className="text-stone-500 font-light text-[11px]">
                      Size: <span className="text-stone-800 font-medium">{item.size}</span> &nbsp;|&nbsp; Color: <span className="text-stone-800 font-medium">{item.color}</span>
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="font-medium text-tertiary text-sm">
                        {formatPrice(item.price)}
                      </span>
                      {item.originalPrice && (
                        <span className="text-stone-400 line-through text-xs font-light">
                          {formatPrice(item.originalPrice)}
                        </span>
                      )}
                      {item.discountBadge && (
                        <span className="bg-[#EAE1D3] text-[#8C6D46] text-[10px] uppercase font-semibold px-2.5 py-0.5 rounded-full">
                          {item.discountBadge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Part: Quantity Counter + Total + Actions */}
                <div className="flex items-center justify-between sm:justify-end lg:justify-between xl:justify-end w-full sm:w-auto lg:w-full xl:w-auto gap-2 min-[360px]:gap-4 sm:gap-6 pt-2 sm:pt-0 lg:pt-3 xl:pt-0 border-t sm:border-t-0 lg:border-t xl:border-t-0 border-stone-200/60">
                  
                  {/* Quantity Counter */}
                  <div className="flex items-center border border-stone-300 rounded-full bg-white text-xs p-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-stone-600 hover:text-paper hover:bg-ink transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center font-medium text-stone-800 tabular-nums" aria-label={`Quantity ${item.quantity}`}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-stone-600 hover:text-paper hover:bg-ink transition-colors cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
                      disabled={item.quantity >= item.maxQuantity}
                      title={item.quantity >= item.maxQuantity ? `You can order up to ${item.maxQuantity} of this` : undefined}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right min-w-[64px]">
                    <span className="font-sans font-medium text-sm text-tertiary">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>

                  {/* Wishlist & Remove Actions */}
                  <div className="flex items-center gap-2 text-stone-400">
                    <button
                      type="button"
                      onClick={() => moveToWishlist(item)}
                      className="w-9 h-9 rounded-full flex items-center justify-center bg-white/70 hover:bg-white hover:scale-110 hover:text-red-500 transition-all cursor-pointer"
                      title="Move to wishlist"
                      aria-label={`Move ${item.name} to wishlist`}
                    >
                      <Heart size={16} className="text-stone-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center bg-white/70 hover:bg-white hover:scale-110 hover:text-stone-900 transition-all cursor-pointer"
                      title="Remove item"
                      aria-label={`Remove ${item.name} from bag`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                </div>

              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-[#F7F5F0] rounded-2xl border border-stone-200">
          <p className="font-serif text-lg text-stone-600">Your shopping cart is empty.</p>
          <OriginButton as={Link} to="/" variant="outline" size="sm" className="mt-4">
            Explore collections
          </OriginButton>
        </div>
      )}

      {/* Gift Wrap Add-on Box (the whole row toggles the checkbox) */}
      {cartItems.length > 0 && (
        <label className="bg-[#F7F5F0] p-4 sm:p-5 rounded-2xl border border-stone-200/80 flex items-center justify-between gap-4 font-sans shadow-2xs cursor-pointer hover:border-stone-300/80 transition-colors">
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#EFECE6] flex items-center justify-center text-[#B58A5A] flex-shrink-0">
              <Gift size={20} strokeWidth={1.5} />
            </span>
            <span>
              <span className="block text-xs font-semibold text-stone-800">
                Add a gift wrap for {formatPrice(GIFT_WRAP_FEE)}
              </span>
              <span className="block text-[11px] text-stone-500 font-light">Make it extra special</span>
            </span>
          </span>
          <Checkbox checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />
        </label>
      )}

    </div>
  )
}

export default CartItemsList
