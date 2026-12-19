import {
  productInputSchema,
  productListQuerySchema,
  slugify,
  type ProductStatus,
  type ProductValues,
} from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { Prisma } from '../../generated/prisma/client.ts'
import { AppError, badRequest, conflict, notFound } from '../../lib/errors.ts'
import { logActivity } from '../../lib/activity.ts'
import { paginate, skipTake } from '../../lib/pagination.ts'
import { isAllowedImageUrl, publicImageUrl, storedImageUrl } from '../../lib/media.ts'
import { LOW_STOCK_THRESHOLD } from '../stats/stats.routes.ts'

const productInclude = {
  category: { select: { id: true, name: true } },
  images: { orderBy: { position: 'asc' } },
  variants: { orderBy: [{ color: 'asc' }, { size: 'asc' }] },
  _count: { select: { orderItems: true } },
} satisfies Prisma.ProductInclude

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>

export const serializeProduct = (p: ProductWithRelations) => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  description: p.description,
  department: p.department,
  category: p.category,
  status: p.status as ProductStatus,
  price: p.price,
  compareAtPrice: p.compareAtPrice,
  badge: p.badge,
  occasion: p.occasion,
  images: p.images.map((img) => ({ id: img.id, url: publicImageUrl(img.url), alt: img.alt, position: img.position })),
  variants: p.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    color: v.color,
    colorHex: v.colorHex,
    size: v.size,
    stock: v.stock,
    price: v.price,
    isActive: v.isActive,
  })),
  totalStock: p.variants.filter((v) => v.isActive).reduce((sum, v) => sum + v.stock, 0),
  hasOrders: p._count.orderItems > 0,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
})

export const listProducts = async (query: unknown) => {
  const q = productListQuerySchema.parse(query)
  const where: Prisma.ProductWhereInput = {
    status: q.status,
    department: q.department,
    categoryId: q.categoryId,
  }
  if (q.q) {
    where.OR = [{ name: { contains: q.q } }, { slug: { contains: q.q.toLowerCase() } }, { variants: { some: { sku: { contains: q.q.toUpperCase() } } } }]
  }
  if (q.stock === 'out') where.variants = { some: { isActive: true, stock: 0 } }
  if (q.stock === 'low') where.variants = { some: { isActive: true, stock: { gt: 0, lte: LOW_STOCK_THRESHOLD } } }

  const orderBy: Prisma.ProductOrderByWithRelationInput = {
    newest: { createdAt: 'desc' as const },
    oldest: { createdAt: 'asc' as const },
    name: { name: 'asc' as const },
    'price-asc': { price: 'asc' as const },
    'price-desc': { price: 'desc' as const },
    'stock-asc': { createdAt: 'desc' as const }, // stock is summed below, then sorted
  }[q.sort]

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    q.sort === 'stock-asc'
      ? prisma.product.findMany({ where, include: productInclude })
      : prisma.product.findMany({ where, include: productInclude, orderBy: [orderBy, { id: 'asc' }], ...skipTake(q.page, q.pageSize) }),
  ])

  let items = rows.map(serializeProduct)
  if (q.sort === 'stock-asc') {
    items = items.sort((a, b) => a.totalStock - b.totalStock || a.name.localeCompare(b.name)).slice((q.page - 1) * q.pageSize, q.page * q.pageSize)
  }
  return paginate(items, total, q.page, q.pageSize)
}

export const getProduct = async (id: string) => {
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude })
  if (!product) throw notFound('This product does not exist.')
  return serializeProduct(product)
}

/** Checks that run before saving, so the admin gets a clear message on the exact field. */
const assertSaveable = async (values: ProductValues, slug: string, productId?: string) => {
  const slugOwner = await prisma.product.findUnique({ where: { slug }, select: { id: true } })
  if (slugOwner && slugOwner.id !== productId) {
    throw conflict('Another product already uses this web address.', { slug: 'Already used by another product.' })
  }

  const skus = values.variants.map((v) => v.sku)
  const clashes = await prisma.productVariant.findMany({
    where: { sku: { in: skus }, ...(productId ? { productId: { not: productId } } : {}) },
    select: { sku: true },
  })
  if (clashes.length > 0) {
    const fields: Record<string, string> = {}
    values.variants.forEach((v, i) => {
      if (clashes.some((c) => c.sku === v.sku)) fields[`variants.${i}.sku`] = 'Already used by another product.'
    })
    throw conflict(`SKU ${clashes.map((c) => c.sku).join(', ')} is already used by another product.`, fields)
  }

  if (values.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: values.categoryId } })
    if (!category) throw badRequest('Choose a category that exists.', { categoryId: 'This category no longer exists.' })
    if (category.department !== values.department) {
      throw badRequest('The category belongs to a different department.', { categoryId: `This category is in ${category.department.toLowerCase()}.` })
    }
  }

  values.images.forEach((img, i) => {
    if (!isAllowedImageUrl(storedImageUrl(img.url))) {
      throw badRequest('One of the photos has an address we can’t use.', { [`images.${i}.url`]: 'Upload the photo, or use an https link.' })
    }
  })
}

const productData = (values: ProductValues, slug: string) => ({
  name: values.name,
  slug,
  description: values.description,
  department: values.department,
  categoryId: values.categoryId,
  status: values.status,
  price: values.price,
  compareAtPrice: values.compareAtPrice,
  badge: values.badge,
  occasion: values.occasion,
})

const imageRows = (values: ProductValues) =>
  values.images.map((img, position) => ({ url: storedImageUrl(img.url), alt: img.alt || values.name, position }))

