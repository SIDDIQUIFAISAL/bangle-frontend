import { createContext, useContext } from 'react'

export const WishlistContext = createContext(null)

export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider')
  return context
}

/** What the wishlist keeps of a product: enough to show it and to add it to the bag later. */
export const toWishlistItem = (product) => ({
  id: product.slug,
  productId: product.id,
  slug: product.slug,
  name: product.name,
  category: product.category,
  price: product.price,
  originalPrice: product.originalPrice ?? null,
  image: product.image,
  variants: product.variants,
})
