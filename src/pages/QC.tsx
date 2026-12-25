import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { can } from '../lib/permissions'
import { useAuth } from '../stores/auth'
import type { QcTest } from '../types'

const TYPE_LABEL: Record<QcTest['testType'], string> = {
  slump: 'Slump', cube: 'Cube strength', temperature: 'Concrete temp', 'air-content': 'Air content',
}

export default function QC() {
  const user = useAuth(s => s.user)
  const tests = useLiveQuery(() => db.qcTests.orderBy('id').reverse().limit(200).toArray(), [])
  const batches = useLiveQuery(() => db.batches.toArray(), [])
  const canWrite = user ? can(user.role, 'qc:write') : false
  const [form, setForm] = useState({ batchId: '', testType: 'slump', value: '' })
  const [msg, setMsg] = useState('')

  async function log(e: React.FormEvent) {
    e.preventDefault()
    const v = Number(form.value)
    if (!form.batchId || !Number.isFinite(v)) return
    const isSlump = form.testType === 'slump'
    await db.qcTests.add({
      batchId: Number(form.batchId),
      testType: form.testType as QcTest['testType'],
      value: v,
      unit: isSlump ? 'mm' : form.testType === 'cube' ? 'MPa' : form.testType === 'temperature' ? '°C' : '%',
      result: isSlump ? (v >= 75 && v <= 150 ? 'pass' : 'fail') : 'pass',
      testedBy: user?.name ?? 'unknown',
      testedAt: new Date().toISOString(),
    })
    setForm({ batchId: '', testType: 'slump', value: '' })
    setMsg('Test logged')
    setTimeout(() => setMsg(''), 2000)
  }

  if (!tests || !batches) return <p className="text-slate-500">Loading…</p>

  const passRate = tests.length ? Math.round((tests.filter(t => t.result === 'pass').length / tests.length) * 100) : 0
  const byType = (type: QcTest['testType']) => tests.filter(t => t.testType === type)
  const batchNo = (id: number) => batches.find(b => b.id === id)?.batchNo ?? `#${id}`

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">QC Lab</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card"><div className="text-xs uppercase text-slate-500">Overall pass rate</div><div className="text-xl font-bold">{passRate}%</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Slump tests</div><div className="text-xl font-bold">{byType('slump').length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Cube tests</div><div className="text-xl font-bold">{byType('cube').length}</div></div>
        <div className="card"><div className="text-xs uppercase text-slate-500">Failures</div><div className="text-xl font-bold text-red-600">{tests.filter(t => t.result === 'fail').length}</div></div>
      </div>

      {canWrite && (
        <form onSubmit={log} className="card flex flex-wrap items-end gap-3">
          <label className="text-sm">Batch
            <select className="input mt-1" value={form.batchId} onChange={e => setForm({ ...form, batchId: e.target.value })} required>
              <option value="">Select…</option>
              {batches.map(b => <option key={b.id} value={b.id}>{b.batchNo} ({b.grade})</option>)}
            </select>
          </label>
          <label className="text-sm">Test
            <select className="input mt-1" value={form.testType} onChange={e => setForm({ ...form, testType: e.target.value })}>
              <option value="slump">Slump (mm)</option>
              <option value="cube">Cube (MPa)</option>
              <option value="temperature">Temperature (°C)</option>
            </select>
          </label>
          <label className="text-sm">Value
            <input className="input mt-1" type="number" step="any" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} required />
          </label>
          <button className="btn" type="submit">Log test</button>
          {msg && <span className="text-sm text-emerald-600">{msg}</span>}
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead><tr>
            <th className="th">Batch</th><th className="th">Test</th><th className="th">Value</th>
            <th className="th">Result</th><th className="th">Tested by</th><th className="th">When</th>
          </tr></thead>
          <tbody>
            {tests.map(t => (
              <tr key={t.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="td font-medium">{batchNo(t.batchId)}</td>
                <td className="td">{TYPE_LABEL[t.testType]}</td>
                <td className="td">{t.value} {t.unit}</td>
                <td className="td">
                  <span className={`badge ${t.result === 'pass' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'}`}>{t.result}</span>
                </td>
                <td className="td">{t.testedBy}</td>
                <td className="td">{new Date(t.testedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
