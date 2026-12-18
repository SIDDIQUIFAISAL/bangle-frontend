import {
  calculateTotals,
  canTransition,
  orderListQuerySchema,
  orderStatusChangeSchema,
  placeOrderSchema,
  ORDER_STATUSES,
  RESTOCKING_STATUSES,
  type OrderStatus,
} from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { Prisma } from '../../generated/prisma/client.ts'
import { AppError, conflict, notFound } from '../../lib/errors.ts'
import { logActivity } from '../../lib/activity.ts'
import { paginate, skipTake } from '../../lib/pagination.ts'
import { publicImageUrl } from '../../lib/media.ts'

type Tx = Prisma.TransactionClient

/** MO-2026-000123: the year plus a running number for that year. */
const nextOrderNumber = async (tx: Tx) => {
  const year = new Date().getFullYear()
  const prefix = `MO-${year}-`
  const last = await tx.order.findFirst({ where: { number: { startsWith: prefix } }, orderBy: { number: 'desc' }, select: { number: true } })
  const next = last ? Number(last.number.slice(prefix.length)) + 1 : 1
  return `${prefix}${String(next).padStart(6, '0')}`
}

/**
 * Places an order. Everything happens in one transaction: prices are read
 * from the database (never trusted from the browser), each item's stock is
 * reduced only if enough is left, and if anything fails nothing is saved.
 */
export const placeOrder = async (body: unknown) => {
  const input = placeOrderSchema.parse(body)

  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const variants = await tx.productVariant.findMany({
          where: { id: { in: input.items.map((i) => i.variantId) } },
          include: { product: { include: { images: { orderBy: { position: 'asc' }, take: 1 } } } },
        })
        const byId = new Map(variants.map((v) => [v.id, v]))

        const lines = input.items.map((item, i) => {
          const variant = byId.get(item.variantId)
          if (!variant || !variant.isActive || variant.product.status !== 'ACTIVE') {
            throw conflict('An item in your bag is no longer available. Please remove it and try again.', {
              [`items.${i}`]: 'No longer available.',
            })
          }
          const unitPrice = variant.price ?? variant.product.price
          return { item, variant, unitPrice, compareAtPrice: variant.product.compareAtPrice, quantity: item.quantity }
        })

        for (const [i, line] of lines.entries()) {
          // Only succeeds if enough stock is left at this moment, so two buyers can never both get the last one.
          const { count } = await tx.productVariant.updateMany({
            where: { id: line.variant.id, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          })
          if (count === 0) {
            const current = await tx.productVariant.findUniqueOrThrow({ where: { id: line.variant.id }, select: { stock: true } })
            const name = `${line.variant.product.name} (${line.variant.color}, ${line.variant.size})`
            throw new AppError(409, 'OUT_OF_STOCK',
              current.stock === 0 ? `${name} has just sold out.` : `Only ${current.stock} of ${name} left.`,
              { [`items.${i}`]: current.stock === 0 ? 'Sold out.' : `Only ${current.stock} left.` })
          }
        }

        const totals = calculateTotals(lines, input.giftWrap)

        const customer = await tx.customer.upsert({
          where: { email: input.contact.email },
          create: { email: input.contact.email, name: input.address.fullName, phone: input.contact.phone },
          update: { phone: input.contact.phone },
        })

        return tx.order.create({
          data: {
            number: await nextOrderNumber(tx),
            customerId: customer.id,
            status: 'PLACED',
            paymentMethod: input.paymentMethod,
            paymentStatus: 'PENDING',
            email: input.contact.email,
            phone: input.contact.phone,
            fullName: input.address.fullName,
            addressLine1: input.address.line1,
            addressLine2: input.address.line2,
            city: input.address.city,
            state: input.address.state,
            pin: input.address.pin,
            subtotal: totals.subtotal,
            discount: totals.discount,
            giftWrapFee: totals.giftWrapFee,
            deliveryFee: totals.deliveryFee,
            taxIncluded: totals.taxIncluded,
            total: totals.total,
            notes: input.notes,
            items: {
              create: lines.map((line) => ({
                productId: line.variant.productId,
                variantId: line.variant.id,
                name: line.variant.product.name,
                sku: line.variant.sku,
                color: line.variant.color,
                size: line.variant.size,
                image: line.variant.product.images[0]?.url ?? '',
                unitPrice: line.unitPrice,
                compareAtPrice: line.compareAtPrice,
                quantity: line.quantity,
                lineTotal: line.unitPrice * line.quantity,
              })),
            },
            statusEvents: { create: { toStatus: 'PLACED', note: 'Order placed in the store.' } },
          },
          include: { items: true },
        })
      })
    } catch (error) {
      // Two orders took the same number at the same moment: try again with the next one.
      const numberClash = error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
      if (numberClash && attempt < 3) continue
      throw error
    }
  }
}

