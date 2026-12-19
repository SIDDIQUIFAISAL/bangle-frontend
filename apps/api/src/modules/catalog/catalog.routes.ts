import { Router } from 'express'
import { DEPARTMENTS } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { Prisma } from '../../generated/prisma/client.ts'
import { badRequest, notFound } from '../../lib/errors.ts'
import { publicImageUrl } from '../../lib/media.ts'

/** What shoppers may see: only live products, only switched-on variants, stock capped so exact inventory isn't exposed. */
export const MAX_SHOWN_STOCK = 10

const include = {
  category: { select: { name: true, slug: true, isActive: true } },
  images: { orderBy: { position: 'asc' } },
  variants: { where: { isActive: true }, orderBy: [{ color: 'asc' }, { size: 'asc' }] },
} satisfies Prisma.ProductInclude

type PublicProduct = Prisma.ProductGetPayload<{ include: typeof include }>

const serialize = (p: PublicProduct) => {
  const colors = new Map<string, string | null>()
  for (const v of p.variants) if (!colors.has(v.color)) colors.set(v.color, v.colorHex)
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    department: p.department,
    category: p.category && p.category.isActive ? { name: p.category.name, slug: p.category.slug } : null,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    badge: p.badge,
    occasion: p.occasion,
    images: p.images.map((img) => ({ url: publicImageUrl(img.url), alt: img.alt })),
    colors: [...colors].map(([name, hex]) => ({ name, hex })),
    sizes: [...new Set(p.variants.map((v) => v.size))],
    inStock: p.variants.some((v) => v.stock > 0),
    variants: p.variants.map((v) => ({
      id: v.id,
      color: v.color,
      colorHex: v.colorHex,
      size: v.size,
      price: v.price ?? p.price,
      stock: Math.min(v.stock, MAX_SHOWN_STOCK),
    })),
  }
}

/** What shoppers can see: live products with at least one option on sale. Lists and category counts both use this. */
const shownToShoppers = { status: 'ACTIVE', variants: { some: { isActive: true } } } satisfies Prisma.ProductWhereInput

/** ?department= in any capitalisation; an unknown value is an error rather than quietly meaning "everything". */
const departmentFrom = (value: unknown) => {
  if (value === undefined || value === '') return undefined
  const department = DEPARTMENTS.find((d) => typeof value === 'string' && d === value.toUpperCase())
  if (!department) throw badRequest(`Unknown department. Use one of: ${DEPARTMENTS.join(', ')}.`)
  return department
}

export const catalogRouter = Router()

catalogRouter.get('/products', async (req, res) => {
  const department = departmentFrom(req.query.department)
  const products = await prisma.product.findMany({
    where: { ...shownToShoppers, department },
    include,
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  })
  res.set('Cache-Control', 'public, max-age=60')
  res.json({ items: products.map(serialize) })
})

catalogRouter.get('/products/:slug', async (req, res) => {
  const product = await prisma.product.findFirst({ where: { ...shownToShoppers, slug: req.params.slug as string }, include })
  if (!product) throw notFound('This product is no longer available.')
  res.json(serialize(product))
})

catalogRouter.get('/categories', async (req, res) => {
  const department = departmentFrom(req.query.department)
  const categories = await prisma.category.findMany({
    where: { department, isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { name: true, slug: true, department: true, image: true, _count: { select: { products: { where: shownToShoppers } } } },
  })
  res.set('Cache-Control', 'public, max-age=60')
  res.json({
    items: categories.map((c) => ({ name: c.name, slug: c.slug, department: c.department, image: c.image ? publicImageUrl(c.image) : null, productCount: c._count.products })),
  })
})
