import { useEffect } from 'react'
import { useCart } from '../context/cart'

/**
 * Checks the bag against the store when a page opens, so prices and stock are
 * current. If the store can't be reached the bag is left as it is; the order
 * itself is always checked again when it is placed.
 */
export const useBagRefresh = () => {
  const { refreshCart } = useCart()
  useEffect(() => {
    const controller = new AbortController()
    refreshCart(controller.signal).catch(() => {})
    return () => controller.abort()
  }, [refreshCart])
}
