import { useCallback, useMemo, useState } from 'react'
import { CartContext } from './cart'
import { initialCartItems } from '../data/cartData'
import { cartLineId, getCartTotals } from '../utils/cart'

/**
 * Holds the shopping bag for the whole app so the header count, cart page and
 * wishlist all see the same items. Starts from sample data; replace
 * `initialCartItems` with the user's saved cart when a backend is available.
 */
const CartProvider = ({ children }) => {
  const [items, setItems] = useState(initialCartItems)
  const [giftWrap, setGiftWrap] = useState(false)

  // product: { id, name, category, price, originalPrice, image }
  const addItem = useCallback((product, { size = 'One Size', color = 'Standard', quantity = 1 } = {}) => {
    const id = cartLineId(product.id, size, color)
    setItems((prev) => {
      const existing = prev.find((item) => item.id === id)
      if (existing) {
        return prev.map((item) => (item.id === id ? { ...item, quantity: item.quantity + quantity } : item))
      }
      const discount = product.originalPrice > product.price
        ? Math.round((1 - product.price / product.originalPrice) * 100)
        : null
      return [
        ...prev,
        {
          id,
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice ?? null,
          discountBadge: discount ? `Save ${discount}%` : null,
          size,
          color,
          quantity,
          image: product.image,
        },
      ]
    })
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    if (quantity < 1) return
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)))
  }, [])

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  // Empties the bag after an order is placed
  const clearCart = useCallback(() => {
    setItems([])
    setGiftWrap(false)
  }, [])

  const value = useMemo(() => {
    const totals = getCartTotals(items, giftWrap)
    return {
      items,
      count: totals.itemCount,
      totals,
      giftWrap,
      setGiftWrap,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }
  }, [items, giftWrap, addItem, updateQuantity, removeItem, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
