import { z } from 'zod'

/**
 * Every setting the API needs, checked once at startup. A missing or weak
 * value stops the server with a clear message instead of failing later.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  /** Public address of this API, used to build links to uploaded photos. */
  PUBLIC_URL: z.url().default('http://localhost:4000').transform((url) => url.replace(/\/+$/, '')),
  UPLOADS_DIR: z.string().default('uploads'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:5174')
    .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean)),
  /**
   * How many proxies sit in front of the API (0 when it is reached directly).
   * Only then is the forwarded client address trusted; otherwise anyone could
   * fake a new address per request and slip past the sign-in and order limits.
   */
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n')
  throw new Error(`Invalid API settings (check apps/api/.env):\n${problems}`)
}

const isLocal = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(url)

// In production the defaults (localhost addresses) would be wrong, so they must be set explicitly
if (parsed.data.NODE_ENV === 'production') {
  const problems: string[] = []
  if (!process.env.PUBLIC_URL || !parsed.data.PUBLIC_URL.startsWith('https://')) problems.push('PUBLIC_URL must be set to the API\'s https:// address')
  if (!process.env.CORS_ORIGINS || parsed.data.CORS_ORIGINS.some((origin) => isLocal(origin) || !origin.startsWith('https://'))) {
    problems.push('CORS_ORIGINS must list the store and admin https:// addresses')
  }
  if (problems.length) throw new Error(`Invalid API settings for production:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
}

export const env = parsed.data
export const isProduction = env.NODE_ENV === 'production'
