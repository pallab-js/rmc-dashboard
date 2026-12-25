import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import type { Dispatch } from '../types'

const STATUS_STYLE: Record<Dispatch['status'], string> = {
  loading: 'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200',
  'in-transit': 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  delayed: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
}

export default function Dispatch() {
  const dispatches = useLiveQuery(() => db.dispatches.orderBy('id').reverse().toArray(), [])
  if (!dispatches) return <p className="text-slate-500">Loading…</p>

  const delays = dispatches.filter(d => d.status === 'delayed')
  const avgMins = (() => {
    const done = dispatches.filter(d => d.deliveredAt)
    if (!done.length) return 0
    const total = done.reduce((s, d) => s + (new Date(d.deliveredAt!).getTime() - new Date(d.departedAt).getTime()), 0)
    return Math.round(total / done.length / 60000)
  })()

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Dispatch & Fleet</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card"><div className="text-xs uppercase text-slate-500">Active trips</div><div className="text-xl font-bold">{dispatches.filter(d => d.status === 'in-transit' || d.status === 'loading').length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Delayed</div><div className="text-xl font-bold text-red-600">{delays.length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Avg transit</div><div className="text-xl font-bold">{avgMins} min</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Fleet size</div><div className="text-xl font-bold">{new Set(dispatches.map(d => d.vehicleNo)).size}</div></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead><tr>
            <th className="th">Dispatch</th><th className="th">Vehicle</th><th className="th">Driver</th>
            <th className="th">Site</th><th className="th">Volume</th><th className="th">Departed</th><th className="th">Status</th>
          </tr></thead>
          <tbody>
            {dispatches.map(d => (
              <tr key={d.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td font-medium">{d.dispatchNo}</td>
                <td className="td font-mono text-xs">{d.vehicleNo}</td>
                <td className="td">{d.driver}</td>
                <td className="td">{d.site}</td>
                <td className="td">{d.volumeM3} m³</td>
                <td className="td">{new Date(d.departedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="td"><span className={`badge ${STATUS_STYLE[d.status]}`}>{d.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
