import type { Permission, Role } from '../types'

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Plant Manager',
  qc: 'QC Inspector',
  operator: 'Operator',
  viewer: 'Viewer',
}

const ALL: Permission[] = [
  'orders:read', 'orders:write',
  'production:read', 'production:write',
  'dispatch:read', 'dispatch:write',
  'inventory:read', 'inventory:write',
  'qc:read', 'qc:write',
  'maintenance:read', 'maintenance:write',
  'admin:manage',
]

const readAll: Permission[] = ALL.filter(p => p.endsWith(':read'))

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ALL,
  manager: [...readAll, 'orders:write', 'production:write', 'dispatch:write', 'inventory:write', 'maintenance:write'],
  qc: [...readAll, 'qc:write'],
  operator: [...readAll, 'production:write', 'dispatch:write'],
  viewer: readAll,
}

export function can(role: Role, perm: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(perm)
}

/** Routes gated by permission (read permission required to view). */
export const ROUTE_PERMISSIONS: Record<string, Permission> = {
  '/orders': 'orders:read',
  '/production': 'production:read',
  '/dispatch': 'dispatch:read',
  '/inventory': 'inventory:read',
  '/qc': 'qc:read',
  '/maintenance': 'maintenance:read',
  '/admin': 'admin:manage',
}