/** What the shopper sees after ordering. */
export const toReceipt = (order: Awaited<ReturnType<typeof placeOrder>>) => ({
  number: order.number,
  status: order.status,
  placedAt: order.createdAt,
  paymentMethod: order.paymentMethod,
  email: order.email,
  fullName: order.fullName,
  address: { line1: order.addressLine1, line2: order.addressLine2, city: order.city, state: order.state, pin: order.pin },
  items: order.items.map((i) => ({ name: i.name, color: i.color, size: i.size, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal, image: i.image ? publicImageUrl(i.image) : '' })),
  totals: { subtotal: order.subtotal, discount: order.discount, giftWrapFee: order.giftWrapFee, deliveryFee: order.deliveryFee, taxIncluded: order.taxIncluded, total: order.total },
})

// ───────────── Admin ─────────────

export const listOrders = async (query: unknown) => {
  const q = orderListQuerySchema.parse(query)
  const where: Prisma.OrderWhereInput = { status: q.status }
  if (q.q) {
    const term = q.q.trim()
    where.OR = [
      { number: { contains: term.toUpperCase() } },
      { email: { contains: term.toLowerCase() } },
      { fullName: { contains: term } },
      { phone: { contains: term.replace(/\D/g, '') || term } },
    ]
  }
  const [total, orders, grouped] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...skipTake(q.page, q.pageSize),
      include: { items: { select: { quantity: true } } },
    }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
  ])
  const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>
  for (const row of grouped) statusCounts[row.status as OrderStatus] = row._count._all

  return {
    ...paginate(
      orders.map((o) => ({
        id: o.id,
        number: o.number,
        status: o.status as OrderStatus,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        fullName: o.fullName,
        email: o.email,
        city: o.city,
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
        total: o.total,
        createdAt: o.createdAt,
      })),
      total,
      q.page,
      q.pageSize,
    ),
    statusCounts,
  }
}

export const getOrder = async (id: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { orderBy: { id: 'asc' } },
      statusEvents: { orderBy: { createdAt: 'asc' }, include: { admin: { select: { name: true } } } },
      customer: { select: { id: true, name: true, email: true, _count: { select: { orders: true } } } },
    },
  })
  if (!order) throw notFound('This order does not exist.')
  return {
    ...order,
    status: order.status as OrderStatus,
    items: order.items.map((i) => ({ ...i, image: i.image ? publicImageUrl(i.image) : '' })),
    statusEvents: order.statusEvents.map((e) => ({ id: e.id, fromStatus: e.fromStatus, toStatus: e.toStatus, note: e.note, by: e.admin?.name ?? null, createdAt: e.createdAt })),
    customer: order.customer ? { id: order.customer.id, name: order.customer.name, email: order.customer.email, orderCount: order.customer._count.orders } : null,
  }
}

/**
 * Moves an order to its next status. Only the moves in ORDER_TRANSITIONS are
 * allowed; cancelling or returning puts the items back into stock.
 */
export const changeOrderStatus = async (id: string, body: unknown, adminId: string) => {
  const { status: to, note } = orderStatusChangeSchema.parse(body)
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } })
  if (!order) throw notFound('This order does not exist.')
  const from = order.status as OrderStatus
  if (!canTransition(from, to)) {
    throw conflict(`An order that is ${from.toLowerCase()} can't be marked ${to.toLowerCase()}.`)
  }

  let paymentStatus = order.paymentStatus
  if (to === 'DELIVERED' && order.paymentMethod === 'COD') paymentStatus = 'PAID'
  if (RESTOCKING_STATUSES.includes(to) && order.paymentStatus === 'PAID') paymentStatus = 'REFUND_DUE'

  await prisma.$transaction(async (tx) => {
    // Guard against two people changing the same order at once.
    const { count } = await tx.order.updateMany({ where: { id, status: from }, data: { status: to, paymentStatus } })
    if (count === 0) throw conflict('Someone else just changed this order. Refresh to see its latest status.')

    if (RESTOCKING_STATUSES.includes(to)) {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } })
        }
      }
    }
    await tx.orderStatusEvent.create({ data: { orderId: id, fromStatus: from, toStatus: to, note, adminId } })
  })

  await logActivity({ adminId, action: 'order.status', entityType: 'Order', entityId: id, details: { number: order.number, from, to, note } })
  return getOrder(id)
}
