import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import type { MaintenanceRecord } from '../types'

const TYPE_STYLE: Record<MaintenanceRecord['type'], string> = {
  scheduled: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  breakdown: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  calibration: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
}

export default function Maintenance() {
  const records = useLiveQuery(() => db.maintenance.orderBy('date').reverse().toArray(), [])
  if (!records) return <p className="text-slate-500">Loading…</p>

  const totalDowntime = records.reduce((s, r) => s + r.downtimeMins, 0)
  const breakdowns = records.filter(r => r.type === 'breakdown')
  const open = records.filter(r => r.status !== 'done')

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Maintenance & Downtime</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card"><div className="text-xs uppercase text-slate-500">Total downtime</div><div className="text-xl font-bold">{(totalDowntime / 60).toFixed(1)} h</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Breakdowns</div><div className="text-xl font-bold text-red-600">{breakdowns.length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Open jobs</div><div className="text-xl font-bold">{open.length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Avg breakdown</div><div className="text-xl font-bold">{breakdowns.length ? Math.round(breakdowns.reduce((s, r) => s + r.downtimeMins, 0) / breakdowns.length) : 0} min</div></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[780px]">
          <thead><tr>
            <th className="th">Date</th><th className="th">Asset</th><th className="th">Type</th>
            <th className="th">Downtime</th><th className="th">Assigned</th><th className="th">Status</th><th className="th">Notes</th>
          </tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td">{new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                <td className="td font-medium">{r.asset}</td>
                <td className="td"><span className={`badge ${TYPE_STYLE[r.type]}`}>{r.type}</span></td>
                <td className="td">{r.downtimeMins} min</td>
                <td className="td">{r.assignedTo}</td>
                <td className="td">{r.status}</td>
                <td className="td max-w-[240px] truncate" title={r.notes}>{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
