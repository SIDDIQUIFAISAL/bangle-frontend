import { createApp } from './app.ts'
import { env } from './config/env.ts'
import { logger } from './lib/logger.ts'
import { prisma } from './lib/prisma.ts'

const server = createApp().listen(env.PORT, () => {
  logger.info(`API ready on http://localhost:${env.PORT}`)
})

const shutdown = async (signal: string) => {
  logger.info(`${signal} received, shutting down`)
  server.close()
  await prisma.$disconnect()
  process.exit(0)
}
process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
