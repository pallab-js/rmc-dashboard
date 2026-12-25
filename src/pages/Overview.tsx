import { useLiveQuery } from 'dexie-react-hooks'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { db } from '../lib/db'

const GRADE_COLORS: Record<string, string> = {
  M20: '#0ea5e9', M25: '#14b8a6', M30: '#8b5cf6', M35: '#f59e0b', M40: '#ef4444',
}

const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

// Charts honour prefers-reduced-motion (recharts animates via JS, not CSS)
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Overview() {
  const data = useLiveQuery(async () => {
    const [orders, batches, dispatches, inventory, qc] = await Promise.all([
      db.orders.toArray(), db.batches.toArray(), db.dispatches.toArray(),
      db.inventory.toArray(), db.qcTests.toArray(),
    ])
    return { orders, batches, dispatches, inventory, qc }
  }, [])

  if (!data) return <p className="text-slate-500">Loading metrics…</p>

  const { orders, batches, dispatches, inventory, qc } = data
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const isToday = (s: string) => new Date(s) >= today

  const todayBatches = batches.filter(b => isToday(b.startedAt) && b.status !== 'rejected')
  const todayM3 = todayBatches.reduce((s, b) => s + b.volumeM3, 0)
  const todayDispatches = dispatches.filter(d => isToday(d.departedAt))
  const activeOrders = orders.filter(o => o.status !== 'cancelled' && o.status !== 'delivered')
  const fulfilment = orders.filter(o => o.status !== 'cancelled')
  const deliveredPct = fulfilment.length
    ? Math.round((fulfilment.reduce((s, o) => s + o.deliveredM3, 0) / fulfilment.reduce((s, o) => s + o.volumeM3, 0)) * 100)
    : 0
  const alerts = inventory.filter(i => i.stockQty < i.reorderLevel)
  const qcPass = qc.length ? Math.round((qc.filter(t => t.result === 'pass').length / qc.length) * 100) : 0
  const capacityM3PerDay = 300 // design capacity of 2-line plant
  const utilisation = Math.min(100, Math.round((todayM3 / capacityM3PerDay) * 100))

  // production trend: last 14 days
  const trend = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i)); d.setHours(0, 0, 0, 0)
    const next = new Date(d); next.setDate(d.getDate() + 1)
    const m3 = batches
      .filter(b => b.status !== 'rejected' && new Date(b.startedAt) >= d && new Date(b.startedAt) < next)
      .reduce((s, b) => s + b.volumeM3, 0)
    return { day: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), m3 }
  })

  const byGrade = GRADE_NAMES.map(g => ({
    name: g,
    m3: batches.filter(b => b.grade === g && b.status !== 'rejected').reduce((s, b) => s + b.volumeM3, 0),
  })).filter(d => d.m3 > 0)

  const dispatchByStatus = ['delivered', 'in-transit', 'loading', 'delayed'].map(s => ({
    name: s,
    count: dispatches.filter(d => d.status === s).length,
  }))

  const kpis = [
    { label: "Today's production", value: `${nf.format(todayM3)} m³`, sub: `${todayBatches.length} batches` },
    { label: 'Dispatches today', value: String(todayDispatches.length), sub: `${dispatches.filter(d => d.status === 'in-transit').length} in transit` },
    { label: 'Plant utilisation', value: `${utilisation}%`, sub: `of ${capacityM3PerDay} m³/day` },
    { label: 'Order fulfilment', value: `${deliveredPct}%`, sub: `${activeOrders.length} active orders` },
    { label: 'QC pass rate', value: `${qcPass}%`, sub: `${qc.length} tests` },
    { label: 'Inventory alerts', value: String(alerts.length), sub: alerts.length ? alerts.map(a => a.name.split(' ')[0]).join(', ') : 'all above reorder' },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Plant Overview</h1>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map(k => (
          <div key={k.label} className="card">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{k.label}</div>
            <div className="mt-1 text-2xl font-bold">{k.value}</div>
            <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400" title={k.sub}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-2 text-sm font-semibold">Production trend (14 days, m³)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.3} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={40} />
              <Tooltip />
              <Line type="monotone" dataKey="m3" stroke="#0ea5e9" strokeWidth={2} dot={false} isAnimationActive={!reduceMotion} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-2 text-sm font-semibold">Mix split by grade (m³)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byGrade} dataKey="m3" nameKey="name" innerRadius={55} outerRadius={85} label isAnimationActive={!reduceMotion}>
                {byGrade.map(d => <Cell key={d.name} fill={GRADE_COLORS[d.name] ?? '#64748b'} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-2 text-sm font-semibold">Dispatch status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dispatchByStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-2 text-sm font-semibold">Monthly order intake vs delivered (m³)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly(orders)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.3} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={40} />
              <Tooltip />
              <Legend />
              <Bar dataKey="ordered" name="Ordered" fill="#8b5cf6" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
              <Bar dataKey="delivered" name="Delivered" fill="#14b8a6" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

const GRADE_NAMES = ['M20', 'M25', 'M30', 'M35', 'M40']

function monthly(orders: { createdAt: string; volumeM3: number; deliveredM3: number }[]) {
  const map = new Map<string, { month: string; ordered: number; delivered: number }>()
  for (const o of orders) {
    const key = o.createdAt.slice(0, 7)
    const row = map.get(key) ?? { month: new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short' }), ordered: 0, delivered: 0 }
    row.ordered += o.volumeM3
    row.delivered += o.deliveredM3
    map.set(key, row)
  }
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month))
}
