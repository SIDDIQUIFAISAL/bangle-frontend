import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { pinoHttp } from 'pino-http'
import { env } from './config/env.ts'
import { logger } from './lib/logger.ts'
import { errorHandler, notFoundHandler } from './lib/errors.ts'
import { originCheck } from './middleware/originCheck.ts'
import { healthRouter } from './modules/health/health.routes.ts'
import { adminAuthRouter } from './modules/auth/auth.routes.ts'
import { adminStatsRouter } from './modules/stats/stats.routes.ts'
import { adminProductsRouter } from './modules/catalog/products.routes.ts'
import { adminCategoriesRouter } from './modules/catalog/categories.routes.ts'
import { catalogRouter } from './modules/catalog/catalog.routes.ts'
import { adminUploadsRouter } from './modules/uploads/uploads.routes.ts'
import { uploadsDir } from './lib/media.ts'
import { adminOrdersRouter, ordersRouter } from './modules/orders/orders.routes.ts'
import { formsRouter } from './modules/forms/forms.routes.ts'
import { adminCustomersRouter } from './modules/customers/customers.routes.ts'
import { adminMessagesRouter } from './modules/messages/messages.routes.ts'
import { adminSubscribersRouter } from './modules/subscribers/subscribers.routes.ts'
import { adminAdminsRouter } from './modules/admins/admins.routes.ts'

export const createApp = () => {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', env.TRUST_PROXY) // real client addresses behind a hosting proxy, for rate limits
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }))
  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url === '/api/health' },
      // Keep request logs short: method, URL, status and time
      serializers: { req: (req) => ({ method: req.method, url: req.url }), res: (res) => ({ statusCode: res.statusCode }) },
    }),
  )
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  app.use(originCheck(env.CORS_ORIGINS))

  // Uploaded product photos, readable by the store and admin on other origins
  app.use(
    '/uploads',
    (_req, res, next) => {
      res.set('Cross-Origin-Resource-Policy', 'cross-origin')
      next()
    },
    express.static(uploadsDir, { immutable: true, maxAge: '365d', index: false, dotfiles: 'deny' }),
  )

  app.use('/api/health', healthRouter)
  app.use('/api/catalog', catalogRouter)
  app.use('/api/orders', ordersRouter)
  app.use('/api/forms', formsRouter)
  app.use('/api/admin/auth', adminAuthRouter)
  app.use('/api/admin/stats', adminStatsRouter)
  app.use('/api/admin/products', adminProductsRouter)
  app.use('/api/admin/categories', adminCategoriesRouter)
  app.use('/api/admin/uploads', adminUploadsRouter)
  app.use('/api/admin/orders', adminOrdersRouter)
  app.use('/api/admin/customers', adminCustomersRouter)
  app.use('/api/admin/messages', adminMessagesRouter)
  app.use('/api/admin/subscribers', adminSubscribersRouter)
  app.use('/api/admin/admins', adminAdminsRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
