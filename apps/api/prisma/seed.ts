/**
 * Development seed. Safe to run more than once:
 * - creates (or updates the name/role of) the owner account from .env
 * - loads the store's sample catalogue only when the database has no products yet
 *
 * Run with: npm run db:seed -w @maison-ora/api
 */
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { adminPasswordSchema, rupeesToPaise, slugify, type Department } from '@maison-ora/shared'
import { PrismaClient } from '../src/generated/prisma/client.ts'
import { hashPassword } from '../src/lib/password.ts'
import { womenCategories, womenProducts } from '../../store/src/data/womenData.js'
import { menCategories, menProducts } from '../../store/src/data/menData.js'
import { toyCategories, toyProducts } from '../../store/src/data/toysData.js'
import { jewelryCategories, jewelryProducts } from '../../store/src/data/jewelryData.js'
import { collectionsCategories, collectionsProducts } from '../../store/src/data/collectionsData.js'

interface StoreProduct {
  id: number
  name: string
  category: string
  price: number
  originalPrice: number | null
  badge: string | null
  image: string
  colors: string[]
  occasion: string
  size: string
}
interface StoreCategory {
  name: string
  image?: string
}

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? 'file:./dev.db' }) })

const COLOR_NAMES: Record<string, string> = {
  '#1E6B4C': 'Emerald', '#1F3A60': 'Midnight Blue', '#222222': 'Black', '#264A7F': 'Royal Blue',
  '#7A1C28': 'Maroon', '#9E7448': 'Antique Gold', '#A1C4D0': 'Powder Blue', '#A3B19B': 'Sage',
  '#A82531': 'Red', '#C27C60': 'Terracotta', '#C59B27': 'Gold', '#D18D80': 'Rose Gold',
  '#D4AF37': 'Gold', '#E5E0D8': 'Pearl', '#E8B4B8': 'Blush Pink', '#EAE5D9': 'Ivory',
  '#F7F4EF': 'Off White', '#1F2A44': 'Navy', '#F4F1EA': 'White', '#5B7DB1': 'Blue',
  '#B8865B': 'Camel', '#5E6B45': 'Olive', '#8C8C8C': 'Grey', '#6B4A35': 'Brown',
  '#C8473D': 'Red', '#E8B931': 'Yellow', '#3E6FB0': 'Blue', '#4C8C57': 'Green',
  '#C9A57A': 'Natural', '#8A5A3B': 'Brown',
}

const colorOf = (value: string, index: number) => {
  if (value.startsWith('#')) {
    const hex = value.toUpperCase()
    return { name: COLOR_NAMES[hex] ?? `Colour ${index + 1}`, hex }
  }
  return { name: 'Multicolour', hex: null } // gradients such as the toys "multi" swatch
}

const catalogue: { department: Department; categories: StoreCategory[]; products: StoreProduct[] }[] = [
  { department: 'WOMEN', categories: womenCategories, products: womenProducts },
  { department: 'MEN', categories: menCategories, products: menProducts },
  { department: 'TOYS', categories: toyCategories, products: toyProducts },
  { department: 'JEWELRY', categories: jewelryCategories, products: jewelryProducts },
  { department: 'COLLECTIONS', categories: collectionsCategories, products: collectionsProducts },
]

async function seedOwner() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const name = process.env.SEED_ADMIN_NAME?.trim() || 'Store Owner'
  const password = process.env.SEED_ADMIN_PASSWORD ?? ''
  if (!email) throw new Error('Set SEED_ADMIN_EMAIL in apps/api/.env')
  const strong = adminPasswordSchema.safeParse(password)
  if (!strong.success) throw new Error(`SEED_ADMIN_PASSWORD is too weak: ${strong.error.issues[0]?.message}`)

  const existing = await prisma.admin.findUnique({ where: { email } })
  if (existing) {
    console.log(`Owner account already exists: ${email}`)
    return
  }
  await prisma.admin.create({ data: { email, name, role: 'OWNER', passwordHash: await hashPassword(password) } })
  console.log(`Created owner account: ${email}`)
}

async function seedCatalogue() {
  if ((await prisma.product.count()) > 0) {
    console.log('Products already exist, skipping the sample catalogue.')
    return
  }

  const usedSlugs = new Set<string>()
  let productCount = 0
  let variantCount = 0

  for (const { department, categories, products } of catalogue) {
    // One category per category name used by the products, with the store's image where there is one.
    const categoryIds = new Map<string, string>()
    const names = [...new Set(products.map((p) => p.category))]
    for (const [sortOrder, name] of names.entries()) {
      const image = categories.find((c) => c.name === name)?.image ?? null
      const category = await prisma.category.create({
        data: { name, slug: slugify(name), department, image, sortOrder },
      })
      categoryIds.set(name, category.id)
    }

    for (const product of products) {
      let slug = slugify(product.name)
      if (usedSlugs.has(slug)) slug = `${slug}-${department.toLowerCase()}`
      usedSlugs.add(slug)

      const skuBase = `${department.slice(0, 3)}-${String(product.id).padStart(3, '0')}`
      const colors = product.colors.map(colorOf)
      // Deterministic sample stock so every run gives the same numbers; one variant is low on stock.
      const variants = colors.map((color, i) => ({
        sku: `${skuBase}-${i + 1}`,
        color: color.name === 'Multicolour' || colors.filter((c) => c.name === color.name).length === 1 ? color.name : `${color.name} ${i + 1}`,
        colorHex: color.hex,
        size: product.size,
        stock: (product.id * 7 + i * 5) % 23 + (i === 0 && product.id % 6 === 0 ? 0 : 3),
      }))

      await prisma.product.create({
        data: {
          name: product.name,
          slug,
          department,
          categoryId: categoryIds.get(product.category),
          status: 'ACTIVE',
          price: rupeesToPaise(product.price),
          compareAtPrice: product.originalPrice ? rupeesToPaise(product.originalPrice) : null,
          badge: product.badge,
          occasion: product.occasion,
          images: { create: [{ url: product.image, alt: product.name, position: 0 }] },
          variants: { create: variants },
        },
      })
      productCount += 1
      variantCount += variants.length
    }
  }
  console.log(`Loaded ${productCount} products with ${variantCount} variants.`)
}

try {
  await seedOwner()
  await seedCatalogue()
} finally {
  await prisma.$disconnect()
}
