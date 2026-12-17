import type { RequestHandler } from 'express'
import { forbidden } from '../lib/errors.ts'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF protection: browsers always send an Origin header on cross-site
 * requests that change data, so refuse any that don't come from our own apps.
 */
export const originCheck =
  (allowedOrigins: string[]): RequestHandler =>
  (req, _res, next) => {
    if (SAFE_METHODS.has(req.method)) return next()
    const origin = req.get('origin')
    if (origin && !allowedOrigins.includes(origin)) throw forbidden('Request origin not allowed.')
    next()
  }
