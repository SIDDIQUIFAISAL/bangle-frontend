import { z } from 'zod'
import { DEPARTMENTS, PRODUCT_STATUSES } from '../catalog'

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single dashes.')
  .max(120)

const paise = (label: string) =>
  z.number({ error: `Enter ${label}.` }).int(`${label} must be a whole number of paise.`).positive(`${label} must be more than ₹0.`).max(100_000_000, `${label} is too high.`)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer.`)
    .nullish()
    .transform((v) => (v ? v : null))

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, 'Enter a category name.').max(80),
  slug: slug.optional(),
  department: z.enum(DEPARTMENTS, { error: 'Choose a department.' }),
  description: optionalText(500),
  image: optionalText(500),
  sortOrder: z.number().int().min(0).max(10_000).default(0),
  isActive: z.boolean().default(true),
})
export type CategoryInput = z.input<typeof categoryInputSchema>

export const variantInputSchema = z.object({
  id: z.string().optional(),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{2,39}$/, 'SKU: 3–40 letters, numbers or dashes.'),
  color: z.string().trim().min(1, 'Enter a colour.').max(40, 'Use 40 characters or fewer.'),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Use a colour code like #7A2E1F.')
    .nullish()
    .or(z.literal('').transform(() => null)),
  size: z.string().trim().min(1, 'Enter a size.').max(30, 'Use 30 characters or fewer.'),
  stock: z.number({ error: 'Enter stock.' }).int('Stock must be a whole number.').min(0, 'Stock cannot be negative.').max(100_000),
  /**
   * For an existing variant: the stock the admin saw when the form opened.
   * Orders can sell items while the form is open, so the API only writes a
   * changed stock figure if nothing was sold in the meantime.
   */
  stockSeen: z.number().int().min(0).optional(),
  price: paise('Variant price').nullish(),
  isActive: z.boolean().default(true),
})
export type VariantInput = z.input<typeof variantInputSchema>

export const productImageInputSchema = z.object({
  url: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(200).default(''),
})

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter a product name.').max(120, 'Use 120 characters or fewer.'),
    slug: slug.optional(),
    description: z.string().trim().max(5000, 'Use 5,000 characters or fewer.').default(''),
    department: z.enum(DEPARTMENTS, { error: 'Choose a department.' }),
    categoryId: z.string().nullish().transform((v) => v || null),
    status: z.enum(PRODUCT_STATUSES).default('DRAFT'),
    price: paise('Price'),
    compareAtPrice: paise('Original price').nullish().transform((v) => v ?? null),
    badge: optionalText(30),
    occasion: optionalText(40),
    images: z.array(productImageInputSchema).max(10, 'Up to 10 photos.').default([]),
    variants: z.array(variantInputSchema).min(1, 'Add at least one colour and size.').max(100),
  })
  .superRefine((product, ctx) => {
    if (product.compareAtPrice !== null && product.compareAtPrice <= product.price) {
      ctx.addIssue({ code: 'custom', path: ['compareAtPrice'], message: 'Original price must be higher than the selling price.' })
    }
    const combos = new Set<string>()
    const skus = new Set<string>()
    product.variants.forEach((variant, i) => {
      const combo = `${variant.color.toLowerCase()}|${variant.size.toLowerCase()}`
      if (combos.has(combo)) ctx.addIssue({ code: 'custom', path: ['variants', i, 'size'], message: 'This colour and size is listed twice.' })
      combos.add(combo)
      if (skus.has(variant.sku)) ctx.addIssue({ code: 'custom', path: ['variants', i, 'sku'], message: 'This SKU is used twice.' })
      skus.add(variant.sku)
    })
    if (product.status === 'ACTIVE' && product.images.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['images'], message: 'Add at least one photo before publishing.' })
    }
  })
export type ProductInput = z.input<typeof productInputSchema>
export type ProductValues = z.output<typeof productInputSchema>

export const PRODUCT_SORTS = ['newest', 'oldest', 'name', 'price-asc', 'price-desc', 'stock-asc'] as const

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  status: z.enum(PRODUCT_STATUSES).optional(),
  department: z.enum(DEPARTMENTS).optional(),
  categoryId: z.string().optional(),
  stock: z.enum(['low', 'out']).optional(),
  sort: z.enum(PRODUCT_SORTS).default('newest'),
})
export type ProductListQuery = z.input<typeof productListQuerySchema>

export const productStatusSchema = z.object({ status: z.enum(PRODUCT_STATUSES) })
