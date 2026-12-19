import type { FieldErrors, Resolver } from 'react-hook-form'
import { productInputSchema, type Department, type ProductInput, type ProductStatus } from '@maison-ora/shared'
import { paiseToRupeesInput, rupeesInputToPaise } from '@/lib/format'
import type { Product } from './products'

/** What the form holds: money as rupee text, stock as text, so typing is natural. */
export interface VariantFormValues {
  id?: string
  /** Stock when the form was opened, for existing rows (see stockSeen in the shared schema) */
  stockSeen?: number
  sku: string
  color: string
  colorHex: string
  size: string
  stock: string
  price: string
  isActive: boolean
}

export interface ProductFormValues {
  name: string
  slug: string
  description: string
  department: Department
  categoryId: string
  status: ProductStatus
  price: string
  compareAtPrice: string
  badge: string
  occasion: string
  images: { url: string; alt: string }[]
  variants: VariantFormValues[]
}

export const NO_CATEGORY = 'none'

export const emptyVariant = (sku: string): VariantFormValues => ({
  sku,
  color: '',
  colorHex: '',
  size: '',
  stock: '0',
  price: '',
  isActive: true,
})

export const newProductValues = (): ProductFormValues => ({
  name: '',
  slug: '',
  description: '',
  department: 'WOMEN',
  categoryId: NO_CATEGORY,
  status: 'DRAFT',
  price: '',
  compareAtPrice: '',
  badge: '',
  occasion: '',
  images: [],
  variants: [emptyVariant(makeSku('WOMEN', 1))],
})

export const productToForm = (p: Product): ProductFormValues => ({
  name: p.name,
  slug: p.slug,
  description: p.description,
  department: p.department,
  categoryId: p.category?.id ?? NO_CATEGORY,
  status: p.status,
  price: paiseToRupeesInput(p.price),
  compareAtPrice: paiseToRupeesInput(p.compareAtPrice),
  badge: p.badge ?? '',
  occasion: p.occasion ?? '',
  images: p.images.map((img) => ({ url: img.url, alt: img.alt })),
  variants: p.variants.map((v) => ({
    id: v.id,
    stockSeen: v.stock,
    sku: v.sku,
    color: v.color,
    colorHex: v.colorHex ?? '',
    size: v.size,
    stock: String(v.stock),
    price: paiseToRupeesInput(v.price),
    isActive: v.isActive,
  })),
})

const toStock = (value: string) => (/^\d+$/.test(value.trim()) ? Number(value.trim()) : Number.NaN)

/** Form values → the exact body the API expects (paise, numbers, nulls). */
export const formToBody = (v: ProductFormValues): ProductInput => ({
  name: v.name,
  ...(v.slug.trim() ? { slug: v.slug.trim() } : {}),
  description: v.description,
  department: v.department,
  categoryId: v.categoryId === NO_CATEGORY ? null : v.categoryId,
  status: v.status,
  price: rupeesInputToPaise(v.price) ?? (undefined as unknown as number),
  compareAtPrice: rupeesInputToPaise(v.compareAtPrice),
  badge: v.badge || null,
  occasion: v.occasion || null,
  images: v.images,
  variants: v.variants.map((variant) => ({
    ...(variant.id ? { id: variant.id, stockSeen: variant.stockSeen } : {}),
    sku: variant.sku,
    color: variant.color,
    colorHex: variant.colorHex || null,
    size: variant.size,
    stock: toStock(variant.stock),
    price: rupeesInputToPaise(variant.price),
    isActive: variant.isActive,
  })),
})

/** Puts a message at a dotted path ("variants.0.sku") in react-hook-form's error tree. */
const setError = (errors: Record<string, unknown>, path: (string | number)[], message: string) => {
  let node = errors
  path.forEach((key, i) => {
    if (i === path.length - 1) {
      node[key] ??= { type: 'validation', message }
    } else {
      node[key] ??= {}
      node = node[key] as Record<string, unknown>
    }
  })
}

/** Checks the form with the same rules the API uses, so errors appear before saving. */
export const productFormResolver: Resolver<ProductFormValues> = async (values) => {
  const result = productInputSchema.safeParse(formToBody(values))
  if (result.success) return { values, errors: {} }
  const errors: Record<string, unknown> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.map((p) => (typeof p === 'symbol' ? String(p) : p))
    const message = issue.code === 'invalid_type' && path.at(-1) === 'price' ? 'Enter a price.' : issue.message
    setError(errors, path.length ? path : ['root'], message)
  }
  return { values: {}, errors: errors as FieldErrors<ProductFormValues> }
}

/** A readable SKU like "WOM-4821-1". */
export const makeSku = (department: Department, n: number, seed = Math.floor(1000 + Math.random() * 9000)) =>
  `${department.slice(0, 3)}-${seed}-${n}`
