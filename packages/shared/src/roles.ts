/**
 * Admin roles, from most to least access.
 * OWNER: everything, including managing other admins.
 * MANAGER: products, categories, orders, customers, messages.
 * STAFF: view products, handle orders and messages.
 */
export const ADMIN_ROLES = ['OWNER', 'MANAGER', 'STAFF'] as const
export type AdminRole = (typeof ADMIN_ROLES)[number]

export const PERMISSIONS = {
  'admins:manage': ['OWNER'],
  'products:read': ['OWNER', 'MANAGER', 'STAFF'],
  'products:write': ['OWNER', 'MANAGER'],
  'orders:read': ['OWNER', 'MANAGER', 'STAFF'],
  'orders:write': ['OWNER', 'MANAGER', 'STAFF'],
  'customers:read': ['OWNER', 'MANAGER'],
  'customers:write': ['OWNER', 'MANAGER'],
  'messages:read': ['OWNER', 'MANAGER', 'STAFF'],
  'messages:delete': ['OWNER', 'MANAGER'],
  'stats:read': ['OWNER', 'MANAGER', 'STAFF'],
} as const satisfies Record<string, readonly AdminRole[]>

export type Permission = keyof typeof PERMISSIONS

export const can = (role: AdminRole, permission: Permission): boolean =>
  (PERMISSIONS[permission] as readonly AdminRole[]).includes(role)
