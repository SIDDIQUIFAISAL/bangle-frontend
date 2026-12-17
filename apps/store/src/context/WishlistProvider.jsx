import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { WishlistContext } from './wishlist'
import { useCart } from './cart'
import { initialWishlistItems } from '../data/wishlistData'

/**
 * Saved items plus the open/closed state of the wishlist drawer.
 * Item shape: { id, name, category, price, originalPrice, image, color, size }.
 * Must sit inside CartProvider, because "Add to cart" moves items into the bag.
 */
const WishlistProvider = ({ children }) => {
  const { addItem } = useCart()
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [wishlistItems, setWishlistItems] = useState(initialWishlistItems)
  const [toastMessage, setToastMessage] = useState(null)
  const toastTimer = useRef(null)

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

  const addToCartFromWishlist = useCallback(
    (item) => {
      addItem(item, { size: item.size, color: item.color })
      showToast(`Added ${item.name} to your bag`)
    },
    [addItem, showToast]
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
