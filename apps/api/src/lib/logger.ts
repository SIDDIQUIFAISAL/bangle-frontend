import { pino } from 'pino'

const env = process.env.NODE_ENV

export const logger = pino({
  level: env === 'test' ? 'silent' : (process.env.LOG_LEVEL ?? 'info'),
  // Never write secrets to the logs
  redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]', '*.password', '*.passwordHash'],
  // Readable one-line logs while developing; JSON in production for log tools.
  transport: env === 'development' ? { target: 'pino-pretty', options: { colorize: true, singleLine: true, ignore: 'pid,hostname', translateTime: 'HH:MM:ss' } } : undefined,
})
