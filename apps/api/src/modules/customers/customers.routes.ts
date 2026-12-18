import { Router } from 'express'
import { listQuerySchema } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import type { Prisma } from '../../generated/prisma/client.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { notFound } from '../../lib/errors.ts'
import { paginate, skipTake } from '../../lib/pagination.ts'
import { rupees, sendCsv } from '../../lib/csv.ts'

export const adminCustomersRouter = Router()
adminCustomersRouter.use(requireAdmin, requirePermission('customers:read'))

/** Cancelled and returned orders don't count towards what a customer spent. */
const COUNTED: Prisma.OrderWhereInput = { status: { notIn: ['CANCELLED', 'RETURNED'] } }

const searchWhere = (q?: string): Prisma.CustomerWhereInput =>
  q
    ? {
        OR: [
          { name: { contains: q } },
          { email: { contains: q.toLowerCase() } },
          { phone: { contains: q.replace(/\D/g, '') || q } },
        ],
      }
    : {}

/** Orders, spend and last order date for each customer id. */
const totalsFor = async (ids: string[]) => {
  const [counted, all] = await Promise.all([
    prisma.order.groupBy({ by: ['customerId'], where: { customerId: { in: ids }, ...COUNTED }, _sum: { total: true } }),
    prisma.order.groupBy({ by: ['customerId'], where: { customerId: { in: ids } }, _count: { _all: true }, _max: { createdAt: true } }),
  ])
  const spent = new Map(counted.map((r) => [r.customerId, r._sum.total ?? 0]))
  return new Map(
    all.map((r) => [r.customerId, { orderCount: r._count._all, lastOrderAt: r._max.createdAt, totalSpent: spent.get(r.customerId) ?? 0 }]),
  )
}

adminCustomersRouter.get('/', async (req, res) => {
  const q = listQuerySchema.parse(req.query)
  const where = searchWhere(q.q)
  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...skipTake(q.page, q.pageSize) }),
  ])
  const totals = await totalsFor(customers.map((c) => c.id))
  res.json(
    paginate(
      customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        createdAt: c.createdAt,
        hasAccount: !!c.passwordHash,
        orderCount: totals.get(c.id)?.orderCount ?? 0,
        totalSpent: totals.get(c.id)?.totalSpent ?? 0,
        lastOrderAt: totals.get(c.id)?.lastOrderAt ?? null,
      })),
      total,
      q.page,
      q.pageSize,
    ),
  )
})

adminCustomersRouter.get('/export.csv', async (_req, res) => {
  const customers = await prisma.customer.findMany({ orderBy: { createdAt: 'asc' } })
  const totals = await totalsFor(customers.map((c) => c.id))
  sendCsv(
    res,
    'customers',
    ['Name', 'Email', 'Phone', 'Orders', 'Total spent (INR)', 'Last order', 'First seen'],
    customers.map((c) => {
      const t = totals.get(c.id)
      return [c.name, c.email, c.phone ?? '', t?.orderCount ?? 0, rupees(t?.totalSpent ?? 0), t?.lastOrderAt ?? '', c.createdAt]
    }),
  )
})

adminCustomersRouter.get('/:id', async (req, res) => {
  const customer = await prisma.customer.findUnique({
    where: { id: req.params.id },
    include: {
      orders: {
        orderBy: { createdAt: 'desc' },
        select: { id: true, number: true, status: true, total: true, createdAt: true, city: true, state: true },
      },
    },
  })
  if (!customer) throw notFound('This customer does not exist.')
  const { passwordHash, orders, ...rest } = customer
  const totalSpent = orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'RETURNED').reduce((sum, o) => sum + o.total, 0)
  res.json({ ...rest, hasAccount: !!passwordHash, orders, orderCount: orders.length, totalSpent })
})
