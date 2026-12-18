import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, X, Trash2, ShoppingBag, ArrowRight, Check } from 'lucide-react';
import { useWishlist } from '../../context/wishlist';
import { formatPrice } from '../../utils/format';
import OriginButton from '../common/OriginButton';
import { inStockVariants, productHref } from '../../services/catalog';

/** Button text for an item: straight into the bag, pick an option first, or nothing left. */
const actionLabel = (item) => {
  const options = inStockVariants(item).length;
  if (options === 0) return 'Sold out';
  return options === 1 ? 'Add to cart' : 'Choose options';
};

const WishlistDrawer = () => {
  const {
    isWishlistOpen,
    closeWishlist,
    wishlistItems,
    removeFromWishlist,
    addToCartFromWishlist,
    toastMessage
  } = useWishlist();

  // While open: stop the page behind from scrolling and let Escape close the drawer
  useEffect(() => {
    if (!isWishlistOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && closeWishlist();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isWishlistOpen, closeWishlist]);

  if (!isWishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="My wishlist">
      {/* Semi-transparent Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 animate-in fade-in"
        onClick={closeWishlist}
        aria-label="Close wishlist drawer"
      />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-md sm:max-w-lg bg-[#FAF8F5] h-full shadow-2xl flex flex-col z-10 transition-transform duration-300 animate-in slide-in-from-right">
        
        {/* Toast Alert */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-tertiary text-white text-xs font-sans px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in zoom-in duration-200">
            <Check size={14} className="text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-stone-200/80 bg-[#FAF8F5] flex justify-between items-start flex-shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <Heart size={22} className="text-tertiary stroke-[1.75]" />
              <h2 className="font-serif text-xl sm:text-2xl text-tertiary tracking-wide font-normal">
                My Wishlist{' '}
                <span className="text-stone-500 font-sans text-sm font-light ml-1">
                  ({wishlistItems.length})
                </span>
              </h2>
            </div>
            <p className="text-xs font-sans text-stone-500 font-light mt-1">
              Saved for later, just for you.
            </p>
          </div>

          <button
            type="button"
            onClick={closeWishlist}
            className="w-10 h-10 flex items-center justify-center text-stone-400 hover:text-stone-800 transition-all cursor-pointer rounded-full hover:bg-stone-200/60 hover:rotate-90 duration-300"
            aria-label="Close Wishlist"
          >
            <X size={22} />
          </button>
        </div>

        {/* Wishlist Items List (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 custom-scrollbar">
          {wishlistItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-4">
                <Heart size={28} className="text-stone-300 stroke-1" />
              </div>
              <h3 className="font-serif text-lg text-tertiary font-normal">Your Wishlist is Empty</h3>
              <p className="text-xs text-stone-500 font-sans mt-1 max-w-xs">
                Explore our fine jewelry and apparel collections to save your favorite pieces for later.
              </p>
              <OriginButton
                as={Link}
                to="/jewelry"
                onClick={closeWishlist}
                variant="solid"
                size="sm"
                className="mt-6"
              >
                Discover the collection
              </OriginButton>
            </div>
          ) : (
            <>
              {wishlistItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/80 border border-stone-200/70 p-3.5 rounded-2xl shadow-2xs flex flex-col gap-3 group hover:border-stone-300/80 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex gap-3.5 items-start">
                    {/* Item Image */}
                    <Link to={productHref(item)} onClick={closeWishlist} className="flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 object-cover rounded-xl bg-stone-100 border border-stone-200/50"
                      />
                    </Link>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-sm font-medium text-tertiary leading-snug truncate">
                          <Link to={productHref(item)} onClick={closeWishlist} className="hover:underline underline-offset-2">
                            {item.name}
                          </Link>
                        </h3>
                        {/* Actions: Heart + Remove */}
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="w-8 h-8 flex items-center justify-center text-[#A82531]" aria-hidden="true">
                            <Heart size={15} fill="#A82531" className="text-[#A82531]" />
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(item.id)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 hover:scale-110 transition-all cursor-pointer"
                            aria-label={`Remove ${item.name} from wishlist`}
                            title="Remove from wishlist"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] font-sans text-stone-500 font-light mt-0.5">
                        {item.category}
                      </p>

                      {/* Price Section */}
                      <div className="flex items-center justify-between gap-3 mt-2 font-sans">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs sm:text-sm font-semibold text-tertiary">
                            {formatPrice(item.price)}
                          </span>
                          {item.originalPrice && (
                            <span className="text-xs text-stone-400 line-through font-light">
                              {formatPrice(item.originalPrice)}
                            </span>
                          )}
                        </div>

                        {/* Large screens: Add to cart sits opposite the price */}
                        <div className="hidden lg:block flex-shrink-0">
                          <OriginButton
                            variant="outline"
                            size="sm"
                            onClick={() => addToCartFromWishlist(item)}
                            disabled={actionLabel(item) === 'Sold out'}
                            className="h-9 px-4 text-xs"
                          >
                            <ShoppingBag size={14} strokeWidth={1.75} />
                            {actionLabel(item)}
                          </OriginButton>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Smaller screens: full-width Add to cart below the item */}
                  <div className="lg:hidden">
                    <OriginButton
                      variant="outline"
                      size="sm"
                      onClick={() => addToCartFromWishlist(item)}
                      disabled={actionLabel(item) === 'Sold out'}
                      className="w-full"
                    >
                      <ShoppingBag size={15} strokeWidth={1.75} />
                      {actionLabel(item)}
                    </OriginButton>
                  </div>
                </div>
              ))}

              {/* Bottom Card - Still Thinking? */}
              <div className="bg-[#EFECE6] p-5 rounded-2xl border border-stone-200/70 mt-6 space-y-2">
                <Heart size={16} className="text-[#8C6D53]" />
                <h4 className="font-serif text-base text-tertiary font-normal">Still Thinking?</h4>
                <p className="text-xs text-stone-600 font-sans font-light leading-relaxed">
                  Your favorite pieces are waiting for you.
                </p>
                <OriginButton
                  as={Link}
                  to="/jewelry"
                  onClick={closeWishlist}
                  variant="solid"
                  size="sm"
                  className="w-full !mt-4"
                >
                  Continue shopping <ArrowRight size={15} />
                </OriginButton>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistDrawer;
