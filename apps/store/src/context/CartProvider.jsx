import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CartContext } from './cart'
import { getCartTotals, maxQuantityFor } from '../utils/cart'
import { discountPercent } from '../utils/format'
import { readStored, writeStored } from '../utils/storage'
import { fetchProduct } from '../services/catalog'

const STORAGE_KEY = 'maison-ora.bag'

/** Bag lines saved by an older version of the store have no variantId and can't be ordered. */
const loadBag = () => {
  const saved = readStored(STORAGE_KEY, null)
  const items = Array.isArray(saved?.items) ? saved.items.filter((i) => i?.variantId && i.quantity > 0) : []
  return { items, giftWrap: Boolean(saved?.giftWrap) && items.length > 0 }
}

const badgeFor = (price, originalPrice) => {
  const discount = discountPercent(price, originalPrice)
  return discount ? `Save ${discount}%` : null
}

/**
 * Holds the shopping bag for the whole app, so the header count, bag page and
 * checkout all see the same items. One line per product option (colour and
 * size); the bag is kept in this browser between visits.
 */
const CartProvider = ({ children }) => {
  const [bag, setBag] = useState(loadBag)
  const [notice, setNotice] = useState('')
  const { items, giftWrap } = bag

  // The latest bag, for callbacks that must not change identity on every edit
  const bagRef = useRef(bag)
  useEffect(() => {
    bagRef.current = bag
    writeStored(STORAGE_KEY, bag)
  }, [bag])

  /** Adds `quantity` of one option of `product`. Returns how many were actually added. */
  const addItem = useCallback((product, variant, quantity = 1) => {
    const max = maxQuantityFor(variant.stock)
    const existing = bagRef.current.items.find((i) => i.variantId === variant.id)
    const added = Math.max(0, Math.min(quantity, max - (existing?.quantity ?? 0)))
    if (added === 0) return 0
    setBag((prev) => {
      const line = prev.items.find((i) => i.variantId === variant.id)
      const next = line
        ? prev.items.map((i) => (i === line ? { ...i, quantity: i.quantity + added, maxQuantity: max } : i))
        : [
            ...prev.items,
            {
              id: variant.id,
              variantId: variant.id,
              productId: product.id,
              slug: product.slug,
              name: product.name,
              category: product.category,
              price: variant.price,
              originalPrice: product.originalPrice,
              discountBadge: badgeFor(variant.price, product.originalPrice),
              size: variant.size,
              color: variant.color,
              image: product.image,
              quantity: added,
              maxQuantity: max,
            },
          ]
      return { ...prev, items: next }
    })
    return added
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    setBag((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id && quantity >= 1 && quantity <= i.maxQuantity ? { ...i, quantity } : i)),
    }))
  }, [])

  const removeItem = useCallback((id) => {
    setBag((prev) => {
      const next = prev.items.filter((i) => i.id !== id)
      return { items: next, giftWrap: prev.giftWrap && next.length > 0 }
    })
  }, [])

  const setGiftWrap = useCallback((on) => setBag((prev) => ({ ...prev, giftWrap: on && prev.items.length > 0 })), [])

  // Empties the bag after an order is placed
  const clearCart = useCallback(() => setBag({ items: [], giftWrap: false }), [])

  /**
   * Brings prices and stock up to date with the store, so the bag shows what
   * the order will really cost. Options that sold out or were taken off sale
   * are removed, and quantities above what's left are lowered.
   */
  const refreshCart = useCallback(async (signal) => {
    const slugs = [...new Set(bagRef.current.items.map((i) => i.slug))]
    if (slugs.length === 0) return
    const results = await Promise.all(
      slugs.map((slug) =>
        fetchProduct(slug, { signal }).then(
          (product) => [slug, product],
          (error) => {
            if (error.name === 'AbortError' || error.status !== 404) throw error
            return [slug, null] // no longer on sale
          }
        )
      )
    )
    const products = new Map(results)
    const changes = []
    const next = []
    // Worked out from the bag as it is now, in case it changed while the request was out
    for (const line of bagRef.current.items) {
      const product = products.get(line.slug)
      if (product === undefined) {
        next.push(line)
        continue
      }
      const variant = product?.variants.find((v) => v.id === line.variantId)
      const max = variant ? maxQuantityFor(variant.stock) : 0
      if (max === 0) {
        changes.push(`${line.name} (${line.color}, ${line.size}) is sold out and was removed`)
        continue
      }
      const quantity = Math.min(line.quantity, max)
      if (quantity < line.quantity) changes.push(`only ${max} of ${line.name} left, so we lowered the quantity`)
      if (variant.price !== line.price) changes.push(`the price of ${line.name} has changed`)
      next.push({
        ...line,
        name: product.name,
        image: product.image || line.image,
        price: variant.price,
        originalPrice: product.originalPrice,
        discountBadge: badgeFor(variant.price, product.originalPrice),
        quantity,
        maxQuantity: max,
      })
    }
    setBag((prev) => ({ items: next, giftWrap: prev.giftWrap && next.length > 0 }))
    if (changes.length) setNotice(`Since you last looked: ${changes.join('; ')}.`)
  }, [])

  const dismissNotice = useCallback(() => setNotice(''), [])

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
      refreshCart,
      notice,
      dismissNotice,
    }
  }, [items, giftWrap, setGiftWrap, addItem, updateQuantity, removeItem, clearCart, refreshCart, notice, dismissNotice])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
