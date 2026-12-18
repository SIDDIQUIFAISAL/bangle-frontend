import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { WishlistContext } from './wishlist'
import { useCart } from './cart'
import { readStored, writeStored } from '../utils/storage'
import { inStockVariants, productHref } from '../services/catalog'

const STORAGE_KEY = 'maison-ora.wishlist'

/** Items saved by an older version of the store have no slug and can't be opened. */
const loadWishlist = () => {
  const saved = readStored(STORAGE_KEY, [])
  return Array.isArray(saved) ? saved.filter((i) => i?.slug && Array.isArray(i.variants)) : []
}

/**
 * Saved items plus the open/closed state of the wishlist drawer, kept in this
 * browser between visits. Must sit inside CartProvider, because "Add to cart"
 * moves items into the bag.
 */
const WishlistProvider = ({ children }) => {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [wishlistItems, setWishlistItems] = useState(loadWishlist)
  const [toastMessage, setToastMessage] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => writeStored(STORAGE_KEY, wishlistItems), [wishlistItems])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current)
    setToastMessage(msg)
    toastTimer.current = setTimeout(() => setToastMessage(null), 2500)
  }, [])

  const openWishlist = useCallback(() => setIsWishlistOpen(true), [])
  const closeWishlist = useCallback(() => setIsWishlistOpen(false), [])

  const isSaved = useCallback((id) => wishlistItems.some((item) => item.id === id), [wishlistItems])

  const addToWishlist = useCallback((item) => {
    setWishlistItems((prev) => (prev.some((i) => i.id === item.id) ? prev : [item, ...prev]))
  }, [])

  const removeFromWishlist = useCallback(
    (id) => {
      setWishlistItems((prev) => prev.filter((item) => item.id !== id))
      showToast('Removed from your wishlist')
    },
    [showToast]
  )

  /** Saves the item if it is new, removes it if it was already saved. Returns true when saved. */
  const toggleWishlistItem = useCallback(
    (item) => {
      const saved = wishlistItems.some((i) => i.id === item.id)
      if (saved) removeFromWishlist(item.id)
      else addToWishlist(item)
      return !saved
    },
    [wishlistItems, addToWishlist, removeFromWishlist]
  )

  /**
   * A product with a single option goes straight into the bag. One with a
   * choice of colour or size opens its page, so the shopper picks one.
   */
  const addToCartFromWishlist = useCallback(
    (item) => {
      const options = inStockVariants(item)
      if (options.length === 1) {
        const added = addItem({ ...item, id: item.productId }, options[0])
        showToast(added ? `Added ${item.name} to your bag` : 'You already have all we can sell of this in your bag')
        return
      }
      setIsWishlistOpen(false)
      navigate(productHref(item))
    },
    [addItem, navigate, showToast]
  )

  const value = useMemo(
    () => ({
      isWishlistOpen,
      openWishlist,
      closeWishlist,
      wishlistItems,
      wishlistCount: wishlistItems.length,
      isSaved,
      addToWishlist,
      removeFromWishlist,
      toggleWishlistItem,
      addToCartFromWishlist,
      toastMessage,
    }),
    [isWishlistOpen, openWishlist, closeWishlist, wishlistItems, isSaved, addToWishlist, removeFromWishlist, toggleWishlistItem, addToCartFromWishlist, toastMessage]
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export default WishlistProvider
