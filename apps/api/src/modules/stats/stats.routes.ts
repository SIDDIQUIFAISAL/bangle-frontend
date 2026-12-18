import { Router } from 'express'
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
