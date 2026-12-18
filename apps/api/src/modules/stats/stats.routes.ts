import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../../lib/prisma.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'

export const LOW_STOCK_THRESHOLD = 5

export const adminStatsRouter = Router()
adminStatsRouter.use(requireAdmin, requirePermission('stats:read'))

/** Headline numbers for the admin dashboard. */
adminStatsRouter.get('/overview', async (_req, res) => {
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  const [byStatus, lowStock, outOfStock, stockUnits, ordersToday, pendingOrders, unreadMessages, lowStockItems] =
    await Promise.all([
      prisma.product.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.productVariant.count({
        where: { isActive: true, stock: { gt: 0, lte: LOW_STOCK_THRESHOLD }, product: { status: 'ACTIVE' } },
      }),
      prisma.productVariant.count({ where: { isActive: true, stock: 0, product: { status: 'ACTIVE' } } }),
      prisma.productVariant.aggregate({ _sum: { stock: true }, where: { isActive: true } }),
      prisma.order.aggregate({ _count: { _all: true }, _sum: { total: true }, where: { createdAt: { gte: startOfToday }, status: { notIn: ['CANCELLED', 'RETURNED'] } } }),
      prisma.order.count({ where: { status: { in: ['PLACED', 'CONFIRMED', 'PACKED'] } } }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.productVariant.findMany({
        where: { isActive: true, stock: { lte: LOW_STOCK_THRESHOLD }, product: { status: 'ACTIVE' } },
        orderBy: [{ stock: 'asc' }, { sku: 'asc' }],
        take: 8,
        select: {
          id: true,
          sku: true,
          color: true,
          size: true,
          stock: true,
          product: { select: { id: true, name: true, department: true, images: { take: 1, orderBy: { position: 'asc' }, select: { url: true } } } },
        },
      }),
    ])

  const productsByStatus = { DRAFT: 0, ACTIVE: 0, ARCHIVED: 0 } as Record<string, number>
  for (const row of byStatus) productsByStatus[row.status] = row._count._all

  res.json({
    products: {
      total: Object.values(productsByStatus).reduce((sum, n) => sum + n, 0),
      byStatus: productsByStatus,
      stockUnits: stockUnits._sum.stock ?? 0,
      lowStockVariants: lowStock,
      outOfStockVariants: outOfStock,
      lowStockThreshold: LOW_STOCK_THRESHOLD,
    },
    orders: {
      today: ordersToday._count._all,
      revenueToday: ordersToday._sum.total ?? 0, // paise
      pending: pendingOrders,
    },
    messages: { unread: unreadMessages },
    lowStockItems: lowStockItems.map((v) => ({
      variantId: v.id,
      productId: v.product.id,
      name: v.product.name,
      department: v.product.department,
      image: v.product.images[0]?.url ?? null,
      sku: v.sku,
      color: v.color,
      size: v.size,
      stock: v.stock,
    })),
  })
})

/** Orders and sales per day for the dashboard chart. Cancelled and returned orders are left out. */
adminStatsRouter.get('/sales', async (req, res) => {
  const { days } = z.object({ days: z.coerce.number().int().min(7).max(90).default(14) }).parse(req.query)
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (days - 1))

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: start }, status: { notIn: ['CANCELLED', 'RETURNED'] } },
    select: { createdAt: true, total: true },
  })

  const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const series = new Map<string, { date: string; orders: number; revenue: number }>()
  for (let i = 0; i < days; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    series.set(dayKey(d), { date: dayKey(d), orders: 0, revenue: 0 })
  }
  for (const order of orders) {
    const day = series.get(dayKey(order.createdAt))
    if (day) {
      day.orders += 1
      day.revenue += order.total
    }
  }
  res.json({ days: [...series.values()] })
})
