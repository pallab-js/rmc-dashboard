import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../stores/auth'
import { useTheme } from '../stores/theme'
import { ROLE_LABELS, can } from '../lib/permissions'
import type { Permission } from '../types'

const NAV = [
  { to: '/', label: 'Overview', end: true },
  { to: '/orders', label: 'Orders', perm: 'orders:read' as Permission },
  { to: '/production', label: 'Production', perm: 'production:read' as Permission },
  { to: '/dispatch', label: 'Dispatch', perm: 'dispatch:read' as Permission },
  { to: '/inventory', label: 'Inventory', perm: 'inventory:read' as Permission },
  { to: '/qc', label: 'QC Lab', perm: 'qc:read' as Permission },
  { to: '/maintenance', label: 'Maintenance', perm: 'maintenance:read' as Permission },
  { to: '/admin', label: 'Admin', perm: 'admin:manage' as Permission },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  if (!user) return null

  const visible = NAV.filter(n => !n.perm || can(user.role, n.perm))

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded-lg focus:bg-sky-600 focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <aside className="flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-200 p-4 dark:border-slate-700">
          <div className="text-sm font-bold text-sky-600 dark:text-sky-400">RMC Plant Ops</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Pasighat, Arunachal Pradesh</div>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {visible.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${isActive
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-3 text-xs dark:border-slate-700">
          <div className="font-medium">{user.name}</div>
          <div className="text-slate-500 dark:text-slate-400">{ROLE_LABELS[user.role]}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-800">
          <span className="text-sm text-slate-500 dark:text-slate-400">Batching plant operations · IST</span>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-ghost" aria-label="Toggle theme">
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
            <button
              className="btn-ghost"
              onClick={() => { logout(); navigate('/login') }}
            >
              Sign out
            </button>
          </div>
        </header>
        <main id="main" className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
