import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'

const STATUS_STYLE: Record<string, string> = {
  queued: 'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200',
  mixing: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  dispatched: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
}

export default function Production() {
  const batches = useLiveQuery(() => db.batches.orderBy('id').reverse().toArray(), [])
  if (!batches) return <p className="text-slate-500">Loading…</p>

  const lineM3 = (line: string) => batches.filter(b => b.plantLine === line && b.status !== 'rejected').reduce((s, b) => s + b.volumeM3, 0)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Production Batches</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card"><div className="text-xs uppercase text-slate-500">Line-1 total</div><div className="text-xl font-bold">{lineM3('Line-1').toFixed(0)} m³</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Line-2 total</div><div className="text-xl font-bold">{lineM3('Line-2').toFixed(0)} m³</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Queued</div><div className="text-xl font-bold">{batches.filter(b => b.status === 'queued').length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Rejected</div><div className="text-xl font-bold">{batches.filter(b => b.status === 'rejected').length}</div></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead><tr>
            <th className="th">Batch</th><th className="th">Grade</th><th className="th">Volume</th>
            <th className="th">Line</th><th className="th">Operator</th><th className="th">Started</th><th className="th">Status</th>
          </tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td font-medium">{b.batchNo}</td>
                <td className="td">{b.grade}</td>
                <td className="td">{b.volumeM3} m³</td>
                <td className="td">{b.plantLine}</td>
                <td className="td">{b.operator}</td>
                <td className="td">{new Date(b.startedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                <td className="td"><span className={`badge ${STATUS_STYLE[b.status]}`}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
