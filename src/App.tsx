import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Guard from './components/Guard'
import Layout from './components/Layout'
import Login from './pages/Login'

const Overview = lazy(() => import('./pages/Overview'))
const Orders = lazy(() => import('./pages/Orders'))
const Production = lazy(() => import('./pages/Production'))
const Dispatch = lazy(() => import('./pages/Dispatch'))
const Inventory = lazy(() => import('./pages/Inventory'))
const QC = lazy(() => import('./pages/QC'))
const Maintenance = lazy(() => import('./pages/Maintenance'))
const Admin = lazy(() => import('./pages/Admin'))

const fallback = <div className="p-6 text-slate-500" role="status">Loading…</div>

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Guard><Layout /></Guard>}>
            <Route path="/" element={<Overview />} />
            <Route path="/orders" element={<Guard perm="orders:read"><Orders /></Guard>} />
            <Route path="/production" element={<Guard perm="production:read"><Production /></Guard>} />
            <Route path="/dispatch" element={<Guard perm="dispatch:read"><Dispatch /></Guard>} />
            <Route path="/inventory" element={<Guard perm="inventory:read"><Inventory /></Guard>} />
            <Route path="/qc" element={<Guard perm="qc:read"><QC /></Guard>} />
            <Route path="/maintenance" element={<Guard perm="maintenance:read"><Maintenance /></Guard>} />
            <Route path="/admin" element={<Guard perm="admin:manage"><Admin /></Guard>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