const variantRow = (v: ProductValues['variants'][number]) => ({
  sku: v.sku,
  color: v.color,
  colorHex: v.colorHex ?? null,
  size: v.size,
  stock: v.stock,
  price: v.price ?? null,
  isActive: v.isActive,
})

export const createProduct = async (body: unknown, adminId: string) => {
  const values = productInputSchema.parse(body)
  const slug = values.slug ?? slugify(values.name)
  if (!slug) throw badRequest('Enter a product name with letters or numbers.', { name: 'Use letters or numbers.' })
  await assertSaveable(values, slug)

  const product = await prisma.product.create({
    data: {
      ...productData(values, slug),
      images: { create: imageRows(values) },
      variants: { create: values.variants.map(variantRow) },
    },
    include: productInclude,
  })
  await logActivity({ adminId, action: 'product.create', entityType: 'Product', entityId: product.id, details: { name: product.name } })
  return serializeProduct(product)
}

export const updateProduct = async (id: string, body: unknown, adminId: string) => {
  const values = productInputSchema.parse(body)
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { variants: { include: { _count: { select: { orderItems: true } } } } },
  })
  if (!existing) throw notFound('This product does not exist.')
  const ownIds = new Set(existing.variants.map((v) => v.id))
  for (const [i, v] of values.variants.entries()) {
    if (v.id && !ownIds.has(v.id)) throw badRequest('A variant does not belong to this product.', { [`variants.${i}.id`]: 'Unknown variant.' })
  }
  const slug = values.slug ?? existing.slug
  await assertSaveable(values, slug, id)
  const keptIds = new Set(values.variants.flatMap((v) => (v.id ? [v.id] : [])))
  const removed = existing.variants.filter((v) => !keptIds.has(v.id))
  // Variants on past orders are switched off instead of deleted, so order history stays intact.
  const toDeactivate = removed.filter((v) => v._count.orderItems > 0)
  const toDelete = removed.filter((v) => v._count.orderItems === 0)

  const product = await prisma.$transaction(async (tx) => {
    await tx.productVariant.deleteMany({ where: { id: { in: toDelete.map((v) => v.id) } } })
    await tx.productVariant.updateMany({ where: { id: { in: toDeactivate.map((v) => v.id) } }, data: { isActive: false } })
    for (const [i, v] of values.variants.entries()) {
      if (!v.id) {
        await tx.productVariant.create({ data: { ...variantRow(v), productId: id } })
        continue
      }
      const { stock, ...rest } = variantRow(v)
      if (v.stockSeen === undefined) {
        await tx.productVariant.update({ where: { id: v.id }, data: { ...rest, stock } })
      } else if (stock === v.stockSeen) {
        // Stock wasn't edited: leave it as it is now, including anything sold while the form was open
        await tx.productVariant.update({ where: { id: v.id }, data: rest })
      } else {
        // Stock was edited: only write it if nothing sold since the form opened, so a sale is never undone
        const { count } = await tx.productVariant.updateMany({ where: { id: v.id, stock: v.stockSeen }, data: { ...rest, stock } })
        if (count === 0) {
          const now = await tx.productVariant.findUniqueOrThrow({ where: { id: v.id }, select: { stock: true } })
          throw new AppError(409, 'STOCK_CHANGED', `Stock for ${v.sku} changed while you were editing (it is now ${now.stock}). Check the number and save again.`, {
            [`variants.${i}.stock`]: `Now ${now.stock}. Orders came in.`,
          })
        }
      }
    }
    await tx.productImage.deleteMany({ where: { productId: id } })
    return tx.product.update({
      where: { id },
      data: { ...productData(values, slug), images: { create: imageRows(values) } },
      include: productInclude,
    })
  })

  const changed = (['name', 'price', 'compareAtPrice', 'status', 'categoryId'] as const).filter(
    (key) => existing[key] !== product[key],
  )
  await logActivity({
    adminId,
    action: 'product.update',
    entityType: 'Product',
    entityId: id,
    details: {
      name: product.name,
      changed,
      ...(changed.includes('price') ? { price: { from: existing.price, to: product.price } } : {}),
      stock: Object.fromEntries(
        product.variants
          .map((v) => [v.sku, { from: existing.variants.find((e) => e.id === v.id)?.stock ?? null, to: v.stock }] as const)
          .filter(([, s]) => s.from !== s.to),
      ),
      removedVariants: removed.map((v) => v.sku),
    },
  })
  return serializeProduct(product)
}

export const setProductStatus = async (id: string, status: ProductStatus, adminId: string) => {
  const existing = await prisma.product.findUnique({ where: { id }, include: { _count: { select: { images: true } } } })
  if (!existing) throw notFound('This product does not exist.')
  if (status === 'ACTIVE' && existing._count.images === 0) throw badRequest('Add at least one photo before publishing.')
  const product = await prisma.product.update({ where: { id }, data: { status }, include: productInclude })
  await logActivity({ adminId, action: 'product.status', entityType: 'Product', entityId: id, details: { name: product.name, from: existing.status, to: status } })
  return serializeProduct(product)
}

export const deleteProduct = async (id: string, adminId: string) => {
  const existing = await prisma.product.findUnique({ where: { id }, include: { _count: { select: { orderItems: true } } } })
  if (!existing) throw notFound('This product does not exist.')
  if (existing._count.orderItems > 0) {
    throw conflict('This product is on past orders, so it can’t be deleted. Archive it instead to hide it from the store.')
  }
  await prisma.product.delete({ where: { id } })
  await logActivity({ adminId, action: 'product.delete', entityType: 'Product', entityId: id, details: { name: existing.name } })
}
