import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { logger } from './logger.ts'
import { Prisma } from '../generated/prisma/client.ts'

/** Every API error is answered as { error: { code, message, fields? } }. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message)
  }
}

export const badRequest = (message: string, fields?: Record<string, string>) =>
  new AppError(400, 'BAD_REQUEST', message, fields)
export const unauthorized = (message = 'Please sign in.') => new AppError(401, 'UNAUTHORIZED', message)
export const forbidden = (message = 'You do not have permission to do this.') => new AppError(403, 'FORBIDDEN', message)
export const notFound = (message = 'Not found.') => new AppError(404, 'NOT_FOUND', message)
export const conflict = (message: string, fields?: Record<string, string>) =>
  new AppError(409, 'CONFLICT', message, fields)
export const tooManyRequests = (message: string) => new AppError(429, 'TOO_MANY_REQUESTS', message)

/** Turns Zod issues into { fieldName: firstMessage } for forms. */
export const zodFields = (error: ZodError): Record<string, string> => {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    fields[key] ??= issue.message
  }
  return fields
}

export const notFoundHandler: RequestHandler = (_req, _res, next) => next(notFound('This API route does not exist.'))

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } })
    return
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: { code: 'VALIDATION', message: 'Please check the highlighted fields.', fields: zodFields(err) } })
    return
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Safety nets; services check these cases first with friendlier messages.
    if (err.code === 'P2002') {
      res.status(409).json({ error: { code: 'CONFLICT', message: 'Something with these details already exists.' } })
      return
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } })
      return
    }
  }
  // Upload size limit from multer
  if (err?.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ error: { code: 'TOO_LARGE', message: 'Photos must be 8 MB or smaller.' } })
    return
  }
  // Malformed JSON body
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'BAD_JSON', message: 'The request body is not valid JSON.' } })
    return
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'TOO_LARGE', message: 'The request is too large.' } })
    return
  }
  logger.error({ err, method: req.method, url: req.originalUrl }, 'Unhandled error')
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong. Please try again.' } })
}
