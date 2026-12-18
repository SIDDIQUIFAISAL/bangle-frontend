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
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`).join('\n')
  throw new Error(`Invalid API settings (check apps/api/.env):\n${problems}`)
}

export const env = parsed.data
export const isProduction = env.NODE_ENV === 'production'
