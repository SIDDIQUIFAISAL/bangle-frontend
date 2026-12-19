import { apiFetch } from './api'

/**
 * Products and categories from the API, converted to the shape the store's
 * components use. Money arrives in paise and is shown in rupees.
 */
const toRupees = (paise) => (paise == null ? null : paise / 100)

/** Department names as the API spells them. */
export const DEPARTMENT = { women: 'WOMEN', men: 'MEN', toys: 'TOYS', jewelry: 'JEWELRY', collections: 'COLLECTIONS' }

/** One sellable option of a product: a colour and size, with its own stock (capped at 10 by the API). */
const toVariant = (v) => ({
  id: v.id,
  color: v.color,
  colorHex: v.colorHex,
  size: v.size,
  price: toRupees(v.price),
  stock: v.stock,
})

export const toProduct = (p, rank = 0) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  description: p.description,
  department: p.department,
  category: p.category?.name ?? '',
  price: toRupees(p.price),
  originalPrice: toRupees(p.compareAtPrice),
  badge: p.badge,
  occasion: p.occasion,
  image: p.images[0]?.url ?? '',
  images: p.images,
  colors: p.colors.map((c) => c.hex).filter(Boolean),
  colorOptions: p.colors,
  sizes: p.sizes,
  inStock: p.inStock,
  variants: p.variants.map(toVariant),
  rank, // the API lists newest first; used for the "Newest" sort
})

export const productHref = (product) => `/product/${product.slug}`

/** Every live product, optionally in one department, newest first. */
export async function fetchProducts(department, { signal } = {}) {
  const query = department ? `?department=${department}` : ''
  const { items } = await apiFetch(`/catalog/products${query}`, { signal })
  return items.map(toProduct)
}

export async function fetchProduct(slug, { signal } = {}) {
  return toProduct(await apiFetch(`/catalog/products/${encodeURIComponent(slug)}`, { signal }))
}

/** Live categories with how many live products each has. */
export async function fetchCategories(department, { signal } = {}) {
  const query = department ? `?department=${department}` : ''
  const { items } = await apiFetch(`/catalog/categories${query}`, { signal })
  return items.map((c) => ({ id: c.slug, name: c.name, image: c.image, count: c.productCount }))
}

/** The options a shopper can still buy. */
export const inStockVariants = (product) => product.variants.filter((v) => v.stock > 0)
