import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'

export default function Inventory() {
  const items = useLiveQuery(() => db.inventory.toArray(), [])
  if (!items) return <p className="text-slate-500">Loading…</p>

  const low = items.filter(i => i.stockQty < i.reorderLevel)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Inventory</h1>
      {low.length > 0 && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          ⚠ {low.length} material{low.length > 1 ? 's' : ''} below reorder level: {low.map(i => i.name).join(', ')}
        </div>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead><tr>
            <th className="th">Material</th><th className="th">Type</th><th className="th">Stock</th>
            <th className="th">Reorder level</th><th className="th">Supplier</th><th className="th">Updated</th><th className="th">Status</th>
          </tr></thead>
          <tbody>
            {items.map(i => {
              const isLow = i.stockQty < i.reorderLevel
              return (
                <tr key={i.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="td font-medium">{i.name}</td>
                  <td className="td">{i.material}</td>
                  <td className="td">{i.stockQty} {i.unit}</td>
                  <td className="td">{i.reorderLevel} {i.unit}</td>
                  <td className="td">{i.supplier}</td>
                  <td className="td">{new Date(i.updatedAt).toLocaleDateString('en-IN')}</td>
                  <td className="td">
                    <span className={`badge ${isLow ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'}`}>
                      {isLow ? 'reorder' : 'ok'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
