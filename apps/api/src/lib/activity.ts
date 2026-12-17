import { prisma } from './prisma.ts'

/** Records who did what, for the admin activity log. */
export const logActivity = (entry: {
  adminId: string | null
  action: string
  entityType?: string
  entityId?: string
  details?: unknown
}) =>
  prisma.activityLog.create({
    data: {
      adminId: entry.adminId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      details: entry.details === undefined ? undefined : JSON.stringify(entry.details),
    },
  })
