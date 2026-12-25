import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { reseed, DEMO_USERS } from '../lib/seed'
import { ROLE_LABELS } from '../lib/permissions'
import { useAuth } from '../stores/auth'

export default function Admin() {
  const counts = useLiveQuery(async () => ({
    orders: await db.orders.count(),
    batches: await db.batches.count(),
    dispatches: await db.dispatches.count(),
    inventory: await db.inventory.count(),
    qc: await db.qcTests.count(),
    maintenance: await db.maintenance.count(),
    users: await db.users.count(),
  }), [])
  const me = useAuth(s => s.user)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function doReseed() {
    if (!confirm('Reset all local data to demo seed? This replaces everything in this browser.')) return
    setBusy(true)
    try {
      await reseed()
      setMsg('Demo data reset.')
    } finally {
      setBusy(false)
      setTimeout(() => setMsg(''), 3000)
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Admin</h1>

      <div className="card">
        <h2 className="mb-2 text-sm font-semibold">Demo users (seeded, local-only)</h2>
        <table className="w-full">
          <thead><tr><th className="th">Username</th><th className="th">Name</th><th className="th">Role</th></tr></thead>
          <tbody>
            {DEMO_USERS.map(u => (
              <tr key={u.username} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td font-mono">{u.username}</td>
                <td className="td">{u.name}</td>
                <td className="td">{ROLE_LABELS[u.role]}{me?.username === u.username && ' (you)'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 className="mb-2 text-sm font-semibold">Local database</h2>
        {counts && (
          <div className="mb-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
            <div>Orders: <b>{counts.orders}</b></div>
            <div>Batches: <b>{counts.batches}</b></div>
            <div>Dispatches: <b>{counts.dispatches}</b></div>
            <div>Inventory: <b>{counts.inventory}</b></div>
            <div>QC tests: <b>{counts.qc}</b></div>
            <div>Maintenance: <b>{counts.maintenance}</b></div>
            <div>Users: <b>{counts.users}</b></div>
          </div>
        )}
        <button className="btn" onClick={doReseed} disabled={busy}>{busy ? 'Resetting…' : 'Reset demo data'}</button>
        {msg && <span className="ml-3 text-sm text-emerald-600">{msg}</span>}
        <p className="mt-2 text-xs text-slate-500">Data lives only in this browser (IndexedDB). Nothing is sent over the network.</p>
      </div>
    </div>
  )
}
