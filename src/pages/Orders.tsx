import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { can } from '../lib/permissions'
import { useAuth } from '../stores/auth'
import type { Order } from '../types'

const STATUS_STYLE: Record<Order['status'], string> = {
  pending: 'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200',
  scheduled: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  'in-progress': 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
}

const NEXT: Record<string, Order['status']> = {
  pending: 'scheduled', scheduled: 'in-progress', 'in-progress': 'delivered',
}

export default function Orders() {
  const user = useAuth(s => s.user)
  const orders = useLiveQuery(() => db.orders.orderBy('id').reverse().toArray(), [])
  const canWrite = user ? can(user.role, 'orders:write') : false

  async function advance(o: Order) {
    const next = NEXT[o.status]
    if (next) await db.orders.update(o.id, {
      status: next,
      deliveredM3: next === 'delivered' ? o.volumeM3 : o.deliveredM3,
    })
  }

  if (!orders) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Orders</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead><tr>
            <th className="th">Order</th><th className="th">Customer / Site</th><th className="th">Grade</th>
            <th className="th">Volume</th><th className="th">Progress</th><th className="th">Status</th>
            <th className="th">Required</th>{canWrite && <th className="th">Action</th>}
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td font-medium">{o.orderNo}</td>
                <td className="td"><div>{o.customer}</div><div className="text-xs text-slate-500">{o.site}</div></td>
                <td className="td">{o.grade}</td>
                <td className="td">{o.volumeM3} m³</td>
                <td className="td">{o.deliveredM3}/{o.volumeM3} m³</td>
                <td className="td"><span className={`badge ${STATUS_STYLE[o.status]}`}>{o.status}</span></td>
                <td className="td">{new Date(o.requiredDate).toLocaleDateString('en-IN')}</td>
                {canWrite && (
                  <td className="td">
                    {NEXT[o.status] && <button className="btn-ghost" onClick={() => advance(o)}>→ {NEXT[o.status]}</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
