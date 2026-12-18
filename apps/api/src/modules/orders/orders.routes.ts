import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { changeOrderStatus, getOrder, listOrders, placeOrder, toReceipt } from './orders.service.ts'

/** Public: placing an order from the store. Limited per IP to stop abuse. */
export const ordersRouter = Router()

const orderLimiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Too many orders from this connection. Please wait a few minutes.' } })
  },
})

ordersRouter.post('/', orderLimiter, async (req, res) => {
  const order = await placeOrder(req.body)
  res.status(201).json(toReceipt(order))
})

export const adminOrdersRouter = Router()
adminOrdersRouter.use(requireAdmin)

adminOrdersRouter.get('/', requirePermission('orders:read'), async (req, res) => {
  res.json(await listOrders(req.query))
})
adminOrdersRouter.get('/:id', requirePermission('orders:read'), async (req, res) => {
  res.json(await getOrder(req.params.id as string))
})
adminOrdersRouter.post('/:id/status', requirePermission('orders:write'), async (req, res) => {
  res.json(await changeOrderStatus(req.params.id as string, req.body, req.admin!.id))
})
