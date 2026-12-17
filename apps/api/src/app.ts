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

export const createApp = () => {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1) // correct client IPs behind a hosting proxy, for rate limits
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

  app.use('/api/health', healthRouter)
  app.use('/api/admin/auth', adminAuthRouter)
  app.use('/api/admin/stats', adminStatsRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
