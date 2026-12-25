import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../stores/auth'
import { can, ROUTE_PERMISSIONS } from '../lib/permissions'
import type { Permission } from '../types'

/** Requires login; optionally requires a permission. */
export default function Guard({ perm, children }: { perm?: Permission; children: ReactNode }) {
  const user = useAuth(s => s.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (perm && !can(user.role, perm)) return <Navigate to="/" replace />
  return <>{children}</>
}

export function permForPath(pathname: string): Permission | undefined {
  return ROUTE_PERMISSIONS[pathname]
}
